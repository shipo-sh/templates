# payload

[Payload 3](https://payloadcms.com) (3.97.0, Next.js 16), the headless CMS that lives inside a
Next.js app, ready for Shipo: the official blank template (`npx create-payload-app -t blank --db
postgres`) with Postgres, migrations, S3 storage for uploads and a Dockerfile building Next.js'
standalone server. It has a `users` collection (admin accounts) and a `media` collection (uploads).

## Deploy

```sh
shipo init my-cms --service web
shipo db add postgres                      # gives DATABASE_URL
shipo bucket add media --public            # gives S3_*: uploads go to the bucket
shipo bucket link media
shipo env set PAYLOAD_SECRET="$(openssl rand -hex 32)" PUBLIC_URL='${{web.PUBLIC_URL}}'
shipo up
```

`shipo.toml` sets the healthcheck on `/health` and 1 GB of memory. The first call to `/health`
starts Payload, which applies the pending migrations of `src/migrations` (`prodMigrations` in
`src/payload.config.ts`): a new version takes traffic only once its database schema is ready.

## Variables

| Variable | |
|---|---|
| `DATABASE_URL` | Postgres, from `shipo db add postgres` |
| `PAYLOAD_SECRET` | secret: a long random string (signs sessions; keep it) |
| `PUBLIC_URL` | the public address (`${{web.PUBLIC_URL}}`), Payload's `serverURL` |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from `shipo bucket link`: the `media` collection stores its files in the bucket |
| `UPLOADS_DIR` | without a bucket: the folder for uploads, a volume (`shipo volume add /data`, `UPLOADS_DIR=/data/uploads`) |
| `PORT` | given by Shipo (8080) |

Without a bucket and without `UPLOADS_DIR`, uploads fail on a read-only root filesystem (and would
be lost at each deploy anyway). Next.js' own cache goes to `/tmp`.

## The first admin

Open `PUBLIC_URL/admin` right after the first deploy: with no user yet, Payload shows "Create
first user". Or from the terminal, with the same endpoint the page uses:

```sh
curl -X POST "$URL/api/users/first-register" -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"a-long-password"}'
```

It works only while there is no user.

## Change the code

```sh
npm ci
cp .env.example .env              # a local Postgres URL and a secret
npm run dev                       # http://localhost:3000/admin; the schema follows the code (push)
```

Before deploying a change to the collections, write its migration and commit it:

```sh
npm run payload migrate:create my-change     # in src/migrations, listed in src/migrations/index.ts
shipo up
```

After adding a plugin or a custom component, run `npm run generate:importmap` (and
`npm run generate:types` for `src/payload-types.ts`).
