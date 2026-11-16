-- 유입 경로: 링크에 붙인 utm_source(예: threads, kin)로 들어온 방문을 세고, 그 사람이 만든 분석·타로에 경로를 남긴다.
-- IP·기기 정보는 남기지 않는다. 경로는 정해진 글자만(영문 소문자·숫자·-·_) 짧게.
create table if not exists visits (
  id bigserial primary key,
  source text not null check (source ~ '^[a-z0-9_-]{1,40}$'),
  campaign text check (campaign is null or campaign ~ '^[a-z0-9_-]{1,60}$'),
  path text check (path is null or char_length(path) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists visits_created_idx on visits (created_at);
alter table visits enable row level security;
revoke all on visits from anon, authenticated;

alter table analyses add column if not exists ref_source text check (ref_source is null or ref_source ~ '^[a-z0-9_-]{1,40}(/[a-z0-9_-]{1,60})?$');
alter table tarot_readings add column if not exists ref_source text check (ref_source is null or ref_source ~ '^[a-z0-9_-]{1,40}(/[a-z0-9_-]{1,60})?$');
