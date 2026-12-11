// Scaffolds a project page: `npm run new:work -- my-project "My Project" [feature|card|next]`.
// Then drop a screenshot in src/assets/work/, point `cover` at it, fill in the text, and run `npm run verify`.
import { existsSync, readdirSync, writeFileSync } from 'node:fs';

const [slug, title, layout = 'card'] = process.argv.slice(2);
if (!slug || !title || !['feature', 'card', 'next'].includes(layout)) {
  console.error('Usage: npm run new:work -- <slug> "<Title>" [feature|card|next]');
  process.exit(1);
}
const file = `src/content/work/${slug}.md`;
if (existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}
const order = readdirSync('src/content/work').length + 1;
const cover =
  layout === 'next'
    ? ''
    : `cover: ../../assets/work/${slug}.webp\nalt: Describe what the screenshot shows.\nobjectPosition: 50% 50%\n`;
writeFileSync(
  file,
  `---
title: ${title}
kicker: Category · Platform
summary: One sentence on what it is and who it is for.
layout: ${layout}
order: ${order}
${cover}links:
  - label: Visit site
    href: https://example.com
---
`,
);
console.log(`Created ${file}${layout === 'next' ? '' : `. Add the image at src/assets/work/${slug}.webp`}`);
