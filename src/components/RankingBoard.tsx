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
  S: 'bg-emerald-400 text-slate-900 border-slate-900',
  A: 'bg-sky-300 text-slate-900 border-slate-900',
  B: 'bg-indigo-200 text-slate-900 border-slate-900',
  C: 'bg-amber-300 text-slate-900 border-slate-900',
  D: 'bg-orange-300 text-slate-900 border-slate-900',
  F: 'bg-rose-300 text-slate-900 border-slate-900',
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

  const filtered = filter === 'all' ? entries : entries.filter((e) => e.tier === filter)
  const top3 = filtered.slice(0, 3)

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-pop">
      {/* 팝 스타일 랭킹 히어로 */}
      <section className="pop-card bg-amber-100 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-1 text-xs font-black text-slate-900">
              <Trophy className="h-3.5 w-3.5" />
              실시간 익명 마스킹 랭킹 (**전자 · **제약)
            </span>
            <h2 className="font-quiz-display mt-3 text-3xl text-slate-900 sm:text-4xl">
              AX 가능성 TOP 기업 순위 🏆
            </h2>
            <p className="mt-1.5 max-w-xl text-sm font-bold text-slate-700">
              진단 참여 기업의 점수를 앞 글자 마스킹으로 안전하게 비교해 보세요!
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={load}
              className="pop-btn inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-black text-slate-900 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              새로고침
            </button>
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="pop-btn font-quiz-display inline-flex items-center gap-1.5 rounded-2xl bg-orange-400 px-5 py-2.5 text-base text-slate-900 hover:bg-orange-300"
            >
              <Sparkles className="h-4 w-4" />
              내 기업도 진단하기 👉
            </button>
          </div>
        </div>
      </section>

      {/* 초기 예시 정직 안내 */}
      {!hasRealEntries && (
        <div className="soft-card p-4 text-xs font-bold leading-relaxed text-slate-700">
          💡 <b className="text-orange-600">초기 미리보기 안내:</b> 아직 참여 기업이 쌓이기 전이라 화면 구조를 보여 드리는 <b>[예시]</b>입니다. 지금 회사명을 골라 1분 진단을 마치면 <b>실제 마스킹 랭킹</b>으로 바로 바뀝니다!
        </div>
      )}

      {/* 규모별 3D 필터 탭 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: '🔥 전체 TOP' },
            { id: 'enterprise', label: '🏢 대기업 · 그룹사' },
            { id: 'mid', label: '🏭 중견기업' },
            { id: 'sme', label: '🚀 중소 · 스타트업' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`pop-btn rounded-2xl px-4 py-2 text-xs font-black ${
                filter === tab.id
                  ? 'bg-slate-900 text-amber-300'
                  : 'bg-white text-slate-800 hover:bg-amber-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] font-bold text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          {mode === 'live' ? '실서버 집계' : hasRealEntries ? '내 브라우저 실측' : '예시 미리보기'}
        </div>
      </div>

      {/* TOP 3 포디움 */}
      {top3.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          {top3.map((item, idx) => {
            const arch = QUICK_ARCHETYPES[item.topArchetypeId]
            const isMine = highlightCompanyHash && item.companyHash === highlightCompanyHash
            const medal = idx === 0 ? '🥇 1위' : idx === 1 ? '🥈 2위' : '🥉 3위'
            const bgTone = isMine
              ? 'bg-orange-50'
              : idx === 0
                ? 'bg-amber-50'
                : 'bg-white'
            const cardStyle = idx === 0 || isMine ? 'pop-card-sm' : 'soft-card'
            return (
              <div key={item.companyHash + idx} className={`${cardStyle} p-5 ${bgTone}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-quiz-display text-lg text-slate-900">{medal}</span>
                  <div className="flex items-center gap-1">
                    {item.isSample && (
                      <span className="rounded-full border border-slate-900 bg-amber-200 px-2 py-0.5 text-[10px] font-black text-slate-900">
                        예시
                      </span>
                    )}
                    {isMine && (
                      <span className="rounded-full border border-slate-900 bg-orange-400 px-2 py-0.5 text-[10px] font-black text-slate-900">
                        방금 진단!
                      </span>
                    )}
                    <span className="rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {COMPANY_TIER_META[item.tier]?.label ?? '중견기업'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div className="font-quiz-display text-3xl text-slate-900">{item.maskedName}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-quiz-display text-3xl text-emerald-700">{item.avgScore}%</span>
                    <span className={`rounded-lg border px-2 py-0.5 text-xs font-black ${GRADE_STYLE[item.grade]}`}>
                      {item.grade}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-slate-500">
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="h-3 w-3 text-orange-500" />
                    {item.region}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Building2 className="h-3 w-3 text-slate-400" />
                    {item.industry}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Users className="h-3 w-3 text-slate-400" />
                    {item.participants}명
                  </span>
                </div>

                {arch && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-extrabold text-slate-800">
                    <img
                      src={arch.imagePath}
                      alt={arch.title}
                      className="h-8 w-8 shrink-0 rounded-lg border border-slate-900/15 object-cover"
                    />
                    <span className="truncate">{arch.title}</span>
                  </div>
                )}
              </div>
            )
          })}
        </section>
      )}

      {/* 전체 순위표 */}
      <section className="soft-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <Award className="h-4 w-4 text-orange-500" />
            {filter === 'all' ? '전체 AX 가능성 순위' : `${COMPANY_TIER_META[filter].label} 순위`}
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              {filtered.length}곳
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-500">같은 기업은 평균 점수로 자동 합산</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-white text-[11px] font-black text-slate-500">
                <th className="px-5 py-3">순위</th>
                <th className="px-4 py-3">기업명 (마스킹)</th>
                <th className="px-4 py-3">구분</th>
                <th className="px-4 py-3">업종 · 위치</th>
                <th className="px-4 py-3">진단 유형</th>
                <th className="px-4 py-3 text-right">참여</th>
                <th className="px-5 py-3 text-right">가능성</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item, idx) => {
                const arch = QUICK_ARCHETYPES[item.topArchetypeId]
                const isMine = highlightCompanyHash && item.companyHash === highlightCompanyHash
                return (
                  <tr key={item.companyHash + idx} className={isMine ? 'bg-orange-50' : 'hover:bg-amber-50/40'}>
                    <td className="font-quiz-display px-5 py-3.5 text-base text-slate-900">{idx + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-quiz-display text-lg text-slate-900">{item.maskedName}</span>
                        {item.isSample && (
                          <span className="rounded-full bg-amber-200 px-1.5 py-0.5 text-[10px] font-black text-slate-900">
                            예시
                          </span>
                        )}
                        {isMine && (
                          <span className="rounded-full bg-orange-400 px-2 py-0.5 text-[10px] font-black text-slate-900">
                            MY
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {COMPANY_TIER_META[item.tier]?.label ?? '중견기업'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-600">
                      {item.industry} · <span className="text-slate-400">{item.region}</span>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-slate-800">
                      {arch ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={arch.imagePath}
                            alt={arch.title}
                            className="h-7 w-7 shrink-0 rounded-lg border border-slate-900/15 object-cover"
                          />
                          <span>{arch.title}</span>
                        </div>
                      ) : (
                        item.topArchetypeId
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-500">{item.participants}명</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-quiz-display text-lg text-slate-900">{item.avgScore}%</span>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-black ${GRADE_STYLE[item.grade]}`}>
                          {item.grade}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
