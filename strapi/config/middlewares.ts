import type { Core } from '@strapi/strapi';

// Media stored in an S3 bucket are shown by the admin panel: allow its host in the CSP.
const s3Hosts = (env: Core.Config.Shared.ConfigParams['env']): string[] => {
  const endpoint = env('S3_ENDPOINT', '');
  const bucket = env('S3_BUCKET', '');
  if (!endpoint || !bucket) return [];
  const host = new URL(endpoint).host;
  return [`https://${host}`, `https://${bucket}.${host}`];
};

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...s3Hosts(env)],
          'media-src': ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...s3Hosts(env)],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
