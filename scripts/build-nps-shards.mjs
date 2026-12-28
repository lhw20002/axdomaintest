/**
 * 국민연금 55만 개 사업장 인덱스(scripts/nps_local_index.json)를
 * Cloudflare Pages Edge 정적 샤드(public/nps/b000.json ~ b127.json)로 분할 생성.
 * - D1 무료 일일 쓰기 한도(10만 행/일)를 전혀 소모하지 않고 전국 55만 개 기업을 Edge에서 5ms 이내 검색
 */
import fs from 'node:fs'
import path from 'node:path'

const srcPath = path.join(process.cwd(), 'scripts', 'nps_local_index.json')
if (!fs.existsSync(srcPath)) {
  console.error('Missing scripts/nps_local_index.json. Run import-nps-csv.mjs first.')
  process.exit(1)
}

const BUCKET_COUNT = 128
const records = JSON.parse(fs.readFileSync(srcPath, 'utf8'))
const buckets = Array.from({ length: BUCKET_COUNT }, () => [])

function normalizeName(raw) {
  return String(raw || '')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/^(주식회사|\(주\)|㈜|\(유\)|\(합\)|\(재\)|\(사\))\s*/i, '')
    .replace(/\s*(\(주\)|㈜|주식회사|\(유\)|\(합\)|\(재\)|\(사\))$/i, '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

for (const r of records) {
  const norm = normalizeName(r[0])
  if (!norm) continue
  const idx = norm.charCodeAt(0) % BUCKET_COUNT
  // Compact tuple: [name, location, mainBiz, emp] (already sorted by emp DESC)
  buckets[idx].push([r[0], r[2], r[3], r[5]])
}

const outDir = path.join(process.cwd(), 'public', 'nps')
fs.mkdirSync(outDir, { recursive: true })
for (const old of fs.readdirSync(outDir)) {
  fs.unlinkSync(path.join(outDir, old))
}

let totalBytes = 0
let maxBytes = 0
for (let i = 0; i < BUCKET_COUNT; i++) {
  const fileName = `b${String(i).padStart(3, '0')}.json`
  const content = JSON.stringify(buckets[i])
  const bytes = Buffer.byteLength(content, 'utf8')
  totalBytes += bytes
  if (bytes > maxBytes) maxBytes = bytes
  fs.writeFileSync(path.join(outDir, fileName), content, 'utf8')
}

console.log(
  `Built ${BUCKET_COUNT} NPS edge shards in ${outDir} (${records.length.toLocaleString('ko-KR')} companies, ` +
    `total ${(totalBytes / 1048576).toFixed(2)} MB, max shard ${(maxBytes / 1048576).toFixed(2)} MB)`
)
