// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Set this to your production URL once you have one (used for canonical URLs and sitemaps).
  // site: 'https://example.com',

  // Pages are prerendered to static HTML; only routes that opt out (the form APIs in src/pages/api)
  // run as Vercel serverless functions.
  // maxDuration caps how long (and so how expensively) a single request can run.
  adapter: vercel({ maxDuration: 10 }),

  env: {
    schema: {
      BASEROW_API_URL: envField.string({
        context: 'server',
        access: 'public',
        default: 'https://api.baserow.io',
      }),
      BASEROW_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      BASEROW_WAITLIST_TABLE_ID: envField.number({ context: 'server', access: 'secret', optional: true }),
      BASEROW_SURVEY_TABLE_ID: envField.number({ context: 'server', access: 'secret', optional: true }),
      BASEROW_CONTACT_TABLE_ID: envField.number({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
