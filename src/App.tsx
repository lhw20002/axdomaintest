import React, { useEffect, useState } from 'react'
import {
  Activity,
  Compass,
  Flame,
  Layers,
  ShieldCheck,
  Trophy,
} from 'lucide-react'
import { AssessmentInput, EvaluationResult, IndustryType, PilotTracking, PortfolioItem } from './types'
import { DEFAULT_INPUT, SCENARIO_PRESETS } from './data/presets'
import { QuickQuizResult } from './data/quickQuiz'
import { evaluateAssessment } from './engine/evaluator'
import {
  loadPortfolio,
  recordAssessmentTelemetry,
  recordQuickQuizTelemetry,
  savePortfolio,
} from './lib/storage'
import { QuickAxQuiz } from './components/QuickAxQuiz'
import { RankingBoard } from './components/RankingBoard'
import { DiagnosisWizard } from './components/DiagnosisWizard'
import { ResultView } from './components/ResultView'
import { PortfolioBoard } from './components/PortfolioBoard'
import { PmoOpsDashboard } from './components/PmoOpsDashboard'

type MainTab = 'quick' | 'ranking' | 'diagnose' | 'portfolio' | 'ops'

export function App() {
  const [mainTab, setMainTab] = useState<MainTab>('quick')
  const [input, setInput] = useState<AssessmentInput>(DEFAULT_INPUT)
  const [currentResult, setCurrentResult] = useState<EvaluationResult | null>(null)
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => loadPortfolio())
  const [highlightCompanyHash, setHighlightCompanyHash] = useState<string | null>(null)

  useEffect(() => {
    savePortfolio(portfolio)
  }, [portfolio])

  const getUrlSource = (): string => {
    const utm = new URLSearchParams(window.location.search).get('utm_source')
    return utm || 'direct'
  }

  const handleQuickQuizComplete = (quizResult: QuickQuizResult) => {
    setHighlightCompanyHash(quizResult.companyHash)
    recordQuickQuizTelemetry({
      companySize: quizResult.companySize.id,
      tier: quizResult.tier,
      companyHash: quizResult.companyHash,
      maskedName: quizResult.maskedCompanyName,
      industry: quizResult.company?.industry ?? '기타 비IT 중견·중소',
      region: quizResult.company?.location ?? '전국',
      archetypeId: quizResult.archetype.id,
      score: quizResult.score,
      grade: quizResult.grade,
      source: getUrlSource(),
    })
  }

  const handleJumpToDeepRoi = (presetId: string, industry?: IndustryType) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === presetId)
    if (found) {
      setInput({ ...found.input, ...(industry ? { industry } : {}) })
    } else if (industry) {
      setInput((prev) => ({ ...prev, industry }))
    }
    setCurrentResult(null)
    setMainTab('diagnose')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleGoRanking = (companyHash?: string | null) => {
    if (companyHash) setHighlightCompanyHash(companyHash)
    setMainTab('ranking')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRunDiagnosis = (source: 'direct' | 'preset') => {
    const utm = getUrlSource()
    const telemetrySource = utm === 'linkedin' ? 'linkedin' : source
    const evaluated = evaluateAssessment(input)
    setCurrentResult(evaluated)
    recordAssessmentTelemetry(evaluated, telemetrySource)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAdjustInputInResult = (nextInput: AssessmentInput) => {
    setInput(nextInput)
    if (currentResult) {
      const updated = evaluateAssessment(nextInput, currentResult.id)
      setCurrentResult(updated)
    }
  }

  const handleSaveToPortfolio = (result: EvaluationResult) => {
    setPortfolio((prev) => {
      const exists = prev.some((p) => p.id === result.id)
      if (exists) {
        return prev.map((p) => (p.id === result.id ? { ...p, result } : p))
      }
      const newItem: PortfolioItem = {
        id: result.id,
        createdAt: new Date().toISOString(),
        result,
        tracking: {
          status: result.verdict === 'NON_AI' || result.verdict === 'NO_GO' ? 'KILLED' : 'TRIAGED',
          actualAdoptionPct: 0,
          actualTimeSavedPct: 0,
          actualEditRatePct: 0,
          pilotWeeks: 0,
          ownerNote: '',
          updatedAt: new Date().toISOString(),
        },
      }
      return [newItem, ...prev]
    })
  }

  const handleUpdateTracking = (id: string, tracking: PilotTracking) => {
    setPortfolio((prev) => prev.map((p) => (p.id === id ? { ...p, tracking } : p)))
  }

  const handleDeletePortfolio = (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id))
  }

  const handleOpenReportFromPortfolio = (item: PortfolioItem) => {
    setInput(item.result.input)
    setCurrentResult(item.result)
    setMainTab('diagnose')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isCurrentSaved = currentResult ? portfolio.some((p) => p.id === currentResult.id) : false

  const isQuizMode = mainTab === 'quick'

  return (
    <div className={`min-h-screen text-slate-900 ${isQuizMode ? 'quiz-bg' : 'bg-slate-50'}`}>
      {/* 상단 내비게이션: 심리테스트 화면에서는 가볍고 깔끔하게, PMO 도구 화면에서는 전체 탭 노출 */}
      <header
        className={`no-print sticky top-0 z-30 ${
          isQuizMode
            ? 'bg-transparent py-3'
            : 'border-b border-slate-200 bg-white/90 py-3 backdrop-blur-md'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 ${
            isQuizMode ? 'max-w-[520px]' : 'max-w-6xl flex-wrap'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setMainTab('quick')
              setCurrentResult(null)
            }}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-slate-900">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className={`${isQuizMode ? 'font-quiz-display text-lg' : 'text-sm font-black tracking-tight'} text-slate-900`}>
              AX 가능성 진단기
            </span>
          </button>

          {isQuizMode ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMainTab('ranking')}
                className="inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-900 shadow-[0_2px_0_0_#0f172a] hover:bg-amber-50"
              >
                <Trophy className="h-3 w-3 text-orange-500" />
                랭킹
              </button>
              <button
                type="button"
                onClick={() => setMainTab('diagnose')}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/80 px-3 py-1 text-xs font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900"
              >
                <Compass className="h-3 w-3" />
                PMO 도구
              </button>
            </div>
          ) : (
            <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMainTab('quick')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:text-slate-900"
              >
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                AX 테스트
              </button>
              <button
                type="button"
                onClick={() => setMainTab('ranking')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainTab === 'ranking'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trophy className={`h-3.5 w-3.5 ${mainTab === 'ranking' ? 'text-orange-500' : ''}`} />
                AX 랭킹
              </button>
              <button
                type="button"
                onClick={() => setMainTab('diagnose')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainTab === 'diagnose'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                3분 ROI·품의서
              </button>
              <button
                type="button"
                onClick={() => setMainTab('portfolio')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainTab === 'portfolio'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                포트폴리오
                <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                  {portfolio.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMainTab('ops')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainTab === 'ops'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                운영 관제판
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* 정밀 진단 탭 진입 시 간결한 헤더 */}
      {mainTab === 'diagnose' && !currentResult && (
        <section className="no-print border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                Step 2 · 실무 과제 정밀 ROI · 품의서 엔진
              </div>
              <h1 className="mt-2.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                실무 과제 1개, <span className="text-orange-600">'할 과제'와 '거절할 과제'</span>를 숫자로 가릅니다.
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                사람 검수(HITL)·교육비까지 차감한 진짜 ROI, 기존 도구로 충분한 <b>NON-AI 반려 판정</b>, 2주 파일럿 중단(Kill) 기준, 경영진 1장 품의서를 즉시 생성합니다.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 메인 콘텐츠 */}
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {mainTab === 'quick' && (
          <QuickAxQuiz
            onComplete={handleQuickQuizComplete}
            onGoDeepRoi={handleJumpToDeepRoi}
            onGoRanking={handleGoRanking}
          />
        )}

        {mainTab === 'ranking' && (
          <RankingBoard
            highlightCompanyHash={highlightCompanyHash}
            onStartDiagnosis={() => {
              setMainTab('quick')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}

        {mainTab === 'diagnose' &&
          (currentResult ? (
            <ResultView
              result={currentResult}
              onAdjustInput={handleAdjustInputInResult}
              onSaveToPortfolio={handleSaveToPortfolio}
              onBackToEdit={() => setCurrentResult(null)}
              isSavedInPortfolio={isCurrentSaved}
            />
          ) : (
            <DiagnosisWizard
              input={input}
              onChange={setInput}
              onSubmit={handleRunDiagnosis}
            />
          ))}

        {mainTab === 'portfolio' && (
          <PortfolioBoard
            items={portfolio}
            onUpdateTracking={handleUpdateTracking}
            onDelete={handleDeletePortfolio}
            onOpenReport={handleOpenReportFromPortfolio}
            onNewDiagnosis={() => {
              setCurrentResult(null)
              setMainTab('diagnose')
            }}
          />
        )}

        {mainTab === 'ops' && <PmoOpsDashboard />}
      </main>

      {/* 푸터 */}
      <footer
        className={`no-print mt-10 ${
          isQuizMode ? 'pb-8 text-center text-[11px] text-slate-400' : 'border-t border-slate-200 bg-white'
        }`}
      >
        {isQuizMode ? (
          <div>Built by 이현우 (AX PMO) · 2026 검증 사례 기반 · 실명 미공개 원칙</div>
        ) : (
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <b className="text-slate-800">AX 가능성 진단기 (AX Gate)</b> · Built by <b>이현우 (AX PMO)</b> — 공공조달 진단 5일→5시간 전환 · GS인증 1등급 총괄
            </div>
            <div>
              실명 미공개(마스킹 집계) 원칙 · 2026년 검증 공개 사례 기반 · 본 진단은 의사결정 보조용입니다.
            </div>
          </div>
        )}
      </footer>
    </div>
  )
}

export default App
