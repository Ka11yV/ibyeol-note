-- 후기 쿠폰: 성의 있게 쓴 리포트 후기에 타로 무료 코드를 줬는지 (코드 자체는 저장하지 않는다).
-- 나중에 후기를 공개할 때 "코드를 받고 남긴 후기"라고 표시하기 위해 둔다.
alter table reviews add column if not exists coupon_issued boolean not null default false;
