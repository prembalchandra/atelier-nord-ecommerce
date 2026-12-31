'use strict';

module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  url: env('PUBLIC_URL', env('RENDER_EXTERNAL_URL', `http://localhost:${env.int('PORT', 1337)}`)),
  proxy: env.bool('PROXY_ENABLED', true),
  app: {
    keys: env.array('APP_KEYS', ['devKey1', 'devKey2', 'devKey3', 'devKey4']),
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});
