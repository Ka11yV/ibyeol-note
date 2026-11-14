-- reconnect MVP 초기 스키마 (명세 8번)
-- 인증은 쓰지 않는다. 접근은 Next.js 서버의 service role 키로만 한다.

create table analyses (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null,                 -- accessToken의 SHA-256 (원문 저장 금지)
  status text not null default 'pending'
    check (status in ('pending', 'analyzing', 'ready', 'failed')),
  source text not null check (source in ('upload', 'email')),
  stats jsonb,                              -- computeStats 결과
  summary jsonb,                            -- 무료 요약
  report jsonb,                             -- 상세 리포트. is_paid=false면 서버가 절대 응답에 넣지 않음
  is_paid boolean not null default false,
  safety_flag boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '90 days'
);
create index analyses_expires_at_idx on analyses (expires_at);

create table email_inboxes (
  local_part text primary key,              -- 랜덤 10~12자
  analysis_id uuid references analyses(id) on delete cascade,
  expires_at timestamptz not null,
  used boolean not null default false
);
create index email_inboxes_expires_at_idx on email_inboxes (expires_at);

-- 결제: Paddle (단건). 승인 여부는 서명 검증한 Paddle 웹훅으로만 확정한다 (M5)
create table orders (
  id uuid primary key default gen_random_uuid(),   -- 우리 주문 ID (Paddle custom_data로 전달)
  analysis_id uuid not null references analyses(id) on delete cascade,
  paddle_transaction_id text unique,               -- txn_...
  amount int not null check (amount > 0),         -- 통화의 최소 단위 (KRW는 원)
  currency text not null default 'KRW',
  status text not null default 'ready'
    check (status in ('ready', 'paid', 'failed', 'refunded')),
  receipt_email_masked text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_analysis_id_idx on orders (analysis_id);

-- RLS: 정책을 하나도 만들지 않으면 anon/authenticated 역할은 모든 접근이 막힌다.
-- service role은 RLS를 우회하므로 서버에서만 접근 가능.
alter table analyses enable row level security;
alter table email_inboxes enable row level security;
alter table orders enable row level security;

revoke all on analyses, email_inboxes, orders from anon, authenticated;
