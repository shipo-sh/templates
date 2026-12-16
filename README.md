# Shipo templates

Small apps ready to deploy on [Shipo](https://shipo.dev). In a folder: `shipo init PROJECT && shipo up`.

| Template | What it shows |
|---|---|
| `hello-node` | the smallest Node web app, no Dockerfile |
| `hello-python` | Flask + gunicorn, detected automatically |
| `visits` | Node + Postgres (`shipo db add postgres`) |
| `build-env` | a variable used at build time |
| `worker` | a background worker (`shipo init … --worker`) |
| `cron` | a scheduled task (`--cron "*/15 * * * *" --start "node cleanup.js"`) |
| `notes` | a file kept on a volume (`shipo volume add /data`) |
| `wordpress` | WordPress + MySQL + a volume for uploads |
| `strapi` | Strapi 5, headless CMS: Postgres, uploads to a bucket |
| `payload` | Payload 3 (Next.js), headless CMS: Postgres, migrations at start, uploads to a bucket |
| `medusa` | Medusa 2, headless commerce + admin: Postgres, Redis, a worker service |
| `vendure` | Vendure 3, headless commerce + dashboard: Postgres, a worker service |

Apps listen on `$PORT` (8080).

The four starters (`strapi`, `payload`, `medusa`, `vendure`) are the frameworks' official scaffolds with
a Dockerfile; each README lists its variables, how to create the first admin and how to run the worker.

## License

MIT, see [LICENSE](LICENSE).
