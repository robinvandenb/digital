// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://lade.be',
  // One URL per page (/privacy, not /privacy/), so search engines don't see duplicates.
  trailingSlash: 'never',
  // Inline the (small) stylesheet: one render-blocking request less, faster first paint.
  build: { inlineStylesheets: 'always' },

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
      // Failure alerts (src/lib/alert.ts): any SMTP server, e.g. the mailbox of the alert address.
      ALERT_SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      ALERT_SMTP_PORT: envField.number({ context: 'server', access: 'secret', default: 587 }),
      ALERT_SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      ALERT_SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      ALERT_EMAIL_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      ALERT_EMAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
