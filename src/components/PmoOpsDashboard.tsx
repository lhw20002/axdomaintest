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
    <div className="space-y-6">
      {/* 투명성 헤더 */}
      <section className="rounded-2xl border border-slate-900 bg-slate-900 p-6 text-white">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-400">
              <Activity className="h-4 w-4" />
              Dogfooding · AX Gate 자체 실서비스 운영 관제판
            </div>
            <h2 className="mt-1 text-xl font-black">
              이 서비스 자체도 AX PMO 기준으로 측정하고 개선·중단합니다
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
              가짜 데모 숫자를 넣지 않습니다. 아래 수치는 실제 진단 실행과 사용자 피드백에서 수집된{' '}
              <b>실측 로그({stats?.mode === 'live' ? 'Cloudflare D1 실서버' : '현재 브라우저 로컬 세션'})</b>만 집계합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            실시간 새로고침
          </button>
        </div>
      </section>

      {/* 실측 지표 카드 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>45초 가능성 진단 · 정밀 ROI 진단</span>
            <Database className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {stats?.totalQuickQuizzes ?? 0}건{' '}
            <span className="text-sm font-bold text-slate-400">/ 정밀 {total}건</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            1분 진단 → 3분 정밀 ROI 전환율:{' '}
            {(stats?.totalQuickQuizzes ?? 0) > 0
              ? `${Math.round((total / (stats?.totalQuickQuizzes || 1)) * 100)}%`
              : '측정 대기'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>AI 반려 · 비AI 필터링 비율</span>
            <Shield className="h-3.5 w-3.5 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-indigo-700">
            {total > 0 ? `${rejectRatio}%` : '측정 대기'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            NON-AI {stats?.verdictCounts.NON_AI ?? 0}건 · NO-GO {stats?.verdictCounts.NO_GO ?? 0}건
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>현업 판정 동의율 (품질 KPI)</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700">
            {stats?.agreementRatePct !== null && stats?.agreementRatePct !== undefined
              ? `${stats.agreementRatePct}%`
              : '응답 대기'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            피드백 {stats?.feedbackCount ?? 0}건 · 목표 75%↑ (60%↓ 시 가중치 보정)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>진단 과제 평균 12개월 순효과</span>
            <TrendingUp className="h-3.5 w-3.5 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {total > 0 ? formatKrw(stats?.avgNetSavingsKrw ?? 0) : '측정 대기'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            평균 연 투입시간: {stats?.avgAnnualHours ?? 0}시간
          </div>
        </div>
      </section>

      {/* 판정 분포 + 이 서비스 자체의 KPI/Kill 기준표 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h3 className="text-sm font-extrabold text-slate-900">판정 분포 (실측 집계)</h3>
          <div className="mt-4 space-y-3">
            {([
              { key: 'GO', label: 'GO (2주 파일럿 착수)', color: 'bg-emerald-600' },
              { key: 'CONDITIONAL', label: 'CONDITIONAL (선행조건 해소)', color: 'bg-amber-500' },
              { key: 'NON_AI', label: 'NON-AI (기존 도구/BPR 우선)', color: 'bg-indigo-600' },
              { key: 'NO_GO', label: 'NO-GO (반려/보류)', color: 'bg-rose-600' },
            ] as const).map((row) => {
              const cnt = stats?.verdictCounts[row.key] ?? 0
              const pct = total > 0 ? Math.round((cnt / total) * 100) : 0
              return (
                <div key={row.key}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{row.label}</span>
                    <span className="font-bold text-slate-900">
                      {cnt}건 ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>

          {stats && stats.quizArchetypes.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-slate-700">45초 진단 유형 분포 (실측)</div>
              <div className="mt-2 space-y-1.5">
                {stats.quizArchetypes.map((item) => {
                  const meta = QUICK_ARCHETYPES[item.archetypeId as QuickArchetypeId]
                  return (
                    <div key={item.archetypeId} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700">
                        {meta ? `${meta.emoji} ${meta.title}` : item.archetypeId}
                      </span>
                      <span className="font-bold text-slate-900">{item.count}건</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {stats && stats.topIndustries.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-slate-700">유입 업종 분포</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stats.topIndustries.map((ind) => (
                  <span
                    key={ind.industry}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                  >
                    {ind.industry} · {ind.count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 공개 PMO 의사결정 & 개선/삭제 로그 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                공개 PMO 의사결정 로그 (무엇을 만들었고, 무엇을 의도적으로 뺐는가)
              </h3>
              <p className="text-[11px] text-slate-500">
                실사용자 유입 후 지표 기반으로 개선·삭제(Kill)한 의사결정 이력을 투명하게 기록합니다.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {PMO_DECISION_LOG.map((entry, idx) => {
              const badge =
                entry.type === 'LAUNCH'
                  ? 'bg-emerald-50 text-emerald-700'
                  : entry.type === 'KILL'
                    ? 'bg-rose-50 text-rose-700'
                    : entry.type === 'GOVERNANCE'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'bg-amber-50 text-amber-700'
              return (
                <div key={idx} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${badge}`}>
                      {entry.type}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {entry.date} · {entry.version}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-extrabold text-slate-900">{entry.title}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    <b>근거:</b> {entry.evidence}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-800">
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
