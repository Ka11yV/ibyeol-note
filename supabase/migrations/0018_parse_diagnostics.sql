-- 파일 읽기 진단 (익명): 대화 파일을 이 기기에서 읽은 뒤 '숫자와 형식 모양'만 남긴다. 대화 내용·이름·파일 이름은 없다.
-- 기간이 이상하게 짧게 나오는 등 문제가 생겼을 때 사용자에게 파일을 받지 않고 원인을 찾으려고 쓴다. 90일 뒤 삭제.
create table if not exists parse_diagnostics (
  id bigserial primary key,
  device text not null check (device in ('mobile', 'desktop', 'inapp')),
  file_kind text not null check (file_kind in ('txt', 'csv', 'zip', 'multi', 'other')),
  files integer not null default 1,          -- 고른 파일 수
  parts integer not null default 1,          -- 실제로 읽은 대화 조각 수 (zip 안 txt 포함)
  total_kb integer not null default 0,
  messages integer not null default 0,
  range_days integer not null default 0,     -- 첫 메시지 ~ 마지막 메시지
  saved_gap_days integer,                    -- '저장한 날짜' − 마지막 메시지 (일)
  unparsed integer not null default 0,       -- 형식을 못 맞춘 줄
  odd_lines integer not null default 0,      -- 날짜처럼 시작하는데 못 읽은 줄
  odd_shape text check (odd_shape is null or char_length(odd_shape) <= 40),   -- 그 줄의 모양 (9999. 9. 99. 가가 9:99 식)
  truncated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists parse_diagnostics_created_at_idx on parse_diagnostics (created_at desc);
alter table parse_diagnostics enable row level security;
revoke all on parse_diagnostics from anon, authenticated;
