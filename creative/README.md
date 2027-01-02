# Purrfall — Creative Capture Package

Status: **Briefs + deterministic capture states ready. No videos recorded, nothing posted.**
Date: 2026-12-31
Scope: Three honest gameplay creatives (A/B/C) for Shorts / Reels / TikTok and exactly how to
capture them on a phone. Recording needs Jawanza's phone; posting any creative needs his
per-action approval. No spend. No AI mention in any public copy below.

## The game, in one paragraph (for creative accuracy)

Purrfall: kittens sit on stacks of pillows. Tap a pillow and its whole matching patch pops —
matching neighbors join across stacks, not just within one column. When a kitten's stack empties
it lands in bed, and **every landing clears the lowest pillow under each remaining kitten**, which
can land the next kitten, and the next. Taps are limited per room; running out with kittens awake
means a free retry of the same room. Tagline: "One tap. Three naps."

Every creative shows this loop truthfully: real boards from the real game, one real tap, real
animation and sound, no compositing, no fake countdown, no fake loss, no invented features, no
claims about players, downloads, or ratings.

## Deterministic capture states (implemented in `ui.html`)

Append the parameter to the game URL (exact live URL to be confirmed at deploy; the game is not
posted or deployed by this package):

```
?creative=A   → PF-A1  One Tap. Three Naps.   (Level 5 fixture)
?creative=B   → PF-B1  Find the Winning Tap   (Level 9 room, two taps left)
?creative=C   → PF-C1  Pure Satisfaction      (Level 16 room, four naps)
?ref=1        → the original one-tap demo (same board as A; Pause → Try the one-tap puzzle)
```

Guarantees, verified in code (`check.js` + `integration.js`):

1. **Deterministic:** same board, tap count, and outcome on every load. Each state is a real
   mid-room board reached by legal taps in that room (provenance in each brief); the scripted
   tap is the **only** winning patch on the board — checked by the engine, not eyeballed.
2. **Isolated from saves/analytics:** capture/demo mode never writes the save
   (`localStorage` untouched), never logs events, and its pause menu offers only
   Resume / Restart capture / Back to story. Sound is on and full motion is forced in capture
   mode so takes are consistent regardless of saved settings.
3. **Resettable:** reload the URL, or tap ↻ (top right). A flubbed take is a retake, never an
   edit fix.
4. **Clean frame:** no pop-ups or prompts before the tap. The win pop-up after the cascade is
   real game UI and doubles as the end card (see shot lists).

Before recording, verify the on-screen board matches the brief's start state exactly (columns,
counter, level tag). If it doesn't — stale service-worker cache is the usual suspect — hard-refresh
or reopen, and don't record an approximation.

## Format (all three creatives)

- **Portrait 1080×1920 (9:16)** master. Record native portrait; export/crop to 1080×1920 without
  stretching. The whole game fits one screen: level tag, tap counter, all stacks, caption pill.
- Safe margins: top ~12% and bottom ~20% sit under platform UI on TikTok/Reels/Shorts; right
  ~12% carries the action rail. Put headline text in the upper-middle safe zone, never over the
  tap counter or the kittens' faces.
- 30 fps minimum, 60 preferred. No speed-ramping: the cascade timing is the product. A hold on
  the hook frame (B) is fine; fake acceleration is not.
- Audio: real game audio (one soft note per landing) if captured cleanly. If capture audio is
  noisy, publish silent-with-captions rather than adding fake effects. Any music added in edit
  must come from the platform's own library at upload time.
- Touch: show the real finger tap, then move it away so the cascade is unobstructed. No fake
  cursor, no tap indicator on a pillow that wasn't tapped.
- Trim head/tail dead air only. Keep the untrimmed original.

## Honest-claims rules (non-negotiable)

- **Never imply a whole level took one tap.** A and B are the *final* tap of a room; C starts
  with two taps left. On-video text describes the tap shown; the caption says where in the room
  it happens (drafts below already do).
- Headlines must be literally true at the hook frame: "1 TAP LEFT" is on screen in A and B;
  C's counter reads "2 TAPS LEFT" and its copy doesn't claim otherwise.
- No "impossible," "only 1% can," "most addictive," download/player counts, or star ratings.
- The yellow star singleton in A is the lure — tapping it really does lose (leaves two kittens
  awake). Don't stage a loss in the winning take; if a wrong-tap version is ever cut, it must be
  a real take shown as a real loss with the free retry.
- Gameplay only: no shop, no purchase flow, no implication that anything paid is free.
- CTA says "play," not "download," unless a store listing exists and is verified.

---

## PF-A1 — One Tap. Three Naps. (the fixture)

- **State:** `?creative=A` — Level 5, **1 TAP LEFT**, 3 kittens.
  Columns left→right, bottom→top: pink hearts ×3 · gold star · blue moon under mint leaf.
- **Provenance:** real Level 5 room (`PPP / Y / BML`, 2 taps) after the flower pillow is popped.
  This is the documented ad fixture from `Henchmen.md`.
- **Scripted tap:** any pink heart (use the bottom one). The three hearts pop as one patch;
  ginger lands, the star and moon vanish; white lands, the leaf vanishes; tuxedo lands.
  Three naps, three notes, then the real "One tap. Three naps." pop-up.
- **Duration:** ~8s. **Hook copy (on-video, from frame one):** `One tap. Three naps.`

| Time | Shot |
|---|---|
| 0:00–0:01 | Untouched board. Counter "1 TAP LEFT" readable. Headline on. |
| 0:01 | Finger taps the bottom pink heart, moves away. |
| 0:01–0:03 | Cascade plays at real speed. No text changes. |
| 0:03–0:04 | All three asleep; "One tap. Three naps." pop-up appears — hold ~0.8s as end card. |
| 0:04–0:08 | Optional loop tail: hold the end card, or cut at 0:04 for the tight version. Record both lengths from one take by trimming. |

- **Captions (drafts — Jawanza approves final):**
  - Shorts title: `One tap. Three naps. 🐱` · description: `The final tap of Level 5. Every kitten that lands clears a pillow under the others. Purrfall — link in bio.`
  - Reels: `One tap left, three kittens awake. The hearts were the answer. 🐱 Purrfall — link in bio.`
  - TikTok: `one tap. three naps. (the last tap of level 5 — the star was a trap) 🐱 link in bio`
- **Hypothesis:** the clearest possible statement of the loop — one decision, three sequential
  payoffs — earns the best completion and click-through of the trio. This is the control creative;
  B and C are variations against it.

## PF-B1 — Find the Winning Tap (the decision)

- **State:** `?creative=B` — Level 9, **2 TAPS LEFT**, 3 kittens.
  Columns left→right, bottom→top: gold stars ×2 · blue moon, gold star, mint leaf · pink heart,
  gold star. Four patches; exactly one wins.
- **Provenance:** real Level 9 room 9.2 after its first three route taps (5-tap budget after v19 softening, 2 left).
- **Scripted tap:** the bottom-left gold star. All four stars are joined across the stacks and
  pop together; kittens land left, right, middle. The blue moon, pink heart, and mint leaf are
  singletons — any of them loses with zero landings.
- **Duration:** ~10–12s (the hold is the creative). **Hook copy:** `Two taps left. Which pillow?`

| Time | Shot |
|---|---|
| 0:00–0:03 | Untouched board, headline on. Let viewers actually solve it. Optional: finger hovers toward the blue moon, pulls back — hover only, no tap. |
| 0:03 | Finger taps the bottom-left gold star, moves away. |
| 0:03–0:05 | Four stars pop as one patch; cascade lands all three kittens. |
| 0:05–0:06 | "Found it." pop-up — hold ~0.8s as end card, then cut. |

- **Captions (drafts):**
  - Shorts title: `Two taps left. Which pillow? 🐱` · description: `Only one patch tucks everyone in. Did you spot the joined stars? Purrfall — link in bio.`
  - Reels: `Two taps left in this room and only one pillow works. Which would you tap? 🐱`
  - TikTok: `two taps left. which pillow are you tapping? (answer in the video) 🐱 link in bio`
  - Pinned comment (all platforms): `Which pillow did you pick before the tap?`
- **Hypothesis:** the solvable-in-3-seconds decision earns comments and replays (viewers check
  their answer); risk is drop-off during the hold. Expect B to lead on comments, trail A on
  completion if the hold is too long — first fix is shortening the hold to 2s, not killing B.

## PF-C1 — Pure Satisfaction (the cascade)

- **State:** `?creative=C` — Level 14, **3 TAPS LEFT**, 4 kittens.
  Columns left→right, bottom→top: blue moon, blue moon, mint leaf, gold star · blue moon, gold
  star · blue moon, mint leaf, blue moon, mint leaf · blue moon. Seven patches; exactly one wins.
- **Provenance:** real Level 14 room 14.2 after its first three route taps (6-tap budget after v19 softening, 3 left).
- **Scripted tap:** the bottom-left blue moon. Five moons pop together across all four stacks;
  kittens land right-to-left in sequence — four naps from the one tap, with a tap to spare.
- **Duration:** ~7s. No hold. **Hook copy:** `Watch them all land.` (alt: `Four naps.`)

| Time | Shot |
|---|---|
| 0:00–0:01 | Untouched board, headline on. Just long enough to read four awake kittens. |
| 0:01 | Finger taps the bottom-left blue moon, moves away. |
| 0:01–0:04 | Five-moon pop, then four sequential landings with notes. Nothing else on screen changes. |
| 0:04–0:05 | "Four naps." pop-up — hold ~0.8s, cut. Loop-friendly: end frame rhymes with start. |

- **Captions (drafts):**
  - Shorts title: `Four naps. 🐱` · description: `Three taps left — only needed one. Every landing clears a pillow under the others. Purrfall — link in bio.`
  - Reels: `Five moons, four kittens, one very good tap. 🐱 Purrfall — link in bio.`
  - TikTok: `the landings just keep clearing the next pillow 🐱 link in bio`
- **Hypothesis:** pure cascade satisfaction earns replays and shares but weaker click intent than
  A (no tension, no question). If C wins replays and loses clicks, it's a reach creative, not a
  conversion creative — judge it on that job.

---

## Phone screen-record instructions (Jawanza)

Prerequisites: the game live at a confirmed URL (deploy is a separate approval — this package
doesn't deploy or post anything), phone charged, Do Not Disturb on, notifications silenced,
brightness steady. Record in portrait.

Per creative (same procedure, different parameter + script):

1. Open the game URL with the creative parameter, e.g. `https://<confirmed-url>/?creative=A`.
   If the home-screen install ignores query parameters, use the browser.
2. **Verify the start state** against the brief: level tag, tap counter, columns. Mismatch =
   stop, hard-refresh/reopen (stale cache), re-check. Never record a near-enough board.
3. Start screen recording. Wait ~1s on the untouched board (hook frame / thumbnail candidate);
   for B, the 3s hold is part of the take.
4. Play the scripted tap exactly as briefed. Finger visible on the tap, then away.
5. Hold ~1s on the win pop-up, stop recording.
6. Review: legal tap only, headline true at frame one, counter readable, no notifications or
   pop-ups mid-take, audio clean or muted. Flubbed = reload the URL and retake.
7. Trim head/tail dead air only, add headline text in the safe zone, export 1080×1920.
   Thumbnail = a real frame from the take (the hook frame) with headline text — never a mock-up.
8. Name files `PF-A1_raw_YYYYMMDD.mp4`, `PF-A1_export_1080x1920.mp4`, `PF-A1_thumb.png`
   (likewise `PF-B1`, `PF-C1`), keep the raw original, and log the creative in `tracker.csv`
   once published — with approval to publish.

## Measurement

- One row per creative per platform in `tracker.csv`: date, creative, platform, views, clicks,
  installs, notes. Put watch-time/completion/replay figures in notes with their definition.
- Compare A vs B vs C on the same platform in a similar posting window; don't compare across
  platforms as if audiences were equal.
- Clicks/installs only when a trackable link actually attributes them; otherwise leave blank and
  note "unattributed." Never estimate into the tracker.
- Read against each brief's hypothesis: A = completion/clicks control, B = comments/replays,
  C = replays/shares. One posting round is a signal to iterate (hold length, headline, end card),
  not a verdict on the game.

## Files

- `README.md` — this package (briefs, capture instructions, rules).
- `tracker.csv` — publication/measurement template; seed rows are unpublished.
