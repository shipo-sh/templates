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

Apps listen on `$PORT` (8080).

## License

MIT, see [LICENSE](LICENSE).
