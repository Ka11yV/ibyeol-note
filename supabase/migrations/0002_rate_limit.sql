-- 분석 요청 횟수 제한 (OpenAI 비용 보호)
-- IP 원문은 저장하지 않고, 서버 비밀값(IP_HASH_SALT)을 섞은 SHA-256 해시만 저장한다.
alter table analyses add column if not exists client_ip_hash text;
create index if not exists analyses_ip_created_idx on analyses (client_ip_hash, created_at desc);
create index if not exists analyses_created_at_idx on analyses (created_at desc);
