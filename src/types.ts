export type VerdictCode = 'GO' | 'CONDITIONAL' | 'NON_AI' | 'NO_GO'

export type PilotDecisionCode = 'SCALE' | 'ITERATE' | 'KILL'

export type TaskCategory =
  | 'doc_review'      // 문서 검토·대조·요약 (성적서, 계약서, RFP 등)
  | 'content_draft'   // 보고서·제안서·마케팅 초안 작성
  | 'cs_triage'       // 고객/사내 문의 분류·응답
  | 'data_entry'      // 정형 데이터 취합·복사·전표 처리
  | 'analysis_search' // 사내 규정·DB 검색 및 이상치/원인 분석
  | 'decision_exec'   // 외부 발송·승인·이체 등 직접 실행

export type IndustryType =
  | '제조·생산'
  | '제약·바이오·헬스케어'
  | '금융·보험'
  | '유통·커머스·식품'
  | 'IT·서비스·컨설팅'
  | '공공·에너지·건설'
  | '기타 비IT 중견·중소'

export interface AssessmentInput {
  taskName: string
  industry: IndustryType
  department: string
  description: string
  taskCategory: TaskCategory

  // 1. 경제성 / 업무 규모
  monthlyVolume: number       // 월 처리 건수
  minutesPerTask: number      // 건당 현재 소요 시간 (분)
  hourlyCostKrw: number       // 담당자 시간당 인건비 (원, 기본 45,000원)
  teamMembers: number         // 관련 실무 인원 수

  // 2. AI 적합성 vs 기존 도구(BPR/RPA/엑셀)
  unstructuredRatio: number   // 비정형 텍스트·판단 비중 (0~100%)
  canSolveWithoutAi: 'no' | 'partial' | 'yes' // 엑셀/ERP/기존 시스템 개선만으로 해결 가능 여부

  // 3. 데이터·시스템 준비도
  dataReadiness: 1 | 2 | 3 | 4 | 5 // 1: 종이/파편화 ~ 5: 디지털 DB/API 정비됨
  clearEvaluationCriteria: boolean  // "잘된 결과/틀린 결과"를 채점할 명확한 기준 존재 여부

  // 4. 리스크·거버넌스
  hasPiiOrSensitive: boolean       // 개인정보·신용정보·핵심 영업기밀 포함 여부
  regulationLevel: 'low' | 'medium' | 'high' // 법적·규제 민감도 (식약처/금융위/계약책임 등)
  errorImpact: 'low' | 'medium' | 'high'     // AI 오답 시 피해 크기 (내부 참고 vs 대외/금전/안전)
  autonomousExecution: boolean     // 사람 승인 없이 자동 발송/집행하려는 계획인지

  // 5. 현업 수용성·확산성
  hasChampion: boolean             // 2주 파일럿을 함께 검증할 현업 챔피언 지정 여부
  crossDeptPotential: 'single' | 'similar' | 'enterprise' // 타 부서 수평 전개 가능성
  changeResistance: 'low' | 'medium' | 'high' // 현업 변화 저항·교육 난이도

  // 6. ROI 시뮬레이션 파라미터 (사용자가 실시간 슬라이더로 조정 가능)
  buildCostKrw: number             // 초기 구축/외주/도입비 (원)
  monthlyOpsCostKrw: number        // 월 API·구독·유지보수비 (원)
  expectedReductionPct: number     // AI 초안 생성으로 줄어드는 순수 작업 시간 비율 (30~90%)
  expectedAiAccuracyPct: number    // AI 출력 정확도 추정 (50~98%) -> 낮을수록 사람 검수(HITL) 비용 증가
  expectedAdoptionPct: number      // 현업 실사용률 추정 (20~100%)
  trainingCostKrw: number          // 변화관리·현업 교육·가이드 제작 비용 (원)
}

export interface AxisScore {
  key: 'economics' | 'aiFit' | 'readiness' | 'governance' | 'adoption'
  label: string
  score: number // 0~100
  weight: number
  status: 'strong' | 'caution' | 'blocker'
  summary: string
}

export interface RoiSimulation {
  annualHoursCurrent: number
  annualLaborCostCurrentKrw: number
  grossSavedHoursYear: number
  hitlReviewHoursYear: number     // 사람 검수·수정으로 다시 들어가는 숨은 시간
  netSavedHoursYear: number
  grossSavingsKrw: number
  hitlCostKrw: number
  firstYearTotalCostKrw: number   // 구축비 + 12개월 운영비 + 교육/변화관리비
  netFirstYearBenefitKrw: number
  roi12MonthPct: number
  paybackMonths: number | null    // 회수 불가 시 null
  breakevenAdoptionPct: number    // 손익분기 최소 현업 사용률 (%)
}

export interface GovernanceItem {
  level: 'MUST' | 'RECOMMENDED'
  category: string
  rule: string
  reason: string
}

export interface PilotMilestone {
  phase: string
  owner: string
  deliverable: string
  checkpoint: string
}

export interface KpiRule {
  layer: '사용 (Usage)' | '효과 (Outcome)' | '품질 (Quality)'
  metric: string
  baseline: string
  target: string
  killThreshold: string
}

export interface VerifiedCase2026 {
  id: string
  company: string
  region: '국내' | '해외'
  industry: string
  whatChanged: string
  metrics: string
  sourceLabel: string
  sourceUrl: string
  publishedDate: string
  insight: string
  tags: string[]
  isAntiPattern?: boolean
}

export interface EvaluationResult {
  id: string
  evaluatedAt: string
  input: AssessmentInput
  verdict: VerdictCode
  verdictTitle: string
  verdictSubtitle: string
  verdictReasons: string[]
  nonAiAlternative?: string
  totalScore: number
  impactScore: number       // 0~100 (2x2 매트릭스 Y축)
  feasibilityScore: number  // 0~100 (2x2 매트릭스 X축)
  axes: AxisScore[]
  roi: RoiSimulation
  governance: GovernanceItem[]
  pilotPlan: PilotMilestone[]
  kpiRules: KpiRule[]
  matchedCases: VerifiedCase2026[]
  executiveMarkdown: string
}

export interface PilotTracking {
  status: 'TRIAGED' | 'PILOTING' | 'SCALED' | 'KILLED'
  actualAdoptionPct: number
  actualTimeSavedPct: number
  actualEditRatePct: number
  pilotWeeks: number
  ownerNote: string
  updatedAt: string
}

export interface PortfolioItem {
  id: string
  createdAt: string
  result: EvaluationResult
  tracking: PilotTracking
}

export type FunnelEventName =
  | 'page_view'
  | 'quiz_start'
  | 'quiz_complete'
  | 'share_copy'
  | 'share_png'
  | 'deep_roi_click'
  | 'ranking_view'
  | 'report_view'

export interface FunnelStats {
  uniqueVisitors: number
  pageViews: number
  quizStarts: number
  quizCompletes: number
  shareClicks: number
  deepRoiClicks: number
  rankingViews: number
  reportViews: number
  mobilePct: number
  sources: { source: string; sessions: number }[]
}

export interface TelemetryStats {
  mode: 'live' | 'local'
  totalAssessments: number
  totalQuickQuizzes: number
  quizArchetypes: { archetypeId: string; count: number }[]
  verdictCounts: Record<VerdictCode, number>
  avgAnnualHours: number
  avgNetSavingsKrw: number
  feedbackCount: number
  agreementRatePct: number | null
  avgUsefulScore: number | null
  topIndustries: { industry: string; count: number }[]
  funnel?: FunnelStats
  recentUpdatedAt: string
}

export interface DecisionLogEntry {
  date: string
  version: string
  type: 'LAUNCH' | 'ITERATE' | 'KILL' | 'GOVERNANCE'
  title: string
  evidence: string
  action: string
}
