import React, { useState } from 'react'
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react'
import { AssessmentInput, EvaluationResult, VerdictCode } from '../types'
import { formatKrw } from '../engine/evaluator'
import { requestAiDeepReview, submitUserFeedback } from '../lib/storage'

interface Props {
  result: EvaluationResult
  onAdjustInput: (next: AssessmentInput) => void
  onSaveToPortfolio: (result: EvaluationResult) => void
  onBackToEdit: () => void
  isSavedInPortfolio: boolean
}

const VERDICT_THEME: Record<
  VerdictCode,
  { bg: string; border: string; badge: string; text: string; icon: React.ReactNode }
> = {
  GO: {
    bg: 'bg-emerald-50/90',
    border: 'border-emerald-300',
    badge: 'bg-emerald-700 text-white',
    text: 'text-emerald-950',
    icon: <CheckCircle2 className="h-6 w-6 text-emerald-700" />,
  },
  CONDITIONAL: {
    bg: 'bg-amber-50/90',
    border: 'border-amber-300',
    badge: 'bg-amber-600 text-white',
    text: 'text-amber-950',
    icon: <AlertCircle className="h-6 w-6 text-amber-700" />,
  },
  NON_AI: {
    bg: 'bg-indigo-50/90',
    border: 'border-indigo-300',
    badge: 'bg-indigo-700 text-white',
    text: 'text-indigo-950',
    icon: <ShieldCheck className="h-6 w-6 text-indigo-700" />,
  },
  NO_GO: {
    bg: 'bg-rose-50/90',
    border: 'border-rose-300',
    badge: 'bg-rose-700 text-white',
    text: 'text-rose-950',
    icon: <XCircle className="h-6 w-6 text-rose-700" />,
  },
}

type ResultTab = 'roi_gov' | 'pilot_kill' | 'cases' | 'memo'

export const ResultView: React.FC<Props> = ({
  result,
  onAdjustInput,
  onSaveToPortfolio,
  onBackToEdit,
  isSavedInPortfolio,
}) => {
  const [activeTab, setActiveTab] = useState<ResultTab>('roi_gov')
  const [copied, setCopied] = useState(false)
  const [feedbackSent, setFeedbackSent] = useState(false)
  const [feedbackAgreed, setFeedbackAgreed] = useState<boolean | null>(null)
  const [feedbackScore, setFeedbackScore] = useState(5)
  const [feedbackComment, setFeedbackComment] = useState('')

  const [aiLoading, setAiLoading] = useState(false)
  const [aiReview, setAiReview] = useState<{
    available: boolean
    provider?: string
    analysis?: string
    error?: string
  } | null>(null)

  const theme = VERDICT_THEME[result.verdict]
  const { input, roi } = result

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(result.executiveMarkdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handlePrintMemo = () => {
    setActiveTab('memo')
    setTimeout(() => window.print(), 120)
  }

  const handleSendFeedback = async () => {
    if (feedbackAgreed === null) return
    await submitUserFeedback({
      assessmentId: result.id,
      agreed: feedbackAgreed,
      usefulScore: feedbackScore,
      comment: feedbackComment.trim(),
    })
    setFeedbackSent(true)
  }

  const handleAiDeepReview = async () => {
    setAiLoading(true)
    const res = await requestAiDeepReview(result)
    setAiReview(res)
    setAiLoading(false)
  }

  return (
    <div className="space-y-6">
      {/* 상단 액션 바 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToEdit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          입력 조건 수정하기
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSaveToPortfolio(result)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              isSavedInPortfolio
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isSavedInPortfolio ? (
              <>
                <Check className="h-3.5 w-3.5" />
                포트폴리오에 저장됨
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" />
                AX 포트폴리오에 등록
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '품의서 복사 완료' : '품의서 Markdown 복사'}
          </button>

          <button
            type="button"
            onClick={handlePrintMemo}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
          >
            <Printer className="h-3.5 w-3.5" />
            1-Page 품의서 PDF/인쇄
          </button>
        </div>
      </div>

      {/* 핵심 판정 배너 */}
      <section className={`no-print rounded-2xl border-2 p-6 ${theme.bg} ${theme.border}`}>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wide ${theme.badge}`}>
                {result.verdict}
              </span>
              <span className="text-xs font-semibold text-slate-600">
                {input.industry} · {input.department}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 shrink-0">{theme.icon}</div>
              <div>
                <h2 className={`text-xl font-extrabold tracking-tight sm:text-2xl ${theme.text}`}>
                  {result.verdictTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-700">{result.verdictSubtitle}</p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-xl bg-white/85 px-5 py-3.5 shadow-xs">
            <div className="text-right">
              <div className="text-[11px] font-semibold text-slate-500">PMO 종합 점수</div>
              <div className="text-3xl font-black text-slate-900">
                {result.totalScore}
                <span className="text-sm font-semibold text-slate-400"> / 100</span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div className="text-right">
              <div className="text-[11px] font-semibold text-slate-500">12개월 순효과</div>
              <div
                className={`text-lg font-extrabold ${
                  roi.netFirstYearBenefitKrw > 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {formatKrw(roi.netFirstYearBenefitKrw)}
              </div>
            </div>
          </div>
        </div>

        {/* 판정 핵심 근거 */}
        <div className="mt-5 grid gap-2.5 md:grid-cols-3">
          {result.verdictReasons.map((reason, idx) => (
            <div key={idx} className="rounded-xl bg-white/80 p-3.5 text-xs leading-relaxed text-slate-800">
              <span className="mr-1.5 font-extrabold text-slate-900">0{idx + 1}.</span>
              {reason}
            </div>
          ))}
        </div>

        {result.nonAiAlternative && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-white p-4">
            <div className="text-xs font-extrabold text-indigo-800">PMO 권장 비(非)AI 해결 대안</div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{result.nonAiAlternative}</p>
          </div>
        )}
      </section>

      {/* 5축 평가 요약 카드 */}
      <section className="no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {result.axes.map((axis) => {
          const barColor =
            axis.status === 'strong'
              ? 'bg-emerald-600'
              : axis.status === 'caution'
                ? 'bg-amber-500'
                : 'bg-rose-600'
          const badge =
            axis.status === 'strong'
              ? 'bg-emerald-50 text-emerald-700'
              : axis.status === 'caution'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-rose-50 text-rose-700'
          return (
            <div key={axis.key} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{axis.label}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${badge}`}>
                  {axis.score}점
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${axis.score}%` }} />
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600">{axis.summary}</p>
            </div>
          )
        })}
      </section>

      {/* 상세 탭 네비게이션 */}
      <div className="no-print flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {([
          { id: 'roi_gov', label: 'ROI 민감도 시뮬레이터 · 거버넌스' },
          { id: 'pilot_kill', label: '2주 파일럿 · 3층 KPI · 중단(Kill) 기준' },
          { id: 'cases', label: `2026 검증 사례 매칭 (${result.matchedCases.length})` },
          { id: 'memo', label: '1-Page 경영진 품의서 (인쇄/PDF)' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 탭 1: ROI 시뮬레이터 + 거버넌스 */}
      {activeTab === 'roi_gov' && (
        <div className="no-print grid gap-6 lg:grid-cols-12">
          {/* 좌측: 실시간 숨은 비용 ROI 시뮬레이터 */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-orange-600" />
                <h3 className="text-base font-bold text-slate-900">숨은 비용(Hidden Cost) 반영 ROI 시뮬레이터</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">슬라이더 조작 시 판정 실시간 재계산</span>
            </div>

            {/* 4대 핵심 재무 KPI */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">12개월 ROI</div>
                <div
                  className={`mt-1 text-lg font-black ${
                    roi.roi12MonthPct > 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {roi.roi12MonthPct}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">투자회수기간</div>
                <div className="mt-1 text-lg font-black text-slate-900">
                  {roi.paybackMonths ? `${roi.paybackMonths}개월` : '회수 불가'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">연 순절감 시간</div>
                <div className="mt-1 text-lg font-black text-slate-900">
                  {Math.round(roi.netSavedHoursYear).toLocaleString('ko-KR')}h
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">손익분기 최소 사용률</div>
                <div
                  className={`mt-1 text-lg font-black ${
                    roi.breakevenAdoptionPct <= 70 ? 'text-slate-900' : 'text-rose-700'
                  }`}
                >
                  {roi.breakevenAdoptionPct > 100 ? '100%↑' : `${roi.breakevenAdoptionPct}%`}
                </div>
              </div>
            </div>

            {/* 비용 워터폴 요약 */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
              <div className="font-bold text-slate-800">왜 단순 절감액보다 낮게 나오나요? (PMO 원가 구조)</div>
              <div className="mt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    ① AI 초안 생성 총 절감액 ({roi.grossSavedHoursYear}h)
                  </span>
                  <span className="font-bold text-emerald-700">+ {formatKrw(roi.grossSavingsKrw)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    ② <b>숨은 비용:</b> 사람 검수·오류 수정(HITL) 시간 ({roi.hitlReviewHoursYear}h)
                  </span>
                  <span className="font-bold text-rose-600">- {formatKrw(roi.hitlCostKrw)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    ③ 초기 구축비 + 12개월 운영비 + 변화관리·교육비
                  </span>
                  <span className="font-bold text-rose-600">- {formatKrw(roi.firstYearTotalCostKrw)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-extrabold">
                  <span className="text-slate-900">1차년도 진짜 순경제효과</span>
                  <span className={roi.netFirstYearBenefitKrw > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    {formatKrw(roi.netFirstYearBenefitKrw)}
                  </span>
                </div>
              </div>
            </div>

            {/* 실시간 민감도 슬라이더 5종 */}
            <div className="space-y-4 pt-1">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">현업 실사용률 가정 (Adoption Rate)</span>
                  <span className="font-bold text-slate-900">{input.expectedAdoptionPct}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={input.expectedAdoptionPct}
                  onChange={(e) => onAdjustInput({ ...input, expectedAdoptionPct: Number(e.target.value) })}
                  className="mt-1 w-full accent-slate-900"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">AI 출력 정확도 가정 (낮을수록 사람 검수·재작업비 급증)</span>
                  <span className="font-bold text-slate-900">{input.expectedAiAccuracyPct}%</span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={98}
                  step={1}
                  value={input.expectedAiAccuracyPct}
                  onChange={(e) => onAdjustInput({ ...input, expectedAiAccuracyPct: Number(e.target.value) })}
                  className="mt-1 w-full accent-slate-900"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">초기 구축 · 도입비</span>
                  <span className="font-bold text-slate-900">{formatKrw(input.buildCostKrw)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100000000}
                  step={2000000}
                  value={input.buildCostKrw}
                  onChange={(e) => onAdjustInput({ ...input, buildCostKrw: Number(e.target.value) })}
                  className="mt-1 w-full accent-slate-900"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">월 운영 · API비</span>
                    <span className="font-bold text-slate-900">{formatKrw(input.monthlyOpsCostKrw)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5000000}
                    step={50000}
                    value={input.monthlyOpsCostKrw}
                    onChange={(e) => onAdjustInput({ ...input, monthlyOpsCostKrw: Number(e.target.value) })}
                    className="mt-1 w-full accent-slate-900"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">현업 교육 · 변화관리비</span>
                    <span className="font-bold text-slate-900">{formatKrw(input.trainingCostKrw)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20000000}
                    step={500000}
                    value={input.trainingCostKrw}
                    onChange={(e) => onAdjustInput({ ...input, trainingCostKrw: Number(e.target.value) })}
                    className="mt-1 w-full accent-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 우측: 거버넌스 & 선택형 AI 심층 자문 */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900">필수 거버넌스 · 통제선 체크리스트</h3>
              <p className="mt-1 text-xs text-slate-500">
                도구 도입 전 반드시 문서로 합의해야 할 보안·승인·품질 기준입니다.
              </p>

              <div className="mt-4 space-y-3">
                {result.governance.map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 p-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                          item.level === 'MUST'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.level}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{item.category}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-800">{item.rule}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 선택형 LLM 심층 자문 카드 */}
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-orange-400" />
                  <h4 className="text-sm font-bold">AI 심층 병목 자문 (선택 기능)</h4>
                </div>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">Optional LLM</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                핵심 점수·ROI는 환각 없는 규칙 엔진으로 계산했습니다. 작성하신 자유 서술을 기반으로 숨겨진 예외 케이스와 현업 설득 질문을 추가로 뽑을 수 있습니다.
              </p>

              {!aiReview && (
                <button
                  type="button"
                  onClick={handleAiDeepReview}
                  disabled={aiLoading}
                  className="mt-3.5 w-full rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60"
                >
                  {aiLoading ? 'AI가 업무 서술을 분석 중...' : '자유 서술 기반 AI 심층 자문 실행'}
                </button>
              )}

              {aiReview && (
                <div className="mt-3.5 rounded-xl bg-white/10 p-3.5 text-xs leading-relaxed text-slate-100">
                  {aiReview.available && aiReview.analysis ? (
                    <div className="whitespace-pre-wrap">{aiReview.analysis}</div>
                  ) : (
                    <div className="text-amber-200">{aiReview.error}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 탭 2: 2주 파일럿 & Kill 기준 */}
      {activeTab === 'pilot_kill' && (
        <div className="no-print space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              3층 KPI 및 사전 합의 중단(Kill) 기준표
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              파일럿 시작 전, 현업 부서장과 경영진이 "어떤 숫자가 나오면 미련 없이 접을지" 먼저 합의해야 좀비 AI 프로젝트를 막습니다.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-900 text-slate-600">
                    <th className="py-2.5 pr-4 font-bold">층위</th>
                    <th className="py-2.5 pr-4 font-bold">측정 지표</th>
                    <th className="py-2.5 pr-4 font-bold">현재 기준선</th>
                    <th className="py-2.5 pr-4 font-bold text-emerald-700">확산 합격 목표</th>
                    <th className="py-2.5 font-bold text-rose-700">즉시 중단(Kill) 조건</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {result.kpiRules.map((k, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-extrabold text-slate-900">{k.layer}</td>
                      <td className="py-3 pr-4 text-slate-800">{k.metric}</td>
                      <td className="py-3 pr-4 text-slate-600">{k.baseline}</td>
                      <td className="py-3 pr-4 font-bold text-emerald-700">{k.target}</td>
                      <td className="py-3 font-semibold text-rose-700">{k.killThreshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">2주 실행 · 시범 운영 로드맵</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {result.pilotPlan.map((step, idx) => (
                <div key={idx} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                        {step.phase}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">{step.owner}</span>
                    </div>
                    <p className="mt-3 text-xs font-medium leading-relaxed text-slate-800">{step.deliverable}</p>
                  </div>
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] font-semibold text-amber-900">
                    Gate 체크: {step.checkpoint}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 탭 3: 2026 검증 실사례 */}
      {activeTab === 'cases' && (
        <div className="no-print space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            <b>2026년 검증 원칙:</b> 2025년 이전의 낡은 사례나 출처 없는 수치는 제외했습니다. 입력하신 업종·업무·리스크 조건과 가장 밀접한 <b>2026년 국내외 공개 사례 및 안티패턴</b>을 자동 매칭했습니다.
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {result.matchedCases.map((c) => (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        c.isAntiPattern
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {c.isAntiPattern ? '주의 · 안티패턴' : `${c.region} 성공·기준 사례`}
                    </span>
                    <span className="text-[11px] text-slate-400">{c.publishedDate.slice(0, 7)}</span>
                  </div>
                  <h4 className="mt-3 text-base font-extrabold text-slate-900">{c.company}</h4>
                  <p className="mt-1 text-xs text-slate-600">{c.whatChanged}</p>

                  <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs font-bold leading-relaxed text-slate-900">
                    {c.metrics}
                  </div>

                  <p className="mt-3 border-l-2 border-orange-500 pl-3 text-xs font-semibold leading-relaxed text-slate-700">
                    PMO 시사점: {c.insight}
                  </p>
                </div>

                <a
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900"
                >
                  출처: {c.sourceLabel}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 탭 4: 1-Page 경영진 품의서 (A4 인쇄 최적화) */}
      {activeTab === 'memo' && (
        <section className="print-sheet mx-auto max-w-4xl rounded-2xl border border-slate-300 bg-white p-8 shadow-sm">
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-orange-600">
                <FileText className="h-4 w-4" />
                AX PMO 과제 타당성 검토 보고서 (1-Page Executive Brief)
              </div>
              <h2 className="mt-1 text-2xl font-black text-slate-900">{input.taskName}</h2>
              <p className="mt-1 text-xs text-slate-600">
                작성일: {result.evaluatedAt.slice(0, 10)} · 업종/부서: {input.industry} / {input.department} · 대상 인원: {input.teamMembers}명
              </p>
            </div>
            <div className="text-right">
              <span className={`inline-block rounded-lg px-3 py-1.5 text-sm font-black ${theme.badge}`}>
                판정: {result.verdict} ({result.totalScore}점)
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-5 text-xs leading-relaxed">
            {/* 1. 요약 결론 */}
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="font-extrabold text-slate-900">1. 검토 결론 및 핵심 근거</div>
              <p className="mt-1 font-semibold text-slate-800">{result.verdictTitle} — {result.verdictSubtitle}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                {result.verdictReasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
                {result.nonAiAlternative && (
                  <li className="font-bold text-indigo-800">대안 권고: {result.nonAiAlternative}</li>
                )}
              </ul>
            </div>

            {/* 2. As-Is 및 ROI 표 */}
            <div>
              <div className="mb-2 font-extrabold text-slate-900">2. 현황(As-Is) 및 12개월 ROI 추정 (검수·교육비 차감 기준)</div>
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <tbody>
                  <tr className="bg-slate-50">
                    <td className="border border-slate-300 px-3 py-2 font-bold">현재 투입 규모</td>
                    <td className="border border-slate-300 px-3 py-2">
                      월 {input.monthlyVolume.toLocaleString('ko-KR')}건 × {input.minutesPerTask}분 = 연 {roi.annualHoursCurrent}시간 ({formatKrw(roi.annualLaborCostCurrentKrw)})
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-bold">1차년도 총 투자·운영비</td>
                    <td className="border border-slate-300 px-3 py-2">{formatKrw(roi.firstYearTotalCostKrw)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-2 font-bold">연 순절감 시간 (HITL 차감)</td>
                    <td className="border border-slate-300 px-3 py-2">
                      {roi.netSavedHoursYear}시간 (총 {roi.grossSavedHoursYear}h - 검수 {roi.hitlReviewHoursYear}h)
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-bold">12개월 순경제효과 / ROI</td>
                    <td className="border border-slate-300 px-3 py-2 font-extrabold">
                      {formatKrw(roi.netFirstYearBenefitKrw)} ({roi.roi12MonthPct}%)
                    </td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="border border-slate-300 px-3 py-2 font-bold">투자회수기간 (Payback)</td>
                    <td className="border border-slate-300 px-3 py-2">
                      {roi.paybackMonths ? `약 ${roi.paybackMonths}개월` : '12개월 내 회수 불가'}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-bold">손익분기 최소 사용률</td>
                    <td className="border border-slate-300 px-3 py-2">
                      {roi.breakevenAdoptionPct > 100 ? '100% 초과 (예산 축소 필요)' : `${roi.breakevenAdoptionPct}%`}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3. 거버넌스 & Kill 기준 */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-300 p-3.5">
                <div className="font-extrabold text-slate-900">3. 필수 거버넌스 · 통제 조건</div>
                <ul className="mt-2 space-y-1.5 text-[11px] text-slate-700">
                  {result.governance.slice(0, 4).map((g, i) => (
                    <li key={i}>
                      <b>[{g.level}] {g.category}:</b> {g.rule}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-300 p-3.5">
                <div className="font-extrabold text-slate-900">4. 파일럿 KPI 및 사전 중단(Kill) 기준</div>
                <ul className="mt-2 space-y-1.5 text-[11px] text-slate-700">
                  {result.kpiRules.map((k, i) => (
                    <li key={i}>
                      <b>{k.layer}:</b> 목표 {k.target} / <span className="font-semibold text-rose-700">중단: {k.killThreshold}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. 2026 참고 사례 */}
            <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-600">
              <span className="font-bold text-slate-900">참고 2026 실사례: </span>
              {result.matchedCases.map((c) => `${c.company}(${c.metrics})`).join(' · ')}
            </div>
          </div>
        </section>
      )}

      {/* 실서비스 품질 검증 피드백 바 */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        {feedbackSent ? (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            현업 피드백이 PMO 운영 관제판에 반영되었습니다. 실제 판정 동의율과 규칙 개선에 활용됩니다.
          </div>
        ) : (
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-xs font-extrabold text-slate-900">
                이 AX PMO 판정이 현장 감각과 맞았나요? (실서비스 품질 KPI 측정)
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                "판정 동의율"이 60% 미만으로 떨어지면 규칙 가중치를 즉시 수정합니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFeedbackAgreed(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  feedbackAgreed === true
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                판정에 동의함
              </button>
              <button
                type="button"
                onClick={() => setFeedbackAgreed(false)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  feedbackAgreed === false
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                이견 있음
              </button>

              {feedbackAgreed !== null && (
                <>
                  <select
                    value={feedbackScore}
                    onChange={(e) => setFeedbackScore(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                  >
                    <option value={5}>유용함 5/5</option>
                    <option value={4}>유용함 4/5</option>
                    <option value={3}>보통 3/5</option>
                    <option value={2}>아쉬움 2/5</option>
                    <option value={1}>부족함 1/5</option>
                  </select>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="한 줄 의견 (선택)"
                    className="w-44 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSendFeedback}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    제출
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
