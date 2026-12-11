import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { before, describe, test } from 'node:test';

// Checks the built output, so run `npm run build` first (`npm run verify` does).
const dist = new URL('../dist/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, dist), 'utf8');
const meta = (html: string, attr: 'name' | 'property', key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

describe('SEO: home page', () => {
  let html = '';
  before(() => {
    assert.ok(existsSync(new URL('index.html', dist)), 'dist/ is missing: run `npm run build` first');
    html = read('index.html');
  });

  test('title and description are a sensible length', () => {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    const description = meta(html, 'name', 'description') ?? '';
    assert.ok(title.length >= 20 && title.length <= 60, `title is ${title.length} chars`);
    assert.ok(
      description.length >= 70 && description.length <= 160,
      `description is ${description.length} chars`,
    );
  });

  test('has one canonical on the apex host and is indexable', () => {
    assert.equal(html.match(/<link rel="canonical"/g)?.length, 1);
    assert.match(html, /<link rel="canonical" href="https:\/\/bryaneaton\.com\/"/);
    assert.doesNotMatch(html, /name="robots"/);
  });

  test('has Open Graph and Twitter tags that point at an absolute image', () => {
    for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'og:type']) {
      assert.ok(meta(html, 'property', key), `missing ${key}`);
    }
    assert.equal(meta(html, 'property', 'og:image'), 'https://bryaneaton.com/og.png');
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
    assert.ok(existsSync(new URL('og.png', dist)));
  });

  test('has exactly one h1 and no skipped heading levels', () => {
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    levels.reduce((prev, level) => {
      assert.ok(level <= prev + 1, `h${level} follows h${prev}`);
      return level;
    }, 0);
  });

  test('every image has alt text', () => {
    for (const tag of html.match(/<img\b[^>]*>/g) ?? []) assert.match(tag, /\balt="[^"]+"/, tag.slice(0, 80));
  });

  test('external links open safely', () => {
    for (const tag of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) assert.match(tag, /rel="noopener/);
  });

  test('structured data parses and names the person', () => {
    const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '';
    const graph = JSON.parse(raw)['@graph'] as { '@type': string; name: string }[];
    assert.deepEqual(graph.map((n) => n['@type']).sort(), ['Person', 'WebSite']);
    assert.equal(graph.find((n) => n['@type'] === 'Person')?.name, 'Bryan Eaton');
  });
});

describe('SEO: site files', () => {
  test('404 page is noindex and has no canonical', () => {
    const html = read('404.html');
    assert.match(html, /<meta name="robots" content="noindex"/);
    assert.doesNotMatch(html, /<link rel="canonical"/);
  });

  test('robots.txt allows crawling and names the sitemap', () => {
    const robots = read('robots.txt');
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Sitemap: https:\/\/bryaneaton\.com\/sitemap-index\.xml/);
  });

  test('sitemap lists the home page and not the 404', () => {
    assert.match(read('sitemap-index.xml'), /sitemap-0\.xml/);
    const urls = read('sitemap-0.xml');
    assert.match(urls, /<loc>https:\/\/bryaneaton\.com\/<\/loc>/);
    assert.doesNotMatch(urls, /404/);
  });
});
