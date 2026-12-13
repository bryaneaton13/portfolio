# Shared Email & Contact Service — Concept Document

Drafted: December 13, 2026\
Applies to: `bryaneaton.com` (Portfolio), `versescapes.org` (VerseScapes), Trellis client fleet, `housereels.app` (Agency inquiries), and future static sites.

## Why build one shared service

Right now every static site solves contact forms differently, or skips them:

| Site | Current state | Gap |
|---|---|---|
| **Portfolio (`bryaneaton.com`)** | Static Astro 7 site. `Contact.astro` shows `Email: Coming soon` | No working contact form or live email address |
| **VerseScapes (`versescapes.vercel.app`)** | Vercel function `/api/requests` writes JSON to private Vercel Blob (`versescapes-requests`) | No email notifications; requires manual weekly dashboard checks |
| **Trellis (client sites)** | `services/forms` Cloudflare Worker + D1 + Resend + retry cron already coded | Not yet deployed with live D1 / Resend credentials |
| **BuildSpace.tech** | Standalone Vercel function `api/contact.js` → Resend (`@notifications.buildspace.tech`) | Single-site copy; duplicated boilerplate per repo |
| **HouseReels v2 (`/contact`)** | App-local Resend route (`AGENCY_INBOX_EMAIL`) | Works inside the app, but separate from static sites |

Spinning up a separate serverless function, Resend key, rate limiter, spam filter, and storage bucket for each static site creates unnecessary maintenance. One shared contact intake service lets every Astro or static HTML site stay 100% static while sharing deliverability, spam protection, durable logging, and instant email notifications.

---

## Core architecture

```
Static site form (Portfolio, VerseScapes, Trellis, ...)
  │  POST https://forms.<domain>/v1/sites/<siteId>/submit
  │  JSON (fetch) or standard form POST (progressive enhancement)
  ▼
Shared Forms Service (edge worker or single serverless API)
  ├── 1. Lookup <siteId> in server-side site registry
  ├── 2. Origin / CORS + Sec-Fetch-Site check against site allowlist
  ├── 3. Payload size cap (≤ 16 KB) + honeypot check (silent 200 for bots)
  ├── 4. Per-site field schema validation + HTML escaping
  ├── 5. Optional Turnstile verification + hashed IP rate limit (5 / 10 min)
  ├── 6. Persist submission to DB (zero-loss inbox even if email fails)
  └── 7. Send email via Resend (with idempotency key + retry backoff)
```

### Key design rules

1. **Recipient emails never appear in client HTML or JS.** Each `siteId` maps to its `to[]` recipients on the server. Scrapers cannot harvest addresses from static pages.
2. **Store first, email second.** Write every valid submission to the database before calling Resend. If Resend has an outage or misconfigured key, the message is still saved and retried on backoff (`10m → 1h → 6h`).
3. **One verified sender domain, per-site display names.** Verify a dedicated sending subdomain in Resend (for example `notifications.bryaneaton.com` or `mail.eatonventures.com`) with SPF, DKIM, and staged DMARC (`p=none` → `quarantine` → `reject`, matching `buildspacetech/docs/email-deliverability.md`). Send as `VerseScapes <forms@notifications.bryaneaton.com>` or `Bryan Eaton Portfolio <forms@notifications.bryaneaton.com>` with `reply_to` set to the visitor's email when supplied.
4. **No `mailto:` links to visitor domains inside the HTML body.** Rely on `reply_to` so Resend deliverability checks stay green.
5. **Submissions are untrusted data.** Escape all visitor fields before inserting into HTML templates; never let form fields override recipient, sender, or routing.

---

## Hosting options

| Option | Stack | Pros | Trade-offs |
|---|---|---|---|
| **Option A (Recommended): Reuse Trellis `services/forms`** | Cloudflare Workers + D1 + Resend + Cron (`*/10 * * * *`) | Code, D1 migrations, retry queue, Turnstile, and tests already exist in `~/Documents/Dev/trellis/services/forms`. Free tier handles thousands of submissions/mo with no commercial-use restriction. | Requires installing/logging into `wrangler` CLI and adding a Cloudflare DNS CNAME for `forms.<domain>`. |
| **Option B: BuildSpace / Vercel single service** | Vercel Function + BuildSpace Turso (`buildspace db`) + Resend | Stays inside existing Vercel + BuildSpace CLIs (already authed on `mini`). No Cloudflare account setup needed. | Requires porting the small `handler.ts` + `delivery.ts` + retry job; Vercel Hobby is non-commercial. |

**Recommendation:** Use **Option A** if you want Trellis client sites and personal sites (Portfolio, VerseScapes) on one production pipeline right away, since `trellis/services/forms` is already built and tested. If you want zero new vendors during today's 2-hour sprint, deploy **Option B** as a tiny repo (`shared-forms`) backed by a BuildSpace Turso DB, keeping the exact same `POST /v1/sites/:siteId/submit` API contract so sites can switch hosts without changing a single line of frontend code.

---

## Site registry contract

Each registered site gets a small declarative entry (no secrets in git):

```json
{
  "portfolio": {
    "name": "Bryan Eaton",
    "to": ["hello@bryaneaton.com"],
    "fromName": "bryaneaton.com",
    "origins": ["https://bryaneaton.com", "https://www.bryaneaton.com"],
    "fields": { "name": "required", "email": "required", "message": "required" },
    "turnstile": false,
    "rateLimit": { "windowMinutes": 10, "max": 5 }
  },
  "versescapes": {
    "name": "VerseScapes",
    "to": ["versescapes@bryaneaton.com"],
    "fromName": "VerseScapes Requests",
    "origins": ["https://versescapes.org", "https://versescapes.vercel.app"],
    "fields": { "message": "required", "email": "optional" },
    "turnstile": false,
    "rateLimit": { "windowMinutes": 10, "max": 3 }
  }
}
```

### API contract

- **Endpoint:** `POST /v1/sites/:siteId/submit`
- **Headers:** `Content-Type: application/json`, optional `Idempotency-Key: <uuid>`, `Accept: application/json`
- **Body:** site fields + hidden honeypot `website` (must be empty) + optional `_page`
- **Responses:**
  - `200 OK` `{ "ok": true, "id": "<uuid>" }` (also returned silently if honeypot tripped)
  - `400 Bad Request` `{ "ok": false, "error": "<validation detail>" }`
  - `403 Forbidden` `{ "ok": false, "error": "origin not allowed" }`
  - `429 Too Many Requests` `{ "ok": false, "error": "too many messages, try again later" }`

---

## Rollout across your sites

1. **Sender domain & Resend setup (10 min):**
   - Pick sending subdomain (e.g. `notifications.bryaneaton.com`).
   - Add Resend SPF + DKIM records in Vercel DNS (`vercel dns add bryaneaton.com ... --scope eaton-ventures`).
   - Add initial DMARC monitor record (`v=DMARC1; p=none; ...`).
   - Create one scoped Resend API key (`shared-forms-prod`).
2. **Deploy the shared service (15–20 min):**
   - Deploy `trellis/services/forms` (Option A: `npx wrangler login`, create D1 DB, run migrations, set `RESEND_API_KEY` + `FROM_EMAIL` + `OPS_EMAIL`, add `portfolio` and `versescapes` to `sites.json`), **or** deploy Option B on Vercel + BuildSpace Turso.
   - Smoke-test `GET /health` and one `POST /v1/sites/portfolio/submit` curl test.
3. **Wire Portfolio (`bryaneaton.com`) (10 min):**
   - Replace the `Email: Coming soon` card in `src/components/Contact.astro` with a minimal inline contact form (Name, Email, Message + hidden honeypot) that posts JSON with an `Idempotency-Key` to `/v1/sites/portfolio/submit`.
   - Keep `bryaneaton.com` 100% static Astro 7; run `npm run verify`.
4. **Wire VerseScapes (`versescapes.org`) (10 min):**
   - Point the home page request form to `/v1/sites/versescapes/submit` (message required, optional email).
   - Keep or retire the Vercel Blob store (`versescapes-requests`) once email notifications and DB storage are verified.
5. **Onboard Trellis & future sites (2 min each):**
   - Add an entry to `sites.json`, set allowed origins + recipient inbox, deploy.
