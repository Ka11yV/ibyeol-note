-- 타로 결제 전환 측정 (단계별 인원만 센다). 질문·카드·IP·기기 정보는 넣지 않는다.
-- 타로 하나당 단계마다 한 줄 (중복 기록은 무시). 타로 기록이 지워지면 함께 지워진다.
create table if not exists tarot_funnel_events (
  tarot_id uuid not null references tarot_readings(id) on delete cascade,
  step text not null check (step in (
    'paywall_viewed',      -- 결제 안내가 화면에 들어옴
    'inapp_seen',          -- 그 화면을 앱 안 브라우저(스레드·인스타·카톡 등)로 봄
    'inapp_open_clicked',  -- '브라우저에서 열기'를 누름
    'checkout_clicked',    -- 결제 버튼을 누름 (그로블로 떠남)
    'returned_unpaid',     -- 결제하지 않고 다시 돌아옴
    'retry_clicked'        -- 돌아온 뒤 '다시 결제하기'를 누름
  )),
  created_at timestamptz not null default now(),
  primary key (tarot_id, step)
);
create index if not exists tarot_funnel_events_created_at_idx on tarot_funnel_events (created_at desc);

alter table tarot_funnel_events enable row level security;
revoke all on tarot_funnel_events from anon, authenticated;
