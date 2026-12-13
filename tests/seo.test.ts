import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { pages } from '../src/content/landings.ts';
import { site } from '../src/content/site.ts';

// Exercise the generated site, including what crawlers see without JavaScript.
const dist = new URL('../dist/', import.meta.url);
assert.ok(existsSync(new URL('index.html', dist)), 'dist/ is missing: run `bun run build` first');
const origin = 'https://bryaneaton.com';
const read = (path: string) => readFileSync(new URL(path, dist), 'utf8');
const routes = ['/', ...pages.map((page) => page.path)];
const htmlFor = (route: string) =>
  read(route === '/404' ? '404.html' : route === '/' ? 'index.html' : `${route.slice(1)}/index.html`);
const meta = (html: string, attr: 'name' | 'property', key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];
const titleOf = (html: string) => html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';

for (const route of routes) {
  describe(`SEO: ${route}`, () => {
    const html = htmlFor(route);
    const url = origin + route;
    const title = titleOf(html);
    const description = meta(html, 'name', 'description') ?? '';
    const image = route === '/' ? '/og.png' : `/og${route}.jpg`;

    test('title, description and indexable canonical', () => {
      assert.ok(title.length >= 20 && title.length <= 60, `title is ${title.length} chars`);
      assert.ok(
        description.length >= 70 && description.length <= 160,
        `description is ${description.length} chars`,
      );
      assert.equal(html.match(/<link rel="canonical"/g)?.length, 1);
      assert.ok(html.includes(`<link rel="canonical" href="${url}"`));
      assert.doesNotMatch(html, /name="robots"/);
    });

    test('social previews match the page and have an image on disk', () => {
      assert.equal(meta(html, 'property', 'og:url'), url);
      assert.equal(meta(html, 'property', 'og:type'), 'website');
      assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
      for (const [attr, prefix] of [
        ['property', 'og'],
        ['name', 'twitter'],
      ] as const) {
        assert.equal(meta(html, attr, `${prefix}:title`), title);
        assert.equal(meta(html, attr, `${prefix}:description`), description);
        assert.equal(meta(html, attr, `${prefix}:image`), origin + image);
        assert.ok(meta(html, attr, `${prefix}:image:alt`));
      }
      assert.ok(existsSync(new URL(image.slice(1), dist)), image);
    });

    test('one main heading with no skipped levels and accessible, sized images', () => {
      assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
      const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      levels.reduce((prev, level) => {
        assert.ok(level <= prev + 1, `h${level} follows h${prev}`);
        return level;
      }, 0);
      for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
        assert.match(tag, /\balt="[^"]+"/);
        assert.match(tag, /\bwidth="\d+"/);
        assert.match(tag, /\bheight="\d+"/);
      }
    });

    test('structured data connects the page to Bryan and the site', () => {
      const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '';
      const graph = JSON.parse(raw)['@graph'];
      const node = (type: string) => graph.find((item: { '@type': string }) => item['@type'] === type);
      const page = node(route === '/' ? 'WebPage' : 'CollectionPage');
      assert.equal(page.url, url);
      assert.equal(page.primaryImageOfPage.url, origin + image);
      assert.equal(page.isPartOf['@id'], node('WebSite')['@id']);
      assert.equal(page.author['@id'], node('Person')['@id']);
      const person = node('Person');
      assert.equal(person.name, 'Bryan Eaton');
      assert.equal(person.image, `${origin}/og.png`);
      assert.deepEqual(person.worksFor, {
        '@type': 'Organization',
        name: site.employer.name,
        url: site.employer.href,
      });
      assert.deepEqual(
        person.sameAs,
        site.profiles.map((profile) => profile.href),
      );
      if (route !== '/') assert.equal(page.breadcrumb.itemListElement[1].item, url);
    });
  });
}

for (const route of [...routes, '/404']) {
  test(`links and fragment targets resolve on ${route}`, () => {
    const html = htmlFor(route);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'duplicate id');
    for (const [tag, href] of html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>/g)) {
      assert.ok(href);
      const url = new URL(href, origin + route);
      if (url.origin !== origin) {
        assert.equal(url.protocol, 'https:');
        assert.match(tag, /target="_blank"/);
        assert.match(tag, /rel="noopener"/);
        continue;
      }
      assert.doesNotMatch(tag, /target="_blank"/);
      assert.ok(routes.includes(url.pathname) || url.pathname === route, href);
      if (url.hash) assert.ok(htmlFor(url.pathname).includes(` id="${url.hash.slice(1)}"`), href);
    }
  });
}

test('the hero and experience link to the employer named in structured data', () => {
  const home = htmlFor('/');
  for (const id of ['hero-title', 'exp-title']) {
    const section = home.split(`aria-labelledby="${id}"`)[1]?.split('</section>')[0];
    assert.ok(section?.includes(`href="${site.employer.href}"`), id);
  }
});

test('each route has its own title and description and is discoverable', () => {
  const documents = routes.map(htmlFor);
  assert.equal(new Set(documents.map(titleOf)).size, routes.length);
  assert.equal(new Set(documents.map((html) => meta(html, 'name', 'description'))).size, routes.length);
  for (const page of pages) {
    const target = `href="${page.path}"`;
    assert.ok(documents[0].includes(target));
    assert.equal(documents[0].split('</main>')[0].includes(target), page.showOnHome);
    assert.ok(read('llms.txt').includes(origin + page.path));
  }
});

test('robots and sitemap expose exactly the public pages', () => {
  assert.match(read('robots.txt'), /Allow: \//);
  assert.ok(read('robots.txt').includes(`Sitemap: ${origin}/sitemap-index.xml`));
  assert.match(read('sitemap-index.xml'), /sitemap-0\.xml/);
  const urls = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(urls.sort(), routes.map((route) => origin + route).sort());
  assert.match(htmlFor('/404'), /<meta name="robots" content="noindex"/);
  assert.doesNotMatch(htmlFor('/404'), /<link rel="canonical"/);
});
