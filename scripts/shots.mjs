// Screenshots of the built site: `npm run build && npm run shots [outDir]`.
// Starts `astro preview` unless SHOTS_URL points at a running server. Captures with reduced motion emulated,
// so scroll-linked reveals are visible in full-page images (the same reason `?static` exists).
// Browser: CHROME_PATH, or the first system Chrome/Chromium found.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const outDir = process.argv[2] ?? 'docs/screenshots/refresh';
mkdirSync(outDir, { recursive: true });

const candidates = [
  process.env.CHROME_PATH,
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) throw new Error('No Chrome or Chromium found. Set CHROME_PATH.');

let startedPreview = false;
let base = process.env.SHOTS_URL;
if (!base) {
  const port = 4329;
  base = `http://127.0.0.1:${port}`;
  // Astro 7 can run preview as a managed background process; --background makes that explicit everywhere.
  execFileSync('npx', ['astro', 'preview', '--background', '--port', String(port), '--host', '127.0.0.1'], {
    stdio: 'ignore',
  });
  startedPreview = true;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
}

const browser = await chromium.launch({ executablePath });
const shot = async (name, viewport, opts = {}) => {
  const context = await browser.newContext({
    viewport,
    reducedMotion: 'reduce',
    deviceScaleFactor: opts.scale ?? 1,
  });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // Lazy images below the fold only load when scrolled near; force them so full-page captures are complete.
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
  if (opts.selector) await page.locator(opts.selector).screenshot({ path: `${outDir}/${name}.png` });
  else await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: opts.fullPage ?? false });
  await context.close();
  console.log('wrote', `${outDir}/${name}.png`);
};

try {
  await shot('hero-desktop', { width: 1440, height: 900 });
  await shot('home-desktop', { width: 1440, height: 900 }, { fullPage: true });
  await shot('home-tablet', { width: 820, height: 1100 }, { fullPage: true });
  await shot('home-mobile', { width: 390, height: 844 }, { fullPage: true });
  await shot('logo-detail', { width: 1440, height: 900 }, { selector: '.ident .mark', scale: 3 });
} finally {
  await browser.close();
  if (startedPreview) execFileSync('npx', ['astro', 'preview', 'stop'], { stdio: 'ignore' });
}
