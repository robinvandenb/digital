import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, problems, capabilities, steps, faqs } from '../lib/content';

// /llms.txt: a plain-text summary for AI assistants and AI search (https://llmstxt.org).
export const GET: APIRoute = async () => {
  const guides = (await getCollection('gidsen')).sort((a, b) => a.data.order - b.data.order);
  const body = `# ${site.name}

> ${site.summary} ${site.pilot}.

English summary: ${site.name} (${site.url}) is a service from Ghent, Belgium that digitises and organises the paper files, notes and unwritten know-how of small and medium-sized businesses (SMEs) in Flanders, without the business having to learn new software. A free pilot starts in early 2027; data is stored in Europe.

## Kernfeiten

- Wat: bedrijfsinformatie digitaliseren en ordenen (offertes, facturen, werkbonnen, contracten, prijslijsten, klantafspraken, werkwijze, kennis van collega’s).
- Voor wie: kleine en middelgrote ondernemingen (KMO’s) in ${site.region}.
- Waar: ${site.city}, België. Gegevens blijven in Europa.
- Wanneer: pilot met een kleine groep bedrijven vanaf begin 2027.
- Prijs: gratis voor de bedrijven in de pilot, daarna een eenvoudig maandbedrag.
- Technische kennis nodig: nee.

## Het probleem

${problems.map((p) => `- ${p.title}: ${p.text}`).join('\n')}

## Zo werkt het

${steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}

## Wat je bij ons kwijt kan

${capabilities.map((c) => `- ${c.title} (${c.text.toLowerCase()})`).join('\n')}

## Veelgestelde vragen

${faqs.map((f) => `### ${f.question}\n\n${f.answer}`).join('\n\n')}

## Pagina's

- [Startpagina](${site.url}/): wat Lade doet, hoe het werkt, en inschrijven voor de pilot
- [Contact](${site.url}/contact): contactformulier
- [Privacyverklaring](${site.url}/privacy): welke gegevens Lade verzamelt en waarom

## Gidsen

${guides.map((g) => `- [${g.data.heading}](${site.url}/gids/${g.id}): ${g.data.description}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
