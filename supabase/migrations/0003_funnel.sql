-- 결제 전환 측정 (단계별 인원만 센다). 대화 내용·IP·기기 정보는 넣지 않는다.
-- 분석 하나당 단계마다 한 줄 (중복 기록은 무시). 분석 행이 지워지면 함께 지워진다.
create table if not exists funnel_events (
  analysis_id uuid not null references analyses(id) on delete cascade,
  step text not null check (step in (
    'summary_viewed',    -- 무료 요약을 봄
    'paywall_viewed',    -- 결제 안내가 화면에 들어옴
    'checkout_viewed',   -- 결제 페이지에 들어옴
    'checkout_opened',   -- 결제창을 엶 (주문 생성)
    'paid',              -- 결제 완료 (웹훅)
    'report_viewed'      -- 완성된 상세 리포트를 봄
  )),
  created_at timestamptz not null default now(),
  primary key (analysis_id, step)
);
create index if not exists funnel_events_created_at_idx on funnel_events (created_at desc);

alter table funnel_events enable row level security;
revoke all on funnel_events from anon, authenticated;
