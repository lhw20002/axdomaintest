import React, { useState } from 'react'
import {
  ArrowUpRight,
  Download,
  Gauge,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react'
import { PilotTracking, PortfolioItem, VerdictCode } from '../types'
import { evaluatePilotGate, formatKrw } from '../engine/evaluator'

interface Props {
  items: PortfolioItem[]
  onUpdateTracking: (id: string, tracking: PilotTracking) => void
  onDelete: (id: string) => void
  onOpenReport: (item: PortfolioItem) => void
  onNewDiagnosis: () => void
}

const VERDICT_DOT: Record<VerdictCode, string> = {
  GO: 'bg-emerald-600 ring-emerald-200',
  CONDITIONAL: 'bg-amber-500 ring-amber-200',
  NON_AI: 'bg-indigo-600 ring-indigo-200',
  NO_GO: 'bg-rose-600 ring-rose-200',
}

const VERDICT_BADGE: Record<VerdictCode, string> = {
  GO: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CONDITIONAL: 'bg-amber-50 text-amber-700 border-amber-200',
  NON_AI: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  NO_GO: 'bg-rose-50 text-rose-700 border-rose-200',
}

export const PortfolioBoard: React.FC<Props> = ({
  items,
  onUpdateTracking,
  onDelete,
  onOpenReport,
  onNewDiagnosis,
}) => {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '')

  const selected = items.find((i) => i.id === selectedId) ?? items[0] ?? null

  const totalAnnualHours = items.reduce((s, i) => s + i.result.roi.annualHoursCurrent, 0)
  const activeGoSavings = items
    .filter((i) => i.result.verdict === 'GO' || i.result.verdict === 'CONDITIONAL')
    .reduce((s, i) => s + Math.max(0, i.result.roi.netFirstYearBenefitKrw), 0)
  const avoidedCost = items
    .filter((i) => i.result.verdict === 'NON_AI' || i.result.verdict === 'NO_GO' || i.tracking.status === 'KILLED')
    .reduce((s, i) => s + i.result.roi.firstYearTotalCostKrw, 0)

  const exportCsv = () => {
    const header = [
      '과제명',
      '업종',
      '부서',
      '초기판정',
      '종합점수',
      '연투입시간',
      '12개월순효과(원)',
      '상태',
      '실측사용률(%)',
      '실측절감률(%)',
      '실측수정률(%)',
      '파일럿Gate판정',
    ]
    const rows = items.map((item) => {
      const gate = evaluatePilotGate(item.result, item.tracking)
      return [
        `"${item.result.input.taskName.replace(/"/g, '""')}"`,
        item.result.input.industry,
        item.result.input.department,
        item.result.verdict,
        item.result.totalScore,
        item.result.roi.annualHoursCurrent,
        item.result.roi.netFirstYearBenefitKrw,
        item.tracking.status,
        item.tracking.actualAdoptionPct,
        item.tracking.actualTimeSavedPct,
        item.tracking.actualEditRatePct,
        item.tracking.status === 'PILOTING' || item.tracking.status === 'SCALED' ? gate.decision : '-',
      ].join(',')
    })
    const bom = '\uFEFF'
    const blob = new Blob([bom + [header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ax-portfolio-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* 포트폴리오 요약 KPI 스트립 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">관리 중인 AX 과제</div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {items.length}
            <span className="ml-1 text-sm font-semibold text-slate-400">건</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            GO {items.filter((i) => i.result.verdict === 'GO').length} · 조건부{' '}
            {items.filter((i) => i.result.verdict === 'CONDITIONAL').length} · 반려/비AI{' '}
            {items.filter((i) => i.result.verdict === 'NON_AI' || i.result.verdict === 'NO_GO').length}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">대상 업무 총 연간 투입시간</div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {Math.round(totalAnnualHours).toLocaleString('ko-KR')}
            <span className="ml-1 text-sm font-semibold text-slate-400">시간</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">전사 기준선(Baseline) 합산</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">추진 과제 12개월 기대 순효과</div>
          <div className="mt-1 text-2xl font-black text-emerald-700">{formatKrw(activeGoSavings)}</div>
          <div className="mt-1 text-[11px] text-slate-500">검수·교육·운영비 차감 후 순이익</div>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-xs">
          <div className="text-xs font-bold text-indigo-800">PMO 반려·중단으로 아낀 예산 (Cost Avoidance)</div>
          <div className="mt-1 text-2xl font-black text-indigo-950">{formatKrw(avoidedCost)}</div>
          <div className="mt-1 text-[11px] text-indigo-700">
            AI 과잉 투자를 막은 것도 PMO의 핵심 재무 성과
          </div>
        </div>
      </section>

      {/* 액션 헤더 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-slate-700" />
          <h2 className="text-base font-extrabold text-slate-900">
            AX 과제 포트폴리오 OS (우선순위 2×2 매트릭스 & 파일럿 유지/중단 판정)
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV 내보내기
          </button>
          <button
            type="button"
            onClick={onNewDiagnosis}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            새 과제 진단 추가
          </button>
        </div>
      </div>

      {/* 2x2 매트릭스 + 우측 파일럿 Gate 판정 패널 */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 좌측: 2x2 Impact vs Feasibility 매트릭스 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Impact × Feasibility 우선순위 매트릭스</h3>
              <p className="text-[11px] text-slate-500">
                점을 클릭하면 우측에서 파일럿 실측 KPI 입력 및 SCALE/KILL 판정을 할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="relative mt-4 aspect-square max-h-[380px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {/* 사분면 배경 라벨 */}
            <div className="pointer-events-none grid h-full w-full grid-cols-2 grid-rows-2">
              <div className="border-r border-b border-dashed border-slate-300 p-3">
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  전략 과제 (조건부 선행정비)
                </span>
              </div>
              <div className="border-b border-dashed border-slate-300 bg-emerald-50/40 p-3 text-right">
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Quick Win · 1순위 파일럿
                </span>
              </div>
              <div className="border-r border-dashed border-slate-300 bg-rose-50/30 p-3 flex items-end">
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                  보류 · 반려 (NO-GO)
                </span>
              </div>
              <div className="p-3 flex items-end justify-end">
                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                  경량 자동화 / NON-AI 검토
                </span>
              </div>
            </div>

            {/* 축 이름 */}
            <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500">
              실행 준비도 · AI 적합성 · 안전도 (Feasibility) →
            </div>
            <div className="pointer-events-none absolute top-1/2 left-1 -translate-y-1/2 -rotate-90 origin-left text-[10px] font-bold text-slate-500">
              기대 임팩트 (ROI·확산성) →
            </div>

            {/* 과제 점 플롯 */}
            {items.map((item, idx) => {
              const x = Math.max(8, Math.min(92, item.result.feasibilityScore))
              const y = Math.max(8, Math.min(92, item.result.impactScore))
              const isSelected = selected?.id === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{ left: `${x}%`, bottom: `${y}%` }}
                  title={item.result.input.taskName}
                  className={`group absolute -translate-x-1/2 translate-y-1/2 transition-transform ${
                    isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-black text-white ring-4 shadow-sm ${
                      VERDICT_DOT[item.result.verdict]
                    } ${isSelected ? 'ring-slate-900' : ''}`}
                  >
                    {idx + 1}
                  </span>
                </button>
              )
            })}
          </div>

          {/* 과제 리스트 */}
          <div className="mt-4 space-y-2">
            {items.map((item, idx) => {
              const isSelected = selected?.id === item.id
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white ${
                        VERDICT_DOT[item.result.verdict]
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.result.input.taskName}</div>
                      <div className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {item.result.input.department} · {formatKrw(item.result.roi.netFirstYearBenefitKrw)} · 상태:{' '}
                        <b>{item.tracking.status}</b>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                      isSelected ? 'border-white/30 bg-white/15 text-white' : VERDICT_BADGE[item.result.verdict]
                    }`}
                  >
                    {item.result.verdict}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        {/* 우측: 선택 과제의 파일럿 실측 KPI & SCALE / ITERATE / KILL 자동 판정기 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          {selected ? (
            <PilotGatePanel
              item={selected}
              onUpdate={(tracking) => onUpdateTracking(selected.id, tracking)}
              onDelete={() => {
                onDelete(selected.id)
                const remain = items.filter((i) => i.id !== selected.id)
                setSelectedId(remain[0]?.id ?? '')
              }}
              onOpenReport={() => onOpenReport(selected)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center text-sm text-slate-500">
              <p>저장된 AX 과제가 없습니다.</p>
              <button
                type="button"
                onClick={onNewDiagnosis}
                className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
              >
                첫 과제 진단하기
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

const PilotGatePanel: React.FC<{
  item: PortfolioItem
  onUpdate: (tracking: PilotTracking) => void
  onDelete: () => void
  onOpenReport: () => void
}> = ({ item, onUpdate, onDelete, onOpenReport }) => {
  const { tracking, result } = item
  const gate = evaluatePilotGate(result, tracking)

  const gateStyle =
    gate.decision === 'SCALE'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
      : gate.decision === 'ITERATE'
        ? 'border-amber-300 bg-amber-50 text-amber-950'
        : 'border-rose-300 bg-rose-50 text-rose-950'

  const setField = <K extends keyof PilotTracking>(key: K, val: PilotTracking[K]) => {
    onUpdate({ ...tracking, [key]: val, updatedAt: new Date().toISOString() })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-orange-600" />
            <span className="text-xs font-bold text-orange-600">파일럿 사후 Gate Review (유지 · 확산 · 중단 판정)</span>
          </div>
          <h3 className="mt-1 text-base font-extrabold text-slate-900">{result.input.taskName}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {result.input.industry} · {result.input.department} · 초기 판정 {result.verdict} ({result.totalScore}점)
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
          >
            품의서 열기
            <ArrowUpRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="과제 삭제"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 현재 단계 상태 */}
      <div>
        <label className="block text-xs font-bold text-slate-700">과제 진행 상태</label>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
          {([
            { v: 'TRIAGED', l: '접수·대기' },
            { v: 'PILOTING', l: '2주 파일럿 중' },
            { v: 'SCALED', l: '전사 확산' },
            { v: 'KILLED', l: '중단(Kill)' },
          ] as const).map((st) => (
            <button
              key={st.v}
              type="button"
              onClick={() => setField('status', st.v)}
              className={`rounded-lg border py-2 text-xs font-bold transition ${
                tracking.status === st.v
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {st.l}
            </button>
          ))}
        </div>
      </div>

      {/* 파일럿 3층 KPI 실측 입력 슬라이더 */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="text-xs font-extrabold text-slate-900">
          2주 파일럿 3층 실측 지표 입력 (입력 즉시 SCALE / ITERATE / KILL 판정)
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700">① 사용(Usage): 주간 실사용률</span>
            <span className="font-extrabold text-slate-900">{tracking.actualAdoptionPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={2}
            value={tracking.actualAdoptionPct}
            onChange={(e) => setField('actualAdoptionPct', Number(e.target.value))}
            className="mt-1 w-full accent-slate-900"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700">② 효과(Outcome): 검수 포함 순 시간 절감률</span>
            <span className="font-extrabold text-slate-900">{tracking.actualTimeSavedPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={2}
            value={tracking.actualTimeSavedPct}
            onChange={(e) => setField('actualTimeSavedPct', Number(e.target.value))}
            className="mt-1 w-full accent-slate-900"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700">③ 품질(Quality): 현업 최종 수정률 (낮을수록 우수)</span>
            <span className="font-extrabold text-slate-900">{tracking.actualEditRatePct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={80}
            step={1}
            value={tracking.actualEditRatePct}
            onChange={(e) => setField('actualEditRatePct', Number(e.target.value))}
            className="mt-1 w-full accent-rose-600"
          />
        </div>
      </div>

      {/* 자동 Gate Review 결론 */}
      <div className={`rounded-xl border-2 p-4 ${gateStyle}`}>
        <div className="text-xs font-black uppercase tracking-wider opacity-80">PMO Gate Review 자동 판정</div>
        <div className="mt-1 text-base font-black">{gate.label}</div>
        <p className="mt-1.5 text-xs leading-relaxed">{gate.reason}</p>
        <p className="mt-2 rounded-lg bg-white/75 p-2.5 text-xs font-semibold text-slate-900">
          권고 액션: {gate.nextAction}
        </p>
      </div>

      {/* 담당자 운영 회고 메모 */}
      <div>
        <label className="block text-xs font-bold text-slate-700">PMO 의사결정 · 현장 회고 메모</label>
        <textarea
          rows={3}
          value={tracking.ownerNote}
          onChange={(e) => setField('ownerNote', e.target.value)}
          placeholder="예: 1주차 PDF 인식 오류 3건 수정. 현업 챔피언 만족도 높음."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-slate-900 focus:outline-none"
        />
      </div>
    </div>
  )
}
