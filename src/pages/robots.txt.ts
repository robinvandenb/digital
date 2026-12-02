import type { APIRoute } from 'astro';
import { site } from '../lib/content';

// Search engines and AI assistants (search, answers and training) are all welcome;
// only the form endpoints are off limits. A bot that matches a named group ignores the
// `*` group, so every group repeats the Disallow line.
const aiAgents = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'MistralAI-User',
  'DuckAssistBot',
  'CCBot',
];

export const GET: APIRoute = () =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      '',
      '# AI-assistenten en AI-zoekmachines',
      ...aiAgents.map((agent) => `User-agent: ${agent}`),
      'Allow: /',
      'Disallow: /api/',
      '',
      `Sitemap: ${site.url}/sitemap.xml`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
