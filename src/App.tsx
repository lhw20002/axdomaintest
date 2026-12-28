import React, { useEffect, useState } from 'react'
import {
  Activity,
  BookOpen,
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
  detectTrafficSource,
  loadPortfolio,
  recordAssessmentTelemetry,
  recordQuickQuizTelemetry,
  savePortfolio,
  trackFunnelEvent,
} from './lib/storage'
import { QuickAxQuiz } from './components/QuickAxQuiz'
import { RankingBoard } from './components/RankingBoard'
import { AxReportView } from './components/AxReportView'
import { DiagnosisWizard } from './components/DiagnosisWizard'
import { ResultView } from './components/ResultView'
import { PortfolioBoard } from './components/PortfolioBoard'
import { PmoOpsDashboard } from './components/PmoOpsDashboard'

type MainTab = 'quick' | 'ranking' | 'report' | 'diagnose' | 'portfolio' | 'ops'

export function App() {
  const [mainTab, setMainTab] = useState<MainTab>('quick')
  const [input, setInput] = useState<AssessmentInput>(DEFAULT_INPUT)
  const [currentResult, setCurrentResult] = useState<EvaluationResult | null>(null)
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => loadPortfolio())
  const [highlightCompanyHash, setHighlightCompanyHash] = useState<string | null>(null)

  useEffect(() => {
    savePortfolio(portfolio)
  }, [portfolio])

  useEffect(() => {
    trackFunnelEvent('page_view')
  }, [])

  useEffect(() => {
    if (mainTab === 'ranking') trackFunnelEvent('ranking_view')
    if (mainTab === 'report') trackFunnelEvent('report_view')
  }, [mainTab])

  const getUrlSource = (): string => detectTrafficSource()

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
    trackFunnelEvent('deep_roi_click', presetId)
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
    <div className="quiz-bg min-h-screen text-slate-900">
      {/* 통일된 팝 스타일 상단 바 */}
      <header className="no-print sticky top-0 z-30 bg-[#fffbf5]/90 py-3 backdrop-blur-md">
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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-slate-900 shadow-[0_2px_0_0_#0f172a]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-quiz-display text-xl text-slate-900">AX 가능성 진단기</span>
          </button>

          {isQuizMode ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMainTab('ranking')}
                className="inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-black text-slate-900 shadow-[0_3px_0_0_#0f172a] transition hover:bg-amber-50 active:translate-y-0.5 active:shadow-none"
              >
                <Trophy className="h-3.5 w-3.5 text-orange-500" />
                랭킹
              </button>
              <button
                type="button"
                onClick={() => setMainTab('report')}
                className="inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-black text-slate-900 shadow-[0_3px_0_0_#0f172a] transition hover:bg-amber-50 active:translate-y-0.5 active:shadow-none"
              >
                <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                리포트
              </button>
              <button
                type="button"
                onClick={() => setMainTab('diagnose')}
                className="inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-amber-100 px-3 py-1.5 text-xs font-black text-slate-900 shadow-[0_3px_0_0_#0f172a] transition hover:bg-amber-200 active:translate-y-0.5 active:shadow-none"
              >
                <Compass className="h-3.5 w-3.5 text-slate-800" />
                PMO
              </button>
            </div>
          ) : (
            <nav className="flex flex-wrap items-center gap-1.5">
              {([
                { id: 'quick', label: 'AX 테스트', icon: <Flame className="h-3.5 w-3.5 text-orange-500" /> },
                { id: 'ranking', label: 'AX 랭킹', icon: <Trophy className="h-3.5 w-3.5 text-amber-600" /> },
                { id: 'report', label: '2026 리포트', icon: <BookOpen className="h-3.5 w-3.5 text-indigo-600" /> },
                { id: 'diagnose', label: '3분 ROI·품의서', icon: <Compass className="h-3.5 w-3.5 text-sky-600" /> },
                { id: 'portfolio', label: `포트폴리오 (${portfolio.length})`, icon: <Layers className="h-3.5 w-3.5 text-emerald-600" /> },
                { id: 'ops', label: '운영 관제판', icon: <Activity className="h-3.5 w-3.5 text-rose-500" /> },
              ] as const).map((tab) => {
                const active = mainTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMainTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 px-3.5 py-1.5 text-xs font-black transition active:translate-y-0.5 active:shadow-none ${
                      active
                        ? 'bg-orange-400 text-slate-900 shadow-[0_3px_0_0_#0f172a]'
                        : 'bg-white text-slate-700 shadow-[0_2px_0_0_#0f172a] hover:bg-amber-50'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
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

        {mainTab === 'report' && (
          <AxReportView
            onStartQuiz={() => {
              setMainTab('quick')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onStartDeepRoi={() => {
              setCurrentResult(null)
              setMainTab('diagnose')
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

      {/* 통일된 심플 푸터 */}
      <footer className="no-print mt-10 pb-8 text-center text-xs font-bold text-slate-500">
        <div>
          Built by <span className="text-slate-900">이현우 (AX PMO)</span> · 2026 검증 사례 기반 · 실명 미공개 원칙
        </div>
      </footer>
    </div>
  )
}

export default App
