// Screenshots of the built site: `bun run build && bun run shots [outDir]`.
// Starts `astro preview` unless SHOTS_URL points at a running server. Captures with reduced motion emulated,
// so scroll-linked reveals are visible in full-page images (the same reason `?static` exists).
// Browser: CHROME_PATH, or the first system Chrome/Chromium found.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { pages } from '../src/content/landings.ts';
import { chromePath, startPreview } from './lib.mjs';

const outDir = process.argv[2] ?? 'docs/screenshots/refresh';
mkdirSync(outDir, { recursive: true });

const { base, stop } = await startPreview();
const browser = await chromium.launch({ executablePath: chromePath() });
const shot = async (name, viewport, opts = {}) => {
  const context = await browser.newContext({
    viewport,
    reducedMotion: 'reduce',
    deviceScaleFactor: opts.scale ?? 1,
  });
  const page = await context.newPage();
  await page.goto(base + (opts.path ?? '/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // Lazy images below the fold only load when scrolled near; force them so full-page captures are complete.
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
    await Promise.all([...document.images].map((i) => i.decode()));
    if (document.documentElement.scrollWidth > innerWidth)
      throw new Error(`Overflow on ${location.pathname} at ${innerWidth}px`);
  });
  if (opts.selector) await page.locator(opts.selector).screenshot({ path: `${outDir}/${name}.png` });
  else await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: opts.fullPage ?? false });
  await context.close();
  console.log('wrote', `${outDir}/${name}.png`);
};

try {
  await shot('hero-desktop', { width: 1440, height: 900 });
  for (const path of ['/', ...pages.map((p) => p.path)]) {
    const name = path.slice(1) || 'home';
    const opts = { fullPage: true, path };
    await shot(`${name}-desktop`, { width: 1440, height: 900 }, opts);
    await shot(`${name}-tablet`, { width: 820, height: 1100 }, opts);
    await shot(`${name}-mobile`, { width: 390, height: 844 }, opts);
  }
  await shot('logo-detail', { width: 1440, height: 900 }, { selector: '.ident .mark', scale: 3 });
} finally {
  await browser.close();
  stop();
}
