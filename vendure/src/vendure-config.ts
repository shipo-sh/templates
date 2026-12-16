import {
    dummyPaymentHandler,
    DefaultJobQueuePlugin,
    DefaultSchedulerPlugin,
    DefaultSearchPlugin,
    VendureConfig,
} from '@vendure/core';
import { defaultEmailHandlers, EmailPlugin, FileBasedTemplateLoader } from '@vendure/email-plugin';
import { AssetServerPlugin, configureS3AssetStorage } from '@vendure/asset-server-plugin';
import { DashboardPlugin } from '@vendure/dashboard/plugin';
import { GraphiqlPlugin } from '@vendure/graphiql-plugin';
import 'dotenv/config';
import os from 'os';
import path from 'path';

const IS_DEV = process.env.APP_ENV === 'dev';
// PORT wins because hosting platforms inject it into the environment at runtime, and that
// must take precedence over any value baked into the .env file at scaffold time.
const serverPort = +process.env.PORT || +process.env.VENDURE_SERVER_PORT || 3000;
// The public address of this service (Shipo sets PUBLIC_URL): asset and e-mail links use it.
const publicUrl = (process.env.PUBLIC_URL || `http://localhost:${serverPort}`).replace(/\/$/, '');
// Product images: a Shipo bucket (S3_* variables) if there is one, else ASSETS_DIR (a volume).
const s3 = Boolean(process.env.S3_BUCKET);

export const config: VendureConfig = {
    apiOptions: {
        port: serverPort,
        adminApiPath: 'admin-api',
        shopApiPath: 'shop-api',
        trustProxy: IS_DEV ? false : 1,
        // Which browser origins may make credentialed requests to the Shop and Admin APIs.
        // In dev any origin is reflected, so a storefront on any port works. In production set
        // CORS_ORIGINS to a comma-separated list of the origins you serve, for example
        // "https://example.com,https://admin.example.com". An unset value blocks all
        // cross-origin browser requests, which is the safe default.
        cors: {
            origin: IS_DEV ? true : (process.env.CORS_ORIGINS?.split(',').map(o => o.trim()).filter(Boolean) ?? []),
            credentials: true,
        },
    },
    authOptions: {
        tokenMethod: ['bearer', 'cookie'],
        superadminCredentials: {
            identifier: process.env.SUPERADMIN_USERNAME,
            password: process.env.SUPERADMIN_PASSWORD,
        },
        cookieOptions: {
          secret: process.env.COOKIE_SECRET,
        },
    },
    dbConnectionOptions: {
        type: 'postgres',
        // Shipo gives DATABASE_URL; the DB_* variables are used when it is absent (local dev).
        url: process.env.DATABASE_URL,
        // See the README.md "Migrations" section for an explanation of
        // the `synchronize` and `migrations` options.
        synchronize: false,
        migrations: [path.join(__dirname, './migrations/*.+(js|ts)')],
        logging: false,
        database: process.env.DB_NAME,
        schema: process.env.DB_SCHEMA,
        host: process.env.DB_HOST,
        port: +process.env.DB_PORT,
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
    },
    paymentOptions: {
        paymentMethodHandlers: [dummyPaymentHandler],
    },
    // When adding or altering custom field definitions, the database will
    // need to be updated. See the "Migrations" section in README.md.
    customFields: {},
    plugins: [
        GraphiqlPlugin.init(),
        AssetServerPlugin.init({
            route: 'assets',
            // With a bucket, files and resized copies go to S3; this folder is then only created
            // (empty) by the plugin, so it is put in /tmp to keep the root filesystem read-only.
            assetUploadDir:
                process.env.ASSETS_DIR ||
                (s3 ? path.join(os.tmpdir(), 'vendure-assets') : path.join(__dirname, '../static/assets')),
            // For local dev, the correct value for assetUrlPrefix is guessed;
            // in production it is the public address of this service.
            assetUrlPrefix: IS_DEV ? undefined : `${publicUrl}/assets/`,
            storageStrategyFactory: s3
                ? configureS3AssetStorage({
                      bucket: process.env.S3_BUCKET!,
                      credentials: {
                          accessKeyId: process.env.S3_ACCESS_KEY_ID!,
                          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
                      },
                      nativeS3Configuration: {
                          endpoint: process.env.S3_ENDPOINT,
                          region: process.env.S3_REGION,
                          forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
                      },
                  })
                : undefined,
        }),
        DefaultSchedulerPlugin.init(),
        DefaultJobQueuePlugin.init({ useDatabaseForBuffer: true }),
        DefaultSearchPlugin.init({ bufferUpdates: false, indexStockStatus: true }),
        EmailPlugin.init({
            // In dev mode, emails are written to disk instead of being sent, and the dev mailbox
            // at /mailbox lists and serves all of them without authentication.
            ...(IS_DEV ? {
                devMode: true,
                outputPath: path.join(__dirname, '../static/email/test-emails'),
                route: 'mailbox',
            } : {
                // SMTP_URL (e.g. smtps://user:password@smtp.example.com:465) sends the e-mails;
                // without it none is sent (the root filesystem is read-only, nothing is written).
                transport: process.env.SMTP_URL
                    ? { type: 'smtp', url: process.env.SMTP_URL }
                    : { type: 'none' },
            }),
            handlers: defaultEmailHandlers,
            templateLoader: new FileBasedTemplateLoader(path.join(__dirname, '../static/email/templates')),
            globalTemplateVars: {
                // The following variables will change depending on your storefront implementation.
                // No storefront was created, so port 3001 is only a placeholder:
                // nothing is listening on it until you point these at your own storefront.
                fromAddress: process.env.EMAIL_FROM || '"example" <noreply@example.com>',
                verifyEmailAddressUrl: 'http://localhost:3001/verify',
                passwordResetUrl: 'http://localhost:3001/reset-password',
                changeEmailAddressUrl: 'http://localhost:3001/account/verify-email',
                // The URL of the password reset page of the Vendure Dashboard.
                adminPasswordResetUrl: `${publicUrl}/dashboard/reset-password`
            },
        }),
        DashboardPlugin.init({
            route: 'dashboard',
            appDir: IS_DEV
                ? path.join(__dirname, '../dist/dashboard')
                : path.join(__dirname, 'dashboard'),
        }),
    ],
};
