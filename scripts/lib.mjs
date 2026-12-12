// Shared by the screenshot and share-image scripts: find a browser and run `astro preview` in the background.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

export function chromePath() {
  const found = [
    process.env.CHROME_PATH,
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]
    .filter(Boolean)
    .find((p) => existsSync(p));
  if (!found) throw new Error('No Chrome or Chromium found. Set CHROME_PATH.');
  return found;
}

/** Starts the built site on a local port (or uses SHOTS_URL). Returns its URL and a stop function. */
export async function startPreview(port = 4329) {
  if (process.env.SHOTS_URL) return { base: process.env.SHOTS_URL, stop() {} };
  const base = `http://127.0.0.1:${port}`;
  // Astro 7 runs preview as a managed background process under agents; --background makes that explicit everywhere.
  execFileSync('bunx', ['astro', 'preview', '--background', '--port', String(port), '--host', '127.0.0.1'], {
    stdio: 'ignore',
  });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  return { base, stop: () => execFileSync('bunx', ['astro', 'preview', 'stop'], { stdio: 'ignore' }) };
}
