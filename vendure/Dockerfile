# syntax=docker/dockerfile:1
# Vendure 3 for Shipo: server, worker and dashboard built into one image, run as a non-root user.
# The server (default command) applies pending migrations, then listens on $PORT.
# The worker is a second service of the same image: node dist/index-worker.js

FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN NODE_ENV=production npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080
# Files belong to root: the app reads them, never rewrites them (works with a read-only root).
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/static ./static
USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
