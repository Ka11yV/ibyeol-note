-- 테스트 결제 표시: 매출·결제 수에서 뺀다. 운영자 브라우저에서 연 주문은 앞으로 자동으로 true.
alter table orders add column if not exists is_test boolean not null default false;

-- 지금까지의 테스트 결제 (개발용 2건 + 운영자가 그로블에서 직접 결제한 7건, 2026-11-17 확인)
update orders set is_test = true
where provider_payment_id like 'txn_dev%'
   or provider_payment_id like 'e2e_%'
   or provider_payment_id in (
     '2026111523065744310', '2026111523214744323', '2026111600365444361', '2026111618120744632',
     '2026111618470744652', '2026111618482144653', '2026111621385144744'
   );
