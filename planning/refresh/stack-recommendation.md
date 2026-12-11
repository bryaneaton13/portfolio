# Stack and motion recommendation

Researched December 11, 2026. Decision report only: no code in the production site changed.

Direction chosen: **Screening Room**. The blog is retired, not migrated. Mostly static content. Agents should be able to work on it without a tour.

**Status, December 11, 2026:** implemented on the `refresh/astro-screening-room` branch. Decisions since this was written: logo 35, Vercel hosting, email coming soon, analytics at launch. Two lessons from the build are in the repo's `AGENTS.md`: write scroll-driven animations as longhands (the CSS minifier folds a full set into the `animation` shorthand, which a browser that cannot parse `view()` there then drops entirely), and capture screenshots with reduced motion or `?static`.

## Recommendation in one paragraph

Build one **Astro 7** site in TypeScript with schema-checked Markdown content collections, **plain modern CSS** with a small token file, and **native motion** (CSS transitions, scroll-driven animations, same-page view transitions). Ship it as static files. No React, no CMS, no database, no form backend, no blog. Add a JavaScript animation library only when a specific effect cannot be done natively, and then only on the route that needs it. Keep it on Vercel at first because the domain's DNS already lives there, and settle the plan question below before launch.

## What the research found

| Finding | Evidence | Confidence |
|---|---|---|
| Astro is on **7.5.1** (npm `latest`, checked Dec 11, 2026). Astro 7.0 shipped June 22, 2026 as a speed release: Rust `.astro` compiler, Vite 8 with Rolldown, and Astro's own benchmarks claiming 15–61% faster builds. Requires Node 22+. | npm registry; [Astro 7.0 post](https://astro.build/blog/astro-7/) (found via search; I did not read it in full) | High on version, medium on feature list |
| `astro dev` and `astro preview` detect coding agents and run as managed background servers with JSON logs, so an agent does not hang on a foreground server. Commands: `--background`, `preview status`, `preview logs`, `preview stop`. | Verified by running Astro 7.5.1 locally on December 11, 2026 | High |
| Astro publishes an official **Docs MCP server** and `llms.txt` / `llms-full.txt`. Claude Code: `claude mcp add --transport http "Astro docs" https://mcp.docs.astro.build/mcp` | [Astro: Building with AI tools](https://docs.astro.build/en/guides/build-with-ai/) | High |
| **BuildSpace.tech already runs Astro 7.4.12**, with an `llms.txt` route and markdown twins of each page. Reusing the stack means the same conventions, the same agent knowledge and one set of upgrade notes. | `~/Documents/Dev/buildspacetech/package.json`, `src/pages/llms.txt.ts` | High |
| Native **scroll-driven animations** are shipping in every engine: Chrome and Edge 115, Safari 26, and Firefox 159 per one InfoQ report. Treat as progressive enhancement either way. | [InfoQ on Firefox 159](https://infoq.com/news/2026/12/firefox-159-scroll-animations) (single source), my Nov 2026 note r28 (BCD lists Firefox 159) | Medium |
| **Same-document view transitions** are Baseline (Firefox 144 joined in Oct 2025). Newer pieces (view transition types, element-scoped transitions) are still uneven in Firefox. | [web.dev](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) | High |
| Astro's own docs say `<ClientRouter />` will matter less as native cross-document transitions improve. It also forces scripts to re-initialize after each navigation. | [Astro view transitions docs](https://docs.astro.build/en/guides/view-transitions/) | High |
| **GSAP is free** including ScrollTrigger and SplitText (Webflow, April 2025), under a no-charge license. It is not MIT. **Motion** (`motion`, v15.0.2) is MIT, and its mini `animate` is about 2–3 kB by the vendor's figures. Sizes in third-party comparisons disagree, so measure before choosing. | [Webflow](https://webflow.com/blog/gsap-becomes-free), [Motion vs GSAP](https://motion.dev/docs/gsap-vs-motion), npm | Medium |
| Emil Kowalski's agent skills are in `emilkowalski/skills`: `emil-design-eng` (the main one), `animate`, `animation-performance`, `review-animations`, `find-animation-opportunities`, `improve-animations`, `animation-vocabulary`. Install with `npx skills@latest add emilkowalski/skills`. | [GitHub](https://github.com/emilkowalski/skills), [his skill page](https://emilkowal.ski/skill) | Medium. Skill list varies by source |
| **Vercel Hobby is non-commercial.** Your team (`eaton-ventures`) is on Hobby, and note m168 already says to move HouseReels to Pro. A portfolio that helps win paid work is a gray area. | mem m168, Vercel fair-use summaries from several third-party posts | Medium |

## The stack

| Layer | Choice | Why this, for agents |
|---|---|---|
| Framework | **Astro 7**, static output | Content-first, zero JavaScript by default, already used on BuildSpace.tech, official Docs MCP, agent-aware dev server |
| Language | TypeScript, `astro check` in CI | One command catches broken frontmatter and typos |
| Content | Astro **content collections** with Zod schemas: `work/*.md`, `experience.yaml`, `index.yaml` | An agent edits a Markdown file and the schema rejects a missing field. No CMS to log into |
| Styling | Plain CSS with custom properties (`tokens.css`), Astro scoped styles | Matches this concept's CSS, keeps motion native, nothing to configure. Tailwind 4.3 is fine too, but adds a second vocabulary for agents to learn |
| Fonts | Astro's built-in Fonts API, one sans and one mono, self-hosted | No third-party font requests, no layout shift |
| Images | Astro `<Image>` with WebP/AVIF at build time. Source captures live in `src/assets/work/<slug>/` with sidecar alt text in the frontmatter | Follows the capture brief in the plan. Reuses `tools/images` presets from the home repo |
| Logo | Inline SVG component using CSS custom properties for ink and accent, plus a separate simplified favicon | Same technique as the concept page: one source, dark and paper |
| Motion | CSS first. See the next section | No dependency to review |
| Contact | `mailto:` plus LinkedIn. **No form** | The current form validates and drops the message. A static site should not need a function to say hello |
| Analytics | Optional. One privacy-friendly script, following the naming standard in `research/analytics/` | Skip for launch if you do not need it |
| Lint and format | Biome 2 (one tool) | Fast, one config file, one command |
| Package manager | npm, to match BuildSpace.tech | One lockfile, no Turborepo, no workspace layer |
| Agent surface | `AGENTS.md`, `llms.txt`, markdown twin for each page, JSON-LD `Person` | Agents and crawlers read the site the same way you do |

### Alternatives considered

| Option | Verdict |
|---|---|
| Plain HTML plus Vite | Simplest possible, but no schema-checked content, no image pipeline, and every page repeats the header and footer. Fine if the site stays under five pages |
| Eleventy | Good fit for content, but less agent documentation and no typed content layer |
| Next.js static export, React Router or TanStack Start | More machinery than a mostly-static page needs, and the React runtime would only be there for the animations that CSS handles |
| Keep Remix and Next | Both are old (Remix 1.19, Next 13.1), and two apps in a Turborepo is the complexity you asked to get rid of |

## Make it easy for agents

Proposed layout, one project, no monorepo:

```
AGENTS.md                 # commands, rules, where things live (≤ 60 lines)
astro.config.mjs
src/
  content/
    work/housereels.md    # frontmatter: title, role, year, status, cover, alt, links
    work/…
    experience.yaml       # Gloo, Thryve, founder credits, contract clients
    index.yaml            # the "Also built" list
  components/             # Logo.astro, Frame.astro, Reveal.astro, IndexRow.astro
  layouts/Base.astro
  pages/index.astro, work/[slug].astro, experience.astro, llms.txt.ts
  styles/tokens.css, motion.css, global.css
  assets/work/<slug>/     # masters, one folder per case
public/                   # favicon.svg, og images, robots.txt
```

`AGENTS.md` should state: the five commands (`dev`, `check`, `build`, `lint`, `shots`), "content lives in `src/content`, never inline in pages", "every animation needs a static end state", "run `check` and `build` before saying done", and the screenshot rule below.

**Screenshot rule for agents.** Scroll-linked reveals leave off-screen sections invisible in any tool that does not scroll, including full-page screenshots. I hit this while building the concept. The fix is built into the concept page: reveals switch off under `prefers-reduced-motion: reduce` and under `?static`. Agents should capture with reduced motion emulated (Playwright: `reducedMotion: 'reduce'`) and the `shots` script should do that by default.

## Motion system

Source: your saved rules (mem m41, m192, r28) plus Emil Kowalski's skills, checked against current browser support above.

### Tokens

```css
:root{
  --ease-out: cubic-bezier(.23, 1, .32, 1);   /* entering, feedback, hover */
  --ease-io:  cubic-bezier(.65, 0, .35, 1);   /* things that travel on screen, line drawing */
  --press: 160ms; --enter: 300ms; --hero: 700ms;
}
```

### Rules, as used in the concept

1. **Frequency decides.** Seen every visit gets almost nothing: link press scale (.97, 160 ms) and hover color. Rare moments earn more: the logo ident plays **once per session**, then stays still. Picking a different mark replays it because that is a rare, chosen moment.
2. **Ease-out for arrivals, never ease-in, never scale from zero.** Content swaps use opacity, a 6 px lift and a 2 px blur for about 280 ms. The blur hides the crossfade between two states.
3. **Transform and opacity only.** No layout properties, no `transition: all`.
4. **Visible first.** Nothing is hidden by default. Scroll reveals are wrapped in `@supports (animation-timeline: view())`, so older browsers just show the content.
5. **Hover motion only on real hover devices:** `@media (hover:hover) and (pointer:fine)`.
6. **Reduced motion keeps meaning, drops movement.** Reveals and parallax switch off, the logo fades instead of drawing, hover zoom stops.
7. **Finite loops.** Nothing pulses forever. Nothing implies live data.
8. **One sliding pill** for the mark picker, moved with `transform` from the active button's measured position.

### Tool ladder (cheapest that works)

| Need | Use | Cost |
|---|---|---|
| Hover, press, color, small enters | CSS transitions, `@starting-style` | 0 kB |
| Reveal on scroll, parallax on a frame, progress | CSS scroll-driven animations (`animation-timeline: view()`) | 0 kB |
| Logo draw-on | `stroke-dasharray` with `pathLength="1"` | 0 kB |
| Page-to-page and same-page swaps | Native view transitions. Add `@view-transition { navigation: auto }` for multi-page. Skip `<ClientRouter />` | 0 kB |
| Sequenced, interruptible or spring motion that CSS cannot do | **Motion** (`motion`, MIT), `animate` on the one route that needs it | about 2–3 kB (vendor figure; measure) |
| Heavy scroll storytelling or SVG morphing | **GSAP** with ScrollTrigger and SplitText, only if a named effect needs it | about 25 kB core plus plugins (sources disagree; measure) |

Do not add smooth-scroll libraries, WebGL heroes or whole React effect catalogs.

### Skills to install for the repo

- `emil-design-eng` (broad baseline), `animate` (construction workflow), `animation-performance` (when something janks), `review-animations` (manual review before launch).
- Defer `improve-animations`, `find-animation-opportunities` and `animation-vocabulary` until there is a real motion inventory to improve.
- Install per repo, not globally, and review the diff first. My Nov 6 evaluation (r28) covers adoption details and licensing for each.

## Hosting, domains and the blog

- **Where.** Vercel static output is the zero-friction path: the domain's DNS already lives in Vercel and no adapter is needed. The cost is the Hobby plan question. Choices: (a) move the portfolio into the Pro team you are already planning for HouseReels, (b) stay on Hobby and accept the gray area, (c) serve from Cloudflare Workers static assets, which has no commercial-use restriction on the free plan but means moving or delegating DNS. I would take (a) if Pro happens anyway, otherwise (c).
- **Retire the blog.** Delete `apps/blog` and its Vercel project. Point `blog.bryaneaton.com` at the new site with a 301 to `/`. The only post is the December 2022 "First Post", which the plan already judged to have no standalone value. Put the redirect in the project's domain settings so it survives repo changes.
- **One project, not two.** `portfolio-www` becomes the new Astro site. Remove `portfolio-blog` after the redirect is verified.
- **Old routes.** The old site had `/apps`, `/apps/counter`, `/resume`, `/contact` and `/api`. Redirect `/apps` to `/#work`, `/resume` to `/experience`, `/contact` to `/#contact`, and drop the counter and API. Use Astro's `redirects` config.
- **Security headers.** Astro's built-in CSP API (stable in Astro 6 and later) fits a static site. Keep SVG animation in CSS classes rather than `<style>` inside the SVG, because a strict CSP blocks the latter (mem m42).

## Open decisions for you

1. **Which mark.** All four shortlisted marks work on the page. My reading: **35 · Press fit** is the only one that stays crisp at 14 px and works as a favicon as-is. **41** and **44** are the most personal but need a simplified favicon (a lone B). **37** sits in between.
2. **Hosting plan** (a, b or c above).
3. **Email address** for the contact line. The old site had no working delivery.
4. **Analytics** at launch, or none.
5. **Gloo content**, still to come from you.

## Sources

[Astro 7.0](https://astro.build/blog/astro-7/) · [Astro with AI tools and Docs MCP](https://docs.astro.build/en/guides/build-with-ai/) · [Astro view transitions](https://docs.astro.build/en/guides/view-transitions/) · [Same-document view transitions are Baseline](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) · [Firefox 159 scroll animations (InfoQ)](https://infoq.com/news/2026/12/firefox-159-scroll-animations) · [Emil Kowalski skills](https://github.com/emilkowalski/skills) · [Webflow: GSAP is free](https://webflow.com/blog/gsap-becomes-free) · [GSAP vs Motion](https://motion.dev/docs/gsap-vs-motion) · [Cloudflare vs Vercel hosting comparison](https://www.morphllm.com/comparisons/cloudflare-workers-vs-vercel)
