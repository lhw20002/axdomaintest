import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

type NpsTuple = [string, string, string, string, string, number, string, string]

/**
 * 로컬 개발 환경에서 국민연금 50만+ 사업장 인덱스(scripts/nps_local_index.json)를
 * /api/company-search 로 5ms 만에 서빙하는 Vite 미들웨어
 */
function localNpsCompanySearchPlugin(): Plugin {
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
    name: 'local-nps-company-search',
    configureServer(server) {
      server.middlewares.use('/api/company-search', (req, res, next) => {
        if (req.method !== 'GET') return next()
        const url = new URL(req.url || '/', 'http://localhost')
        const rawQ = (url.searchParams.get('q') || '').trim()
        const norm = rawQ
          .replace(/^(주식회사|\(주\)|㈜)\s*/i, '')
          .replace(/\s+/g, '')
          .toLowerCase()

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (norm.length < 2) {
          res.end(JSON.stringify({ source: 'local_nps', items: [] }))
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

        const merged = [...exact, ...prefix, ...contains].slice(0, 15).map((r, idx) => ({
          id: `nps_loc_${idx}_${r[1]}`,
          name: r[0],
          location: r[2],
          mainBusiness: `${r[3]} · 약 ${r[5].toLocaleString('ko-KR')}명`,
          industry: r[4],
          sizeId: r[6],
          tierOverride: r[7],
        }))

        res.end(JSON.stringify({ source: 'local_nps', totalIndexed: list.length, items: merged }))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localNpsCompanySearchPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
