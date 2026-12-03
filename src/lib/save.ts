import { createRow, BaserowNotConfiguredError } from './baserow';
import { sendFailureAlert } from './alert';
import { json } from './http';

/**
 * Stores a form submission in Baserow. If that fails, the submission is emailed to the
 * site owner instead (with the error), so it is never lost; the visitor then still gets a
 * success response. Only when both fail does the visitor see an error.
 */
export async function saveSubmission({
  form,
  table,
  tableId,
  fields,
}: {
  form: string;
  table: string;
  tableId: number | undefined;
  fields: Record<string, string>;
}): Promise<Response> {
  try {
    await createRow(tableId, fields);
    return json({ ok: true });
  } catch (error) {
    console.error(`[api/${form}] Baserow save failed`, error);
    if (await sendFailureAlert({ form, table, error, fields })) return json({ ok: true });
    const status = error instanceof BaserowNotConfiguredError ? 503 : 502;
    return json({ error: 'not_saved' }, status);
  }
}
