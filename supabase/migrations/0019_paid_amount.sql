-- 실제 결제 금액 (쿠폰 적용 후, 그로블 웹훅의 finalAmount). 0원도 저장한다. 매출은 이 값으로 센다.
-- amount 는 주문을 만들 때의 정가 그대로 둔다.
alter table orders add column if not exists paid_amount integer check (paid_amount is null or paid_amount >= 0);

-- 2026-11-18 00:06 쿠폰(무료)으로 결제된 리포트 1건 (운영자 확인)
update orders set paid_amount = 0 where provider_payment_id = '2026111800062145323';
