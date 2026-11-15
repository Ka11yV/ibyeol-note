#!/usr/bin/env bash
# 서버의 운영 비밀값 파일을 처음 만든다 (~/ibyeolnote/app.env, 권한 600. compose 설정은 ~/ibyeolnote/.env (SITE_HOST)). 이미 있으면 덮어쓰지 않는다.
#  - 외부 서비스 키(Supabase, OpenAI, 그로블 상품 ID)는 로컬 apps/web/.env.local 에서 가져온다
#  - 운영 전용 비밀값(정리 작업·내부 요청 서명·암호화 키·IP 해시)은 서버에서 새로 만든다 → 화면·로그에 출력하지 않는다
#  - GROBLE_WEBHOOK_SECRET 은 그로블에 웹훅을 등록한 뒤 서버 파일에 직접 넣는다
# 사용법: deploy/init-env.sh [사이트 주소, 기본 150-230-255-75.sslip.io]
set -euo pipefail
cd "$(dirname "$0")/.."
HOST="${DEPLOY_HOST:-a1}"
SITE="${1:-150-230-255-75.sslip.io}"
LOCAL=apps/web/.env.local

get() { grep -E "^$1=" "$LOCAL" | head -1 | cut -d= -f2- || true; }

ssh "$HOST" "mkdir -p ~/ibyeolnote && test ! -f ~/ibyeolnote/app.env" || { echo "서버에 app.env 가 이미 있어요. 바꿀 값은 서버에서 직접 고쳐 주세요."; exit 1; }

{
  echo "# 이별노트 운영 환경 변수 (서버 전용, 저장소에 올리지 않음)"
  echo "SUPABASE_URL=$(get SUPABASE_URL)"
  echo "SUPABASE_SERVICE_ROLE_KEY=$(get SUPABASE_SERVICE_ROLE_KEY)"
  echo "OPENAI_API_KEY=$(get OPENAI_API_KEY)"
  echo "OPENAI_MODEL=$(get OPENAI_MODEL)"
  echo "OPENAI_SUMMARY_MODEL=$(get OPENAI_SUMMARY_MODEL || true)"
  echo "GROBLE_PRODUCT_ID=$(get GROBLE_PRODUCT_ID)"
  echo "GROBLE_WEBHOOK_SECRET="
  echo "REPORT_PRICE_KRW=9900"
  echo "INBOX_DOMAIN="
  echo "RATE_LIMIT_PER_HOUR=3"
  echo "RATE_LIMIT_PER_DAY=10"
  echo "DAILY_ANALYSIS_CAP=300"
} | ssh "$HOST" "umask 077 && cat > ~/ibyeolnote/app.env && cd ~/ibyeolnote && {
  echo \"CRON_SECRET=\$(openssl rand -base64 36 | tr -d '\n/+=')\"
  echo \"IP_HASH_SALT=\$(openssl rand -hex 32)\"
  echo \"INTERNAL_API_SECRET=\$(openssl rand -base64 36 | tr -d '\n/+=')\"
  echo \"RAW_ENCRYPTION_KEY=\$(openssl rand -base64 32)\"
} >> app.env && echo 'SITE_HOST=$SITE' > .env && chmod 600 app.env .env && echo '서버 app.env 생성 완료 (값은 출력하지 않음)'"
