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
      '[중소 · 10명 이내 처방] 외주 개발이나 거창한 사내 플랫폼은 절대 금물입니다. 월 10만 원 이하 SaaS·AI 워크플로우로 가장 시간이 새는 반복 업무 1개만 먼저 자동화하세요.',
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
      '[중소 · 100명 이하 처방] 전사 교육보다 "진단·견적·문서검토"처럼 시간이 가장 새는 업무 1개를 찍어 5일→5시간 레퍼런스를 만드는 것이 가장 빠릅니다.',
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
      '[중견 · 300명 이하 처방] 겸업 땜빵을 멈추고 AX 전담 담당자 1명을 세우세요. 기존 ERP·Power Query로 될 일(NON-AI)부터 거른 뒤 비정형 업무 1개를 2주 파일럿으로 검증하세요.',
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
      '[중견 · 500~1,000명 처방] 경영진 구호만으로는 팀장급이 움직이지 않습니다. 데이터 공유 원칙과 팀장 KPI 연계를 먼저 합의하고, 최소 1~2명의 AX 전담 추진 인력(PMO)을 배치하세요.',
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
      '[대기업 · 1,000명 이상 처방] 새 PoC 추가를 멈추고, 전사 AX 전담 조직(PMO) 권한으로 기존 과제를 3층 KPI(사용률·절감시간·수정률)로 구조조정하세요. 팀장·현업 챔피언 평가 가점이 필수입니다.',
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
  subtext: string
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
 * 규모별(중소 · 중견 · 대기업) 맞춤 세부 문항 7종 × 3티어 = 21문항
 */
export const TIER_QUESTIONS: Record<CompanyTierId, QuizQuestion[]> = {
  // 1) 중소기업 (10명 이내 · 100명 이하) — 원본 파일 정리 + 실행 속도 + 실무자 활용 중심
  sme: [
    {
      id: 'sme_q1_rawdata',
      axis: 'data',
      stepLabel: '원본 데이터 보관 · 수집',
      question: '[중소기업 진단] 견적서·거래내역·고객문의 같은 원본 파일은 지금 어디에 쌓이나요?',
      options: [
        {
          id: 'a',
          label: '"김 대리님, 그 파일 카톡으로 다시 보내주세요"',
          subtext: '개인 PC 바탕화면·카톡방·종이 문서에 최종_진짜최종.xlsx로 흩어져 있음',
          scores: { readiness: 2, stoneAge: 5 },
        },
        {
          id: 'b',
          label: '공용 드라이브·NAS엔 올리는데, 파일명·양식이 제각각임',
          subtext: '원본을 모아서 쓰려면 사람이 매번 열어 복붙해야 함',
          scores: { readiness: 6, stoneAge: 3 },
        },
        {
          id: 'c',
          label: '구글시트·노션·SaaS 툴에 모아 두고 일부 수동 정리 중',
          subtext: '조금만 정리하면 바로 자동화 파이프라인에 태울 수 있음',
          scores: { readiness: 10 },
        },
        {
          id: 'd',
          label: '핵심 원본 데이터가 클라우드·DB에 일관된 양식으로 자동 축적됨',
          subtext: '과거 원본 샘플 30건쯤은 오늘 바로 꺼낼 수 있음',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q2_dept',
      axis: 'dept',
      stepLabel: '팀 간 데이터 협조',
      question: '[중소기업 진단] 영업·운영·관리 등 다른 파트에 원본 자료를 요청하면 바로 넘어오나요?',
      options: [
        {
          id: 'a',
          label: '각자 자기 PC에 쥐고 안 내놓음 ("그건 제 업무 영역인데요")',
          subtext: '소규모인데도 담당자 개인화·알력 때문에 자료 공유가 막힘',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '요청하면 며칠 뒤에 본인이 편집한 요약본만 카톡으로 던져줌',
          subtext: '원본 데이터 대신 가공본만 주고받아 자동화 연결이 끊김',
          scores: { readiness: 5, siloLead: 3, stoneAge: 2 },
        },
        {
          id: 'c',
          label: '친한 동료끼리는 엑셀로 주고받지만 공식 공유 폴더는 없음',
          subtext: '담당자가 바뀌거나 퇴사하면 자료 맥락이 끊김',
          scores: { readiness: 8, soloShadow: 2 },
        },
        {
          id: 'd',
          label: '업무 개선 목적이면 전 파트 원본 자료를 바로 공유·협조함',
          subtext: '작은 조직의 강점인 빠른 데이터 공유 문화가 살아 있음',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q3_usage',
      axis: 'usage',
      stepLabel: '담당자별 AI 활용도',
      question: '[중소기업 진단] 지금 직원 개개인은 ChatGPT·Claude 같은 AI를 실무에 얼마나 쓰나요?',
      options: [
        {
          id: 'a',
          label: '대부분 거의 안 씀 ("바쁜데 그거 배울 시간 없어요")',
          subtext: '실무 적용 경험이 거의 없는 백지 상태',
          scores: { readiness: 2, stoneAge: 3 },
        },
        {
          id: 'b',
          label: '번역·오타 수정·이메일 다듬기 정도만 가끔 씀',
          subtext: '반복 업무 시간을 줄이는 단계까진 못 감',
          scores: { readiness: 6, talkOnly: 2 },
        },
        {
          id: 'c',
          label: '에이스 1~2명이 개인 카드로 결제해 기가 막히게 쓰지만 공유 0',
          subtext: '그 직원 퇴사하면 자동화 노하우도 같이 증발하는 상태',
          scores: { readiness: 9, soloShadow: 5 },
        },
        {
          id: 'd',
          label: '여러 실무자가 문서 초안·데이터 정리·자동화에 적극 쓰고 노하우를 공유함',
          subtext: '회사 전체에 실전 활용 감각이 퍼져 있음',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q4_will',
      axis: 'will',
      stepLabel: '전사 AX 의지 주체',
      question: '[중소기업 진단] 지금 회사에서 AX를 진짜로 밀고 있는 사람은 누구인가요?',
      options: [
        {
          id: 'a',
          label: '아무도 없음 — 당장 눈앞의 납품·매출 처리만 급급함',
          subtext: '업무 방식 개선에 쓸 여력이 전혀 없는 상태',
          scores: { readiness: 2, stoneAge: 3, talkOnly: 2 },
        },
        {
          id: 'b',
          label: '대표님만 AI 기사 링크를 단톡방에 올리고 구체적 지원은 없음',
          subtext: '"우리도 AI로 뭔가 해봐" 구호만 내려옴',
          scores: { readiness: 4, talkOnly: 5 },
        },
        {
          id: 'c',
          label: '실무자 몇 명만 답답해서 혼자 시도 중 (대표·경영진은 무관심)',
          subtext: '유료 계정 결제나 업무 프로세스 변경 권한이 없음',
          scores: { readiness: 7, soloShadow: 4 },
        },
        {
          id: 'd',
          label: '대표가 명확히 힘(예산·우선순위)을 실어 주고 실무자와 함께 뜀',
          subtext: '중소기업 AX가 성공하는 가장 강력한 조건 확보',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q5_lead',
      axis: 'lead',
      stepLabel: '팀장 · 리드급 태도',
      question: '[중소기업 진단] 팀장·실장급(중간 리더)들은 AI 업무 전환에 어떤 태도인가요?',
      options: [
        {
          id: 'a',
          label: '"하던 대로 하는 게 빨라요" — 리더급이 변화를 가장 먼저 막음',
          subtext: '기존 방식 고수 + 새 도구 테스트 시간 자체를 안 줌',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '관심은 있는 척하지만 실무자 겸업으로 알아서 하라며 방관함',
          subtext: '겉찬성·속방관 구조',
          scores: { readiness: 5, siloLead: 3, talkOnly: 3 },
        },
        {
          id: 'c',
          label: '필요성은 아는데 뭘부터 손대야 할지 몰라 망설이는 중',
          subtext: '1개 업무 사례만 눈으로 보면 바로 움직일 분위기',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: '리더급이 직접 "우리 파트 이 반복 작업부터 줄이자"며 앞장섬',
          subtext: '현장 테스트와 정착을 이끌 리더 확보',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q6_hire',
      axis: 'hire',
      stepLabel: '최근 6개월 AX 투자 · 채용',
      question: '[중소기업 진단] 최근 6개월간 AX를 위해 인력 채용이나 실질 예산 투자를 했나요?',
      options: [
        {
          id: 'a',
          label: '채용 0명 · AI 유료 도구 예산도 0원 (직원 개인 계정으로 버팀)',
          subtext: '말은 하지만 돈도 사람도 아직 태우지 않음',
          scores: { readiness: 2, talkOnly: 5 },
        },
        {
          id: 'b',
          label: '채용은 0명이지만 회사 법인카드로 AI 유료 계정은 지원해 줌',
          subtext: '최소한의 도구 지원은 시작했으나 전담 추진 인력은 없음',
          scores: { readiness: 7, talkOnly: 1 },
        },
        {
          id: 'c',
          label: 'AX 담당자/자동화 인력 1명 채용 완료 (또는 기존 핵심 인력 전담 발령)',
          subtext: '중소기업에서 가장 현실적이고 강력한 전담 추진 투자',
          scores: { readiness: 12 },
        },
        {
          id: 'd',
          label: 'AX 관련 인력 2명 이상 채용 + 외주/클라우드 파일럿 예산 공식 배정',
          subtext: '규모 대비 압도적인 AX 실행 의지와 투자 확보',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'sme_q7_gov',
      axis: 'gov',
      stepLabel: '과제 선별 · 실행 방식',
      question: '[중소기업 진단] AI 자동화 아이디어를 고를 때 어떤 기준으로 결정하나요?',
      options: [
        {
          id: 'a',
          label: '정형 엑셀 복붙·단순 입력까지 무조건 외주 AI로 만들려 함',
          subtext: '사실 엑셀 매크로·노코드로 10분의 1 비용에 끝날 일',
          scores: { readiness: 3, stoneAge: 4, talkOnly: 2 },
        },
        {
          id: 'b',
          label: '고객정보·견적단가 보안 기준 없이 일단 무료 챗GPT에 다 복붙함',
          subtext: '민감정보 유출·오답 발송 사고 위험 방치',
          scores: { readiness: 4, soloShadow: 4 },
        },
        {
          id: 'c',
          label: '반복 문서 초안·요약부터 소규모로 써 보되 사람이 최종 검토함',
          subtext: '실속 있는 접근이나 시간 절감 측정·중단 기준은 아직 없음',
          scores: { readiness: 10 },
        },
        {
          id: 'd',
          label: '시간이 가장 새는 1순위 업무를 정해 2주 시범 후 숫자로 유지·중단 결정',
          subtext: '중소기업 최강의 실전 AX 운영 방식',
          scores: { readiness: 14 },
        },
      ],
    },
  ],

  // 2) 중견기업 (300명 이하 · 500~1,000명) — ERP↔엑셀 단절 + 부서 데이터 협조 + 팀장급 저항 + 전담 채용
  mid: [
    {
      id: 'mid_q1_rawdata',
      axis: 'data',
      stepLabel: '원본 데이터 보관 · 수집',
      question: '[중견기업 진단] ERP·그룹웨어는 있는데, 실제 AX에 쓸 원본 데이터 수집 상태는 어떤가요?',
      options: [
        {
          id: 'a',
          label: '핵심 업무 파일은 여전히 부서별 공유폴더·개인 PC 엑셀에 산재',
          subtext: '시스템 밖에서 최종_진짜최종_수정3.xlsx로 돌아가는 그림자 업무가 대부분',
          scores: { readiness: 2, stoneAge: 5 },
        },
        {
          id: 'b',
          label: 'ERP에 쌓여는 있는데 담당자가 매번 엑셀로 내려받아 수동 가공함',
          subtext: '자동 추출·API 연동 없이 사람 손으로 복사·붙여넣기 반복',
          scores: { readiness: 6, stoneAge: 3 },
        },
        {
          id: 'c',
          label: '주요 원본 데이터는 사내 DB에 있고, IT팀 요청 시 며칠 내 추출 가능',
          subtext: '표준화만 조금 보완하면 파일럿 투입 가능',
          scores: { readiness: 10 },
        },
        {
          id: 'd',
          label: '원본 데이터(문서·실적·로그)가 표준화되어 DB/클라우드로 자동 수집됨',
          subtext: 'AI 파이프라인에 즉시 연결할 수 있는 데이터 준비도 확보',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q2_dept',
      axis: 'dept',
      stepLabel: '부서별 데이터 협조',
      question: '[중견기업 진단] AX 과제를 위해 타 부서에 원본 데이터를 요청하면 어떻게 되나요?',
      options: [
        {
          id: 'a',
          label: '"우리 부서 원본은 공유 불가입니다" — 임원 결재 없인 열람 불가',
          subtext: '부서 사일로가 철벽이라 데이터 수집 단계에서 과제 80%가 좌초',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '요청하면 2주 뒤에 입맛대로 편집한 요약 PPT/PDF만 던져줌',
          subtext: 'AI에 학습·연동할 진짜 원본은 숨기고 눈치 싸움만 길어짐',
          scores: { readiness: 5, siloLead: 4, stoneAge: 2 },
        },
        {
          id: 'c',
          label: '친한 담당자한테 개인적으로 부탁하면 엑셀로 건네주는 수준',
          subtext: '공식 데이터 협조 체계 없이 인맥에 의존 중',
          scores: { readiness: 8, soloShadow: 2 },
        },
        {
          id: 'd',
          label: '전사 개선 과제라면 유관 부서가 원본 데이터 열람·협조에 바로 응함',
          subtext: '부서 간 데이터 공유 합의와 협의 채널이 열려 있음',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q3_usage',
      axis: 'usage',
      stepLabel: '담당자별 AI 활용도',
      question: '[중견기업 진단] 각 부서 실무 담당자들은 현재 AI 도구를 얼마나 활용하고 있나요?',
      options: [
        {
          id: 'a',
          label: '사내 보안 전면 금지! (근데 직원들은 개인 폰으로 몰래 회사 문서 돌림)',
          subtext: '금지 목록만 있고 허용 도구가 없어 그림자 AI 유출 위험 극대화',
          scores: { readiness: 2, soloShadow: 5 },
        },
        {
          id: 'b',
          label: '번역·메일 다듬기 정도만 일부 사용, 실무 자동화 경험은 전무',
          subtext: '부서별 업무 프로세스와 AI가 완전히 분리된 상태',
          scores: { readiness: 6, talkOnly: 2 },
        },
        {
          id: 'c',
          label: '부서마다 에이스 1~2명이 개인 카드로 결제해 잘 쓰지만 사내 공유 0',
          subtext: '개인기로만 끝나고 조직 자산으로 축적되지 못함',
          scores: { readiness: 9, soloShadow: 4 },
        },
        {
          id: 'd',
          label: '공식 보안 가이드 아래 실무자들이 문서검토·초안·분석에 쓰고 사례를 공유함',
          subtext: '부서별 파일럿 챔피언 후보가 이미 포진해 있음',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q4_will',
      axis: 'will',
      stepLabel: '전사 AX 의지 주체',
      question: '[중견기업 진단] 우리 회사에서 전사 AX 추진 의지를 실제로 쥐고 있는 곳은?',
      options: [
        {
          id: 'a',
          label: '아무도 없음 — 경영회의 때 가끔 유행어처럼 언급되고 끝남',
          subtext: '실제 사업계획·예산에 반영된 적이 없음',
          scores: { readiness: 2, talkOnly: 4, stoneAge: 2 },
        },
        {
          id: 'b',
          label: '대표/경영진만 단톡방에서 AI 뉴스 공유 (예산·권한·전담 조직은 미정)',
          subtext: '"남들 다 하니까 우리도 해봐" 구호만 앞선 상태',
          scores: { readiness: 4, talkOnly: 5 },
        },
        {
          id: 'c',
          label: '기획·현업 실무자 몇 명만 답답해서 시도 중 (임원진은 관망)',
          subtext: '타 부서 협조를 끌어낼 공식 스폰서가 부재',
          scores: { readiness: 7, soloShadow: 3 },
        },
        {
          id: 'd',
          label: '경영진의 명확한 예산·권한 후원 + 현업 추진 의지가 함께 맞물림',
          subtext: '탑다운 후원과 바텀업 니즈가 동시에 존재하는 이상적 구조',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q5_lead',
      axis: 'lead',
      stepLabel: '팀장급 관심 · 태도',
      question: '[중견기업 진단] 핵심 허리인 팀장급(부서장)들은 AX 추진에 얼마나 협조적인가요?',
      options: [
        {
          id: 'a',
          label: '"우리 팀 지금도 바빠요" — 팀장급이 제일 강하게 방어·저항함',
          subtext: '업무 공개나 평가 변화에 대한 경계로 파일럿 자체를 막아섬',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '임원 앞에선 "적극 추진!" 해놓고, 팀 리소스·데이터는 1도 안 내어줌',
          subtext: '겉찬성·속방관 (담당자 겸업으로 떠넘기기)',
          scores: { readiness: 4, siloLead: 4, talkOnly: 3 },
        },
        {
          id: 'c',
          label: '관심은 있지만 실패 책임이 무서워 타 부서 성공 사례만 지켜보는 중',
          subtext: '1호 성공 레퍼런스만 나오면 따라올 대기 수요 존재',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: '팀장급이 먼저 "우리 부서 이 병목부터 파일럿 해달라"며 적극 요청함',
          subtext: '중간관리자가 변화관리의 가장 강력한 우군임',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q6_hire',
      axis: 'hire',
      stepLabel: '최근 6개월 AX 채용',
      question: '[중견기업 진단] 최근 6개월간 AX 추진을 위해 전담 인력을 몇 명 채용했나요?',
      options: [
        {
          id: 'a',
          label: '0명 (채용 계획도 없음 — 기존 기획·IT 직원 겸업으로 땜빵 중)',
          subtext: '중견 규모에서 겸업 땜빵은 99% 용두사미로 끝남',
          scores: { readiness: 2, talkOnly: 5 },
        },
        {
          id: 'b',
          label: '0명 (채용 공고·논의는 했는데 개발자 vs PM 중 뭘 뽑을지 못 정함)',
          subtext: '필요성은 인정했으나 직무 정의와 채용 실행이 지연 중',
          scores: { readiness: 6, talkOnly: 2 },
        },
        {
          id: 'c',
          label: '1~2명 채용 완료 (AX PM/기획자 또는 AI 엔지니어 전담 배치)',
          subtext: '실제 인건비를 태워 사내 AX 1호 추진 주체를 세움',
          scores: { readiness: 12 },
        },
        {
          id: 'd',
          label: '3명 이상 채용 또는 전담 AX TF·팀 공식 신설',
          subtext: '과제 정의·개발·현업 조율까지 굴릴 전담 체제 구축',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'mid_q7_gov',
      axis: 'gov',
      stepLabel: '외주 · 보안 · 중단 기준',
      question: '[중견기업 진단] AI 과제 도입 시 외주 발주·보안·성과 검증은 어떻게 관리하나요?',
      options: [
        {
          id: 'a',
          label: '내부 검증 없이 벤더/외주사 영업 제안서 보고 수천만 원짜리 구축 계약부터 함',
          subtext: '출시 후 아무도 안 쓰는 좀비 시스템이 될 확률이 가장 높음',
          scores: { readiness: 2, talkOnly: 3, stoneAge: 2 },
        },
        {
          id: 'b',
          label: '개인정보 금지선이나 최종 승인(HITL) 기준 없이 일단 만들어 보려 함',
          subtext: '보안 사고나 오답 책임 공방 위험이 큼',
          scores: { readiness: 5, soloShadow: 3, siloLead: 2 },
        },
        {
          id: 'c',
          label: '내부 보조 용도로 시범 운영해 보려 하지만, 중단(Kill) 기준은 아직 없음',
          subtext: 'ROI 회수 기준이 모호해 좀비 과제가 쌓일 수 있음',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: '기존 툴로 될 일(NON-AI)을 먼저 거르고, 2주 파일럿 + 3층 KPI·중단 기준으로 판정',
          subtext: '외주에 휘둘리지 않는 진짜 AX PMO 운영 역량 확보',
          scores: { readiness: 14 },
        },
      ],
    },
  ],

  // 3) 대기업 · 그룹사 (1,000명 이상) — 전사 데이터 거버넌스 + 실사용률 + KPI 연계 + 좀비 PoC 구조조정(Kill)
  enterprise: [
    {
      id: 'ent_q1_rawdata',
      axis: 'data',
      stepLabel: '전사 원본 데이터 표준화',
      question: '[대기업 진단] 전사 DW·데이터 레이크는 있는데, 현업 AX 과제에 원본 데이터를 바로 붙일 수 있나요?',
      options: [
        {
          id: 'a',
          label: 'DW는 있어도 현업 실무 원본(성적서·계약서·보고서)은 팀별 로컬·엑셀에 흩어져 있음',
          subtext: '거대한 인프라와 별개로 정작 자동화할 비정형 원본이 정리 안 됨',
          scores: { readiness: 3, stoneAge: 5 },
        },
        {
          id: 'b',
          label: '계열사·본부마다 코드·양식이 제각각이라 통합 전처리에만 몇 달 걸림',
          subtext: '데이터 표준화 없이 모델부터 붙이면 정확도가 무너짐',
          scores: { readiness: 6, stoneAge: 3, siloLead: 2 },
        },
        {
          id: 'c',
          label: '주요 시스템 원본은 정비돼 있으나, AI 연동용 API·샌드박스 환경이 일부 부족',
          subtext: '부서 단위 파일럿부터 단계적으로 붙일 수 있는 상태',
          scores: { readiness: 10 },
        },
        {
          id: 'd',
          label: '전사 데이터 카탈로그·비식별화 파이프라인이 정비돼 원본 연동이 즉시 가능',
          subtext: '대규모 AX 확산을 뒷받침할 데이터 기반 완비',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q2_dept',
      axis: 'dept',
      stepLabel: '본부 간 데이터 개방 · 심의',
      question: '[대기업 진단] 타 본부·계열사 원본 데이터 협조와 보안 심의는 얼마나 걸리나요?',
      options: [
        {
          id: 'a',
          label: '부서 데이터 소유권 다툼 + 보안 심의 3~6개월로 착수 전에 김이 다 빠짐',
          subtext: '기술보다 조직 사일로와 승인 리드타임이 최대 병목',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '데이터 요청하면 리스크 회피용으로 껍데기 요약본만 넘겨줌',
          subtext: '본업 책임질까 봐 원본 개방을 극도로 꺼림',
          scores: { readiness: 5, siloLead: 4 },
        },
        {
          id: 'c',
          label: '사내 폐쇄형 환경 내에서는 협조되지만 부서별 협의 비용이 큼',
          subtext: '전사 공통 기준보다 담당자 조율 역량에 의존 중',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: '저위험 파일럿용 데이터 개방·보안 패스트트랙(2주 내 승인)이 작동 중',
          subtext: '안전성과 속도를 동시에 잡는 거버넌스 체계 확보',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q3_usage',
      axis: 'usage',
      stepLabel: '사내 AI 도구 실사용률',
      question: '[대기업 진단] 사내에 이미 도입한 AI 플랫폼·코파일럿의 현업 실제 사용률은 어떤가요?',
      options: [
        {
          id: 'a',
          label: '망분리·보안으로 사내 툴은 답답하고, 직원들은 개인 폰으로 몰래 챗GPT 돌림',
          subtext: '공식 툴은 외면받고 그림자 AI(Shadow AI)만 커지는 상태',
          scores: { readiness: 2, soloShadow: 5 },
        },
        {
          id: 'b',
          label: '수억 들여 사내 챗봇·포털 띄웠는데, 발표 끝난 뒤 실사용률은 바닥임',
          subtext: '전형적인 "보여주기식 PoC" 후 방치 단계',
          scores: { readiness: 4, talkOnly: 4, siloLead: 2 },
        },
        {
          id: 'c',
          label: '정기 사용자는 늘었지만 제대로 교육받지 못해 단순 요약·번역 수준에 머묾',
          subtext: 'BCG 2026 격차(사용 74% vs 교육 36%) 그대로 겪는 중',
          scores: { readiness: 8, soloShadow: 2 },
        },
        {
          id: 'd',
          label: '현업 실무자들이 사내 플랫폼에서 직접 업무용 에이전트·자동화를 만들어 씀',
          subtext: 'GS칼텍스형 현업 주도 확산 단계 진입',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q4_will',
      axis: 'will',
      stepLabel: 'CAIO · 전사 PMO 권한',
      question: '[대기업 진단] 전사 AX를 이끄는 조직(CAIO·AX TF·PMO)의 실제 권한은 어느 정도인가요?',
      options: [
        {
          id: 'a',
          label: '홍보·신년사용 구호뿐, 실제 예산이나 우선순위 조정 권한이 없음',
          subtext: '각 본부가 제각각 외주 AI를 중복 발주하는 중',
          scores: { readiness: 2, talkOnly: 5 },
        },
        {
          id: 'b',
          label: 'IT 부서 산하 프로젝트 팀이라 현업 업무 프로세스를 건드릴 권한이 없음',
          subtext: '도구만 만들고 현업 정착은 남의 일이 되는 구조',
          scores: { readiness: 5, siloLead: 3, talkOnly: 2 },
        },
        {
          id: 'c',
          label: '전사 TF는 꾸렸지만 과제 거절(No-Go)·중단(Kill) 권한은 약함',
          subtext: '임원 요청을 거절 못해 미니 과제만 끝없이 늘어남',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: '경영진 직속으로 과제 선별(Go/No-Go) · 예산 · 유지/중단(Kill) 권한까지 보유',
          subtext: '전사 포트폴리오로 AX를 굴릴 컨트롤타워 완비',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q5_lead',
      axis: 'lead',
      stepLabel: '팀장급 참여 · KPI 연계',
      question: '[대기업 진단] 팀장·부서장급이 AX 확산에 움직이게 할 평가·KPI 구조가 있나요?',
      options: [
        {
          id: 'a',
          label: '전혀 없음 — 팀장급은 "괜히 했다가 오류 나면 내 책임"이라며 가장 먼저 방어함',
          subtext: '평가 기준은 옛날 그대로인데 AI만 쓰라고 지시하는 모순',
          scores: { readiness: 2, siloLead: 5 },
        },
        {
          id: 'b',
          label: '보고용으로 "AI 활용 사례 제출하라"고만 해서 껍데기 PPT만 양산됨',
          subtext: '형식적 실적 채우기만 늘고 실제 업무 시간은 그대로',
          scores: { readiness: 4, talkOnly: 4, siloLead: 3 },
        },
        {
          id: 'c',
          label: '일부 선도 본부 팀장들은 적극적이나 전사 인사·KPI 반영은 아직 논의 중',
          subtext: '성공 사례를 제도화할 과도기 단계',
          scores: { readiness: 9 },
        },
        {
          id: 'd',
          label: 'AX 활용·절감 성과가 조직/개인 KPI 및 성과평가 가점에 공식 반영됨',
          subtext: '지시와 평가 기준을 함께 바꾼 확산 정석 구조',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q6_hire',
      axis: 'hire',
      stepLabel: '최근 6개월 AX 전문 인력',
      question: '[대기업 진단] 최근 6개월간 AX 전담 인력(AX PM/PMO·엔지니어·FDE 등)을 얼마나 확충했나요?',
      options: [
        {
          id: 'a',
          label: '0명 (기존 IT·전략 인력 겸업으로만 돌리고 신규 전문 인력 채용 없음)',
          subtext: '1,000명 이상 규모에서 6개월 채용 0명은 사실상 의지 부재 신호',
          scores: { readiness: 2, talkOnly: 5 },
        },
        {
          id: 'b',
          label: '1~2명 소수 채용 (또는 외주 컨설팅 용역으로만 임시 대응)',
          subtext: '외주 철수 후 내부에 남는 운영 역량이 취약함',
          scores: { readiness: 6, talkOnly: 2 },
        },
        {
          id: 'c',
          label: '3~5명 전담 채용 완료 (AX PM + 엔지니어 + 현업 조율 조합 꾸림)',
          subtext: '실제 사내 미니 제품들을 동시 검증할 최소 정예 확보',
          scores: { readiness: 11 },
        },
        {
          id: 'd',
          label: '6명 이상 채용 또는 전사 AX 전담 조직·현장 정착(FDE) 체계 신설',
          subtext: '과제 정의→프로토타입→현장 정착까지 끝내는 조직 투자 완료',
          scores: { readiness: 14 },
        },
      ],
    },
    {
      id: 'ent_q7_gov',
      axis: 'gov',
      stepLabel: '포트폴리오 · 중단(Kill) 운영',
      question: '[대기업 진단] 여러 부서에서 만든 AI 미니 도구·PoC의 유지/확장/중단(Kill)을 숫자로 판정하나요?',
      options: [
        {
          id: 'a',
          label: '만들기만 하고 한 번도 접은 적 없음 — 안 쓰는 좀비 PoC가 계속 쌓임',
          subtext: '중단(Kill)을 실패로 여겨 서버비와 유지보수비만 누수',
          scores: { readiness: 2, talkOnly: 4, siloLead: 2 },
        },
        {
          id: 'b',
          label: '출시 후 사용량·절감시간을 재지 않고 만족도 설문 몇 줄로 보고 끝냄',
          subtext: '경영진이 "그래서 ROI가 얼마냐" 물으면 답할 숫자가 없음',
          scores: { readiness: 5, talkOnly: 3 },
        },
        {
          id: 'c',
          label: '주요 과제는 사용률·품질을 측정하기 시작했으나 공식 중단 기준은 정립 중',
          subtext: '포트폴리오 운영 체계로 넘어가는 직전 단계',
          scores: { readiness: 10 },
        },
        {
          id: 'd',
          label: '모든 과제가 사용·효과·품질 3층 KPI와 사전 Kill 기준에 따라 확산 또는 즉시 종료됨',
          subtext: '글로벌 톱티어 수준의 AX PMO 포트폴리오 운영',
          scores: { readiness: 14 },
        },
      ],
    },
  ],
}

export const QUICK_ARCHETYPES: Record<QuickArchetypeId, QuickArchetype> = {
  STONE_AGE: {
    id: 'STONE_AGE',
    emoji: '🦴',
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
