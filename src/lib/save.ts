import { createRow, BaserowNotConfiguredError } from './baserow';
import { json } from './http';

/** Stores a form submission in Baserow and returns the API response for the visitor. */
export async function saveSubmission({
  form,
  tableId,
  fields,
}: {
  form: string;
  tableId: number | undefined;
  fields: Record<string, string>;
}): Promise<Response> {
  try {
    await createRow(tableId, fields);
    return json({ ok: true });
  } catch (error) {
    console.error(`[api/${form}] Baserow save failed`, error);
    const status = error instanceof BaserowNotConfiguredError ? 503 : 502;
    return json({ error: 'not_saved' }, status);
  }
}
