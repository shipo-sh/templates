# migrate

A pre-deploy command (database migration) and settings in `shipo.toml`.

```sh
shipo init myproject --service migrate
shipo db add postgres
shipo env set APP_VERSION=v1
shipo up
```

Each deploy runs `npm run migrate` with the new version before it takes traffic: if it fails,
the previous version keeps serving.
