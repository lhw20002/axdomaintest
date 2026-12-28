import React, { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Copy,
  Download,
  EyeOff,
  Flame,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Tag,
  Trophy,
  X,
} from 'lucide-react'
import {
  buildQuizShareText,
  COMPANY_SIZE_OPTIONS,
  COMPANY_TIER_META,
  CompanySizeId,
  CompanyTierId,
  evaluateQuickQuiz,
  getTierForSize,
  QuickQuizResult,
  TIER_QUESTIONS,
} from '../data/quickQuiz'
import {
  CompanyEntry,
  KOREAN_REGIONS,
  searchCompanies,
  SelectedCompanyInfo,
} from '../data/companies'
import { IndustryType } from '../types'

interface Props {
  onComplete: (result: QuickQuizResult) => void
  onGoDeepRoi: (recommendedPresetId: string, industry?: IndustryType) => void
  onGoRanking: (companyHash?: string | null) => void
}

const INDUSTRY_CHOICES: IndustryType[] = [
  '제조·생산',
  '제약·바이오·헬스케어',
  '금융·보험',
  '유통·커머스·식품',
  'IT·서비스·컨설팅',
  '공공·에너지·건설',
  '기타 비IT 중견·중소',
]

function getSizeLabel(sizeId: CompanySizeId): string {
  return COMPANY_SIZE_OPTIONS.find((s) => s.id === sizeId)?.label ?? '100명 이하'
}

function downloadShareCardPng(res: QuickQuizResult, hideCompanyName: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { archetype, score, grade, companySize, radar, company } = res
  const showName = Boolean(company && !hideCompanyName)

  // 배경
  ctx.fillStyle = archetype.theme.cardHexBg
  ctx.fillRect(0, 0, 1080, 1080)

  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(48, 48, 984, 984)

  // 상단 라벨
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '800 26px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText(
    showName ? `🩺 ${company!.name} AX 가능성 진단서 · AX Gate` : '🩺 AX 가능성 진단서 · AX Gate',
    92,
    114
  )

  if (showName) {
    ctx.fillStyle = 'rgba(255,255,255,0.72)'
    ctx.font = '600 20px Pretendard, "Malgun Gothic", sans-serif'
    ctx.fillText(`${company!.location} · ${company!.mainBusiness}`, 92, 148)
  }

  // 규모 배지
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fillRect(720, 80, 268, 54)
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 24px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText(`규모: ${companySize.shortLabel}`, 748, 115)

  // 이모지 & 유형 제목
  ctx.font = '800 84px "Segoe UI Emoji", Pretendard, sans-serif'
  ctx.fillText(archetype.emoji, 92, 255)

  // 우측 점수/등급 스탬프 박스
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fillRect(720, 175, 268, 156)
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '700 22px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText('AX 가능성 / 등급', 762, 215)
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 58px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText(`${score}% · ${grade}`, 748, 294)

  ctx.fillStyle = '#ffffff'
  ctx.font = '900 54px Pretendard, "Malgun Gothic", sans-serif'
  wrapCanvasText(ctx, archetype.title, 92, 336, 600, 64)

  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '700 25px Pretendard, "Malgun Gothic", sans-serif'
  wrapCanvasText(ctx, archetype.subtitle, 92, 416, 880, 36)

  // 뼈폭격 박스
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  ctx.fillRect(92, 480, 896, 134)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 30px Pretendard, "Malgun Gothic", sans-serif'
  wrapCanvasText(ctx, `"${archetype.roastOneLiner}"`, 124, 536, 832, 44)

  // 4축 진단 점수 바
  const bars = [
    { label: '원본 데이터 · 부서 협조', val: radar.dataAndCollab },
    { label: '담당자 AI 활용 · 기준', val: radar.peopleAndUsage },
    { label: '전사 의지 · 팀장급 참여', val: radar.leadershipAndLeads },
    { label: '최근 6개월 AX 채용 투자', val: radar.hiringCommitment },
  ]
  bars.forEach((b, idx) => {
    const y = 668 + idx * 54
    ctx.fillStyle = '#e2e8f0'
    ctx.font = '700 22px Pretendard, "Malgun Gothic", sans-serif'
    ctx.fillText(b.label, 92, y)
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(380, y - 18, 500, 20)
    ctx.fillStyle = archetype.theme.cardHexAccent
    ctx.fillRect(380, y - 18, Math.round((b.val / 100) * 500), 20)
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 22px Pretendard, "Malgun Gothic", sans-serif'
    ctx.fillText(`${b.val}점`, 904, y)
  })

  // 처방 1줄
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '800 22px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText(`PMO 핵심 처방 (${companySize.label})`, 92, 902)
  ctx.fillStyle = '#f8fafc'
  ctx.font = '600 24px Pretendard, "Malgun Gothic", sans-serif'
  wrapCanvasText(ctx, companySize.tailoredAdvice, 92, 938, 896, 34)

  // 푸터
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '600 20px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText('무조건 AI를 추천하지 않습니다 · AX Gate (AX PMO Decision OS)', 92, 1004)

  const link = document.createElement('a')
  link.download = `ax-diagnosis-${score}pct-${archetype.id.toLowerCase()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  let line = ''
  let currY = y
  for (const ch of text) {
    const testLine = line + ch
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, currY)
      line = ch
      currY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line) ctx.fillText(line, x, currY)
}

export const QuickAxQuiz: React.FC<Props> = ({ onComplete, onGoDeepRoi, onGoRanking }) => {
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'result'>('intro')
  const [stepIndex, setStepIndex] = useState(0)
  const [companySize, setCompanySize] = useState<CompanySizeId | null>(null)
  const [selectedTier, setSelectedTier] = useState<CompanyTierId | null>(null)
  const [selectedCompany, setSelectedCompany] = useState<SelectedCompanyInfo | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<QuickQuizResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [hideCompanyOnShare, setHideCompanyOnShare] = useState(false)

  // 회사명 검색 상태
  const [query, setQuery] = useState('')
  const [customDraftOpen, setCustomDraftOpen] = useState(false)
  const [customLocation, setCustomLocation] = useState<string>('서울 강남구')
  const [customIndustry, setCustomIndustry] = useState<IndustryType>('기타 비IT 중견·중소')
  const [customBusiness, setCustomBusiness] = useState('')
  const [customSize, setCustomSize] = useState<CompanySizeId>('under_100')
  const [customTier, setCustomTier] = useState<CompanyTierId>('sme')

  const matches = useMemo(() => searchCompanies(query), [query])
  const activeTier: CompanyTierId = selectedTier ?? getTierForSize(companySize ?? 'under_100')
  const tierQuestions = TIER_QUESTIONS[activeTier]
  const totalSteps = 1 + tierQuestions.length // 총 8단계

  const startWithCompanyEntry = (entry: CompanyEntry) => {
    const resolvedTier = entry.tierOverride ?? getTierForSize(entry.sizeId)
    const info: SelectedCompanyInfo = {
      name: entry.name,
      location: entry.location,
      mainBusiness: entry.mainBusiness,
      industry: entry.industry,
      sizeId: entry.sizeId,
      tierOverride: resolvedTier,
      isCustom: false,
    }
    setSelectedCompany(info)
    setCompanySize(entry.sizeId)
    setSelectedTier(resolvedTier)
    setAnswers({})
    setQuery(entry.name)
    setCustomDraftOpen(false)
    setStepIndex(1)
    setPhase('quiz')
  }

  const startWithCustomCompany = () => {
    const trimmed = query.trim()
    if (!trimmed) return
    const info: SelectedCompanyInfo = {
      name: trimmed,
      location: customLocation,
      mainBusiness: customBusiness.trim() || customIndustry,
      industry: customIndustry,
      sizeId: customSize,
      tierOverride: customTier,
      isCustom: true,
    }
    setSelectedCompany(info)
    setCompanySize(customSize)
    setSelectedTier(customTier)
    setAnswers({})
    setCustomDraftOpen(false)
    setStepIndex(1)
    setPhase('quiz')
  }

  const startAnonymousWithSize = (sizeId: CompanySizeId) => {
    const tierToUse = selectedTier ?? getTierForSize(sizeId)
    setSelectedCompany(null)
    setCompanySize(sizeId)
    setSelectedTier(tierToUse)
    setAnswers({})
    setStepIndex(1)
    setPhase('quiz')
  }

  const handleSelectSizeInQuiz = (sizeId: CompanySizeId) => {
    const nextTier = selectedTier ?? getTierForSize(sizeId)
    setCompanySize(sizeId)
    if (selectedCompany) {
      setSelectedCompany({ ...selectedCompany, sizeId, tierOverride: nextTier })
    }
    setTimeout(() => setStepIndex(1), 140)
  }

  const handleSwitchTier = (nextTier: CompanyTierId) => {
    if (nextTier !== activeTier) {
      setSelectedTier(nextTier)
      setAnswers({})
      if (selectedCompany) {
        setSelectedCompany({ ...selectedCompany, tierOverride: nextTier })
      }
    }
  }

  const handleSelectOption = (questionId: string, optionId: string) => {
    const nextAnswers = { ...answers, [questionId]: optionId }
    setAnswers(nextAnswers)

    if (stepIndex < totalSteps - 1) {
      setTimeout(() => setStepIndex((i) => i + 1), 140)
    } else {
      const evaluated = evaluateQuickQuiz(
        companySize ?? 'under_100',
        nextAnswers,
        selectedCompany,
        activeTier
      )
      setQuizResult(evaluated)
      setPhase('result')
      onComplete(evaluated)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleRestart = () => {
    setAnswers({})
    setStepIndex(0)
    setQuizResult(null)
    setPhase('intro')
  }

  const handleCopyShare = async () => {
    if (!quizResult) return
    try {
      const text = buildQuizShareText(quizResult, hideCompanyOnShare)
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // ignore
    }
  }

  // 1) 인트로 — 선택형 회사명 검색(위치·업종 구분) + 익명 규모 선택
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="relative rounded-3xl border border-slate-900 bg-slate-900 p-7 text-white shadow-lg sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 px-3.5 py-1 text-xs font-extrabold text-orange-300 ring-1 ring-orange-400/30">
            <Flame className="h-3.5 w-3.5" />
            1분 팩트폭격 · 중소 · 중견 · 대기업 규모별 맞춤 진단
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl sm:leading-[1.15]">
            <span className="text-orange-400">AX 가능성 진단기</span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            중소·중견·대기업은 AX의 범위와 병목이 완전히 다릅니다. 규모에 따라 달라지는 <b>맞춤 8문항</b>으로
            원본 데이터·부서 협조·팀장급 태도·최근 6개월 채용 실적을 진단하고, <b>익명 마스킹 랭킹(**전자·**제약)</b>과 PMO 처방전까지 확인하세요.
          </p>

          {/* A. 회사명 검색 (선택 입력 · 유사 회사명 위치/업종 구분) */}
          <div className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-extrabold text-orange-300">
                <Search className="h-4 w-4" />
                회사명으로 시작하기 (선택 입력 · 유사 회사명은 위치·업종으로 구분)
              </label>
              <span className="text-[11px] text-slate-300">
                랭킹에는 **전자 · **제약 형태로 자동 마스킹 집계됩니다
              </span>
            </div>

            <div className="relative mt-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setCustomDraftOpen(false)
                }}
                placeholder="예: 대웅, 삼양, 한화, 삼성, 세스코… 또는 우리 회사 이름 입력"
                className="w-full rounded-xl border border-white/25 bg-white px-4 py-3.5 pr-10 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-orange-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCustomDraftOpen(false)
                  }}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* 자동완성 드롭다운 (유사 회사명 위치 · 주요 업종 · 규모 명확 구분) */}
              {query.trim().length > 0 && !customDraftOpen && (
                <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl">
                  {matches.length > 0 && (
                    <div className="divide-y divide-slate-100">
                      {matches.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => startWithCompanyEntry(c)}
                          className="flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-orange-50 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-slate-900">{c.name}</span>
                              <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-orange-800">
                                {COMPANY_TIER_META[c.tierOverride ?? getTierForSize(c.sizeId)].label}
                              </span>
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                {getSizeLabel(c.sizeId)}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-orange-500" />
                                {c.location}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Tag className="h-3 w-3 text-slate-400" />
                                {c.mainBusiness}
                              </span>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600">
                            선택 후 진단 시작
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 목록에 없거나 동명 중소기업 직접 입력 */}
                  <button
                    type="button"
                    onClick={() => setCustomDraftOpen(true)}
                    className="flex w-full items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-bold text-slate-800 hover:bg-slate-100"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <PlusCircle className="h-4 w-4 text-orange-600" />
                      찾는 회사가 없거나 다른 회사인가요?{' '}
                      <b className="text-orange-600">"{query.trim()}" 위치·업종 직접 지정해서 시작</b>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </div>
              )}

              {/* 직접 입력 2클릭 보충 패널 */}
              {customDraftOpen && (
                <div className="mt-2.5 space-y-3 rounded-xl border border-orange-300 bg-white p-4 text-slate-900 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-extrabold text-slate-900">
                      "{query.trim()}" 구분 정보 입력 (유사 회사명과 헷갈리지 않게 표시됩니다)
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomDraftOpen(false)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-700"
                    >
                      닫기
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">기업 구분 (매출·계열 기준)</label>
                      <select
                        value={customTier}
                        onChange={(e) => setCustomTier(e.target.value as CompanyTierId)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
                      >
                        <option value="sme">중소 · 스타트업</option>
                        <option value="mid">중견기업</option>
                        <option value="enterprise">대기업 · 그룹사 (고매출·계열 포함)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">회사 위치 (지역)</label>
                      <select
                        value={customLocation}
                        onChange={(e) => setCustomLocation(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
                      >
                        {KOREAN_REGIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">주요 업종</label>
                      <select
                        value={customIndustry}
                        onChange={(e) => setCustomIndustry(e.target.value as IndustryType)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
                      >
                        {INDUSTRY_CHOICES.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">임직원 인원</label>
                      <select
                        value={customSize}
                        onChange={(e) => {
                          const next = e.target.value as CompanySizeId
                          setCustomSize(next)
                          setCustomTier(getTierForSize(next))
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
                      >
                        {COMPANY_SIZE_OPTIONS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={customBusiness}
                      onChange={(e) => setCustomBusiness(e.target.value)}
                      placeholder="세부 사업 한 줄 (선택, 예: 산업용 부품 제조 / B2B SaaS)"
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={startWithCustomCompany}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-black text-white hover:bg-orange-600"
                    >
                      진단 시작하기
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* B. 회사명 없이 익명으로 규모만 골라 바로 시작 */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-300">
                <Building2 className="h-4 w-4 text-orange-400" />
                또는 회사명 없이 익명으로 바로 시작하기
              </div>

              {/* 500명대 고매출/대기업 계열사 등 트랙 직접 고정 선택기 */}
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/10 p-1 text-[11px]">
                <span className="px-1.5 text-slate-300">진단 트랙:</span>
                {([
                  { id: null, label: '인원 자동' },
                  { id: 'sme' as const, label: '중소' },
                  { id: 'mid' as const, label: '중견' },
                  { id: 'enterprise' as const, label: '대기업(고매출·계열)' },
                ]).map((t) => (
                  <button
                    key={String(t.id)}
                    type="button"
                    onClick={() => setSelectedTier(t.id)}
                    className={`rounded px-2 py-0.5 font-bold transition ${
                      selectedTier === t.id
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-5">
              {COMPANY_SIZE_OPTIONS.map((opt) => {
                const effTier = selectedTier ?? opt.tier
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => startAnonymousWithSize(opt.id)}
                    className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-3.5 text-left transition hover:border-orange-400 hover:bg-orange-500 hover:text-white active:scale-[0.98]"
                  >
                    <div>
                      <span className="inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-orange-300 group-hover:bg-white/20 group-hover:text-white">
                        {COMPANY_TIER_META[effTier].label}
                      </span>
                      <div className="mt-1.5 text-sm font-black text-white">{opt.label}</div>
                    </div>
                    <div className="mt-1.5 text-[11px] leading-snug text-slate-300 group-hover:text-orange-50">
                      {opt.tagline.slice(0, 24)}…
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  '🦴 엑셀 석기시대형',
                  '📢 말만 AX · 채용 0명형',
                  '🧱 팀장님 결사반대 · 사일로형',
                  '🥷 개인기 폭주 · 몰래 챗GPT형',
                  '⚡ PMO 대기형',
                  '🚀 상위 5% 출격형',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onGoRanking(null)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-300 hover:text-orange-200"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  AX 가능성 기업 TOP 랭킹 보기 →
                </button>
                <button
                  type="button"
                  onClick={() => onGoDeepRoi('coa-review')}
                  className="text-xs font-bold text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-white"
                >
                  3분 정밀 ROI·품의서 바로가기 →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 왜 이 8가지 질문이 진짜 AX PMO 기준인가 */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-extrabold text-orange-600">01. 데이터 보관 + 부서 협조까지 진단</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              원본 데이터가 어디에 쌓이는지, 타 부서에 요청하면 진짜 원본을 주는지부터 짚습니다.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-extrabold text-slate-900">02. 팀장급 태도 + 최근 6개월 채용 반영</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              경영진 구호만 요란한지, 팀장급이 막고 있는지, 실제로 사람(채용)을 태웠는지 규모별로 보정해 판정합니다.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-extrabold text-emerald-700">03. 로그인 없음 · 공유 시 회사명 숨김 가능</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              공개 통계에는 업종·규모·지역만 익명 집계됩니다. 결과 공유 시 회사명 숨김 토글도 원클릭으로 지원합니다.
            </p>
          </div>
        </section>
      </div>
    )
  }

  // 2) 스냅형 퀴즈 진행 화면 (규모 티어별 세부 분기 문항)
  if (phase === 'quiz') {
    const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100)
    const isSizeStep = stepIndex === 0
    const currentQ = !isSizeStep ? tierQuestions[stepIndex - 1] : null
    const pickedSize = COMPANY_SIZE_OPTIONS.find((c) => c.id === companySize)
    const tierMeta = COMPANY_TIER_META[activeTier]

    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-orange-600">
              Q{stepIndex + 1} / {totalSteps} · {isSizeStep ? '기업 규모' : currentQ?.stepLabel}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedCompany && (
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                  {selectedCompany.name} ({selectedCompany.location})
                </span>
              )}
              {pickedSize && !isSizeStep && (
                <button
                  type="button"
                  onClick={() => setStepIndex(0)}
                  title="기업 구분·규모 변경하기"
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                >
                  {tierMeta.label} · {pickedSize.label} ✎
                </button>
              )}
              <span>{progressPct}%</span>
            </div>
          </div>
          {!isSizeStep && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
              <span>
                <b className="text-slate-900">{tierMeta.scopeTitle}:</b> {tierMeta.scopeDesc}
              </span>
              <div className="flex items-center gap-1">
                {(['sme', 'mid', 'enterprise'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleSwitchTier(t)}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      activeTier === t
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {t === 'sme' ? '중소' : t === 'mid' ? '중견' : '대기업'}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-900 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {isSizeStep ? (
            <>
              <h2 className="mt-6 text-xl font-black leading-snug text-slate-900 sm:text-2xl">
                우리 회사 규모를 확인해 주세요
              </h2>
              <p className="mt-1.5 text-xs text-slate-500">
                규모에 따라 최근 6개월 채용 기준과 PMO 처방전이 다르게 적용됩니다.
              </p>

              <div className="mt-5 space-y-2.5">
                {COMPANY_SIZE_OPTIONS.map((opt) => {
                  const selected = companySize === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectSizeInQuiz(opt.id)}
                      className={`group flex w-full items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition ${
                        selected
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:border-slate-900 hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-black">{opt.label}</div>
                        <div className={`mt-0.5 text-xs ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                          {opt.tagline}
                        </div>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-4 w-4 shrink-0 ${
                          selected ? 'text-orange-400' : 'text-slate-400 group-hover:text-slate-900'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </>
          ) : (
            currentQ && (
              <>
                <h2 className="mt-6 text-xl font-black leading-snug text-slate-900 sm:text-2xl">
                  {currentQ.question}
                </h2>

                <div className="mt-6 space-y-3">
                  {currentQ.options.map((opt) => {
                    const selected = answers[currentQ.id] === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(currentQ.id, opt.id)}
                        className={`group flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                            : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:border-slate-900 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black uppercase ${
                            selected
                              ? 'bg-orange-500 text-white'
                              : 'bg-slate-200 text-slate-700 group-hover:bg-slate-900 group-hover:text-white'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <div>
                          <div className="text-sm font-extrabold leading-snug sm:text-[15px]">{opt.label}</div>
                          <div
                            className={`mt-1 text-xs leading-relaxed ${
                              selected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {opt.subtext}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </>
            )
          )}

          <div className="mt-6 flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => (stepIndex <= 1 ? setPhase('intro') : setStepIndex((i) => i - 1))}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {stepIndex <= 1 ? '처음으로' : '이전 질문'}
            </button>
            <span className="text-[11px] text-slate-400">선택하면 다음 질문으로 자동 이동합니다</span>
          </div>
        </div>
      </div>
    )
  }

  // 3) 진단서 결과 화면
  if (!quizResult) return null
  const { archetype, score, grade, radar, companySize: sizeInfo, company } = quizResult
  const showCompanyName = Boolean(company && !hideCompanyOnShare)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 메인 진단서 결과 카드 */}
      <section className={`rounded-3xl border-2 p-6 shadow-sm sm:p-9 ${archetype.theme.bg} ${archetype.theme.border}`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${archetype.theme.badgeBg}`}>
                {archetype.badge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/90 px-3 py-1 text-xs font-bold text-slate-700">
                <Building2 className="h-3 w-3" />
                {sizeInfo.label}
              </span>
              {showCompanyName && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/90 px-3 py-1 text-xs font-bold text-slate-800">
                  <MapPin className="h-3 w-3 text-orange-600" />
                  {company!.name} ({company!.location} · {company!.mainBusiness})
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-5xl sm:text-6xl">{archetype.emoji}</span>
              <div>
                <div className="text-xs font-bold text-slate-500">
                  {showCompanyName
                    ? `${company!.name} · ${COMPANY_TIER_META[quizResult.tier].label} 트랙 진단 유형`
                    : `${COMPANY_TIER_META[quizResult.tier].label} 트랙 AX 가능성 진단 유형`}
                </div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  {archetype.title}
                </h2>
              </div>
            </div>
            <p className={`mt-2.5 text-sm font-bold sm:text-base ${archetype.theme.accentText}`}>
              {archetype.subtitle}
            </p>
          </div>

          {/* AX 가능성 % + 등급 스탬프 */}
          <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl bg-white/90 px-5 py-4 shadow-xs">
            <div className="text-center">
              <div className="text-[11px] font-bold text-slate-500">AX 가능성</div>
              <div className="text-3xl font-black text-slate-900">{score}%</div>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div className="text-center">
              <div className="text-[11px] font-bold text-slate-500">종합 등급</div>
              <div className={`text-3xl font-black ${archetype.theme.accentText}`}>{grade}</div>
            </div>
          </div>
        </div>

        {/* 한 줄 뼈폭격 말풍선 */}
        <div className="mt-6 rounded-2xl bg-slate-900 p-5 text-white shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            AX PMO 한 줄 팩트폭격
          </div>
          <p className="mt-1.5 text-base font-extrabold leading-relaxed sm:text-lg">
            "{archetype.roastOneLiner}"
          </p>
        </div>

        {/* 공유 액션 바 + 회사명 숨김 토글 */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? '복사 완료! 링크드인·단톡방에 붙여넣기' : '결과 텍스트 복사 (링크드인·카톡 공유)'}
          </button>

          <button
            type="button"
            onClick={() => downloadShareCardPng(quizResult, hideCompanyOnShare)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            진단서 이미지 저장 (PNG)
          </button>

          {company && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white/80 px-3 py-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={hideCompanyOnShare}
                onChange={(e) => setHideCompanyOnShare(e.target.checked)}
                className="h-3.5 w-3.5 accent-slate-900"
              />
              <EyeOff className="h-3.5 w-3.5 text-slate-500" />
              공유 시 회사명 숨기기
            </label>
          )}

          <button
            type="button"
            onClick={() => onGoRanking(quizResult.companyHash)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-orange-600"
          >
            <Trophy className="h-4 w-4" />
            {quizResult.maskedCompanyName
              ? `익명 랭킹(${quizResult.maskedCompanyName})에서 순위 보기`
              : '규모별 AX 가능성 TOP 랭킹 보기'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-white/60 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            다시 진단하기
          </button>
        </div>
      </section>

      {/* 규모 맞춤 핵심 조언 배너 */}
      <section className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-orange-800">
          <Building2 className="h-4 w-4" />
          「{sizeInfo.label}」 규모 맞춤 AX PMO 핵심 처방
        </div>
        <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900">{sizeInfo.tailoredAdvice}</p>
        <p className="mt-1 text-xs text-slate-600">현실 포인트: {sizeInfo.realityHint}</p>
      </section>

      {/* 4축 진단 점수 바 + CCTV 현실 묘사 & 처방전 */}
      <div className="grid gap-6 md:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-5">
          <h3 className="text-sm font-extrabold text-slate-900">AX 기초체력 4축 진단 ({COMPANY_TIER_META[quizResult.tier].label} 기준)</h3>
          <div className="mt-4 space-y-4">
            {[
              { label: '원본 데이터 보관 · 부서 협조', value: radar.dataAndCollab },
              { label: '담당자 AI 활용 · 과제/보안 기준', value: radar.peopleAndUsage },
              { label: '전사 의지 · 팀장급 관심도', value: radar.leadershipAndLeads },
              { label: '최근 6개월 AX 채용 투자', value: radar.hiringCommitment },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">{bar.label}</span>
                  <span className="font-black text-slate-900">{bar.value}점</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      bar.value >= 70
                        ? 'bg-emerald-600'
                        : bar.value >= 45
                          ? 'bg-amber-500'
                          : 'bg-rose-600'
                    }`}
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs leading-relaxed text-rose-900">
            <div className="flex items-center gap-1.5 font-extrabold">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              이대로 추진하면 벌어질 일 (예언)
            </div>
            <p className="mt-1.5">{archetype.prophecy}</p>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-7">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">CCTV로 본 조직 실제 풍경</h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {archetype.companyScenes.map((scene, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                  <span className="font-black text-orange-600">0{i + 1}</span>
                  <span>{scene}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Stethoscope className="h-4 w-4 text-emerald-600" />
              웃고 끝내지 마세요 — AX PMO 실전 처방전
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-800">
              {archetype.pmoPrescription.doList.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-xs text-white">
              <span className="font-extrabold text-orange-400">절대 하지 말 것 (DON'T): </span>
              {archetype.pmoPrescription.dontDo}
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              <b>2026년 근거 데이터:</b> {archetype.evidence2026.text} ({archetype.evidence2026.source})
            </p>
          </div>
        </section>
      </div>

      {/* 심화 퍼널 CTA */}
      <section className="rounded-3xl border-2 border-slate-900 bg-slate-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-400">
              <Sparkles className="h-4 w-4" />
              Step 2 · 조직 진단 끝났으니 이제 실제 업무 숫자로 뽑아보기
            </div>
            <h3 className="mt-1.5 text-xl font-black sm:text-2xl">
              우리 팀 업무 1개, 3분 만에 진짜 ROI와 1장 품의서로 계산해 볼까요?
            </h3>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-300">
              사람 검수(HITL) 시간·교육비까지 뺀 진짜 12개월 순효과, 기존 도구로 충분한지(NON-AI) 여부,
              2주 파일럿 중단(Kill) 기준, 경영진 보고용 1장 품의서를 바로 만들어 드립니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onGoDeepRoi(archetype.recommendedPresetId, company?.industry)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-4 text-sm font-black text-white shadow-sm transition hover:bg-orange-600"
          >
            3분 정밀 ROI · 품의서 만들기
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  )
}
