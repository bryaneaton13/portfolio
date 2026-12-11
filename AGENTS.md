# bryaneaton.com

A static Astro 7 site. One project, no monorepo, no CMS, no database, no backend. Deployed on Vercel.

## Commands

| Command                           | What it does                                                   |
| --------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                     | Dev server on :4321                                            |
| `npm run check`                   | `astro check`: types, content schemas, Astro files             |
| `npm run lint` / `npm run format` | Biome check / fix (`.astro` files are not covered)             |
| `npm test`                        | SEO checks on the built output (`node --test`); build first    |
| `npm run build`                   | Static build to `dist/`                                        |
| `npm run verify`                  | check + lint + build + test. Run before saying you are done    |
| `npm run shots`                   | Build first, then screenshots into `docs/screenshots/refresh/` |

Node 22.23.4 or newer. `astro dev` and `astro preview` run as managed background servers when an agent is detected: use `npx astro preview status | logs | stop` rather than killing processes.

## Where things live

- **Content is in `src/content/`, never inline in pages.** `work/*.md` (one file per case), `experience.yaml`, `index.yaml`. Schemas are in `src/content.config.ts`; a missing field fails `npm run check`.
- **Components** in `src/components/`, each with its own scoped `<style>`. Page assembly is `src/pages/index.astro`.
- **Design tokens** in `src/styles/tokens.css` (colour, spacing scale, easing). Use the spacing scale (`--s-1` to `--s-9`); do not add one-off pixel values for layout.
- **Images** go in `src/assets/work/` and render through Astro `<Image>`. Write alt text in the content file.
- **Logo** is `src/components/Logo.astro` (inline SVG, "Press fit"). Masters are in `public/brand/`. The favicon is `public/favicon.svg`.
- **Redirects** (old routes, the retired blog host, www to apex) are real 301s in `vercel.json`.
- **Planning notes** are in `planning/` (not part of the build).

## Rules

1. **Every animation needs a static end state.** Nothing is hidden by default. Scroll reveals are wrapped in `@supports (animation-timeline: view())` and written as animation longhands (a minifier otherwise folds them into a shorthand some browsers reject).
2. **Respect reduced motion.** Reveals switch off under `prefers-reduced-motion` and under `?static`.
3. **Motion tokens:** `--ease-out` for arrivals and feedback, `--ease-io` for things that travel. Transform and opacity only. No `transition: all`. Hover effects only inside `@media (hover: hover) and (pointer: fine)`.
4. **Screenshots:** capture with reduced motion emulated (`npm run shots` does) or add `?static`. A tool that does not scroll sees unrevealed sections as blank.
5. **No secrets.** The site needs none. Do not add a key or token to the repo.
6. **Email is "coming soon"** on purpose. Do not invent an address.
7. Keep external links `target="_blank" rel="noopener"`.

## Analytics

**Vercel Web Analytics** only: cookieless page views, rendered in production by `src/components/Analytics.astro`. Turn it on once in the Vercel project (Analytics tab). Hobby has no custom events. There is no other tracker; do not add one without asking.

## SEO

`tests/seo.test.ts` checks the built `dist/`: title and description length, one canonical, Open Graph and Twitter tags, one `h1` and no skipped heading levels, alt text, JSON-LD, `robots.txt`, the sitemap, and a `noindex` 404. Per-page metadata goes through `src/layouts/Base.astro` props (`title`, `description`, `noindex`). The share image is `public/og.png` (1200x630).
