# Portfolio landing pages

Design notes for `refresh/astro-screening-room` · December 13, 2026

Keep [the homepage](../../src/pages/index.astro) as the overview. Give each topic a link people can share. A parent opening `/games` should be able to start a game in one click. Someone opening `/buildspace` should understand what Bryan worked on and find the right product or team. A Mac user can download Bible Reader from `/bible`.

Add a homepage link in the same change that publishes its destination.

## How visitors find them

Keep the interactive hero and its four header links. Show HouseReels, Bible Reader and DevLevelUpper before the three links under "Explore more". Put them side by side on desktop and stack them on phones. Each gets one whole clickable area, a short description and a right arrow.

| Link | Suggested preview |
| --- | --- |
| Games → | Collect letters in Word Hop or play Christmas Arcade with a camera. |
| BuildSpace → | Explore BuildSpace Portal, Studio and the tools for building apps. |
| Bible projects → | Read offline on a Mac, check the daily verse or spend a few minutes with VerseScapes. |

Use the same links in the footer so someone who arrives on a shared URL can find the other pages. Omit the current page. End each landing page with "All work" linking to `/#work`. Keep "Back to top" local. The main nav stays short even as the portfolio grows.

Keep the [Screening Room](README.md) look. Use the existing charcoal background, cream headings, gold links and small IBM Plex Mono labels. Let the artwork give each page its own color. Use a short, left-aligned heading so the first useful action appears high on a phone. Reserve the full-height logo introduction for home.

## /games

**First screen.** Put "Games" above one sentence about playing in a browser. Show the games side by side at equal size, with Word Hop first. Below the existing 760px breakpoint, use one column. Keep the first game’s action visible at a typical phone height. Avoid a carousel or filters while the list is this short.

| Game and destination | Image | What the player needs to know |
| --- | --- | --- |
| [Word Hop: Storybook Trail](https://word-hop.games.bryaneaton.com/) | Use the Acorn Woods action shot from `word-hop-storybook/artifacts/visual-qa/04-acorn-woods-action.png`. Keep the letter tray visible. | Jump between platforms, collect letters and spell a word. Keyboard or touch. **Play Word Hop ↗** |
| [Christmas Arcade](https://christmas-arcade.games.bryaneaton.com/) | Use the game picker from `gingerbread-slice/artifacts/visual/library-desktop.png` or a demo round without webcam footage. | Play four motion games. Camera required to play. Choose "Watch demo" inside the arcade to try a sample round without one. **Open Christmas Arcade ↗** |

Give each card one link with the game name in its accessible label. Include the control requirements as visible text before the action. Use stills in matching wide frames and preserve important UI when cropping. Opening the page loads no game code and asks for no permissions. Each game runs on its existing subdomain.

Keep Word Hop Island off the public list until it has a working public URL. Add the next game by adding its record and screenshot. Keep `bryaneaton.com/games` canonical. If the reserved `games.bryaneaton.com` becomes useful, redirect that exact host to `/games` separately. Leave all game subdomains alone.

## /buildspace

**First screen.** Pair the title and a short personal introduction with the Portal illustration from BuildSpace.tech (`public/assets/buildspace-platform-dashboard-branded.png`). Explain the work in everyday terms, then give one sentence about Bryan’s specific contribution and credit collaborators where relevant. Confirm that sentence with Bryan before publishing. Lead with [Visit BuildSpace ↗](https://www.buildspace.tech/). On a phone put the intro and link before the illustration.

**Choose a path.** Use two groups of compact rows with a name, one line about what opens and an external arrow. Let the group headings carry the distinction between business and developer tools. Stack the groups in reading order on mobile.

| Visitor | Destinations |
| --- | --- |
| I need software for my business | [Portal](https://www.buildspace.tech/platform) explains how existing systems connect. [Solutions](https://www.buildspace.tech/solutions) covers custom work. [Contact the team](https://www.buildspace.tech/contact) opens the company’s inquiry form. |
| I’m building an app | [Studio](https://buildspace.studio/) introduces the platform. [Blueprint Studio](https://blueprints.buildspace.studio/) starts a clickable prototype. [Developer docs](https://docs.buildspace.studio/docs) cover the SDK and services. |

**Show the work.** Use Blueprint Studio for the first example. Show a fictional project brief beside its resulting prototype, with a short caption explaining one decision Bryan made. Link to the public tool. Use that visual in place of the Blueprint row once available so visitors get one clear way in. Keep the directory useful on its own until the example and credits are ready. Avoid private dashboards, client data and unverified claims about which products run on BuildSpace. The longer publishing case proposed in the refresh plan can follow later.

## Changes in the Astro repo

1. **Make the shared layout work on direct visits.** In [Header.astro](../../src/components/Header.astro), point Work, Experience, Index and Contact at `/#work`, `/#experience`, `/#index` and `/#contact`. Make the brand link home with the right accessible name. In [Base.astro](../../src/layouts/Base.astro), put `id="top"` on the body and remove the duplicate from [Hero.astro](../../src/components/Hero.astro). Keep the home skip link to `#work` and give every other page, including the 404, a local `#main` target on the main element. Check keyboard focus after each jump.
2. **Share the navigation and layout.** Use `Landing.astro` inside the shared Base layout for Games, BuildSpace and Bible projects. Keep copy and data under `src/content/`. Start with a small typed `landings.ts` list for paths, titles, preview text, descriptions and share images. Read it in the home links, footer, page metadata and [llms.txt](../../src/pages/llms.txt.ts). Use a `showOnHome` field so a new page can have a direct URL without taking over the homepage.
3. **Keep project data in one place.** Define a games collection in [content.config.ts](../../src/content.config.ts) with one file per game in `src/content/games/`. Require title, order, summary, controls, HTTPS play URL, image and alt text. Put the BuildSpace intro and ordered link groups in `src/content/buildspace.ts`. Use existing work or index IDs to reference projects that already appear on home. Resolve those references at build time and fail on missing IDs. Keep the existing external URL checks. Internal paths belong in the landing list.
4. **Replace the placeholder once.** Add a compact `ExploreMore.astro` after [Work.astro](../../src/components/Work.astro) on home. The BuildSpace link replaces the old dashed placeholder. Work currently displays only the first `next` entry and ignores its links. Leave that layout available for future case teasers. Keep landing links out of the hero’s automatic feature list.
5. **Prepare for sharing.** Use Astro Image with local assets in `src/assets/work/`, responsive widths and meaningful alt text. Keep the existing spacing and motion tokens, reduced motion and `?static` behavior. Add optional share image and alt props to Base with the current home defaults. Keep the Person image independent of the page preview. Make a 1200 × 630 share card for each route using gameplay or Portal art. Keep the current sitemap integration, slashless URLs, redirects and Vercel page views.

## /bible

Lead with the Bible Reader screenshot and links to the Mac release and source. Show the same VerseBar panel as the home index, with the full portrait visible. Link to the VerseScapes site beside it. The VerseBar and Bible API links from the index go straight to their sections here.

## When to add another page

Add a page when it answers a question someone would send a link to. A later `/tools` could group Markdown Viewer and RunBar with other public utilities. Keep local-only tools in the home index. Leave the existing `/apps` redirect intact.

For a new topic, add a landing entry, assemble the page from the same header, image frames and link rows, then add its route to the checks below. A general page builder can wait until several pages need the same layout.

## Release checks

- Run [seo.test.ts](../../tests/seo.test.ts) across `/`, `/games`, `/buildspace` and `/bible`. Check unique metadata, canonical and social URLs, share assets, sitemap and plain-text links, headings and image descriptions. Confirm that every internal link and fragment resolves, including from the 404. Internal links stay in the same tab. External links use `target="_blank" rel="noopener"`.
- Run `bun run verify` and `bun run shots` to capture each route at 390, 820 and 1440px. Check focus order, tap targets, image crops and reduced motion. Load each path directly on the preview and refresh them.
- On December 13, 2026, the two game URLs and seven BuildSpace destinations above returned HTTP 200 with matching titles. Before publishing, play a Word Hop round, try the arcade demo with camera access blocked and follow each BuildSpace link signed out. Confirm Bryan’s role and permission for the final images.
