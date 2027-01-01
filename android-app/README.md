# Purrfall — Android (Capacitor) app

Capacitor wrapper around the Purrfall PWA in `../dist`. The web build keeps
its Stripe checkout; **the Android build uses Google Play Billing instead**
(Play policy for digital goods) and contains **no Stripe URLs**.

| | |
|---|---|
| App name | Purrfall |
| Package / applicationId | `com.ysjstudio.purrfall` |
| versionName / versionCode | `1.0` / `1` (`android/app/build.gradle`) |
| Orientation | Portrait (locked in `AndroidManifest.xml`) |
| Icon | Generated from `../dist/icons/icon-512.png` (all mipmap densities + adaptive foreground; background `#21194F`) |
| Splash | `#21194F` background, icon centered (`scripts/generate-assets.py`) |
| minSdk / compileSdk / targetSdk | 26 / 37 / 37 (Capacitor 9 defaults, `android/variables.gradle`) |

## Pinned versions (checked 2026-12-31)

| Package | Version | Notes |
|---|---|---|
| `@capacitor/core` | 9.2.1 | latest |
| `@capacitor/cli` | 9.2.1 | devDependency, latest |
| `@capacitor/android` | 9.2.1 | latest; AGP 9.4.1, Gradle 9.8.2 wrapper, Java 21 |
| `@capacitor-community/admob` | 9.1.2 | latest; peer `@capacitor/core >=9.0.0` — compatible, no pinning-down needed |
| `@capgo/native-purchases` | 9.0.2 | Play Billing plugin (below); peer `@capacitor/core ^9.0.0`, Play Billing library 9.1.0 |

Node >= 24 required (Capacitor 9 engines). JDK 21 required to build.

## Google Play Billing (instead of Stripe)

Plugin evaluation (npm registry, 2026-12-31):

- `@capacitor-community/in-app-purchases` — **does not exist** on npm (404).
- `cordova-plugin-purchase` 13.20.1 — maintained (2026-12-11), but its
  Capacitor wrapper `capacitor-plugin-cdv-purchase` 13.20.1 declares peer
  `@capacitor/core ^6 || ^7 || ^8` — **not compatible with Capacitor 9**
  without forcing peer deps onto an untested combination.
- `@revenuecat/purchases-capacitor` 15.5.2 — maintained, peer `>=8`, but
  requires a RevenueCat account/API key and a third-party service in the
  purchase path. Rejected: unnecessary dependency for six one-time products.
- **`@capgo/native-purchases` 9.0.2 — chosen.** Maintained (2026-12-28),
  peer `@capacitor/core ^9.0.0` (exact major match), direct Google Play
  Billing (library 9.1.0), no third-party account or revenue share, MPL-2.0.
  Registered natively as `Capacitor.Plugins.NativePurchases`.
  `com.android.vending.BILLING` permission is in the manifest.

### Product IDs

Create these as **one-time in-app products** in Play Console with exactly
these IDs (prices match the web shop; Play Console price is what charges):

| Product ID | Item | Web price | Type |
|---|---|---|---|
| `lamp` | Amber Lamp Theme | $0.99 | Non-consumable |
| `lullaby` | Lullabies | $1.99 | Non-consumable |
| `noads` | Remove Ads | $2.99 | Non-consumable |
| `coins500` | 500 Dream Coins | $0.99 | Consumable |
| `coins1500` | 1,500 Dream Coins | $1.99 | Consumable |
| `coins5000` | 5,000 Dream Coins | $4.99 | Consumable |

Flow: the game (dist) already contains the native Play Billing shop code
talking to a `window.PurrfallPlayBilling` bridge
(`purchase({productId,consumable})`, `consumePurchase`/`acknowledgePurchase`,
`restorePurchases()`, grants via its own `applyGrantItem()`, token-hash
dedupe, launch restore). `scripts/sync-web.mjs` injects an adapter from
that bridge to the plugin's `NativePurchases` API
(`purchaseProduct({productIdentifier, productType:'inapp', isConsumable,
autoAcknowledgePurchases:false})`, `getPurchases()` for restore), so the
game grants first and then consumes coin packs / acknowledges permanent
extras. Server-side purchase-token verification is not wired yet (designed
in the game's PLAY_STORE.md) — add it before relying on entitlements.

### No Stripe in the Android bundle

`npm run sync:web` (`scripts/sync-web.mjs`) copies `../dist` → `www/` and
transforms it: the Stripe link config is replaced by an empty
`WEB_CHECKOUT_LINKS={}` plus the Play Billing adapter above, shop/privacy
copy switches to Google Play, and every remaining Stripe mention is
stripped. The script **fails the sync** if the dist checkout/bridge code
changes shape or if any `stripe` reference (case-insensitive) survives in
`www/`. Verified 2026-12-31 after final sync: `grep -ri stripe www
android/app/src/main/assets/public` → no matches, and the transformed
inline game script passes `node --check`.

## AdMob

`@capacitor-community/admob` is installed and synced. The manifest
`com.google.android.gms.ads.APPLICATION_ID` meta-data currently holds
Google's **TEST app ID** `ca-app-pub-3940256099942544~3347511713`, clearly
commented `TODO` in `android/app/src/main/AndroidManifest.xml` — replace with
the real Purrfall AdMob app ID (and the test ad-unit IDs in the game code)
before any release. The game already initializes the native AdMob plugin
when present in the Capacitor shell.

## Sync (after any change to `../dist`)

```bash
cd ~/workspace/hyper-casual-games/purrfall/android-app
npm install        # first time / after dependency changes
npm run sync       # = sync:web (dist -> www, Play Billing transform) + npx cap sync android
```

Regenerate icons/splash after an icon change: `python3 scripts/generate-assets.py`
(needs Pillow).

## Build a debug APK

Prerequisites: Node >= 24, JDK 21, Android SDK with platform 37 +
build-tools (Android Studio, or command-line tools + `sdkmanager`).

```bash
cd ~/workspace/hyper-casual-games/purrfall/android-app
npm run sync
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

`npm run build:debug` does the sync + build in one step (needs `JAVA_HOME`
and `ANDROID_HOME`/`ANDROID_SDK_ROOT` set, or `android/local.properties`
with `sdk.dir=...`).

### On Jawanza's Mac (checked 2026-12-31 via SSH)

macOS 26.6 arm64, 390 GiB free — but **no Java, no Android SDK, no Homebrew,
no Node** (`ANDROID_HOME` unset, `~/Library/Android/sdk` absent). Per
instructions nothing was installed there (install was only authorized if
Homebrew already existed). To build on the Mac later, install once:

```bash
# Install Homebrew from https://brew.sh, then:
brew install node@24 openjdk@21 android-commandlinetools
export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"
export ANDROID_HOME="$(brew --prefix android-commandlinetools)/share/android-commandlinetools"
yes | sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-37" "build-tools;37.0.0"  # see SDK 37 note below
```

then copy this folder to the Mac (or clone/pull it) and run the build above.
Android Studio is the alternative one-download route (bundles JDK + SDK).

## Release (not done — needs Jawanza)

No Play Console work, signing keys, or spending were done. Before release:
real AdMob app/ad-unit IDs, Play Console app + the six products above, a
signed release bundle (`./gradlew bundleRelease` with a keystore), license
testers for purchase testing, and server-side purchase verification.

### SDK 37 note + build attempt (2026-12-31)

Capacitor 9 defaults to compileSdk/targetSdk 37, but as of 2026-12-31
Google's stable SDK repository lists platforms only up to android-36
(build-tools 37.0.0 is stable; platform 37 is canary-channel). If
`sdkmanager "platforms;android-37"` finds nothing on the Mac, use Android
Studio's SDK Manager (canary/preview channel) or let AGP auto-download it
after accepting licenses; as a last resort for a debug build only, set
`compileSdkVersion`/`targetSdkVersion` to 36 in `android/variables.gradle`
(some AndroidX libraries may then demand 37 — revert before release).

A debug build was also attempted on the agent VM (Temurin JDK 21.0.13 +
Android SDK build-tools 37/platform 36 assembled under
`~/workspace/tools/android-toolchain/`), but the VM's network policy blocks
TCP egress from Java processes, so Gradle/sdkmanager cannot download the
Gradle distribution or dependencies there. No APK was produced; the project
is complete and synced, ready to build where Java has network access.
