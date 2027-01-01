# Purrfall — Google Play Store Prep (paste-ready)

**Status:** Prep only. Nothing registered, paid, uploaded, or submitted.
**Date prepared:** 2026-12-31
**Package name:** `com.ysjstudio.purrfall`
**Privacy policy URL:** https://jiinzaa-creates.github.io/purrfall/privacy.html
**Developer / publisher name to use:** YSJ Studio
**Web version (reference):** https://jiinzaa-creates.github.io/purrfall/

> Read §11 (Payments — RESOLVED: Google Play Billing on Android) and §14
> (His gates) before submitting anything. The web/PWA build keeps Stripe;
> the native Android build routes the same shop to Play Billing and never
> shows or follows Stripe links.

---

## 1. Store listing — paste-ready text

### App title (max 30 characters) — 25/30

```
Purrfall: Cozy Cat Puzzle
```

### Short description (max 80 characters) — 66/80

```
Tap pillows, pop matching patches, and tuck every kitten into bed.
```

### Full description (max 4,000 characters) — 2,017/4,000

Paste exactly as written between the fences. No promotional claims about
downloads, ratings, or rankings. Every feature named below exists in the
current build.

```
One tap. Three naps.

Purrfall is a cozy pillow-popping puzzle. Kittens sit on stacks of pillows,
waiting for bedtime. Tap a pillow and its whole matching patch pops — matching
pillows join across stacks, even diagonally, not just in one column.

When a kitten's stack empties, it lands in bed. And here is the twist: every
landing clears the lowest pillow under each remaining kitten. One good tap can
land the next kitten, and the next, in a soft cascade of naps.

HOW TO PLAY
• Tap a pillow to pop its whole matching patch
• Matching pillows connect side to side and diagonally
• Empty a stack and the kitten lands in bed
• Each landing clears a pillow under every other kitten
• You have a limited number of taps in each room — plan the cascade
• Run out of taps? Retry the same room for free, as many times as you like

WHAT'S INSIDE
• 50 levels and 150 rooms, from gentle first naps to five-kitten puzzles
• A daily guest kitten: one special room each day, with its own reward
• A weekly event with a rotating theme and a quilt patch to earn
• A quilt that fills in as you play — 50 patches to sew, plus guest stamps
• Five power-ups when you want a hand: Extra Tap, Hint Paw, Shuffle,
  Pop Star, and Undo
• Dream Coins earned by playing, spent on power-ups in the shop
• A three-win streak bonus that adds a tap when you are on a roll
• Soft synthesized notes, purrs, and lullaby sounds, with mute controls
• Reduced-motion support and large, thumb-friendly tap targets
• Plays offline; your progress stays on your device

COZY, NOT PUNISHING
There are no timers and no lives. Missing a day costs nothing, and a missed
weekly event keeps every patch you have already earned. Every room can be
finished without buying anything, and retrying is always free.

Purrfall contains ads, including optional rewarded ads you can choose to
watch for an extra tap, and offers optional in-app purchases. Dream Coins and
power-ups can also be earned in normal play and have no cash value.

Tuck them in. One tap at a time.
```

### Category and tags

| Field | Paste / select |
|---|---|
| App or game | Game |
| Category | Puzzle |
| Tags (pick up to 5 in Console; choose closest available) | Puzzle, Casual, Cats, Cozy, Offline |
| Contact email | **HIS GATE — confirm address before submit** (see §14). Do not publish a personal inbox without his explicit pick. Suggested: a YSJ Studio support address he controls. |
| Website | https://www.ysjstudio.run.place |
| Privacy policy | https://jiinzaa-creates.github.io/purrfall/privacy.html |

Notes:
- Do not put a price, "free", "#1", "best", or download/rating claims in the
  title or short description — Play metadata policy rejects promotional text.
- The full description already discloses ads and optional purchases. Keep that
  paragraph; it matches the declarations in §8–§10.

---

## 2. Screenshots plan (8 phone shots, 1080×1920)

**Spec:** 2–8 phone screenshots required/allowed; JPEG or 24-bit PNG, no alpha,
each side 320–3840 px, longest side no more than 2× the shortest, max 8 MB
each. Plan uses **1080×1920 portrait (9:16)** for all eight — inside spec and
matching the creative capture format already in use.

**Honesty rules (same as `creative/README.md`):** real boards from the real
game, real UI, no compositing of fake scores/counters, no fake countdowns or
losses, headline text must be literally true at the frame shown, never imply a
whole level took one tap. Capture states are deterministic and isolated from
saves/analytics; reload or tap ↻ to reset a take. Verify the board matches the
brief before capturing — a stale service-worker cache is the usual cause of a
mismatch.

| # | Shot | Source state | Moment to capture | Overlay headline (optional, true at frame) |
|---|---|---|---|---|
| 1 | Hero cascade | `?creative=A` (Level 5, 1 tap left, 3 kittens) | Mid-cascade: hearts popped, first kitten landing, star/moon clearing | One tap. Three naps. |
| 2 | The decision | `?creative=B` (Level 9, 1 tap left) | Untouched board, "1 TAP LEFT" readable, four patches visible | One tap left. Which pillow? |
| 3 | Four naps | `?creative=C` (Level 16, 2 taps left, 4 kittens) | Five moons popped, kittens landing right-to-left | Watch them all land. |
| 4 | Diagonal pop | Normal play, a mid-game room with a diagonal-only join | Press-and-hold outline showing the whole diagonal patch highlighted before release | Matching pillows pop — even diagonally |
| 5 | Power-ups | Pause/shop or in-room power-up tray (after Level 3 coach) | Tray visible with Extra Tap, Hint Paw, Shuffle, Pop Star, Undo + Dream Coin balance | Five power-ups, earned by playing |
| 6 | Daily guest | Guest room card / guest room (after Level 5) | Guest kitten board or the guest card with tomorrow's silhouette | A new guest kitten every day |
| 7 | Quilt + weekly event | Quilt screen (pause → quilt) | 10×5 quilt with sewn patches, guest stamps, weekly theme/patch progress | Sew the quilt, one patch at a time |
| 8 | Win moment | Any room win, ideally `?creative=A` end state | All kittens asleep in bed, win pop-up ("One tap. Three naps.") as end card | Tuck them in. |

Capture procedure:
1. Open the game URL with the parameter, e.g.
   `https://jiinzaa-creates.github.io/purrfall/?creative=A` (use the browser if
   the installed PWA ignores query parameters).
2. Verify level tag, tap counter, and columns against the brief. Mismatch =
   hard-refresh/reopen; never capture a near-enough board.
3. Capture at native portrait, export/crop to exactly 1080×1920 without
   stretching. Keep headline text in the upper-middle safe zone; never cover
   the tap counter or kittens' faces.
4. Export as 24-bit PNG or JPEG with **no alpha channel** (Play rejects alpha
   in screenshots). Check each file is under 8 MB.
5. Name files `play-shot-01-hero-1080x1920.png` … `play-shot-08-win-1080x1920.png`.
6. Optional later: 7-inch and 10-inch tablet sets (up to 8 each, same rules).
   Not required for launch; add only if a tablet layout is verified.

---

## 3. Feature graphic spec

| Item | Spec |
|---|---|
| Size | Exactly **1024×500 px** |
| Format | JPEG or 24-bit PNG, **no alpha/transparency** |
| Required | Yes — listing cannot publish without it |
| Also used as | Cover frame if a promo video is added |

Design brief:
- Dark attic background `#21194F`, moon window, one kitten stack mid-cascade
  over the ivory mattress with gold seam — same visual target as the game.
- Wordmark "Purrfall" large and legible at thumbnail size; tagline
  "One tap. Three naps." optional, small.
- Keep essential content away from edges (Play crops/overlays in some
  placements; a play button sits center if video is added — keep the center
  free of faces/text).
- No price, "free", ranking, rating, or download claims. No device frames
  required; if used, the screen must show real gameplay.

## 4. Icon spec

| Item | Spec |
|---|---|
| Size | Exactly **512×512 px** |
| Format | 32-bit PNG **with alpha**, sRGB, max 1,024 KB (1 MB) |
| Required | Yes |

Design brief:
- Single readable mark at 48 px: one sleeping kitten on a pillow stack, or a
  crescent-moon pillow with a kitten silhouette. Reuse/extend the existing PWA
  icon (`dist/icons/icon-512.png`) if it reads cleanly at small size — verify
  before assuming.
- Full square, no rounded corners, no drop shadow — Play applies its own mask.
  Keep detail out of the corners (mask safe zone).
- Background `#21194F` or cream `#FFF1C7` for contrast in both light/dark
  launchers; test at 48×48 before submitting.
- Note the inversion vs. screenshots: icon **requires** alpha-capable 32-bit
  PNG; screenshots/feature graphic **forbid** alpha.

Also needed for the Android build itself (not the listing): adaptive icon
foreground/background layers in the app bundle. Keep the same artwork.

---

## 5. Data Safety draft answers

Complete in Play Console under **App content → Data safety**, plus the separate
**App content → Advertising ID** declaration. Answers below assume the Play
build ships with: opt-in anonymous analytics (default OFF), AdMob ads, and
purchases handled by Google Play Billing (§11, resolved). **Re-verify against the actual shipped
SDKs before submitting** — Play cross-checks the bundle's SDKs/manifest
against this form, and SDK data counts even if it never reaches YSJ Studio.

### 5.1 Overview questions

| Question | Draft answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** (ads SDK + opt-in analytics) |
| Is all user data encrypted in transit? | **Yes** (HTTPS/TLS for analytics, ads, purchase verification) |
| Do you provide a way for users to request data deletion? | **No account / no personal data held.** Analytics are anonymous and cannot be looked up per person (matches privacy page); turning the opt-in off stops sending and deletes unsent queued stats on device. If Console requires a deletion URL because of the analytics/ads identifiers, use the privacy page URL and explain there — confirm wording at submit time. |
| Account creation | **No accounts.** Users cannot create an account; no sign-in. |

### 5.2 Data types

| Data type | Collected | Shared | Optional? | Purposes | Why |
|---|---|---|---|---|---|
| Device or other IDs (Advertising ID, app set ID) | Yes | Yes | Required (ads) | Advertising or marketing; Analytics; Fraud prevention, security and compliance | AdMob serves/measures ads |
| App activity → App interactions | Yes | Yes | Required (ads) / Optional (analytics events) | Advertising or marketing; Analytics; App functionality | AdMob interactions; opt-in anonymous gameplay events (levels reached, rooms won/lost, session length) |
| Location → Approximate location | Yes | Yes | Required (ads) | Advertising or marketing; Analytics; Fraud prevention | IP-derived general location used by AdMob. Do not request precise location permission. |
| App info and performance → Crash logs | Yes | Yes | Required | Analytics; App functionality | Ads SDK crash/diagnostic reporting. Add only if the shipped SDK actually sends them — confirm in build. |
| App info and performance → Diagnostics | Yes | Yes | Required | Analytics; App functionality | Ads SDK diagnostics (launch/hang/energy). Confirm in build. |
| Personal info (name, email, user IDs) | **No** | No | — | — | No accounts, no name/email collected. Hashed random install code for opt-in analytics is not tied to identity; if Console guidance treats it as a user ID, declare under Device or other IDs, not Personal info — verify at submit. |
| Financial info (payment info, purchase history) | **No** (payment info) | No | — | App functionality | Play Billing (§11): Google processes payment; YSJ Studio never sees card details. Purchase tokens stay on-device (hashed dedupe ledger) unless/until the §11 `/verify-play` server check ships — if it does, declare purchase history collected for App functionality / fraud prevention and update this row before submitting. |
| Photos, files, contacts, messages, health, precise location | **No** | No | — | — | Not accessed. |

Marking "optional": data may be called optional only if every user can opt in
or out. Opt-in analytics events = **optional**. AdMob collection has no in-app
off switch for all users = **required**. If a "Remove Ads" purchase disables
interstitials but rewarded ads remain available, ads data is still collected —
keep the declaration.

### 5.3 Advertising ID declaration (separate form)

| Question | Draft answer |
|---|---|
| Does your app use advertising ID? | **Yes** |
| Purposes | Advertising or marketing; Analytics (and fraud prevention if offered) |

### 5.4 Privacy policy

- URL: https://jiinzaa-creates.github.io/purrfall/privacy.html — must be live
  and reachable before submission, and its text must match the Data Safety
  answers (opt-in analytics, Google-served ads with device identifiers,
  purchase processing, local-only progress). The Play build's purchase
  processing is Play Billing and ad serving is the AdMob SDK (vs. web
  Stripe/AdSense), so update the privacy page to say so **before** submitting
  and re-check this section against it.

---

## 6. Target audience — recommendation

**Recommend: target age groups 13–15, 16–17, and 18+ (i.e. 13+). Do not
include under-13 age groups. Do not opt into Designed for Families.**

Rationale:
- Purrfall's content is gentle and would suit younger players, but the
  monetization is not built for children: personalized-capable ads (AdMob),
  rewarded ads, and purchasable Dream Coin packs/power-ups.
- Including any under-13 group triggers Google Play's Families Policy:
  only Families Self-Certified Ads SDKs, no personalized advertising to
  children (or users of unknown age without a neutral age screen), stricter
  content/monetization review, and COPPA-style obligations. That is a large
  compliance surface for a first release.
- A 13+ declaration keeps standard AdMob and standard purchase flows legal,
  matches the shop/ads design, and does not change the content rating
  (Everyone, §7) — rating describes content; target audience describes who
  the app is designed for.
- Trade-off accepted: no Families/Teacher Approved discovery, and the listing
  copy/artwork must not be primarily child-directed in a way that contradicts
  the declaration (Play can reassess based on imagery/terminology). Current
  copy is cozy/general-audience, which is consistent.
- If a family version is ever wanted, it is a separate decision: certified
  ads SDK or no ads, no personalized ads, purchase gating, neutral age
  screen for mixed audience, and a privacy review. Not a checkbox flip.

Console answers:
- Target age groups: **13–15, 16–17, 18 and over** (select exactly the
  buckets Console offers that cover 13+; select none under 13).
- "Is your app designed for children?" → **No** (not primarily; general
  audience 13+).
- Appeals to children / store presence questions: answer honestly that the
  art is cozy and cat-themed but the app is designed for a general 13+
  audience with ads and purchases.

---

## 7. Content rating questionnaire — draft answers (expect: Everyone)

Complete the IARC questionnaire in **App content → Content rating**. Category:
**Game**. Draft answers for the current build — re-confirm if content changes.

| Question area | Draft answer |
|---|---|
| Violence (realistic/cartoon/fantasy) | None. Pillows pop; kittens sleep. No characters harmed. |
| Sexual content / nudity | None |
| Language (profanity, crude humor) | None |
| Controlled substances (alcohol, tobacco, drugs) | None |
| Gambling (real or simulated) | None. No wagering, no loot boxes, no paid random draws. Dream Coins buy known power-ups at listed prices. |
| Horror / fear | None |
| User-generated content | No |
| Users can interact / communicate (chat, messages) | No |
| Shares user location with other users | No |
| Shares personal information with third parties | No personal information collected (ads/analytics identifiers declared in Data Safety, §5) |
| Digital purchases | **Yes** — optional in-app purchases (see §9) |
| Ads | **Yes** — contains ads (see §8) |
| Unrestricted internet access | No in-app browser / no user web access. (Network is used for ads, opt-in analytics, purchase verification only.) |

Expected outcome: **Everyone** (ESRB) / equivalent IARC ratings, with
interactive-element notices for **Digital Purchases** and **Users Interact**
only if Console applies them based on ads/purchases answers — accept whatever
the questionnaire generates from honest answers; do not tune answers to chase
a rating.

---

## 8. Ads declaration

| Field | Answer |
|---|---|
| Does your app contain ads? | **Yes** |
| Ad formats in build | Optional rewarded ads (player-chosen, e.g. revive for +1 tap, with honest free-retry alternative); occasional interstitials between levels after Level 10, gated by frequency caps; no banners |
| Listing badge | "Contains ads" will show on the listing — expected and honest |
| Families ads rules | N/A under 13+ target (§6). If target ever includes under-13, Families Self-Certified Ads SDK rules apply. |

Keep the in-game rules as designed: never during a room, never after a loss
except the player-chosen rewarded revive alongside an equally visible free
retry, never on resume/guest mode. "Remove Ads" disables automatic
interstitials; optional rewarded ads remain available — the shop copy already
says this; keep it accurate in the Play build.

## 9. In-app purchases declaration

| Field | Draft answer |
|---|---|
| Does your app offer in-app purchases? | **Yes** — Google Play Billing (decision resolved, §11; products to be created in Console per §11.2) |
| Price range shown on listing | $0.99–$4.99, from the §11.2 product table. Re-confirm against the live Console products at submit time; do not declare a range that does not match them. |
| Product types | Non-consumable: Amber Lamp theme (`lamp`), Lullabies (`lullaby`), Remove Ads (`noads`). Consumable: Dream Coin packs (`coins500`, `coins1500`, `coins5000`). No subscriptions. |
| Virtual currency | Dream Coins: earnable in play, no cash value, usable only in Purrfall. |

---

## 10. Release track plan

Assumes a **new personal developer account** (see §14). Verified current rule:
personal accounts created after **November 13, 2023** must run a **closed test
with at least 12 testers opted in continuously for at least 14 days** before
applying for production access. Production, open testing, and pre-registration
stay disabled until that is met. Google reviews the production-access
application (usually 7 days or less, sometimes longer) and can require more
testing if engagement looks thin. Organization accounts are not under this
rule, but require a D-U-N-S number and organization documents (see §14).

| Phase | Track | Who | Exit criteria |
|---|---|---|---|
| 0. Account + app setup | — | Jawanza (gates, §14) | Account verified; app created with package `com.ysjstudio.purrfall`; listing, Data Safety, rating, target audience, ads/IAP declarations complete; privacy URL live |
| 1. Smoke test | **Internal testing** (up to 100 testers, fast rollout, no review gate for the track itself) | Jawanza + 1–2 trusted devices | Signed AAB installs, launches, saves, ads test units load, purchase flow (test products) completes, no crashes on cold start/rotation/resume |
| 2. Closed test (required) | **Closed testing** | **At least 12 real testers** opted in — recruit 15–20 to survive dropouts; opted-in means they accepted the invite and installed, not just received an email | 12+ testers opted in **continuously for 14 days**; testers actually play (all features: levels, guest, weekly, quilt, power-ups, shop test purchases, rewarded ad); collect feedback and fix issues; keep notes for the production application |
| 3. Production access application | Dashboard → Apply for production | Jawanza submits; Henchmen drafts answers | Answer honestly: how the closed test ran, who testers were, what feedback came in, what changed, target audience, expected first-year installs. Approval unlocks Production + Open testing. |
| 4. Production release | **Production**, staged rollout (e.g. 10% → 50% → 100% over several days) | Public | Policy review passes; monitor crashes/ANRs, reviews, ad fill, purchase success at each stage; halt rollout on a blocker |
| 5. After launch | Production updates; optional Open testing for betas | Public / opt-in testers | Each update: internal → closed (small group) → staged production |

Planning notes:
- Minimum realistic timeline on a new personal account: account/verification
  (days) + 14-day closed test + production-access review (~a week) + release
  review = **roughly 3–5 weeks** from registration to public launch. The 14
  days cannot be shortened, and a tester who opts out resets their own count.
- Recruit testers early — this is the long pole. Real people with Android
  devices who will open the game across the two weeks; thin engagement is a
  stated reason Google sends developers back to test more.
- Build requirements to confirm at packaging time: signed **Android App
  Bundle (.aab)**, target API level per current Play requirement (new apps/
  updates must target Android 16 / API 36 since August 31, 2026, per current
  guidance — verify in Console at build time), Play App Signing enrolled,
  version code/name scheme set.
- Keep the web/PWA version live during testing; Play testers use the Android
  build only. Saves do not sync between web and Play (local-only progress) —
  say so plainly if testers ask.

---

## 11. Payments — RESOLVED: Google Play Billing on Android (Jawanza, 2026-12-31)

**Decision (Jawanza, 2026-12-31): Android must use Google Play Billing
instead of Stripe.** This closes the earlier open decision. The web/PWA
build keeps its Stripe Payment Links unchanged; the native Android
(Capacitor) build routes the identical shop UI and prices to Play Billing
and **never shows or follows Stripe links** — including ignoring any
Stripe `?grant=` return parameters if they somehow reach the native shell.

Why this was required: Google Play's Payments policy requires
Play-distributed apps that accept payment for in-app features, digital
content, or goods — explicitly including virtual currency, add-on items,
and ad-free upgrades — to use Google Play's billing system, and apps may
not lead users to another payment method via in-app links, buttons, or
webviews outside narrow exceptions. Purrfall's shop (Dream Coin packs,
Amber Lamp, Lullabies, Remove Ads) is exactly the covered category, so
shipping the Stripe flow inside the Play build would very likely have
drawn a Payments policy rejection.

### 11.1 What the game code does now (implemented 2026-12-31)

- Platform detection in `ui.html`: Capacitor native Android → Play
  Billing bridge; web/PWA → Stripe as before. Shop layout, items, and
  prices are identical on both.
- Bridge contract (window bridge): a Capacitor plugin registered as
  `Capacitor.Plugins.PlayBilling`, or a `window.PurrfallPlayBilling`
  object with the same shape:
  - `purchase({productId, consumable})` → resolves
    `{productId, purchaseToken, orderId?, acknowledged?, purchaseState?}`
    **only on a confirmed purchase**; rejects on cancel/error.
    `purchaseState: 'pending'` grants nothing until Google confirms.
  - `consumePurchase({productId, purchaseToken})` for consumables
    (coin packs are consumed after granting, so they can be bought again).
  - `acknowledgePurchase({productId, purchaseToken})` for
    non-consumables (lamp/lullaby/noads are acknowledged and restorable).
  - `restorePurchases()` → `{purchases: [{productId, purchaseToken,
    acknowledged?}]}` (bare array, or `getOwnedPurchases`/`queryPurchases`
    aliases, also accepted).
- Grants use the existing `applyGrantItem()` logic (same as verified
  Stripe returns) and happen only after Play purchase confirmation.
  Cancelled/failed/pending purchases grant nothing and say so honestly.
- **Restore purchases** button in the shop, native only. A quiet
  launch-time restore also re-applies owned non-consumables and recovers
  a coin pack bought just before a crash.
- Processed purchase tokens are stored as hashes (`save.playGrants`) so
  a coin pack can never grant twice if consume/restore is retried; a
  failed consume/acknowledge is retried on restore/launch without
  re-granting.
- If the Play Billing plugin is absent on native, the shop shows
  purchases as honestly **unavailable in this build** (buy/restore
  disabled, earnable power-ups still work) — never Stripe.
- The native shell still has to provide the actual Play Billing plugin
  implementing the contract above (Billing Library under the hood);
  until it does, native purchases show unavailable by design.
- Ads on native use the AdMob bridge in the same file (`ADMOB_IDS`,
  currently Google **test** ad unit IDs — replace with real AdMob
  console IDs before release; see the TODO in `ui.html`).

### 11.2 Play Console product setup (Jawanza/Console steps, not done)

Prerequisites: Play Console developer account (§14.1), app created with
package `com.ysjstudio.purrfall`, Google payments profile + tax/bank
complete (§14.4), and a signed build uploaded to at least the internal
testing track (products cannot be fully tested until a build with the
Billing permission is on a track).

1. Play Console → Purrfall → **Monetize → Products → In-app products**
   (wording may vary slightly; it is under the Monetize section).
2. Create each product below: **Create product**, enter the product ID
   **exactly** as listed (IDs are permanent and cannot be reused or
   edited after creation), name, description, and price; then
   **Activate** it. Suggested names/descriptions match the in-game shop.
3. Set prices in USD as listed; let Console auto-convert other
   currencies unless Jawanza directs otherwise. Prices must match the
   in-game shop copy ($0.99/$1.99/$2.99/$0.99/$1.99/$4.99).

| Product ID | Name | Price (USD) | Type | Notes |
|---|---|---:|---|---|
| `lamp` | Amber Lamp Theme | $0.99 | Non-consumable | One-time; acknowledged; restorable |
| `lullaby` | Lullabies | $1.99 | Non-consumable | One-time; acknowledged; restorable |
| `noads` | Remove Ads | $2.99 | Non-consumable | Turns off automatic interstitials; optional rewarded revives remain |
| `coins500` | 500 Dream Coins | $0.99 | Consumable | Consumed after grant; buyable again |
| `coins1500` | 1,500 Dream Coins | $1.99 | Consumable | Consumed after grant; buyable again |
| `coins5000` | 5,000 Dream Coins | $4.99 | Consumable | Consumed after grant; buyable again |

4. Add license testers (Console → Settings → License testing) so test
   purchases don't charge real cards; verify on the internal track:
   buy each product type, cancel a purchase, restore on a fresh
   install, and re-buy a consumed coin pack.
5. Confirm the store listing IAP declaration (§9: Yes, $0.99–$4.99)
   matches the activated products before submitting for review.
6. Accept Google's service fee on Play sales (rate depends on
   program/region — confirm the current rate in Console; historically
   15% on the first $1M/year for enrolled small developers, 30% above).
   Payouts go through the Google payments profile, not Stripe.

### 11.3 Server receipt verification — design note (`/verify-play`, placeholder)

Not wired yet; the game currently grants locally after Play purchase
confirmation (§11.1). Before scaling paid promotion, add server-side
verification mirroring the existing Stripe claim Worker pattern:

- New Worker route **`POST /verify-play`** on the purrfall-events
  Worker: body `{game:'purrfall', productId, purchaseToken}`.
- Worker calls the Google Play Developer API
  (`purchases.products.get` for package `com.ysjstudio.purrfall`) with a
  service-account credential stored as a Worker secret (never in the
  app or repo), and checks: `purchaseState` = purchased, `productId`
  matches, `orderId` present, and the token has not been claimed before
  (one-time claim ledger in KV, keyed by token hash, like the Stripe
  session claim).
- **Fail-safe:** any verification failure, timeout, or replay grants
  nothing and does **not** consume/acknowledge — the purchase stays
  owned by the player and restore/launch recovery can retry once the
  server is reachable. The client must never grant on a spoofed or
  unverifiable response (same rule as the Stripe claim flow).
- Only after `{ok:true}` does the client grant + consume/acknowledge.
  Consumables: claim-ledger first, then consume. Non-consumables:
  acknowledge after verification; restore re-verifies each owned token.
- If this ships, update Data Safety (§5 financial-info row: purchase
  history collected for app functionality/fraud prevention) and the
  privacy page before submitting that build.
- Real-time developer notifications (RTDN) for refunds/voided purchases
  are a later step; at Purrfall's scale, manual Console refund checks
  plus the claim ledger are enough to start.

---

## 12. App access / review notes (draft for Console)

- App access: **All functionality available without sign-in.** No account,
  no login, no credentials needed for review.
- If reviewers need to reach later content quickly, note in review
  instructions how the daily guest (after Level 5), weekly event, quilt, and
  shop are reached, and that rewarded ads are optional with a free-retry
  alternative. Do not ship reviewer-only backdoors or cheat codes without a
  policy check.
- Ads in review build: use production ad units only in production track;
  test ad units for internal/closed tracks.

## 13. Pre-submit checklist

- [x] §11 billing decision made (Play Billing, Jawanza 2026-12-31); game code routes native shop to Play Billing and never shows Stripe links on native — still to verify in the signed native build on a device
- [ ] §11.2 six Play Console products created + activated; license-tester purchases verified on internal track
- [ ] Signed AAB, target API current, Play App Signing enrolled
- [ ] Title / short / full description pasted; character counts verified
- [ ] Icon 512×512 (32-bit PNG, alpha, ≤1 MB) uploaded
- [ ] Feature graphic 1024×500 (no alpha) uploaded
- [ ] 8 screenshots 1080×1920 (no alpha, ≤8 MB each) uploaded
- [ ] Category Puzzle; tags set; contact email confirmed by Jawanza
- [ ] Privacy URL live and matching Data Safety answers
- [ ] Data Safety + Advertising ID declarations complete (§5)
- [ ] Target audience 13+ (§6); content rating questionnaire done (§7)
- [ ] Ads = Yes (§8); IAP declaration matches live products (§9)
- [ ] Internal test passed on real devices
- [ ] Closed test: 12+ testers, 14 continuous days, feedback logged (§10)
- [ ] Production-access application drafted from real test notes
- [ ] Staged rollout plan and halt criteria agreed

---

## 14. HIS GATES — Jawanza only (spend / identity / tax)

Nothing below is done. Each item needs Jawanza personally; Henchmen cannot
pay, verify identity, or sign tax forms for him.

1. **Play Console registration — $25 one-time (spend, not done).**
   One-time US$25 registration fee, same for personal and organization
   accounts, no annual renewal, no per-app fee. Paid by credit/debit card
   (prepaid cards not accepted) after accepting the Developer Distribution
   Agreement. **Needs his explicit spend approval and his card.**
2. **Account type decision — personal vs. organization.**
   - *Personal:* government ID verification; new accounts (created after
     Nov 13, 2023) carry the 12-tester/14-day closed-test gate (§10);
     developer name shown is tied to the personal account.
   - *Organization (YSJ Studio):* no closed-test gate, but requires a
     D-U-N-S number, official organization document, ID of an authorized
     representative, and website verification — realistically weeks of lead
     time, mostly D-U-N-S. YSJ Studio is a sole proprietorship; confirm
     eligibility/documents before choosing this path.
   - Recommendation: **personal account** unless he wants the studio name as
     the legal developer entity badly enough to wait on D-U-N-S. Either way,
     the store display name can present as YSJ Studio within Console rules —
     confirm at signup.
3. **Identity verification.**
   Government-issued photo ID matching the payments profile name exactly;
   verified contact email and phone; device verification for personal
   accounts. Name/address must agree across ID, payments profile, and (for
   organization) business documents — mismatches are the top failure cause.
4. **Payments profile + tax.**
   Create/link a Google payments profile (individual vs. business type is
   effectively permanent — choose deliberately), add payout bank account in
   the matching legal name, and complete the tax interview (W-9 for US)
   before first payout. Required to sell anything via Play Billing (§11);
   also tied to identity verification even for a free app.
5. **Contact email for the listing** (§1) — his pick; it will be public.
6. ~~**§11 billing decision**~~ — **RESOLVED 2026-12-31: Google Play Billing on Android** (web keeps Stripe). Remaining Console work is §11.2 product creation, which needs his account/payments profile.
7. **Tester recruitment** — 12+ real Android users for the closed test (§10);
   Henchmen can draft the ask, Jawanza approves who gets invited.

---

## Sources checked 2026-12-31

- Google Play testing requirements (12 testers / 14 days, personal accounts
  created after Nov 13, 2023): https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
- Google Play Payments policy (Play Billing required for digital goods; no
  steering to external payment): https://support.google.com/googleplay/android-developer/answer/9858738?hl=en-GB
- Target audience / Families policy: https://support.google.com/googleplay/android-developer/answer/9867159?hl=en-HK and https://support.google.com/googleplay/android-developer/answer/9893335?hl=en-IN
- Developer identity verification: https://support.google.com/android-developer-console/answer/16641416?hl=en
- Registration fee ($25 one-time), listing asset specs (30/80/4000 chars;
  512×512 icon; 1024×500 feature graphic; 2–8 screenshots), and Data Safety /
  AdMob declaration guidance cross-checked against current Play Console Help
  summaries in December 2026 reporting. Re-verify every number in Play
  Console at submission time — Google changes these.

### Cosmetic packs (v14)
Add non-consumable Play products: `galaxy_pack` $2.99, `royal_pack` $4.99 (visual-only cosmetics; restorable).
