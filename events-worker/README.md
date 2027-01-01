# Purrfall events + grant worker

One Cloudflare Worker (`purrfall-events`) covering both server needs:

| Route | Purpose |
|---|---|
| `POST /events` | Anonymous **opt-in** gameplay events from `../analytics-client.js` → KV `EVENTS` |
| `GET /aggregate` | Simple counts (by type, room win/loss by level, distinct installs/sessions). Secret-protected, fail-closed. |
| `GET /claim` | Stripe purchase-grant verification (same hardened pattern as `gem-jam-grant-worker`) → KV `CLAIMS` |

Shop grants verified by `/claim` (expected `amount_total`, cents):
`lamp` 99 ($0.99 amber lamp theme), `lullaby` 199 ($1.99 lullabies),
`coins500` 99, `coins1500` 199, `coins5000` 499 (Dream Coin packs; amounts
collide with lamp/lullaby, so set Payment Link metadata `grant=<item>`),
`noads` 299 ($2.99 remove automatic interstitials — only sell once
interstitials actually exist, per Henchmen.md).

**Status: code complete, NOT deployed.** Deploy needs Jawanza's go-ahead
(Cloudflare account change). The client is safe to ship first: default OFF,
opt-in only, failed POSTs queue offline (cap 500) and never block gameplay.

## How it works

- **Events**: client batches ≤50, POSTs JSON (as `text/plain` so it stays a
  CORS-simple request; worker parses the body). Worker enforces 64 KB body /
  100 events per batch, validates every event against the measurement-contract
  allowlist (mode must be `story`/`guest` — demo/ref/creative/test never
  stored), skips invalid events instead of failing the batch, and stores each
  event in KV under `ev:<UTC date>:<installHash>:<eventId>` with a 90-day TTL.
  The event-id key makes replays idempotent (dedupe). Only a SHA-256 hash of
  the install id is sent/stored; no IP, name, or email is saved.
- **Aggregate**: `GET /aggregate?date=YYYY-MM-DD&days=1..7` (default today
  UTC). Requires header `X-Aggregate-Key: <secret>` (preferred) or `?key=`.
  If `AGGREGATE_KEY` is unset the route returns 503 — it never runs open.
  Scan capped at 5,000 events per call (`truncated: true` if hit); fine for a
  playtest cohort, revisit before any large launch.
- **Claim**: game returns from Stripe with `?grant=<item>&session_id={CHECKOUT_SESSION_ID}`;
  client calls `/claim`, worker verifies the Checkout Session with Stripe
  server-side (paid + complete + exact amount + USD, plus `metadata.grant`
  match if the Payment Link sets it) and marks the session claimed once in KV
  (365-day TTL). Spoofed `?grant=` URLs grant nothing. Fail-closed (503) until
  `CLAIMS` + `STRIPE_SECRET_KEY` are configured.
- **CORS**: only `https://jiinzaa-creates.github.io` is echoed. Rate limiting:
  body/batch caps are in-code; add the dashboard rate-limit rule below for
  per-IP throttling.

## Deploy steps (Cloudflare dashboard — coordinator/Jawanza)

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Create Worker**.
   Name it exactly **`purrfall-events`** → **Deploy** (placeholder), then
   **Edit code**, replace the contents with this folder's `worker.js`,
   **Deploy** again.
   - Resulting URL: `https://purrfall-events.<account-subdomain>.workers.dev`.
     The client default assumes subdomain `jiinzaa`
     (`https://purrfall-events.jiinzaa.workers.dev/events`). **Verify the real
     subdomain** on the worker's overview page; if it differs, set
     `eventsUrl` in the client's `init({...})` call (and the game's
     `CLAIM_URL`) to the real one.
2. **KV namespaces**: dashboard → **Storage & Databases** → **KV** → **Create
   namespace** twice: `purrfall-events-kv` and `purrfall-claims-kv`.
3. **Bindings**: worker `purrfall-events` → **Settings** → **Bindings** →
   **Add** → **KV namespace**: variable name **`EVENTS`** →
   `purrfall-events-kv`; again variable name **`CLAIMS`** →
   `purrfall-claims-kv`. (Variable names must match exactly; namespace names
   are free.) Redeploy if prompted.
4. **Secrets**: worker → **Settings** → **Variables and Secrets** → **Add** →
   type **Secret**:
   - `AGGREGATE_KEY` — a long random string (generate locally, e.g.
     `openssl rand -hex 32`; store it in the password manager, never in git).
   - `STRIPE_SECRET_KEY` — restricted key from the YSJ Studio Stripe account
     with **read-only Checkout Sessions** permission (same as Gem Jam worker).
     Only needed when the shop goes live; `/claim` stays 503 until set.
5. **Rate limit (recommended)**: worker → **Settings** → **Rate limiting** (or
   Security → WAF → Rate limiting rules): e.g. 60 requests/minute per IP on
   path `/events`. Free plan includes one rule.
6. **Verify** (replace subdomain/key):
   ```sh
   curl https://purrfall-events.jiinzaa.workers.dev/
   # {"ok":true,"service":"purrfall-events"}

   curl -X POST https://purrfall-events.jiinzaa.workers.dev/events \
     -H 'Content-Type: text/plain' \
     -d '{"events":[{"id":"test-event-0001","type":"session_start","ts":'$(date +%s000)',"installHash":"0123456789abcdef0123456789abcdef","sessionId":"test-session-01","build":"purrfall-v2","mode":"story","level":1,"room":null,"elapsedMs":0,"detail":{}}]}'
   # {"ok":true,"accepted":1,"duplicates":0,"rejected":0}  (re-run -> duplicates:1)

   curl -H 'X-Aggregate-Key: <AGGREGATE_KEY>' \
     'https://purrfall-events.jiinzaa.workers.dev/aggregate?days=1'
   # counts incl. the test event; without the header -> 401

   curl 'https://purrfall-events.jiinzaa.workers.dev/claim?grant=lamp&session_id=cs_test123'
   # 502 stripe_lookup_failed (or 503 until STRIPE_SECRET_KEY is set) — never ok
   ```
   Note the curl test event lands in real KV (90-day TTL); use a `build` value
   like `curl-test` so it's easy to spot/exclude in aggregates.
7. **Stripe Payment Links** (when shop approved): create links for lamp
   $0.99 / lullaby $1.99 / noads $2.99 on the YSJ Studio account; set each
   link's after-payment redirect to
   `https://jiinzaa-creates.github.io/purrfall/?grant=<item>&session_id={CHECKOUT_SESSION_ID}`
   and, if the link editor allows metadata, `grant=<item>`. Point the game's
   `CLAIM_URL` at `https://purrfall-events.jiinzaa.workers.dev/claim`.
   The game must apply a grant **only** on `{ok:true}` from `/claim`, and
   treat `already_claimed` as "already owned" (restore path), never re-grant.

## Client integration

See the header of `../analytics-client.js` for the exact 6-step snippet
(init, `log()` forward, pause toggle, first-session-end prompt). Coordinator
integrates into ui.html/dist — this workstream intentionally did not touch
them (parallel monetization edits). Privacy copy to merge first:
`PRIVACY-UPDATE.md` in this folder.

## Limits / notes

- KV free tier: 1,000 writes/day, 100k reads/day. One write per accepted
  event — fine for a playtest cohort; a launch-scale audience needs a
  different store (or sampled/batch-blob writes). Watch usage in dashboard.
- KV eventual consistency: aggregate counts can lag seconds; dedupe is
  key-idempotent so replays never double-count.
- Retention: events auto-expire after 90 days; claims after 365 days.
- Opt-out on the client stops collection and discards the unsent queue;
  already-sent events are anonymous (hashed id) and expire on the TTL —
  there is no per-person record to delete. Say exactly that in privacy copy.
