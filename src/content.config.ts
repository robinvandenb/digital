import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Guides at /gids/<slug>. One Markdown file per guide in src/content/gidsen.
const gidsen = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/gidsen' }),
  schema: z.object({
    /** <title> tag, ideally under 60 characters. */
    title: z.string(),
    /** Meta description, ideally under 160 characters. */
    description: z.string(),
    heading: z.string(),
    intro: z.string(),
    /** Short label used in lists and breadcrumbs. */
    label: z.string(),
    order: z.number(),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  }),
});

export const collections = { gidsen };
