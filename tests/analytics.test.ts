import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildEvent, isValidEventName, linkProps, shouldTrack } from '../src/scripts/analytics-core.ts';

const page = { url: 'https://bryaneaton.com/', host: 'bryaneaton.com', path: '/', referrer: '' };

test('event names follow the GA4-safe standard', () => {
  assert.ok(isValidEventName('link_clicked'));
  assert.ok(!isValidEventName('click'), 'reserved by GA4');
  assert.ok(!isValidEventName('Link-Clicked'));
  assert.ok(!isValidEventName('a'.repeat(41)));
});

test('buildEvent is anonymous and rejects bad names', () => {
  const e = buildEvent({
    apiKey: 'k',
    name: 'link_clicked',
    distinctId: 'd',
    page,
    props: { location: 'contact' },
  });
  assert.equal(e.properties.$process_person_profile, false);
  assert.equal(e.properties.location, 'contact');
  assert.equal(buildEvent({ apiKey: 'k', name: '$pageview', distinctId: 'd', page }).event, '$pageview');
  assert.throws(() => buildEvent({ apiKey: 'k', name: 'Bad Name', distinctId: 'd', page }));
});

test('shouldTrack skips dev, bots and opted-out visitors', () => {
  assert.ok(shouldTrack({ hostname: 'bryaneaton.com' }));
  assert.ok(!shouldTrack({ hostname: 'localhost' }));
  assert.ok(!shouldTrack({ hostname: 'bryaneaton.com', webdriver: true }));
  assert.ok(!shouldTrack({ hostname: 'bryaneaton.com', doNotTrack: '1' }));
  assert.ok(!shouldTrack({ hostname: 'bryaneaton.com', globalPrivacyControl: true }));
});

test('linkProps reports outbound links only', () => {
  assert.equal(linkProps('#work', 'bryaneaton.com', 'nav', 'Work'), null);
  assert.equal(linkProps('https://bryaneaton.com/x', 'bryaneaton.com', 'nav', 'x'), null);
  const p = linkProps('https://github.com/bryaneaton13?tab=repos', 'bryaneaton.com', 'contact', ' GitHub ');
  assert.deepEqual(p, {
    link_url: 'https://github.com/bryaneaton13',
    link_domain: 'github.com',
    location: 'contact',
    link_text: 'GitHub',
  });
});
