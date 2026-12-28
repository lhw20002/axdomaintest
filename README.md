# AX Gate — Zero-Hype AX PMO 의사결정 플랫폼

> **"AI를 무조건 도입하지 않습니다. '할 과제'와 '거절할 과제'를 숫자로 가릅니다."**

현업에서 들어오는 AI 자동화 과제 요청을 **3분 만에 타당성·ROI·거버넌스 기준으로 판정**하고,  
**1-Page 경영진 품의서 · 2주 파일럿 중단(Kill) 기준 · 과제 포트폴리오 OS(2×2 매트릭스 & 사후 SCALE/ITERATE/KILL 판정)**까지 연결하는 AX PMO 실서비스입니다.

## 핵심 기능
1. **3분 AX 타당성 진단 (5축 결정론적 규칙 엔진)**
   - 경제성·ROI / AI 적합성(Anti-Hype) / 데이터·측정 준비도 / 거버넌스·리스크 / 현업 수용성·확산성
   - `GO` · `CONDITIONAL` · `NON-AI(기존 도구/BPR 우선)` · `NO-GO` 4단계 판정
2. **숨은 비용(Hidden Cost) 반영 실시간 ROI 시뮬레이터**
   - 단순 인건비 절감이 아니라 **사람 검수·오류 수정(HITL) 시간 + 구축비 + 월 운영비 + 변화관리·교육비**를 차감한 진짜 12개월 순경제효과·회수기간·손익분기 최소 사용률 산출
3. **PMO 실전 산출물 자동 생성**
   - 1-Page 경영진 품의서 (A4 인쇄/PDF 최적화 + Markdown 복사)
   - 2주 파일럿 실행계획 + 3층 KPI(사용/효과/품질) + 사전 합의 중단(Kill) 조건표
   - 2026년 검증 국내외 AX 실사례 및 안티패턴 자동 매칭 (출처 URL 명시)
4. **AX 과제 포트폴리오 OS**
   - Impact × Feasibility 2×2 우선순위 매트릭스 & Cost Avoidance(반려로 아낀 예산) 집계
   - 2주 파일럿 실측 KPI 입력 시 **`SCALE` / `ITERATE` / `KILL`** 자동 판정 + CSV 내보내기
5. **실서비스 텔레메트리 & 공개 PMO 운영 관제판 (Dogfooding)**
   - Cloudflare Pages Functions + D1으로 익명 진단 통계·현업 판정 동의율 수집 (개인정보/회사명 미수집)
   - 선택적 LLM 심층 자문 API (`/api/ai-review`)

## 실행 및 배포
- 상세 배포 절차는 [DEPLOY.md](./DEPLOY.md)를 참고하세요.
- 기획·KPI·중단 기준은 [PRD.md](./PRD.md)를 참고하세요.
