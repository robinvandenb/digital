import type { APIRoute } from 'astro';
import { BASEROW_CONTACT_TABLE_ID } from 'astro:env/server';
import { createRow, BaserowNotConfiguredError } from '../../lib/baserow';
import { json, readJsonObject } from '../../lib/http';
import { rejectBots } from '../../lib/protect';

export const prerender = false;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export const POST: APIRoute = async ({ request }) => {
  const blocked = await rejectBots(request);
  if (blocked) return blocked;

  const body = await readJsonObject(request, 16_000);
  if (!body) return json({ error: 'invalid_request' }, 400);

  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === 'string' && body.website.trim() !== '') return json({ ok: true });

  const name = text(body.name, 100);
  const company = text(body.company, 100);
  const message = text(body.message, 5000);
  const email = text(body.email, 254).toLowerCase();

  if (!name) return json({ error: 'invalid_name' }, 422);
  if (!EMAIL_PATTERN.test(email)) return json({ error: 'invalid_email' }, 422);
  if (message.length < 10) return json({ error: 'invalid_message' }, 422);

  try {
    await createRow(BASEROW_CONTACT_TABLE_ID, {
      Naam: name,
      'E-mail': email,
      Bedrijf: company,
      Bericht: message,
      'Verstuurd op': new Date().toISOString(),
    });
    return json({ ok: true });
  } catch (error) {
    console.error('[api/contact]', error);
    const status = error instanceof BaserowNotConfiguredError ? 503 : 502;
    return json({ error: 'not_saved' }, status);
  }
};
