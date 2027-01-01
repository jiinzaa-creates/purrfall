# Purrfall • YSJ Studio working title
## One tap. Three naps.

Tap a pillow to pop its whole matching patch and tuck kittens into bed, with every landing sweeping away another bottom row for free.

Jawanza owns naming and approvals. Keep Bloodchrome first. This is an independent local experiment. No release, public posting, account change or spending without per-action approval. Keep any public copy focused on the player.

## What you have

Open Purrfall.html locally in a modern browser. Use Pause → Try the one-tap puzzle for the art reference, or open with ?ref=1. Pause also opens the quilt and the guest room after L5. When a local viewer suppresses JS, use an ordinary browser. Storage on file URLs can vary. Use a stable local development origin for a retention study. The standalone file is a mechanics proof with vector placeholders, local story, normal retries, streak bonus, simple cloth progress, daily selection, local event ring, synthesized tones and reduced motion. It has no external requests, install manifest, service worker, ads, checkout, remote measurement, production asset set or claim of device certification.

Handoff order for a days-scale build, with one playable result per step

1. Day 1. Run the verification scripts. Compare the uncoached opening five levels and the one-tap room on narrow phones. Implement the first-tap feedback and ten-minute local test export before creating more rooms.
2. Day 2. Fit the 30 levels and retune the three worst rooms using observed confusion and decision time. Add the separately drawn crescent window, individual kitten poses, stitched cushions, low-motion option and three-note landing phrase. Build the quilt and guest reward pass described below.
3. Day 3. Verify resume, event export and the optional ad state machine with isolated local fixtures. Test installation on a staging origin only if approved. No live payment or ad wiring is necessary for first tests. Make a local capture of the reference branch with touch playback.
4. Keep all game code and artwork inline for the prototype. For an installable offline build use a static manifest, install icons and a separately served service worker with relative scope. Isolate the cache by game and build, precache same-origin game files only, never delete Gem Jam caches, and defer an update until between rooms. Keep previous board data available for unfinished rooms. Check offline start and a cold upgrade. No runtime Node requirement.

### Reproducible files

From the extracted directory, using Node with no packages, run

```sh
node generate.js
node generate-extension.js
node check.js
node bundle.js
node integration.js
```

generate.js rewrites rooms.json deterministically using seed 27182818. Change the seed only for a new version. generate-extension.js (seed 31415926) then appends levels 31–50 and guest boards D15–D28 without touching the original 30 levels / 14 guest boards, so existing saves and level indices never move; it is idempotent and check.js pins the original bank by hash. ui.html is a template. bundle.js embeds engine.js and the data in Purrfall.html. Edit the sources before rebuilding. check.js independently resolves moves on all stored paths, checks the demo branch, and compares two simple policies. integration.js drives the bundled controller against in-memory test doubles. It does not verify browser layout, physical touch, sound output, provider SDKs or real player behavior. See Verification.txt.

## Board contract

Board strings run left to right, bottom pillow first in each column. Each column belongs to one cat. Empty means asleep. P pink heart, Y gold star, M mint leaf, B blue crescent, L lilac flower. No refill, swaps, blockers, gaps, diagonal joins, sliding columns, random rescues, timers or lives. There are at most five cats and six pillows per cat in this bank.

- A move is a press on a valid pillow at zero-based (column, height from bottom). Flood fill equal orthogonal neighbors through all adjacent stacks. A singleton is legal. Match by symbol ID. Clear the patch simultaneously for one tap. Preserve bottom-to-top order among survivors.
- Queue one wave per newly empty column. Spend one wave by deleting only the lowest surviving pillow of every nonempty column simultaneously. Never flood-fill secondary removals. New landings enqueue new waves. Spend all owed waves or stop when everyone sleeps. Each cat contributes at most once. An empty column stays in place and separates its neighbors.
- Win takes precedence over zero taps. Win the room on all asleep and automatically continue to its next checkpoint. Final room pays one level win. Otherwise fail only at zero taps after the last wave. Retry this room for free with its original board. Keep earlier rooms. Never reroll from defeat.
- Compute and persist the final state before animating. Accept one input per transition. Do not buffer stale coordinates. Ignore kitten, sky, darkened, duplicate and out-of-bounds inputs. Block background input during a modal. After rotation, suspension, reload or animation cancellation, restore the committed state exactly once. Snapshot current level, room, active board, taps, streak, awarded bonus, completed levels, guest date, guest awards, sound and progress. For the monetized build add attempt ID, grant ledger and pending outcome state. Restarting a changed story room deliberately counts as giving up the run. Pause, background, daily play and a fresh-board reset are neutral.
- For production, fallback to a fresh in-memory session with a visible storage notice when persistence fails. Validate schema, board dimensions, tap bounds and completed-level ranges on load. Keep the previous known-good save until migration succeeds. Use distinct localStorage prefixes even on the same GitHub Pages origin as Gem Jam.

### First five levels and ad fixture

| Level | Columns | Budget | Teach |
|---|---|---:|---|
| 1 | PP | 1 | Tap one heart. Both pop. Show the first sleeping face. |
| 2 | PP / PY | 2 | An L-shaped patch spans columns. Landing clears the lone star. An alternative two-tap route works. |
| 3 | Y / MM | 1 | The pair wins. The single star leaves a mint pillow. First genuine pressure and free retry. |
| 4 | PBP / PBM / PPY | 2 | Remove the adjacent blue moons, then the merged pink patch. Largest first loses. After failure, briefly trace the blue pair. |
| 5 | PPP / Y / BML | 2 | No hand. Remove the top flower at (2,2) for the one-tap fixture. An opening pink move is also valid. |

Record a real L5 attempt. Cut to PPP / Y / BM with one tap remaining and hold for the viewer. Hook copy “One tap. Three naps.” Pop any heart. Ginger lands, Y and B disappear. White lands, M disappears. Tuxedo lands. Play the three notes, then the actual result. Do not imply the whole level took one tap. The lure is the yellow singleton. In the real campaign it spends the last move and leaves PP / empty / M. No artificial countdown or fake loss.

## Content and tuning

50 story levels contain 1 room each for 1–5, 2 each for 6–10, 3 each for 11–20, 4 each for 21–30, 3 each for 31–45 and 4 each for 46–50: 150 campaign rooms. Rooms checkpoint immediately. Level progression is the longest unit and the room is the short replay unit. Each story room gets its own tap budget. 28 independent guest boards rotate by UTC day. Bind the guest day when opened so midnight cannot pay twice. A save that finished the original 30 levels resumes at level 31; in-progress saves keep their level, room, streak and active board.

The generator varies stack depth, cat count, colors, budget slack and horizontal bridges. It rejects duplicates under reflection and color renaming. Require a landing-induced follow-up on procedural closing rooms and a three-cat payoff on five-level procedural landmarks. The beam search ranks fewer pillows, a shallow next landing and fewer distinct patches, keeping 40 states per layer. A route is a constructive proof, not necessarily optimal. For short routes, iterative deepening with failed-state caching checks for a shorter win. A capped search is unknown. The original bank has 31 campaign minima and 54 other winning witnesses. Do not display “perfect” scores inferred from witnesses. Levels 31–50 reuse the late generator (4–5 cats, stack height 6, route floor 6–8, raised by one on the denser rooms from level 41) with stable IDs and repeats rejected against the whole bank; guest boards D15–D28 reuse the mid-game guest parameters. Ship frozen JSON, never solve the whole pack on the phone.

The routes use 974 taps out of 1,077 base taps (levels 31–50: 488 route taps, 533 budget). At 4–5 seconds per decision including animation, 3 seconds of transitions per room and an illustrative 20 repeated rooms at 6 decisions each, the full path spans about 90–110 minutes. At two seconds with no retries it lasts about 40 minutes. Measure active time excluding hidden tabs, long idle time and ads. If thin, add distinct authored dilemmas or accept a shorter day zero. Never slow the animations to fill time.

## Presentation and return loop

Use the accompanying generated screenshot as the visual target. One cream tap badge, dark attic with moon window, one kitten per stack and an ivory mattress with a gold seam. Background #21194F, quilt #49408B, cream #FFF1C7, heart #FF5574, star #FFC13A, leaf #38CBA1, crescent #438AFF, flower #B67AEC. Keep the symbol and the edges visible under each kitten. No extra mascot. Test 320×568 and 390×844 CSS pixels, thumb reach, grayscale, safe areas, reduced motion, touch cancel and resume. Keep targets near 44 CSS pixels or larger. On press outline the whole patch, release inside commits, sliding off cancels. Pop about 140 ms, drop 210 ms, a warm seam ripple and one soft note per wave about 260 ms apart. Suggested JINZA signature C–E–G followed by a quiet bass purr. Do not interrupt a new puzzle with a reward modal.

After three consecutive story level wins, eligible rooms from L6 get +1 tap at entry. Pay once per room start, never cumulatively. On final loss or confirmed restart after a move reset the streak before retry. A successful revive defers that reset. One win after a revive increments once. Do not make a daily absence break a win streak.

The quilt shows 50 progress cells (10×5) and a guest count, with a level select for unlocked levels. Local live-ops are date-based with no server: a weekly theme (eight rotating names, Monday–Sunday UTC) asks for wins in 3 different story levels that week and sews a named quilt patch; it is surfaced in pause and on the quilt, never as a popup during a puzzle, and a missed week costs nothing and keeps earned patches. Completing the full quilt (or seven guest days) earns the moonlit bedspread cosmetic on the bed and quilt frame. Production experiment: paint each six-cell quilt stripe with a seeded shuffle of six distinct, equal-value sleeping-cat illustrations. Each first story clear reveals the next unseen patch and completes a stripe every sixth level. No loot currency or paid draws. After L5 surface a single nonblocking guest card with tomorrow’s silhouette on the result screen. One guest win per UTC day places the guest on the quilt border. Seven distinct winning days add a moonlit bedspread. Missed days cost nothing. Show three-cat geometry on the second day and a longer chain on the seventh by selecting preverified guest boards with the required paths before release. Keep a single shared date schedule and a cumulative seven-visit reward. No popups, expiring collection or streak guilt. After one 28-day pass, rotate color IDs and mirror the board plus its route or generate verified additions. Retire weak hooks rather than expanding automatically.

## Planned monetization gates — disabled in this build

1. At settled loss after L5 in campaign, compute groups(b).some(p => !step(b,p).b.some(Boolean)). If false, just offer free retry and exit. If true, ad ready and no revive consumed on this room attempt, offer “Watch for 1 tap • keep your streak” alongside equally visible free retry. Omit streak copy when no streak exists. Show the genuinely winning patch after the grant. Grant only one tap once on the provider reward event for the current attempt ID. Re-evaluate the board normally. A second failure has no second offer. Decline, failure, timeout or interruption never consumes a reward. Do not reset streak until the player commits to ending the attempt. Hold pending choice on reload. A new attempt has a fresh ID.
2. Interstitial test only after L10, at an explicit level-to-next transition, first eligible after completing L10, then at least five new story level wins and ten active minutes apart. Never during a room, after a loss, on resume, in guest mode or in a level with a rewarded ad. Respect removal, skip if unavailable and always resume. Suppress until retention baseline is available. Stop if next starts drop materially.
3. Shop is voluntary from pause after L5. $0.99 amber lamp theme. $1.99 three original lullabies with instrument toggles. $2.99 permanently disables automatic interstitials. Explain optional rewarded revives remain available. Never offer interstitial removal unless interstitials actually exist. No checkout from the loss screen, no consumable economy. Fulfillment requires approved, trustworthy verification and restoration. Do not trust local flags or a redirect for an actual purchase. Production integrations require separate authorization. No banners.
4. A later sister-game experiment is a single optional postcard in Gem Jam’s cabinet after a completed session, never a popup or a condition for a reward. Do not change Gem Jam yet.

## Measurement contract for the player test

The local ring is diagnostic only. Extend it before a cohort test with informed opt-in, local JSON export, a small offline importer and deduplication by event ID. No external service required. Use anonymous installation ID, UTC timestamp, session ID, build, mode, room ID, attempt ID, source and active elapsed time. Exclude tests, reference, ads and replay automation where appropriate. Never count missing exports as confirmed churn.

- first_open, session_start, first_tap, room_start, invalid_tap, pop, landing, wave, chain_end, room_win, room_loss, retry, level_win, next_started, session_hidden, resumed. Log patch size, singleton flag, taps before and after, landings, distinct wave beats, depth, post-loss recoverability, assistance and streak. Distinguish simultaneous from sequential landings.
- streak_earned, streak_lost, bonus_applied, quilt_view, patch_earned, guest_view, guest_start, guest_win, guest_stamp. Iron out duplicate completion and midnight edge cases.
- revive_eligible, offer_shown, ad_requested, ad_failed, ad_cancelled, ad_completed, grant_applied, revived_win, interstitial_shown, next_started, shop_open, purchase_verified, restored. Keep provider errors separate from refusal. Never log payment details.
- Funnel by build with counts and denominators. Track first valid tap in 10s, L1 and L5 clears per first open, first voluntary next level, first failure retry in the same session, last-room exit, daily participation, and distinct installation returns on exactly UTC day 1 and day 7 among fully observed cohorts. Repeat exports per participant as needed or mark return unknown. Compare only like-for-like recruitment conditions. No player personalization.

### Decision gate

Try the screenshot with 20 new people for 3 seconds. Ask goal, tappable object and scarce resource, then ask about the ripple only after the first landing. Use separate blind play sessions for unaided teaching. Target 16/20 for the screenshot, 14/20 for explaining the wave after L3, 12/20 voluntarily starting L6. Fix readability or onboarding once and repeat with fresh players. If they understand but do not want another room, test single-room levels and a set of six short one-tap finales. If appetite stays low or fewer than half retry a first loss after a fair retest, shelve the concept and return effort to Gem Jam. For a later larger sample treat D1 30% and D7 15% as internal hypotheses only. No paid acquisition or feature expansion on a tiny cohort.

## Revenue build status (2026-12-31)
Jawanza greenlit fixing revenue gaps. Shipped in purrfall-v3: rewarded revive + interstitial per gates above (honest fallback while AdSense review pending), pause Shop with lamp/lullaby/noads slots as disabled placeholders until Stripe links exist, grant verification fail-safe via purrfall-events Worker code (not yet deployed to Cloudflare), opt-in anonymous analytics client (default OFF), 50 levels/150 rooms + 28 guest boards, weekly live-ops, creative capture states. Remaining: Stripe products/links in new YSJ Studio account (dashboard), Cloudflare worker deploy + secrets, AdSense approval. See DEPLOY.md.

## Power-ups + Dream Coins (2026-12-31, tester request — design override)
A tester asked for Candy-Crush-style power-ups and things to buy; Jawanza directed building it. This **overrides the earlier "no consumable economy" design** above (gate 3 and the revenue-build note). Shipped in purrfall-v6: five inventory power-ups (Extra Tap, Hint Paw, Shuffle with solvability check, Pop Star, Undo incl. waves), Dream Coins earnable in play (room/level/guest/weekly), starter 100 coins + 2 of each, FTUE coach at Level 3, shop from pause/win/loss with coin-priced power-ups + Cozy Bundle and Stripe coin packs (500/$0.99, 1500/$1.99, 5000/$4.99). Honest rules kept: free retry always, story finishable without buying, coins have no cash value, grants only after Worker verification (fail-safe). Coin-pack Stripe links + Worker redeploy with new grant amounts are browser steps; until then coin packs show "Coming soon" and grant nothing.

## Diagonal rule + sleep purr + Zzz (2026-12-31, Jawanza)
"When blocks are diagonal they should also pop the same color": patch flood-fill is now 8-direction (engine.js). Boards/ids/order unchanged so saves keep progress; routes/budgets rebalanced by diagonal-rebalance.js — every room (except FTUE 1-5, unchanged) got a proven-minimum route under the new rule, budget minimum+2 (L6-10, guest) or minimum+1 (L11-50). Total budget 1,241 -> 983 taps; 168 rooms changed route and/or budget. Diagonal alone left slack 3-5 on most late rooms (trivial); after rebalance greedy-largest clears 113/150 without streak bonus, 135/150 with +1. Hint/shuffle/press-outline use the same groups() rule. FTUE copy: "Touching hearts pop — even diagonally."
Sleep purr: synthesized ~50Hz carrier, 22Hz amplitude modulation, lowpass, 1.6-2.3s swell under each landing mew, chorus on room win, occasional quiet idle purr from sleepers; mute respected; volume unverified by ear.
Zzz: staggered z/Z/Z rising ~86px (3x), growing, swaying, fading; low-motion hides them.

## Native Android: AdMob + Play Billing bridges (2026-12-31, Jawanza)
Capacitor native shell detected in ui.html (`capacitorPlatform()`); web/PWA paths unchanged. Ads: `@capacitor-community/admob` (`Capacitor.Plugins.AdMob`) fills the same rewarded-revive/interstitial gates — initialize + preload on native start, grant only on reward callback, dismissal consumes nothing and re-offers, load/show failure goes to the honest free-revive fallback; interstitial counters move only when shown. `ADMOB_IDS` holds Google TEST unit IDs (rewarded ca-app-pub-3940256099942544/5224354917, interstitial ca-app-pub-3940256099942544/1033173712) flagged TODO — replace with real AdMob console IDs before release (isTesting derives from the test publisher ID and flips off automatically). Interstitial event names registered for both plugin v9 (`interstitialAd*`) and older (`onInterstitialAd*`).
Shop: **Android uses Google Play Billing instead of Stripe (Jawanza)**. Native shop routes to the Play Billing window bridge (`Capacitor.Plugins.PlayBilling` / `window.PurrfallPlayBilling`; contract in ui.html + PLAY_STORE.md §11.1) with product IDs lamp/lullaby/noads/coins500/coins1500/coins5000 at $0.99/$1.99/$2.99/$0.99/$1.99/$4.99; grant via existing applyGrantItem only after Play confirmation; coin packs consumed, permanent extras acknowledged + restorable (Restore purchases button native-only, quiet launch restore, hashed-token dedupe in save.playGrants). Plugin absent on native = shop honestly unavailable, never Stripe links/copy, Stripe `?grant=` returns ignored on native. Web/PWA Stripe unchanged. Server receipt verification (`/verify-play`) is a design placeholder in PLAY_STORE.md §11.3, fail-safe, not wired. Native shell still must supply the actual Play Billing plugin; Play Console products not yet created (§11.2 steps). app-ads.txt published at jiinzaa-creates.github.io root for AdMob.

## Cosmetics + toys/decor (v14, 2026-12-31)
Visual-only cosmetics shop (after Level 5): kitten skins (Calico/Tuxedo/Tiger/Panda/Galaxy/Golden), pillow themes, room themes (incl. Amber Lamp), Zzz trails, quilt patterns, cat toys (yarn/mouse/wand/fish tank/scratch post/cat tree; kittens glance + bat toy idle), decor multi-equip (rugs, wall art, string lights, plant, bookshelf, curtains, fireplace). Dream Coins 150-800, rarity Common/Rare/Epic/Legendary, preview + equip, additive save `save.cosmetics`. Premium packs galaxy_pack $2.99 / royal_pack $4.99 wired fail-safe (Coming soon until Stripe links + worker redeploy; Play Billing IDs in adapter).
