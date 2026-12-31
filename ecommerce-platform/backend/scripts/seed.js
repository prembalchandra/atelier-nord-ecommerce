'use strict';

/**
 * Standalone seed trigger script.
 * Usage: npm run seed (starts Strapi headless context and seeds empty DB).
 */
const { createStrapi } = require('@strapi/strapi');

async function main() {
  const app = await createStrapi({ distDir: './dist' }).load();
  console.log('[seed] Completed via Strapi bootstrap hooks.');
  await app.destroy();
  process.exit(0);
}

main().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
