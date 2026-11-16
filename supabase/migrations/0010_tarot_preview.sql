-- 타로 첫 풀이(무료): 펼친 세 장을 하나의 이야기로 읽은 짧은 풀이 + 엎어 둔 카드로 이어지는 문장.
-- 결제 전에는 이어지는 문장의 앞부분만 보여 주고, 깊은 풀이를 만들 때 이 내용과 이어지게 쓴다. 30일 뒤 행과 함께 지워진다.
alter table tarot_readings add column if not exists preview jsonb;
