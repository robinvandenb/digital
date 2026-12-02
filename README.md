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
public/              Static assets served as-is (favicon, images, robots.txt)
src/
  layouts/           Shared page layouts
  pages/             File-based routes; each file becomes a page
astro.config.mjs     Astro configuration
```

## Deployment

The site builds to static files in `dist/`, so any static host works. CI (GitHub Actions) runs a type check and build on every push and pull request.
