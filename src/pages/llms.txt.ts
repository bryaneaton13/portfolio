import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { bible } from '../content/bible';
import { buildspace } from '../content/buildspace';
import { landings, pages } from '../content/landings';
import { site } from '../content/site';

/** Plain-text summary for agents and crawlers, built from the same content collections as the page. */
export const GET: APIRoute = async () => {
  const [work, experience, index, games] = await Promise.all([
    getCollection('work'),
    getCollection('experience'),
    getCollection('index'),
    getCollection('games'),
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
    '## Games and toys',
    ...games.sort(byOrder).map((g) => `- [${g.data.title}](${g.data.href}): ${g.data.summary}`),
    '',
    '## Bible Reader for Mac',
    `- ${bible.reader}`,
    ...work
      .filter((w) => w.id === 'bible-reader')
      .flatMap((w) => w.data.links.map((l) => `- [${bible.download}](${l.href}/releases/latest)`)),
    '',
    ...(landings.buildspace.hidden
      ? []
      : [
          '## BuildSpace',
          ...buildspace.groups.flatMap((g) => g.links.map((l) => `- [${l.name}](${l.href}): ${l.summary}`)),
          '',
        ]),
    '## Experience',
    ...experience.sort(byOrder).map((e) => {
      const { label, text, items } = e.data;
      // A sentence gets its links after it; a plain list is just the names.
      const detail = text
        ? [text, ...items.flatMap((i) => i.href ?? [])].join(' ')
        : items.map((i) => i.name).join(', ');
      return `- ${label}: ${detail}`;
    }),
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
