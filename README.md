# reconnect

카카오톡 대화 내보내기 파일로 두 사람의 애착유형 신호와 관계 패턴을 분석하는 리포트 서비스 (MVP).

## 구조

```
apps/web            Next.js 15 (App Router) + Tailwind + shadcn/ui
apps/email-worker   Cloudflare Email Worker (일회용 주소 수신)
packages/analyzer   웹·Worker 공유 모듈: 파서, 통계, 마스킹, 파싱 품질, zip/txt 읽기
supabase/migrations DB 스키마
```

## 로컬 실행

```bash
npm i -g pnpm@9
pnpm install
cp .env.example apps/web/.env.local   # 값 채우기
pnpm test                             # 전체 테스트
pnpm typecheck
pnpm dev                              # http://localhost:3000
```

analyzer CLI (원문은 출력만 하고 저장하지 않음):

```bash
cd packages/analyzer
pnpm cli fixtures/ios_sample.txt 규민
```

AI 분석만 따로 확인 (DB 없이, `apps/web/.env.local`의 `OPENAI_API_KEY` 사용):

```bash
cd apps/web
pnpm analyze:sample ../../packages/analyzer/fixtures/ios_sample.txt 규민
```

## AI

명세에는 Anthropic Claude로 되어 있었지만 OpenAI로 바꿨다 (Responses API + `zodTextFormat` 구조화 출력).
`store: false`로 호출해 OpenAI 쪽에 응답을 저장하지 않는다. 모델은 `OPENAI_MODEL`(기본 `gpt-5.5`).

## 개인정보 원칙 (요약)

- 카톡 원문은 DB, 스토리지, 로그 어디에도 저장하지 않는다.
- 파일 업로드는 브라우저에서 파싱·마스킹·통계를 끝내고, 통계와 익명화된 핵심 구간만 서버로 보낸다.
- 시각은 KST로 해석한다 (`packages/analyzer/src/time.ts`). 브라우저와 Worker의 결과가 같도록 런타임 타임존을 쓰지 않는다.

## 환경변수, 배포, Cloudflare 이메일 설정

M5~M7에서 채운다. 환경변수 목록은 `.env.example` 참고.
