# bryaneaton.com

A static Astro 7 site. One project, no monorepo, no CMS, no database, no backend. Deployed on Vercel.

## Commands

| Command                           | What it does                                                   |
| --------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                     | Dev server on :4321                                            |
| `npm run check`                   | `astro check`: types, content schemas, Astro files             |
| `npm run lint` / `npm run format` | Biome check / fix (`.astro` files are not covered)             |
| `npm test`                        | Unit tests (`node --test`, TypeScript runs directly)           |
| `npm run build`                   | Static build to `dist/`                                        |
| `npm run verify`                  | check + lint + test + build. Run before saying you are done    |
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
5. **No secrets.** Analytics keys are public client keys but still come from env vars (`.env.example`), not code.
6. **Email is "coming soon"** on purpose. Do not invent an address.
7. Keep external links `target="_blank" rel="noopener"`.

## Analytics

- **Vercel Web Analytics**: cookieless page views. Rendered in production only (`src/components/Analytics.astro`). Turn it on once in the Vercel project (Analytics tab). Hobby has no custom events.
- **PostHog**: optional. Set `PUBLIC_POSTHOG_KEY` (and `PUBLIC_POSTHOG_HOST` for EU) to enable. Sends anonymous `$pageview` and `link_clicked` over the HTTP capture endpoint (`src/scripts/analytics.ts`). No cookies, no person profiles, off for localhost, automated browsers, Do Not Track and Global Privacy Control.
- Event names follow the home-repo standard (`research/analytics/naming.md`): GA4-safe `object_action` in snake_case. `tests/analytics.test.ts` enforces it. Add events in `analytics-core.ts` terms, not ad hoc.
