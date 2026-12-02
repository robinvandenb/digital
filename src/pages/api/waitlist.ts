import type { APIRoute } from 'astro';
import { BASEROW_WAITLIST_TABLE_ID } from 'astro:env/server';
import { createRow, BaserowNotConfiguredError } from '../../lib/baserow';
import { json, readJsonObject } from '../../lib/http';
import { rejectBots } from '../../lib/protect';

export const prerender = false;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SOURCES = new Set(['hero', 'slot', 'gids']);

export const POST: APIRoute = async ({ request }) => {
  const blocked = await rejectBots(request);
  if (blocked) return blocked;

  const body = await readJsonObject(request);
  if (!body) return json({ error: 'invalid_request' }, 400);

  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === 'string' && body.website.trim() !== '') return json({ ok: true });

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return json({ error: 'invalid_email' }, 422);

  const source = typeof body.source === 'string' && SOURCES.has(body.source) ? body.source : 'onbekend';

  try {
    await createRow(BASEROW_WAITLIST_TABLE_ID, {
      'E-mail': email,
      Bron: source,
      'Ingeschreven op': new Date().toISOString(),
    });
    return json({ ok: true });
  } catch (error) {
    console.error('[api/waitlist]', error);
    const status = error instanceof BaserowNotConfiguredError ? 503 : 502;
    return json({ error: 'not_saved' }, status);
  }
};
