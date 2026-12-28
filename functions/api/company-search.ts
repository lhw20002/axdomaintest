interface D1Prepared {
  bind: (...args: unknown[]) => {
    all: () => Promise<{ results: Record<string, unknown>[] }>
  }
}

interface Env {
  DB?: {
    prepare: (query: string) => D1Prepared
  }
  DATA_GO_KR_API_KEY?: string
}

function normalizeQuery(raw: string): string {
  return raw
    .replace(/^(주식회사|\(주\)|㈜)\s*/i, '')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim()
}

/**
 * 전국 55만~100만 개 한국 기업 실시간 검색 API
 * 1순위: Cloudflare D1 `companies` 테이블 (국민연금 55만 사업장 적재 시 20ms 초고속 조회)
 * 2순위: 공공데이터포털 금융위 기업기본정보 API (DATA_GO_KR_API_KEY 설정 시 100만+ 법인 조회)
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const url = new URL(context.request.url)
  const q = (url.searchParams.get('q') || '').trim()

  if (!q || q.length < 2) {
    return Response.json({ source: 'none', items: [] })
  }

  const norm = normalizeQuery(q)

  // 1) Cloudflare D1 55만 사업장 DB 우선 검색
  if (context.env.DB && norm.length >= 2) {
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
         LIMIT 15`
      )
        .bind(prefix, contains, norm, prefix)
        .all()

      if (res.results && res.results.length > 0) {
        const items = res.results.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          location: String(r.location),
          mainBusiness: String(r.main_business),
          industry: String(r.industry),
          sizeId: String(r.size_id),
          tierOverride: String(r.tier),
          employeeCount: Number(r.employee_count || 0),
        }))
        return Response.json({ source: 'd1_nps', items })
      }
    } catch {
      // companies 테이블 미적재 시 2순위로 폴백
    }
  }

  // 2) 공공데이터포털 금융위 기업기본정보 API 실시간 폴백
  if (context.env.DATA_GO_KR_API_KEY) {
    try {
      const apiUrl =
        `https://apis.data.go.kr/1160100/service/GetCorpBasicInfoService_V2/getCorpOutline_V2` +
        `?serviceKey=${encodeURIComponent(context.env.DATA_GO_KR_API_KEY)}` +
        `&pageNo=1&numOfRows=12&resultType=json&corpNm=${encodeURIComponent(q)}`

      const res = await fetch(apiUrl)
      if (res.ok) {
        const json = (await res.json()) as {
          response?: { body?: { items?: { item?: Record<string, string>[] } } }
        }
        const rawItems = json.response?.body?.items?.item || []
        const items = rawItems.map((it, idx) => {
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
          const tier = emp >= 1000 ? 'enterprise' : emp >= 300 ? 'mid' : 'sme'
          return {
            id: `gov_${it.crno || idx}`,
            name: it.corpNm || q,
            location: (it.enpBsadr || '대한민국').split(' ').slice(0, 2).join(' '),
            mainBusiness: it.enpMainBizNm || it.sicNm || '법인사업자',
            industry: '기타 비IT 중견·중소',
            sizeId,
            tierOverride: tier,
            employeeCount: emp,
          }
        })
        return Response.json({ source: 'data_go_kr', items })
      }
    } catch {
      // ignore
    }
  }

  return Response.json({ source: 'fallback', items: [] })
}
