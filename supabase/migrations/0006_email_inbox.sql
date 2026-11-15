-- 메일로 대화 보내기 (일회용 주소). 대화는 암호문으로만, 최대 10분, 브라우저가 가져가면 즉시 지운다.
-- 흐름: waiting(주소 발급, 30분) → receiving(메일 도착, 주소 선점) → received(암호문 보관) → consumed(브라우저가 가져감, 암호문 삭제)
--       실패하면 failed (사유 코드만)
alter table email_inboxes add column if not exists token_hash text;            -- 브라우저가 상태를 묻고 파일을 가져갈 때 쓰는 토큰의 SHA-256
alter table email_inboxes add column if not exists status text not null default 'waiting';
alter table email_inboxes add column if not exists payload text;               -- 암호문 (base64, AES-256-GCM)
alter table email_inboxes add column if not exists payload_iv text;
alter table email_inboxes add column if not exists file_name text;
alter table email_inboxes add column if not exists error text;                 -- 사유 코드 (no_attachment 등)
alter table email_inboxes add column if not exists received_at timestamptz;
alter table email_inboxes add column if not exists client_ip_hash text;         -- 주소 발급 횟수 제한용 (IP 원문 아님)
alter table email_inboxes add column if not exists created_at timestamptz not null default now();
alter table email_inboxes drop constraint if exists email_inboxes_status_check;
alter table email_inboxes add constraint email_inboxes_status_check
  check (status in ('waiting', 'receiving', 'received', 'consumed', 'failed'));
create index if not exists email_inboxes_ip_created_idx on email_inboxes (client_ip_hash, created_at desc);
