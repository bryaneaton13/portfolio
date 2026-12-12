import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// Static output. Real 301 redirects (old routes, the retired blog host) live in vercel.json.
export default defineConfig({
  site: 'https://bryaneaton.com',
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [sitemap()],
  // Self-hosted at build time: no third-party font requests at runtime.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],
});
