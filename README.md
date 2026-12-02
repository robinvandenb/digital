# digital

Website built with [Astro](https://astro.build).

## Getting started

Requires Node.js 22 (see `.nvmrc`).

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:4321.

## Commands

| Command           | Action                                          |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Start the local dev server                      |
| `npm run build`   | Build the production site to `./dist/`          |
| `npm run preview` | Preview the production build locally            |
| `npm run check`   | Type-check `.astro` and TypeScript files        |

## Project structure

```text
public/              Static assets served as-is (favicon, images)
src/
  components/        Page sections (Header, Hero, Survey, Faq, ...)
  layouts/           Shared page layout (fonts, analytics)
  pages/             File-based routes; each file becomes a page
  scripts/forms.ts   Client-side handling for the waitlist forms and survey
  styles/global.css  Colour tokens, fonts and shared styles
astro.config.mjs     Astro configuration
```

## Forms

The waitlist forms and the survey post JSON to the URLs in these environment variables (set them in Vercel → Project → Settings → Environment Variables):

| Variable                   | Payload                                             |
| -------------------------- | --------------------------------------------------- |
| `PUBLIC_WAITLIST_ENDPOINT` | `{ "email": "...", "source": "email-hero-form" }`   |
| `PUBLIC_SURVEY_ENDPOINT`   | `{ "bron": [...], "grootte": "...", "eerst": "..." }` |

While they are unset, the forms show their success message but **nothing is sent or stored**.

## Deployment

Hosted on [Vercel](https://vercel.com). Build settings live in `vercel.json`.

- Pushes to `main` deploy to production.
- Pushes to other branches and pull requests get preview deployments.
- CI (GitHub Actions) also runs a type check and build on every push and pull request.

### Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) is loaded on every page through the `<Analytics />` component in `src/layouts/BaseLayout.astro`. It only collects data once Analytics is enabled for the project in the Vercel dashboard (Project → Analytics → Enable). Nothing is sent during local development.
