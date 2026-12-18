FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@10.19.0
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/catalog/package.json packages/catalog/
COPY packages/rules/package.json packages/rules/
COPY packages/schemas/package.json packages/schemas/
COPY packages/ui/package.json packages/ui/
RUN pnpm install --frozen-lockfile
COPY packages/ packages/

FROM deps AS api
COPY apps/api/ apps/api/
COPY scripts/backup.mjs scripts/restore.mjs scripts/
RUN mkdir /data && chown node:node /data
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3001 SQLITE_PATH=/data/fichas.sqlite
USER node
WORKDIR /app/apps/api
CMD ["node","--require","ts-node/register","src/main.ts"]

FROM deps AS web
COPY docs/ficha-digital/design/ docs/ficha-digital/design/
COPY scripts/assets.mjs scripts/
COPY apps/web/ apps/web/
RUN pnpm build
ENV NODE_ENV=production
USER node
WORKDIR /app/apps/web
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0"]
