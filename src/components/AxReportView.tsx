import React, { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Flame,
  Sparkles,
} from 'lucide-react'
import {
  REPORT_2026_CASES,
  REPORT_2026_STATS,
  REPORT_BOTTLENECK_MAP,
  ReportCaseCategory,
} from '../data/report2026'

interface Props {
  onStartQuiz: () => void
  onStartDeepRoi: () => void
}

const STAT_TONE = {
  amber: 'bg-amber-100 text-amber-950',
  rose: 'bg-rose-100 text-rose-950',
  indigo: 'bg-indigo-100 text-indigo-950',
  emerald: 'bg-emerald-100 text-emerald-950',
}

export const AxReportView: React.FC<Props> = ({ onStartQuiz, onStartDeepRoi }) => {
  const [cat, setCat] = useState<ReportCaseCategory>('all')

  const visibleCases =
    cat === 'all' ? REPORT_2026_CASES : REPORT_2026_CASES.filter((c) => c.category === cat)

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-pop">
      {/* 리포트 히어로 */}
      <section className="pop-card bg-amber-100 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-1 text-xs font-black text-slate-900">
              <BookOpen className="h-3.5 w-3.5" />
              2026 AX 현장 리서치 리포트 (출처 검증 완료)
            </span>
            <h1 className="font-quiz-display mt-3 text-3xl text-slate-900 sm:text-4xl">
              왜 74%가 AI를 쓰는데 성과는 막히는가? 📚
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-bold leading-relaxed text-slate-700">
              2025년 이전의 낡은 사례를 빼고, <b>2026년 국내외 실제 조사·아티클·도입 사례</b>만 모아
              AX 가능성 진단기와 PMO 처방전의 근거를 정리했습니다.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="pop-btn font-quiz-display inline-flex items-center justify-center gap-1.5 rounded-2xl bg-orange-400 px-5 py-3 text-base text-slate-900 hover:bg-orange-300"
            >
              <Flame className="h-4 w-4" />
              1분 AX 테스트 해보기 👉
            </button>
          </div>
        </div>
      </section>

      {/* 섹션 1: 숫자로 보는 2026 AX의 역설 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-quiz-display text-2xl text-slate-900">
            01. 숫자로 보는 2026 AX의 역설 (글로벌 조사 4선)
          </h2>
          <span className="text-[11px] font-bold text-slate-500">전부 2026년 공개 조사 기준</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REPORT_2026_STATS.map((st) => (
            <article key={st.id} className={`soft-card-tinted flex flex-col justify-between p-5 ${STAT_TONE[st.tone]}`}>
              <div>
                <div className="flex items-center justify-between text-[11px] font-black opacity-75">
                  <span>{st.org}</span>
                  <span>{st.year}</span>
                </div>
                <div className="font-quiz-display mt-2 text-5xl text-slate-900">{st.metric}</div>
                <div className="mt-1 text-sm font-black text-slate-900">{st.headline}</div>
                <p className="mt-1.5 text-xs font-bold leading-relaxed opacity-85">{st.detail}</p>
              </div>
              <div className="mt-3 rounded-xl border border-slate-900/20 bg-white/80 p-2.5 text-[11px] font-extrabold text-slate-900">
                💡 {st.takeaway}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 섹션 2: 2026 국내외 실전 사례 아카이브 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-quiz-display text-2xl text-slate-900">
              02. 2026 국내외 실전 AX 사례 10선 (제약 · 금융 · 제조 · 변화관리)
            </h2>
            <p className="text-xs font-bold text-slate-500">
              회사·벤더 발표 수치는 출처 성격을 그대로 명시했습니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'all', label: '전체 (10)' },
              { id: 'pharma', label: '💊 제약·바이오' },
              { id: 'finance', label: '🏦 금융·거버넌스' },
              { id: 'mfg', label: '🏭 제조·에너지' },
              { id: 'org', label: '🤝 조직·변화관리' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCat(tab.id)}
                className={`pop-btn rounded-xl px-3 py-1.5 text-xs font-black ${
                  cat === tab.id
                    ? 'bg-slate-900 text-amber-300'
                    : 'bg-white text-slate-700 hover:bg-amber-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleCases.map((c) => (
            <article key={c.id} className="soft-card flex flex-col justify-between p-5 transition hover:border-slate-900/30">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border border-slate-900 px-2.5 py-0.5 text-[10px] font-black ${
                        c.isCaution
                          ? 'bg-rose-300 text-slate-900'
                          : c.region === '국내'
                            ? 'bg-emerald-300 text-slate-900'
                            : 'bg-sky-200 text-slate-900'
                      }`}
                    >
                      {c.isCaution ? '주의 사례' : c.region}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {c.categoryLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">{c.sourceType}</span>
                </div>

                <h3 className="font-quiz-display mt-3 text-2xl text-slate-900">{c.company}</h3>
                <p className="mt-1 text-xs font-bold leading-relaxed text-slate-600">{c.whatChanged}</p>

                <div className="mt-3 rounded-xl border border-amber-300/80 bg-amber-50/90 px-3.5 py-2.5 text-sm font-black text-slate-900">
                  📈 {c.resultHighlight}
                </div>

                <p className="mt-3 text-xs font-bold leading-relaxed text-slate-800">
                  <span className="text-orange-600">PMO 핵심 포인트:</span> {c.pmoInsight}
                </p>
              </div>

              {c.sourceUrl && (
                <a
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-500 underline underline-offset-2 hover:text-slate-900"
                >
                  원문 출처 보기
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 섹션 3: 왜 우리 진단기가 이 4대 병목을 묻는가 */}
      <section className="soft-card p-6 sm:p-7">
        <h2 className="font-quiz-display text-2xl text-slate-900">
          03. 2026 실사례가 증명한 AX 4대 병목 ↔ 진단기 설계 근거
        </h2>
        <p className="mt-1 text-xs font-bold text-slate-500">
          그냥 재미로 만든 질문이 아닙니다. 위 사례들이 공통으로 가리키는 4대 실패 지점을 그대로 진단 문항에 녹였습니다.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {REPORT_BOTTLENECK_MAP.map((b) => (
            <div key={b.title} className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center gap-2 text-base font-black text-slate-900">
                <span className="text-xl">{b.emoji}</span>
                {b.title}
              </div>
              <p className="mt-1.5 text-xs font-bold leading-relaxed text-slate-700">{b.evidence}</p>
              <div className="mt-2 inline-block rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[10px] font-black text-orange-700">
                연결 문항: {b.quizLink}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 하단 액션 브릿지 */}
      <section className="pop-card bg-slate-900 p-6 text-white sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
              <Sparkles className="h-4 w-4" />
              리포트 읽었으니 이제 우리 조직 숫자로 확인해 볼 차례
            </div>
            <h3 className="font-quiz-display mt-1 text-2xl">
              1분 진단 또는 3분 ROI·품의서로 바로 적용해 보세요!
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="pop-btn inline-flex items-center gap-1.5 rounded-2xl bg-amber-300 px-4 py-3 text-xs font-black text-slate-900 hover:bg-amber-200"
            >
              1분 AX 테스트
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onStartDeepRoi}
              className="pop-btn inline-flex items-center gap-1.5 rounded-2xl bg-orange-400 px-4 py-3 text-xs font-black text-slate-900 hover:bg-orange-300"
            >
              <Compass className="h-4 w-4" />
              3분 ROI·품의서 만들기
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
