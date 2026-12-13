import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { pages } from '../content/landings';
import { site } from '../content/site';

/** Plain-text summary for agents and crawlers, built from the same content collections as the page. */
export const GET: APIRoute = async () => {
  const [work, experience, index] = await Promise.all([
    getCollection('work'),
    getCollection('experience'),
    getCollection('index'),
  ]);
  const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Site: ${site.url}/`,
    '',
    '## Work',
    ...work
      .sort(byOrder)
      .map(
        (w) => `- ${w.data.title}: ${w.data.summary}${w.data.links[0] ? ` (${w.data.links[0].href})` : ''}`,
      ),
    '',
    `## ${site.explore}`,
    ...pages.map((p) => `- [${p.name}](${site.url}${p.path}): ${p.description}`),
    '',
    '## Experience',
    ...experience
      .sort(byOrder)
      .map(
        (e) =>
          `- ${e.data.label}: ${[e.data.text, ...e.data.items.map((i) => i.name)].filter(Boolean).join(', ')}`,
      ),
    '',
    '## Also built',
    ...index
      .sort(byOrder)
      .map(
        (i) =>
          `- ${i.data.name} (${i.data.type}): ${i.data.summary}${i.data.href ? ` ${new URL(i.data.href, site.url)}` : ''}`,
      ),
    '',
    '## Contact',
    '- Email: coming soon',
    ...site.profiles.map((p) => `- ${p.label}: ${p.href}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
