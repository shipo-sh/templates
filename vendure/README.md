# vendure

[Vendure 3](https://vendure.io) (3.8.3), headless commerce on NestJS and GraphQL, with its React
dashboard, ready for Shipo: the official scaffold (`npx @vendure/create --ci --db postgres`) with
the initial migration, S3 storage for product images and one Dockerfile for the server and the
worker. Custom code goes in `src/plugins` (see `AGENTS.md`). Vendure is GPL-3.0 licensed.

The store starts empty (no demo products): the default channel, zones and tax settings are created at
the first start.

## Deploy

```sh
# the web service: Shop API, Admin API, dashboard at /dashboard
shipo init my-shop --service web
shipo db add postgres                      # gives DATABASE_URL
shipo bucket add assets --public           # gives S3_*: product images go to the bucket
shipo bucket link assets
shipo env set COOKIE_SECRET="$(openssl rand -hex 32)" PUBLIC_URL='${{web.PUBLIC_URL}}' \
  SUPERADMIN_USERNAME=superadmin SUPERADMIN_PASSWORD="$(openssl rand -base64 18)"
shipo up
```

The server applies pending migrations (`src/migrations`) when it starts, then listens on `$PORT`.
`shipo.toml` sets the healthcheck (`/health`) and 1 GB of memory.

### The worker

Vendure's job queue (search index, e-mails, image processing, imports) is run by the worker, a
second service on the same image (`--image-from web`: each new version of web is deployed to it):

```sh
shipo init my-shop --service worker --worker --start "node dist/index-worker.js"
shipo set image-from=web memory=512MB
shipo db link postgres
shipo bucket link assets
shipo env set COOKIE_SECRET='${{web.COOKIE_SECRET}}' PUBLIC_URL='${{web.PUBLIC_URL}}' \
  SUPERADMIN_USERNAME='${{web.SUPERADMIN_USERNAME}}' SUPERADMIN_PASSWORD='${{web.SUPERADMIN_PASSWORD}}'
shipo redeploy
shipo init my-shop --service web           # link this folder back to web, for shipo up
```

The queue lives in Postgres (`DefaultJobQueuePlugin`): no Redis needed. Without a worker, jobs
wait in the queue: products are not indexed for search and no e-mail is sent.

## Variables

| Variable | |
|---|---|
| `DATABASE_URL` | Postgres, from `shipo db add postgres` |
| `COOKIE_SECRET` | secret: a long random string (signs session cookies) |
| `SUPERADMIN_USERNAME`, `SUPERADMIN_PASSWORD` | the superadmin, created at the first start (see below) |
| `PUBLIC_URL` | the public address of web: image URLs and dashboard links in e-mails |
| `CORS_ORIGINS` | storefronts on other addresses, comma-separated (the dashboard needs none) |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from `shipo bucket link`: images and their resized copies go to the bucket |
| `ASSETS_DIR` | without a bucket: the folder for images, a volume (`shipo volume add /data`, `ASSETS_DIR=/data/assets`); only web serves them, so with a volume e-mails and imports in the worker cannot read them: prefer the bucket |
| `SMTP_URL` | e.g. `smtps://user:password@smtp.example.com:465`: without it, no e-mail is sent |
| `EMAIL_FROM` | the sender, e.g. `"My shop" <noreply@example.com>` |
| `PORT` | given by Shipo (8080) |
| `APP_ENV` | `dev` only on your machine (open CORS, e-mails to files); never in production |

With a bucket, Vendure runs with a read-only root filesystem (it writes temporary files to `/tmp`).

## The first admin

At the first start, with an empty database, Vendure creates the superadmin from
`SUPERADMIN_USERNAME` and `SUPERADMIN_PASSWORD`: sign in at `PUBLIC_URL/dashboard` with them. Later
changes to these variables do nothing: change the password in the dashboard (Settings,
Administrators), and add the other administrators there.

## Change the code

```sh
npm ci
cp .env.example .env               # APP_ENV=dev, a local Postgres
npm run dev                        # server, worker and dashboard; http://localhost:3000/dashboard
```

Adding custom fields or entities changes the schema: generate a migration, commit it, deploy
(the server applies it at start):

```sh
npx vendure migrate                # writes src/migrations/<timestamp>-<name>.ts
shipo up
```
