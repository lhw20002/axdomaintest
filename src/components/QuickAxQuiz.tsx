import React, { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  EyeOff,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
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
  QuizQuestion,
  TIER_QUESTIONS,
} from '../data/quickQuiz'
import {
  CompanyEntry,
  KOREAN_REGIONS,
  searchCompanies,
  SelectedCompanyInfo,
} from '../data/companies'
import { trackFunnelEvent } from '../lib/storage'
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

const AXIS_EMOJI: Record<QuizQuestion['axis'], string> = {
  data: '🗂️',
  dept: '🤝',
  usage: '🤖',
  will: '🔥',
  lead: '👔',
  hire: '🧑‍💻',
  gov: '🎯',
}

const LOADING_LINES = [
  '🗂️ 원본 데이터 생존 여부 확인 중…',
  '👔 팀장님 눈치 지수 계산 중…',
  '💸 최근 6개월 채용 의지 판독 중…',
  '🩺 팩트폭격 진단서 인쇄 중…',
]

function getSizeLabel(sizeId: CompanySizeId): string {
  return COMPANY_SIZE_OPTIONS.find((s) => s.id === sizeId)?.label ?? '100명 이하'
}

async function downloadShareCardPng(res: QuickQuizResult, hideCompanyName: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { archetype, score, grade, companySize, radar, company } = res
  const showName = Boolean(company && !hideCompanyName)

  // 캐릭터 이미지 로드 시도
  const charImg = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = archetype.imagePath
  })

  // 파스텔/비비드 심리테스트 카드 스타일 배경
  ctx.fillStyle = archetype.theme.cardHexBg
  ctx.fillRect(0, 0, 1080, 1080)

  // 둥근 내부 테두리 느낌
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 4
  ctx.strokeRect(42, 42, 996, 996)

  // 상단 뱃지
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '400 32px "Jua", "NanumSquareRound", sans-serif'
  ctx.fillText(
    showName ? `✨ ${company!.name} AX 가능성 테스트 결과` : '✨ AX 가능성 진단기 테스트 결과',
    88,
    118
  )

  if (showName) {
    ctx.fillStyle = 'rgba(255,255,255,0.78)'
    ctx.font = '700 22px "NanumSquareRound", "Gowun Dodum", sans-serif'
    ctx.fillText(`${company!.location} · ${company!.mainBusiness}`, 88, 154)
  }

  // 우측 스탬프
  ctx.fillStyle = 'rgba(255,255,255,0.16)'
  ctx.fillRect(735, 86, 255, 148)
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '700 22px "NanumSquareRound", sans-serif'
  ctx.fillText(`${COMPANY_TIER_META[res.tier].label}`, 765, 126)
  ctx.fillStyle = '#ffffff'
  ctx.font = '400 62px "Jua", sans-serif'
  ctx.fillText(`${score}% ${grade}`, 762, 202)

  // 메인 캐릭터 일러스트(둥근 스티커 프레임) & 유형명
  if (charImg) {
    const cx = 88
    const cy = 198
    const size = 240
    const r = 34
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(cx + r, cy)
    ctx.arcTo(cx + size, cy, cx + size, cy + size, r)
    ctx.arcTo(cx + size, cy + size, cx, cy + size, r)
    ctx.arcTo(cx, cy + size, cx, cy, r)
    ctx.arcTo(cx, cy, cx + size, cy, r)
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(charImg, cx, cy, size, size)
    ctx.restore()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(cx + r, cy)
    ctx.arcTo(cx + size, cy, cx + size, cy + size, r)
    ctx.arcTo(cx + size, cy + size, cx, cy + size, r)
    ctx.arcTo(cx, cy + size, cx, cy, r)
    ctx.arcTo(cx, cy, cx + size, cy, r)
    ctx.closePath()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '400 58px "Jua", sans-serif'
    wrapCanvasText(ctx, archetype.title, 360, 290, 620, 68)

    ctx.fillStyle = archetype.theme.cardHexAccent
    ctx.font = '700 24px "NanumSquareRound", sans-serif'
    wrapCanvasText(ctx, archetype.subtitle, 360, 390, 620, 34)
  } else {
    ctx.font = '800 104px "Segoe UI Emoji", sans-serif'
    ctx.fillText(archetype.emoji, 88, 290)

    ctx.fillStyle = '#ffffff'
    ctx.font = '400 64px "Jua", sans-serif'
    wrapCanvasText(ctx, archetype.title, 88, 376, 860, 72)

    ctx.fillStyle = archetype.theme.cardHexAccent
    ctx.font = '700 26px "NanumSquareRound", sans-serif'
    wrapCanvasText(ctx, archetype.subtitle, 88, 452, 900, 38)
  }

  // 뼈폭격 말풍선
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.fillRect(88, 514, 904, 136)
  ctx.fillStyle = '#ffffff'
  ctx.font = '400 34px "Jua", "NanumSquareRound", sans-serif'
  wrapCanvasText(ctx, `"${archetype.roastOneLiner}"`, 122, 572, 836, 46)

  // 4축 캔디 바
  const bars = [
    { label: '🗂️ 데이터 · 부서협조', val: radar.dataAndCollab },
    { label: '🤖 AI 활용 · 기준', val: radar.peopleAndUsage },
    { label: '👔 의지 · 팀장참여', val: radar.leadershipAndLeads },
    { label: '🧑‍💻 6개월 채용투자', val: radar.hiringCommitment },
  ]
  bars.forEach((b, idx) => {
    const y = 708 + idx * 54
    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 23px Pretendard, "Malgun Gothic", sans-serif'
    ctx.fillText(b.label, 88, y)
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    ctx.fillRect(360, y - 18, 520, 22)
    ctx.fillStyle = archetype.theme.cardHexAccent
    ctx.fillRect(360, y - 18, Math.round((b.val / 100) * 520), 22)
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 23px Pretendard, "Malgun Gothic", sans-serif'
    ctx.fillText(`${b.val}`, 904, y)
  })

  // 처방 한 줄
  ctx.fillStyle = archetype.theme.cardHexAccent
  ctx.font = '800 22px Pretendard, "Malgun Gothic", sans-serif'
  ctx.fillText('🩺 딱 한 줄 처방', 88, 932)
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 24px Pretendard, "Malgun Gothic", sans-serif'
  wrapCanvasText(ctx, companySize.tailoredAdvice, 88, 968, 904, 34)

  const link = document.createElement('a')
  link.download = `ax-test-${score}pct-${archetype.id.toLowerCase()}.png`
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
  const words = text.split(' ')
  let line = ''
  let currY = y
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, currY)
      line = word
      currY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line) ctx.fillText(line, x, currY)
}

export const QuickAxQuiz: React.FC<Props> = ({ onComplete, onGoDeepRoi, onGoRanking }) => {
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'loading' | 'result'>('intro')
  const [stepIndex, setStepIndex] = useState(0)
  const [companySize, setCompanySize] = useState<CompanySizeId | null>(null)
  const [selectedTier, setSelectedTier] = useState<CompanyTierId | null>(null)
  const [isHighRevEnterprise, setIsHighRevEnterprise] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState<SelectedCompanyInfo | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<QuickQuizResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [hideCompanyOnShare, setHideCompanyOnShare] = useState(false)
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0)

  // 회사명 검색 (선택: 로컬 2,800+ 즉시 + 백엔드 55만 D1/공공 API 실시간 병합)
  const [query, setQuery] = useState('')
  const [remoteMatches, setRemoteMatches] = useState<CompanyEntry[]>([])
  const [remoteSearching, setRemoteSearching] = useState(false)
  const [customDraftOpen, setCustomDraftOpen] = useState(false)
  const [customLocation, setCustomLocation] = useState<string>('서울 강남구')
  const [customIndustry, setCustomIndustry] = useState<IndustryType>('기타 비IT 중견·중소')
  const [customSize, setCustomSize] = useState<CompanySizeId>('under_100')
  const [customTier, setCustomTier] = useState<CompanyTierId>('sme')

  const localMatches = useMemo(() => searchCompanies(query), [query])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setRemoteMatches([])
      setRemoteSearching(false)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setRemoteSearching(true)
      try {
        const res = await fetch(`/api/company-search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = (await res.json()) as { items?: CompanyEntry[] }
          if (Array.isArray(data.items)) {
            setRemoteMatches(data.items)
          }
        }
      } catch {
        // 로컬 모드 또는 취소됨
      } finally {
        setRemoteSearching(false)
      }
    }, 220)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const matches = useMemo(() => {
    const seen = new Set<string>()
    const merged: CompanyEntry[] = []
    for (const item of [...localMatches, ...remoteMatches]) {
      const key = `${item.name.replace(/\s+/g, '')}|${item.location}`
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(item)
    }
    return merged.slice(0, 15)
  }, [localMatches, remoteMatches])
  const activeTier: CompanyTierId =
    selectedTier ?? (isHighRevEnterprise ? 'enterprise' : getTierForSize(companySize ?? 'under_100'))
  const tierQuestions = TIER_QUESTIONS[activeTier]
  const totalSteps = 1 + tierQuestions.length // Q1 규모 + 7문항 = 8단계

  useEffect(() => {
    if (phase !== 'loading') return
    setLoadingMsgIdx(0)
    const i1 = setTimeout(() => setLoadingMsgIdx(1), 280)
    const i2 = setTimeout(() => setLoadingMsgIdx(2), 580)
    const i3 = setTimeout(() => setLoadingMsgIdx(3), 860)
    const done = setTimeout(() => {
      setPhase('result')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 1150)
    return () => {
      clearTimeout(i1)
      clearTimeout(i2)
      clearTimeout(i3)
      clearTimeout(done)
    }
  }, [phase])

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
    trackFunnelEvent('quiz_start', `company:${resolvedTier}`)
  }

  const startWithCustomCompany = () => {
    const trimmed = query.trim()
    if (!trimmed) return
    const info: SelectedCompanyInfo = {
      name: trimmed,
      location: customLocation,
      mainBusiness: customIndustry,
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
    trackFunnelEvent('quiz_start', `custom:${customTier}`)
  }

  const startAnonymous = () => {
    setSelectedCompany(null)
    setCompanySize(null)
    setSelectedTier(null)
    setIsHighRevEnterprise(false)
    setAnswers({})
    setStepIndex(0)
    setPhase('quiz')
    trackFunnelEvent('quiz_start', 'anonymous')
  }

  const handlePickSize = (sizeId: CompanySizeId) => {
    const resolvedTier: CompanyTierId = isHighRevEnterprise ? 'enterprise' : getTierForSize(sizeId)
    setCompanySize(sizeId)
    setSelectedTier(resolvedTier)
    setAnswers({})
    setTimeout(() => setStepIndex(1), 160)
  }

  const handleSelectOption = (questionId: string, optionId: string) => {
    const nextAnswers = { ...answers, [questionId]: optionId }
    setAnswers(nextAnswers)

    if (stepIndex < totalSteps - 1) {
      setTimeout(() => setStepIndex((i) => i + 1), 150)
    } else {
      const evaluated = evaluateQuickQuiz(
        companySize ?? 'under_100',
        nextAnswers,
        selectedCompany,
        activeTier
      )
      setQuizResult(evaluated)
      onComplete(evaluated)
      trackFunnelEvent('quiz_complete', `${evaluated.tier}:${evaluated.archetype.id}`)
      setPhase('loading')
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
    trackFunnelEvent('share_copy', quizResult.archetype.id)
    try {
      await navigator.clipboard.writeText(buildQuizShareText(quizResult, hideCompanyOnShare))
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // ignore
    }
  }

  // =========================================================================
  // 1) 인트로 — 푸망/케이테스트 스타일 중앙 480px 팝한 심리테스트 커버
  // =========================================================================
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-[490px] animate-pop">
        <div className="rounded-[32px] border-2 border-slate-900 bg-white p-6 shadow-[0_10px_0_0_#0f172a] sm:p-8">
          {/* 상단 스티커 뱃지 */}
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-300 px-3.5 py-1 text-xs font-black text-slate-900">
              ⚡ 1분 직장인 팩트폭격 테스트
            </span>
          </div>

          {/* 커스텀 팝 스티커 캐릭터 3종 비주얼 */}
          <div className="mt-5 flex items-end justify-center gap-3">
            <div className="h-[74px] w-[74px] -rotate-6 overflow-hidden rounded-2xl border-2 border-slate-900 bg-[#F5EFE6] shadow-[0_4px_0_0_#0f172a]">
              <img
                src="/characters/stone-age.jpg"
                alt="엑셀 석기시대형"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="animate-float h-[108px] w-[108px] overflow-hidden rounded-3xl border-2 border-slate-900 bg-[#D1FAE5] shadow-[0_6px_0_0_#0f172a]">
              <img
                src="/characters/ax-ready.jpg"
                alt="AX 즉시 출격형"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="h-[74px] w-[74px] rotate-6 overflow-hidden rounded-2xl border-2 border-slate-900 bg-[#FFEDD5] shadow-[0_4px_0_0_#0f172a]">
              <img
                src="/characters/silo-lead.jpg"
                alt="팀장님 결사반대형"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* 메인 타이틀 */}
          <div className="mt-6 text-center">
            <h1 className="font-quiz-display text-4xl text-slate-900 sm:text-[44px]">
              AX 가능성 진단기
            </h1>
            <p className="mt-2 text-[15px] font-bold text-slate-700">
              지금 AI 도입하면 <span className="text-emerald-600">대박</span>일까,{' '}
              <span className="text-rose-600">쪽박</span>일까?
            </p>
            <p className="mt-1 text-xs text-slate-400">
              중소·중견·대기업별 8문항 · 로그인 없음
            </p>
          </div>

          {/* 선택형 회사명 입력 (유사 회사명 위치·업종 구분) */}
          <div className="mt-6">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setCustomDraftOpen(false)
                }}
                placeholder="회사명 검색 (전국 사업장 · 위치/업종/인원 자동표시)"
                className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50 py-3 pr-9 pl-10 text-sm font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCustomDraftOpen(false)
                  }}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* 자동완성 리스트 */}
            {query.trim().length > 0 && !customDraftOpen && (
              <div className="mt-2 overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-lg">
                {remoteSearching && (
                  <div className="border-b border-slate-100 bg-amber-50/50 px-3.5 py-1.5 text-[11px] font-bold text-slate-500">
                    전국 법인·사업장 DB 추가 조회 중…
                  </div>
                )}
                {matches.length > 0 && (
                  <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto">
                    {matches.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => startWithCompanyEntry(c)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition hover:bg-amber-50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-black text-slate-900">{c.name}</span>
                            <span className="shrink-0 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-orange-800">
                              {COMPANY_TIER_META[c.tierOverride ?? getTierForSize(c.sizeId)].label}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-0.5">
                              <MapPin className="h-3 w-3 text-orange-500" />
                              {c.location}
                            </span>
                            <span className="inline-flex items-center gap-0.5 truncate">
                              <Tag className="h-3 w-3 text-slate-400" />
                              {c.mainBusiness}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}

                {!remoteSearching && matches.length === 0 && (
                  <div className="px-3.5 py-2.5 text-[11px] font-bold text-slate-500">
                    국민연금(3인↑)·금융위 법인 DB에 없는 개인사업자·초기 스타트업은 아래에서 바로 입력해 시작할 수 있어요.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCustomDraftOpen(true)}
                  className="flex w-full items-center justify-between border-t border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PlusCircle className="h-4 w-4 text-orange-600" />
                    <b className="text-orange-600">"{query.trim()}"</b> 위치·업종 직접 입력하기
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            )}

            {/* 직접 입력 미니 폼 */}
            {customDraftOpen && (
              <div className="mt-2 space-y-2.5 rounded-2xl border-2 border-slate-900 bg-amber-50/70 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={customTier}
                    onChange={(e) => setCustomTier(e.target.value as CompanyTierId)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold"
                  >
                    <option value="sme">중소 · 스타트업</option>
                    <option value="mid">중견기업</option>
                    <option value="enterprise">대기업 · 그룹사</option>
                  </select>
                  <select
                    value={customSize}
                    onChange={(e) => {
                      const next = e.target.value as CompanySizeId
                      setCustomSize(next)
                      setCustomTier(getTierForSize(next))
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold"
                  >
                    {COMPANY_SIZE_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold"
                  >
                    {KOREAN_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <select
                    value={customIndustry}
                    onChange={(e) => setCustomIndustry(e.target.value as IndustryType)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold"
                  >
                    {INDUSTRY_CHOICES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={startWithCustomCompany}
                  className="w-full rounded-xl border-2 border-slate-900 bg-orange-400 py-2.5 text-xs font-black text-slate-900 shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 active:shadow-none"
                >
                  "{query.trim()}" 테스트 시작하기 👉
                </button>
              </div>
            )}
          </div>

          {/* 큼직한 3D 눌림 메인 시작 버튼 (익명/바로 시작) */}
          <button
            type="button"
            onClick={startAnonymous}
            className="font-quiz-display mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-900 bg-orange-400 px-6 py-4 text-xl text-slate-900 shadow-[0_5px_0_0_#0f172a] transition hover:bg-orange-300 active:translate-y-1 active:shadow-none"
          >
            익명으로 바로 테스트 시작하기 👉
          </button>

          {/* 랭킹 구경 버튼 */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => onGoRanking(null)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 transition hover:text-orange-600"
            >
              <Trophy className="h-3.5 w-3.5 text-orange-500" />
              **전자 · **제약 AX 가능성 랭킹 구경하기 →
            </button>
          </div>
        </div>

        {/* 카드 바깥 6가지 유형 자동 흐르는 스티커 띠 (Marquee) */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 shadow-sm backdrop-blur-sm">
          <div className="marquee-track gap-2.5 px-2">
            {[
              { img: '/characters/stone-age.jpg', label: '엑셀 석기시대' },
              { img: '/characters/talk-only.jpg', label: '말만 AX·채용 0명' },
              { img: '/characters/silo-lead.jpg', label: '팀장님 결사반대' },
              { img: '/characters/solo-ai.jpg', label: '몰래 챗GPT' },
              { img: '/characters/almost-ready.jpg', label: 'PMO 대기형' },
              { img: '/characters/ax-ready.jpg', label: '상위 5% 출격형' },
              { img: '/characters/stone-age.jpg', label: '엑셀 석기시대' },
              { img: '/characters/talk-only.jpg', label: '말만 AX·채용 0명' },
              { img: '/characters/silo-lead.jpg', label: '팀장님 결사반대' },
              { img: '/characters/solo-ai.jpg', label: '몰래 챗GPT' },
              { img: '/characters/almost-ready.jpg', label: 'PMO 대기형' },
              { img: '/characters/ax-ready.jpg', label: '상위 5% 출격형' },
            ].map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-amber-50/70 py-1 pr-3 pl-1 text-[11px] font-extrabold text-slate-700"
              >
                <img
                  src={item.img}
                  alt={item.label}
                  className="h-6 w-6 rounded-full border border-slate-900/20 object-cover"
                />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // 2) 퀴즈 진행 화면 — 480px 말풍선 카드 + 쫀득한 3D 버튼
  // =========================================================================
  if (phase === 'quiz') {
    const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100)
    const isSizeStep = stepIndex === 0
    const currentQ = !isSizeStep ? tierQuestions[stepIndex - 1] : null
    const qEmoji = isSizeStep ? '🏢' : currentQ ? AXIS_EMOJI[currentQ.axis] : '✨'

    return (
      <div className="mx-auto max-w-[490px]">
        <div
          key={stepIndex}
          className="animate-pop rounded-[32px] border-2 border-slate-900 bg-white p-6 shadow-[0_10px_0_0_#0f172a] sm:p-7"
        >
          {/* 상단 진행 바 */}
          <div className="flex items-center justify-between text-xs font-black">
            <button
              type="button"
              onClick={() => (stepIndex === 0 ? setPhase('intro') : setStepIndex((i) => i - 1))}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              이전
            </button>

            <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-black text-amber-900">
              {stepIndex + 1} / {totalSteps}
            </span>

            <span className="text-slate-400">
              {selectedCompany ? selectedCompany.name : isSizeStep ? '기업 규모' : COMPANY_TIER_META[activeTier].label}
            </span>
          </div>

          <div className="mt-3 h-3 w-full overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100">
            <div
              className="h-full rounded-full bg-orange-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 이모지 + 질문 */}
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-slate-900 bg-amber-100 text-3xl shadow-[0_4px_0_0_#0f172a]">
              {qEmoji}
            </div>
            <h2 className="font-quiz-display mt-4 text-2xl leading-snug text-slate-900 sm:text-[26px]">
              {isSizeStep ? '회사 규모가 어느 정도인가요?' : currentQ?.question}
            </h2>
          </div>

          {/* 선택지 (쫀득한 3D 눌림 버튼) */}
          {isSizeStep ? (
            <div className="mt-6 space-y-2.5">
              {COMPANY_SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickSize(opt.id)}
                  className="flex w-full items-center justify-between rounded-2xl border-2 border-slate-900 bg-white px-5 py-3.5 text-left text-[15px] font-black text-slate-900 shadow-[0_4px_0_0_#0f172a] transition hover:bg-amber-50 active:translate-y-1 active:shadow-none"
                >
                  <span>{opt.label}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                    {isHighRevEnterprise ? '대기업 · 그룹사' : opt.tierLabel}
                  </span>
                </button>
              ))}

              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-900">
                <input
                  type="checkbox"
                  checked={isHighRevEnterprise}
                  onChange={(e) => setIsHighRevEnterprise(e.target.checked)}
                  className="h-4 w-4 accent-slate-900"
                />
                인원은 적어도 매출이 높거나 대기업 계열사예요
              </label>
            </div>
          ) : (
            currentQ && (
              <div className="mt-6 space-y-3">
                {currentQ.options.map((opt) => {
                  const picked = answers[currentQ.id] === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.id, opt.id)}
                      className={`w-full rounded-2xl border-2 border-slate-900 px-5 py-4 text-left text-[14.5px] font-extrabold leading-snug transition active:translate-y-1 active:shadow-none ${
                        picked
                          ? 'bg-slate-900 text-white shadow-none'
                          : 'bg-white text-slate-900 shadow-[0_4px_0_0_#0f172a] hover:bg-amber-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            )
          )}
        </div>
      </div>
    )
  }

  // =========================================================================
  // 3) 1초 도파민 분석 로딩 화면
  // =========================================================================
  if (phase === 'loading') {
    return (
      <div className="mx-auto max-w-[490px] animate-pop">
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[32px] border-2 border-slate-900 bg-white p-8 text-center shadow-[0_10px_0_0_#0f172a]">
          <div className="animate-float flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-slate-900 bg-amber-300 text-5xl shadow-[0_6px_0_0_#0f172a]">
            🩺
          </div>
          <h2 className="font-quiz-display mt-6 text-2xl text-slate-900">
            AX 가능성 정밀 판독 중…
          </h2>
          <p className="mt-2 rounded-full bg-slate-100 px-4 py-1.5 text-sm font-bold text-slate-700">
            {LOADING_LINES[loadingMsgIdx]}
          </p>
        </div>
      </div>
    )
  }

  // =========================================================================
  // 4) 결과 화면 — 캡처·공유하고 싶은 심리테스트 결과 카드!
  // =========================================================================
  if (!quizResult) return null
  const { archetype, score, grade, radar, companySize: sizeInfo, company } = quizResult
  const showCompanyName = Boolean(company && !hideCompanyOnShare)

  return (
    <div className="mx-auto max-w-[520px] space-y-5 animate-pop">
      {/* 메인 결과 카드 (단톡방/인스타 캡처 최적화) */}
      <section className="overflow-hidden rounded-[32px] border-2 border-slate-900 bg-white shadow-[0_10px_0_0_#0f172a]">
        {/* 컬러 헤더 영역 */}
        <div className={`border-b-2 border-slate-900 p-6 text-center ${archetype.theme.bg}`}>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className={`rounded-full border border-slate-900 px-3 py-0.5 text-[11px] font-black ${archetype.theme.badgeBg}`}>
              {archetype.badge}
            </span>
            <span className="rounded-full border border-slate-900 bg-white px-2.5 py-0.5 text-[11px] font-black text-slate-800">
              {COMPANY_TIER_META[quizResult.tier].label} · {sizeInfo.label}
            </span>
          </div>

          {showCompanyName && (
            <div className="mt-2 text-xs font-extrabold text-slate-700">
              📍 {company!.name} ({company!.location} · {company!.mainBusiness})
            </div>
          )}

          {/* 커스텀 결과 캐릭터 일러스트 */}
          <div className="mx-auto mt-5 h-44 w-44 overflow-hidden rounded-[28px] border-2 border-slate-900 bg-white shadow-[0_7px_0_0_#0f172a]">
            <img
              src={archetype.imagePath}
              alt={archetype.title}
              className="h-full w-full object-cover"
            />
          </div>

          <h2 className="font-quiz-display mt-5 text-4xl text-slate-900">
            {archetype.title}
          </h2>
          <p className={`mt-1.5 text-sm font-bold ${archetype.theme.accentText}`}>
            {archetype.subtitle}
          </p>

          {/* AX 가능성 % + 등급 도장 */}
          <div className="mx-auto mt-5 inline-flex items-center gap-4 rounded-2xl border-2 border-slate-900 bg-white px-6 py-3 shadow-[0_4px_0_0_#0f172a]">
            <div>
              <div className="text-[11px] font-bold text-slate-500">AX 가능성</div>
              <div className="font-quiz-display text-3xl text-slate-900">{score}%</div>
            </div>
            <div className="h-8 w-0.5 bg-slate-200" />
            <div>
              <div className="text-[11px] font-bold text-slate-500">최종 등급</div>
              <div className={`font-quiz-display text-3xl ${archetype.theme.accentText}`}>{grade}등급</div>
            </div>
          </div>
        </div>

        {/* 카드 바디 */}
        <div className="space-y-5 p-6">
          {/* 한 줄 팩트폭격 말풍선 */}
          <div className="rounded-2xl border-2 border-slate-900 bg-slate-900 p-4 text-center text-white">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
              💥 한 줄 팩트폭격
            </div>
            <p className="font-quiz-display mt-1.5 text-lg leading-relaxed">
              "{archetype.roastOneLiner}"
            </p>
          </div>

          {/* 4축 캔디 게이지 */}
          <div className="space-y-3 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-black text-slate-900">📊 4대 핵심 지표 스캔</div>
            {[
              { emoji: '🗂️', label: '데이터 · 부서 협조', value: radar.dataAndCollab },
              { emoji: '🤖', label: 'AI 활용 · 기준', value: radar.peopleAndUsage },
              { emoji: '👔', label: '전사 의지 · 팀장 참여', value: radar.leadershipAndLeads },
              { emoji: '🧑‍💻', label: '최근 6개월 채용 투자', value: radar.hiringCommitment },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-700">
                    {bar.emoji} {bar.label}
                  </span>
                  <span className="font-black text-slate-900">{bar.value}점</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      bar.value >= 70
                        ? 'bg-emerald-500'
                        : bar.value >= 45
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* CCTV 특징 3줄 */}
          <div>
            <div className="text-xs font-black text-slate-900">👀 혹시 우리 팀 얘기 아닌가요?</div>
            <ul className="mt-2 space-y-2 text-xs font-medium leading-relaxed text-slate-700">
              {archetype.companyScenes.map((scene, i) => (
                <li key={i} className="rounded-xl bg-amber-50/70 px-3.5 py-2.5">
                  • {scene}
                </li>
              ))}
            </ul>
          </div>

          {/* 찰떡 처방 vs 절대 금기 */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="text-xs font-black text-emerald-900">💊 지금 당장 할 1순위</div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-emerald-950">
                {sizeInfo.tailoredAdvice}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/70 p-3.5">
              <div className="text-xs font-black text-rose-900">☠️ 이거 하면 망함</div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-rose-950">
                {archetype.pmoPrescription.dontDo}
              </p>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            참고 (2026): {archetype.evidence2026.text}
          </p>

          {/* 공유 버튼들 (쫀득한 3D 스타일) */}
          <div className="space-y-2.5 pt-1">
            {company && (
              <label className="flex cursor-pointer items-center justify-center gap-1.5 text-xs font-bold text-slate-600">
                <input
                  type="checkbox"
                  checked={hideCompanyOnShare}
                  onChange={(e) => setHideCompanyOnShare(e.target.checked)}
                  className="h-3.5 w-3.5 accent-slate-900"
                />
                <EyeOff className="h-3.5 w-3.5" />
                공유할 때 회사명 숨기기
              </label>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyShare}
                className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-amber-300 py-3 text-xs font-black text-slate-900 shadow-[0_4px_0_0_#0f172a] transition hover:bg-amber-200 active:translate-y-0.5 active:shadow-none"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? '복사 완료!' : '결과 텍스트 복사'}
              </button>
              <button
                type="button"
                onClick={() => {
                  trackFunnelEvent('share_png', quizResult.archetype.id)
                  downloadShareCardPng(quizResult, hideCompanyOnShare)
                }}
                className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-white py-3 text-xs font-black text-slate-900 shadow-[0_4px_0_0_#0f172a] transition hover:bg-slate-50 active:translate-y-0.5 active:shadow-none"
              >
                <Download className="h-4 w-4" />
                결과 이미지 저장
              </button>
            </div>

            <button
              type="button"
              onClick={() => onGoRanking(quizResult.companyHash)}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-orange-400 py-3.5 text-xs font-black text-slate-900 shadow-[0_4px_0_0_#0f172a] transition hover:bg-orange-300 active:translate-y-0.5 active:shadow-none"
            >
              <Trophy className="h-4 w-4" />
              {quizResult.maskedCompanyName
                ? `익명 랭킹(${quizResult.maskedCompanyName}) 순위 확인하기`
                : '중소 · 중견 · 대기업 AX 랭킹 구경하기'}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              처음부터 다시 테스트하기
            </button>
          </div>
        </div>
      </section>

      {/* 하단 실무자용 심화 PMO 브릿지 (재미 -> 진짜 AX PMO 역량 증명 연결) */}
      <section className="rounded-3xl border-2 border-slate-900 bg-slate-900 p-5 text-white shadow-[0_6px_0_0_#ea580c]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              웃고 끝내기엔 뼈 맞았다면? (실무자용)
            </div>
            <div className="mt-1 text-sm font-black">
              실제 업무 1개, 3분 ROI · 1장 품의서 뽑아보기
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGoDeepRoi(archetype.recommendedPresetId, company?.industry)}
            className="shrink-0 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-black text-white hover:bg-orange-600"
          >
            품의서 만들기 →
          </button>
        </div>
      </section>
    </div>
  )
}
