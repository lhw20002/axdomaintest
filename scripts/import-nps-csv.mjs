/**
 * 국민연금 가입 사업장 내역 CSV (전국 ~55만 개 기업) -> Cloudflare D1 SQL 청크 변환기
 *
 * 사용법:
 * 1) https://www.data.go.kr/data/15083277/fileData.do 에서 CSV 다운로드 (로그인 불필요)
 * 2) node scripts/import-nps-csv.mjs "다운로드한_국민연금.csv"
 * 3) 생성된 scripts/out_nps_sql/chunk_*.sql 을 wrangler d1 execute 로 적재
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

function mapIndustry(biz) {
  const s = String(biz || '').toLowerCase()
  if (/의약|제약|바이오|의료|병원|보건|치과/.test(s)) return '제약·바이오·헬스케어'
  if (/금융|은행|보험|증권|신탁|투자/.test(s)) return '금융·보험'
  if (/식품|음료|도매|소매|유통|물류|운송|숙박|음식|화장품/.test(s)) return '유통·커머스·식품'
  if (/소프트웨어|정보|통신|컴퓨터|방송|광고|컨설팅|전문과학|기술서비스/.test(s)) return 'IT·서비스·컨설팅'
  if (/건설|토목|전기|가스|수도|에너지|공공/.test(s)) return '공공·에너지·건설'
  if (/제조|기계|전자|반도체|자동차|화학|금속|철강|섬유/.test(s)) return '제조·생산'
  return '기타 비IT 중견·중소'
}

const rawBuf = fs.readFileSync(csvPath)
let text = new TextDecoder('euc-kr').decode(rawBuf)
if (!text.includes('사업장명')) {
  text = new TextDecoder('utf-8').decode(rawBuf)
}

const lines = text.split(/\r?\n/)
const header = parseCsvLine(lines[0])
const idxName = header.findIndex((h) => h.includes('사업장명'))
const idxStatus = header.findIndex((h) => h.includes('가입상태'))
const idxAddr = header.findIndex((h) => h.includes('도로명상세주소') || h.includes('지번상세주소'))
const idxBiz = header.findIndex((h) => h.includes('업종코드명'))
const idxEmp = header.findIndex((h) => h.includes('가입자수'))

if (idxName === -1 || idxEmp === -1) {
  console.error('CSV 컬럼을 찾을 수 없습니다. 헤더:', header)
  process.exit(1)
}

const outDir = path.join(process.cwd(), 'scripts', 'out_nps_sql')
fs.mkdirSync(outDir, { recursive: true })

const seen = new Set()
let chunk = []
let chunkIndex = 1
let total = 0

function flush() {
  if (chunk.length === 0) return
  const file = path.join(outDir, `chunk_${String(chunkIndex).padStart(3, '0')}.sql`)
  fs.writeFileSync(file, chunk.join('\n') + '\n', 'utf8')
  chunk = []
  chunkIndex++
}

for (let i = 1; i < lines.length; i++) {
  if (!lines[i]) continue
  const cols = parseCsvLine(lines[i])
  const status = idxStatus >= 0 ? cols[idxStatus] : '1'
  if (status && status !== '1') continue // 1=등록(정상)만 포함

  const name = (cols[idxName] || '').trim()
  const emp = Number(cols[idxEmp] || 0)
  if (!name || emp < 3) continue

  const norm = name
    .replace(/^(주식회사|\(주\)|㈜)\s*/i, '')
    .replace(/\s+/g, '')
    .toLowerCase()
  const addrParts = (cols[idxAddr] || '').split(' ').filter(Boolean)
  const location = addrParts.slice(0, 2).join(' ') || '대한민국'

  const dedupKey = `${norm}|${location}`
  if (seen.has(dedupKey)) continue
  seen.add(dedupKey)

  const mainBiz = (cols[idxBiz] || '일반 기업').slice(0, 40)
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

  chunk.push(
    `INSERT OR REPLACE INTO companies (id, name, name_norm, location, main_business, industry, employee_count, size_id, tier) VALUES ('nps_${total}', '${esc(name)}', '${esc(norm)}', '${esc(location)}', '${esc(mainBiz)}', '${esc(industry)}', ${emp}, '${sizeId}', '${tier}');`
  )
  total++
  if (chunk.length >= 2500) flush()
}
flush()

console.log(`완료: 총 ${total.toLocaleString('ko-KR')}개 사업장 -> ${chunkIndex - 1}개 SQL 파일 생성 (${outDir})`)
