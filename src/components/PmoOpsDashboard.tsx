import React, { useEffect, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Database,
  RefreshCw,
  Shield,
  TrendingUp,
} from 'lucide-react'
import { TelemetryStats } from '../types'
import { fetchTelemetryStats, PMO_DECISION_LOG } from '../lib/storage'
import { formatKrw } from '../engine/evaluator'
import { QUICK_ARCHETYPES, QuickArchetypeId } from '../data/quickQuiz'

export const PmoOpsDashboard: React.FC = () => {
  const [stats, setStats] = useState<TelemetryStats | null>(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const data = await fetchTelemetryStats()
    setStats(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const total = stats?.totalAssessments ?? 0
  const rejectedCount = (stats?.verdictCounts.NON_AI ?? 0) + (stats?.verdictCounts.NO_GO ?? 0)
  const rejectRatio = total > 0 ? Math.round((rejectedCount / total) * 100) : 0

  return (
    <div className="space-y-6 animate-pop">
      {/* 통일된 팝 스타일 헤더 */}
      <section className="pop-card bg-amber-100 p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-1 text-xs font-black text-slate-900">
              <Activity className="h-3.5 w-3.5" />
              실서비스 운영 관제판 (Dogfooding)
            </span>
            <h2 className="font-quiz-display mt-3 text-3xl text-slate-900">
              이 서비스도 PMO 숫자로 직접 운영합니다 📊
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs font-bold leading-relaxed text-slate-700">
              가짜 숫자를 넣지 않습니다. 아래 지표는 실제 진단과 피드백에서 쌓인{' '}
              <b>실측 로그({stats?.mode === 'live' ? 'Cloudflare D1 실서버' : '현재 브라우저 로컬'})</b>만 집계합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="pop-btn inline-flex shrink-0 items-center gap-1.5 self-start rounded-2xl bg-white px-4 py-2.5 text-xs font-black text-slate-900 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </button>
        </div>
      </section>

      {/* 실시간 유입 · 전환 퍼널 애널리틱스 (방문 → 시작 → 완료 → 공유 → ROI) */}
      {stats?.funnel && (
        <section className="soft-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-quiz-display text-xl text-slate-900">
                실시간 유입 · 전환 퍼널 (자체 D1 애널리틱스) 📈
              </h3>
              <p className="mt-0.5 text-xs font-bold text-slate-500">
                쿠키·개인정보 없이 익명 세션 기준으로 방문→시작→완료→공유 전환율을 실측합니다.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-black">
              <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">
                순방문자(UV) {stats.funnel.uniqueVisitors}명 · PV {stats.funnel.pageViews}회
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                모바일 {stats.funnel.mobilePct}% / PC {100 - stats.funnel.mobilePct}%
              </span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-5">
            {(() => {
              const uv = Math.max(stats.funnel.uniqueVisitors, 1)
              const steps = [
                { label: '1. 페이지 방문', val: stats.funnel.uniqueVisitors, pct: 100, tone: 'bg-slate-900' },
                {
                  label: '2. 테스트 시작',
                  val: stats.funnel.quizStarts,
                  pct: Math.round((stats.funnel.quizStarts / uv) * 100),
                  tone: 'bg-orange-500',
                },
                {
                  label: '3. 진단 완료',
                  val: stats.funnel.quizCompletes,
                  pct: Math.round((stats.funnel.quizCompletes / uv) * 100),
                  tone: 'bg-emerald-500',
                },
                {
                  label: '4. 결과 공유/저장',
                  val: stats.funnel.shareClicks,
                  pct: Math.round((stats.funnel.shareClicks / uv) * 100),
                  tone: 'bg-amber-500',
                },
                {
                  label: '5. 정밀 ROI 이동',
                  val: stats.funnel.deepRoiClicks,
                  pct: Math.round((stats.funnel.deepRoiClicks / uv) * 100),
                  tone: 'bg-indigo-500',
                },
              ]
              return steps.map((st) => (
                <div key={st.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="text-[11px] font-bold text-slate-500">{st.label}</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-quiz-display text-2xl text-slate-900">{st.val}</span>
                    <span className="text-xs font-black text-slate-600">
                      {stats.funnel!.uniqueVisitors > 0 ? `${st.pct}%` : '-'}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${st.tone}`}
                      style={{ width: `${stats.funnel!.uniqueVisitors > 0 ? Math.min(100, st.pct) : 0}%` }}
                    />
                  </div>
                </div>
              ))
            })()}
          </div>

          {stats.funnel.sources.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-slate-200 pt-3 text-[11px] font-bold text-slate-600">
              <span className="font-black text-slate-800">유입 채널:</span>
              {stats.funnel.sources.map((s) => (
                <span key={s.source} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5">
                  {s.source} <b>{s.sessions}명</b>
                </span>
              ))}
              <span className="ml-auto text-slate-400">
                랭킹 조회 {stats.funnel.rankingViews}명 · 리포트 조회 {stats.funnel.reportViews}명
              </span>
            </div>
          )}
        </section>
      )}

      {/* 실측 지표 카드 4종 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="soft-card p-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>테스트 · 정밀 ROI 건수</span>
            <Database className="h-4 w-4 text-slate-400" />
          </div>
          <div className="font-quiz-display mt-2 text-3xl text-slate-900">
            {stats?.totalQuickQuizzes ?? 0}건{' '}
            <span className="text-base text-slate-400">/ 정밀 {total}</span>
          </div>
          <div className="mt-1 text-[11px] font-bold text-slate-500">
            테스트 → 정밀 ROI 전환율:{' '}
            {(stats?.totalQuickQuizzes ?? 0) > 0
              ? `${Math.round((total / (stats?.totalQuickQuizzes || 1)) * 100)}%`
              : '측정 대기'}
          </div>
        </div>

        <div className="soft-card-tinted bg-indigo-50/80 p-5">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-800">
            <span>AI 반려 · 비AI 필터 비율</span>
            <Shield className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="font-quiz-display mt-2 text-3xl text-indigo-900">
            {total > 0 ? `${rejectRatio}%` : '측정 대기'}
          </div>
          <div className="mt-1 text-[11px] font-bold text-indigo-700">
            NON-AI {stats?.verdictCounts.NON_AI ?? 0} · NO-GO {stats?.verdictCounts.NO_GO ?? 0}
          </div>
        </div>

        <div className="soft-card-tinted bg-emerald-50/80 p-5">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>현업 판정 동의율 (품질)</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="font-quiz-display mt-2 text-3xl text-emerald-900">
            {stats?.agreementRatePct !== null && stats?.agreementRatePct !== undefined
              ? `${stats.agreementRatePct}%`
              : '응답 대기'}
          </div>
          <div className="mt-1 text-[11px] font-bold text-emerald-700">
            피드백 {stats?.feedbackCount ?? 0}건 · 목표 75%↑
          </div>
        </div>

        <div className="soft-card-tinted bg-orange-50/80 p-5">
          <div className="flex items-center justify-between text-xs font-bold text-orange-800">
            <span>평균 12개월 순효과</span>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </div>
          <div className="font-quiz-display mt-2 text-3xl text-slate-900">
            {total > 0 ? formatKrw(stats?.avgNetSavingsKrw ?? 0) : '측정 대기'}
          </div>
          <div className="mt-1 text-[11px] font-bold text-orange-800">
            평균 연 투입: {stats?.avgAnnualHours ?? 0}시간
          </div>
        </div>
      </section>

      {/* 판정 분포 + PMO 의사결정 로그 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="soft-card p-6 lg:col-span-5">
          <h3 className="font-quiz-display text-xl text-slate-900">판정 분포 (실측)</h3>
          <div className="mt-4 space-y-3">
            {([
              { key: 'GO', label: 'GO (2주 파일럿 착수)', color: 'bg-emerald-500' },
              { key: 'CONDITIONAL', label: 'CONDITIONAL (선행조건 해소)', color: 'bg-amber-400' },
              { key: 'NON_AI', label: 'NON-AI (기존 도구/BPR 우선)', color: 'bg-indigo-500' },
              { key: 'NO_GO', label: 'NO-GO (반려/보류)', color: 'bg-rose-500' },
            ] as const).map((row) => {
              const cnt = stats?.verdictCounts[row.key] ?? 0
              const pct = total > 0 ? Math.round((cnt / total) * 100) : 0
              return (
                <div key={row.key}>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">{row.label}</span>
                    <span className="font-black text-slate-900">
                      {cnt}건 ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>

          {stats && stats.quizArchetypes.length > 0 && (
            <div className="mt-6 border-t-2 border-dashed border-slate-200 pt-4">
              <div className="text-xs font-black text-slate-800">1분 진단 유형 분포 (실측)</div>
              <div className="mt-2 space-y-1.5">
                {stats.quizArchetypes.map((item) => {
                  const meta = QUICK_ARCHETYPES[item.archetypeId as QuickArchetypeId]
                  return (
                    <div key={item.archetypeId} className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700">
                        {meta ? `${meta.emoji} ${meta.title}` : item.archetypeId}
                      </span>
                      <span className="font-black text-slate-900">{item.count}건</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        <section className="soft-card p-6 lg:col-span-7">
          <h3 className="font-quiz-display text-xl text-slate-900">
            공개 PMO 의사결정 로그 (개선 · 삭제 기록)
          </h3>
          <p className="mt-1 text-xs font-bold text-slate-500">
            무엇을 만들었고 무엇을 과감히 뺐는지(Kill) 투명하게 남깁니다.
          </p>

          <div className="mt-4 space-y-3">
            {PMO_DECISION_LOG.map((entry, idx) => {
              const badge =
                entry.type === 'LAUNCH'
                  ? 'bg-emerald-300 text-slate-900'
                  : entry.type === 'KILL'
                    ? 'bg-rose-300 text-slate-900'
                    : entry.type === 'GOVERNANCE'
                      ? 'bg-indigo-200 text-slate-900'
                      : 'bg-amber-300 text-slate-900'
              return (
                <div key={idx} className="rounded-2xl border border-amber-200/90 bg-amber-50/40 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border border-slate-900 px-2.5 py-0.5 text-[10px] font-black ${badge}`}>
                      {entry.type}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {entry.date} · {entry.version}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-black text-slate-900">{entry.title}</div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">
                    <b>근거:</b> {entry.evidence}
                  </p>
                  <p className="mt-1 text-xs font-bold leading-relaxed text-slate-800">
                    <b>결정:</b> {entry.action}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
