/** Paths the browser-side BotID script protects. Every route listed here must call `rejectBots` (src/lib/protect.ts). */
export const PROTECTED_ROUTES = [
  { path: '/api/waitlist', method: 'POST' },
  { path: '/api/survey', method: 'POST' },
  { path: '/api/contact', method: 'POST' },
];
