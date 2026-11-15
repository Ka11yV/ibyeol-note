-- 후기: 상세 리포트나 타로 깊은 풀이를 받은 사람만, 한 결과에 한 번.
-- 이름·연락처를 받지 않고, 한 줄 후기는 기기에서 개인정보를 가린 뒤 받는다. 공개 허락(allow_public)을 받은 것만 나중에 골라 소개한다.
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('report', 'tarot')),
  target_id uuid not null,                     -- 분석 또는 타로 번호 (결과를 지워도 후기는 남도록 외래키 없음)
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 300),
  allow_public boolean not null default false,
  created_at timestamptz not null default now(),
  unique (kind, target_id)
);
alter table reviews enable row level security;
revoke all on reviews from anon, authenticated;
