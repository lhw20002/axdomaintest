/**
 * 국민연금 가입 사업장 내역 CSV (전국 ~50만+ 개 기업) 정제기
 * 1) scripts/nps_local_index.json (로컬 Vite 개발 서버 5ms 검색용, gitignored)
 * 2) scripts/out_nps_sql/chunk_*.sql (Cloudflare D1 적재용 SQL, gitignored)
 */
import fs from 'node:fs'
import path from 'node:path'

const csvPath = process.argv[2]
if (!csvPath || !fs.existsSync(csvPath)) {
  console.error('Usage: node scripts/import-nps-csv.mjs <path-to-nps-csv>')
  process.exit(1)
}

function parseCsvLine(line) {
  const cols = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cols.push(cur.trim())
  return cols
}

function esc(str) {
  return String(str || '').replace(/'/g, "''")
}

function shortenRegion(addr) {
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
  const sigungu = parts[1] || ''
  return sigungu ? `${sido} ${sigungu}` : sido
}

function mapIndustry(biz) {
  const s = String(biz || '').toLowerCase()
  if (/의약|제약|바이오|의료|병원|보건|치과|한의원|약품/.test(s)) return '제약·바이오·헬스케어'
  if (/금융|은행|보험|증권|신탁|투자|신용조합|새마을금고|여신|카드/.test(s)) return '금융·보험'
  if (/식품|음료|도매|소매|유통|물류|운송|숙박|음식|화장품|택배|슈퍼|마트|백화점/.test(s)) return '유통·커머스·식품'
  if (/소프트웨어|정보|통신|컴퓨터|방송|광고|컨설팅|전문과학|기술서비스|자료처리|포털|게임|엔터/.test(s)) return 'IT·서비스·컨설팅'
  if (/건설|토목|전기|가스|수도|에너지|공공|배전|발전|플랜트|건축/.test(s)) return '공공·에너지·건설'
  if (/제조|기계|전자|반도체|자동차|화학|금속|철강|섬유|플라스틱|고무|목재|조선|부품|소재/.test(s)) return '제조·생산'
  return '기타 비IT 중견·중소'
}

console.log('Reading CSV...')
const rawBuf = fs.readFileSync(csvPath)
let text = new TextDecoder('euc-kr').decode(rawBuf)
if (!text.includes('사업장명')) {
  text = new TextDecoder('utf-8').decode(rawBuf)
}

const lines = text.split(/\r?\n/)
console.log(`Total raw lines: ${lines.length.toLocaleString('ko-KR')}`)

const header = parseCsvLine(lines[0])
const idxName = header.findIndex((h) => h.includes('사업장명'))
const idxStatus = header.findIndex((h) => h.includes('가입상태'))
const idxRoad = header.findIndex((h) => h.includes('도로명상세주소'))
const idxJibun = header.findIndex((h) => h.includes('지번상세주소'))
const idxBiz = header.findIndex((h) => h.includes('업종코드명'))
const idxEmp = header.findIndex((h) => h.includes('가입자수'))

if (idxName === -1 || idxEmp === -1) {
  console.error('CSV 컬럼을 찾을 수 없습니다. 헤더:', header)
  process.exit(1)
}

const dedup = new Map()

for (let i = 1; i < lines.length; i++) {
  const line = lines[i]
  if (!line) continue
  const cols = parseCsvLine(line)
  const status = idxStatus >= 0 ? cols[idxStatus] : '1'
  if (status && status !== '1') continue

  const name = (cols[idxName] || '').trim()
  const emp = Number(cols[idxEmp] || 0)
  if (!name || emp < 3) continue

  const norm = name
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/^(주식회사|\(주\)|㈜|\(유\)|\(합\)|\(재\)|\(사\))\s*/i, '')
    .replace(/\s*(\(주\)|㈜|주식회사|\(유\)|\(합\)|\(재\)|\(사\))$/i, '')
    .replace(/\s+/g, '')
    .toLowerCase()
  if (!norm) continue

  const rawAddr = (idxRoad >= 0 && cols[idxRoad]) || (idxJibun >= 0 && cols[idxJibun]) || ''
  const location = shortenRegion(rawAddr)
  const key = `${norm}|${location}`

  const existing = dedup.get(key)
  if (existing && existing[5] >= emp) continue

  const rawBiz = (cols[idxBiz] || '').trim()
  const mainBiz = (!rawBiz || rawBiz === '해당없음' ? '일반 사업장' : rawBiz).slice(0, 36)
  const industry = mapIndustry(mainBiz)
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

  // Tuple: [name, norm, location, mainBiz, industry, emp, sizeId, tier]
  dedup.set(key, [name, norm, location, mainBiz, industry, emp, sizeId, tier])
}

const records = Array.from(dedup.values())
records.sort((a, b) => b[5] - a[5])
console.log(`Active unique companies (3+ employees): ${records.length.toLocaleString('ko-KR')}`)

// 1) 로컬 검색용 JSON 저장
const localPath = path.join(process.cwd(), 'scripts', 'nps_local_index.json')
fs.mkdirSync(path.dirname(localPath), { recursive: true })
fs.writeFileSync(localPath, JSON.stringify(records), 'utf8')
console.log(`Saved local search index: ${localPath} (${(fs.statSync(localPath).size / 1024 / 1024).toFixed(1)} MB)`)

// 2) Cloudflare D1 적재용 SQL 청크 저장 (멀티로우 INSERT로 고속 적재)
const outDir = path.join(process.cwd(), 'scripts', 'out_nps_sql')
fs.mkdirSync(outDir, { recursive: true })
for (const old of fs.readdirSync(outDir)) {
  fs.unlinkSync(path.join(outDir, old))
}

const BATCH_ROWS = 100
const STMTS_PER_FILE = 100 // 10,000 rows per SQL file
let fileIdx = 1
let stmts = []

for (let i = 0; i < records.length; i += BATCH_ROWS) {
  const slice = records.slice(i, i + BATCH_ROWS)
  const values = slice
    .map((r, offset) => {
      const idx = i + offset
      return `('nps_${idx}','${esc(r[0])}','${esc(r[1])}','${esc(r[2])}','${esc(r[3])}','${esc(r[4])}',${r[5]},'${r[6]}','${r[7]}')`
    })
    .join(',')
  stmts.push(
    `INSERT OR REPLACE INTO companies (id,name,name_norm,location,main_business,industry,employee_count,size_id,tier) VALUES ${values};`
  )
  if (stmts.length >= STMTS_PER_FILE) {
    fs.writeFileSync(
      path.join(outDir, `chunk_${String(fileIdx).padStart(3, '0')}.sql`),
      stmts.join('\n') + '\n',
      'utf8'
    )
    stmts = []
    fileIdx++
  }
}
if (stmts.length > 0) {
  fs.writeFileSync(
    path.join(outDir, `chunk_${String(fileIdx).padStart(3, '0')}.sql`),
    stmts.join('\n') + '\n',
    'utf8'
  )
} else {
  fileIdx--
}

console.log(`Generated ${fileIdx} Cloudflare D1 SQL chunk files in ${outDir}`)
console.log('Top 5 largest:', records.slice(0, 5).map((r) => `${r[0]} (${r[2]}, ${r[5]}명)`))
