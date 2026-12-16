# medusa

[Medusa 2](https://medusajs.com) (2.24.2), headless commerce with its admin dashboard, ready for
Shipo: the official starter (`npx create-medusa-app`, a Turborepo workspace with the backend in
`apps/backend`) with Postgres, Redis, S3 files, a server and a worker from one Dockerfile.
`npm run` scripts and the project layout are described in `AGENTS.md`.

The first migration also runs the starter's seed script (`apps/backend/src/migration-scripts/
initial-data-seed.ts`): a store, regions (Europe, EUR), a sales channel, a publishable API key, a
stock location and 4 demo products (T-shirts, sweatshirt…; no personal data). Delete that file
before the first deploy if you want an empty store.

## Deploy

```sh
# the web service: API, admin dashboard at /app
shipo init my-shop --service web
shipo db add postgres                      # gives DATABASE_URL
shipo db add redis                         # gives REDIS_URL
shipo bucket add media --public            # gives S3_*: product images go to the bucket
shipo bucket link media
shipo env set JWT_SECRET="$(openssl rand -hex 32)" COOKIE_SECRET="$(openssl rand -hex 32)" \
  PUBLIC_URL='${{web.PUBLIC_URL}}' MEDUSA_WORKER_MODE=server
shipo up
```

`shipo.toml` runs `medusa db:migrate` before each version takes traffic (if it fails, the previous
version keeps serving), checks `/health` and gives the service 1 GB of memory.

### The worker

Jobs, subscribers (e-mails, search index…) and scheduled workflows run in a second service, on the
same image (`--image-from web`: each new version of web is deployed to it too):

```sh
shipo init my-shop --service worker --worker --start "medusa start"
shipo set image-from=web memory=1GB
shipo db link postgres
shipo db link redis
shipo bucket link media
shipo env set MEDUSA_WORKER_MODE=worker JWT_SECRET='${{web.JWT_SECRET}}' \
  COOKIE_SECRET='${{web.COOKIE_SECRET}}' PUBLIC_URL='${{web.PUBLIC_URL}}'
shipo redeploy
shipo init my-shop --service web           # link this folder back to web, for shipo up
```

Without a worker, set `MEDUSA_WORKER_MODE=shared` on web: one process does both (fine to start).
Server and worker share their work through Redis: without `REDIS_URL` Medusa falls back to
in-memory modules, which only works with `shared` and a single instance.

## Variables

| Variable | |
|---|---|
| `DATABASE_URL` | Postgres, from `shipo db add postgres` |
| `REDIS_URL` | Redis, from `shipo db add redis`: events, workflows, locks, cache |
| `JWT_SECRET`, `COOKIE_SECRET` | secrets: long random strings, the same on web and worker |
| `PUBLIC_URL` | the public address of web: file links and the default CORS origin |
| `MEDUSA_WORKER_MODE` | `server` (web), `worker` (worker), or `shared` (both in one) |
| `STORE_CORS` | a storefront on another address: its origin(s), comma-separated (default `PUBLIC_URL`) |
| `ADMIN_CORS`, `AUTH_CORS` | optional, default `PUBLIC_URL` (the admin is served by web itself) |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from `shipo bucket link`: uploaded files go to the bucket, which must be public |
| `S3_PUBLIC_URL` | optional: the address files are served from (default `S3_ENDPOINT/S3_BUCKET`) |
| `PORT` | given by Shipo (8080) |

Without a bucket, files are written to `static/` next to the server
(`/app/apps/backend/.medusa/server/static`, served at `/static`): add a volume there, or they are
lost at each deploy. Apart from that folder, Medusa runs with a read-only root filesystem.

## The first admin

```sh
shipo ssh -- medusa user -e you@example.com -p 'a-long-password'
```

Then sign in at `PUBLIC_URL/app`. A storefront calls the Store API with the publishable API key
listed in the admin (Settings, Publishable API Keys).

## Change the code

```sh
npm ci
cp apps/backend/.env.template apps/backend/.env     # a local Postgres URL (Redis optional)
cd apps/backend && npx medusa db:migrate && npm run dev   # http://localhost:9000/app
shipo up
```

Custom modules, API routes, workflows and admin widgets go in `apps/backend/src` (see `AGENTS.md`).
A module with new data models needs its migration: `npx medusa db:generate <module>`, committed;
`shipo up` applies it with `medusa db:migrate`.
