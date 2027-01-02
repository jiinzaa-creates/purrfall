// Purrfall events + purchase-grant worker (Cloudflare Worker, free tier).
//
// Routes:
//   POST /events     anonymous opt-in gameplay events -> KV `EVENTS`
//   GET  /aggregate  simple counts (secret: AGGREGATE_KEY, fail closed)
//   GET  /claim      Stripe Checkout Session grant verification -> KV `CLAIMS`
//
// Bindings/secrets (see README.md for exact dashboard steps):
//   KV EVENTS, KV CLAIMS, secrets STRIPE_SECRET_KEY, AGGREGATE_KEY.
// No PII is stored: events carry a hashed install id only; IPs are not saved.

const ALLOWED_ORIGIN = "https://jiinzaa-creates.github.io";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_BATCH = 100;
const EVENT_TTL_SECONDS = 60 * 60 * 24 * 90;   // 90-day retention (privacy page)
const CLAIM_TTL_SECONDS = 60 * 60 * 24 * 365;
const AGGREGATE_SCAN_CAP = 5000;

// Purrfall shop (Henchmen.md): expected Stripe amount_total in cents.
// Coin packs share amounts with lamp/lullaby ($0.99/$1.99), so the grant
// name in the claim URL selects the item and the amount must match it; if
// the Payment Link sets metadata.grant, it must also match (checked in /claim).
// Each Checkout Session can be claimed once, so a session cannot be replayed
// for a second item.
const GRANTS = { lamp: 99, lullaby: 199, noads: 299, coins500: 99, coins1500: 199, coins5000: 499, galaxy_pack: 299, royal_pack: 499 };

const EVENT_TYPES = new Set((
  "first_open session_start first_tap room_start invalid_tap pop landing wave " +
  "chain_end room_win room_loss retry level_win next_started session_hidden " +
  "resumed streak_earned streak_lost bonus_applied quilt_view patch_earned " +
  "guest_view guest_start guest_win guest_stamp revive_eligible offer_shown " +
  "ad_requested ad_failed ad_cancelled ad_completed grant_applied revived_win " +
  "interstitial_shown shop_open purchase_verified restored " +
  "powerup_use powerup_buy coin_earn coin_spend coin_pack_purchase cosmetic_buy cosmetic_equip cosmetic_preview share_click share_complete share_cancelled challenge_start challenge_complete invite_redeem menu_unlock menu_view menu_play menu_nav login_view login_claim kitten_rename kitten_skin near_miss_offer near_miss_hint"
).split(" "));

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Aggregate-Key",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (origin === ALLOWED_ORIGIN) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
const json = (request, obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(request) },
  });

// Constant-time-ish string compare for the aggregate secret.
function secretEquals(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function sanitizeDetail(detail) {
  const out = {};
  if (!detail || typeof detail !== "object" || Array.isArray(detail)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(detail)) {
    if (n >= 12 || !/^[a-zA-Z][a-zA-Z0-9_]{0,23}$/.test(k)) continue;
    if (k === "ref" || k === "creative" || k === "test" || k === "source" || k === "name") continue;
    if (typeof v === "number" && Number.isFinite(v)) out[k] = Math.round(v * 1000) / 1000;
    else if (typeof v === "boolean") out[k] = v;
    else if (typeof v === "string" && v.length <= 32) out[k] = v;
    else continue;
    n++;
  }
  return out;
}

// Returns a cleaned event or null. Individual bad events are skipped, not
// fatal to the batch (a queued offline batch must not poison the rest).
function validateEvent(ev, now) {
  if (!ev || typeof ev !== "object") return null;
  if (typeof ev.id !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(ev.id)) return null;
  if (!EVENT_TYPES.has(ev.type)) return null;
  if (typeof ev.installHash !== "string" || !/^[0-9a-f]{16,64}$/.test(ev.installHash)) return null;
  if (typeof ev.sessionId !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(ev.sessionId)) return null;
  if (typeof ev.build !== "string" || ev.build.length > 32) return null;
  if (ev.mode !== "story" && ev.mode !== "guest") return null; // demo/ref/test excluded
  if (!Number.isFinite(ev.ts)) return null;
  // Accept offline-queued events up to 30 days old; reject future clock junk.
  if (ev.ts < now - 30 * 86400e3 || ev.ts > now + 86400e3) return null;
  const level = Number.isInteger(ev.level) && ev.level >= 1 && ev.level <= 99 ? ev.level : null;
  const room = typeof ev.room === "string" && ev.room.length <= 32 ? ev.room : null;
  const elapsedMs = Number.isFinite(ev.elapsedMs)
    ? Math.min(Math.max(Math.round(ev.elapsedMs), 0), 86400e3) : 0;
  return {
    id: ev.id, type: ev.type, ts: Math.round(ev.ts),
    installHash: ev.installHash, sessionId: ev.sessionId,
    build: ev.build, mode: ev.mode, level, room, elapsedMs,
    detail: sanitizeDetail(ev.detail),
  };
}

async function handleEvents(request, env) {
  if (!env.EVENTS) return json(request, { error: "events_not_configured" }, 503);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BODY_BYTES) return json(request, { error: "too_large" }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return json(request, { error: "too_large" }, 413);

  let payload;
  try { payload = JSON.parse(text); } catch { return json(request, { error: "bad_json" }, 400); }
  const events = payload && payload.events;
  if (!Array.isArray(events) || events.length === 0 || events.length > MAX_BATCH)
    return json(request, { error: "bad_batch" }, 400);

  const now = Date.now();
  let accepted = 0, duplicates = 0, rejected = 0;
  const seenInBatch = new Set();
  for (const raw of events) {
    const ev = validateEvent(raw, now);
    if (!ev) { rejected++; continue; }
    if (seenInBatch.has(ev.id)) { duplicates++; continue; }
    seenInBatch.add(ev.id);
    const day = new Date(ev.ts).toISOString().slice(0, 10); // UTC day of event
    const key = `ev:${day}:${ev.installHash}:${ev.id}`;
    // Dedupe by event id. KV is eventually consistent, so a same-second
    // replay could slip through; the key itself is identical, so the second
    // put overwrites with the same value — counts stay correct.
    if (await env.EVENTS.get(key)) { duplicates++; continue; }
    await env.EVENTS.put(key, JSON.stringify(ev), { expirationTtl: EVENT_TTL_SECONDS });
    accepted++;
  }
  return json(request, { ok: true, accepted, duplicates, rejected });
}

async function handleAggregate(request, env, url) {
  if (!env.AGGREGATE_KEY) return json(request, { error: "aggregate_not_configured" }, 503);
  const provided = request.headers.get("X-Aggregate-Key") || url.searchParams.get("key") || "";
  if (!secretEquals(provided, env.AGGREGATE_KEY))
    return json(request, { error: "unauthorized" }, 401);
  if (!env.EVENTS) return json(request, { error: "events_not_configured" }, 503);

  const daysParam = Math.min(Math.max(parseInt(url.searchParams.get("days") || "1", 10) || 1, 1), 7);
  const startParam = url.searchParams.get("date"); // YYYY-MM-DD, default today UTC
  const start = /^\d{4}-\d{2}-\d{2}$/.test(startParam || "")
    ? Date.parse(startParam + "T00:00:00Z") : Date.now();

  const byType = {}, byLevelWin = {}, byLevelLoss = {};
  const installs = new Set(), sessions = new Set();
  let total = 0, scanned = 0, truncated = false;

  for (let d = 0; d < daysParam && !truncated; d++) {
    const day = new Date(start - d * 86400e3).toISOString().slice(0, 10);
    let cursor;
    do {
      const page = await env.EVENTS.list({ prefix: `ev:${day}:`, cursor, limit: 1000 });
      for (const { name } of page.keys) {
        if (scanned >= AGGREGATE_SCAN_CAP) { truncated = true; break; }
        scanned++;
        const raw = await env.EVENTS.get(name);
        if (!raw) continue;
        let ev;
        try { ev = JSON.parse(raw); } catch { continue; }
        total++;
        byType[ev.type] = (byType[ev.type] || 0) + 1;
        installs.add(ev.installHash);
        sessions.add(ev.sessionId);
        if (ev.level != null && ev.type === "room_win")
          byLevelWin[ev.level] = (byLevelWin[ev.level] || 0) + 1;
        if (ev.level != null && ev.type === "room_loss")
          byLevelLoss[ev.level] = (byLevelLoss[ev.level] || 0) + 1;
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor && !truncated);
  }
  return json(request, {
    ok: true, days: daysParam, total,
    distinctInstalls: installs.size, distinctSessions: sessions.size,
    byType, roomWinByLevel: byLevelWin, roomLossByLevel: byLevelLoss,
    truncated,
  });
}

// Same hardened pattern as gem-jam-grant-worker: the game redirects back
// from Stripe with ?grant=<item>&session_id=<cs_...>; verify server-side
// (paid, complete, exact amount, USD) and allow each session once via KV.
// A spoofed ?grant= URL grants nothing. Fail closed if unconfigured.
async function handleClaim(request, env, url) {
  if (!env.CLAIMS || !env.STRIPE_SECRET_KEY)
    return json(request, { error: "claim_not_configured" }, 503);
  const sessionId = url.searchParams.get("session_id") || "";
  const grant = url.searchParams.get("grant") || "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId) || !(grant in GRANTS))
    return json(request, { error: "bad_request" }, 400);

  if (await env.CLAIMS.get(sessionId)) return json(request, { error: "already_claimed" }, 409);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions/" + sessionId, {
    headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY },
  });
  if (!res.ok) return json(request, { error: "stripe_lookup_failed" }, 502);
  const session = await res.json();

  if (session.payment_status !== "paid" || session.status !== "complete")
    return json(request, { error: "not_paid" }, 402);
  if (session.amount_total !== GRANTS[grant] || session.currency !== "usd")
    return json(request, { error: "amount_mismatch" }, 400);
  const metaGrant = session.metadata && session.metadata.grant;
  if (metaGrant && metaGrant !== grant)
    return json(request, { error: "grant_mismatch" }, 400);

  await env.CLAIMS.put(sessionId, grant, { expirationTtl: CLAIM_TTL_SECONDS });
  return json(request, { ok: true, grant });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    try {
      if (url.pathname === "/events" && request.method === "POST")
        return await handleEvents(request, env);
      if (url.pathname === "/aggregate" && request.method === "GET")
        return await handleAggregate(request, env, url);
      if (url.pathname === "/claim" && request.method === "GET")
        return await handleClaim(request, env, url);
      if (url.pathname === "/" && request.method === "GET")
        return json(request, { ok: true, service: "purrfall-events" });
      return json(request, { error: "not_found" }, 404);
    } catch {
      return json(request, { error: "internal" }, 500);
    }
  },
};
