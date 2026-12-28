import { CompanySizeId, CompanyTierId } from './quickQuiz'
import { IndustryType } from '../types'
import rawKrx from './krxCompanies.json'

export interface CompanyEntry {
  id: string
  name: string
  aliases?: string[]
  location: string        // 시/도 + 구/시 (유사 회사명 구분용)
  mainBusiness: string    // 주요 업종/사업 (유사 회사명 구분용)
  industry: IndustryType
  sizeId: CompanySizeId
  tierOverride?: CompanyTierId // 인원이 300~500명대여도 대기업 계열사·고매출이면 대기업 분류
  market?: string         // 유가 | 코스닥 | 코넥스
}

export interface SelectedCompanyInfo {
  name: string
  location: string
  mainBusiness: string
  industry: IndustryType
  sizeId: CompanySizeId
  tierOverride?: 'sme' | 'mid' | 'enterprise'
  isCustom?: boolean
}

export const KOREAN_REGIONS = [
  '서울 강남구',
  '서울 서초구',
  '서울 중구·종로구',
  '서울 영등포·마포구',
  '서울 성동·송파구',
  '서울 기타',
  '경기 판교·성남',
  '경기 수원·용인·화성',
  '경기 기타',
  '인천',
  '대전·세종·충청',
  '부산·울산·경남',
  '대구·경북',
  '광주·전라·강원·제주',
] as const

/**
 * 국내 주요 기업 + 유사 회사명(동명/계열사) 구분 디렉토리
 * - 위치(시/구) + 주요 업종으로 헷갈리지 않게 표시
 * - 목록에 없는 중소·중견·스타트업은 검색창에서 즉시 직접 입력 가능
 */
export const COMPANY_DIRECTORY: CompanyEntry[] = [
  // 대웅 계열 (유사 회사명 구분 예시)
  { id: 'daewoong-pharm', name: '대웅제약', aliases: ['대웅'], location: '서울 강남구', mainBusiness: '의약품 제조 · 전문의약품', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'daewoong-bio', name: '대웅바이오', aliases: ['대웅'], location: '경기 성남시', mainBusiness: '원료의약품 · 완제의약품 제조', industry: '제약·바이오·헬스케어', sizeId: '500_to_1000', tierOverride: 'enterprise' },
  { id: 'daewoong-hold', name: '대웅', aliases: ['대웅홀딩스'], location: '서울 강남구', mainBusiness: '지주회사 · 그룹 경영지원', industry: '제약·바이오·헬스케어', sizeId: 'under_300', tierOverride: 'enterprise' },

  // 삼양 계열 (동명/유사명 대표 예시)
  { id: 'samyang-foods', name: '삼양식품', aliases: ['삼양', '불닭'], location: '서울 성북구', mainBusiness: '라면 · 스낵 식품 제조', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'samyang-corp', name: '삼양사', aliases: ['삼양'], location: '서울 종로구', mainBusiness: '화학 · 식품소재 제조', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'samyang-hold', name: '삼양홀딩스', aliases: ['삼양'], location: '서울 종로구', mainBusiness: '지주 · 바이오팜', industry: '제약·바이오·헬스케어', sizeId: 'under_300', tierOverride: 'enterprise' },

  // 한화 계열
  { id: 'hanwha-ocean', name: '한화오션', aliases: ['한화', '대우조선'], location: '경남 거제시', mainBusiness: '조선 · 해양플랜트', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'hanwha-aero', name: '한화에어로스페이스', aliases: ['한화'], location: '경남 창원시', mainBusiness: '방산 · 항공우주 엔진', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'hanwha-sys', name: '한화시스템', aliases: ['한화'], location: '서울 중구', mainBusiness: '방산전자 · ICT 서비스', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'hanwha-life', name: '한화생명', aliases: ['한화'], location: '서울 영등포구', mainBusiness: '생명보험 · 금융', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'hanwha-sol', name: '한화솔루션', aliases: ['한화'], location: '서울 중구', mainBusiness: '케미칼 · 태양광 에너지', industry: '제조·생산', sizeId: 'over_1000' },

  // 삼성 계열
  { id: 'samsung-elec', name: '삼성전자', aliases: ['삼성'], location: '경기 수원시', mainBusiness: '반도체 · 모바일 · 가전', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'samsung-sds', name: '삼성SDS', aliases: ['삼성', 'SDS'], location: '서울 송파구', mainBusiness: 'IT서비스 · 클라우드 · 물류', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'samsung-bio', name: '삼성바이오로직스', aliases: ['삼성', '삼바'], location: '인천 연수구', mainBusiness: '바이오의약품 CDMO', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'samsung-cnt', name: '삼성물산', aliases: ['삼성'], location: '서울 강동구', mainBusiness: '건설 · 상사 · 패션 · 리조트', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'samsung-life', name: '삼성생명', aliases: ['삼성'], location: '서울 서초구', mainBusiness: '생명보험 · 자산운용', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'samsung-fire', name: '삼성화재', aliases: ['삼성'], location: '서울 서초구', mainBusiness: '손해보험', industry: '금융·보험', sizeId: 'over_1000' },

  // 현대 계열
  { id: 'hyundai-motor', name: '현대자동차', aliases: ['현대', '현대차'], location: '서울 서초구', mainBusiness: '완성차 제조 · 모빌리티', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'hyundai-mobis', name: '현대모비스', aliases: ['현대'], location: '서울 강남구', mainBusiness: '자동차 부품 · 전장', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'hyundai-autoever', name: '현대오토에버', aliases: ['현대'], location: '서울 강남구', mainBusiness: '차량 SW · 엔터프라이즈 IT', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'hyundai-enc', name: '현대건설', aliases: ['현대'], location: '서울 종로구', mainBusiness: '종합건설 · 플랜트', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'hyundai-dept', name: '현대백화점', aliases: ['현대'], location: '서울 강남구', mainBusiness: '백화점 · 유통 리테일', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'hyundai-card', name: '현대카드', aliases: ['현대'], location: '서울 영등포구', mainBusiness: '신용카드 · 데이터 금융', industry: '금융·보험', sizeId: 'over_1000' },

  // SK 계열
  { id: 'sk-telecom', name: 'SK텔레콤', aliases: ['SK', 'SKT'], location: '서울 중구', mainBusiness: '유무선 통신 · AI 인프라', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'sk-ax', name: 'SK AX', aliases: ['SK', 'SK C&C', 'SKCC'], location: '경기 성남시', mainBusiness: 'AX 컨설팅 · 엔터프라이즈 IT', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'sk-hynix', name: 'SK하이닉스', aliases: ['SK'], location: '경기 이천시', mainBusiness: '메모리 반도체 제조', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'sk-inno', name: 'SK이노베이션', aliases: ['SK'], location: '서울 종로구', mainBusiness: '정유 · 화학 · 배터리', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'sk-biopharm', name: 'SK바이오팜', aliases: ['SK'], location: '경기 성남시', mainBusiness: '신약 개발 · 제약바이오', industry: '제약·바이오·헬스케어', sizeId: 'under_300', tierOverride: 'enterprise' },

  // LG 계열
  { id: 'lg-elec', name: 'LG전자', aliases: ['LG'], location: '서울 영등포구', mainBusiness: '가전 · 전장 · B2B 솔루션', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'lg-cns', name: 'LG CNS', aliases: ['LG', 'LGCNS'], location: '서울 강서구', mainBusiness: 'DX/AX · 클라우드 · SI', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'lg-ensol', name: 'LG에너지솔루션', aliases: ['LG', '엔솔'], location: '서울 영등포구', mainBusiness: '이차전지 배터리 제조', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'lg-chem', name: 'LG화학', aliases: ['LG'], location: '서울 영등포구', mainBusiness: '석유화학 · 첨단소재 · 생명과학', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'lg-uplus', name: 'LG유플러스', aliases: ['LG', 'LGU+'], location: '서울 용산구', mainBusiness: '통신 · 기업 B2B AI', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'lg-hh', name: 'LG생활건강', aliases: ['LG'], location: '서울 종로구', mainBusiness: '화장품 · 생활용품 · 음료', industry: '유통·커머스·식품', sizeId: 'over_1000' },

  // GS 계열
  { id: 'gs-caltex', name: 'GS칼텍스', aliases: ['GS'], location: '서울 강남구', mainBusiness: '정유 · 석유화학 · 에너지', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'gs-enc', name: 'GS건설', aliases: ['GS'], location: '서울 종로구', mainBusiness: '종합건설 · 플랜트', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'gs-retail', name: 'GS리테일', aliases: ['GS', 'GS25'], location: '서울 강남구', mainBusiness: '편의점 · 슈퍼 · 홈쇼핑', industry: '유통·커머스·식품', sizeId: 'over_1000' },

  // CJ · 롯데 · 신세계
  { id: 'cj-cheil', name: 'CJ제일제당', aliases: ['CJ'], location: '서울 중구', mainBusiness: '식품 · 바이오 소재', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'cj-oliveyoung', name: 'CJ올리브영', aliases: ['CJ', '올리브영'], location: '서울 용산구', mainBusiness: '헬스&뷰티 리테일 · 커머스', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'cj-logistics', name: 'CJ대한통운', aliases: ['CJ'], location: '서울 종로구', mainBusiness: '종합물류 · 택배 · SCM', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'lotte-shop', name: '롯데쇼핑', aliases: ['롯데'], location: '서울 송파구', mainBusiness: '백화점 · 마트 · 이커머스', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'lotte-chem', name: '롯데케미칼', aliases: ['롯데'], location: '서울 송파구', mainBusiness: '기초화학 · 첨단소재', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'lotte-chilsung', name: '롯데칠성음료', aliases: ['롯데'], location: '서울 송파구', mainBusiness: '음료 · 주류 제조', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'shinsegae', name: '신세계', aliases: ['신세계백화점'], location: '서울 중구', mainBusiness: '백화점 · 유통', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'emart', name: '이마트', aliases: ['신세계'], location: '서울 중구', mainBusiness: '대형마트 · 유통 리테일', industry: '유통·커머스·식품', sizeId: 'over_1000' },

  // 제약·바이오
  { id: 'yuhan', name: '유한양행', location: '서울 동작구', mainBusiness: '전문의약품 · 일반의약품 제조', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'ckd', name: '종근당', location: '서울 서대문구', mainBusiness: '의약품 제조 · 신약 개발', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'hanmi', name: '한미약품', location: '서울 송파구', mainBusiness: '개량신약 · 전문의약품', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'gc-biopharma', name: 'GC녹십자', aliases: ['녹십자'], location: '경기 용인시', mainBusiness: '혈액제제 · 백신 · 바이오', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'celltrion', name: '셀트리온', location: '인천 연수구', mainBusiness: '바이오시밀러 · 항체의약품', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'celltrion-pharm', name: '셀트리온제약', aliases: ['셀트리온'], location: '충북 청주시', mainBusiness: '케미컬의약품 · 국내 영업', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },
  { id: 'bioplus', name: '바이오플러스', location: '경기 성남시', mainBusiness: '히알루론산 필러 · 의료기기', industry: '제약·바이오·헬스케어', sizeId: 'under_300' },
  { id: 'osstem', name: '오스템임플란트', aliases: ['오스템'], location: '서울 강서구', mainBusiness: '치과용 임플란트 · 의료기기', industry: '제약·바이오·헬스케어', sizeId: 'over_1000' },

  // 금융
  { id: 'kb-bank', name: 'KB국민은행', aliases: ['국민은행', 'KB'], location: '서울 영등포구', mainBusiness: '시중은행 · 여수신 금융', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'shinhan-bank', name: '신한은행', aliases: ['신한'], location: '서울 중구', mainBusiness: '시중은행 · 디지털 금융', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'hana-bank', name: '하나은행', aliases: ['하나'], location: '서울 중구', mainBusiness: '시중은행 · 외환·기업금융', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'woori-bank', name: '우리은행', aliases: ['우리'], location: '서울 중구', mainBusiness: '시중은행 · 기업금융', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'toss', name: '비바리퍼블리카 (토스)', aliases: ['토스', 'toss'], location: '서울 강남구', mainBusiness: '핀테크 · 모바일 금융 플랫폼', industry: '금융·보험', sizeId: 'over_1000' },
  { id: 'kakaobank', name: '카카오뱅크', aliases: ['카카오'], location: '경기 성남시', mainBusiness: '인터넷전문은행', industry: '금융·보험', sizeId: 'over_1000' },

  // IT · 플랫폼 · 컨설팅 · 중견테크
  { id: 'naver', name: '네이버', aliases: ['NAVER'], location: '경기 성남시', mainBusiness: '검색 · 커머스 · AI 플랫폼', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'naver-cloud', name: '네이버클라우드', aliases: ['네이버'], location: '경기 성남시', mainBusiness: '클라우드 · 하이퍼클로바X B2B', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'kakao', name: '카카오', aliases: ['KAKAO'], location: '경기 성남시', mainBusiness: '메신저 · 플랫폼 서비스', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'coupang', name: '쿠팡', location: '서울 송파구', mainBusiness: '이커머스 · 로켓배송 물류', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'woowahan', name: '우아한형제들 (배달의민족)', aliases: ['배민', '배달의민족'], location: '서울 송파구', mainBusiness: '음식배달 · 커머스 플랫폼', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'daangn', name: '당근마켓 (당근)', aliases: ['당근'], location: '서울 서초구', mainBusiness: '지역 커뮤니티 · 중고거래', industry: 'IT·서비스·컨설팅', sizeId: '500_to_1000', tierOverride: 'mid' },
  { id: 'musinsa', name: '무신사', location: '서울 성동구', mainBusiness: '패션 이커머스 · 브랜드', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'nearslab', name: '니어스랩', location: '서울 강남구', mainBusiness: '자율비행 드론 · AI 안전점검', industry: 'IT·서비스·컨설팅', sizeId: 'under_300' },
  { id: 'bimatrix', name: '비아이매트릭스', location: '서울 강남구', mainBusiness: 'BI · AI 데이터 분석 솔루션', industry: 'IT·서비스·컨설팅', sizeId: 'under_300' },
  { id: 'victorim', name: '빅토림', aliases: ['VICTORIM', 'victorim', '지커스', 'GICUS'], location: '세종 조치원읍', mainBusiness: 'AI·데이터 기반 공공시장 진입 솔루션', industry: 'IT·서비스·컨설팅', sizeId: 'under_10', tierOverride: 'sme' },

  // 소비재 · 뷰티 · 식품 · 중견기업
  { id: 'amore', name: '아모레퍼시픽', aliases: ['아모레'], location: '서울 용산구', mainBusiness: '화장품 · 글로벌 뷰티', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'cosmax', name: '코스맥스', location: '경기 성남시', mainBusiness: '화장품 ODM 제조', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'kolmar', name: '한국콜마', aliases: ['콜마'], location: '서울 서초구', mainBusiness: '화장품 · 제약 ODM', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'goodai', name: '구다이글로벌', aliases: ['조선미녀'], location: '서울 강남구', mainBusiness: '글로벌 K-뷰티 브랜드', industry: '유통·커머스·식품', sizeId: 'under_300' },
  { id: 'nongshim', name: '농심', location: '서울 동작구', mainBusiness: '라면 · 스낵 · 음료 제조', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'ottogi', name: '오뚜기', location: '서울 강남구', mainBusiness: '종합식품 제조', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'cesco', name: '세스코', location: '서울 강동구', mainBusiness: '환경위생 · 방제 · 식품안전', industry: '기타 비IT 중견·중소', sizeId: 'over_1000' },
  { id: 'coway', name: '코웨이', location: '서울 구로구', mainBusiness: '환경가전 렌탈 · 구독 서비스', industry: '유통·커머스·식품', sizeId: 'over_1000' },
  { id: 'melkin', name: '멜킨스포츠', aliases: ['멜킨'], location: '경기 김포시', mainBusiness: '홈트레이닝 · 피트니스 용품', industry: '유통·커머스·식품', sizeId: 'under_100' },
  { id: 'sm-ent', name: 'SM엔터테인먼트', aliases: ['에스엠', 'SM'], location: '서울 성동구', mainBusiness: '엔터테인먼트 · 음반 · IP', industry: '기타 비IT 중견·중소', sizeId: '500_to_1000' },
  { id: 'hybe', name: '하이브', aliases: ['HYBE'], location: '서울 용산구', mainBusiness: '글로벌 엔터테인먼트 · 플랫폼', industry: '기타 비IT 중견·중소', sizeId: 'over_1000' },
  { id: 'creverse', name: '크레버스', aliases: ['청담어학원'], location: '서울 강남구', mainBusiness: '에듀테크 · 교육 서비스', industry: '기타 비IT 중견·중소', sizeId: '500_to_1000' },

  // 공공 · 에너지 · 중공업
  { id: 'khnp', name: '한국수력원자력', aliases: ['한수원'], location: '경북 경주시', mainBusiness: '원자력 · 수력 발전 공기업', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'kepco', name: '한국전력공사', aliases: ['한전'], location: '전남 나주시', mainBusiness: '전력 송배전 · 에너지 공기업', industry: '공공·에너지·건설', sizeId: 'over_1000' },
  { id: 'posco', name: '포스코', aliases: ['POSCO'], location: '경북 포항시', mainBusiness: '철강 제조', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'posco-dx', name: '포스코DX', aliases: ['포스코', 'POSCO'], location: '경기 성남시', mainBusiness: '스마트팩토리 · 산업용 AX', industry: 'IT·서비스·컨설팅', sizeId: 'over_1000' },
  { id: 'doosan-enerbility', name: '두산에너빌리티', aliases: ['두산'], location: '경남 창원시', mainBusiness: '발전 플랜트 · 에너지 설비', industry: '제조·생산', sizeId: 'over_1000' },
  { id: 'korean-air', name: '대한항공', location: '서울 강서구', mainBusiness: '항공 운송 · 물류', industry: '기타 비IT 중견·중소', sizeId: 'over_1000' },
]

type KrxTuple = [string, string, string, string, string, string, string]

const MERGED_DIRECTORY: CompanyEntry[] = (() => {
  const byName = new Set(COMPANY_DIRECTORY.map((c) => c.name.replace(/\s+/g, '').toLowerCase()))
  const extra: CompanyEntry[] = []
  const krxList = rawKrx as unknown as KrxTuple[]

  for (let i = 0; i < krxList.length; i++) {
    const [name, region, mainBusiness, industry, sizeId, tier, market] = krxList[i]
    const norm = name.replace(/\s+/g, '').toLowerCase()
    if (byName.has(norm)) continue
    byName.add(norm)
    extra.push({
      id: `krx_${i}`,
      name,
      location: region,
      mainBusiness,
      industry: industry as IndustryType,
      sizeId: sizeId as CompanySizeId,
      tierOverride: tier as CompanyTierId,
      market,
    })
  }

  return [...COMPANY_DIRECTORY, ...extra]
})()

export const TOTAL_COMPANY_COUNT = MERGED_DIRECTORY.length

export function searchCompanies(query: string): CompanyEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  const scored: { item: CompanyEntry; rank: number }[] = []

  for (const c of MERGED_DIRECTORY) {
    const nameL = c.name.toLowerCase()
    if (nameL === q) {
      scored.push({ item: c, rank: 100 })
    } else if (nameL.startsWith(q)) {
      scored.push({ item: c, rank: 80 })
    } else if (nameL.includes(q)) {
      scored.push({ item: c, rank: 60 })
    } else if (c.aliases?.some((a) => a.toLowerCase().includes(q))) {
      scored.push({ item: c, rank: 50 })
    } else if (c.mainBusiness.toLowerCase().includes(q) || c.location.toLowerCase().includes(q)) {
      scored.push({ item: c, rank: 20 })
    }
  }

  scored.sort((a, b) => b.rank - a.rank || a.item.name.length - b.item.name.length)
  return scored.slice(0, 12).map((s) => s.item)
}
