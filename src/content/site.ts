/**
 * Site-wide copy, in one place. Edit here; the hero, meta tags, structured data, llms.txt, contact and footer
 * all read from it. Projects live in `work/*.md` instead (see AGENTS.md). After changing `name`, `role` or
 * `headline`, regenerate the share image with `bun run og`.
 */
export const site = {
  name: 'Bryan Eaton',
  url: 'https://bryaneaton.com',
  repo: 'https://github.com/bryaneaton13/portfolio',
  headline: 'From first commit to first customer.',
  role: 'Full-stack software engineer · Technical founder · Husband · Father',
  /** Linked wherever it is named: the intro below and the structured data. */
  employer: { name: 'Gloo', href: 'https://gloo.com/' },
  /** Under the headline. The first mention of `employer.name` becomes a link. */
  intro: 'I am an engineer at Gloo and a co-founder of Thryve. I also build HouseReels and Bible Reader.',
  /** The experience section. */
  bio: 'I have co-founded several technology startups and helped other businesses with their technology. My work has covered development, architecture, infrastructure, maintenance, customer support and sales.',
  /** Meta description, 70 to 160 characters (checked by tests/seo.test.ts). */
  description:
    'Full-stack software engineer and technical founder. Engineer at Gloo, co-founder of Thryve, and the builder of HouseReels and Bible Reader.',
  explore: 'Explore more',
  allWork: 'All work',
  gamesIntro: 'Play in your browser. Pick a game to get started.',
  /** Contact cards, in order. Email stays "coming soon" until there is an address. */
  profiles: [
    { label: 'LinkedIn', value: 'bryan-eaton', href: 'https://www.linkedin.com/in/bryan-eaton/' },
    { label: 'GitHub', value: 'bryaneaton13', href: 'https://github.com/bryaneaton13' },
    { label: 'X (Twitter)', value: 'bryaneaton131', href: 'https://x.com/bryaneaton131' },
  ],
};
