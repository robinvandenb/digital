import { checkBotId } from 'botid/server';
import { json } from './http';

/**
 * Runs Vercel BotID on a request and returns a 403 response for bots, or null for humans.
 * The check needs no body parsing and no Baserow call, so rejected bots cost as little as possible.
 * In local development BotID always answers "human".
 */
export async function rejectBots(request: Request): Promise<Response | null> {
  try {
    const verdict = await checkBotId({
      advancedOptions: { headers: Object.fromEntries(request.headers) },
    });
    if (verdict.isBot) return json({ error: 'forbidden' }, 403);
    return null;
  } catch (error) {
    // Fail closed: if the check itself breaks, don't let unverified traffic through to Baserow.
    console.error('[botid] check failed', error);
    return json({ error: 'forbidden' }, 403);
  }
}
