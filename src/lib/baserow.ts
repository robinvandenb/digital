import { BASEROW_API_URL, BASEROW_TOKEN } from 'astro:env/server';

export class BaserowNotConfiguredError extends Error {}

/**
 * Creates one row in a Baserow table, addressing fields by their names.
 * https://baserow.io/api-docs (Create row)
 */
export async function createRow(tableId: number | undefined, fields: Record<string, unknown>) {
  if (!BASEROW_TOKEN || !tableId) {
    throw new BaserowNotConfiguredError('Baserow token or table id is not configured');
  }

  const url = new URL(`/api/database/rows/table/${tableId}/`, BASEROW_API_URL);
  url.searchParams.set('user_field_names', 'true');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Token ${BASEROW_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Baserow responded ${response.status}: ${detail.slice(0, 500)}`);
  }
}
