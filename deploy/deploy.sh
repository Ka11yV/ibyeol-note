#!/usr/bin/env bash
# 이별노트 배포: Mac(arm64)에서 이미지를 만들어 SSH로 서버에 넘기고 다시 띄운다. 서버에 GitHub 인증이 필요 없다.
# 사용법: deploy/deploy.sh            (기본 서버: ssh 별칭 a1)
#         DEPLOY_HOST=a1 deploy/deploy.sh
# 처음 한 번은 deploy/init-env.sh 로 서버의 비밀값 파일(app.env)과 compose 설정(.env)을 먼저 만든다.
set -euo pipefail
cd "$(dirname "$0")/.."

HOST="${DEPLOY_HOST:-a1}"
# 서버 계정이 docker 그룹이 아니어서 서버 쪽 docker 명령은 sudo로 (비밀번호 없는 sudo 전제)
DIR="ibyeolnote"
IMAGE="ibyeolnote-web:latest"

# NEXT_PUBLIC_* 는 빌드 시점에 들어간다 (deploy/build.env, 없으면 기본값)
BUILD_ARGS=()
if [[ -f deploy/build.env ]]; then
  while IFS='=' read -r k v; do
    [[ -z "$k" || "$k" == \#* ]] && continue
    BUILD_ARGS+=(--build-arg "$k=$v")
  done < deploy/build.env
fi

echo "▶ 이미지 빌드 (linux/arm64)"
docker build --platform linux/arm64 "${BUILD_ARGS[@]}" -t "$IMAGE" .

echo "▶ 서버로 전송 ($HOST)"
ssh "$HOST" "mkdir -p ~/$DIR"
scp -q deploy/compose.yml deploy/Caddyfile "$HOST:~/$DIR/"
docker save "$IMAGE" | gzip -1 | ssh "$HOST" "gunzip | sudo docker load"

echo "▶ 다시 띄우기"
ssh "$HOST" "cd ~/$DIR && test -f app.env || { echo '서버에 app.env 가 없어요. deploy/init-env.sh 를 먼저 실행해 주세요.'; exit 1; }
  sudo docker compose up -d --remove-orphans && sudo docker image prune -f >/dev/null && sudo docker compose ps"
