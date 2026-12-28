-- AX Gate Cloudflare D1 Schema
-- 익명 진단 로그 (개인정보/회사명 미수집 원칙)
CREATE TABLE IF NOT EXISTS assessments (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  industry TEXT NOT NULL,
  department TEXT NOT NULL,
  task_category TEXT NOT NULL,
  verdict TEXT NOT NULL,          -- GO | CONDITIONAL | NON_AI | NO_GO
  total_score INTEGER NOT NULL,
  annual_hours REAL NOT NULL,
  net_savings_krw INTEGER NOT NULL,
  payback_months REAL,
  has_pii INTEGER NOT NULL DEFAULT 0,
  has_regulation INTEGER NOT NULL DEFAULT 0,
  ai_fit_score INTEGER NOT NULL,
  readiness_score INTEGER NOT NULL,
  risk_score INTEGER NOT NULL,
  adoption_score INTEGER NOT NULL,
  source TEXT DEFAULT 'direct'    -- direct | linkedin | preset
);

-- 사용자 피드백 (진단 결과에 대한 현업 동의 여부 및 개선 의견)
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  assessment_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  agreed INTEGER NOT NULL,        -- 1: 판정 동의, 0: 이견 있음
  useful_score INTEGER NOT NULL,  -- 1~5
  comment TEXT
);

CREATE INDEX IF NOT EXISTS idx_assessments_verdict ON assessments(verdict);
CREATE INDEX IF NOT EXISTS idx_assessments_industry ON assessments(industry);
CREATE INDEX IF NOT EXISTS idx_assessments_created ON assessments(created_at);

-- AX 가능성 진단기 익명 집계 & 마스킹 랭킹 (원본 회사명 미저장 원칙)
CREATE TABLE IF NOT EXISTS quick_quiz_runs (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  company_size TEXT NOT NULL DEFAULT 'under_100', -- under_10 | under_100 | under_300 | 500_to_1000 | over_1000
  tier TEXT NOT NULL DEFAULT 'mid',               -- sme | mid | enterprise
  company_hash TEXT,                              -- 동일 기업 합산용 단방향 해시
  masked_name TEXT,                               -- 익명 마스킹명 (예: **전자, **제약)
  industry TEXT DEFAULT '기타 비IT 중견·중소',
  region TEXT DEFAULT '전국',
  archetype_id TEXT NOT NULL,                     -- STONE_AGE | TALK_ONLY_ZERO_HIRE | SILO_TEAM_LEAD | SOLO_SHADOW_AI | ALMOST_READY | AX_READY
  score INTEGER NOT NULL,
  grade TEXT NOT NULL,
  source TEXT DEFAULT 'direct'
);

CREATE INDEX IF NOT EXISTS idx_quiz_archetype ON quick_quiz_runs(archetype_id);
CREATE INDEX IF NOT EXISTS idx_quiz_size ON quick_quiz_runs(company_size);
CREATE INDEX IF NOT EXISTS idx_quiz_tier ON quick_quiz_runs(tier);
CREATE INDEX IF NOT EXISTS idx_quiz_hash ON quick_quiz_runs(company_hash);

-- 전국 사업장 검색 테이블 (국민연금 55만 개 사업장 CSV 적재용 — 무료 D1 5GB 내 약 55MB)
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_norm TEXT NOT NULL,           -- 공백·(주) 제거 검색용 소문자
  location TEXT NOT NULL,            -- 시/도 + 시/군/구
  main_business TEXT NOT NULL,       -- 업종명
  industry TEXT NOT NULL,            -- 7대 업종 매핑
  employee_count INTEGER DEFAULT 0,  -- 국민연금 가입자 수
  size_id TEXT NOT NULL,             -- under_10 | under_100 | under_300 | 500_to_1000 | over_1000
  tier TEXT NOT NULL                 -- sme | mid | enterprise
);

CREATE INDEX IF NOT EXISTS idx_companies_norm ON companies(name_norm);
CREATE INDEX IF NOT EXISTS idx_companies_emp ON companies(employee_count DESC);

-- 익명 유입·전환 퍼널 이벤트 (쿠키/개인정보 없음, 세션별 방문→시작→완료→공유 전환율 측정)
CREATE TABLE IF NOT EXISTS funnel_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  session_id TEXT NOT NULL,
  event_name TEXT NOT NULL, -- page_view | quiz_start | quiz_complete | share_copy | share_png | deep_roi_click | ranking_view | report_view
  source TEXT DEFAULT 'direct',
  device TEXT DEFAULT 'desktop',
  meta TEXT
);

CREATE INDEX IF NOT EXISTS idx_funnel_event ON funnel_events(event_name);
CREATE INDEX IF NOT EXISTS idx_funnel_session ON funnel_events(session_id);
CREATE INDEX IF NOT EXISTS idx_funnel_source ON funnel_events(source);
