# syntax=docker/dockerfile:1
# Strapi 5 for Shipo: build the admin panel and the TypeScript, then run as a non-root user.

FROM node:24-slim AS build
WORKDIR /app
ENV STRAPI_TELEMETRY_DISABLED=true
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV NODE_ENV=production
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080 \
    STRAPI_TELEMETRY_DISABLED=true \
    XDG_CONFIG_HOME=/tmp/.config
# Files belong to root: the app reads them, never rewrites them (works with a read-only root).
COPY --from=build /app ./
# Local uploads (without a bucket) go to public/uploads: writable by the app, or a volume.
RUN chown node:node public/uploads
USER node
EXPOSE 8080
# Strapi applies its schema to the database at start: no separate migration step.
CMD ["node_modules/.bin/strapi", "start"]
