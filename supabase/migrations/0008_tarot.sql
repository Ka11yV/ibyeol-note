-- 타로: 카드 3장 뽑기(무료) + 질문에 맞춘 깊은 풀이(유료).
-- 직접 쓴 질문은 이 기기에서 개인정보를 가린 뒤 받고, 깊은 풀이를 만든 즉시 지운다. 기록은 30일 뒤 정리.
create table if not exists tarot_readings (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null,
  kind text not null check (kind in ('their_heart', 'reunion', 'for_me', 'custom')),
  situation text not null check (situation in ('broke_up', 'no_contact', 'blocked', 'dating')),
  question text,                                  -- 직접 쓴 질문 (가린 것, 최대 200자). 풀이 생성 후 null
  cards jsonb not null,                           -- [{n, reversed}] 3장, 서버가 뽑음
  is_paid boolean not null default false,
  status text not null default 'drawn' check (status in ('drawn', 'generating', 'ready', 'failed')),
  generating_since timestamptz,
  ai_reading jsonb,
  safety_flag boolean not null default false,
  client_ip_hash text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index if not exists tarot_readings_expires_idx on tarot_readings (expires_at);
create index if not exists tarot_readings_ip_idx on tarot_readings (client_ip_hash, created_at);

alter table tarot_readings enable row level security;
revoke all on tarot_readings from anon, authenticated;

-- 주문이 상세 리포트 대신 타로 풀이를 가리킬 수 있게
alter table orders add column if not exists tarot_reading_id uuid references tarot_readings(id) on delete set null;
create index if not exists orders_tarot_reading_id_idx on orders (tarot_reading_id);
