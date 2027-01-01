# Purrfall — Deploy Plan (NOT deployed; needs Jawanza approval)

Greenlit 2026-12-30. `dist/` is deploy-ready. Nothing below has been executed.

## Deploy steps (on approval)
1. Create public repo `jiinzaa-creates/purrfall` (gh CLI, logged in as jiinzaa-creates).
2. Push contents of `dist/` to `main` root: `index.html`, `manifest.webmanifest`,
   `sw.js`, `privacy.html`, `icons/` (4 PNGs).
3. Enable GitHub Pages from `main` root → live at
   https://jiinzaa-creates.github.io/purrfall/
4. Verify live: page title, manifest, sw.js (`purrfall-v1`), icons, privacy.html all 200;
   install prompt on Android Chrome; iOS Share → Add to Home Screen hint in pause menu.
5. Optional: link from root landing page (jiinzaa-creates.github.io) next to Gem Jam.

## Monetization (later, separate approvals)
- AdSense: site `jiinzaa-creates.github.io` already added/verified (review pending as of
  2026-12-29); `/purrfall/` is covered by the same domain + root ads.txt. No code change
  needed in dist today — ad wiring (H5 rewarded revive per Henchmen.md gates) only after
  AdSense approval + Jawanza go-ahead. Never offer interstitial removal unless
  interstitials exist.
- Stripe (new YSJ Studio account acct_1UrzB1PWcza8rzJP): products later if IAP approved —
  $0.99 amber lamp theme, $1.99 lullabies, $2.99 remove automatic ads (Henchmen.md).
  Grant verification must reuse the hardened Worker pattern; never trust local flags.

## Cache / save isolation
- SW cache `purrfall-v1`; activation deletes only old `purrfall-*` caches — Gem Jam
  caches untouched. localStorage key `ysj.purrfall.lab.v1` distinct from Gem Jam keys.

## Pre-deploy checklist
- [x] Verification suite passes (generate/check/bundle/integration)
- [x] dist JS/SW syntax, manifest JSON, local-server 200s for all 9 assets
- [x] Press-outline / release-commit / slide-off-cancel implemented + tested headless
- [x] Stats Copy JSON export, sound toggle, low-motion toggle in pause menu
- [ ] Jawanza phone playtest (visual/feel unverified headless)
- [ ] Jawanza deploy approval

## Revenue build v3 (2026-12-31, Jawanza: "Lets fix all this")
Deployed to jiinzaa-creates/purrfall (Pages, main root) as `purrfall-v3`:
- Rewarded revive per Henchmen.md gates + honest ad-unavailable fallback; interstitial after L10 with spacing; pause Shop after L5 with 3 IAP slots as disabled "Coming soon" placeholders (no Stripe links yet — see blockers).
- Content: 50 levels / 150 rooms, 28 guest boards, weekly event + moonlit bedspread live-ops (local).
- Creative capture states ?creative=A|B|C + creative/ briefs/tracker (no posting).
- Analytics: opt-in anonymous client integrated (default OFF); events/claim Worker code in events-worker/ NOT yet deployed to Cloudflare (connector not connected; dashboard step for parent/Jawanza). Grant CLAIM_URL points at purrfall-events worker /claim and fails safe until deployed.
- Economy: no consumable currency; fail-offer copy honest, free retry always.

### Remaining blockers (parent/browser steps)
1. Stripe: connector only exposes old YSJ STUDIO acct_1S4Up6Rq9h9dCtBv, NOT new acct_1UrzB1PWcza8rzJP. Create 3 products + payment links in dashboard (lamp $0.99 / lullaby $1.99 / noads $2.99, redirects ?grant=<item>&session_id={CHECKOUT_SESSION_ID}), save URLs to STRIPE_LINKS.json, rebundle, redeploy.
2. Cloudflare: deploy events-worker/worker.js as purrfall-events + KV EVENTS/CLAIMS + secrets AGGREGATE_KEY, STRIPE_SECRET_KEY (restricted read-only Checkout Sessions in new account). Steps in events-worker/README.md. Confirm workers.dev subdomain.
3. AdSense review pending — real ads untested; fallback revive is live path until approval.

## Power-ups v6 (2026-12-31, tester request)
Deployed purrfall-v6: power-up bar (Extra Tap/Hint Paw/Shuffle/Pop Star/Undo), Dream Coins (earn room 10+streak bonus / level 25 / guest 30 / weekly 50; starter 100 + 2 each), shop redesign (coin packs, coin-priced power-ups, Cozy Bundle 120, permanent extras), analytics powerup_use/powerup_buy/coin_earn/coin_spend/coin_pack_purchase. Tests: check/integration/monetization/powerup-test all pass.
### Browser blockers remaining
1. Stripe (Jawanza's Chrome, YSJ Studio acct_1UrzB1PWcza8rzJP): create coin-pack products + Payment Links (500 Dream Coins $0.99 grant=coins500, 1500 $1.99 grant=coins1500, 5000 $4.99 grant=coins5000; redirects ?grant=<item>&session_id={CHECKOUT_SESSION_ID}; set metadata grant=<item> if editor allows — amounts collide with lamp/lullaby). Save URLs into STRIPE_LINKS.json keys coins500/coins1500/coins5000, `node bundle.js`, bump SW, push dist.
2. Cloudflare (his Chrome): redeploy events-worker/worker.js (new GRANTS coins500:99/coins1500:199/coins5000:499 + new event types) via editor Explorer Upload to purrfall-events; do NOT touch installed secrets/KV. Until redeployed, coin-pack claims fail safe (nothing granted).
