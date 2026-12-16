# strapi

[Strapi 5](https://strapi.io) (5.67.0), the headless CMS, ready for Shipo: the official TypeScript
scaffold (`npx create-strapi-app --ts --dbclient postgres --no-example`) with Postgres, an S3 upload
provider and a Dockerfile. The content model is empty: you add content types in the admin panel
(locally, in `npm run develop`) and they are saved as code in `src/api`.

## Deploy

```sh
shipo init my-cms --service web
shipo db add postgres                      # gives DATABASE_URL
shipo bucket add media --public            # gives S3_*: uploads go to the bucket
shipo bucket link media
shipo env set PUBLIC_URL='${{web.PUBLIC_URL}}' \
  APP_KEYS="$(openssl rand -base64 24),$(openssl rand -base64 24)" \
  API_TOKEN_SALT="$(openssl rand -base64 24)" ADMIN_JWT_SECRET="$(openssl rand -base64 24)" \
  TRANSFER_TOKEN_SALT="$(openssl rand -base64 24)" JWT_SECRET="$(openssl rand -base64 24)" \
  ENCRYPTION_KEY="$(openssl rand -base64 24)"
shipo up
```

Strapi creates and updates its tables when it starts: there is no migration step. `shipo.toml`
sets the healthcheck (`/_health`) and 1 GB of memory.

## Variables

| Variable | |
|---|---|
| `DATABASE_URL` | Postgres, from `shipo db add postgres` |
| `PUBLIC_URL` | the public address (`${{web.PUBLIC_URL}}`): links in the admin panel and e-mails |
| `APP_KEYS` | secret: two or more random strings, comma-separated (session cookies) |
| `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | secrets: random strings. Keep them: changing them signs everyone out, and a new `ENCRYPTION_KEY` makes stored encrypted tokens unreadable |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from `shipo bucket link`: uploads go to the bucket (it must be public for the files' URLs to open) |
| `S3_PUBLIC_URL` | optional: the address files are served from (a CDN), instead of the bucket's |
| `PORT` | given by Shipo (8080) |

Without a bucket, uploads are written to `public/uploads` in the image: add a volume there
(`shipo volume add /app/public/uploads`), or they are lost at each deploy. Apart from that folder,
Strapi runs with a read-only root filesystem.

## The first admin

Open `PUBLIC_URL/admin` right after the first deploy: the first visitor creates the admin account.
Or from the terminal (before anyone opens the page), in a shell of the running instance:

```sh
shipo ssh
node_modules/.bin/strapi admin:create-user --firstname=Admin --email=you@example.com --password='A-long-Password-1'
# 8+ characters with a lowercase letter, an uppercase letter and a number
```

The command first tries to recompile the TypeScript into `dist/` and prints `EACCES` errors (the
image's files are read-only for the app): they are harmless, the admin is created. Always give
`--password`: without a terminal, Strapi creates the account without one.

## Change the code

```sh
npm ci
cp .env.example .env         # a local Postgres URL and any secrets
npm run develop              # http://localhost:8080/admin: content types, plugins…
shipo up                     # build the image and deploy it
```

In production the content-type builder is read-only (Strapi's rule): change the model locally,
commit, `shipo up`.
