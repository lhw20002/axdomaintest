import { SelectedCompanyInfo } from './companies'

export type CompanySizeId =
  | 'under_10'
  | 'under_100'
  | 'under_300'
  | '500_to_1000'
  | 'over_1000'

export interface CompanySizeOption {
  id: CompanySizeId
  label: string
  shortLabel: string
  tagline: string
  realityHint: string
  tailoredAdvice: string
}

export const COMPANY_SIZE_OPTIONS: CompanySizeOption[] = [
  {
    id: 'under_10',
    label: '10명 이내',
    shortLabel: '10명 이내',
    tagline: '대표·실무자가 1인 다역으로 뛰는 초경량 조직',
    realityHint: '전담 인력 채용보다 대표·핵심 인력이 당장 야근 2시간을 줄이는 실전 자동화가 답인 구간',
    tailoredAdvice:
      '[10명 이내 맞춤 처방] 전담 개발자 채용이나 외주 구축은 시기상조입니다. 월 10만 원 이하 SaaS·AI 워크플로우로 가장 시간이 새는 반복 업무 1개만 먼저 자동화하세요.',
  },
  {
    id: 'under_100',
    label: '100명 이하',
    shortLabel: '100명 이하',
    tagline: '부서가 나뉘고 엑셀·카톡·드라이브가 뒤엉키기 시작하는 시기',
    realityHint: '전담 팀은 없어도, 대표 직속 AX 1호 담당자가 핵심 업무 1개를 뚫으면 전사가 따라오는 구간',
    tailoredAdvice:
      '[100명 이하 맞춤 처방] 전사 교육보다 "진단·견적·문서검토"처럼 시간이 가장 새는 업무 1개를 찍어 5일→5시간 레퍼런스를 만드는 것이 가장 빠릅니다.',
  },
  {
    id: 'under_300',
    label: '300명 이하',
    shortLabel: '300명 이하',
    tagline: 'ERP·그룹웨어는 깔렸는데 부서별 엑셀 복붙과 사일로가 생기는 구간',
    realityHint: '외주 영업에 휘둘리기 가장 쉬운 규모 — 내부 AX 담당자 1명과 부서 데이터 협조가 성패를 가름',
    tailoredAdvice:
      '[300명 이하 맞춤 처방] 겸업 땜빵을 멈추고 AX 전담 담당자 1명을 세우세요. 기존 ERP·Power Query로 될 일(NON-AI)부터 거른 뒤 비정형 업무 1개를 2주 파일럿으로 검증하세요.',
  },
  {
    id: '500_to_1000',
    label: '500명 ~ 1,000명',
    shortLabel: '500~1,000명',
    tagline: '부서 간 데이터 벽 · 팀장급 이해관계 · 보안 규정이 본격화되는 중견기업',
    realityHint: '기술보다 "부서 데이터 협조 + 팀장급 참여 + 전담 인력 확보"가 진짜 AX 의지의 척도인 구간',
    tailoredAdvice:
      '[500~1,000명 맞춤 처방] 경영진 구호만으로는 팀장급이 움직이지 않습니다. 데이터 공유 원칙과 팀장 KPI 연계를 먼저 합의하고, 최소 1~2명의 AX 전담 추진 인력(PMO)을 배치하세요.',
  },
  {
    id: 'over_1000',
    label: '1,000명 이상',
    shortLabel: '1,000명 이상',
    tagline: 'AI 도구와 개발 인력은 있는데 부서 사일로·실사용률·ROI 증명이 병목인 대기업·그룹사',
    realityHint: '도구 늘리기보다 "팀장급 확산 참여 + 부서 데이터 개방 + 좀비 PoC 중단(Kill)"이 승부처인 구간',
    tailoredAdvice:
      '[1,000명 이상 맞춤 처방] 새 PoC 추가를 멈추고, 전사 AX 전담 조직(PMO) 권한으로 기존 과제를 3층 KPI(사용률·절감시간·수정률)로 구조조정하세요. 팀장·현업 챔피언 평가 가점이 필수입니다.',
  },
]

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
  companySize: CompanySizeOption
  archetype: QuickArchetype
  score: number // 10 ~ 97 (%)
  grade: 'F' | 'D' | 'C' | 'B' | 'A' | 'S'
  radar: {
    dataAndCollab: number    // 원본 데이터 보관/수집 + 부서 협조
    peopleAndUsage: number   // 담당자 AI 활용 + 보안/과제 기준
    leadershipAndLeads: number // 전사 의지 주체 + 팀장급 관심
    hiringCommitment: number // 최근 6개월 AX 채용 투자
  }
  shareText: string
}

export function buildQuizShareText(res: QuickQuizResult, hideCompanyName: boolean): string {
  const showName = res.company && !hideCompanyName
  const headerLine = showName
    ? `🩺 [${res.company!.name} AX 가능성 진단 결과]`
    : `🩺 [우리 회사 AX 가능성 진단 결과]`
  const companyMeta = showName
    ? `• 기업 정보: ${res.company!.name} (${res.company!.location} · ${res.company!.mainBusiness})`
    : `• 회사 규모: ${res.companySize.label}${res.company ? ` · ${res.company.industry}` : ''}`

  return [
    headerLine,
    companyMeta,
    `• AX 가능성: ${res.score}% (${res.grade}등급)`,
    `• 진단 유형: ${res.archetype.emoji} ${res.archetype.title}`,
    `💬 "${res.archetype.roastOneLiner}"`,
    ``,
    `👉 우리 회사도 1분 만에 진단해 보기: ${typeof window !== 'undefined' ? window.location.origin : 'https://ax-gate.pages.dev'}`,
  ].join('\n')
}

/**
 * Step 1: 회사 규모 선택 후 이어지는 7개 핵심 진단 문항 (총 8단계 · 1분 컷)
 */
export const QUICK_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1_rawdata',
    stepLabel: '원본 데이터 보관 · 수집',
    question: '지금 우리 회사의 핵심 원본 데이터(문서·실적·고객·공정 등)는 어떻게 보관·수집되나요?',
    options: [
      {
        id: 'a',
        label: '"김 대리님, 그 파일 카톡으로 다시 보내주세요"',
        subtext: '종이 문서·개인 PC·단톡방에 최종_진짜최종_v3.xlsx 형태로 흩어져 있음',
        scores: { readiness: 2, stoneAge: 5 },
      },
      {
        id: 'b',
        label: '공유폴더·드라이브엔 올리는데, 양식도 제각각이고 수동 취합함',
        subtext: '원본은 어딘가 있지만 담당자가 매번 복붙해서 다시 정리해야 함',
        scores: { readiness: 6, stoneAge: 3 },
      },
      {
        id: 'c',
        label: 'ERP·그룹웨어에 쌓여는 있는데, 추출·연동이 안 돼 엑셀로 내려받아 씀',
        subtext: '시스템은 있지만 자동 수집 파이프라인이나 표준화가 덜 됨',
        scores: { readiness: 9, siloLead: 1 },
      },
      {
        id: 'd',
        label: '원본 데이터가 DB·클라우드·정형 저장소에 자동 수집·관리되고 있음',
        subtext: '과거 원본 샘플이나 데이터 추출을 오늘 바로 할 수 있음',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q2_dept_coop',
    stepLabel: '부서별 데이터 협조',
    question: 'AX 과제를 위해 다른 부서에 원본 데이터를 요청하면 어떤 반응이 나오나요?',
    options: [
      {
        id: 'a',
        label: '"우리 부서 데이터는 외부(타 팀) 공유 불가입니다" — 철벽 사일로',
        subtext: '임원 결재나 공문 없이는 엑셀 한 장도 안 넘어옴',
        scores: { readiness: 2, siloLead: 5 },
      },
      {
        id: 'b',
        label: '달라고 하면 2주 뒤에 입맛대로 가공한 요약본(PPT/PDF)만 던져줌',
        subtext: '정작 AI에 먹일 원본 데이터는 안 주고 눈치 싸움만 길어짐',
        scores: { readiness: 5, siloLead: 4, stoneAge: 2 },
      },
      {
        id: 'c',
        label: '친한 담당자한테 커피 사주고 개인적으로 부탁하면 엑셀로 건네줌',
        subtext: '공식 프로세스 없이 인맥으로 데이터 협조를 해결 중',
        scores: { readiness: 8, soloShadow: 2, stoneAge: 1 },
      },
      {
        id: 'd',
        label: '전사/개선 목적이면 유관 부서가 원본 데이터 열람·협조를 바로 해줌',
        subtext: '부서 간 데이터 공유 권한과 협의 채널이 열려 있음',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q3_staff_ai',
    stepLabel: '담당자별 AI 활용도',
    question: '솔직히 지금 각 부서 실무 담당자들은 AI(챗GPT·클로드 등)를 얼마나 잘 쓰고 있나요?',
    options: [
      {
        id: 'a',
        label: '대부분 거의 안 씀 (또는 사내 보안 금지라 개인 폰으로 몰래 돌림)',
        subtext: '회사 차원의 허용 도구도, 실무 활용 경험도 거의 없는 상태',
        scores: { readiness: 2, stoneAge: 3, soloShadow: 3 },
      },
      {
        id: 'b',
        label: '번역·오타 수정·이메일 다듬기 정도만 가끔 씀',
        subtext: '업무 흐름 자체를 바꾸는 수준까지는 못 간 상태',
        scores: { readiness: 6, talkOnly: 2 },
      },
      {
        id: 'c',
        label: '부서마다 에이스 1~2명이 개인 카드로 결제해 기가 막히게 쓰지만 공유 0',
        subtext: '그 직원 퇴사하면 노하우도 같이 증발하는 "각자도생" 상태',
        scores: { readiness: 9, soloShadow: 5 },
      },
      {
        id: 'd',
        label: '실무자들이 문서검토·분석·자동화에 적극 쓰고, 팀 내 프롬프트·사례를 공유함',
        subtext: '현업 곳곳에 파일럿 챔피언 역할을 할 실무자가 이미 존재함',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q4_exec_will',
    stepLabel: '전사 AX 의지 주체',
    question: '지금 우리 회사에서 "전사 AX를 진짜로 밀고 있는 사람"은 누구인가요?',
    options: [
      {
        id: 'a',
        label: '아무도 없음 — 회의 때 가끔 "AI 해야죠" 말만 나오고 끝남',
        subtext: '전사 우선순위에서 완전히 밀려 있음',
        scores: { readiness: 2, talkOnly: 4, stoneAge: 2 },
      },
      {
        id: 'b',
        label: '대표님/임원만 단톡방에 AI 뉴스 링크 폭격 중 (예산·권한 얘긴 조용함)',
        subtext: '"요즘 다 AI 쓴다던데 이번 달에 뭐 하나 해봐" 구호만 존재',
        scores: { readiness: 4, talkOnly: 5 },
      },
      {
        id: 'c',
        label: '실무자 몇 명만 답답해서 혼자 자동화 시도 중 (경영진은 무관심)',
        subtext: '바텀업 열정은 있는데 예산·부서 협조 권한이 전혀 없음',
        scores: { readiness: 7, soloShadow: 4 },
      },
      {
        id: 'd',
        label: '경영진의 명확한 후원(예산·권한) + 현업 실행 의지가 함께 맞물려 있음',
        subtext: '스폰서와 실행 주체가 같은 방향을 보고 있음',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q5_team_leads',
    stepLabel: '팀장급 관심 · 태도',
    question: '가장 중요한 허리! 우리 회사 팀장급(중간관리자)들은 AX에 관심이 있나요?',
    options: [
      {
        id: 'a',
        label: '"지금도 바쁜데 무슨 AI야" — 팀장급이 제일 강하게 방어·저항함',
        subtext: '본인 팀 일 늘어나거나 평가 기준 바뀔까 봐 제일 먼저 막아섬',
        scores: { readiness: 2, siloLead: 5 },
      },
      {
        id: 'b',
        label: '임원 앞에선 "적극 추진하겠습니다!" 해놓고, 팀 리소스는 1도 안 내어줌',
        subtext: '겉찬성·속방관 (실무자한테 겸업으로 알아서 하라고 떠넘김)',
        scores: { readiness: 4, siloLead: 4, talkOnly: 3 },
      },
      {
        id: 'c',
        label: '관심은 있는데 뭘 어떻게 시켜야 할지 몰라 눈치 보며 관망 중',
        subtext: '누군가 첫 성공 사례를 보여 주면 그때 움직일 분위기',
        scores: { readiness: 9 },
      },
      {
        id: 'd',
        label: '팀장급이 먼저 "우리 팀 이 반복 업무부터 줄여달라"며 파일럿에 적극 협조함',
        subtext: '중간관리자가 변화관리의 걸림돌이 아니라 추진 동력임',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q6_hiring_6m',
    stepLabel: '최근 6개월 AX 채용',
    question: '말이 아니라 돈과 사람을 태웠나요? 최근 6개월간 AX 관련 인력을 몇 명 채용했나요?',
    options: [
      {
        id: 'a',
        label: '0명 (채용 계획도 없음 — 기존 기획·IT·현업 직원 겸업으로 땜빵 중)',
        subtext: '본업 100% 하는 직원에게 AX까지 얹어 놓은 상태',
        scores: { readiness: 2, talkOnly: 5 },
      },
      {
        id: 'b',
        label: '0명 (필요는 느껴서 공고·논의 중이지만, 어떤 사람을 뽑을지 못 정함)',
        subtext: '개발자를 뽑아야 할지, AX PM/PMO를 뽑아야 할지 갈팡질팡 중',
        scores: { readiness: 6, talkOnly: 2 },
      },
      {
        id: 'c',
        label: '1~2명 채용 완료 (AX 담당자·PM 또는 AI 엔지니어 전담 배치)',
        subtext: '작더라도 전담 책임 인력에 실제 인건비를 투자함',
        scores: { readiness: 11 },
      },
      {
        id: 'd',
        label: '3명 이상 채용 또는 전담 AX TF·조직 공식 신설',
        subtext: 'PM·엔지니어·현업 조율 등 추진 조직을 실제로 꾸림',
        scores: { readiness: 14 },
      },
    ],
  },
  {
    id: 'q7_gov_kpi',
    stepLabel: '과제 선별 · 보안 기준',
    question: '마지막! AI 과제를 고르고 실행할 때 보안·성과 기준은 어떻게 관리하나요?',
    options: [
      {
        id: 'a',
        label: '기준 없음 — 목소리 큰 부서 요청이나 남들 하는 챗봇부터 외주 견적 받음',
        subtext: '기존 엑셀/ERP로 되는 일인지, ROI가 남는지 따져 본 적 없음',
        scores: { readiness: 2, talkOnly: 3, stoneAge: 2 },
      },
      {
        id: 'b',
        label: '보안 금지 목록만 잔뜩 있고, 실제로 무엇을 써도 되는지·최종 승인선은 모호함',
        subtext: '사고 날까 봐 막기만 하거나, 반대로 무승인 자동 발송을 기대함',
        scores: { readiness: 5, soloShadow: 3, siloLead: 2 },
      },
      {
        id: 'c',
        label: '내부 초안 보조 용도로 시작해 보려 하지만, 중단(Kill) 기준은 아직 없음',
        subtext: '시작은 했는데 안 쓰이면 언제 접을지 숫자로 정해 두지 않음',
        scores: { readiness: 9 },
      },
      {
        id: 'd',
        label: '현재 투입시간(기준선) · 금지 데이터선 · 사람 최종 승인(HITL) · 중단 기준이 명확함',
        subtext: '2주 파일럿 후 숫자로 확산/중단을 결정할 준비 완료',
        scores: { readiness: 14 },
      },
    ],
  },
]

export const QUICK_ARCHETYPES: Record<QuickArchetypeId, QuickArchetype> = {
  STONE_AGE: {
    id: 'STONE_AGE',
    emoji: '🦴',
    badge: 'AX 불가 경고 · 데이터 정비 먼저',
    title: '엑셀 석기시대형',
    subtitle: 'AI보다 "최종_진짜최종_v3.xlsx" 수집 구조 청소가 먼저인 회사',
    roastOneLiner: '지금 AI에 5천만 원 쓰면, 직원들이 AI 결과를 다시 엑셀에 복붙해서 카톡으로 보냅니다.',
    companyScenes: [
      '원본 데이터가 DB가 아니라 김 대리님 바탕화면과 단톡방에 파편화되어 있습니다.',
      '타 부서에 데이터 요청하면 원본 대신 수동으로 복붙한 파일이 인맥을 통해 겨우 넘어옵니다.',
      '정리 안 된 쓰레기를 넣으면 AI는 그냥 빛의 속도로 쓰레기를 뽑아낼 뿐입니다.',
    ],
    prophecy:
      '지금 AI 도입 시 3개월 뒤 엔딩: "AI가 우리 회사 양식을 못 읽어요" → 결국 사람이 다시 수작업으로 입력.',
    pmoPrescription: {
      doList: [
        'AI 예산 쓰기 전에 가장 반복되는 원본 문서 1종(성적서·견적서·계약서 등)의 저장 폴더와 파일명 규칙부터 통일하세요.',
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
    badge: 'AX 위험 · 구호 과잉 / 투자 0',
    title: '말만 AX · 채용 0명형',
    subtitle: '단톡방엔 AI 기사가 넘치는데, 6개월간 AX 인력은 0명 뽑고 겸업 땜빵 중인 회사',
    roastOneLiner: '"요즘 다 AI 쓴다던데 이번 달에 뭐 하나 해봐" — 예산·채용·권한 없이 의지만 100점인 조직입니다.',
    companyScenes: [
      '경영진 단톡방엔 매일 AI 성공 사례 링크가 올라오지만, 최근 6개월간 AX 관련 채용은 0명입니다.',
      '이미 본업으로 120% 바쁜 기획·IT 실무자에게 "겸업으로 AI 좀 알아봐"가 떨어집니다.',
      '누구도 끝까지 책임질 시간이 없으니, 3개월 뒤 "역시 AI는 우리 회사랑 안 맞네"로 조용히 덮입니다.',
    ],
    prophecy:
      '지금 상태로 추진 시 2개월 뒤 엔딩: 실무자 번아웃·퇴사 + 말뿐인 AI 슬로건만 사내에 남습니다.',
    pmoPrescription: {
      doList: [
        '개발자부터 뽑겠다고 헤매지 말고, 현업 업무를 뜯어 과제 선별·외주 검수·ROI 측정을 맡을 AX PM/PMO 1명부터 배치하세요.',
        '"AI로 뭘 할까?" 대신 "제일 시간 새는 업무 1건(연간 몇 시간·몇 천만 원)"을 1장 품의서로 올려 예산과 전담 시간을 먼저 받아내세요.',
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
    subtitle: '부서 데이터는 철벽 봉쇄, 팀장급은 "우리 팀 바빠요" 하며 가장 먼저 막아서는 회사',
    roastOneLiner: '기술 문제가 아닙니다. 부서 간 데이터 벽과 중간관리자 방어선에서 모든 AX가 좌초합니다.',
    companyScenes: [
      '경영진 앞에선 팀장들이 "적극 협조하겠습니다!" 해놓고, 돌아서면 본인 팀 데이터와 실무자 시간은 1도 안 내어줍니다.',
      '타 부서에 원본 데이터를 요청하면 2주 뒤에 입맛대로 편집한 요약 PPT만 넘어옵니다.',
      '결국 가장 협조적인 소수 부서만 찔끔 하다가, 전사 확산 문턱에서 좀비 PoC로 끝납니다.',
    ],
    prophecy:
      '지금 상태로 추진 시 예상 엔딩: 외주로 멋지게 만든 도구가 "우리 부서 데이터 포맷이랑 안 맞아요" 한마디에 1주일 만에 방치됩니다.',
    pmoPrescription: {
      doList: [
        '전사 설득을 포기하고, 가장 호의적인 팀장 1명 + 실무 챔피언 1명이 있는 단일 부서에서 2주 만에 압도적 시간 단축 사례를 만드세요.',
        '팀장급이 움직이게 하려면 지시가 아니라 평가(KPI 가점)와 "우리 팀 야근이 줄어든다"는 체감 인센티브를 연결하세요.',
        '부서 데이터 협조 권한은 실무자 인맥에 맡기지 말고, 착수 전 경영진 승인 하에 원본 열람 권한을 명문화하세요.',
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
    subtitle: '에이스 실무자들은 개인 카드로 몰래 쓰는데, 회사 시스템·보안선은 0인 회사',
    roastOneLiner: '일 잘하는 직원들은 이미 개인 폰으로 AI를 돌리고 있고, 그 직원이 퇴사하면 노하우도 같이 사라집니다.',
    companyScenes: [
      '사내 보안 규정상 막혀 있거나 가이드가 없어서, 실무자들이 야근 줄이려고 개인 계정·개인 카드로 몰래 업무를 처리합니다.',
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
    subtitle: '원본 데이터·의지·인력 조건이 꽤 모였는데, 교통정리할 컨트롤타워만 비어 있는 회사',
    roastOneLiner: '재료는 주방에 다 들어왔습니다. 지금 필요한 건 "뭘 만들고 뭘 거절할지" 가르는 AX PMO 1명입니다.',
    companyScenes: [
      '원본 데이터 접근성도 나쁘지 않고 팀장급·실무자 관심도 올라와 있는데, 부서마다 요청이 제각각이라 우선순위가 안 잡힙니다.',
      '전담 인력 채용을 시작했거나 논의 중이지만, 성과 측정(3층 KPI)과 2주 파일럿 중단(Kill) 프레임이 아직 약합니다.',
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
    subtitle: '원본 데이터 · 부서 협조 · 팀장 관심 · 인력 투자까지 다 갖춘 희귀종',
    roastOneLiner: '솔직히 이 정도 조건 갖춘 회사가 한국에 많지 않습니다. 회의 멈추고 내일 바로 2주 파일럿 들어가세요.',
    companyScenes: [
      '원본 데이터가 정리돼 있고, 유관 부서 데이터 협조와 팀장급 참여까지 열려 있습니다.',
      '말로만 외치는 게 아니라 실제로 전담 인력을 채용했거나(또는 초경량 기동 체계로) 실행력을 확보했습니다.',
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

export function evaluateQuickQuiz(
  companySizeId: CompanySizeId,
  answers: Record<string, string>,
  company: SelectedCompanyInfo | null = null
): QuickQuizResult {
  const companySize =
    COMPANY_SIZE_OPTIONS.find((c) => c.id === companySizeId) ?? COMPANY_SIZE_OPTIONS[1]

  let rawReadiness = 0
  let stoneAge = 0
  let talkOnly = 0
  let siloLead = 0
  let soloShadow = 0

  const qScore = (qId: string): number => {
    const q = QUICK_QUIZ_QUESTIONS.find((item) => item.id === qId)
    const opt = q?.options.find((o) => o.id === answers[qId])
    return opt?.scores.readiness ?? 0
  }

  for (const q of QUICK_QUIZ_QUESTIONS) {
    const picked = q.options.find((o) => o.id === answers[q.id])
    if (!picked) continue
    rawReadiness += picked.scores.readiness
    stoneAge += picked.scores.stoneAge ?? 0
    talkOnly += picked.scores.talkOnly ?? 0
    siloLead += picked.scores.siloLead ?? 0
    soloShadow += picked.scores.soloShadow ?? 0
  }

  // 규모별 현실 보정 (진짜 AX PMO 로직):
  // - 10명 이내는 최근 6개월 채용 0명이어도 자연스러움 -> 감점 완화(+8) 및 talkOnly 패널티 감소
  // - 300명 이상인데 최근 6개월 AX 채용이 0명('a')이면 "말만 AX" 시그널 강화 및 점수 패널티
  // - 500명 이상에서 부서 협조('a'/'b')나 팀장급('a'/'b')이 막히면 사일로 시그널 가중
  let sizeAdjust = 0
  const hiringAns = answers['q6_hiring_6m']
  if (companySizeId === 'under_10') {
    if (hiringAns === 'a' || hiringAns === 'b') {
      sizeAdjust += 8
      talkOnly = Math.max(0, talkOnly - 3)
    }
  } else if (companySizeId === 'under_300' || companySizeId === '500_to_1000' || companySizeId === 'over_1000') {
    if (hiringAns === 'a') {
      sizeAdjust -= 6
      talkOnly += 3
    }
    if (
      (companySizeId === '500_to_1000' || companySizeId === 'over_1000') &&
      (answers['q2_dept_coop'] === 'a' || answers['q5_team_leads'] === 'a')
    ) {
      siloLead += 2
    }
  }

  const score = Math.max(10, Math.min(97, Math.round(((rawReadiness + sizeAdjust) / 98) * 100)))

  // 4개 핵심 축 점수 (0~100)
  let hiringPct = Math.round((qScore('q6_hiring_6m') / 14) * 100)
  if (companySizeId === 'under_10' && (hiringAns === 'a' || hiringAns === 'b')) {
    hiringPct = Math.max(hiringPct, 65) // 10명 이내는 겸업/대표 실행이 정상 범위
  }

  const radar = {
    dataAndCollab: Math.min(100, Math.round(((qScore('q1_rawdata') + qScore('q2_dept_coop')) / 28) * 100)),
    peopleAndUsage: Math.min(100, Math.round(((qScore('q3_staff_ai') + qScore('q7_gov_kpi')) / 28) * 100)),
    leadershipAndLeads: Math.min(100, Math.round(((qScore('q4_exec_will') + qScore('q5_team_leads')) / 28) * 100)),
    hiringCommitment: Math.min(100, hiringPct),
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

  const partial: QuickQuizResult = {
    company,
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
