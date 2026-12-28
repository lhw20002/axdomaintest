# AX Gate — GitHub 연동 3분 실배포 가이드 (Cloudflare Pages / Vercel)

이 저장소(`ax-gate/`)는 GitHub에 푸시하면 **Cloudflare Pages** 또는 **Vercel**에서 1분 만에 자동 배포되도록 구성되어 있습니다.

---

## 1. GitHub 저장소 생성 및 푸시

1. https://github.com/new 에서 새 저장소 생성 (예: `ax-gate`, Public 또는 Private 모두 가능 — **README/gitignore 체크 해제** 상태로 빈 저장소 생성)
2. 아래 명령어 실행 (본인 GitHub 아이디로 변경):
```powershell
cd C:\Users\Mark\Desktop\Claude\ezik\지원서류\제약AX\ax-gate
git remote add origin https://github.com/YOUR_GITHUB_ID/ax-gate.git
git branch -M main
git push -u origin main
```

---

## 2-A. Cloudflare Pages 연동 배포 (추천 · 무료 D1 DB 및 서버리스 API 자동 활성화)

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 방금 올린 `ax-gate` 저장소 선택
3. 빌드 설정 입력:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Save and Deploy** 클릭 → 약 1분 뒤 `https://ax-gate.pages.dev` (또는 자동 부여 도메인) 실서비스 오픈!

### (선택 · 추천) 실시간 운영 관제판 · 전국 55만 기업 DB · 공공 API 연결
1. **D1 DB 생성 및 스키마 적용:** Cloudflare Dashboard → **Storage & Databases → D1**에서 `ax-gate-db` 생성 후 `schema.sql` 실행
2. **전국 55만 사업장 D1 일괄 적재 (이미 `scripts/out_nps_sql/chunk_*.sql` 56개 생성 완료):**
```powershell
Get-ChildItem .\scripts\out_nps_sql\chunk_*.sql | ForEach-Object {
  npx wrangler d1 execute ax-gate-db --remote --file="$($_.FullName)"
}
```
3. **바인딩 & 환경변수 설정:** **Pages 프로젝트 → Settings → Bindings**에서 D1 변수명 **`DB`** 연결, **Environment Variables**에:
   - `DATA_GO_KR_API_KEY` : 공공데이터포털 금융위 기업기본정보 API 키 (1~2인/신설 법인 실시간 폴백용, Encoding/Decoding 자동 호환)
   - *(선택)* `GEMINI_API_KEY` 또는 `OPENAI_API_KEY` : 3분 정밀 ROI 화면의 **AI 심층 병목 자문** 활성화

---

## 2-B. Vercel 연동 배포 (가장 빠른 대안 · 1분 컷)

1. [Vercel Dashboard](https://vercel.com/new) → **Import Git Repository** → `ax-gate` 선택
2. Framework Preset이 자동으로 `Vite`로 인식됨 (`vercel.json` 포함 완료)
3. **Deploy** 클릭 → 즉시 `https://ax-gate.vercel.app` 실배포 완료!
   *(참고: Vercel 정적 배포 시 진단·회사검색·PNG저장·ROI 시뮬레이터·포트폴리오·품의서 PDF 출력은 100% 정상 동작하며, 운영 관제판은 로컬 세션 집계 모드로 동작합니다. 서버 집계까지 무료로 쓰려면 2-A Cloudflare Pages + D1을 권장합니다.)*

---

## 3. 배포 직후 링크드인 홍보 연결
- 배포 완료된 URL 뒤에 `?utm_source=linkedin`을 붙여 [LINKEDIN_LAUNCH_DRAFT.md](./LINKEDIN_LAUNCH_DRAFT.md)의 `[배포_URL]` 자리에 넣어 게시하세요.
