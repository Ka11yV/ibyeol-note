-- 사이트에 띄울 후기 (어드민 후기 탭에서 고른다). 공개 동의(allow_public)한 후기만 띄울 수 있다.
alter table reviews add column if not exists featured boolean not null default false;
