import { SelectedCompanyInfo } from './companies'
import { IndustryType } from '../types'

export type CompanySizeId =
  | 'under_10'
  | 'under_100'
  | 'under_300'
  | '500_to_1000'
  | 'over_1000'

export type CompanyTierId = 'sme' | 'mid' | 'enterprise'

export interface CompanySizeOption {
  id: CompanySizeId
  tier: CompanyTierId
  tierLabel: string
  label: string
  shortLabel: string
  tagline: string
  realityHint: string
  tailoredAdvice: string
}

export const COMPANY_TIER_META: Record<
  CompanyTierId,
  { label: string; shortHint: string; scopeTitle: string; scopeDesc: string }
> = {
  sme: {
    label: '중소 · 스타트업',
    shortHint: '소규모 · 초기 성장 (보통 100명 이하)',
    scopeTitle: '중소·스타트업 AX 진단 트랙',
    scopeDesc: '거창한 시스템보다 원본 파일 정리 · 대표/실무 실행력 · 소액 도구 투자로 당장 시간을 줄이는 구간',
  },
  mid: {
    label: '중견기업',
    shortHint: '강소·중견 (매출·조직 확장기)',
    scopeTitle: '강소·중견기업 AX 진단 트랙',
    scopeDesc: 'ERP↔엑셀 단절 해소 · 부서 간 원본 데이터 협조 · 팀장급 참여 · 첫 전담 인력 채용이 승부처인 구간',
  },
  enterprise: {
    label: '대기업 · 그룹사',
    shortHint: '고매출·대기업 계열사 (500명대 포함)',
    scopeTitle: '대기업·그룹사 AX 진단 트랙',
    scopeDesc: '도구 설치 이후의 전사 데이터 개방 · 실사용률 · 팀장 KPI 연계 · 좀비 PoC 구조조정(Kill)이 핵심인 구간',
  },
}

export const COMPANY_SIZE_OPTIONS: CompanySizeOption[] = [
  {
    id: 'under_10',
    tier: 'sme',
    tierLabel: '중소기업',
    label: '10명 이내',
    shortLabel: '10명 이내',
    tagline: '대표·실무자가 1인 다역으로 뛰는 초경량 조직',
    realityHint: '전담 채용보다 대표·핵심 인력이 당장 야근 2시간을 줄이는 초경량 자동화가 답인 구간',
    tailoredAdvice:
      '외주 개발이나 거창한 사내 플랫폼은 절대 금물입니다. 월 10만 원 이하 SaaS·AI 워크플로우로 가장 시간이 새는 반복 업무 1개만 먼저 자동화하세요.',
  },
  {
    id: 'under_100',
    tier: 'sme',
    tierLabel: '중소기업',
    label: '100명 이하',
    shortLabel: '100명 이하',
    tagline: '부서가 나뉘고 엑셀·카톡·드라이브가 뒤엉키기 시작하는 시기',
    realityHint: '전담 팀은 없어도, 대표 직속 AX 1호 담당자가 핵심 업무 1개를 뚫으면 전사가 따라오는 구간',
    tailoredAdvice:
      '전사 교육보다 "진단·견적·문서검토"처럼 시간이 가장 새는 업무 1개를 찍어 5일→5시간 레퍼런스를 만드는 것이 가장 빠릅니다.',
  },
  {
    id: 'under_300',
    tier: 'mid',
    tierLabel: '중견기업',
    label: '300명 이하',
    shortLabel: '300명 이하',
    tagline: 'ERP·그룹웨어는 깔렸는데 부서별 엑셀 복붙과 사일로가 생기는 구간',
    realityHint: '외주 영업에 휘둘리기 가장 쉬운 규모 — 내부 AX 담당자 1명과 부서 데이터 협조가 성패를 가름',
    tailoredAdvice:
      '겸업 땜빵을 멈추고 AX 전담 담당자 1명을 세우세요. 기존 ERP·Power Query로 될 일(NON-AI)부터 거른 뒤 비정형 업무 1개를 2주 파일럿으로 검증하세요.',
  },
  {
    id: '500_to_1000',
    tier: 'mid',
    tierLabel: '중견기업',
    label: '500명 ~ 1,000명',
    shortLabel: '500~1,000명',
    tagline: '부서 간 데이터 벽 · 팀장급 이해관계 · 보안 규정이 본격화되는 중견기업',
    realityHint: '기술보다 "부서 데이터 협조 + 팀장급 참여 + 전담 인력 확보"가 진짜 AX 의지의 척도인 구간',
    tailoredAdvice:
      '경영진 구호만으로는 팀장급이 움직이지 않습니다. 데이터 공유 원칙과 팀장 KPI 연계를 먼저 합의하고, 최소 1~2명의 AX 전담 추진 인력(PMO)을 배치하세요.',
  },
  {
    id: 'over_1000',
    tier: 'enterprise',
    tierLabel: '대기업',
    label: '1,000명 이상',
    shortLabel: '1,000명 이상',
    tagline: 'AI 도구와 개발 조직은 있는데 부서 사일로·실사용률·ROI 증명이 병목인 대기업·그룹사',
    realityHint: '도구 늘리기보다 "팀장급 확산 참여 + 전사 데이터 개방 + 좀비 PoC 중단(Kill)"이 승부처인 구간',
    tailoredAdvice:
      '새 PoC 추가를 멈추고, 전사 AX 전담 조직(PMO) 권한으로 기존 과제를 3층 KPI(사용률·절감시간·수정률)로 구조조정하세요. 팀장·현업 챔피언 평가 가점이 필수입니다.',
  },
]

export function getTierForSize(sizeId: CompanySizeId): CompanyTierId {
  return COMPANY_SIZE_OPTIONS.find((s) => s.id === sizeId)?.tier ?? 'mid'
}

/**
 * 기업명 자동 마스킹 (**전자, **제약, **식품, **오션 등)
 * 랭킹 공개 시 실명 노출·명예훼손 리스크 원천 차단
 */
export function maskCompanyName(rawName: string): string {
  const cleaned = rawName.replace(/\s*\(.*?\)\s*/g, '').replace(/^(주식회사|\(주\)|㈜)\s*/i, '').trim()
  if (!cleaned) return '**기업'
  if (cleaned.length <= 2) return `*${cleaned.slice(-1)}`
  if (cleaned.length === 3) return `**${cleaned.slice(-1)}`
  if (cleaned.length === 4) return `**${cleaned.slice(-2)}`
  if (cleaned.length === 5) return `**${cleaned.slice(-3)}`
  return `***${cleaned.slice(-3)}`
}

/**
 * 동일 기업 익명 합산용 단방향 짧은 해시 (원본 복원 불가)
 */
export function hashCompanyKey(name: string, location: string): string {
  const norm = `${name.trim().toLowerCase()}|${location.trim().toLowerCase()}`
  let h = 2166136261
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `c_${(h >>> 0).toString(36)}`
}

export type QuickArchetypeId =
  | 'STONE_AGE'
  | 'TALK_ONLY_ZERO_HIRE'
  | 'SILO_TEAM_LEAD'
  | 'SOLO_SHADOW_AI'
  | 'ALMOST_READY'
  | 'AX_READY'

export interface QuizOption {
  id: string
  label: string
  scores: {
    readiness: number // 0 ~ 14
    stoneAge?: number
    talkOnly?: number
    siloLead?: number
    soloShadow?: number
  }
}

export interface QuizQuestion {
  id: string
  axis: 'data' | 'dept' | 'usage' | 'will' | 'lead' | 'hire' | 'gov'
  stepLabel: string
  question: string
  options: QuizOption[]
}

export interface QuickArchetype {
  id: QuickArchetypeId
  emoji: string
  imagePath: string
  badge: string
  title: string
  subtitle: string
  roastOneLiner: string
  companyScenes: string[]
  prophecy: string
  pmoPrescription: {
    doList: string[]
    dontDo: string
  }
  evidence2026: {
    text: string
    source: string
  }
  recommendedPresetId: string
  theme: {
    bg: string
    border: string
    badgeBg: string
    accentText: string
    cardHexBg: string
    cardHexAccent: string
  }
}

export interface QuickQuizResult {
  company: SelectedCompanyInfo | null
  maskedCompanyName: string | null
  companyHash: string | null
  tier: CompanyTierId
  companySize: CompanySizeOption
  archetype: QuickArchetype
  score: number // 10 ~ 97 (%)
  grade: 'F' | 'D' | 'C' | 'B' | 'A' | 'S'
  radar: {
    dataAndCollab: number
    peopleAndUsage: number
    leadershipAndLeads: number
    hiringCommitment: number
  }
  shareText: string
}

/**
 * 규모별(중소 · 중견 · 대기업) 초간결 한 줄 문항 (7문항 × 3티어)
 */
export const TIER_QUESTIONS: Record<CompanyTierId, QuizQuestion[]> = {
  // 1) 중소기업 (10명 이내 · 100명 이하)
  sme: [
    {
      id: 'sme_q1_rawdata',
      axis: 'data',
      stepLabel: '원본 데이터',
      question: '핵심 원본 파일(견적·실적·문서)은 어디에 있나요?',
      options: [
        { id: 'a', label: '개인 PC·카톡방 (최종_진짜최종.xlsx)', scores: { readiness: 2, stoneAge: 5 } },
        { id: 'b', label: '공용 폴더엔 있는데 양식이 제각각', scores: { readiness: 6, stoneAge: 3 } },
        { id: 'c', label: '구글시트·노션에 모아 두고 수동 정리 중', scores: { readiness: 10 } },
        { id: 'd', label: '클라우드·DB에 자동 정리됨', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q2_dept',
      axis: 'dept',
      stepLabel: '데이터 협조',
      question: '다른 팀에 원본 자료를 달라고 하면요?',
      options: [
        { id: 'a', label: '자기 PC에 쥐고 잘 안 줌', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '며칠 뒤 편집한 요약본만 카톡으로 줌', scores: { readiness: 5, siloLead: 3, stoneAge: 2 } },
        { id: 'c', label: '친한 동료끼리만 엑셀로 주고받음', scores: { readiness: 8, soloShadow: 2 } },
        { id: 'd', label: '개선 목적이면 원본 바로 공유', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q3_usage',
      axis: 'usage',
      stepLabel: '직원 AI 활용',
      question: '직원들은 평소에 챗GPT·클로드를 잘 쓰나요?',
      options: [
        { id: 'a', label: '거의 안 씀 ("바빠서 못 배워요")', scores: { readiness: 2, stoneAge: 3 } },
        { id: 'b', label: '번역·메일 다듬기 정도만 씀', scores: { readiness: 6, talkOnly: 2 } },
        { id: 'c', label: '에이스 1~2명만 개인 카드로 몰래 잘 씀', scores: { readiness: 9, soloShadow: 5 } },
        { id: 'd', label: '여러 실무자가 업무 자동화에 쓰고 공유함', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q4_will',
      axis: 'will',
      stepLabel: 'AX 의지 주체',
      question: '회사에서 AX를 진짜 밀고 있는 사람은?',
      options: [
        { id: 'a', label: '아무도 없음 (당장 매출 처리만 급함)', scores: { readiness: 2, stoneAge: 3, talkOnly: 2 } },
        { id: 'b', label: '대표님만 단톡방에 AI 기사 공유 중', scores: { readiness: 4, talkOnly: 5 } },
        { id: 'c', label: '실무자 몇 명만 답답해서 혼자 시도 중', scores: { readiness: 7, soloShadow: 4 } },
        { id: 'd', label: '대표가 예산·힘을 실어 주고 같이 뜀', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q5_lead',
      axis: 'lead',
      stepLabel: '팀장급 태도',
      question: '팀장·실장급은 AI 전환에 어떤 태도인가요?',
      options: [
        { id: 'a', label: '"하던 대로가 빨라요" 제일 먼저 막음', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '관심 있는 척, 실무자 겸업으로 떠넘김', scores: { readiness: 5, siloLead: 3, talkOnly: 3 } },
        { id: 'c', label: '필요는 아는데 뭘부터 할지 관망 중', scores: { readiness: 9 } },
        { id: 'd', label: '직접 "이 반복 업무부터 줄이자" 앞장섬', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q6_hire',
      axis: 'hire',
      stepLabel: '6개월 AX 투자',
      question: '최근 6개월간 AX 채용이나 예산 투자가 있었나요?',
      options: [
        { id: 'a', label: '채용 0명 · 유료 도구 예산도 0원', scores: { readiness: 2, talkOnly: 5 } },
        { id: 'b', label: '채용 0명 · AI 유료 계정만 법카 지원', scores: { readiness: 7, talkOnly: 1 } },
        { id: 'c', label: 'AX 전담 인력 1명 채용(또는 전담 발령)', scores: { readiness: 12 } },
        { id: 'd', label: '2명 이상 채용 + 파일럿 예산 공식 배정', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'sme_q7_gov',
      axis: 'gov',
      stepLabel: '실행 기준',
      question: '자동화 과제를 어떻게 고르고 검증하나요?',
      options: [
        { id: 'a', label: '단순 엑셀 복붙까지 무조건 외주 AI 발주', scores: { readiness: 3, stoneAge: 4, talkOnly: 2 } },
        { id: 'b', label: '보안 기준 없이 무료 챗GPT에 다 복붙', scores: { readiness: 4, soloShadow: 4 } },
        { id: 'c', label: '문서 초안부터 작게 쓰고 사람이 검토', scores: { readiness: 10 } },
        { id: 'd', label: '1순위 업무 2주 시범 후 숫자로 유지·중단', scores: { readiness: 14 } },
      ],
    },
  ],

  // 2) 중견기업 (300명 이하 · 500~1,000명)
  mid: [
    {
      id: 'mid_q1_rawdata',
      axis: 'data',
      stepLabel: '원본 데이터',
      question: 'ERP·그룹웨어 외에 실무 원본 데이터는 어떤가요?',
      options: [
        { id: 'a', label: '결국 부서별 로컬·엑셀에 흩어져 있음', scores: { readiness: 2, stoneAge: 5 } },
        { id: 'b', label: 'ERP엔 있는데 매번 엑셀로 내려받아 복붙', scores: { readiness: 6, stoneAge: 3 } },
        { id: 'c', label: '사내 DB에 있고 IT팀 요청 시 추출 가능', scores: { readiness: 10 } },
        { id: 'd', label: '표준화·자동 수집돼 바로 연동 가능', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q2_dept',
      axis: 'dept',
      stepLabel: '부서 데이터 협조',
      question: '타 부서에 원본 데이터를 요청하면 어떻게 되나요?',
      options: [
        { id: 'a', label: '"공유 불가" — 임원 결재 없인 못 받음', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '2주 뒤 편집된 요약 PPT만 넘어옴', scores: { readiness: 5, siloLead: 4, stoneAge: 2 } },
        { id: 'c', label: '친한 담당자한테 인맥으로 엑셀 받아옴', scores: { readiness: 8, soloShadow: 2 } },
        { id: 'd', label: '전사 개선 목적이면 원본 바로 협조', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q3_usage',
      axis: 'usage',
      stepLabel: '담당자 AI 활용',
      question: '각 부서 담당자들은 AI를 어떻게 쓰고 있나요?',
      options: [
        { id: 'a', label: '보안 금지! (근데 다들 개인 폰으로 몰래 씀)', scores: { readiness: 2, soloShadow: 5 } },
        { id: 'b', label: '번역·메일 다듬기 정도만 일부 사용', scores: { readiness: 6, talkOnly: 2 } },
        { id: 'c', label: '에이스 1~2명만 개인 카드 결제·공유 0', scores: { readiness: 9, soloShadow: 4 } },
        { id: 'd', label: '공식 가이드 아래 실무 적용·사례 공유', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q4_will',
      axis: 'will',
      stepLabel: '전사 AX 의지',
      question: '전사 AX 의지는 누가 갖고 있나요?',
      options: [
        { id: 'a', label: '아무도 없음 (회의 때 가끔 말만 나옴)', scores: { readiness: 2, talkOnly: 4, stoneAge: 2 } },
        { id: 'b', label: '경영진만 단톡방 링크 폭격 (예산·권한 없음)', scores: { readiness: 4, talkOnly: 5 } },
        { id: 'c', label: '실무자 몇 명만 답답해서 혼자 시도 중', scores: { readiness: 7, soloShadow: 3 } },
        { id: 'd', label: '경영진 예산·권한 후원 + 현업 의지 합치', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q5_lead',
      axis: 'lead',
      stepLabel: '팀장급 관심도',
      question: '허리인 팀장급(부서장)들은 협조적인가요?',
      options: [
        { id: 'a', label: '"우리 팀 바빠요" 제일 강하게 방어', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '임원 앞엔 찬성, 팀 리소스는 0 지원', scores: { readiness: 4, siloLead: 4, talkOnly: 3 } },
        { id: 'c', label: '관심은 있는데 남들 성공할 때까지 관망', scores: { readiness: 9 } },
        { id: 'd', label: '먼저 "우리 팀 병목부터 해달라" 적극 협조', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q6_hire',
      axis: 'hire',
      stepLabel: '6개월 AX 채용',
      question: '최근 6개월간 AX 전담 인력을 몇 명 채용했나요?',
      options: [
        { id: 'a', label: '0명 (기존 기획·IT 직원 겸업 땜빵)', scores: { readiness: 2, talkOnly: 5 } },
        { id: 'b', label: '0명 (뭘 뽑을지 몰라 공고·고민만 중)', scores: { readiness: 6, talkOnly: 2 } },
        { id: 'c', label: '1~2명 채용 완료 (AX PM·엔지니어 배치)', scores: { readiness: 12 } },
        { id: 'd', label: '3명 이상 채용 또는 전담 AX 팀 신설', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'mid_q7_gov',
      axis: 'gov',
      stepLabel: '외주 · 중단 기준',
      question: 'AI 도입 시 외주·보안·성과는 어떻게 관리하나요?',
      options: [
        { id: 'a', label: '검증 없이 외주 제안서 보고 바로 구축 계약', scores: { readiness: 2, talkOnly: 3, stoneAge: 2 } },
        { id: 'b', label: '금지 데이터·승인선 없이 일단 도입 추진', scores: { readiness: 5, soloShadow: 3, siloLead: 2 } },
        { id: 'c', label: '시범 운영은 하는데 중단(Kill) 기준 없음', scores: { readiness: 9 } },
        { id: 'd', label: 'NON-AI 선별 + 2주 파일럿·KPI 중단 기준 운영', scores: { readiness: 14 } },
      ],
    },
  ],

  // 3) 대기업 · 그룹사
  enterprise: [
    {
      id: 'ent_q1_rawdata',
      axis: 'data',
      stepLabel: '원본 데이터 연동',
      question: '현업 원본 데이터, AI에 바로 붙일 수 있나요?',
      options: [
        { id: 'a', label: 'DW는 있는데 실무 파일은 팀별 엑셀·로컬 산재', scores: { readiness: 3, stoneAge: 5 } },
        { id: 'b', label: '본부마다 양식·코드가 달라 전처리에 몇 달', scores: { readiness: 6, stoneAge: 3, siloLead: 2 } },
        { id: 'c', label: '원본은 있는데 AI 연동·샌드박스가 부족함', scores: { readiness: 10 } },
        { id: 'd', label: '표준화·비식별화 완료, 바로 연동 가능', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q2_dept',
      axis: 'dept',
      stepLabel: '부서 협조 · 심의',
      question: '타 본부 데이터 협조와 보안 심의는 어떤가요?',
      options: [
        { id: 'a', label: '부서 이기주의 + 보안 심의 3~6개월 소요', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '책임 피하려고 껍데기 요약본만 넘겨줌', scores: { readiness: 5, siloLead: 4 } },
        { id: 'c', label: '폐쇄망 내 협조는 되지만 협의 비용이 큼', scores: { readiness: 9 } },
        { id: 'd', label: '파일럿용 데이터 개방·보안 패스트트랙 가동', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q3_usage',
      axis: 'usage',
      stepLabel: '사내 AI 실사용률',
      question: '사내에 배포된 AI 도구의 현업 실사용률은?',
      options: [
        { id: 'a', label: '사내 툴은 답답, 직원들은 폰으로 몰래 챗GPT', scores: { readiness: 2, soloShadow: 5 } },
        { id: 'b', label: '수억 들여 띄웠는데 발표 후 로그인 바닥', scores: { readiness: 4, talkOnly: 4, siloLead: 2 } },
        { id: 'c', label: '쓰긴 쓰는데 교육 부족으로 번역·요약 수준', scores: { readiness: 8, soloShadow: 2 } },
        { id: 'd', label: '현업이 직접 에이전트·자동화 만들어 씀', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q4_will',
      axis: 'will',
      stepLabel: '전사 PMO 권한',
      question: '전사 AX 조직(CAIO·TF·PMO)의 실제 권한은?',
      options: [
        { id: 'a', label: '신년사 구호뿐, 예산·조정 권한 없음', scores: { readiness: 2, talkOnly: 5 } },
        { id: 'b', label: 'IT 산하라 현업 프로세스를 못 건드림', scores: { readiness: 5, siloLead: 3, talkOnly: 2 } },
        { id: 'c', label: '전사 TF는 있는데 임원 요청 거절 못 함', scores: { readiness: 9 } },
        { id: 'd', label: '과제 선별(Go/No-Go)·예산·중단(Kill) 권한 보유', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q5_lead',
      axis: 'lead',
      stepLabel: '팀장급 · KPI 연계',
      question: '팀장급 참여와 평가(KPI) 연계가 되어 있나요?',
      options: [
        { id: 'a', label: '없음 — "오류 나면 내 책임" 팀장급이 방어', scores: { readiness: 2, siloLead: 5 } },
        { id: 'b', label: '사례 제출 지시만 내려와 껍데기 PPT 양산', scores: { readiness: 4, talkOnly: 4, siloLead: 3 } },
        { id: 'c', label: '일부 본부만 적극적, 평가 연계는 논의 중', scores: { readiness: 9 } },
        { id: 'd', label: 'AX 성과가 조직·개인 KPI 가점에 공식 반영', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q6_hire',
      axis: 'hire',
      stepLabel: '6개월 AX 채용',
      question: '최근 6개월간 AX 전담 인력을 몇 명 확충했나요?',
      options: [
        { id: 'a', label: '0명 (기존 IT·전략 겸업, 신규 채용 없음)', scores: { readiness: 2, talkOnly: 5 } },
        { id: 'b', label: '1~2명 소수 채용 또는 외주 용역 임시 대응', scores: { readiness: 6, talkOnly: 2 } },
        { id: 'c', label: '3~5명 전담 채용 (PM·엔지니어 조합 구성)', scores: { readiness: 11 } },
        { id: 'd', label: '6명 이상 채용 또는 전담 AX·FDE 조직 신설', scores: { readiness: 14 } },
      ],
    },
    {
      id: 'ent_q7_gov',
      axis: 'gov',
      stepLabel: '좀비 PoC 중단 기준',
      question: '사내 AI 도구·PoC의 유지/중단(Kill)을 숫자로 정하나요?',
      options: [
        { id: 'a', label: '한 번도 접은 적 없음 — 좀비 PoC만 쌓임', scores: { readiness: 2, talkOnly: 4, siloLead: 2 } },
        { id: 'b', label: '사용량 안 재고 만족도 설문 몇 줄로 보고 끝', scores: { readiness: 5, talkOnly: 3 } },
        { id: 'c', label: '지표는 재기 시작했으나 공식 중단 기준 미정', scores: { readiness: 10 } },
        { id: 'd', label: '3층 KPI·Kill 기준으로 확산 또는 즉시 종료', scores: { readiness: 14 } },
      ],
    },
  ],
}

export const QUICK_ARCHETYPES: Record<QuickArchetypeId, QuickArchetype> = {
  STONE_AGE: {
    id: 'STONE_AGE',
    emoji: '🦴',
    imagePath: '/characters/stone-age.jpg',
    badge: 'AX 불가 경고 · 데이터 정비 먼저',
    title: '엑셀 석기시대형',
    subtitle: 'AI보다 "최종_진짜최종_v3.xlsx" 원본 수집 구조 청소가 먼저인 조직',
    roastOneLiner: '지금 AI에 5천만 원 쓰면, 직원들이 AI 결과를 다시 엑셀에 복붙해서 카톡으로 보냅니다.',
    companyScenes: [
      '원본 데이터가 표준 DB가 아니라 담당자 PC와 공유폴더·단톡방에 파편화되어 있습니다.',
      '시스템이 있더라도 결국 현업이 엑셀로 내려받아 수동 복붙하는 그림자 업무가 주력입니다.',
      '정리 안 된 쓰레기를 넣으면 AI는 그냥 빛의 속도로 쓰레기를 뽑아낼 뿐입니다.',
    ],
    prophecy:
      '지금 AI 도입 시 3개월 뒤 엔딩: "AI가 우리 양식을 못 읽어요" → 결국 사람이 다시 수작업 입력.',
    pmoPrescription: {
      doList: [
        'AI 예산 쓰기 전에 가장 반복되는 원본 문서 1종(성적서·견적서·계약서 등)의 저장 경로와 파일 규칙부터 통일하세요.',
        '정형 엑셀 취합·복붙 업무는 AI 대신 Power Query·ERP 양식 정비로 1주일 안에 끝내세요.',
        '과거 원본 샘플 30건이 한 곳에 모였을 때, 비로소 첫 AI 파일럿을 시작하세요.',
      ],
      dontDo: '원본 데이터 수집 파이프라인 없이 비싼 외주 AI 에이전트부터 발주하지 마세요.',
    },
    evidence2026: {
      text: 'KRG 2027 시장전망(2026.10): 기업들의 AI 초점은 이미 "도입 여부"에서 "실제 무엇이 줄었나(활용 성과)"로 넘어갔습니다.',
      source: '테크월드 KRG 조사 보도 (2026.10.16)',
    },
    recommendedPresetId: 'excel-trap',
    theme: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-300',
      badgeBg: 'bg-indigo-700 text-white',
      accentText: 'text-indigo-800',
      cardHexBg: '#312e81',
      cardHexAccent: '#a5b4fc',
    },
  },

  TALK_ONLY_ZERO_HIRE: {
    id: 'TALK_ONLY_ZERO_HIRE',
    emoji: '📢',
    imagePath: '/characters/talk-only.jpg',
    badge: 'AX 위험 · 구호 과잉 / 투자 부족',
    title: '말만 AX · 채용 0명형',
    subtitle: '회의실·단톡방엔 AI 기사가 넘치는데, 전담 인력과 실질 권한 투자는 0인 조직',
    roastOneLiner: '"요즘 다 AI 쓴다던데 이번 달에 뭐 하나 해봐" — 예산·채용·중단 기준 없이 의지만 100점입니다.',
    companyScenes: [
      '경영진 단톡방과 회의록엔 AI가 매주 등장하지만, 전담 인력 채용이나 실질 예산 집행이 따라오지 않습니다.',
      '이미 본업으로 120% 바쁜 기획·IT 실무자에게 "겸업으로 AI 좀 알아봐"가 떨어집니다.',
      '출시 후 숫자로 재거나 좀비 PoC를 접는(Kill) 기준이 없어, 3개월 뒤 조용히 흐지부지됩니다.',
    ],
    prophecy:
      '지금 상태로 추진 시 2개월 뒤 엔딩: 실무자 번아웃 + "역시 AI는 우리 업종에 안 맞네" 결론.',
    pmoPrescription: {
      doList: [
        '막연히 개발자부터 찾지 말고, 현업 업무를 뜯어 과제 선별·외주 검수·ROI 측정을 맡을 AX PM/PMO 1명부터 세우세요.',
        '"AI로 뭘 할까?" 대신 "제일 시간 새는 업무 1건(연간 몇 시간·몇 천만 원)"을 1장 품의서로 올려 전담 시간과 예산을 먼저 받아내세요.',
        '2주 파일럿 착수 전 "실사용률 50% 미만이면 미련 없이 접는다"는 중단(Kill) 기준부터 합의하세요.',
      ],
      dontDo: '전담 인력 0명 + 겸업 TF 구조로 "전사 AI 전환"을 선언하지 마세요.',
    },
    evidence2026: {
      text: '커리어마인즈·포레스터(2026): 현장 설계와 인력 투자 없이 비용 절감만 앞세운 AI 감원 기업의 68.3%가 재고용(되돌림 비용 1.27배)을 겪었습니다.',
      source: '조선일보 보도 (2026.05.07)',
    },
    recommendedPresetId: 'rfp-triage',
    theme: {
      bg: 'bg-amber-50',
      border: 'border-amber-300',
      badgeBg: 'bg-amber-600 text-white',
      accentText: 'text-amber-900',
      cardHexBg: '#78350f',
      cardHexAccent: '#fcd34d',
    },
  },

  SILO_TEAM_LEAD: {
    id: 'SILO_TEAM_LEAD',
    emoji: '🧱',
    imagePath: '/characters/silo-lead.jpg',
    badge: '조직 병목 경보 · 허리 막힘형',
    title: '팀장님 결사반대 · 사일로형',
    subtitle: '부서 데이터는 철벽 봉쇄, 중간관리자(팀장급)는 "우리 팀 바빠요" 하며 막아서는 조직',
    roastOneLiner: '기술 문제가 아닙니다. 부서 간 데이터 벽과 중간관리자 방어선에서 모든 AX가 좌초합니다.',
    companyScenes: [
      '임원 앞에선 팀장들이 "적극 협조하겠습니다!" 해놓고, 돌아서면 본인 팀 원본 데이터와 실무자 시간은 1도 안 내어줍니다.',
      '타 부서에 원본 데이터를 요청하면 몇 주 뒤에 입맛대로 편집한 요약 PPT만 넘어오거나 보안 심의에 묶입니다.',
      '평가 기준은 그대로인데 AI만 쓰라고 하니, 팀장급 입장에선 "괜히 했다가 오류 나면 내 책임"이라며 방어합니다.',
    ],
    prophecy:
      '지금 상태로 추진 시 예상 엔딩: 외주로 멋지게 만든 도구가 "우리 부서 데이터 포맷이랑 안 맞아요" 한마디에 방치됩니다.',
    pmoPrescription: {
      doList: [
        '전사 설득을 포기하고, 가장 호의적인 팀장 1명 + 실무 챔피언 1명이 있는 단일 부서에서 2주 만에 압도적 시간 단축 사례를 만드세요.',
        '팀장급이 움직이게 하려면 지시가 아니라 평가(KPI 가점)와 "우리 팀 야근이 줄어든다"는 체감 인센티브를 연결하세요.',
        '부서 원본 데이터 열람과 보안 심의 패스트트랙(2주 내 승인)을 착수 전 경영진 합의로 명문화하세요.',
      ],
      dontDo: '팀장급 합의와 원본 데이터 열람 권한 없이 전사 통합 AI 프로젝트를 시작하지 마세요.',
    },
    evidence2026: {
      text: 'SK텔레콤(2026)은 AI 활용을 개인 KPI·성과평가 가점에 직접 연동했고, 해외 물류사(2026.12)는 현장 운영자를 첫 검증자로 세워 저항 0·첫 달 사용률 60%를 달성했습니다.',
      source: '비즈니스워치 (2026.05) · LinkedIn 사례 (2026.12)',
    },
    recommendedPresetId: 'coa-review',
    theme: {
      bg: 'bg-rose-50',
      border: 'border-rose-300',
      badgeBg: 'bg-rose-700 text-white',
      accentText: 'text-rose-900',
      cardHexBg: '#881337',
      cardHexAccent: '#fda4af',
    },
  },

  SOLO_SHADOW_AI: {
    id: 'SOLO_SHADOW_AI',
    emoji: '🥷',
    imagePath: '/characters/solo-ai.jpg',
    badge: '거버넌스 경보 · 각자도생형',
    title: '개인기 폭주 · 몰래 챗GPT형',
    subtitle: '에이스 실무자들은 개인 폰·개인 카드로 몰래 쓰는데, 회사의 공식 도구·보안선은 0인 조직',
    roastOneLiner: '일 잘하는 직원들은 이미 몰래 AI를 돌리고 있고, 그 직원이 퇴사하면 노하우도 같이 증발합니다.',
    companyScenes: [
      '사내 보안 규정상 막혀 있거나 공식 도구가 불편해서, 실무자들이 야근 줄이려고 개인 계정·스마트폰으로 문서를 돌립니다.',
      '옆 팀 에이스가 3시간 걸리던 일을 10분 만에 끝내는데, 회사 차원의 공유 채널도 보상도 없어 철저히 개인기로 끝납니다.',
      '허용 도구와 "절대 입력 금지 데이터" 경계가 없어, 언제 기밀·개인정보 유출 사고가 터져도 이상하지 않습니다.',
    ],
    prophecy:
      '지금 상태로 방치 시 예상 엔딩: 기밀/고객정보 유출 사고 1건으로 전사 AI 전면 금지 + 에이스 인력 이탈.',
    pmoPrescription: {
      doList: [
        '전면 금지 대신 "절대 입력 금지 데이터 3가지(고유식별·신용·계약단가)"와 "안전하게 써도 되는 공식 AI 도구 1개"를 세트로 열어주세요.',
        '몰래 잘 쓰고 있는 사내 에이스 3~5명을 공식 "현업 AX 챔피언"으로 발탁해 노하우를 팀 표준으로 끌어올리세요.',
        '대외 발송·결재 업무는 반드시 "AI 초안 + 담당자 최종 클릭 승인(HITL)" 원칙을 문서화하세요.',
      ],
      dontDo: '현장 에이스들의 자발적 AI 활용을 보안 위반으로만 단속하지 마세요 — 그들이 최고의 AX 챔피언입니다.',
    },
    evidence2026: {
      text: 'BCG 2026(n=11,749): 현장 정기 사용 74% vs 교육 충족 36%. 금융위(2026.04~06)는 "도구 허용 + 민감정보 제외 + 임직원 최종 책임"을 표준 원칙으로 제시했습니다.',
      source: 'BCG (2026.06) · 금융위원회 (2026.04~06)',
    },
    recommendedPresetId: 'cs-auto-risk',
    theme: {
      bg: 'bg-purple-50',
      border: 'border-purple-300',
      badgeBg: 'bg-purple-700 text-white',
      accentText: 'text-purple-900',
      cardHexBg: '#4c1d95',
      cardHexAccent: '#d8b4fe',
    },
  },

  ALMOST_READY: {
    id: 'ALMOST_READY',
    emoji: '⚡',
    imagePath: '/characters/almost-ready.jpg',
    badge: '조건부 GO · AX PMO 투입 적기',
    title: '판만 깔면 터질 "PMO 대기형"',
    subtitle: '원본 데이터·의지·인력 조건이 꽤 모였는데, 교통정리할 컨트롤타워만 비어 있는 조직',
    roastOneLiner: '재료는 주방에 다 들어왔습니다. 지금 필요한 건 "뭘 만들고 뭘 거절할지" 가르는 AX PMO 1명입니다.',
    companyScenes: [
      '원본 데이터 접근성도 나쁘지 않고 팀장급·실무자 관심도 올라와 있는데, 부서마다 요청이 제각각이라 우선순위가 안 잡힙니다.',
      '전담 인력 채용이나 도구 도입은 시작했지만, 성과 측정(3층 KPI)과 2주 파일럿 중단(Kill) 프레임이 아직 약합니다.',
      '누군가 1순위 과제 하나를 끝까지 숫자로 증명해 보여 주기만 하면, 전사로 빠르게 번질 에너지가 쌓여 있습니다.',
    ],
    prophecy:
      '지금 제대로 교통정리하면 예상 엔딩: 2개월 안에 "5일 걸리던 일 → 몇 시간" 사내 1호 성공 레퍼런스 탄생.',
    pmoPrescription: {
      doList: [
        '요청 목록 중 "연간 투입시간 크고 + 비정형 문서 비중 높고 + 부서 데이터 협조가 되는" 1순위 과제 1개만 고르세요.',
        '정식 개발 전에 2주 파일럿으로 실제 샘플 30건을 돌려 검수(HITL) 포함 순 절감 시간을 숫자로 증명하세요.',
        '1호 성공 사례를 1장 보고서(문제→원인→해결→측정 결과)로 경영진·팀장급에 공유해 2차 확산 판을 까세요.',
      ],
      dontDo: '처음부터 "전사 통합 AI 플랫폼" 같은 거대한 이름으로 6개월 끌지 마세요. 2주짜리 작은 승리가 먼저입니다.',
    },
    evidence2026: {
      text: 'GS칼텍스(2026.05)는 현업 주도형으로 에이전트 약 90%를 현업이 직접 만들어 사용자 2,800명·설비 점검 시간 절반 이하를 달성했습니다.',
      source: 'ZDNet Korea (2026.05.20, 회사 발표 보도)',
    },
    recommendedPresetId: 'coa-review',
    theme: {
      bg: 'bg-sky-50',
      border: 'border-sky-300',
      badgeBg: 'bg-sky-700 text-white',
      accentText: 'text-sky-900',
      cardHexBg: '#0c4a6e',
      cardHexAccent: '#7dd3fc',
    },
  },

  AX_READY: {
    id: 'AX_READY',
    emoji: '🚀',
    imagePath: '/characters/ax-ready.jpg',
    badge: '상위 5% · 즉시 파일럿 GO',
    title: 'AX 즉시 출격형 (유니콘 조직)',
    subtitle: '원본 데이터 · 부서 협조 · 팀장 관심 · 인력 투자 · KPI 기준까지 다 갖춘 희귀종',
    roastOneLiner: '솔직히 이 정도 조건 갖춘 회사가 한국에 많지 않습니다. 회의 멈추고 내일 바로 2주 파일럿 들어가세요.',
    companyScenes: [
      '원본 데이터가 정리돼 있고, 유관 부서 데이터 협조와 팀장급 참여까지 열려 있습니다.',
      '말로만 외치는 게 아니라 실제로 규모에 맞는 전담 인력·예산을 태워 실행력을 확보했습니다.',
      '보안 금지선과 사람 최종 승인(HITL), 중단(Kill) 기준 감각까지 갖춰져 있어 확산 속도가 압도적일 조건입니다.',
    ],
    prophecy:
      '지금 바로 착수 시 예상 엔딩: 2주 파일럿 통과 → 분기 내 유사 부서 수평 확산 → 실질 리드타임·원가 혁신.',
    pmoPrescription: {
      doList: [
        '추가 검토 회의를 멈추고, 아래 "3분 정밀 ROI·품의서 진단"으로 1순위 과제의 1장 품의서부터 뽑으세요.',
        'Week 1에 실제 샘플 30건으로 정확도·수정률 기준선(Golden Set)을 찍고, Week 2에 실사용률로 확산 판정하세요.',
        '1호 과제가 안착하면 유사 패턴(문서 검토/초안/검색)을 공용 엔진으로 묶어 포트폴리오로 운영하세요.',
      ],
      dontDo: '과도한 완벽주의로 파일럿 착수를 미루지 마세요. 팔로알토네트웍스도 첫해 자동화율 12%에서 시작해 82%로 키웠습니다.',
    },
    evidence2026: {
      text: '한국수력원자력(기술문서 검토 90% 단축), 도요타 인더스트리(불량 분석 5일→4시간) 등 준비된 조직의 문서·분석 AX는 즉각 성과로 이어졌습니다.',
      source: 'ZDNet Korea (2026.10.20, 벤더 사례집 발표 기준)',
    },
    recommendedPresetId: 'rfp-triage',
    theme: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-300',
      badgeBg: 'bg-emerald-700 text-white',
      accentText: 'text-emerald-900',
      cardHexBg: '#064e3b',
      cardHexAccent: '#6ee7b7',
    },
  },
}

export function buildQuizShareText(res: QuickQuizResult, hideCompanyName: boolean): string {
  const showName = res.company && !hideCompanyName
  const headerLine = showName
    ? `🩺 [${res.company!.name} AX 가능성 진단 결과]`
    : `🩺 [AX 가능성 진단기 결과]`
  const tierLabel = COMPANY_TIER_META[res.tier].label
  const companyMeta = showName
    ? `• 기업 정보: ${res.company!.name} (${res.company!.location} · ${res.company!.mainBusiness} · ${tierLabel})`
    : `• 기업 구분: ${tierLabel} (${res.companySize.label})${res.company ? ` · ${res.company.industry}` : ''}`

  return [
    headerLine,
    companyMeta,
    `• AX 가능성: ${res.score}% (${res.grade}등급)`,
    `• 진단 유형: ${res.archetype.emoji} ${res.archetype.title}`,
    `💬 "${res.archetype.roastOneLiner}"`,
    ``,
    `👉 AX 가능성 진단기 (1분 진단): ${typeof window !== 'undefined' ? window.location.origin : 'https://ax-gate.pages.dev'}`,
  ].join('\n')
}

export function evaluateQuickQuiz(
  companySizeId: CompanySizeId,
  answers: Record<string, string>,
  company: SelectedCompanyInfo | null = null,
  explicitTier?: CompanyTierId
): QuickQuizResult {
  const companySize =
    COMPANY_SIZE_OPTIONS.find((c) => c.id === companySizeId) ?? COMPANY_SIZE_OPTIONS[2]
  const tier: CompanyTierId = explicitTier ?? company?.tierOverride ?? companySize.tier
  const questions = TIER_QUESTIONS[tier]

  let rawReadiness = 0
  let stoneAge = 0
  let talkOnly = 0
  let siloLead = 0
  let soloShadow = 0

  const axisScore = (axis: QuizQuestion['axis']): number => {
    const q = questions.find((item) => item.axis === axis)
    if (!q) return 0
    return q.options.find((o) => o.id === answers[q.id])?.scores.readiness ?? 0
  }

  for (const q of questions) {
    const picked = q.options.find((o) => o.id === answers[q.id])
    if (!picked) continue
    rawReadiness += picked.scores.readiness
    stoneAge += picked.scores.stoneAge ?? 0
    talkOnly += picked.scores.talkOnly ?? 0
    siloLead += picked.scores.siloLead ?? 0
    soloShadow += picked.scores.soloShadow ?? 0
  }

  // 규모/티어 세부 보정: 10명 이내는 소규모 기동성 보정, 대기업 트랙이 채용 0명('a')이면 추가 페널티
  let sizeAdjust = 0
  const hireQ = questions.find((q) => q.axis === 'hire')
  const hireAns = hireQ ? answers[hireQ.id] : undefined
  if (companySizeId === 'under_10' && tier === 'sme' && (hireAns === 'a' || hireAns === 'b')) {
    sizeAdjust += 5
  } else if (tier === 'enterprise' && hireAns === 'a') {
    sizeAdjust -= 6
    talkOnly += 3
  } else if (tier === 'mid' && hireAns === 'a') {
    sizeAdjust -= 4
    talkOnly += 2
  }

  const score = Math.max(10, Math.min(97, Math.round(((rawReadiness + sizeAdjust) / 98) * 100)))

  const radar = {
    dataAndCollab: Math.min(100, Math.round(((axisScore('data') + axisScore('dept')) / 28) * 100)),
    peopleAndUsage: Math.min(100, Math.round(((axisScore('usage') + axisScore('gov')) / 28) * 100)),
    leadershipAndLeads: Math.min(100, Math.round(((axisScore('will') + axisScore('lead')) / 28) * 100)),
    hiringCommitment: Math.min(100, Math.round((axisScore('hire') / 14) * 100)),
  }

  let archetypeId: QuickArchetypeId = 'ALMOST_READY'
  if (score >= 82) {
    archetypeId = 'AX_READY'
  } else if (score >= 64) {
    archetypeId = 'ALMOST_READY'
  } else {
    const candidates: { id: QuickArchetypeId; val: number }[] = [
      { id: 'STONE_AGE', val: stoneAge },
      { id: 'TALK_ONLY_ZERO_HIRE', val: talkOnly },
      { id: 'SILO_TEAM_LEAD', val: siloLead },
      { id: 'SOLO_SHADOW_AI', val: soloShadow },
    ]
    candidates.sort((a, b) => b.val - a.val)
    archetypeId = candidates[0].val > 0 ? candidates[0].id : 'TALK_ONLY_ZERO_HIRE'
  }

  const grade: QuickQuizResult['grade'] =
    score >= 85 ? 'S' : score >= 72 ? 'A' : score >= 58 ? 'B' : score >= 42 ? 'C' : score >= 28 ? 'D' : 'F'

  const archetype = QUICK_ARCHETYPES[archetypeId]

  const maskedCompanyName = company ? maskCompanyName(company.name) : null
  const companyHash = company ? hashCompanyKey(company.name, company.location) : null

  const partial: QuickQuizResult = {
    company,
    maskedCompanyName,
    companyHash,
    tier,
    companySize,
    archetype,
    score,
    grade,
    radar,
    shareText: '',
  }
  partial.shareText = buildQuizShareText(partial, false)
  return partial
}

export interface RankingEntry {
  companyHash: string
  maskedName: string       // 예: **전자, **제약, **식품
  tier: CompanyTierId      // sme | mid | enterprise
  industry: IndustryType | string
  region: string
  avgScore: number
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F'
  topArchetypeId: QuickArchetypeId
  participants: number
  isSample?: boolean       // 실측 0건일 때 구조 안내용 예시인지 여부 (정직 표기)
}
