// Regenerates the home and landing page share cards (1200x630) from src/content/site.ts and the on-dark logo master.
// Usage: `bun run build && bun run og`. It uses the built site's fonts, so build first.
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { pages } from '../src/content/landings.ts';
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
  mkdirSync('public/og', { recursive: true });
  for (const landing of pages) {
    await page.goto(`${base}${landing.path}?static`, { waitUntil: 'networkidle' });
    await page.evaluate(
      async ({ name, path, preview, host }) => {
        const logo = document.querySelector('header .brand');
        const image = document.querySelector('main img');
        image.sizes = '1080px';
        await image.decode();
        const content = document.createElement('div');
        content.innerHTML = `<style>
        body { display:grid; grid-template-columns: 1fr 540px; gap: 48px; padding: 64px;
          height:630px; align-items:center; background:radial-gradient(90% 100% at 20% 0%, #2b3135, #101315); }
        header { display: flex; align-items:center; gap:16px; font-size:26px; font-weight:600 }
        header svg { width:64px; height:auto }
        h1 { font-size:78px; margin:52px 0 24px; text-wrap:balance }
        p { font-size:28px; line-height:1.35 }
        .label { font-size:18px; margin-top: 44px; text-transform:none }
        img { border-radius:20px; width:540px; height:auto }
      </style><header></header><h1></h1><p></p><div class="label"></div>`;
        content.querySelector('header').append(...logo.childNodes);
        content.querySelector('h1').textContent = name;
        content.querySelector('p').textContent = preview;
        content.querySelector('.label').textContent = host + path;
        document.body.replaceChildren(content, image);
        await document.fonts.ready;
        await image.decode();
      },
      { ...landing, host: new URL(site.url).host },
    );
    await page.screenshot({ path: `public/og${landing.path}.jpg`, quality: 92 });
  }
} finally {
  await browser.close();
  stop();
}
