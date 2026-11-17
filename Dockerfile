# 이별노트 웹 서버 이미지 (Next.js standalone). 서버(Oracle A1)가 ARM이라 linux/arm64로 만든다 — deploy/deploy.sh 참고.
# 비밀값은 이미지에 넣지 않는다: 실행할 때 서버의 deploy/.env 로 주입. NEXT_PUBLIC_* 만 빌드 시점에 들어간다.
FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/web/package.json apps/web/
COPY apps/email-worker/package.json apps/email-worker/
COPY packages/analyzer/package.json packages/analyzer/
RUN pnpm install --frozen-lockfile --filter "web..."

FROM deps AS build
COPY . .
ARG NEXT_PUBLIC_PRICE_LABEL=9,900원
ARG NEXT_PUBLIC_SITE_INDEXABLE=false
ARG NEXT_PUBLIC_INBOX_ENABLED=false
ARG NEXT_PUBLIC_SITE_URL=https://150-230-255-75.sslip.io
ARG NEXT_PUBLIC_CF_BEACON_TOKEN=
ENV NEXT_PUBLIC_PRICE_LABEL=$NEXT_PUBLIC_PRICE_LABEL \
    NEXT_PUBLIC_SITE_INDEXABLE=$NEXT_PUBLIC_SITE_INDEXABLE \
    NEXT_PUBLIC_INBOX_ENABLED=$NEXT_PUBLIC_INBOX_ENABLED \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_CF_BEACON_TOKEN=$NEXT_PUBLIC_CF_BEACON_TOKEN \
    NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter web build

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
