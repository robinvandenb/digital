import type { APIRoute } from 'astro';
import { BASEROW_SURVEY_TABLE_ID } from 'astro:env/server';
import { saveSubmission } from '../../lib/save';
import { json, readJsonObject } from '../../lib/http';
import { rejectBots } from '../../lib/protect';
import { surveyQuestions } from '../../lib/survey';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const blocked = await rejectBots(request);
  if (blocked) return blocked;

  const body = await readJsonObject(request);
  if (!body) return json({ error: 'invalid_request' }, 400);

  if (typeof body.website === 'string' && body.website.trim() !== '') return json({ ok: true });

  // Keep only answers that are one of the known options; store each question as plain text.
  const row: Record<string, string> = {};
  let answered = 0;
  for (const question of surveyQuestions) {
    const raw = body[question.name];
    const values = (Array.isArray(raw) ? raw : [raw]).filter(
      (value): value is string => typeof value === 'string' && question.options.includes(value),
    );
    const unique = [...new Set(question.type === 'radio' ? values.slice(0, 1) : values)];
    if (unique.length) answered++;
    row[question.field] = unique.join(', ');
  }

  if (answered === 0) return json({ error: 'no_answers' }, 422);

  return saveSubmission({
    form: 'survey',
    table: 'Enquête',
    tableId: BASEROW_SURVEY_TABLE_ID,
    fields: { ...row, 'Ingevuld op': new Date().toISOString() },
  });
};
