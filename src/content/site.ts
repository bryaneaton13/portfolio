/**
 * Site-wide copy, in one place. Edit here; the hero, meta tags, structured data, llms.txt, contact and footer
 * all read from it. Projects live in `work/*.md` instead (see AGENTS.md). After changing `name`, `role` or
 * `headline`, regenerate the share image with `npm run og`.
 */
export const site = {
  name: 'Bryan Eaton',
  url: 'https://bryaneaton.com',
  repo: 'https://github.com/bryaneaton13/portfolio',
  headline: 'Software you can watch work.',
  role: 'Full-stack software engineer · Technical founder · Husband · Father',
  /** Under the headline. */
  intro: 'Engineering at Gloo, co-founder of Thryve, and the builder behind HouseReels and Bible Reader.',
  /** The experience section. */
  bio: 'I am a co-founder and entrepreneur for multiple technology solutions startups, and I support businesses with their technology needs. My responsibilities have included development, architecture, infrastructure, maintenance, customer support and sales.',
  /** Meta description, 70 to 160 characters (checked by tests/seo.test.ts). */
  description:
    'Full-stack software engineer and technical founder. Engineering at Gloo, co-founder of Thryve, and the builder behind HouseReels and Bible Reader.',
  /** Contact cards, in order. Email stays "coming soon" until there is an address. */
  profiles: [
    { label: 'LinkedIn', value: 'bryan-eaton', href: 'https://www.linkedin.com/in/bryan-eaton/' },
    { label: 'GitHub', value: 'bryaneaton13', href: 'https://github.com/bryaneaton13' },
    { label: 'StackBlitz', value: 'bryaneaton13', href: 'https://stackblitz.com/@bryaneaton13' },
  ],
};
