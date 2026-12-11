import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

/** Plain-text summary for agents and crawlers, built from the same content collections as the page. */
export const GET: APIRoute = async ({ site }) => {
  const [work, experience, index] = await Promise.all([
    getCollection('work'),
    getCollection('experience'),
    getCollection('index'),
  ]);
  const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
  const lines = [
    '# Bryan Eaton',
    '',
    '> Full-stack engineer and technical founder. Engineering at Gloo, co-founder of Thryve.',
    '',
    `Site: ${site}`,
    '',
    '## Work',
    ...work
      .sort(byOrder)
      .map(
        (w) => `- ${w.data.title}: ${w.data.summary}${w.data.links[0] ? ` (${w.data.links[0].href})` : ''}`,
      ),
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
        (i) => `- ${i.data.name} (${i.data.type}): ${i.data.summary}${i.data.href ? ` ${i.data.href}` : ''}`,
      ),
    '',
    '## Contact',
    '- Email: coming soon',
    '- LinkedIn: https://www.linkedin.com/in/bryan-eaton/',
    '- GitHub: https://github.com/bryaneaton13',
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
