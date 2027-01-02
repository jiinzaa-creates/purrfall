// Purrfall anonymous opt-in analytics client (Workstream 3).
// Safe to ship before the events worker exists: default OFF, nothing is
// collected or sent until the player explicitly opts in, failed POSTs queue
// offline (capped) and never block or throw into gameplay.
//
// INTEGRATION (coordinator — ui.html/dist are edited elsewhere in parallel):
// 1. Inline this file into the game page script (single-file build; if
//    served as a separate file instead, add it to sw.js ASSETS precache and
//    load it before the game script). It defines PurrfallAnalytics.
// 2. After `save`/`mode`/`room` exist, initialize once:
//      PurrfallAnalytics.init({
//        build: 'purrfall-v2',              // bump with each release
//        // eventsUrl: 'https://purrfall-events.jiinzaa.workers.dev/events',
//        getContext: () => ({ mode, level: save.l + 1, room: room && room.id }),
//      });
// 3. Forward the existing local log (local JSON export stays untouched):
//    inside log(type, detail), after the save.events push, add:
//      PurrfallAnalytics.track(type, detail);
//    Existing names map to the measurement contract automatically
//    (room_open->room_start, room_won->room_win, out_of_taps->room_loss,
//     level_won->level_win, tap->pop).
// 4. Pause menu toggle — in pause(), add to buttons:
//      [PurrfallAnalytics.optInLabel(), () => { PurrfallAnalytics.toggleOptIn(); pause(); }]
// 5. First-session-end prompt — call once where a first session naturally
//    ends (e.g. in finish() when the level-complete popup is shown, or the
//    guest-win popup), passing the existing popup() helper:
//      PurrfallAnalytics.maybePrompt(popup);
//    It no-ops unless undecided, unprompted, and not an excluded session.
// 6. Optional: include PurrfallAnalytics.exportJSON() in exportData() payload
//    as `analytics` so queued-but-unsent events ride along in local exports.
//
// Excluded sessions (never collected, even if opted in): ?ref, ?creative or
// ?test in the URL, and demo mode. No name/email/payment data is ever read.
(function () {
  'use strict';
  var EVENTS_URL = 'https://purrfall-events.jiinzaa.workers.dev/events';
  var STORE_KEY = 'ysj.purrfall.analytics.v1';
  var QUEUE_CAP = 500;          // oldest dropped beyond this
  var BATCH_MAX = 50;
  var FLUSH_MS = 15000;
  var BACKOFF_MS = 60000;

  var ALLOWED = {};
  ('first_open session_start first_tap room_start invalid_tap pop landing wave ' +
   'chain_end room_win room_loss retry level_win next_started session_hidden ' +
   'resumed streak_earned streak_lost bonus_applied quilt_view patch_earned ' +
   'guest_view guest_start guest_win guest_stamp revive_eligible offer_shown ' +
   'ad_requested ad_failed ad_cancelled ad_completed grant_applied revived_win ' +
   'interstitial_shown shop_open purchase_verified restored ' +
   'powerup_use powerup_buy coin_earn coin_spend coin_pack_purchase ' +
   'cosmetic_buy cosmetic_equip cosmetic_preview ' +
   'share_click share_complete share_cancelled challenge_start challenge_complete invite_redeem ' +
   'menu_unlock menu_view menu_play menu_nav login_view login_claim kitten_rename kitten_skin near_miss_offer near_miss_hint')
    .split(' ').forEach(function (t) { ALLOWED[t] = 1; });
  var ALIAS = { room_open: 'room_start', room_won: 'room_win',
                out_of_taps: 'room_loss', level_won: 'level_win', tap: 'pop' };
  var DROP_KEYS = { ref: 1, creative: 1, test: 1, source: 1, name: 1 };

  var cfg = { build: 'purrfall-v2', eventsUrl: EVENTS_URL, getContext: null };
  var state = { optIn: null, prompted: false, installId: null, firstOpenSent: false, queue: [] };
  var sessionId = uuid();
  var installHash = null;       // resolved async; raw installId never sent
  var hashReady = null;
  var activeMs = 0, visibleSince = null, sessionStarted = false;
  var flushing = false, nextFlushAt = 0, timer = null, firstTapSent = false;

  function uuid() {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        if (raw.optIn === true || raw.optIn === false) state.optIn = raw.optIn;
        state.prompted = !!raw.prompted;
        state.firstOpenSent = !!raw.firstOpenSent;
        if (typeof raw.installId === 'string') state.installId = raw.installId;
        if (Array.isArray(raw.queue)) state.queue = dedupe(raw.queue).slice(-QUEUE_CAP);
      }
    } catch (e) {}
    if (!state.installId) state.installId = uuid();
  }
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function dedupe(events) {
    var seen = {}, out = [];
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev && typeof ev.id === 'string' && !seen[ev.id]) { seen[ev.id] = 1; out.push(ev); }
    }
    return out;
  }
  function hashInstall() {
    if (!hashReady) {
      hashReady = (async function () {
        try {
          var buf = await crypto.subtle.digest('SHA-256',
            new TextEncoder().encode('purrfall:' + state.installId));
          installHash = Array.from(new Uint8Array(buf))
            .map(function (b) { return b.toString(16).padStart(2, '0'); })
            .join('').slice(0, 32);
        } catch (e) { // non-secure context fallback: FNV-1a, still not the raw id
          var h1 = 0x811c9dc5, h2 = 0x01000193, s = 'purrfall:' + state.installId;
          for (var i = 0; i < s.length; i++) {
            h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
            h2 = Math.imul(h2 ^ (s.charCodeAt(i) + i), 0x85ebca6b) >>> 0;
          }
          installHash = (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(2);
        }
        return installHash;
      })();
    }
    return hashReady;
  }
  function excluded() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.has('ref') || q.has('creative') || q.has('test')) return true;
    } catch (e) {}
    var ctx = context();
    return ctx.mode === 'demo' || ctx.mode === 'ref' || ctx.mode === 'creative' || ctx.mode === 'test';
  }
  function context() {
    try { return (cfg.getContext && cfg.getContext()) || {}; } catch (e) { return {}; }
  }
  function elapsed() {
    return Math.round(activeMs + (visibleSince ? performance.now() - visibleSince : 0));
  }
  function sanitize(detail) {
    var out = {}, n = 0;
    if (!detail || typeof detail !== 'object') return out;
    for (var k in detail) {
      if (n >= 12 || DROP_KEYS[k] || !/^[a-zA-Z][a-zA-Z0-9_]{0,23}$/.test(k)) continue;
      var v = detail[k];
      if (typeof v === 'number' && isFinite(v)) out[k] = Math.round(v * 1000) / 1000;
      else if (typeof v === 'boolean') out[k] = v;
      else if (typeof v === 'string' && v.length <= 32) out[k] = v;
      else continue;
      n++;
    }
    return out;
  }

  function track(type, detail) {
    try {
      if (state.optIn !== true || excluded()) return;
      type = ALIAS[type] || type;
      if (!ALLOWED[type]) return;
      if (type === 'pop' && !firstTapSent) { firstTapSent = true; track('first_tap', {}); }
      var ctx = context();
      var ev = {
        id: uuid(), type: type, ts: Date.now(),
        sessionId: sessionId, build: cfg.build,
        mode: ctx.mode === 'guest' ? 'guest' : 'story',
        level: Number.isInteger(ctx.level) ? ctx.level : null,
        room: (typeof ctx.room === 'string' || Number.isInteger(ctx.room)) ? String(ctx.room).slice(0, 32) : null,
        elapsedMs: elapsed(),
        detail: sanitize(detail),
      };
      // Stamp the hashed install id once ready; queue order is preserved
      // because enqueue happens in hash-resolution order for same-tick calls.
      hashInstall().then(function (h) {
        ev.installHash = h;
        if (state.optIn !== true) return; // opted out while hashing
        state.queue = dedupe(state.queue.concat(ev)).slice(-QUEUE_CAP);
        persist();
        scheduleFlush();
      }).catch(function () {});
    } catch (e) { /* analytics must never break gameplay */ }
  }

  function scheduleFlush() {
    if (timer || !state.queue.length) return;
    timer = setTimeout(function () { timer = null; flush(false); }, FLUSH_MS);
  }
  function sendBatch(batch, useBeacon) {
    var body = JSON.stringify({ events: batch });
    if (useBeacon && navigator.sendBeacon) {
      // text/plain keeps it a CORS-simple request; worker parses JSON body.
      return Promise.resolve(
        navigator.sendBeacon(cfg.eventsUrl, new Blob([body], { type: 'text/plain;charset=UTF-8' })));
    }
    return fetch(cfg.eventsUrl, {
      method: 'POST', body: body, keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function flush(useBeacon) {
    if (flushing || state.optIn !== true || !state.queue.length) return Promise.resolve(false);
    if (!useBeacon && Date.now() < nextFlushAt) { scheduleFlush(); return Promise.resolve(false); }
    flushing = true;
    var batch = state.queue.slice(0, BATCH_MAX);
    return sendBatch(batch, useBeacon).then(function (ok) {
      flushing = false;
      if (ok) {
        var sent = {};
        batch.forEach(function (ev) { sent[ev.id] = 1; });
        state.queue = state.queue.filter(function (ev) { return !sent[ev.id]; });
        persist();
        if (state.queue.length) return flush(useBeacon);
      } else {
        nextFlushAt = Date.now() + BACKOFF_MS; // stay queued; cap bounds growth
        scheduleFlush();
      }
      return ok;
    }).catch(function () { flushing = false; return false; });
  }

  function startSession() {
    if (sessionStarted || state.optIn !== true || excluded()) return;
    sessionStarted = true;
    if (!document.hidden) visibleSince = performance.now();
    if (!state.firstOpenSent) {
      state.firstOpenSent = true; persist();
      track('first_open', {});
    }
    track('session_start', {});
    scheduleFlush(); // drain anything queued from a previous session
  }

  var api = {
    EVENTS_URL: EVENTS_URL,
    init: function (opts) {
      opts = opts || {};
      if (opts.build) cfg.build = String(opts.build).slice(0, 32);
      if (opts.eventsUrl) cfg.eventsUrl = String(opts.eventsUrl);
      if (typeof opts.getContext === 'function') cfg.getContext = opts.getContext;
      load(); persist(); hashInstall();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          if (visibleSince) { activeMs += performance.now() - visibleSince; visibleSince = null; }
          track('session_hidden', {});
          flush(true);
        } else {
          visibleSince = performance.now();
          track('resumed', {});
        }
      });
      addEventListener('pagehide', function () { flush(true); });
      startSession();
      return api;
    },
    track: track,
    flush: function () { return flush(false); },
    isOptedIn: function () { return state.optIn === true; },
    shouldPrompt: function () { return state.optIn === null && !state.prompted && !excluded(); },
    optInLabel: function () {
      return state.optIn === true ? 'Share anonymous play stats: ON'
           : state.optIn === false ? 'Share anonymous play stats: OFF'
           : 'Share anonymous play stats?';
    },
    setOptIn: function (on) {
      state.optIn = !!on;
      if (!on) { state.queue = []; } // opt-out discards unsent queued events
      persist();
      if (on) startSession();
    },
    toggleOptIn: function () { api.setOptIn(state.optIn !== true); return state.optIn; },
    // popup(title, text, buttons[[label, fn]]) — matches ui.html popup().
    maybePrompt: function (popup) {
      if (!api.shouldPrompt() || typeof popup !== 'function') return false;
      state.prompted = true; persist();
      popup('Help improve Purrfall?',
        'Share anonymous play stats (levels reached, rooms won or lost, ' +
        'session length)? No name, no email, nothing that identifies you. ' +
        'You can turn this off anytime in the pause menu.',
        [['Share stats', function () { api.setOptIn(true); }],
         ['No thanks', function () { api.setOptIn(false); }]]);
      return true;
    },
    exportJSON: function () {
      return { optIn: state.optIn, queuedEvents: state.queue.slice() };
    },
  };
  (typeof window!=="undefined"?window:globalThis).PurrfallAnalytics = api;
})();
