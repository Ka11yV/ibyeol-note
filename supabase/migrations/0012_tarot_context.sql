-- 타로: 카드 뽑기 전에 고른 짧은 상황 (만난 기간, 헤어진 시기, 끝을 먼저 말한 사람, 지금의 마음). 정해진 보기 값만, 모두 선택.
alter table tarot_readings add column if not exists context jsonb;
