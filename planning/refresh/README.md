# Bryan Eaton’s portfolio refresh

Planning draft · December 10, 2026 · updated December 11, 2026

## Decisions so far

- **Direction: Screening Room.** Built as the Astro site on the `refresh/astro-screening-room` branch. The earlier concept pages stay here for reference: [with logo and motion](02-screening-room-logo.html).
- **Logo: 35 · Press fit**, chosen December 11, 2026. The original drawing had three alignment defects (stem 1 unit taller than the bowl, a stem-to-bowl gap of 2 units at the top and 5 at the bottom, and E arms of different lengths because the E mirrors the B). The aligned version is `public/brand/bryan-eaton-mark.svg` and `../logo-concepts/35-press-fit-aligned.svg`. The other shortlisted marks stay in [logo-concepts](../logo-concepts/README.md).
- **Blog: retired**, not migrated. `blog.bryaneaton.com` redirects to the home page in `vercel.json`. The "Writing" section below is dropped.
- **Stack: Astro 7, plain CSS, native motion.** See [stack-recommendation.md](stack-recommendation.md).
- **Hosting: Vercel**, confirmed. Settle the Hobby plan question before launch (see the stack doc).
- **Email: coming soon.** No address on the site until one exists.
- **Analytics: on at launch.** Vercel Web Analytics plus optional anonymous PostHog, both cookieless. See `AGENTS.md` in the repo root.

Build the homepage around three questions a prospective collaborator will have. What has Bryan built? What did he personally own? What would it feel like to work with him? The existing biography has a valuable detail worth keeping: Bryan’s responsibilities have extended from architecture and development through maintenance, customer support and sales. Put one example of that follow-through inside each long-form story.

## The opening selection

Give Gloo a prominent experience entry on day one. Pair it with two image-led cases, HouseReels and Bible Reader Desktop. A visitor can then see professional team experience, a commercial web product and a native app in a single visit. Add BuildSpace as the fourth feature once there is one end-to-end example with a visible result. Keep the full project index one click away.

| Feature | Story to tell | Evidence to assemble |
|---|---|---|
| Gloo and Thryve | What a church team was trying to do, how the product served that need, and which part Bryan owned as a founder or engineer at each stage. | A dated role timeline, one decision Bryan can explain firsthand, the collaborators involved and a public release or approved example. A wordmark and concise text can carry this section on their own. |
| HouseReels | Follow one listing from a set of stills to a vertical reel an agent can share. Describe the working v1 first. Put the v2 rewrite in a dated engineering sidebar once its release state is checked. | Use owned or licensed listing photos, one editor frame, the final vertical clip with a poster, and the share view. Compare the same room before and after rendering. The concept uses v2 brand artwork. The v1 repo has share-screen references in `docs/screenshots/pr-12/`. |
| Bible Reader Desktop | Start with someone reading offline who wants to follow a reference without losing their place. Explain one choice behind native Rust/GPUI, bundled SQLite data or full-text search. | Pair `docs/screenshots/split.png` with `search.png` or `reader-sepia-notes.png`. Caption the action visible in each. Link to the public repo and verified Mac download. Use VerseBar as a related smaller surface. |
| BuildSpace | Pick a single creator or developer task that crosses the platform, for example publishing a page. Introduce the shared services at the moment they help that user. Use BuildSpace.tech for identity and current service language. | Capture an authored page, its published result and one small diagram of the services exercised. Credit collaborators and confirm Bryan’s scope. Treat Studio, the marketing site and service packages as parts of this case. |

### Gloo evidence and open questions

Bryan’s public profile lists Gloo. The existing homepage credits him as a Thryve co-founder. A 2021 report describes churches using Thryve, identified as a Gloo messaging tool, to adapt prayer messaging plans. That gives the story a concrete audience and use case. A third-party directory lists “Senior Staff Software Engineer.” Verify the exact title, dates and progression with Bryan before typesetting the résumé. [Bryan’s profile](https://www.linkedin.com/in/bryan-eaton/) · [Existing portfolio](https://bryaneaton.com/) · [Baptist Press use case](https://www.baptistpress.com/resource-library/news/new-digital-toolkit-to-help-churches-elevate-prayer/) · [Directory entry](https://theorg.com/org/gloo/teams/engineering-and-it-team)

For the interview, ask which Gloo team or product best represents the work today, who experienced the original problem, what Bryan decided, who else made it happen, and what changed after release. Record the founder chapter and employment chapter separately, with dates for any transition. The public sources establish a product connection but leave the corporate transition and personal engineering scope open. For a visual, use a public product release or recreate an approved workflow with fictional participants. Attribute any adoption or performance figure to a dated source and the team that achieved it.

## What belongs in the broader index

| Placement | Projects | Editorial treatment |
|---|---|---|
| Next systems case | Trellis | Show two visually distinct demo sites alongside the single fleet check that exercises both. Identify demo sites as demos. Promote when there is a documented delivery outcome. |
| Product collection | VerseBar, Bible API, VerseScapes | Pair an actual menu-bar popover with Bible Reader. Diagram the shared daily-verse request. Give VerseScapes its own film still and credit for art/music once a release is available. Keep personal yv-bibles caches out of downloadable materials. |
| Playable work | Word Hop Storybook Trail, Word Hop Island, Christmas Arcade | Lead with Acorn Woods gameplay and the word workshop showing the learning mechanic. Link the playable build after testing. Use Island as the 3D exploration and a demo-mode round for the motion arcade. |
| Tools and teaching | HTML Studio, Building Blocks, Prototype Lab, Video Showcase Toolkit, DevLevelUpper | Tell one workflow from prototype to annotated capture to tutorial. Link a representative published lesson. Show SVG Studio at edit and export. Feature Atlas works as a small reference link. |
| Developer utilities | custom-agent-memory, Markdown Viewer, GitHub Actions RunBar | Short entries with a safe sample command/result, a rendered document or a menu-bar capture. Verify repository ownership, public availability and release links individually. |
| Conditional engineering cases | Enterprise Portal, Phosra | Use a fictional tenant or synthetic demo. Explain the staff workflow or account connection, label the preview stage and verify publication rights before naming an organization. |
| Hold from public copy | Sensitive client reviews, including the local Favorble engagement | Keep client material private. A future approved account could describe the review method and a sanitized deliverable. Use a written example created for publication. |
| Omit from launch | Yoto Lab, shared-config, home repo, backups, personal caches, forks, starter templates and duplicate checkouts | These mostly support other work. A later technical article can earn a place by teaching a reproducible technique. |

Basis for the inventory: project records and handoffs in the home repo, neighboring development folders, public repositories on Bryan’s GitHub profile, the portfolio routes and blog post. Start future fact checks in the corresponding project README or handoff. A repository’s existence establishes neither individual authorship nor production status.

## Existing material and navigation

- **Home** should introduce Bryan, show the two product stories and link to experience. Keep “husband” and “father” in the personal About paragraph if Bryan still likes that framing.
- **Experience** should preserve Thryve, Stitched Story, HR Vids and Talking Stick as co-founder credits. Give the latter three one sentence each after verifying product purpose, dates and an archival artifact. Retain Zum Media, Wycliffe, Cru, Tribl, Graphium Health and FieldMed under contract work. Add scope where known and check the legacy destinations before linking them. A text credit works when the old site or artwork is unavailable.
- **Work** should hold the selected cases and a compact index with product type, status and year. Include links to related projects only where a dependency or shared problem helps the reader.
- **Writing** is dropped for the new site. The blog is retired. Redirect the old blog hostname and the December 2022 “First Post” to the home page. A writing section can return later as its own decision.
- **Résumé and contact** should retain LinkedIn and GitHub. Add a printable chronology once dates are confirmed. Keep StackBlitz or the old social link only if Bryan still uses them. The current contact action validates and echoes a submission without delivering it. Launch with a verified contact destination.
- Retire the counter and sample API from navigation. Inventory inbound links to the old apps section before mapping its URL to Work.

## Case-study and asset brief

Each case needs a short promise in the user’s language, audience, date and release state, Bryan’s role, team credits, original constraint, one consequential decision, evidence of the result and a destination to try or read more. A verified qualitative change is enough. For example, demonstrate a search and cross-reference lookup offline. Quantify a time saving only after recording comparable runs and the measurement method.

Collect one wide cover, two task-focused screens and one detail crop per flagship. Capture a desktop master at 1600 pixels or wider and a separate narrow frame for genuine mobile flows. Keep an uncropped original. Export responsive WebP copies and a poster for each optional video. At phone width a single legible UI detail often conveys more than the whole desktop. Write alt text for what is visually present and a caption for why the interaction matters. Capture sanitized demo data at the source.

Use the chosen monogram from the [logo shortlist](../logo-concepts/README.md) for the masthead, and make a simplified one-letter favicon if a handwritten mark wins. The old shapes banner in `apps/www/public/images/` is retired. Source the BuildSpace wordmark from BuildSpace.tech’s brand assets, the current HouseReels mark from the chosen release, and native app icons from the application bundles. Ask for current Gloo and historical Thryve assets and usage guidance. Keep founder and contract marks beside their role labels. Record owner, source, credits, variant, usage permission and alt text with each master. Use the organization name in type while a logo is outstanding.

## Stack and migration proposal

*Superseded by [stack-recommendation.md](stack-recommendation.md), which keeps Astro, drops the blog and adds the motion system and hosting questions. The migration steps below still apply, minus the blog items.*

Use one static-first Astro site with TypeScript, schema-checked Markdown/MDX collections for work and writing, and small interactive components only for features such as an index filter. This fits the content model, reuses experience from BuildSpace.tech and gives each story a durable URL. A React-heavy framework becomes worth reconsidering if the portfolio grows an authenticated, interactive application. Keep hosting on the existing Vercel setup for the first pass. [Astro content collections](https://docs.astro.build/guides/content-collections/) · [Astro MDX integration](https://docs.astro.build/en/guides/integrations-guide/mdx/)

1. Inventory paths from both the Remix 1.19 site and Next 13.1 blog, including public assets, metadata and canonical host. Record keep, redirect or retire for each route. Preserve apex/www behavior and the old blog hostname.
2. Select a concept, finish one complete case and test its typography, captions, aspect ratios and navigation at phone and desktop widths. Gather the Gloo timeline and approved assets independently.
3. In a future implementation branch, migrate that case, résumé and one blog entry as a vertical slice. Check direct loads, old blog permalink redirects, canonical URLs, social cards, keyboard navigation and contact delivery.
4. Complete the remaining content and compare a preview against the route inventory. Switch domains only after redirects are verified. Retain the previous deployments and routing record for rollback.

## Three directions to review

| Concept | Best fit | Decision to test |
|---|---|---|
| [Field Notes](01-field-notes.html) | Editorial profile for a hiring lead or founder who wants to understand Bryan’s judgment. | Can the reader explain the problem and Bryan’s contribution after one spread? Recommended starting point for this portfolio. |
| **Chosen** · [Screening Room](02-screening-room.html), [with logo and motion](02-screening-room-logo.html) | Image-led studio for prospective clients who want to see a product quickly. | Does the first frame explain the product before someone plays a video? |
| [Working Index](03-working-index.html) | Compact, expandable directory for technical peers exploring different kinds of work. | Can a visitor find a native app, web system and playable experiment without reading the whole page? |

The concept files embed compressed previews of existing repo assets and open directly from disk. Their copy is illustrative. Confirm release status, credits and image rights again when promoting material to the production site.
