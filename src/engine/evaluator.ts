import {
  AssessmentInput,
  AxisScore,
  EvaluationResult,
  GovernanceItem,
  KpiRule,
  PilotDecisionCode,
  PilotMilestone,
  PilotTracking,
  RoiSimulation,
  VerdictCode,
  VerifiedCase2026,
} from '../types'
import { VERIFIED_CASES_2026 } from '../data/cases2026'

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function formatKrw(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 100_000_000) {
    return `${sign}${(abs / 100_000_000).toFixed(2)}억원`
  }
  if (abs >= 10_000) {
    return `${sign}${Math.round(abs / 10_000).toLocaleString('ko-KR')}만원`
  }
  return `${sign}${Math.round(abs).toLocaleString('ko-KR')}원`
}

export function simulateRoi(input: AssessmentInput): RoiSimulation {
  const annualHoursCurrent = (input.monthlyVolume * input.minutesPerTask * 12) / 60
  const annualLaborCostCurrentKrw = annualHoursCurrent * input.hourlyCostKrw

  const adoptionFactor = clamp(input.expectedAdoptionPct, 0, 100) / 100
  const reductionFactor = clamp(input.expectedReductionPct, 0, 95) / 100
  const accuracyFactor = clamp(input.expectedAiAccuracyPct, 40, 99) / 100

  // 1) 순수 초안 생성으로 줄어드는 시간 (실사용률 반영)
  const grossSavedHoursYear = annualHoursCurrent * adoptionFactor * reductionFactor

  // 2) 숨은 비용: Human-in-the-loop 검수 및 오류 수정 시간
  // 정확도가 90%라도 기본 검수(원래 시간의 최소 8%) + 오류(1-accuracy)에 대한 재작업(원래 시간의 85% 재투입)이 발생
  const baseReviewRatio = input.errorImpact === 'high' ? 0.18 : input.errorImpact === 'medium' ? 0.12 : 0.06
  const reworkRatio = (1 - accuracyFactor) * (input.errorImpact === 'high' ? 1.1 : 0.8)
  const hitlReviewHoursYear = Math.min(
    grossSavedHoursYear * 0.95,
    annualHoursCurrent * adoptionFactor * (baseReviewRatio + reworkRatio)
  )

  const netSavedHoursYear = Math.max(0, grossSavedHoursYear - hitlReviewHoursYear)
  const grossSavingsKrw = grossSavedHoursYear * input.hourlyCostKrw
  const hitlCostKrw = hitlReviewHoursYear * input.hourlyCostKrw
  const netLaborSavingsKrw = netSavedHoursYear * input.hourlyCostKrw

  const firstYearTotalCostKrw =
    input.buildCostKrw + input.monthlyOpsCostKrw * 12 + input.trainingCostKrw

  const netFirstYearBenefitKrw = netLaborSavingsKrw - firstYearTotalCostKrw
  const roi12MonthPct =
    firstYearTotalCostKrw > 0
      ? Math.round((netFirstYearBenefitKrw / firstYearTotalCostKrw) * 100)
      : 0

  // 월간 순 절감액 (월 인건비 절감 - 월 운영비)으로 초기 투자비(구축+교육) 회수 기간 계산
  const monthlyNetSavings = netLaborSavingsKrw / 12 - input.monthlyOpsCostKrw
  const upfrontCost = input.buildCostKrw + input.trainingCostKrw
  const rawPayback = monthlyNetSavings > 0 ? upfrontCost / monthlyNetSavings : null
  const paybackMonths =
    rawPayback !== null && rawPayback <= 36 ? Number(rawPayback.toFixed(1)) : null

  // 손익분기 최소 현업 사용률 계산
  const netBenefitAt100Adoption =
    adoptionFactor > 0 ? netLaborSavingsKrw / adoptionFactor : 0
  const breakevenAdoptionPct =
    netBenefitAt100Adoption > 0
      ? Math.min(999, Math.round((firstYearTotalCostKrw / netBenefitAt100Adoption) * 100))
      : 999

  return {
    annualHoursCurrent: Number(annualHoursCurrent.toFixed(1)),
    annualLaborCostCurrentKrw: Math.round(annualLaborCostCurrentKrw),
    grossSavedHoursYear: Number(grossSavedHoursYear.toFixed(1)),
    hitlReviewHoursYear: Number(hitlReviewHoursYear.toFixed(1)),
    netSavedHoursYear: Number(netSavedHoursYear.toFixed(1)),
    grossSavingsKrw: Math.round(grossSavingsKrw),
    hitlCostKrw: Math.round(hitlCostKrw),
    firstYearTotalCostKrw: Math.round(firstYearTotalCostKrw),
    netFirstYearBenefitKrw: Math.round(netFirstYearBenefitKrw),
    roi12MonthPct,
    paybackMonths,
    breakevenAdoptionPct,
  }
}

function matchVerifiedCases(input: AssessmentInput, verdict: VerdictCode): VerifiedCase2026[] {
  const scored = VERIFIED_CASES_2026.map((c) => {
    let score = 0
    if (c.tags.includes(input.taskCategory)) score += 4
    if (c.tags.includes(input.industry) || c.industry === input.industry) score += 3
    if (input.hasPiiOrSensitive && c.tags.includes('pii')) score += 4
    if (input.regulationLevel === 'high' && c.tags.includes('regulation')) score += 4
    if (input.autonomousExecution && c.tags.includes('decision_exec')) score += 4
    if (input.changeResistance !== 'low' && (c.tags.includes('resistance') || c.tags.includes('training'))) score += 3
    if (input.crossDeptPotential === 'enterprise' && c.tags.includes('enterprise')) score += 2
    if ((verdict === 'NO_GO' || verdict === 'CONDITIONAL') && c.isAntiPattern) score += 2
    return { item: c, score }
  })

  scored.sort((a, b) => b.score - a.score)
  // 최소 1개의 안티패턴/주의 사례 + 상위 관련 사례 조합으로 3건 반환
  const top = scored.slice(0, 3).map((s) => s.item)
  if (!top.some((c) => c.isAntiPattern)) {
    const anti = scored.find((s) => s.item.isAntiPattern)?.item
    if (anti) top[2] = anti
  }
  return top
}

function buildGovernanceChecklist(input: AssessmentInput): GovernanceItem[] {
  const items: GovernanceItem[] = []

  if (input.hasPiiOrSensitive) {
    items.push({
      level: 'MUST',
      category: '데이터 금지선 · 비식별화',
      rule: '고유식별정보·개인신용정보·핵심 영업기밀의 외부 퍼블릭 LLM 전송 원천 차단 (사전 마스킹 또는 사내 폐쇄형/프라이빗 엔드포인트 필수)',
      reason: '금융위 2026.04 SaaS 망분리 예외 기준에서도 민감정보 처리 업무는 제외되며, 유출 시 법적·평판 리스크가 ROI를 압도합니다.',
    })
  }

  if (input.autonomousExecution || input.errorImpact === 'high') {
    items.push({
      level: 'MUST',
      category: '최종 승인선 (Human-in-the-Loop)',
      rule: 'AI는 "초안·분류·이상치 탐지"까지만 수행하고, 대외 발송·결재·승인·지급 직전에 담당자 확인(Click-to-Approve) 게이트 의무화',
      reason: '2026 금융위 통합 가이드라인 및 Mercor 연구(반복 일관성 50%) 기준, 완전 자율 실행은 고위험 업무에 부적합합니다.',
    })
  }

  if (input.regulationLevel === 'high' || input.regulationLevel === 'medium') {
    items.push({
      level: input.regulationLevel === 'high' ? 'MUST' : 'RECOMMENDED',
      category: '법령·심의 및 감사 로그',
      rule: 'AI 출력 원문, 근거 출처(Citation), 최종 승인자 ID 및 수정 이력을 최소 1년간 감사 로그로 저장',
      reason: '식약처·금융위 등 규제 감사 대응 및 AI 오류 발생 시 책임 소재와 품질 개선 근거 확보가 필요합니다.',
    })
  }

  if (!input.clearEvaluationCriteria) {
    items.push({
      level: 'MUST',
      category: '품질 채점 기준 (Golden Set)',
      rule: '개발 전 현업 실제 사례 30~50건으로 "정답·허용오차·치명오류" 기준표(Golden Set) 먼저 합의',
      reason: '정답 기준 없이 AI를 도입하면 출시 후 "쓸만한지 아닌지"가 감(느낌) 논쟁으로 흐릅니다.',
    })
  }

  items.push({
    level: 'RECOMMENDED',
    category: '현업 교육 · 변화관리',
    rule: '도구 배포 전 1페이지 사용 가이드 + "절대 입력 금지 데이터 3가지" 공지 + 첫 10건은 PMO·챔피언과 함께 처리',
    reason: 'BCG 2026 조사 기준 현장 정기 사용(74%) 대비 교육 충족(36%) 격차가 AX 실패의 가장 흔한 원인입니다.',
  })

  return items
}

function buildPilotPlan(input: AssessmentInput, verdict: VerdictCode): PilotMilestone[] {
  if (verdict === 'NON_AI') {
    return [
      {
        phase: '1단계 (1~3일차)',
        owner: '현업 담당자 + PMO',
        deliverable: '현재 As-Is 단계별 소요시간 측정 및 불필요 입력·중복 단계 제거(BPR)',
        checkpoint: 'AI 없이 프로세스 단순화만으로 줄어드는 시간 확인',
      },
      {
        phase: '2단계 (4~7일차)',
        owner: '사내 IT / 현업 파워유저',
        deliverable: '엑셀 Power Query · 사내 ERP 양식 통합 · 경량 스크립트/RPA로 규칙 자동화 구현',
        checkpoint: '오류율 0% 검증 (결정론적 규칙은 LLM보다 정확하고 비용이 1/10)',
      },
      {
        phase: '3단계 (2주차 종료)',
        owner: 'AX PMO',
        deliverable: '절감 시간 실측 리포트 및 AI 예산 절감(회피 비용) 성과 보고',
        checkpoint: 'AI를 안 쓰고 해결한 것도 PMO의 핵심 ROI 성과로 기록',
      },
    ]
  }

  return [
    {
      phase: 'Week 0 (착수 전 3일)',
      owner: 'AX PMO + 현업 챔피언',
      deliverable: `실제 과거 업무 샘플 30건 수집, 현재 건당 소요시간(${input.minutesPerTask}분) 기준선 확정, 데이터 금지선 합의`,
      checkpoint: '중단(Kill) 기준 사전 서명 완료 전에는 개발/구독 결제 금지',
    },
    {
      phase: 'Week 1 (단일 부서 시범 가동)',
      owner: '현업 챔피언 1~2명 + PMO',
      deliverable: '초경량 프로토타입으로 실제 업무 첫 10~20건 공동 수행 및 오답/수정 사유 전수 기록',
      checkpoint: 'AI 초안 수정률 및 현업 체감 병목 1차 점검 (프롬프트·기준표 즉시 보정)',
    },
    {
      phase: 'Week 2 (자율 사용 & 실측)',
      owner: `시범 팀 (${Math.max(2, Math.min(input.teamMembers, 10))}명)`,
      deliverable: 'PMO 개입 없이 실제 업무 투입 → 사용 로그·건당 실측 시간·오류 수정률 자동 집계',
      checkpoint: '14일차 Gate Review: [전사 확산 / 2주 개선 / 즉시 중단(Kill)] 공식 판정',
    },
  ]
}

function buildKpiRules(input: AssessmentInput, roi: RoiSimulation): KpiRule[] {
  const targetMinutes = Math.max(
    1,
    Math.round(input.minutesPerTask * (1 - (input.expectedReductionPct * 0.75) / 100))
  )
  const minUsage = Math.max(40, Math.min(75, roi.breakevenAdoptionPct > 90 ? 60 : roi.breakevenAdoptionPct + 10))

  return [
    {
      layer: '사용 (Usage)',
      metric: '주간 실사용률 (시범 대상 인원 중 주 2회 이상 업무 활용 비율)',
      baseline: '0% (수작업)',
      target: `${Math.max(65, input.expectedAdoptionPct)}% 이상`,
      killThreshold: `2주차 종료 시 ${minUsage}% 미만이면 현업 워크플로우 부적합 판정 → 중단 또는 전면 재설계`,
    },
    {
      layer: '효과 (Outcome)',
      metric: '건당 실측 소요시간 (검수·수정 시간 포함 End-to-End)',
      baseline: `건당 ${input.minutesPerTask}분 (연 ${roi.annualHoursCurrent}시간)`,
      target: `건당 ${targetMinutes}분 이하 (순 절감률 40%+)`,
      killThreshold: '검수 시간 포함 순 절감률이 20% 미만이면 ROI 미달로 즉시 중단',
    },
    {
      layer: '품질 (Quality)',
      metric: '현업 최종 수정률 및 치명 오류(규정·수치 오기재) 발생률',
      baseline: '사전 Golden Set 30건 기준선',
      target: `초안 수정률 ${100 - input.expectedAiAccuracyPct + 5}% 이하 · 치명 오류 0건`,
      killThreshold:
        input.errorImpact === 'high'
          ? '치명 오류 1건 이상 재발 또는 수정률 30% 초과 시 대외/실무 투입 즉시 중단'
          : '수정률 35% 초과 시(직접 쓰는 게 더 빠름) 즉시 중단 또는 규칙 기반 전환',
    },
  ]
}

export function evaluateAssessment(input: AssessmentInput, customId?: string): EvaluationResult {
  const roi = simulateRoi(input)
  const id = customId ?? `ax_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`

  // 1) 경제성 점수 (0~100)
  let econScore = 35
  if (roi.annualHoursCurrent >= 1000) econScore += 30
  else if (roi.annualHoursCurrent >= 400) econScore += 22
  else if (roi.annualHoursCurrent >= 150) econScore += 12
  else econScore -= 15

  if (roi.roi12MonthPct >= 150) econScore += 35
  else if (roi.roi12MonthPct >= 50) econScore += 25
  else if (roi.roi12MonthPct > 0) econScore += 12
  else econScore -= 25

  if (roi.paybackMonths !== null && roi.paybackMonths <= 6) econScore += 10
  else if (roi.paybackMonths === null || roi.paybackMonths > 18) econScore -= 15
  econScore = clamp(Math.round(econScore), 0, 100)

  // 2) AI 적합성 점수 (0~100) — 정형 규칙이거나 기존 도구로 해결 가능하면 급격히 감점
  let aiFitScore = Math.round(input.unstructuredRatio * 0.85 + 15)
  if (input.canSolveWithoutAi === 'yes') aiFitScore -= 55
  else if (input.canSolveWithoutAi === 'partial') aiFitScore -= 20
  if (input.taskCategory === 'data_entry' && input.unstructuredRatio < 35) aiFitScore -= 25
  if (input.taskCategory === 'doc_review' || input.taskCategory === 'content_draft') aiFitScore += 8
  aiFitScore = clamp(Math.round(aiFitScore), 0, 100)

  // 3) 데이터·측정 준비도 (0~100)
  let readinessScore = input.dataReadiness * 16 + (input.clearEvaluationCriteria ? 20 : 0)
  readinessScore = clamp(Math.round(readinessScore), 0, 100)

  // 4) 거버넌스·리스크 안전도 (0~100, 높을수록 안전/통제 가능)
  let govScore = 92
  if (input.hasPiiOrSensitive) govScore -= 22
  if (input.regulationLevel === 'high') govScore -= 25
  else if (input.regulationLevel === 'medium') govScore -= 10
  if (input.errorImpact === 'high') govScore -= 22
  else if (input.errorImpact === 'medium') govScore -= 8
  if (input.autonomousExecution) govScore -= 30
  govScore = clamp(Math.round(govScore), 0, 100)

  // 5) 현업 수용성·확산성 (0~100)
  let adoptionScore = 50
  if (input.hasChampion) adoptionScore += 25
  else adoptionScore -= 15
  if (input.crossDeptPotential === 'enterprise') adoptionScore += 20
  else if (input.crossDeptPotential === 'similar') adoptionScore += 10
  if (input.changeResistance === 'high') adoptionScore -= 25
  else if (input.changeResistance === 'medium') adoptionScore -= 10
  else adoptionScore += 8
  adoptionScore = clamp(Math.round(adoptionScore), 0, 100)

  const axes: AxisScore[] = [
    {
      key: 'economics',
      label: '경제성 · ROI',
      score: econScore,
      weight: 0.25,
      status: econScore >= 65 ? 'strong' : econScore >= 40 ? 'caution' : 'blocker',
      summary:
        roi.netFirstYearBenefitKrw > 0
          ? `연 ${roi.annualHoursCurrent}시간 투입, 검수·교육비 차감 후 12개월 순효과 ${formatKrw(roi.netFirstYearBenefitKrw)} (회수 ${roi.paybackMonths}개월)`
          : `숨은 검수·교육·운영비를 빼면 12개월 순이익이 마이너스(${formatKrw(roi.netFirstYearBenefitKrw)})입니다.`,
    },
    {
      key: 'aiFit',
      label: 'AI 적합성 (Anti-Hype)',
      score: aiFitScore,
      weight: 0.25,
      status: aiFitScore >= 65 ? 'strong' : aiFitScore >= 40 ? 'caution' : 'blocker',
      summary:
        input.canSolveWithoutAi === 'yes' || input.unstructuredRatio < 30
          ? `비정형 비중 ${input.unstructuredRatio}%. 생성형 AI보다 엑셀·ERP·RPA 규칙 자동화가 더 저렴하고 정확합니다.`
          : `비정형 텍스트·판단 비중 ${input.unstructuredRatio}%로 LLM/RAG 도입 명분이 충분합니다.`,
    },
    {
      key: 'readiness',
      label: '데이터 · 측정 준비도',
      score: readinessScore,
      weight: 0.15,
      status: readinessScore >= 65 ? 'strong' : readinessScore >= 45 ? 'caution' : 'blocker',
      summary: input.clearEvaluationCriteria
        ? `데이터 준비도 ${input.dataReadiness}/5, 품질 채점 기준(Golden Set) 수립 가능 상태입니다.`
        : `정답/품질 채점 기준이 아직 없어 출시 후 효과 검증이 어렵습니다. 기준표 합의가 선행되어야 합니다.`,
    },
    {
      key: 'governance',
      label: '리스크 · 거버넌스 통제력',
      score: govScore,
      weight: 0.2,
      status: govScore >= 65 ? 'strong' : govScore >= 40 ? 'caution' : 'blocker',
      summary: input.autonomousExecution
        ? '사람 승인 없는 자동 실행 계획이 포함되어 있어 고위험 상태입니다. 반드시 HITL(사전 승인)로 전환해야 합니다.'
        : input.hasPiiOrSensitive || input.regulationLevel === 'high'
          ? '민감정보·규제 요건이 존재합니다. 비식별화/폐쇄형 환경 및 최종 승인 책임자 지정이 필수입니다.'
          : '내부 보조 업무 성격으로 파일럿 단계 거버넌스 통제가 충분히 가능합니다.',
    },
    {
      key: 'adoption',
      label: '현업 수용성 · 확산성',
      score: adoptionScore,
      weight: 0.15,
      status: adoptionScore >= 65 ? 'strong' : adoptionScore >= 45 ? 'caution' : 'blocker',
      summary: input.hasChampion
        ? `현업 챔피언 확보됨 · 타 부서 확산성(${input.crossDeptPotential === 'enterprise' ? '전사 공용' : input.crossDeptPotential === 'similar' ? '유사 부서' : '단일 팀'}).`
        : '파일럿을 함께 검증할 현업 챔피언이 지정되지 않았습니다. 현업 참여 없이 만들면 방치될 확률이 높습니다.',
    },
  ]

  const totalScore = Math.round(axes.reduce((acc, a) => acc + a.score * a.weight, 0))
  const impactScore = clamp(
    Math.round(econScore * 0.7 + (input.crossDeptPotential === 'enterprise' ? 30 : input.crossDeptPotential === 'similar' ? 18 : 8)),
    5,
    98
  )
  const feasibilityScore = clamp(
    Math.round(aiFitScore * 0.3 + readinessScore * 0.25 + govScore * 0.25 + adoptionScore * 0.2),
    5,
    98
  )

  // --- 결정론적 Gate 판정 로직 (AX PMO 판단 기준) ---
  let verdict: VerdictCode = 'GO'
  let verdictTitle = ''
  let verdictSubtitle = ''
  const verdictReasons: string[] = []
  let nonAiAlternative: string | undefined

  const isNonAiCandidate =
    input.canSolveWithoutAi === 'yes' ||
    (input.unstructuredRatio < 30 && input.taskCategory === 'data_entry') ||
    aiFitScore < 35

  const isSevereRiskBlocker =
    (input.autonomousExecution && (input.errorImpact === 'high' || input.regulationLevel === 'high')) ||
    (input.hasPiiOrSensitive && input.regulationLevel === 'high' && govScore < 35)

  const isNegativeRoi = roi.netFirstYearBenefitKrw <= 0 || roi.annualHoursCurrent < 100

  if (isNonAiCandidate) {
    verdict = 'NON_AI'
    verdictTitle = 'NON-AI · AI 도입 비추천 (기존 도구·BPR 우선)'
    verdictSubtitle = 'LLM을 쓰면 비용과 오류 검수 부담만 커집니다. 기존 시스템·규칙 자동화로 1주 안에 해결할 과제입니다.'
    nonAiAlternative =
      '엑셀 Power Query / 사내 ERP 업로드 템플릿 표준화 / 경량 Python·RPA 규칙 스크립트 (오류율 0%, AI 구독료 0원)'
    verdictReasons.push(
      `비정형 판단 비중이 ${input.unstructuredRatio}%로 낮거나 기존 도구로 해결 가능해 생성형 AI 투입이 과잉 설계입니다.`
    )
    verdictReasons.push(
      '확률적으로 답하는 LLM을 정형 규칙 업무에 쓰면 오히려 사람 검수(HITL) 비용이 발생하고 신뢰도가 떨어집니다.'
    )
    verdictReasons.push('PMO 관점에서는 AI 구축 예산을 아끼고(회피 비용) 더 비정형·고부가 과제에 리소스를 집중해야 합니다.')
  } else if (
    (isNegativeRoi && roi.annualHoursCurrent < 150) ||
    (isSevereRiskBlocker && isNegativeRoi) ||
    totalScore < 42
  ) {
    verdict = 'NO_GO'
    verdictTitle = 'NO-GO · 현 시점 반려 / 보류 권장'
    verdictSubtitle = '투자 대비 회수 구조가 성립하지 않거나 통제 불가능한 리스크가 선행되어 착수를 권장하지 않습니다.'
    if (isNegativeRoi) {
      verdictReasons.push(
        `숨은 검수·교육·운영비를 차감한 12개월 순이익이 ${formatKrw(roi.netFirstYearBenefitKrw)}로 손익분기 미달입니다.`
      )
    }
    if (isSevereRiskBlocker) {
      verdictReasons.push(
        '고위험 규제·민감정보 환경에서 사람 승인 없는 자동 실행은 사고 시 복구 비용이 절감 효과를 압도합니다.'
      )
    }
    if (!input.hasChampion || input.dataReadiness <= 2) {
      verdictReasons.push('현업 챔피언 부재 또는 데이터 파편화로 인해 구축해도 현장에서 쓰이지 않을 위험이 매우 높습니다.')
    }
  } else if (
    isSevereRiskBlocker ||
    isNegativeRoi ||
    govScore < 55 ||
    readinessScore < 50 ||
    !input.hasChampion ||
    totalScore < 68
  ) {
    verdict = 'CONDITIONAL'
    verdictTitle = 'CONDITIONAL · 선행 조건 해소 후 파일럿 착수'
    verdictSubtitle = 'AI 자동화 잠재력은 있으나, 아래 차단 요인(Blocker)을 먼저 풀지 않으면 파일럿 실패 확률이 높습니다.'
    if (input.autonomousExecution) {
      verdictReasons.push('자동 실행 계획을 "내부 초안 생성 + 담당자 최종 승인(HITL)"으로 범위 축소해야 착수 가능합니다.')
    }
    if (input.hasPiiOrSensitive || input.regulationLevel === 'high') {
      verdictReasons.push('민감정보 비식별화(마스킹) 또는 사내 폐쇄형/보안 검증 엔드포인트 확보가 선행 조건입니다.')
    }
    if (!input.hasChampion) {
      verdictReasons.push('구축 전, 2주간 첫 검증자로 참여할 현업 실무 챔피언 1명을 공식 지정해야 합니다.')
    }
    if (!input.clearEvaluationCriteria || input.dataReadiness <= 2) {
      verdictReasons.push('과거 사례 30건 기반의 정답 채점표(Golden Set) 및 원본 문서 디지털화 정비가 먼저 필요합니다.')
    }
    if (isNegativeRoi) {
      verdictReasons.push(
        `현재 가정(구축비 ${formatKrw(input.buildCostKrw)})으로는 1년 내 회수가 어렵습니다. 노코드/초경량 시제품으로 초기 구축비를 절반 이하로 줄여 재검증하세요.`
      )
    }
  } else {
    verdict = 'GO'
    verdictTitle = 'GO · 2주 파일럿 즉시 착수 권장'
    verdictSubtitle = '경제성·AI 적합성·거버넌스·현업 수용성이 모두 통과 기준을 넘었습니다. 소규모 시범 후 숫자로 확산 여부를 결정하세요.'
    verdictReasons.push(
      `검수·교육·운영비를 모두 차감하고도 12개월 순효과 ${formatKrw(roi.netFirstYearBenefitKrw)} (ROI ${roi.roi12MonthPct}%, 약 ${roi.paybackMonths}개월 회수)가 기대됩니다.`
    )
    verdictReasons.push(
      `비정형 판단 비중(${input.unstructuredRatio}%)과 데이터 준비도(${input.dataReadiness}/5)가 LLM/RAG 파일럿에 최적화되어 있습니다.`
    )
    verdictReasons.push('현업 챔피언과 명확한 채점 기준이 확보되어 있어 2주 안에 확산/중단(Kill) 결론을 낼 수 있습니다.')
  }

  const governance = buildGovernanceChecklist(input)
  const pilotPlan = buildPilotPlan(input, verdict)
  const kpiRules = buildKpiRules(input, roi)
  const matchedCases = matchVerifiedCases(input, verdict)

  const partialResult = {
    id,
    evaluatedAt: new Date().toISOString(),
    input,
    verdict,
    verdictTitle,
    verdictSubtitle,
    verdictReasons,
    nonAiAlternative,
    totalScore,
    impactScore,
    feasibilityScore,
    axes,
    roi,
    governance,
    pilotPlan,
    kpiRules,
    matchedCases,
  }

  const executiveMarkdown = generateExecutiveMarkdown(partialResult)

  return {
    ...partialResult,
    executiveMarkdown,
  }
}

export function generateExecutiveMarkdown(
  res: Omit<EvaluationResult, 'executiveMarkdown'>
): string {
  const { input, roi } = res
  const dateStr = res.evaluatedAt.slice(0, 10)
  return `# [AX 과제 검토 보고서] ${input.taskName}

- **작성일:** ${dateStr} | **업종/부서:** ${input.industry} · ${input.department}
- **PMO 최종 판정:** **${res.verdictTitle}** (종합 ${res.totalScore}/100점)

## 1. 현황(As-Is) 및 문제 정의
- **업무 설명:** ${input.description}
- **현재 투입 규모:** 월 ${input.monthlyVolume.toLocaleString('ko-KR')}건 × 건당 ${input.minutesPerTask}분 = **연간 ${roi.annualHoursCurrent.toLocaleString('ko-KR')}시간 (약 ${formatKrw(roi.annualLaborCostCurrentKrw)})**

## 2. 판정 근거
${res.verdictReasons.map((r) => `- ${r}`).join('\n')}
${res.nonAiAlternative ? `- **권장 대안:** ${res.nonAiAlternative}\n` : ''}
## 3. 정량 ROI 시뮬레이션 (숨은 비용 반영)
| 항목 | 산출 값 | 비고 |
|---|---|---|
| 연간 순 절감 시간 | **${roi.netSavedHoursYear.toLocaleString('ko-KR')}시간** | 총 절감 ${roi.grossSavedHoursYear}h - 사람 검수(HITL) ${roi.hitlReviewHoursYear}h |
| 1차년도 총 투자·운영비 | **${formatKrw(roi.firstYearTotalCostKrw)}** | 구축 ${formatKrw(input.buildCostKrw)} + 연 운영 ${formatKrw(input.monthlyOpsCostKrw * 12)} + 교육 ${formatKrw(input.trainingCostKrw)} |
| 12개월 순경제효과 (ROI) | **${formatKrw(roi.netFirstYearBenefitKrw)} (${roi.roi12MonthPct}%)** | 투자회수기간: ${roi.paybackMonths ? `약 ${roi.paybackMonths}개월` : '12개월 내 회수 불가'} |
| 손익분기 최소 사용률 | **${roi.breakevenAdoptionPct > 100 ? '100% 초과 (구조 조정 필요)' : `${roi.breakevenAdoptionPct}%`}** | 이 수치 미만 사용 시 적자 전환 |

## 4. 필수 거버넌스 · 통제선
${res.governance.map((g) => `- **[${g.level}] ${g.category}:** ${g.rule}`).join('\n')}

## 5. 2주 파일럿 KPI 및 사전 합의 중단(Kill) 기준
| 층위 | 측정 지표 | 목표치 | 중단(Kill) 조건 |
|---|---|---|---|
${res.kpiRules.map((k) => `| ${k.layer} | ${k.metric} | ${k.target} | ${k.killThreshold} |`).join('\n')}

## 6. 참고: 2026년 검증 실사례
${res.matchedCases.map((c) => `- **${c.company}** (${c.publishedDate.slice(0, 7)}): ${c.metrics} — *${c.insight}* (${c.sourceUrl})`).join('\n')}

---
*Generated by AX Gate (AX PMO Decision OS)*`
}

/**
 * 안 B 확장: 파일럿 실측 KPI 기반 [유지·확산 / 개선 / 중단(Kill)] 자동 판정
 */
export function evaluatePilotGate(
  item: EvaluationResult,
  tracking: PilotTracking
): {
  decision: PilotDecisionCode
  label: string
  reason: string
  nextAction: string
} {
  const minUsage = Math.max(40, Math.min(70, item.roi.breakevenAdoptionPct + 5))
  const maxEditRate = item.input.errorImpact === 'high' ? 25 : 35

  const usageFail = tracking.actualAdoptionPct < minUsage
  const timeFail = tracking.actualTimeSavedPct < 20
  const qualityFail = tracking.actualEditRatePct > maxEditRate

  if ((usageFail && timeFail) || (qualityFail && tracking.actualEditRatePct > maxEditRate + 10) || tracking.actualTimeSavedPct < 10) {
    return {
      decision: 'KILL',
      label: 'KILL · 즉시 중단 또는 비AI 대안 전환',
      reason: `실측 사용률(${tracking.actualAdoptionPct}%), 순 절감률(${tracking.actualTimeSavedPct}%), 수정률(${tracking.actualEditRatePct}%) 중 핵심 중단 기준에 걸렸습니다.`,
      nextAction: '추가 개발비 투입을 즉시 중단하고, 실패 원인(현업 워크플로우 불일치/품질 한계)을 1장 회고로 기록한 뒤 타 과제로 리소스를 재배치하세요.',
    }
  }

  if (usageFail || timeFail || qualityFail) {
    const issues: string[] = []
    if (usageFail) issues.push(`사용률 미달(목표 ${minUsage}%↑ vs 실측 ${tracking.actualAdoptionPct}%)`)
    if (timeFail) issues.push(`시간 절감 미흡(실측 ${tracking.actualTimeSavedPct}%)`)
    if (qualityFail) issues.push(`수정률 과다(상한 ${maxEditRate}% vs 실측 ${tracking.actualEditRatePct}%)`)
    return {
      decision: 'ITERATE',
      label: 'ITERATE · 2주 한시 보완 후 재판정',
      reason: `가능성은 확인됐으나 보완 필요 항목이 남아 있습니다: ${issues.join(', ')}.`,
      nextAction: '원인 1개에만 집중해 프롬프트·UX·가이드를 수정하고, 2주 뒤 재측정에서도 미달 시 자동 중단합니다.',
    }
  }

  return {
    decision: 'SCALE',
    label: 'SCALE · 정식 운영 및 유사 부서 확산 승인',
    reason: `사용(${tracking.actualAdoptionPct}%) · 효과(${tracking.actualTimeSavedPct}% 절감) · 품질(수정률 ${tracking.actualEditRatePct}%) 3층 KPI가 모두 합격선입니다.`,
    nextAction: '정식 운영 예산·권한을 승인하고, 유사 업무를 가진 타 부서에 챔피언 중심으로 2차 확산을 추진하세요.',
  }
}
