interface D1Prepared {
  bind: (...args: unknown[]) => {
    all: () => Promise<{ results: Record<string, unknown>[] }>
  }
}

interface Env {
  ASSETS?: {
    fetch: (input: RequestInfo | URL) => Promise<Response>
  }
  DB?: {
    prepare: (query: string) => D1Prepared
  }
  DATA_GO_KR_API_KEY?: string
}

interface SearchCompanyItem {
  id: string
  name: string
  location: string
  mainBusiness: string
  industry: string
  sizeId: string
  tierOverride: string
  employeeCount?: number
}

function normalizeQuery(raw: string): string {
  return raw
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/^(주식회사|\(주\)|㈜|\(유\)|\(합\)|\(재\)|\(사\))\s*/i, '')
    .replace(/\s*(\(주\)|㈜|주식회사|\(유\)|\(합\)|\(재\)|\(사\))$/i, '')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim()
}

function encodeServiceKey(rawKey: string): string {
  const k = rawKey.trim()
  // 이미 URL 인코딩된 Encoding 키(% 포함)면 그대로 사용, Decoding 키면 인코딩
  return k.includes('%') ? k : encodeURIComponent(k)
}

function shortenAddr(addr: string): string {
  if (!addr) return '대한민국'
  const parts = addr.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '대한민국'
  const sido = parts[0]
    .replace('특별시', '')
    .replace('광역시', '')
    .replace('특별자치시', '')
    .replace('특별자치도', '')
    .replace('경기도', '경기')
    .replace('강원도', '강원')
    .replace('충청북도', '충북')
    .replace('충청남도', '충남')
    .replace('전라북도', '전북')
    .replace('전라남도', '전남')
    .replace('경상북도', '경북')
    .replace('경상남도', '경남')
    .replace('제주도', '제주')
  return parts[1] ? `${sido} ${parts[1]}` : sido
}

function mapIndustry(biz: string): string {
  const s = String(biz || '').toLowerCase()
  if (/의약|제약|바이오|의료|병원|보건|치과/.test(s)) return '제약·바이오·헬스케어'
  if (/금융|은행|보험|증권|신탁|투자|카드/.test(s)) return '금융·보험'
  if (/식품|음료|도매|소매|유통|물류|운송|화장품|커머스/.test(s)) return '유통·커머스·식품'
  if (/소프트웨어|정보|통신|컴퓨터|방송|광고|컨설팅|포털|게임|엔터/.test(s)) return 'IT·서비스·컨설팅'
  if (/건설|토목|전기|가스|수도|에너지|공공|발전/.test(s)) return '공공·에너지·건설'
  if (/제조|기계|전자|반도체|자동차|화학|금속|철강|조선|부품|소재/.test(s)) return '제조·생산'
  return '기타 비IT 중견·중소'
}

/**
 * 전국 55만(국민연금 D1) + 100만+(금융위 공공API) 이중 기업 검색 엔드포인트
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const url = new URL(context.request.url)
  const q = (url.searchParams.get('q') || '').trim()

  if (!q || q.length < 2) {
    return Response.json({ sources: [], items: [] })
  }

  const norm = normalizeQuery(q)
  const merged: SearchCompanyItem[] = []
  const seen = new Set<string>()
  const sources: string[] = []

  const pushUnique = (item: SearchCompanyItem) => {
    const key = `${normalizeQuery(item.name)}|${item.location}`
    if (seen.has(key)) return
    seen.add(key)
    merged.push(item)
  }

  // 1순위: Cloudflare Pages Edge 정적 샤드 (전국 55만 국민연금 가입 사업장, D1 쿼터 무소모)
  if (context.env.ASSETS && norm.length >= 2) {
    try {
      const bucketIdx = norm.charCodeAt(0) % 128
      const shardUrl = new URL(`/nps/b${String(bucketIdx).padStart(3, '0')}.json`, context.request.url)
      const shardRes = await context.env.ASSETS.fetch(shardUrl)
      if (shardRes.ok) {
        const rows = (await shardRes.json()) as [string, string, string, number][]
        const exact: [string, string, string, number][] = []
        const starts: [string, string, string, number][] = []
        const contains: [string, string, string, number][] = []

        for (let i = 0; i < rows.length; i++) {
          const r = rows[i]
          const rNorm = normalizeQuery(r[0])
          if (rNorm === norm) {
            exact.push(r)
          } else if (rNorm.startsWith(norm)) {
            starts.push(r)
            if (starts.length >= 24 && exact.length >= 5) break
          } else if (rNorm.includes(norm) && contains.length < 12) {
            contains.push(r)
          }
        }

        const hits = [...exact, ...starts, ...contains].slice(0, 15)
        if (hits.length > 0) {
          sources.push('edge_nps_550k')
          for (let i = 0; i < hits.length; i++) {
            const [name, location, mainBiz, emp] = hits[i]
            const sizeId =
              emp >= 1000
                ? 'over_1000'
                : emp >= 300
                  ? '500_to_1000'
                  : emp >= 100
                    ? 'under_300'
                    : emp > 10
                      ? 'under_100'
                      : 'under_10'
            const tier = emp >= 1000 ? 'enterprise' : emp >= 300 ? 'mid' : 'sme'
            pushUnique({
              id: `nps_${bucketIdx}_${i}_${name}`,
              name,
              location,
              mainBusiness: emp > 0 ? `${mainBiz} · 약 ${emp.toLocaleString('ko-KR')}명` : mainBiz,
              industry: mapIndustry(`${mainBiz} ${name}`),
              sizeId,
              tierOverride: tier,
              employeeCount: emp,
            })
          }
        }
      }
    } catch {
      // 정적 샤드 미존재 시 D1/공공API로 폴백
    }
  }

  // 2순위: Cloudflare D1 companies 테이블 (선택 적재 시)
  if (context.env.DB && norm.length >= 2 && merged.length < 5) {
    try {
      const prefix = `${norm}%`
      const contains = `%${norm}%`
      const res = await context.env.DB.prepare(
        `SELECT id, name, location, main_business, industry, employee_count, size_id, tier
         FROM companies
         WHERE name_norm LIKE ? OR name_norm LIKE ?
         ORDER BY
           CASE WHEN name_norm = ? THEN 0 WHEN name_norm LIKE ? THEN 1 ELSE 2 END,
           employee_count DESC
         LIMIT 12`
      )
        .bind(prefix, contains, norm, prefix)
        .all()

      if (res.results && res.results.length > 0) {
        sources.push('d1_nps')
        for (const r of res.results) {
          const emp = Number(r.employee_count || 0)
          pushUnique({
            id: String(r.id),
            name: String(r.name),
            location: String(r.location),
            mainBusiness: emp > 0 ? `${String(r.main_business)} · 약 ${emp.toLocaleString('ko-KR')}명` : String(r.main_business),
            industry: String(r.industry),
            sizeId: String(r.size_id),
            tierOverride: String(r.tier),
            employeeCount: emp,
          })
        }
      }
    } catch {
      // companies 테이블 미적재 시 2순위로 계속 진행
    }
  }

  // 2순위: 공공데이터포털 금융위 기업기본정보 API (D1 결과가 5건 미만이면 자동 병합 조회)
  if (context.env.DATA_GO_KR_API_KEY && merged.length < 5) {
    try {
      const serviceKey = encodeServiceKey(context.env.DATA_GO_KR_API_KEY)
      const apiUrl =
        `https://apis.data.go.kr/1160100/service/GetCorpBasicInfoService_V2/getCorpOutline_V2` +
        `?serviceKey=${serviceKey}&pageNo=1&numOfRows=30&resultType=json&corpNm=${encodeURIComponent(q)}`

      const res = await fetch(apiUrl)
      if (res.ok) {
        const json = (await res.json()) as {
          response?: { body?: { items?: { item?: Record<string, string>[] | Record<string, string> } } }
        }
        const raw = json.response?.body?.items?.item
        const rawItems = Array.isArray(raw) ? raw : raw ? [raw] : []
        if (rawItems.length > 0) {
          sources.push('data_go_kr')
          // 동일 crno(법인등록번호) 이력 중복 제거 (최신 lastOpegDt / 높은 직원 수 우선)
          const byCrno = new Map<string, Record<string, string>>()
          for (const it of rawItems) {
            const key = it.crno || it.corpNm || ''
            const prev = byCrno.get(key)
            if (
              !prev ||
              String(it.lastOpegDt || '') > String(prev.lastOpegDt || '') ||
              Number(it.enpEmpeCnt || 0) > Number(prev.enpEmpeCnt || 0)
            ) {
              byCrno.set(key, it)
            }
          }
          let idx = 0
          for (const it of byCrno.values()) {
            idx++
            const emp = Number(it.enpEmpeCnt || 0)
            const sizeId =
              emp >= 1000
                ? 'over_1000'
                : emp >= 300
                  ? '500_to_1000'
                  : emp >= 100
                    ? 'under_300'
                    : emp > 10
                      ? 'under_100'
                      : 'under_10'
            const tier =
              emp >= 1000 || it.corpRegMrktDcd === 'P'
                ? 'enterprise'
                : emp >= 300
                  ? 'mid'
                  : it.smenpYn === 'Y'
                    ? 'sme'
                    : 'mid'
            const bizBase =
              it.enpMainBizNm ||
              it.sicNm ||
              (it.enpRprFnm ? `대표 ${it.enpRprFnm.split(',')[0].trim()}` : '법인사업자')
            const marketPrefix = it.corpRegMrktDcdNm ? `[${it.corpRegMrktDcdNm}] ` : ''
            pushUnique({
              id: `gov_${it.crno || idx}`,
              name: it.corpNm || q,
              location: shortenAddr(it.enpBsadr || ''),
              mainBusiness:
                emp > 0
                  ? `${marketPrefix}${bizBase} · 약 ${emp.toLocaleString('ko-KR')}명`
                  : `${marketPrefix}${bizBase}`,
              industry: mapIndustry(`${it.enpMainBizNm || ''} ${it.sicNm || ''} ${it.corpNm || ''}`),
              sizeId,
              tierOverride: tier,
              employeeCount: emp,
            })
          }
        }
      }
    } catch {
      // ignore network error
    }
  }

  return Response.json({ sources, items: merged.slice(0, 15) })
}
