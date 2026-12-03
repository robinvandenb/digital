# digital

Website built with [Astro](https://astro.build).

## Getting started

Requires Node.js 24 (see `.nvmrc`).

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
public/              Static assets served as-is (images, icons, og.png, web manifest)
src/
  components/        Page sections (Header, Hero, Survey, Faq, ...)
  layouts/           Shared page layout (fonts, analytics)
  pages/             File-based routes; each file becomes a page
  lib/               Baserow client and shared survey definition
  pages/api/         Form endpoints (Vercel functions)
  scripts/forms.ts   Client-side handling for the waitlist forms and survey
  styles/global.css  Colour tokens, fonts and shared styles
astro.config.mjs     Astro configuration
```

## Forms

The two waitlist forms and the survey post JSON to the site's own API routes, which store each entry as a row in Baserow (database **Lade website**):

| Form               | API route           | Baserow table | Columns                                                        |
| ------------------ | ------------------- | ------------- | -------------------------------------------------------------- |
| Waitlist (2×)      | `POST /api/waitlist` | Wachtlijst    | E-mail, Bron (`hero` / `slot`), Ingeschreven op                |
| Survey             | `POST /api/survey`   | Enquête       | Waar zit informatie, Teamgrootte, Eerst digitaal, Ingevuld op  |
| Contact (`/contact`) | `POST /api/contact` | Contact       | Naam, E-mail, Bedrijf, Bericht, Verstuurd op                   |

The routes (`src/pages/api/`) run as a Vercel function; everything else is static. They validate input, drop answers that aren't one of the listed options, and ignore submissions that fill the hidden honeypot field. Column names are fixed in `src/pages/api/waitlist.ts`, `src/pages/api/contact.ts` and `src/lib/survey.ts`; rename a column in Baserow and in the code together.

Set these environment variables in Vercel (Project → Settings → Environment Variables) and in a local `.env` for development:

| Variable                    | Value                                                     |
| --------------------------- | --------------------------------------------------------- |
| `BASEROW_TOKEN`             | A Baserow database token with **create** permission (secret) |
| `BASEROW_WAITLIST_TABLE_ID` | `1358343`                                                 |
| `BASEROW_SURVEY_TABLE_ID`   | `1358344`                                                 |
| `BASEROW_CONTACT_TABLE_ID`  | `1358387`                                                 |
| `BASEROW_API_URL`           | Optional, defaults to `https://api.baserow.io`            |

### Failure alerts

If a submission can't be stored in Baserow (token expired, table ID wrong, Baserow down), `src/lib/save.ts` emails it to the owner via SMTP (`src/lib/alert.ts`), including the error and the full submission, so nothing is lost; the visitor then still sees a success message. Only if that email also fails does the visitor see "Dat lukte niet…". Configure in Vercel (all secret except the port):

| Variable | Example |
| --- | --- |
| `ALERT_SMTP_HOST` | SMTP server of the sending mailbox |
| `ALERT_SMTP_PORT` | `587` (STARTTLS, default) or `465` (TLS) |
| `ALERT_SMTP_USER` / `ALERT_SMTP_PASS` | SMTP login (use an app password) |
| `ALERT_EMAIL_TO` | where alerts go |
| `ALERT_EMAIL_FROM` | optional; defaults to the SMTP user |

New-entry notifications (every sign-up, survey and contact message) are separate: a Baserow automation ("Lade website: meldingen") emails them.

### Bot and abuse protection

Layered so that cheap checks run first and blocked traffic costs as little as possible:

1. **Vercel Firewall (edge, before the function runs, so blocked requests aren't billed as invocations).**
   - *In `vercel.json` (deployed with the code):* any request to `/api/*` without the `x-is-human` header that the BotID script adds is denied. This also stops crawlers and plain `curl`/script traffic, and every non-POST request (BotID only tags the form POSTs).
   - *Rate limit (set in the dashboard, Project → Firewall → Rules):* max 5 requests per minute per IP on paths starting with `/api/`. `vercel.json` can't express rate limits.
2. **Vercel BotID (in the function).** `src/scripts/forms.ts` loads the invisible BotID check in the browser; `rejectBots()` in `src/lib/protect.ts` rejects bots with a 403 before the body is read or Baserow is called. In local development BotID always answers "human".
3. **Honeypot and validation.** A hidden `website` field that only bots fill in, plus strict validation of every field.
4. **`maxDuration: 10`** on the function, so no single request can run (and bill) long.

Without the Baserow variables, the forms show an error ("Dat lukte niet…") and keep what the visitor typed; nothing is lost silently.

## Consent and measurement

Measurement is opt-in. `src/components/ConsentBanner.astro` asks once ("Ja, prima" / "Liever niet"); the choice is stored in `localStorage` under `lade-consent` (no cookies). Browsers sending Global Privacy Control see the banner with an extra note; nothing is measured until they choose, and an explicit "Ja" overrides the signal. "Privacyvoorkeuren" in the footer (and on `/privacy`) reopens the banner.

Only after "Ja" does `src/scripts/consent.ts` load Vercel Web Analytics (page views and the custom events below) and Speed Insights (Core Web Vitals: LCP, INP, CLS, FCP, TTFB). Withdrawing consent stops sending immediately through `beforeSend`. To ask everyone again (e.g. after adding a new kind of measurement), bump `VERSION` in `consent.ts`. BotID is security, not measurement, and always runs.

## Analytics events

With consent, Vercel Web Analytics (Pro) records these custom events via `src/scripts/analytics.ts`. They never contain what a visitor typed; Vercel adds the page itself. Max 2 properties per event.

| Event | Fired when | Properties |
| --- | --- | --- |
| `CTA Click` | an element with `data-track="CTA Click"` is clicked (header "Schrijf je in") | `label`, `area` |
| `Navigation Click` | any other internal link | `target` (page or section), `area` |
| `Guide Click` | any link to `/gids/<slug>` | `guide`, `area` |
| `Outbound Click` | any link to another site | `host`, `area` |
| `Form Start` | first focus or change in a form | `form` (waitlist, survey, contact), `source` |
| `Waitlist Signup` | waitlist saved | `source` (hero, slot, gids) |
| `Survey Submitted` | survey saved | `grootte`, `eerst` |
| `Contact Submitted` | contact message saved | none |
| `Form Error` | validation or server error | `form`, `reason` (validation, server) |

`area` comes from the nearest `data-track-area` attribute (header, footer, breadcrumb, guide, lees-ook, overview, privacy, 404; otherwise `content`). To track a new button, add `data-track="Event Name"` and optionally `data-track-label`.

## SEO and AI search (GEO)

- **Copy in one place:** `src/lib/content.ts` holds the FAQ, steps, capabilities and key facts used by the page, the structured data and `/llms.txt`. Change text there.
- **Head tags** (`src/layouts/BaseLayout.astro`): title, description, canonical URL, `hreflang`, Open Graph / Twitter cards with `/og.png`, icons, font preloads.
- **Structured data** (`src/lib/schema.ts`): Organization, WebSite, Service, HowTo, FAQPage, WebPage/ContactPage and breadcrumbs as JSON-LD.
- **Crawl files:** `/robots.txt` (everyone welcome incl. AI crawlers, `/api/` excluded), `/sitemap.xml` (add new pages to `src/pages/sitemap.xml.ts`), `/llms.txt` (plain-text summary for AI assistants).
- **Guides** (`/gids`): one Markdown file per guide in `src/content/gidsen/` (frontmatter: title, description, heading, intro, label, order, dates, FAQ). New files appear automatically on `/gids`, in the sitemap, `llms.txt` and the "Lees ook" links, with Article, FAQPage and breadcrumb structured data.
- **URLs:** no trailing slashes (`/privacy/` redirects to `/privacy`); unknown URLs get the static `404.html` without invoking the function.
- **Speed:** CSS is inlined and the two main fonts are preloaded.

## Security headers

Set in `vercel.json` for every response: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` (HSTS comes from Vercel). On `lade.be` a strict Content-Security-Policy applies (scripts, styles, fonts, images and requests only from the site itself; inline styles allowed because Astro inlines CSS). Preview URLs get no CSP so the Vercel toolbar keeps working. Adding a third-party script or embed means adding its origin to the CSP.

## Deployment

Hosted on [Vercel](https://vercel.com) with the `@astrojs/vercel` adapter. Build settings and the edge deny rule live in `vercel.json`; functions are pinned to Frankfurt (`fra1`). `vercel.json` uses `routes`, so `cleanUrls`/`rewrites`/`redirects`/`headers` can't be added there; express them as `routes` entries instead.

- Pushes to `main` deploy to production.
- Pushes to other branches and pull requests get preview deployments.
- CI (GitHub Actions) also runs a type check and build on every push and pull request.

### Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) is loaded on every page through the `<Analytics />` component in `src/layouts/BaseLayout.astro`. It only collects data once Analytics is enabled for the project in the Vercel dashboard (Project → Analytics → Enable). Nothing is sent during local development.
