# bryaneaton.com

A static Astro 7 site. One project, no monorepo, no CMS, no database, no backend. Deployed on Vercel.

## Commands

| Command                           | What it does                                                          |
| --------------------------------- | --------------------------------------------------------------------- |
| `bun run dev`                     | Dev server on :4321                                                   |
| `bun run check`                   | `astro sync` (content schemas) then `tsrs` for types, .astro included |
| `bun run lint` / `bun run format` | Biome check / fix (`.astro` files are not covered)                    |
| `bun run build`                   | Static build to `dist/`                                               |
| `bun run verify`                  | check + lint + build. Run before saying you are done                  |
| `bun run shots`                   | Build first, then screenshots into `docs/screenshots/refresh/`        |
| `bun run new:work slug "Title"`   | Scaffold a project page (see below)                                   |
| `bun run og`                      | Build first, then regenerate the home and landing share images        |

Bun 1.4.4 is the package manager and script runner (`packageManager` in `package.json`; the lockfile is `bun.lock`). Astro itself still runs on Node 22.23.4 or newer (CI uses 24, see `.nvmrc`): `astro dev` and `astro build` go through the CLI's `node` shebang. Scripts in `scripts/` run under Bun. Type checking is `tsrs` (oxc-project's Rust port of the TypeScript 7 checker, run with `--fast`, about 0.2 s) plus `@astrojs/ts-content-mapper`, which teaches it to read `.astro` files through `--runExternalCode`. `tsrs` is on the 7.1 release candidate until TypeScript 7.1 ships; there is no `typescript` package. To fall back, `bun add -d typescript@rc` and swap `tsrs` for `tsc` in the `check` script. `astro check` and `@astrojs/check` are not used. CI is `.github/workflows/ci.yml`: `bun install --frozen-lockfile` and `bun run verify`. `astro dev` and `astro preview` run as managed background servers when an agent is detected: use `bunx astro preview status | logs | stop` rather than killing processes.

## Change content

- **Site copy** (name, role line, bio, meta description, contact profiles): `src/content/site.ts`. After changing the name or role, run `bun run build && bun run og`.
- **Add a project:** `bun run new:work my-project "My Project" feature`, add `src/assets/work/my-project.webp`, edit the new file in `src/content/work/`. Layouts: `feature` (large image, alternating sides, in `order`), `card` (grid under the features), `next` (dashed "coming up" strip, no image needed). The hero footer lists the titles automatically.
- **Preview clip:** add `preview: /media/<slug>.mp4` to a feature project or a game. It plays over the cover while in view (with a pause button); reduced motion and `?static` keep the still until someone presses Preview. Keep it short, muted, under about 2 MB, with the same shape as the cover.
- **Edit a project:** change its `src/content/work/<slug>.md`. A missing field or bad URL fails `bun run check`.
- **Remove a project:** delete its `.md` and its image in `src/assets/work/`. Check for references first. The Bible page uses the Bible Reader entry.
- **Experience and "Also built":** `experience.yaml` and `index.yaml`, one entry per item.

## Landing pages

- `src/content/landings.ts` lists the pages in display order. The footer and `llms.txt` use the full list. Set `showOnHome` to include a card in "Explore more".
- To add a game, copy a file in `src/content/games/`, give it a unique order and a public HTTPS URL, then add its screenshot to `src/assets/work/`. The game runs on its own site.
- Edit the BuildSpace links in `src/content/buildspace.ts`. The BuildSpace landing is hidden for now (`landings.buildspace.hidden` and `src/pages/_buildspace.astro`); remove both to publish it again. The Bible page combines `src/content/bible.ts` with `work/bible-reader.md` and the `versebar`, `versescapes` and `bible-api` entries in `index.yaml`. The VerseBar screenshot and alt text also come from the index. An index link can point to an HTTPS URL or a local page and fragment.
- For another topic, add a landing entry and a cover in `ExploreMore.astro`. Create a route in `src/pages/` using `Landing.astro`. The share card uses the first image in `main`. Update the image description if that image changes.
- After changing the name, preview text or lead image, run `bun run build && bun run og && bun run verify`. Review the new share image and run `bun run shots` to check each layout.

## Where things live

- **Content is in `src/content/`, never inline in pages.** `work/*.md` (one file per case), `experience.yaml`, `index.yaml`. Schemas are in `src/content.config.ts`; a missing field fails `bun run check`.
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
4. **Screenshots:** capture with reduced motion emulated (`bun run shots` does) or add `?static`. A tool that does not scroll sees unrevealed sections as blank.
5. **No secrets.** The site needs none. Do not add a key or token to the repo.
6. **Email is "coming soon"** on purpose. Do not invent an address.
7. Keep external links `target="_blank" rel="noopener"`.

## Analytics

**Vercel Web Analytics** only: cookieless page views, rendered in production by `src/components/Analytics.astro`. Turn it on once in the Vercel project (Analytics tab). Hobby has no custom events. There is no other tracker; do not add one without asking.

## SEO

Each page needs a 20 to 60 character title, a 70 to 160 character description, one canonical, one `h1` and alt text on images. Per-page metadata goes through `src/layouts/Base.astro` props (`title`, `description`, `noindex`). The homepage uses `public/og.png`. Other pages use `public/og/<slug>.jpg`. All share images are 1200 × 630.

## Private preview on mini1

<https://portfolio.internal.bryaneaton.dev> serves `dist/` to the tailnet. After a change, `bun run build` updates it. The container is defined in `deploy/internal/`; the DNS record and TLS route are in `~/Documents/homelab/live` (backup from before the route: `~/Documents/homelab/backups/portfolio-20261217/`).

Response headers live in `vercel.json`; `deploy/internal/Caddyfile` repeats them, so change both.

To remove it, run the homelab-deploy skill's `route.py remove portfolio 4110` and follow its private-app steps, then `docker compose -f deploy/internal/compose.yaml down`.
