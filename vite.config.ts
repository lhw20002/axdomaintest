import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

type NpsTuple = [string, string, string, string, string, number, string, string]

function encodeServiceKey(rawKey: string): string {
  const k = rawKey.trim()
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

/**
 * 로컬 개발 환경에서
 * 1순위: 국민연금 55만 사업장 인덱스 (scripts/nps_local_index.json)
 * 2순위: 공공데이터포털 금융위 기업기본정보 API (.env.local의 DATA_GO_KR_API_KEY)
 * 를 /api/company-search 로 통합 서빙하는 Vite 미들웨어
 */
function localHybridCompanySearchPlugin(dataGoKrKey: string): Plugin {
  let cached: NpsTuple[] | null = null

  function loadIndex(): NpsTuple[] {
    if (cached) return cached
    const p = path.resolve(process.cwd(), 'scripts', 'nps_local_index.json')
    if (!fs.existsSync(p)) {
      cached = []
      return cached
    }
    try {
      cached = JSON.parse(fs.readFileSync(p, 'utf8')) as NpsTuple[]
      console.log(`[AX Gate] Loaded ${cached.length.toLocaleString('ko-KR')} local NPS companies`)
    } catch {
      cached = []
    }
    return cached
  }

  return {
    name: 'local-hybrid-company-search',
    configureServer(server) {
      server.middlewares.use('/api/company-search', async (req, res, next) => {
        if (req.method !== 'GET') return next()
        const url = new URL(req.url || '/', 'http://localhost')
        const rawQ = (url.searchParams.get('q') || '').trim()
        const norm = rawQ
          .replace(/^(주식회사|\(주\)|㈜)\s*/i, '')
          .replace(/\s+/g, '')
          .toLowerCase()

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (norm.length < 2) {
          res.end(JSON.stringify({ sources: [], items: [] }))
          return
        }

        const list = loadIndex()
        const exact: NpsTuple[] = []
        const prefix: NpsTuple[] = []
        const contains: NpsTuple[] = []

        for (let i = 0; i < list.length; i++) {
          const r = list[i]
          const nm = r[1]
          if (nm === norm) {
            exact.push(r)
          } else if (nm.startsWith(norm)) {
            if (prefix.length < 20) prefix.push(r)
          } else if (nm.includes(norm)) {
            if (contains.length < 20) contains.push(r)
          }
          if (exact.length + prefix.length >= 20) break
        }

        const sources: string[] = []
        const items = [...exact, ...prefix, ...contains].slice(0, 12).map((r, idx) => ({
          id: `nps_loc_${idx}_${r[1]}`,
          name: r[0],
          location: r[2],
          mainBusiness: `${r[3]} · 약 ${r[5].toLocaleString('ko-KR')}명`,
          industry: r[4],
          sizeId: r[6],
          tierOverride: r[7],
        }))
        if (items.length > 0) sources.push('local_nps')

        // 2순위: 결과가 5건 미만이고 DATA_GO_KR_API_KEY가 있으면 금융위 API 추가 조회
        if (dataGoKrKey && items.length < 5) {
          try {
            const apiUrl =
              `https://apis.data.go.kr/1160100/service/GetCorpBasicInfoService_V2/getCorpOutline_V2` +
              `?serviceKey=${encodeServiceKey(dataGoKrKey)}&pageNo=1&numOfRows=30&resultType=json&corpNm=${encodeURIComponent(rawQ)}`
            const apiRes = await fetch(apiUrl)
            if (apiRes.ok) {
              const json = (await apiRes.json()) as {
                response?: { body?: { items?: { item?: Record<string, string>[] | Record<string, string> } } }
              }
              const raw = json.response?.body?.items?.item
              const rawItems = Array.isArray(raw) ? raw : raw ? [raw] : []
              if (rawItems.length > 0) {
                sources.push('data_go_kr')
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
                const seen = new Set(items.map((it) => `${it.name.replace(/\s+/g, '')}|${it.location}`))
                let i = 0
                for (const it of byCrno.values()) {
                  i++
                  const emp = Number(it.enpEmpeCnt || 0)
                  const name = it.corpNm || rawQ
                  const location = shortenAddr(it.enpBsadr || '')
                  const key = `${name.replace(/\s+/g, '')}|${location}`
                  if (seen.has(key)) continue
                  seen.add(key)
                  const bizBase =
                    it.enpMainBizNm ||
                    it.sicNm ||
                    (it.enpRprFnm ? `대표 ${it.enpRprFnm.split(',')[0].trim()}` : '법인사업자')
                  const marketPrefix = it.corpRegMrktDcdNm ? `[${it.corpRegMrktDcdNm}] ` : ''
                  items.push({
                    id: `gov_${it.crno || i}`,
                    name,
                    location,
                    mainBusiness:
                      emp > 0
                        ? `${marketPrefix}${bizBase} · 약 ${emp.toLocaleString('ko-KR')}명`
                        : `${marketPrefix}${bizBase}`,
                    industry: '기타 비IT 중견·중소',
                    sizeId:
                      emp >= 1000
                        ? 'over_1000'
                        : emp >= 300
                          ? '500_to_1000'
                          : emp >= 100
                            ? 'under_300'
                            : emp > 10
                              ? 'under_100'
                              : 'under_10',
                    tierOverride:
                      emp >= 1000 || it.corpRegMrktDcd === 'P'
                        ? 'enterprise'
                        : emp >= 300
                          ? 'mid'
                          : 'sme',
                  })
                }
              }
            }
          } catch {
            // ignore
          }
        }

        res.end(JSON.stringify({ sources, totalIndexed: list.length, items: items.slice(0, 15) }))
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const dataGoKrKey = env.DATA_GO_KR_API_KEY || process.env.DATA_GO_KR_API_KEY || ''

  return {
    plugins: [react(), tailwindcss(), localHybridCompanySearchPlugin(dataGoKrKey)],
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  }
})
