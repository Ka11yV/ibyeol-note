# 도메인 산 날 체크리스트

도메인을 `example.com`이라고 할 때. 위에서부터 순서대로.

## 1. DNS (도메인 산 곳 또는 Cloudflare)
- [ ] `A` 레코드: `@` → `150.230.255.75`
- [ ] `A` 레코드: `www` → `150.230.255.75` (선택)
- [ ] 메일 기능을 쓸 거면 DNS를 Cloudflare로 옮기기 (아래 6번)

## 2. 서버 주소 바꾸기 (Claude가 함)
- [ ] 서버 `~/ibyeolnote/.env` 의 `SITE_HOST=example.com` → Caddy가 인증서를 자동으로 받음
- [ ] `deploy/build.env`
  - `NEXT_PUBLIC_SITE_URL=https://example.com` (공유 미리보기·사이트맵·정식 주소가 모두 바뀜)
  - `NEXT_PUBLIC_SITE_INDEXABLE=true` (검색 노출 켜기)
- [ ] 다시 배포 → `https://example.com` 열리는지, `/robots.txt`·`/sitemap.xml` 확인
- [ ] 예전 sslip 주소로 들어온 사람을 새 주소로 보내기 (Caddy redirect)

## 3. 그로블 (리포트 `YvZwAz`, 타로 `hmx3ft` 두 상품 모두)
- [ ] 진입 페이지: 리포트 `https://example.com`, 타로 `https://example.com/tarot`
- [ ] 이동 페이지: `https://example.com/checkout/return`
- [ ] 웹훅 주소: `https://example.com/api/webhooks/groble` (뒤에 글자가 붙지 않게)
- [ ] 웹훅 테스트 발송 → 200 확인

## 4. GitHub
- [ ] 저장소 비밀값 `SITE_URL` 을 `https://example.com` 으로 (매일 정리 작업)

## 5. 검색 등록
- [ ] 구글 서치 콘솔: 도메인 소유 확인(DNS TXT) → 사이트맵 `https://example.com/sitemap.xml` 제출
- [ ] 네이버 서치어드바이저: 사이트 등록 → 사이트맵 제출
- [ ] 카톡으로 링크를 보내 미리보기가 뜨는지 확인 (안 뜨면 카카오 공유 디버거에서 캐시 초기화)

## 6. 메일로 대화 보내기 켜기 (선택)
- [ ] DNS를 Cloudflare로 옮기고 Email Routing 켜기 (`in.example.com` 같은 하위 주소)
- [ ] `apps/email-worker` 배포 (wrangler), 비밀값 연결
- [ ] 서버 `INBOX_DOMAIN`, `build.env`의 `NEXT_PUBLIC_INBOX_ENABLED=true`

## 7. 마무리
- [ ] 개인정보처리방침·약관의 주소 표기 확인
- [ ] 장애 알림(UptimeRobot 등) 주소를 새 도메인으로
- [ ] 커뮤니티 소개 글(`docs/marketing/community-posts.md`)의 `{주소}` 채우기
