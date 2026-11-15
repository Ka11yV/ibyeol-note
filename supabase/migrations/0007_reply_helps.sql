-- 답장 도우미 사용 기록. 받은 메시지·답장 내용은 저장하지 않고, 사용 횟수만 센다 (결제 후 30일, 3번).
create table if not exists reply_helps (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references analyses(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists reply_helps_analysis_id_idx on reply_helps (analysis_id);

alter table reply_helps enable row level security;
revoke all on reply_helps from anon, authenticated;

-- 같은 대화는 같은 결과로: 대화 지문(서버 비밀값으로 섞은 HMAC). 대화 원문으로 되돌릴 수 없다.
-- '나'를 누구로 골랐는지가 지문에 들어가서, 같은 파일을 가진 상대가 올려도 이 결과에 닿지 않는다.
alter table analyses add column if not exists chat_fingerprint text;
create index if not exists analyses_chat_fingerprint_idx on analyses (chat_fingerprint);
