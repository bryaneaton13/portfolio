/**
 * Pure helpers for the analytics seam. No browser or env access here, so they are unit tested.
 * Naming follows the home-repo standard (research/analytics/naming.md): object_action, snake_case, past tense,
 * at most 40 characters, so a name that works here also works in GA4, PostHog and Plausible.
 */

export type Props = Record<string, string | number | boolean>;

export const EVENT_NAME = /^[a-z][a-z0-9_]{0,39}$/;

/** GA4 reserves these; never send them as custom event names. */
export const RESERVED = new Set([
  'click',
  'error',
  'file_download',
  'first_visit',
  'form_start',
  'form_submit',
  'page_view',
  'scroll',
  'session_start',
  'user_engagement',
  'video_start',
  'video_progress',
  'view_complete',
  'view_search_results',
]);

export function isValidEventName(name: string): boolean {
  return EVENT_NAME.test(name) && !RESERVED.has(name);
}

export interface TrackContext {
  hostname: string;
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
  webdriver?: boolean;
}

/** Skip local dev, automated browsers, and visitors who asked not to be tracked. */
export function shouldTrack(ctx: TrackContext): boolean {
  if (ctx.hostname === 'localhost' || ctx.hostname === '127.0.0.1' || ctx.hostname.endsWith('.local'))
    return false;
  if (ctx.webdriver) return false;
  if (ctx.doNotTrack === '1' || ctx.doNotTrack === 'yes') return false;
  if (ctx.globalPrivacyControl) return false;
  return true;
}

export interface PageInfo {
  url: string;
  host: string;
  path: string;
  referrer: string;
}

/** Build a PostHog capture payload. Anonymous: no person profile, no cookies, session-scoped id. */
export function buildEvent(args: {
  apiKey: string;
  name: string;
  distinctId: string;
  page: PageInfo;
  props?: Props;
}): { api_key: string; event: string; distinct_id: string; properties: Props } {
  const system = args.name === '$pageview';
  if (!system && !isValidEventName(args.name)) throw new Error(`Invalid analytics event name: ${args.name}`);
  return {
    api_key: args.apiKey,
    event: args.name,
    distinct_id: args.distinctId,
    properties: {
      $process_person_profile: false,
      $current_url: args.page.url,
      $host: args.page.host,
      $pathname: args.page.path,
      $referrer: args.page.referrer,
      ...args.props,
    },
  };
}

/** Properties for `link_clicked`, or null when the link stays on this site. */
export function linkProps(href: string, pageHost: string, location: string, text: string): Props | null {
  let url: URL;
  try {
    url = new URL(href, `https://${pageHost}`);
  } catch {
    return null;
  }
  if (url.protocol === 'mailto:') {
    return { link_url: 'mailto', link_domain: 'mailto', location, link_text: text.trim().slice(0, 100) };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.host === pageHost) return null;
  return {
    link_url: url.origin + url.pathname,
    link_domain: url.hostname,
    location,
    link_text: text.trim().slice(0, 100),
  };
}
