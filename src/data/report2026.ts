export type ReportCaseCategory = 'all' | 'pharma' | 'finance' | 'mfg' | 'org'

export interface ReportStatCard {
  id: string
  org: string
  year: string
  headline: string
  metric: string
  detail: string
  takeaway: string
  tone: 'amber' | 'rose' | 'indigo' | 'emerald'
}

export interface ReportCaseStudy {
  id: string
  category: Exclude<ReportCaseCategory, 'all'>
  categoryLabel: string
  region: '국내' | '해외'
  company: string
  whatChanged: string
  resultHighlight: string
  sourceType: string
  sourceUrl?: string
  pmoInsight: string
  isCaution?: boolean
}

export const REPORT_2026_STATS: ReportStatCard[] = [
  {
    id: 'deloitte-48',
    org: 'Deloitte AI Institute',
    year: '2026',
    headline: '업무 재설계 없이 도구만 얹은 기업',
    metric: '48%',
    detail: '전사 운영 모델까지 재설계한 기업은 단 12%에 불과합니다.',
    takeaway: '낡은 엑셀·결재 흐름 위에 챗봇만 얹으면 비용만 늘어납니다.',
    tone: 'amber',
  },
  {
    id: 'bcg-74-36',
    org: 'BCG AI at Work (n=11,749)',
    year: '2026.06',
    headline: '정기 사용 74% vs 교육 충족',
    metric: '36%',
    detail: '직원들은 쓰기 시작했는데 회사의 실무 교육·가이드가 못 따라갑니다.',
    takeaway: '도구 예산의 15~20%는 반드시 현업 가이드·챔피언 교육에 써야 합니다.',
    tone: 'indigo',
  },
  {
    id: 'gartner-28',
    org: 'Gartner I&O Survey',
    year: '2026',
    headline: 'ROI 기대치를 완전히 충족한 AI 과제',
    metric: '28%',
    detail: '20%는 명확히 실패했고, 절반 이상은 PoC 이후 정체 상태입니다.',
    takeaway: '시작 전 중단(Kill) 기준과 3층 KPI가 없으면 좀비 PoC만 쌓입니다.',
    tone: 'rose',
  },
  {
    id: 'careerminds-68',
    org: '커리어마인즈 · 포레스터',
    year: '2026.05',
    headline: 'AI 감원 후 다시 재고용한 기업',
    metric: '68.3%',
    detail: '되돌리는 비용은 해고 비용의 1.27배가 들었습니다.',
    takeaway: '검수(HITL)와 예외 처리를 뺀 감원 ROI 계산은 반드시 역풍을 맞습니다.',
    tone: 'rose',
  },
]

export const REPORT_2026_CASES: ReportCaseStudy[] = [
  {
    id: 'ckd-2026',
    category: 'pharma',
    categoryLabel: '제약·바이오',
    region: '국내',
    company: '종근당 (LG CNS 협업)',
    whatChanged: 'QMS·LIMS 데이터베이스에 직접 접근하는 AI 에이전트 약 30개로 연간 제품 품질평가 보고서(APQR) 자동화',
    resultHighlight: '12시간 → 10분 내외 (수작업 90%↑ 자동화)',
    sourceType: '2026 회사·벤더 발표 보도 (시사저널e·LG)',
    pmoInsight: '단순 챗봇이 아니라 핵심 원본 DB(QMS/LIMS)에 직접 연결해야 극적인 리드타임 단축이 납니다.',
  },
  {
    id: 'kb-2026',
    category: 'finance',
    categoryLabel: '금융·거버넌스',
    region: '국내',
    company: 'KB금융그룹',
    whatChanged: 'PB·RM·상담 등 59개 업무에 AI 에이전트 확산 (KB GenAI 포털 기반, 최종 판단은 담당자 수행)',
    resultHighlight: '신용평가 종합의견 초안 35.5분 → 30초',
    sourceType: '2026 언론 보도 (블로터·한국경제)',
    pmoInsight: 'AI는 30초 초안까지, 최종 판단과 책임은 임직원(HITL)에게 두어 규제와 속도를 동시에 잡았습니다.',
  },
  {
    id: 'gscaltex-2026',
    category: 'mfg',
    categoryLabel: '제조·에너지',
    region: '국내',
    company: 'GS칼텍스',
    whatChanged: '사내 AI 플랫폼 AIU를 IT 독점이 아닌 현업 주도형 제작 환경으로 전환',
    resultHighlight: '에이전트 1,900여 개 중 약 90% 현업 직접 개발 · 점검시간 절반↓',
    sourceType: '2026.05 회사 발표 보도 (ZDNet Korea)',
    sourceUrl: 'https://zdnet.co.kr/view/?no=20260520164741',
    pmoInsight: '현업 직원이 수령자가 아니라 직접 만드는 사람(챔피언)이 될 때 전사 확산이 폭발합니다.',
  },
  {
    id: 'khnp-2026',
    category: 'mfg',
    categoryLabel: '제조·에너지',
    region: '국내',
    company: '한국수력원자력',
    whatChanged: 'AI 에이전트 7개로 복잡한 원전 기술문서 대조 및 검토 자동화',
    resultHighlight: '기술서류 검토 시간 90% 단축',
    sourceType: '2026.10 벤더 사례집 발표 (ZDNet Korea)',
    sourceUrl: 'https://zdnet.co.kr/view/?no=20261020180309',
    pmoInsight: '기준표가 뚜렷한 규제·기술 문서 검토는 어떤 업종이든 AX 1호 파일럿으로 가장 안전합니다.',
  },
  {
    id: 'motir-max-2026',
    category: 'mfg',
    categoryLabel: '제조·에너지',
    region: '국내',
    company: '산업부 M.AX 42개 제조 사업장 (신한다이아몬드 등)',
    whatChanged: '반도체·자동차·조선 핵심 사업장에 AI팩토리 및 품질 자동검사 시스템 적용',
    resultHighlight: '평균 생산성 30.1%↑ · 불량률 15.5%↓ (품질검사 33% 단축)',
    sourceType: '2026 정부 발표 (산업통상자원부)',
    pmoInsight: '제조 현장 AX는 추상적 효율이 아니라 생산성·불량률·검사시간 숫자로 경영진을 설득합니다.',
  },
  {
    id: 'skt-2026',
    category: 'org',
    categoryLabel: '조직·변화관리',
    region: '국내',
    company: 'SK텔레콤',
    whatChanged: '전 직원 1인 1 AI 에이전트 추진과 동시에 개인 KPI 및 성과평가 가점 제도 개편',
    resultHighlight: 'AI 활용 능력 → 개인 KPI·성과평가 가점 직접 반영',
    sourceType: '2026.05 언론 보도 (비즈니스워치)',
    sourceUrl: 'https://news.bizwatch.co.kr/article/mobile/2026/04/07/0020',
    pmoInsight: '팀장급과 실무자가 움직이게 하려면 도입 지시와 평가 보상 기준을 반드시 같이 바꿔야 합니다.',
  },
  {
    id: 'paloalto-2026',
    category: 'org',
    categoryLabel: '조직·변화관리',
    region: '해외',
    company: '팔로알토네트웍스',
    whatChanged: '사내 에이전트(판다 AI)로 IT·경비·인사 요청 및 RFP 초안 자동화 고도화',
    resultHighlight: '첫해 12%→16% 돌파 후 현재 82% 자동 처리 · IT 운영비 70%↓',
    sourceType: '2026.09 CIO 인터뷰·회사 발표',
    sourceUrl: 'https://www.cio.com/article/4222528/',
    pmoInsight: '첫 분기 자동화율이 낮다고 조급하게 포기하지 말고, 단계별 개선 KPI 구간을 설계해야 합니다.',
  },
  {
    id: 'logistics-2026',
    category: 'org',
    categoryLabel: '조직·변화관리',
    region: '해외',
    company: '해외 물류사 (RPA 2회 실패 후 반전)',
    whatChanged: '구현 전 단계부터 현장 운영자를 설계 참여자이자 첫 검증자(챔피언)로 배치',
    resultHighlight: '첫 달 사용률 60% · 저항 0 · 3주 후 운영자가 추가 자동화 요청',
    sourceType: '2026.12 컨설팅사 대표 발표 (LinkedIn)',
    sourceUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7536276874071605248/',
    pmoInsight: '현장을 완성품 수령자가 아니라 "첫 검증자"로 앉히면 저항 세력이 가장 강한 우군이 됩니다.',
  },
  {
    id: 'fsc-2026',
    category: 'finance',
    categoryLabel: '금융·거버넌스',
    region: '국내',
    company: '금융위원회 AI 7대 원칙 & 망분리 예외',
    whatChanged: '금융분야 AI 가이드라인 통합(보조수단성·임직원 책임) 및 업무용 SaaS 망분리 예외 시행',
    resultHighlight: '도구 허용 + 고유식별·신용정보 금지 + 최종 이용자 승인(HITL)',
    sourceType: '2026.04~12 금융위원회 공식 발표',
    sourceUrl: 'https://fsc.go.kr/po010102/87142',
    pmoInsight: '전면 금지(그림자 AI 유발) 대신 "허용 도구 1개 + 금지 데이터 3가지" 세트로 운영해야 안전합니다.',
  },
  {
    id: 'ccs-caution-2026',
    category: 'pharma',
    categoryLabel: '제약·바이오',
    region: '해외',
    company: 'CCS 헬스케어 (주의 사례)',
    whatChanged: '고객센터 AI 에이전트 도입으로 전체 상담의 30% 이상을 자율 처리',
    resultHighlight: '단순 문의는 줄었으나 상담원에게 남는 문의 난이도가 급상승',
    sourceType: '2026.09 회사 발표 (CIO)',
    sourceUrl: 'https://www.cio.com/article/4222528/',
    pmoInsight: '자동화 후 사람에게 남는 일은 더 어려워집니다. 인원 감축이 아니라 역할·교육 재설계가 필수입니다.',
    isCaution: true,
  },
]

export const REPORT_BOTTLENECK_MAP = [
  {
    emoji: '🗂️',
    title: '원본 데이터 단절 · 부서 사일로',
    evidence: '종근당(QMS·LIMS 직접 연결로 12시간→10분) vs DW는 있는데 실무 파일은 로컬 엑셀에 흩어진 대다수 기업',
    quizLink: '진단기 Q2(원본 보관) · Q3(부서 데이터 협조)',
  },
  {
    emoji: '👔',
    title: '허리(팀장급)의 침묵 저항',
    evidence: 'SK텔레콤(개인 KPI 가점 연동) · 해외 물류사(현장 운영자 첫 검증자 배치로 저항 0) vs 평가 기준 없이 지시만 하는 기업',
    quizLink: '진단기 Q5(전사 의지) · Q6(팀장급 관심·KPI)',
  },
  {
    emoji: '🧑‍💻',
    title: '말만 AX · 전담 인력 0명(겸업 땜빵)',
    evidence: 'SK AX(CAIO 산하 전담 FDE 신설) · KRG 2026(예산 +23.8% 확대) vs 본업 100% 직원에게 겸업 떠넘기기',
    quizLink: '진단기 Q7(최근 6개월 AX 채용·투자 실적)',
  },
  {
    emoji: '🚦',
    title: '좀비 PoC 방치 · 보안/승인선 부재',
    evidence: 'Gartner 2026(ROI 충족 28%·실패 20%) · 금융위 7대 원칙(임직원 최종 책임) · Mercor(반복 일관성 50%)',
    quizLink: '진단기 Q8(선별·보안·Kill 기준) & 3분 ROI 엔진',
  },
]
