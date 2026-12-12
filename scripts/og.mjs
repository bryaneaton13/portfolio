// Regenerates public/og.png (1200x630) from src/content/site.ts and the on-dark logo master.
// Usage: `bun run build && bun run og`. It uses the built site's fonts, so build first.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { site } from '../src/content/site.ts';
import { chromePath, startPreview } from './lib.mjs';

const mark = readFileSync('public/brand/bryan-eaton-mark-on-dark.svg', 'utf8');
const { base, stop } = await startPreview(4330);
const browser = await chromium.launch({ executablePath: chromePath() });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${base}/?static`, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ mark, site }) => {
      const root = getComputedStyle(document.documentElement);
      // Quotes inside a font stack would end the style attribute early.
      const sans = root.getPropertyValue('--sans').replace(/"/g, "'");
      const mono = root.getPropertyValue('--mono').replace(/"/g, "'");
      document.body.style.margin = '0';
      document.body.innerHTML = `<div style="width:1200px;height:630px;box-sizing:border-box;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(70% 90% at 50% -10%,#2b3135 0%,transparent 70%),#191e21;font-family:${sans};color:#f4f1e9">
        <div style="font:600 18px ${mono};letter-spacing:.1em;text-transform:uppercase;color:#eaca87">${site.name}</div>
        <div><div style="height:112px;margin-bottom:32px">${mark.replace('<svg ', '<svg style="height:100%;width:auto" ')}</div>
        <div style="font-size:68px;line-height:1;letter-spacing:-.05em;font-weight:700;max-width:960px;text-wrap:balance">${site.headline}</div></div>
        <div style="font:400 18px ${mono};letter-spacing:.1em;text-transform:uppercase;color:#a8a69e">${site.role}</div></div>`;
    },
    { mark, site },
  );
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og.png' });
  console.log('wrote public/og.png');
} finally {
  await browser.close();
  stop();
}
