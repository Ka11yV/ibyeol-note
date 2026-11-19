<div align="center">

# 이별노트

**그 사람은 왜 그렇게 말했을까**

헤어진 뒤 남은 카카오톡 대화를 연인 관계 심리학의 틀로 다시 읽어 주는 서비스

[ibyeolnote.com](https://ibyeolnote.com) · Next.js 15 · Supabase · OpenAI

</div>

---

## 무엇을 하나

이별 직후에는 감정이 커서 두 사람 사이에 무엇이 반복됐는지 보기 어렵습니다.
이별노트는 연구자가 대화를 읽는 방법(행동 코딩)을 AI가 그대로 수행하게 해서, 지난 관계를 객관적으로 돌아보게 돕습니다.

| 기능 | 내용 | 가격 |
|---|---|---|
| **대화 분석** | 카톡 대화 파일 → 애착 신호(불안·회피), 반복된 고리, 다음 걸음 | 1장 무료 · 전체 리포트 4,900원 |
| **이별 타로** | 78장에서 고른 다섯 장으로 보는 그 사람의 마음, 재회 흐름 (재미로 보는 콘텐츠) | 무료 (풀이·이어서 묻기 포함) |
| **재회 주파수** | 사연에 맞춘 아련한 피아노 곡 + 주파수·빗소리 (`/sound`) | 무료 |
| **심리 노트** | 연애·이별을 연구로 읽는 글 25편 (`/guide`) | 무료 |

### 분석은 이렇게 해요

```
① 정량 지표 (AI 없이, 사용자 기기 안에서)  →  ② 행동 코딩 (AI = 훈련된 코더, 20개 코드)  →  ③ 이론으로 종합
   누가 먼저 연락했나, 답장 시간, 재촉         가트먼 네 기수·연결 시도, 애착 행동, 요구–철회      불안·회피 점수, 반복된 고리, 근거 말풍선
```

- 모든 판단에는 실제 말풍선 2~5개를 근거로 붙이도록 출력 형식으로 강제합니다.
- 대화 안의 문장은 데이터로만 다루고, 지시처럼 보여도 따르지 않습니다 (프롬프트 주입 방어).
- 진단이 아니라는 점을 결과마다 밝히고, 위기 신호가 보이면 109 · 1577-0199를 먼저 안내합니다.

## 개인정보 원칙

> 카톡 원문은 DB · 스토리지 · 로그 어디에도 저장하지 않는다.

- 파일은 **사용자 브라우저(Web Worker)** 에서 읽고, 이름·연락처를 가린 뒤 통계와 익명화된 핵심 구간만 서버로 보냅니다.
- 메일 방식은 Cloudflare Email Worker가 첨부를 받자마자 암호화(AES-256-GCM)해 넘기고, 서버는 암호문을 최대 10분만 보관합니다. 파싱은 업로드와 똑같이 브라우저에서 합니다.
- 결과는 90일 뒤 자동 삭제되고, '지금 삭제' 버튼으로 바로 지울 수 있습니다.
- 측정은 익명입니다. 탭마다 새로 만드는 임시 번호로 단계만 세고, IP·이름·대화 내용은 남기지 않습니다 (90일 보관).
- 대화 상대에게 연락하는 방법은 상대가 그만하자고 했거나 차단했다면 알려 주지 않고, 상대를 조종·감시하는 조언은 막아 둡니다.

## 구조

```
apps/
  web/               Next.js 15 (App Router) · React 19 · Tailwind 4 · shadcn/ui
    src/app/           화면과 API (분석·타로·심리 노트·결제·어드민)
    src/workers/       브라우저 안 파싱 Web Worker
    src/lib/server/    서버 전용 로직 (Supabase, 결제, 측정, 어드민 집계)
    src/prompts/       AI 프롬프트 (코딩 매뉴얼, 요약, 리포트, 타로)
    scripts/           운영 도구 (pnpm report 등)
  email-worker/      Cloudflare Email Worker — 일회용 주소로 받은 대화 파일 처리
packages/
  analyzer/          웹·Worker 공용: 카톡 txt/csv/zip 파서, 통계, 마스킹, 파싱 품질
supabase/migrations/ DB 스키마 (0001 ~ 0019)
deploy/              Docker · Caddy · 배포 스크립트
docs/                운영 메모, 마케팅 계획
```

## 시작하기

```bash
npm i -g pnpm@9
pnpm install
cp .env.example apps/web/.env.local   # 값 채우기 (아래 환경변수)
pnpm test                             # 전체 테스트 (vitest)
pnpm typecheck
pnpm dev                              # http://localhost:3000
```

DB는 Supabase SQL Editor에서 `supabase/migrations/` 를 번호 순서대로 실행합니다.

### 분석만 따로 확인하기

```bash
# 파서·통계 (원문은 출력만 하고 저장하지 않음)
pnpm analyze:cli packages/analyzer/fixtures/ios_sample.txt 규민

# AI 분석까지 (DB 없이, apps/web/.env.local 의 OPENAI_API_KEY 사용)
cd apps/web && pnpm analyze:sample ../../packages/analyzer/fixtures/ios_sample.txt 규민
```

## 지원하는 카톡 파일

| 기기 | 내보내기 | 파일 |
|---|---|---|
| 아이폰 | 모든 메시지 도큐먼트로 저장하기 | `.zip` (사진·동영상 포함 가능, 대화 글만 읽음) |
| 아이폰 | 텍스트 메시지만 보내기 | 메일 첨부 `.txt` → 메일 방식 |
| 안드로이드 | 대화 내보내기 | `.txt` |
| PC · Mac | 대화 내보내기 | `.csv` |

- zip 안에 대화 파일이 여러 개면 모두 시간순으로 합칩니다. `.txt` 여러 개를 함께 골라도 됩니다.
- 아주 긴 대화(24MB 초과)는 최근 부분 위주로 읽고 화면에 알립니다. 23만 개 메시지도 기기 안에서 1초 안팎으로 처리합니다.
- 일부만 올린 파일(저장한 날짜와 마지막 메시지가 한참 차이)이나 형식이 다른 구간은 화면에서 안내하고, 숫자와 날짜 줄 '모양'만 익명 진단으로 남깁니다.

## 운영

| 도구 | 하는 일 |
|---|---|
| `/owner` → `/owner/admin` | 어드민 (운영자 코드 필요): 개요 · 퍼널 · 유입 · 행동 · 품질 · 주문 · 후기, CSV 내보내기 |
| `pnpm --filter web report [7 \| 30 \| 오늘 \| 16:30]` | 터미널 리포트: 매출, 결제 퍼널, 유입 경로, 시간대별 추이 |
| `pnpm --filter web sources` | 유입 경로별 방문 → 분석 → 결제 |
| `pnpm --filter web reviews` | 후기 목록 |

어드민에서 볼 수 있는 것:
- 방문에서 결제까지 단계별 이탈 (기기별·유입 경로별·업로드 방식별)
- 매출 − AI 비용 = **순이익** (이익은 초록, 손해는 빨강). 무료로 보고 떠난 사람의 AI 비용은 따로 표시
- 테스트 결제·무료 쿠폰은 매출과 결제 전환에서 제외
- 파일 읽기 실패 사유, 분석 실패율, 결과까지 걸린 시간, 별점 추이

## 배포

Oracle Cloud(ARM) 서버 한 대에서 Docker로 돌리고, Caddy가 HTTPS를 맡습니다.

```bash
./deploy/deploy.sh      # Mac에서 arm64 이미지를 빌드해 SSH로 서버에 올리고 다시 띄운다
```

- 빌드 시점 공개 설정: `deploy/build.env` (`NEXT_PUBLIC_*`)
- 비밀값: 서버의 `~/ibyeolnote/app.env` (저장소에 넣지 않음)
- 결제: [그로블](https://groble.im) 상품 결제창 + 서명 검증 웹훅 (`/api/webhooks/groble`)
- 메일: Cloudflare Email Routing → `apps/email-worker`
- 방문 통계: Cloudflare Web Analytics (쿠키 없음, 결과·결제 화면 제외)

## 환경변수

`.env.example` 에 전체 목록이 있습니다. 주요 항목:

| 이름 | 용도 |
|---|---|
| `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` | DB (서버 전용) |
| `OPENAI_API_KEY` · `OPENAI_MODEL` · `OPENAI_SUMMARY_MODEL` | AI 분석 (기본 gpt-5.5 / 무료 1장 gpt-5.4-mini) |
| `GROBLE_*` · `REPORT_PRICE_KRW` · `TAROT_PRICE_KRW` | 결제 |
| `INTERNAL_API_SECRET` · `RAW_ENCRYPTION_KEY` · `INBOX_DOMAIN` | 메일 방식 |
| `IP_HASH_SALT` · `RATE_LIMIT_*` · `DAILY_ANALYSIS_CAP` | 남용 방지 |
| `OWNER_BYPASS_SECRET` | 운영자 코드 (어드민, 테스트) |
| `CF_API_TOKEN` | (선택) 어드민에 Cloudflare 방문자 수 표시 |
| `LLM_PRICE_*` · `USD_KRW` | (선택) AI 비용 단가 덮어쓰기 |

## 기술 메모

- AI는 OpenAI Responses API + `zodTextFormat` 구조화 출력, `store: false` 로 호출합니다 (명세의 Claude 대신).
- 시각은 모두 KST로 해석합니다 (`packages/analyzer/src/time.ts`). 브라우저와 Worker 결과가 같도록 런타임 타임존을 쓰지 않습니다.
- 타로 판정(열려 있어요/아직이에요/닫혀 있어요)은 AI가 아니라 뽑힌 카드로 서버가 계산합니다 — 같은 카드면 같은 답.

---

<div align="center">
<sub>진단이나 상담을 대신하지 않습니다. 많이 힘들 때는 자살예방상담전화 109, 정신건강위기상담전화 1577-0199.</sub>
</div>
