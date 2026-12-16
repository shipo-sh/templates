import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

// The public address of this service (Shipo sets PUBLIC_URL): admin, CORS and file links use it.
const publicUrl = process.env.PUBLIC_URL || 'http://localhost:9000'
const redisUrl = process.env.REDIS_URL
const s3 = Boolean(process.env.S3_BUCKET)

// "server" serves the API and the admin; "worker" runs jobs, subscribers and workflows
// (a second Shipo service of the same image, MEDUSA_WORKER_MODE=worker); "shared" does both.
const workerMode = (process.env.MEDUSA_WORKER_MODE || 'shared') as 'shared' | 'worker' | 'server'

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Postgres inside the Shipo cluster: no TLS.
    databaseDriverOptions: { ssl: false },
    redisUrl,
    workerMode,
    http: {
      storeCors: process.env.STORE_CORS || publicUrl,
      adminCors: process.env.ADMIN_CORS || publicUrl,
      authCors: process.env.AUTH_CORS || publicUrl,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  admin: {
    // The worker serves no admin panel.
    disable: process.env.DISABLE_MEDUSA_ADMIN === 'true' || workerMode === 'worker',
    backendUrl: process.env.MEDUSA_BACKEND_URL || '/',
  },
  modules: [
    // Redis (shipo db add redis): events, workflows, locks and cache shared by server and worker.
    ...(redisUrl
      ? [
          { resolve: '@medusajs/medusa/event-bus-redis', options: { redisUrl } },
          { resolve: '@medusajs/medusa/workflow-engine-redis', options: { redis: { redisUrl } } },
          {
            resolve: '@medusajs/medusa/locking',
            options: {
              providers: [
                { resolve: '@medusajs/medusa/locking-redis', id: 'locking-redis', is_default: true, options: { redisUrl } },
              ],
            },
          },
          {
            resolve: '@medusajs/medusa/caching',
            options: {
              providers: [
                { resolve: '@medusajs/caching-redis', id: 'caching-redis', is_default: true, options: { redisUrl } },
              ],
            },
          },
        ]
      : []),
    // Files: a Shipo bucket (S3_* variables) if there is one; otherwise the static/ folder.
    {
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          s3
            ? {
                resolve: '@medusajs/medusa/file-s3',
                id: 's3',
                options: {
                  file_url:
                    process.env.S3_PUBLIC_URL ||
                    `${(process.env.S3_ENDPOINT || '').replace(/\/$/, '')}/${process.env.S3_BUCKET}`,
                  access_key_id: process.env.S3_ACCESS_KEY_ID,
                  secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
                  region: process.env.S3_REGION,
                  bucket: process.env.S3_BUCKET,
                  endpoint: process.env.S3_ENDPOINT,
                  additional_client_config: { forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true' },
                },
              }
            : {
                resolve: '@medusajs/medusa/file-local',
                id: 'local',
                options: { backend_url: `${publicUrl}/static` },
              },
        ],
      },
    },
  ],
})
