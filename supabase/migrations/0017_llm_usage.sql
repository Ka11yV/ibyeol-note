-- AI(LLM) 사용량: 비용·순이익 계산용. 토큰 수와 호출 종류만 남긴다 (질문·대화·답변 내용 없음).
create table if not exists llm_usage (
  id bigserial primary key,
  kind text not null check (char_length(kind) <= 40),     -- relationship_summary, tarot_preview ...
  model text not null check (char_length(model) <= 60),
  input_tokens integer not null default 0,
  cached_tokens integer not null default 0,
  output_tokens integer not null default 0,                -- 추론 토큰 포함
  created_at timestamptz not null default now()
);
create index if not exists llm_usage_created_at_idx on llm_usage (created_at desc);

alter table llm_usage enable row level security;
revoke all on llm_usage from anon, authenticated;
