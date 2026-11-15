-- 결제 연동을 Paddle → 그로블로 바꾼다.

-- 1) 결제 서비스의 결제 식별자(그로블 merchantUid)를 담는 칸으로 이름만 바꾼다 (unique 제약은 유지)
alter table orders rename column paddle_transaction_id to provider_payment_id;

-- 2) 거래 기록 5년 보존 (전자상거래법: 대금결제·청약철회 기록).
--    분석 결과는 90일 뒤(또는 '지금 삭제' 때) 지워지지만, 주문 행은 남기고 분석과의 연결만 끊는다.
--    주문 행에는 구매자 개인정보가 없다 (주문 번호, 그로블 결제 번호, 금액, 상태, 시각).
alter table orders alter column analysis_id drop not null;
alter table orders drop constraint if exists orders_analysis_id_fkey;
alter table orders add constraint orders_analysis_id_fkey
  foreign key (analysis_id) references analyses(id) on delete set null;
create index if not exists orders_created_at_idx on orders (created_at);
