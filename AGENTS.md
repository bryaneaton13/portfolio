# bryaneaton.com

A static Astro 7 site. One project, no monorepo, no CMS, no database, no backend. Deployed on Vercel.

## Commands

| Command                            | What it does                                                           |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `npm run dev`                      | Dev server on :4321                                                    |
| `npm run check`                    | `astro sync` (content schemas) then `tsc` 7 for types, .astro included |
| `npm run lint` / `npm run format`  | Biome check / fix (`.astro` files are not covered)                     |
| `npm test`                         | SEO checks on the built output (`node --test`); build first            |
| `npm run build`                    | Static build to `dist/`                                                |
| `npm run verify`                   | check + lint + build + test. Run before saying you are done            |
| `npm run shots`                    | Build first, then screenshots into `docs/screenshots/refresh/`         |
| `npm run new:work -- slug "Title"` | Scaffold a project page (see below)                                    |
| `npm run og`                       | Build first, then regenerate `public/og.png` from `site.ts`            |

Node 22.23.4 or newer (CI uses 24, see `.nvmrc`). Type checking is TypeScript 7 (the native compiler, about 0.5 s) plus `@astrojs/ts-content-mapper`, which teaches `tsc` to read `.astro` files; it needs TypeScript 7.1, so `typescript` is on the 7.1 release candidate until 7.1 ships. `astro check` and `@astrojs/check` are not used. CI is `.github/workflows/ci.yml`: install and `npm run verify`. `astro dev` and `astro preview` run as managed background servers when an agent is detected: use `npx astro preview status | logs | stop` rather than killing processes.

## Change content

- **Site copy** (name, headline, role line, intro, bio, meta description, contact profiles): `src/content/site.ts`. After changing the name, role or headline, run `npm run build && npm run og`.
- **Add a project:** `npm run new:work -- my-project "My Project" feature`, add `src/assets/work/my-project.webp`, edit the new file in `src/content/work/`. Layouts: `feature` (large image, alternating sides, in `order`), `card` (grid under the features), `next` (dashed "coming up" strip, no image needed). The hero footer lists the titles automatically.
- **Edit a project:** change its `src/content/work/<slug>.md`. A missing field or bad URL fails `npm run check`.
- **Remove a project:** delete its `.md` and its image in `src/assets/work/`. Nothing else references it.
- **Experience and "Also built":** `experience.yaml` and `index.yaml`, one entry per item.

## Where things live

- **Content is in `src/content/`, never inline in pages.** `work/*.md` (one file per case), `experience.yaml`, `index.yaml`. Schemas are in `src/content.config.ts`; a missing field fails `npm run check`.
- **Components** in `src/components/`, each with its own scoped `<style>`. Page assembly is `src/pages/index.astro`.
- **Design tokens** in `src/styles/tokens.css` (colour, spacing scale, easing). Use the spacing scale (`--s-1` to `--s-9`); do not add one-off pixel values for layout.
- **Images** go in `src/assets/work/` and render through Astro `<Image>`. Write alt text in the content file.
- **Logo** is `src/components/Logo.astro` (inline SVG, "Press fit"). Masters are in `public/brand/`. The favicon is `public/favicon.svg`. The other three finalists are kept as unused files in `planning/logo-concepts/finalists/`.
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
