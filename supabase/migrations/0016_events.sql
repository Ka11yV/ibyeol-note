-- 서비스 이용 단계 (익명). 어드민에서 '어디서 빠지는지'를 기기·유입 경로별로 보려고 쓴다.
-- sid: 브라우저 탭마다 새로 만드는 임시 번호(sessionStorage, 탭을 닫으면 사라짐). IP·쿠키 식별자·대화 내용은 넣지 않는다.
-- 같은 탭에서 같은 단계(+세부값)는 한 번만 남는다. 90일 뒤 자동 삭제(maintenance).
create table if not exists events (
  sid text not null check (sid ~ '^[a-z0-9]{12,32}$'),
  step text not null check (char_length(step) <= 32),
  detail text not null default '' check (char_length(detail) <= 32),
  device text not null check (device in ('mobile', 'desktop', 'inapp')),
  source text check (source is null or char_length(source) <= 40),
  created_at timestamptz not null default now(),
  primary key (sid, step, detail)
);
create index if not exists events_created_at_idx on events (created_at desc);
create index if not exists events_step_idx on events (step, created_at desc);

alter table events enable row level security;
revoke all on events from anon, authenticated;
