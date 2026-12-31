'use strict';

module.exports = ({ env }) => {
  const allowedOrigins = env(
    'CORS_ORIGINS',
    'http://localhost:3000,http://127.0.0.1:3000,https://atelier-nord-ecommerce.vercel.app',
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': ["'self'", 'https:', 'http:', 'ws:', 'wss:'],
            'img-src': [
              "'self'",
              'data:',
              'blob:',
              'market-assets.strapi.io',
              ...allowedOrigins,
            ],
            'media-src': [
              "'self'",
              'data:',
              'blob:',
              ...allowedOrigins,
            ],
            upgradeInsecureRequests: null,
          },
        },
        frameguard: { action: 'sameorigin' },
        hsts: {
          maxAge: 31536000,
          includeSubDomains: true,
        },
      },
    },
    {
      name: 'strapi::cors',
      config: {
        origin: allowedOrigins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
        headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'X-Requested-With'],
        credentials: true,
        maxAge: 86400,
      },
    },
    'strapi::poweredBy',
    'strapi::query',
    {
      name: 'strapi::body',
      config: {
        formLimit: '10mb',
        jsonLimit: '5mb',
        textLimit: '2mb',
        formidable: {
          maxFileSize: env.int('UPLOAD_SIZE_LIMIT', 10 * 1024 * 1024),
        },
      },
    },
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};
