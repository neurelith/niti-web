# Lightweight Demo & Trial Response Collection

`niti-web` collects **Try Niti Free / Book Demo** submissions via a single zero-dependency Web/Vercel serverless endpoint (`POST /api/demo-request`) backed by lightweight environment-configured adapters—no Express server, ORM, or database cluster required.

## Captured Fields

Every submission validates and normalizes:

1. `fullName` — Full Name (required)
2. `email` — Work / Practice Email Address (required)
3. `referralSource` (+ optional `referralDetail`) — Where they heard about Niti (required)
4. `role` (+ optional `organization`) — What they do / Role (required)
5. `primaryUseCase` — Primary workflow use case (required)
6. `desiredFeatures` (+ optional `customFeatures`) — Selected feature modules and custom notes (at least one required)
7. `website` — Hidden honeypot field for silent spam filtering

## Option A: Local Development (Works Out of the Box)

Running `npm run dev` or `npm run preview` automatically mounts the Vite middleware for `POST /api/demo-request`.
Valid submissions are appended as newline-delimited JSON to:

```text
.data/demo-requests.ndjson
```

`.data/` is gitignored so local test entries are never committed. If you also configure `.env` variables below, local dev forwards to those adapters too.

## Option B: Google Sheets (Recommended Zero-Cost Production Store)

1. Open a new Google Sheet and go to **Extensions → Apps Script**.
2. Paste the contents of [`docs/google-sheets-apps-script.gs`](./google-sheets-apps-script.gs).
3. Click **Deploy → New deployment → Web app**, set **Execute as: Me**, **Who has access: Anyone**, and authorize.
4. Copy the generated `/exec` URL and add it in Vercel (or `.env`):
   ```env
   WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

## Option C: Slack or Discord Notifications

Set `WEBHOOK_URL` to a Slack Incoming Webhook (`https://hooks.slack.com/services/...`) or Discord Webhook (`https://discord.com/api/webhooks/...`). `api/demo-request.ts` auto-formats Slack blocks and Discord embeds.

## Option D: Resend Transactional Email

```env
RESEND_API_KEY=re_xxxxxxxxx
DEMO_NOTIFY_EMAIL=founders@your-domain.in
DEMO_FROM_EMAIL=Niti Demo <onboarding@resend.dev>
```

## Option E: Formspree / Static-Only Hosting

- **With Vercel `/api/demo-request`:** set `FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxx` in Vercel environment variables.
- **Static-only host (GitHub Pages / Cloudflare Pages static):** set `VITE_DEMO_ENDPOINT=https://formspree.io/f/xxxxxxx` (or your external relay URL) at build time so the frontend submits directly without needing `/api/demo-request`.

Multiple adapters can be enabled simultaneously—`api/demo-request.ts` fans out in parallel via `Promise.allSettled` and only returns `201 Created` when at least one adapter confirms persistence. If no adapter is configured on production, it returns `503 NOT_CONFIGURED` so submissions are never silently dropped, and the UI surfaces an explicit `mailto:` + copy-brief fallback.
