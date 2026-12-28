import {
  DecisionLogEntry,
  EvaluationResult,
  FunnelEventName,
  FunnelStats,
  PortfolioItem,
  TelemetryStats,
  VerdictCode,
} from '../types'
import { SCENARIO_PRESETS } from '../data/presets'
import { CompanyTierId, QuickArchetypeId, RankingEntry } from '../data/quickQuiz'
import { evaluateAssessment } from '../engine/evaluator'

const PORTFOLIO_KEY = 'ax_gate_portfolio_v1'
const LOCAL_TELEMETRY_KEY = 'ax_gate_local_telemetry_v1'
const LOCAL_FEEDBACK_KEY = 'ax_gate_local_feedback_v1'
const LOCAL_QUIZ_KEY = 'ax_gate_local_quiz_v1'
const LOCAL_FUNNEL_KEY = 'ax_gate_local_funnel_v1'
const SESSION_ID_KEY = 'ax_gate_session_id_v1'

interface LocalFunnelEvent {
  sessionId: string
  eventName: FunnelEventName
  source: string
  device: 'mobile' | 'desktop'
  createdAt: string
}

function getAnonymousSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SESSION_ID_KEY)
    if (!sid) {
      sid = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
      sessionStorage.setItem(SESSION_ID_KEY, sid)
    }
    return sid
  } catch {
    return `s_${Date.now().toString(36)}`
  }
}

export function detectTrafficSource(): string {
  try {
    const utm = new URLSearchParams(window.location.search).get('utm_source')
    if (utm) return utm.toLowerCase().slice(0, 40)
    const ref = (document.referrer || '').toLowerCase()
    if (ref.includes('linkedin')) return 'linkedin'
    if (ref.includes('kakao') || ref.includes('kakaotalk')) return 'kakao'
    if (ref.includes('naver')) return 'naver'
    if (ref.includes('google')) return 'google'
    if (ref.includes('threads') || ref.includes('instagram')) return 'social'
    if (ref && !ref.includes(window.location.hostname)) return 'referral'
  } catch {
    // ignore
  }
  return 'direct'
}

export function trackFunnelEvent(eventName: FunnelEventName, meta?: string): void {
  const sessionId = getAnonymousSessionId()
  const source = detectTrafficSource()
  const device: 'mobile' | 'desktop' =
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop'

  // 1) 로컬 백업
  try {
    const raw = localStorage.getItem(LOCAL_FUNNEL_KEY)
    const list: LocalFunnelEvent[] = raw ? JSON.parse(raw) : []
    list.unshift({
      sessionId,
      eventName,
      source,
      device,
      createdAt: new Date().toISOString(),
    })
    localStorage.setItem(LOCAL_FUNNEL_KEY, JSON.stringify(list.slice(0, 500)))
  } catch {
    // ignore
  }

  // 2) 실서버 D1 전송 (비동기 keepalive)
  try {
    const payload = JSON.stringify({ sessionId, eventName, source, device, meta })
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' })
      navigator.sendBeacon('/api/events', blob)
    } else {
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {})
    }
  } catch {
    // ignore
  }
}

interface LocalQuizEvent {
  id: string
  companySize: string
  tier: CompanyTierId
  companyHash?: string | null
  maskedName?: string | null
  industry?: string
  region?: string
  archetypeId: QuickArchetypeId
  score: number
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F'
  createdAt: string
}

const PREVIEW_SAMPLE_RANKINGS: RankingEntry[] = [
  { companyHash: 'sample_1', maskedName: '**전자', tier: 'enterprise', industry: '제조·생산', region: '경기 수원시', avgScore: 86, grade: 'S', topArchetypeId: 'AX_READY', participants: 1, isSample: true },
  { companyHash: 'sample_2', maskedName: '**칼텍스', tier: 'enterprise', industry: '공공·에너지·건설', region: '서울 강남구', avgScore: 83, grade: 'A', topArchetypeId: 'AX_READY', participants: 1, isSample: true },
  { companyHash: 'sample_3', maskedName: '**제약', tier: 'enterprise', industry: '제약·바이오·헬스케어', region: '서울 강남구', avgScore: 74, grade: 'A', topArchetypeId: 'ALMOST_READY', participants: 1, isSample: true },
  { companyHash: 'sample_4', maskedName: '**바이오', tier: 'mid', industry: '제약·바이오·헬스케어', region: '경기 성남시', avgScore: 71, grade: 'B', topArchetypeId: 'ALMOST_READY', participants: 1, isSample: true },
  { companyHash: 'sample_5', maskedName: '**식품', tier: 'mid', industry: '유통·커머스·식품', region: '서울 성북구', avgScore: 54, grade: 'C', topArchetypeId: 'SILO_TEAM_LEAD', participants: 1, isSample: true },
  { companyHash: 'sample_6', maskedName: '**랩스', tier: 'sme', industry: 'IT·서비스·컨설팅', region: '서울 강남구', avgScore: 81, grade: 'A', topArchetypeId: 'ALMOST_READY', participants: 1, isSample: true },
  { companyHash: 'sample_7', maskedName: '**스포츠', tier: 'sme', industry: '유통·커머스·식품', region: '경기 김포시', avgScore: 62, grade: 'B', topArchetypeId: 'SOLO_SHADOW_AI', participants: 1, isSample: true },
]

interface LocalTelemetryEvent {
  id: string
  createdAt: string
  industry: string
  verdict: VerdictCode
  annualHours: number
  netSavingsKrw: number
}

interface LocalFeedbackEvent {
  id: string
  assessmentId: string
  agreed: boolean
  usefulScore: number
  comment: string
  createdAt: string
}

/**
 * 초기 방문자가 포트폴리오 OS(2x2 매트릭스 + 파일럿 KPI 추적)를 즉시 체감할 수 있도록
 * 현실적인 3개 과제(파일럿 성공 / 개선 필요 / NON-AI 반려)를 기본 시드로 제공.
 * 사용자가 언제든 삭제하거나 본인 진단 과제로 대체 가능.
 */
function buildSeedPortfolio(): PortfolioItem[] {
  const coa = evaluateAssessment(SCENARIO_PRESETS[0].input, 'seed_coa')
  const rfp = evaluateAssessment(SCENARIO_PRESETS[1].input, 'seed_rfp')
  const excel = evaluateAssessment(SCENARIO_PRESETS[2].input, 'seed_excel')
  const cs = evaluateAssessment(SCENARIO_PRESETS[3].input, 'seed_cs')

  return [
    {
      id: coa.id,
      createdAt: '2026-12-18T09:30:00.000Z',
      result: coa,
      tracking: {
        status: 'PILOTING',
        actualAdoptionPct: 82,
        actualTimeSavedPct: 68,
        actualEditRatePct: 12,
        pilotWeeks: 2,
        ownerNote: '품질팀 챔피언 2명과 2주 시범 완료. PDF 스캔본 오인식 3건만 규칙 보정 후 확산 준비 완료.',
        updatedAt: '2026-12-26T14:00:00.000Z',
      },
    },
    {
      id: rfp.id,
      createdAt: '2026-12-20T11:00:00.000Z',
      result: rfp,
      tracking: {
        status: 'PILOTING',
        actualAdoptionPct: 58,
        actualTimeSavedPct: 45,
        actualEditRatePct: 31,
        pilotWeeks: 2,
        ownerNote: 'HWP 표 파싱 정확도 이슈로 수정률이 31%. 2주 한시 보완 후 재측정 예정.',
        updatedAt: '2026-12-27T16:20:00.000Z',
      },
    },
    {
      id: excel.id,
      createdAt: '2026-12-21T15:10:00.000Z',
      result: excel,
      tracking: {
        status: 'KILLED',
        actualAdoptionPct: 0,
        actualTimeSavedPct: 0,
        actualEditRatePct: 0,
        pilotWeeks: 0,
        ownerNote: 'AI 구축 반려(NON-AI). Power Query 템플릿으로 3일 만에 대체해 AI 예산 1,800만원 절감.',
        updatedAt: '2026-12-22T10:00:00.000Z',
      },
    },
    {
      id: cs.id,
      createdAt: '2026-12-23T10:15:00.000Z',
      result: cs,
      tracking: {
        status: 'TRIAGED',
        actualAdoptionPct: 0,
        actualTimeSavedPct: 0,
        actualEditRatePct: 0,
        pilotWeeks: 0,
        ownerNote: '자동 발송 범위 삭제 및 개인신용정보 마스킹 요건 합의 대기 중.',
        updatedAt: '2026-12-23T10:15:00.000Z',
      },
    },
  ]
}

export function loadPortfolio(): PortfolioItem[] {
  try {
    const raw = localStorage.getItem(PORTFOLIO_KEY)
    if (!raw) {
      const seeded = buildSeedPortfolio()
      localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw) as PortfolioItem[]
  } catch {
    return buildSeedPortfolio()
  }
}

export function savePortfolio(items: PortfolioItem[]): void {
  try {
    localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(items))
  } catch {
    // ignore quota errors
  }
}

export async function recordAssessmentTelemetry(
  result: EvaluationResult,
  source: 'direct' | 'linkedin' | 'preset' = 'direct'
): Promise<void> {
  // 1) 로컬 백업 저장
  try {
    const raw = localStorage.getItem(LOCAL_TELEMETRY_KEY)
    const list: LocalTelemetryEvent[] = raw ? JSON.parse(raw) : []
    list.unshift({
      id: result.id,
      createdAt: result.evaluatedAt,
      industry: result.input.industry,
      verdict: result.verdict,
      annualHours: result.roi.annualHoursCurrent,
      netSavingsKrw: result.roi.netFirstYearBenefitKrw,
    })
    localStorage.setItem(LOCAL_TELEMETRY_KEY, JSON.stringify(list.slice(0, 200)))
  } catch {
    // ignore
  }

  // 2) Cloudflare Pages Function API로 익명 집계 전송 (실배포 환경에서 D1에 영구 저장)
  try {
    await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: result.id,
        industry: result.input.industry,
        department: result.input.department,
        taskCategory: result.input.taskCategory,
        verdict: result.verdict,
        totalScore: result.totalScore,
        annualHours: result.roi.annualHoursCurrent,
        netSavingsKrw: result.roi.netFirstYearBenefitKrw,
        paybackMonths: result.roi.paybackMonths,
        hasPii: result.input.hasPiiOrSensitive,
        hasRegulation: result.input.regulationLevel === 'high',
        aiFitScore: result.axes.find((a) => a.key === 'aiFit')?.score ?? 0,
        readinessScore: result.axes.find((a) => a.key === 'readiness')?.score ?? 0,
        riskScore: result.axes.find((a) => a.key === 'governance')?.score ?? 0,
        adoptionScore: result.axes.find((a) => a.key === 'adoption')?.score ?? 0,
        source,
      }),
    })
  } catch {
    // 로컬 Vite 전용 실행 시 API 미존재 — 정상 fallback
  }
}

export async function submitUserFeedback(payload: {
  assessmentId: string
  agreed: boolean
  usefulScore: number
  comment: string
}): Promise<boolean> {
  const entry: LocalFeedbackEvent = {
    id: `fb_${Date.now().toString(36)}`,
    ...payload,
    createdAt: new Date().toISOString(),
  }

  try {
    const raw = localStorage.getItem(LOCAL_FEEDBACK_KEY)
    const list: LocalFeedbackEvent[] = raw ? JSON.parse(raw) : []
    list.unshift(entry)
    localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(list.slice(0, 200)))
  } catch {
    // ignore
  }

  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function recordQuickQuizTelemetry(payload: {
  companySize: string
  tier: CompanyTierId
  companyHash?: string | null
  maskedName?: string | null
  industry?: string
  region?: string
  archetypeId: QuickArchetypeId
  score: number
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F'
  source: string
}): Promise<void> {
  const id = `qz_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`
  try {
    const raw = localStorage.getItem(LOCAL_QUIZ_KEY)
    const list: LocalQuizEvent[] = raw ? JSON.parse(raw) : []
    list.unshift({
      id,
      companySize: payload.companySize,
      tier: payload.tier,
      companyHash: payload.companyHash ?? null,
      maskedName: payload.maskedName ?? null,
      industry: payload.industry ?? '기타 비IT 중견·중소',
      region: payload.region ?? '전국',
      archetypeId: payload.archetypeId,
      score: payload.score,
      grade: payload.grade,
      createdAt: new Date().toISOString(),
    })
    localStorage.setItem(LOCAL_QUIZ_KEY, JSON.stringify(list.slice(0, 300)))
  } catch {
    // ignore
  }

  try {
    await fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload }),
    })
  } catch {
    // local fallback
  }
}

export async function fetchRankings(): Promise<{
  mode: 'live' | 'local'
  hasRealEntries: boolean
  entries: RankingEntry[]
}> {
  // 1) Cloudflare D1 실서버 랭킹 시도
  try {
    const res = await fetch('/api/rankings')
    if (res.ok) {
      const data = (await res.json()) as { mode?: 'live'; entries?: RankingEntry[] }
      if (Array.isArray(data.entries)) {
        if (data.entries.length > 0) {
          return { mode: 'live', hasRealEntries: true, entries: data.entries }
        }
        return { mode: 'live', hasRealEntries: false, entries: PREVIEW_SAMPLE_RANKINGS }
      }
    }
  } catch {
    // fallback to local session
  }

  // 2) 로컬 세션에서 실측된 마스킹 기업 집계
  let quizzes: LocalQuizEvent[] = []
  try {
    quizzes = JSON.parse(localStorage.getItem(LOCAL_QUIZ_KEY) || '[]')
  } catch {
    quizzes = []
  }

  const grouped = new Map<
    string,
    {
      maskedName: string
      tier: CompanyTierId
      industry: string
      region: string
      totalScore: number
      count: number
      latestArch: QuickArchetypeId
    }
  >()

  for (const q of quizzes) {
    if (!q.companyHash || !q.maskedName) continue
    const prev = grouped.get(q.companyHash)
    if (prev) {
      prev.totalScore += q.score
      prev.count += 1
    } else {
      grouped.set(q.companyHash, {
        maskedName: q.maskedName,
        tier: q.tier ?? 'mid',
        industry: q.industry ?? '기타 비IT 중견·중소',
        region: q.region ?? '전국',
        totalScore: q.score,
        count: 1,
        latestArch: q.archetypeId,
      })
    }
  }

  const toGrade = (s: number): RankingEntry['grade'] =>
    s >= 85 ? 'S' : s >= 72 ? 'A' : s >= 58 ? 'B' : s >= 42 ? 'C' : s >= 28 ? 'D' : 'F'

  const realEntries: RankingEntry[] = Array.from(grouped.entries())
    .map(([companyHash, g]) => {
      const avgScore = Math.round(g.totalScore / g.count)
      return {
        companyHash,
        maskedName: g.maskedName,
        tier: g.tier,
        industry: g.industry,
        region: g.region,
        avgScore,
        grade: toGrade(avgScore),
        topArchetypeId: g.latestArch,
        participants: g.count,
        isSample: false,
      }
    })
    .sort((a, b) => b.avgScore - a.avgScore || b.participants - a.participants)

  if (realEntries.length > 0) {
    return { mode: 'local', hasRealEntries: true, entries: realEntries }
  }
  return { mode: 'local', hasRealEntries: false, entries: PREVIEW_SAMPLE_RANKINGS }
}

export async function fetchTelemetryStats(): Promise<TelemetryStats> {
  try {
    const res = await fetch('/api/stats')
    if (res.ok) {
      const data = (await res.json()) as TelemetryStats
      if (data && typeof data.totalAssessments === 'number') {
        return {
          ...data,
          totalQuickQuizzes: data.totalQuickQuizzes ?? 0,
          quizArchetypes: data.quizArchetypes ?? [],
        }
      }
    }
  } catch {
    // fallback to local telemetry
  }

  // 로컬 실측 데이터만 정직하게 집계 (가짜 숫자 생성 금지!)
  let events: LocalTelemetryEvent[] = []
  let feedbacks: LocalFeedbackEvent[] = []
  let quizzes: LocalQuizEvent[] = []
  let funnelEvents: LocalFunnelEvent[] = []
  try {
    events = JSON.parse(localStorage.getItem(LOCAL_TELEMETRY_KEY) || '[]')
    feedbacks = JSON.parse(localStorage.getItem(LOCAL_FEEDBACK_KEY) || '[]')
    quizzes = JSON.parse(localStorage.getItem(LOCAL_QUIZ_KEY) || '[]')
    funnelEvents = JSON.parse(localStorage.getItem(LOCAL_FUNNEL_KEY) || '[]')
  } catch {
    events = []
    feedbacks = []
    quizzes = []
    funnelEvents = []
  }

  const buildLocalFunnel = (): FunnelStats => {
    const allSessions = new Set<string>()
    const mobileSessions = new Set<string>()
    const byEvent = new Map<string, Set<string>>()
    const bySource = new Map<string, Set<string>>()
    let pageViews = 0
    for (const ev of funnelEvents) {
      allSessions.add(ev.sessionId)
      if (ev.device === 'mobile') mobileSessions.add(ev.sessionId)
      if (ev.eventName === 'page_view') pageViews++
      if (!byEvent.has(ev.eventName)) byEvent.set(ev.eventName, new Set())
      byEvent.get(ev.eventName)!.add(ev.sessionId)
      if (!bySource.has(ev.source)) bySource.set(ev.source, new Set())
      bySource.get(ev.source)!.add(ev.sessionId)
    }
    const shareSet = new Set<string>([
      ...(byEvent.get('share_copy') ?? []),
      ...(byEvent.get('share_png') ?? []),
    ])
    return {
      uniqueVisitors: allSessions.size,
      pageViews,
      quizStarts: byEvent.get('quiz_start')?.size ?? 0,
      quizCompletes: byEvent.get('quiz_complete')?.size ?? 0,
      shareClicks: shareSet.size,
      deepRoiClicks: byEvent.get('deep_roi_click')?.size ?? 0,
      rankingViews: byEvent.get('ranking_view')?.size ?? 0,
      reportViews: byEvent.get('report_view')?.size ?? 0,
      mobilePct: allSessions.size > 0 ? Math.round((mobileSessions.size / allSessions.size) * 100) : 0,
      sources: Array.from(bySource.entries())
        .map(([source, set]) => ({ source, sessions: set.size }))
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 6),
    }
  }

  const verdictCounts: Record<VerdictCode, number> = {
    GO: 0,
    CONDITIONAL: 0,
    NON_AI: 0,
    NO_GO: 0,
  }
  const industryMap = new Map<string, number>()
  const quizMap = new Map<string, number>()

  let totalHours = 0
  let totalSavings = 0
  for (const e of events) {
    verdictCounts[e.verdict] = (verdictCounts[e.verdict] ?? 0) + 1
    totalHours += e.annualHours
    totalSavings += e.netSavingsKrw
    industryMap.set(e.industry, (industryMap.get(e.industry) ?? 0) + 1)
  }

  for (const q of quizzes) {
    quizMap.set(q.archetypeId, (quizMap.get(q.archetypeId) ?? 0) + 1)
  }

  const agreedCount = feedbacks.filter((f) => f.agreed).length
  const avgUseful =
    feedbacks.length > 0
      ? Number((feedbacks.reduce((s, f) => s + f.usefulScore, 0) / feedbacks.length).toFixed(1))
      : null

  return {
    mode: 'local',
    totalAssessments: events.length,
    totalQuickQuizzes: quizzes.length,
    quizArchetypes: Array.from(quizMap.entries())
      .map(([archetypeId, count]) => ({ archetypeId, count }))
      .sort((a, b) => b.count - a.count),
    verdictCounts,
    avgAnnualHours: events.length > 0 ? Math.round(totalHours / events.length) : 0,
    avgNetSavingsKrw: events.length > 0 ? Math.round(totalSavings / events.length) : 0,
    feedbackCount: feedbacks.length,
    agreementRatePct: feedbacks.length > 0 ? Math.round((agreedCount / feedbacks.length) * 100) : null,
    avgUsefulScore: avgUseful,
    topIndustries: Array.from(industryMap.entries())
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    funnel: buildLocalFunnel(),
    recentUpdatedAt: new Date().toISOString(),
  }
}

export async function requestAiDeepReview(
  result: EvaluationResult
): Promise<{ available: boolean; provider?: string; analysis?: string; error?: string }> {
  try {
    const res = await fetch('/api/ai-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskName: result.input.taskName,
        industry: result.input.industry,
        department: result.input.department,
        description: result.input.description,
        verdict: result.verdict,
        totalScore: result.totalScore,
        roiSummary: {
          annualHours: result.roi.annualHoursCurrent,
          netFirstYearBenefitKrw: result.roi.netFirstYearBenefitKrw,
          paybackMonths: result.roi.paybackMonths,
        },
      }),
    })
    const data = await res.json()
    return data
  } catch {
    return {
      available: false,
      error: '서버 API가 연결되지 않은 로컬 모드입니다. Cloudflare Pages 배포 후 OPENAI_API_KEY 또는 GEMINI_API_KEY를 설정하면 자유 서술 기반 AI 심층 자문이 활성화됩니다.',
    }
  }
}

/**
 * PMO 운영 의사결정 로그 (투명성 원칙: 실제 배포·개선·삭제 기록만 누적)
 */
export const PMO_DECISION_LOG: DecisionLogEntry[] = [
  {
    date: '2026-12-28',
    version: 'v1.1.0',
    type: 'ITERATE',
    title: '첫 화면을 "45초 우리 회사 AX 가능성 팩트폭격 진단기"로 전면 개편',
    evidence:
      '링크드인 첫 방문자에게 바로 15개 항목의 ROI·인건비 입력을 요구하면 초기 이탈이 크다는 퍼널 병목 확인.',
    action:
      '8문항 45초 공감 테스트(6가지 한국 회사 유형 + 공유용 PNG 진단서)를 1단계 훅으로 올리고, 처방전 하단에서 3분 정밀 ROI·품의서로 자연 전환되도록 재설계.',
  },
  {
    date: '2026-12-28',
    version: 'v1.0.0',
    type: 'LAUNCH',
    title: 'AX Gate MVP v1.0 설계 및 배포 — Anti-Hype 규칙 엔진 우선 채택',
    evidence:
      'AX·경영혁신 공고 311건 분석 결과, 현업 협업(66%)·ROI/원가(29%)·PMO 거버넌스(31%)가 핵심이나 대다수 진단 도구는 무조건 AI 도입을 권고함.',
    action:
      'LLM 환각을 배제한 5축 결정론적 규칙 엔진 + 숨은 비용(HITL 검수·교육비) ROI 시뮬레이터 + NON-AI 명시적 반려 로직 탑재.',
  },
  {
    date: '2026-12-28',
    version: 'v1.0.0',
    type: 'GOVERNANCE',
    title: '개인정보·회사명 미수집 원칙(Zero-PII Telemetry) 적용',
    evidence:
      '비IT 현업 담당자가 사내 업무를 입력할 때 보안·유출 우려로 이탈하는 것을 방지해야 함.',
    action:
      '서버 D1 텔레메트리에는 업종·유형·익명 점수·판정 결과만 전송하고, 업무 상세 서술과 과제명은 브라우저 로컬에만 보관.',
  },
  {
    date: '2026-12-28',
    version: 'v1.0.0',
    type: 'KILL',
    title: '[의도적 제외] 회원가입/로그인 및 복잡한 백엔드 워크플로우 v1에서 삭제',
    evidence:
      '초기 2주 목표(완주 진단 50건+) 달성에 로그인 장벽은 치명적 전환 이탈 요인임.',
    action:
      '로그인 없이 45초 가능성 진단 → 3분 품의서 출력 → 로컬 포트폴리오 저장까지 완결시키고, 2주 실측 전환율 확인 후 팀 공유 기능 확장 여부 결정.',
  },
]
