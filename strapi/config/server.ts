import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 8080),
  // The public address (Shipo sets it): links in the admin panel and in e-mails use it.
  url: env('PUBLIC_URL', ''),
  // Behind Shipo's HTTPS proxy: trust X-Forwarded-* so secure cookies work.
  proxy: { koa: env.bool('IS_PROXIED', true) },
  app: {
    keys: env.array('APP_KEYS')!,
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});

export default config;
