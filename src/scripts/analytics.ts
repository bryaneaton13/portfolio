/**
 * Optional PostHog capture, cookieless. Active only in production when PUBLIC_POSTHOG_KEY is set.
 * Sends `$pageview` and `link_clicked` (outbound links) over PostHog's HTTP capture endpoint, so there is no SDK.
 * Vercel Web Analytics is separate: see Analytics.astro.
 */
import { buildEvent, linkProps, type Props, shouldTrack } from './analytics-core';

const key = import.meta.env.PUBLIC_POSTHOG_KEY as string | undefined;
const host = (
  (import.meta.env.PUBLIC_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com'
).replace(/\/$/, '');

const nav = navigator as Navigator & { globalPrivacyControl?: boolean };

if (
  key &&
  import.meta.env.PROD &&
  shouldTrack({
    hostname: location.hostname,
    doNotTrack: nav.doNotTrack,
    globalPrivacyControl: nav.globalPrivacyControl,
    webdriver: nav.webdriver,
  })
) {
  const distinctId = (() => {
    try {
      const saved = sessionStorage.getItem('be-sid');
      if (saved) return saved;
      const id = crypto.randomUUID();
      sessionStorage.setItem('be-sid', id);
      return id;
    } catch {
      return crypto.randomUUID();
    }
  })();

  const send = (name: string, props?: Props) => {
    const body = buildEvent({
      apiKey: key,
      name,
      distinctId,
      props,
      page: { url: location.href, host: location.host, path: location.pathname, referrer: document.referrer },
    });
    // text/plain avoids a CORS preflight; PostHog accepts it.
    fetch(`${host}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {});
  };

  send('$pageview');

  document.addEventListener('click', (event) => {
    const a = (event.target as Element | null)?.closest('a[href]');
    if (!a) return;
    const section = a.closest<HTMLElement>('[data-section]')?.dataset.section ?? 'page';
    const props = linkProps(a.getAttribute('href') ?? '', location.host, section, a.textContent ?? '');
    if (props) send('link_clicked', props);
  });
}
