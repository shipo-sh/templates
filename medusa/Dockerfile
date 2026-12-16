# syntax=docker/dockerfile:1
# Medusa 2 for Shipo: builds apps/backend (API + admin dashboard), runs as a non-root user.
# One image, two services: the server (default) and the worker (MEDUSA_WORKER_MODE=worker).

FROM node:24-slim AS build
WORKDIR /app
ENV MEDUSA_DISABLE_TELEMETRY=true
COPY package.json package-lock.json .npmrc ./
COPY apps/backend/package.json apps/backend/
RUN npm ci --no-audit --no-fund
COPY . .
ENV NODE_ENV=production
RUN cd apps/backend && npx medusa build \
 && cd /app && npm prune --omit=dev --no-audit --no-fund

FROM node:24-slim
ENV NODE_ENV=production \
    MEDUSA_DISABLE_TELEMETRY=true \
    PORT=8080 \
    XDG_CONFIG_HOME=/tmp/.config \
    PATH=/app/node_modules/.bin:$PATH
# Dependencies (hoisted by the npm workspace) and the built server (.medusa/server).
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/apps/backend/.medusa/server /app/apps/backend/.medusa/server
WORKDIR /app/apps/backend/.medusa/server
# Local files (no bucket) are written to static/: writable by the app, or a volume there.
RUN mkdir -p static && chown node:node static
USER node
EXPOSE 8080
# Migrations: shipo.toml runs "medusa db:migrate" before each version goes live.
CMD ["medusa", "start"]
