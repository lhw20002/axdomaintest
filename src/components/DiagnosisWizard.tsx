import React, { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react'
import { AssessmentInput, IndustryType, TaskCategory } from '../types'
import { SCENARIO_PRESETS } from '../data/presets'
import { formatKrw } from '../engine/evaluator'

interface Props {
  input: AssessmentInput
  onChange: (next: AssessmentInput) => void
  onSubmit: (source: 'direct' | 'preset') => void
}

const INDUSTRIES: IndustryType[] = [
  '제조·생산',
  '제약·바이오·헬스케어',
  '금융·보험',
  '유통·커머스·식품',
  'IT·서비스·컨설팅',
  '공공·에너지·건설',
  '기타 비IT 중견·중소',
]

const CATEGORIES: { value: TaskCategory; label: string; hint: string }[] = [
  { value: 'doc_review', label: '문서 검토 · 대조 · 요약', hint: '성적서, 계약서, RFP, 규정 대조' },
  { value: 'content_draft', label: '보고서 · 제안서 · 초안 작성', hint: '주간보고, 제안 초안, 상품 설명' },
  { value: 'cs_triage', label: '고객 / 사내 문의 분류 · 응답', hint: 'CS 티켓, IT·HR 헬프데스크' },
  { value: 'analysis_search', label: '사내 규정 · 데이터 검색 · 원인분석', hint: '매뉴얼 RAG, 불량·이슈 분석' },
  { value: 'data_entry', label: '정형 데이터 취합 · 복사 · 전표', hint: '엑셀 합치기, ERP 코드 매핑' },
  { value: 'decision_exec', label: '외부 발송 · 승인 · 집행 자동화', hint: '자동 이메일 발송, 환불·결제 집행' },
]

export const DiagnosisWizard: React.FC<Props> = ({ input, onChange, onSubmit }) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>('coa-review')

  const annualHours = (input.monthlyVolume * input.minutesPerTask * 12) / 60
  const annualLaborCost = annualHours * input.hourlyCostKrw

  const update = <K extends keyof AssessmentInput>(key: K, value: AssessmentInput[K]) => {
    setSelectedPresetId(null)
    onChange({ ...input, [key]: value })
  }

  const applyPreset = (presetId: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === presetId)
    if (!found) return
    setSelectedPresetId(presetId)
    onChange({ ...found.input })
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* 상단 팝 스타일 헤더 */}
      <section className="pop-card bg-amber-100 p-6 sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-1 text-xs font-black text-slate-900">
          <Sparkles className="h-3.5 w-3.5" />
          Step 2 · 실무 과제 정밀 ROI · 1장 품의서 계산기
        </span>
        <h1 className="font-quiz-display mt-3 text-3xl text-slate-900 sm:text-4xl">
          이 업무, <span className="text-orange-600">할 과제</span>일까 <span className="text-indigo-700">거절할 과제</span>일까? 🧮
        </h1>
        <p className="mt-1.5 text-xs font-bold text-slate-700 sm:text-sm">
          사람 검수(HITL)·교육비까지 뺀 진짜 ROI, NON-AI 반려 판정, 2주 파일럿 중단 기준, 1장 품의서를 바로 뽑아 드립니다.
        </p>

        {/* 실전 프리셋 4종 */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SCENARIO_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id
            const badgeStyle =
              preset.id === 'excel-trap'
                ? 'bg-indigo-200 text-slate-900'
                : preset.id === 'cs-auto-risk'
                  ? 'bg-amber-300 text-slate-900'
                  : 'bg-emerald-300 text-slate-900'
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`pop-btn flex flex-col justify-between rounded-2xl p-3.5 text-left ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-900 hover:bg-amber-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full border border-slate-900 px-2 py-0.5 text-[10px] font-black ${
                        active ? 'bg-orange-400 text-slate-900' : badgeStyle
                      }`}
                    >
                      {preset.badge}
                    </span>
                    <span className={`text-[11px] font-bold ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                      {preset.input.industry.split('·')[0]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-black leading-snug">{preset.title}</p>
                </div>
                <p
                  className={`mt-2 line-clamp-2 text-[11px] leading-relaxed ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {preset.shortDesc}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* 메인 입력 그리드 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* 섹션 1: 업무 정의 & As-Is 규모 */}
          <section className="soft-card p-6">
            <div className="flex items-center gap-2.5 border-b-2 border-dashed border-slate-200 pb-4">
              <span className="font-quiz-display flex h-8 w-8 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-base text-slate-900">
                1
              </span>
              <div>
                <h3 className="font-quiz-display text-xl text-slate-900">업무 정의 및 현재(As-Is) 투입 규모</h3>
                <p className="text-xs font-bold text-slate-500">회사명·개인정보 없이 대략적인 숫자만 넣으셔도 됩니다.</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">과제명 (자동화하려는 업무)</label>
                <input
                  type="text"
                  value={input.taskName}
                  onChange={(e) => update('taskName', e.target.value)}
                  placeholder="예: 공급사 시험성적서 규격 대조 및 이상치 사전 검토"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">업종</label>
                <select
                  value={input.industry}
                  onChange={(e) => update('industry', e.target.value as IndustryType)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">요청 부서 / 팀</label>
                <input
                  type="text"
                  value={input.department}
                  onChange={(e) => update('department', e.target.value)}
                  placeholder="예: 품질관리(QC), 사업기획, 재무팀"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">업무 유형</label>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                  {CATEGORIES.map((cat) => {
                    const active = input.taskCategory === cat.value
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => update('taskCategory', cat.value)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <div className="text-xs font-bold">{cat.label}</div>
                        <div className={`mt-0.5 text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                          {cat.hint}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  현재 업무 흐름 (어떤 입력을 받아 어떤 결과를 만드는지)
                </label>
                <textarea
                  rows={3}
                  value={input.description}
                  onChange={(e) => update('description', e.target.value)}
                  placeholder="예: 매월 400건의 PDF 성적서를 열어 사내 기준표와 대조한 뒤 이상치를 엑셀에 정리합니다."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">월 처리 건수 (건/월)</label>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={input.monthlyVolume}
                  onChange={(e) => update('monthlyVolume', Math.max(1, Number(e.target.value) || 0))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">건당 현재 소요시간 (분/건)</label>
                <input
                  type="number"
                  min={1}
                  max={2400}
                  value={input.minutesPerTask}
                  onChange={(e) => update('minutesPerTask', Math.max(1, Number(e.target.value) || 0))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  담당자 시간당 인건비 (원, 4대보험·간접비 포함)
                </label>
                <input
                  type="number"
                  step={5000}
                  min={15000}
                  max={300000}
                  value={input.hourlyCostKrw}
                  onChange={(e) => update('hourlyCostKrw', Math.max(10000, Number(e.target.value) || 40000))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">관련 실무 인원 (명)</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={input.teamMembers}
                  onChange={(e) => update('teamMembers', Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 섹션 2: Anti-Hype (AI 적합성) & 데이터 준비도 */}
          <section className="soft-card p-6">
            <div className="flex items-center gap-2.5 border-b-2 border-dashed border-slate-200 pb-4">
              <span className="font-quiz-display flex h-8 w-8 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-base text-slate-900">
                2
              </span>
              <div>
                <h3 className="font-quiz-display text-xl text-slate-900">AI 적합성(Anti-Hype) · 데이터 준비도</h3>
                <p className="text-xs font-bold text-slate-500">
                  진짜 AX PMO는 "AI가 꼭 필요한가?"부터 의심합니다.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    비정형 텍스트 · 맥락 판단 비중
                  </label>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-900">
                    {input.unstructuredRatio}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={input.unstructuredRatio}
                  onChange={(e) => update('unstructuredRatio', Number(e.target.value))}
                  className="mt-2 w-full accent-slate-900"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>0% (고정 양식·정형 규칙 = 엑셀/RPA 영역)</span>
                  <span>100% (제각각 문서·문맥 해석 = LLM 영역)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  AI 없이 기존 도구(엑셀 매크로 · Power Query · ERP 개선 · 단순 RPA)만으로 해결 가능한가요?
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { v: 'no' as const, t: '불가능 (AI 필요)', s: '양식·문맥이 매번 다름' },
                    { v: 'partial' as const, t: '일부 가능', s: '전처리 후 AI 보조' },
                    { v: 'yes' as const, t: '기존 툴로 가능', s: '규칙·양식이 고정됨' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => update('canSolveWithoutAi', opt.v)}
                      className={`rounded-xl border p-3 text-left transition ${
                        input.canSolveWithoutAi === opt.v
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.t}</div>
                      <div
                        className={`mt-0.5 text-[11px] ${
                          input.canSolveWithoutAi === opt.v ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {opt.s}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    원본 데이터 디지털화 · 접근성 ({input.dataReadiness} / 5)
                  </label>
                  <div className="mt-2 flex gap-1.5">
                    {([1, 2, 3, 4, 5] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => update('dataReadiness', level)}
                        className={`flex-1 rounded-lg border py-2 text-xs font-bold transition ${
                          input.dataReadiness === level
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {level}점
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    1점: 종이·개인PC 파편화 / 3점: 공유폴더 PDF·엑셀 / 5점: DB·API 연동 가능
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-slate-800">품질 채점 기준(정답표) 존재 여부</div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      AI 결과를 "맞다/틀리다"로 객관 검증할 기준표나 과거 샘플이 있나요?
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => update('clearEvaluationCriteria', true)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                        input.clearEvaluationCriteria
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      있음 (검증 가능)
                    </button>
                    <button
                      type="button"
                      onClick={() => update('clearEvaluationCriteria', false)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                        !input.clearEvaluationCriteria
                          ? 'bg-amber-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      아직 없음
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 섹션 3: 거버넌스·리스크 & 현업 수용성 */}
          <section className="soft-card p-6">
            <div className="flex items-center gap-2.5 border-b-2 border-dashed border-slate-200 pb-4">
              <span className="font-quiz-display flex h-8 w-8 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-base text-slate-900">
                3
              </span>
              <div>
                <h3 className="font-quiz-display text-xl text-slate-900">거버넌스 · 리스크 통제 및 현업 수용성</h3>
                <p className="text-xs font-bold text-slate-500">
                  도구보다 사람과 책임 경계가 성패를 가릅니다.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-slate-400">
                <input
                  type="checkbox"
                  checked={input.hasPiiOrSensitive}
                  onChange={(e) => update('hasPiiOrSensitive', e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">개인정보 · 신용정보 · 영업기밀 포함</div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    주민번호·연락처·거래처 단가·미공개 기술정보 등 외부 유출 금지 데이터
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-slate-400">
                <input
                  type="checkbox"
                  checked={input.autonomousExecution}
                  onChange={(e) => update('autonomousExecution', e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-rose-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">사람 승인 없이 외부 발송 · 자동 집행</div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    고객 메일 자동 발송, ERP 전표 자동 승인, 결제/환불 직접 실행 계획 여부
                  </p>
                </div>
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700">업종 법령 · 규제 민감도</label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {([
                    { v: 'low', l: '낮음 (내부)' },
                    { v: 'medium', l: '보통 (계약/QA)' },
                    { v: 'high', l: '높음 (금융/식약)' },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => update('regulationLevel', o.v)}
                      className={`rounded-lg border py-2 text-xs font-bold transition ${
                        input.regulationLevel === o.v
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">AI 오답 시 피해 크기</label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {([
                    { v: 'low', l: '낮음 (참고용)' },
                    { v: 'medium', l: '보통 (재작업)' },
                    { v: 'high', l: '높음 (금전/법적)' },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => update('errorImpact', o.v)}
                      className={`rounded-lg border py-2 text-xs font-bold transition ${
                        input.errorImpact === o.v
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-slate-400">
                <input
                  type="checkbox"
                  checked={input.hasChampion}
                  onChange={(e) => update('hasChampion', e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">현업 파일럿 챔피언(첫 검증자) 확보</div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    2주간 실무 샘플을 함께 테스트하고 피드백을 줄 현장 실무자 지정 여부
                  </p>
                </div>
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700">타 부서 수평 확산 가능성</label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {([
                    { v: 'single', l: '단일 팀 전용' },
                    { v: 'similar', l: '유사 2~3부서' },
                    { v: 'enterprise', l: '전사 공용 패턴' },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => update('crossDeptPotential', o.v)}
                      className={`rounded-lg border py-2 text-xs font-bold transition ${
                        input.crossDeptPotential === o.v
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">현업 변화 저항 · 교육 난이도</label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {([
                    { v: 'low', l: '낮음 (현업 요청 강함)' },
                    { v: 'medium', l: '보통 (가이드·교육 필요)' },
                    { v: 'high', l: '높음 (기존 방식 고수·불신)' },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => update('changeResistance', o.v)}
                      className={`rounded-lg border py-2 text-xs font-bold transition ${
                        input.changeResistance === o.v
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 우측 고정 요약 & 비용 가정 패널 */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="pop-card bg-slate-900 p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                <Calculator className="h-4 w-4" />
                실시간 As-Is 비용 누수 계산
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/20 bg-white/10 p-3">
                  <div className="text-[11px] font-bold text-slate-300">연간 투입 시간</div>
                  <div className="font-quiz-display mt-1 text-2xl">
                    {Math.round(annualHours).toLocaleString('ko-KR')}
                    <span className="ml-0.5 text-xs text-slate-300">시간</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/20 bg-white/10 p-3">
                  <div className="text-[11px] font-bold text-slate-300">연간 인건비 환산</div>
                  <div className="font-quiz-display mt-1 text-2xl text-amber-300">
                    {formatKrw(annualLaborCost)}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
                이 금액이 모두 절감되지 않습니다. 다음 화면에서 <strong>사람 검수(HITL) 시간·구축비·운영비·교육비</strong>를
                모두 차감한 진짜 순 ROI를 판정합니다.
              </p>

              {/* 초기 예산 가정 입력 */}
              <div className="mt-4 space-y-3 border-t border-white/15 pt-4">
                <div className="text-xs font-bold text-slate-200">초기 예산 가정 (결과에서 슬라이더 조정 가능)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-300">구축/도입비 (만원)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={Math.round(input.buildCostKrw / 10000)}
                      onChange={(e) => update('buildCostKrw', Math.max(0, Number(e.target.value) || 0) * 10000)}
                      className="mt-1 w-full rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5 text-sm font-bold text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300">월 API/구독비 (만원)</label>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={Math.round(input.monthlyOpsCostKrw / 10000)}
                      onChange={(e) => update('monthlyOpsCostKrw', Math.max(0, Number(e.target.value) || 0) * 10000)}
                      className="mt-1 w-full rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5 text-sm font-bold text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSubmit(selectedPresetId ? 'preset' : 'direct')}
                disabled={!input.taskName.trim()}
                className="font-quiz-display mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-900 bg-orange-400 px-4 py-3.5 text-lg text-slate-900 shadow-[0_4px_0_0_#ea580c] transition hover:bg-orange-300 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                AX PMO 판정 · 품의서 뽑기 👉
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* 사전 경보 배지 */}
            <div className="soft-card p-4 text-xs font-bold text-slate-700">
              <div className="font-bold text-slate-900">AX Gate 판정 원칙 (Zero-Hype)</div>
              <ul className="mt-2.5 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>정형 규칙·기존 엑셀/ERP로 되는 업무는 과감히 <b>NON-AI 반려</b>합니다.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>민감정보·무승인 자동 실행은 <b>거버넌스 선행 조건</b>을 강제합니다.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-700" />
                  <span>모든 파일럿은 착수 전 <b>중단(Kill) 기준 3가지</b>를 먼저 합의합니다.</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>과제명·상세 내용은 서버에 저장되지 않으며, 익명 통계만 집계됩니다.</span>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
