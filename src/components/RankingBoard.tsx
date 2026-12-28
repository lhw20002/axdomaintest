import React, { useEffect, useState } from 'react'
import {
  Award,
  Building2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import {
  COMPANY_TIER_META,
  CompanyTierId,
  QUICK_ARCHETYPES,
  RankingEntry,
} from '../data/quickQuiz'
import { fetchRankings } from '../lib/storage'

interface Props {
  highlightCompanyHash?: string | null
  onStartDiagnosis: () => void
}

type TierFilter = 'all' | CompanyTierId

const GRADE_STYLE: Record<RankingEntry['grade'], string> = {
  S: 'bg-emerald-600 text-white',
  A: 'bg-sky-600 text-white',
  B: 'bg-indigo-600 text-white',
  C: 'bg-amber-500 text-white',
  D: 'bg-orange-600 text-white',
  F: 'bg-rose-600 text-white',
}

export const RankingBoard: React.FC<Props> = ({ highlightCompanyHash, onStartDiagnosis }) => {
  const [filter, setFilter] = useState<TierFilter>('all')
  const [mode, setMode] = useState<'live' | 'local'>('local')
  const [entries, setEntries] = useState<RankingEntry[]>([])
  const [hasRealEntries, setHasRealEntries] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const data = await fetchRankings()
    setMode(data.mode)
    setEntries(data.entries)
    setHasRealEntries(data.hasRealEntries)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [highlightCompanyHash])

  const filtered =
    filter === 'all' ? entries : entries.filter((e) => e.tier === filter)

  const top3 = filtered.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* 상단 랭킹 헤더 */}
      <section className="rounded-3xl border border-slate-900 bg-slate-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-extrabold text-orange-300">
              <Trophy className="h-3.5 w-3.5" />
              AX 가능성 익명 랭킹 (**전자 · **제약 마스킹 집계)
            </div>
            <h2 className="mt-2.5 text-2xl font-black tracking-tight sm:text-3xl">
              AX 가능성 높은 기업 TOP & 규모별 순위
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              실제 진단에 참여한 기업들의 AX 가능성 점수를 <b>앞 글자 마스킹(**전자, **제약 형태)</b>으로 안전하게 공개합니다.
              중소·중견·대기업별 진단 기준에 따라 규모별 순위를 비교해 보세요.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              새로고침
            </button>
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-black text-white hover:bg-orange-600"
            >
              <Sparkles className="h-3.5 w-3.5" />
              내 기업 진단하고 랭킹 등재
            </button>
          </div>
        </div>
      </section>

      {/* 실측 vs 미리보기 정직 안내 배너 */}
      {!hasRealEntries && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <b>정직 안내 (초기 집계 대기):</b> 아직 실사용자 참여 기업 데이터가 쌓이기 전입니다. 아래 표시는{' '}
          <b>랭킹 화면 구조를 보여 드리기 위한 [예시 미리보기]</b>이며, 지금 회사명을 선택해 진단을 1건 완료하시면{' '}
          <b>실측 집계 랭킹</b>으로 즉시 전환되어 마스킹 등재됩니다.
        </div>
      )}

      {/* 규모별 탭 필터 (전체 TOP · 중소기업 · 중견기업 · 대기업) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-200/70 p-1">
          {([
            { id: 'all', label: '전체 TOP' },
            { id: 'enterprise', label: '대기업 (1,000명+)' },
            { id: 'mid', label: '중견기업 (300~1,000명)' },
            { id: 'sme', label: '중소기업 (100명 이하)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                filter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          집계 소스: {mode === 'live' ? 'Cloudflare D1 실시간 실측' : hasRealEntries ? '현재 브라우저 실측' : '예시 미리보기'}
        </div>
      </div>

      {/* TOP 3 포디움 카드 */}
      {top3.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          {top3.map((item, idx) => {
            const arch = QUICK_ARCHETYPES[item.topArchetypeId]
            const isMine = highlightCompanyHash && item.companyHash === highlightCompanyHash
            const medal = idx === 0 ? '🥇 1위' : idx === 1 ? '🥈 2위' : '🥉 3위'
            return (
              <div
                key={item.companyHash + idx}
                className={`relative rounded-2xl border-2 bg-white p-5 shadow-xs ${
                  isMine
                    ? 'border-orange-500 ring-2 ring-orange-200'
                    : idx === 0
                      ? 'border-slate-900'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-900">{medal}</span>
                  <div className="flex items-center gap-1.5">
                    {item.isSample && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        예시
                      </span>
                    )}
                    {isMine && (
                      <span className="rounded bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        방금 진단한 기업
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {COMPANY_TIER_META[item.tier]?.label ?? '중견기업'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div className="text-2xl font-black text-slate-900">{item.maskedName}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl font-black text-emerald-700">{item.avgScore}%</span>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-black ${GRADE_STYLE[item.grade]}`}>
                      {item.grade}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    {item.region}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3 w-3 text-slate-400" />
                    {item.industry}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 text-slate-400" />
                    {item.participants}명 참여
                  </span>
                </div>

                {arch && (
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">
                    {arch.emoji} {arch.title}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      )}

      {/* 전체 순위 테이블 */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <Award className="h-4 w-4 text-orange-600" />
            {filter === 'all'
              ? '전체 AX 가능성 순위'
              : `${COMPANY_TIER_META[filter].label} AX 가능성 순위`}
            <span className="text-slate-400">({filtered.length}개 기업)</span>
          </div>
          <span className="text-[11px] text-slate-400">동일 기업 다수 참여 시 평균 점수로 자동 합산</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500">
                <th className="px-5 py-3">순위</th>
                <th className="px-4 py-3">기업명 (익명 마스킹)</th>
                <th className="px-4 py-3">규모 구분</th>
                <th className="px-4 py-3">업종 · 위치</th>
                <th className="px-4 py-3">대표 진단 유형</th>
                <th className="px-4 py-3 text-right">참여</th>
                <th className="px-5 py-3 text-right">AX 가능성</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item, idx) => {
                const arch = QUICK_ARCHETYPES[item.topArchetypeId]
                const isMine = highlightCompanyHash && item.companyHash === highlightCompanyHash
                return (
                  <tr
                    key={item.companyHash + idx}
                    className={isMine ? 'bg-orange-50/70' : 'hover:bg-slate-50/80'}
                  >
                    <td className="px-5 py-3.5 font-black text-slate-900">{idx + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900">{item.maskedName}</span>
                        {item.isSample && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            예시
                          </span>
                        )}
                        {isMine && (
                          <span className="rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            MY
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {COMPANY_TIER_META[item.tier]?.label ?? '중견기업'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {item.industry} · <span className="text-slate-400">{item.region}</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {arch ? `${arch.emoji} ${arch.title}` : item.topArchetypeId}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-500">
                      {item.participants}명
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-sm font-black text-slate-900">{item.avgScore}%</span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-black ${GRADE_STYLE[item.grade]}`}>
                          {item.grade}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    해당 규모 구분에 등록된 기업이 아직 없습니다. 첫 번째로 진단하고 랭킹에 올라가 보세요!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
