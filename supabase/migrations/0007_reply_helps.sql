-- 답장 도우미 사용 기록. 받은 메시지·답장 내용은 저장하지 않고, 사용 횟수만 센다 (결제 후 30일, 3번).
create table if not exists reply_helps (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references analyses(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists reply_helps_analysis_id_idx on reply_helps (analysis_id);

alter table reply_helps enable row level security;
revoke all on reply_helps from anon, authenticated;
