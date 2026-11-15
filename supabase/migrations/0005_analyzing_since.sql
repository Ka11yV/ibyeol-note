-- 분석이 진행 중이 된 시각. 서버가 분석 도중 꺼지면 status가 'analyzing'에 멈추는데,
-- 이 시각이 오래 지났으면 실패로 보고 다시 시도할 수 있게 한다 (무료 요약·결제 후 상세 분석 모두).
alter table analyses add column if not exists analyzing_since timestamptz;
create index if not exists analyses_analyzing_idx on analyses (analyzing_since) where status = 'analyzing';
