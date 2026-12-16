# syntax=docker/dockerfile:1
# Payload 3 (Next.js) for Shipo: a standalone Next.js server, run as a non-root user.

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

FROM node:24-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=8080
# Files belong to root: the app reads them, never rewrites them (works with a read-only root).
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
# Next.js caches (optimised images, fetch cache) go to /tmp, the one writable place.
RUN ln -s /tmp/next-cache .next/cache
USER node
EXPOSE 8080
# Pending migrations (src/migrations) are applied when Payload starts: the first request,
# which Shipo's healthcheck on /health makes before the version takes traffic.
CMD ["sh", "-c", "mkdir -p /tmp/next-cache && exec node server.js"]
