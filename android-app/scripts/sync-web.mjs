// Sync the PWA (../dist) into www/ for the Android build, transforming the
// web (Stripe) checkout into Google Play Billing. Play policy: digital goods
// sold in the Android app must use Play Billing, so the Android bundle must
// contain NO Stripe URLs. This script fails loudly if any survive, or if the
// dist checkout code changes shape so the transform no longer applies —
// fix the transform here rather than shipping a Stripe link.
//
// Current dist already contains the native Play Billing shop code, which
// talks to a bridge: Capacitor.Plugins.PlayBilling or
// window.PurrfallPlayBilling with purchase({productId,consumable}),
// consumePurchase/acknowledgePurchase({productId,purchaseToken}) and
// restorePurchases(). The installed plugin (@capgo/native-purchases)
// registers as Capacitor.Plugins.NativePurchases with a different API, so
// the transform injects a small adapter (window.PurrfallPlayBilling) in
// place of the Stripe link config and empties that config.
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, '..', 'dist');
const dest = join(root, 'www');

export const PLAY_PRODUCT_IDS = ['lamp', 'lullaby', 'noads', 'coins500', 'coins1500', 'coins5000', 'galaxy_pack', 'royal_pack'];

// Adapter: game bridge contract -> @capgo/native-purchases API.
// autoAcknowledgePurchases:false because the game grants first, then calls
// consumePurchase (coin packs) / acknowledgePurchase (permanent extras).
const adapter = `/* Android build: Google Play Billing via @capgo/native-purchases.
   Adapter from the game's PurrfallPlayBilling bridge contract to the
   plugin's NativePurchases API. Product IDs: ${PLAY_PRODUCT_IDS.join(', ')}
   (must match Play Console exactly). Web checkout links are emptied:
   Play policy forbids web checkout for digital goods in the Android app. */
const WEB_CHECKOUT_LINKS={};
globalThis.PurrfallPlayBilling=(()=>{
 const plugin=()=>{
  const cap=globalThis.Capacitor;
  const p=cap&&cap.Plugins&&cap.Plugins.NativePurchases;
  if(!p||typeof p.purchaseProduct!=='function')throw new Error('play_billing_unavailable');
  return p;
 };
 const shape=tx=>({productId:tx&&(tx.productIdentifier||tx.productId),
  purchaseToken:tx&&(tx.purchaseToken||tx.transactionId),
  orderId:tx&&tx.orderId,acknowledged:!!(tx&&tx.isAcknowledged),
  purchaseState:tx&&tx.purchaseState});
 return {
  async purchase({productId,consumable}){
   const tx=await plugin().purchaseProduct({productIdentifier:productId,
    productType:'inapp',isConsumable:!!consumable,autoAcknowledgePurchases:false});
   return shape(tx);
  },
  async consumePurchase({purchaseToken}){
   return plugin().consumePurchase({purchaseToken});
  },
  async acknowledgePurchase({purchaseToken}){
   return plugin().acknowledgePurchase({purchaseToken});
  },
  async restorePurchases(){
   const result=await plugin().getPurchases({productType:'inapp'});
   return {purchases:((result&&result.purchases)||[]).map(shape)};
  }
 };
})();`;

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });

const TEXT_EXT = new Set(['.html', '.js', '.json', '.webmanifest', '.txt', '.css', '.xml']);
let files = 0, configReplaced = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!TEXT_EXT.has(extname(name))) continue;
    let text = readFileSync(p, 'utf8');
    const before = text;
    if (text.includes('const STRIPE_LINKS=')) {
      if (!text.includes('PurrfallPlayBilling'))
        throw new Error('sync-web: dist has no PurrfallPlayBilling bridge — native Play Billing shop code missing; update scripts/sync-web.mjs');
      text = text.replace(/const STRIPE_LINKS=\{[^}]*\};/, () => { configReplaced++; return adapter; });
    }
    // game.json config (injected as GAME_CONFIG) carries product stripeLink
    // URLs — null them for Android; Play Billing is the only checkout.
    text = text.replace(/"stripeLink":"https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+"/g, '"stripeLink":null');
    text = text.replace(/STRIPE_LINKS/g, 'WEB_CHECKOUT_LINKS');
    // Privacy copy: web checkout-session verification does not apply on Play.
    text = text.replace(/When you return from checkout, the game sends the checkout session ID to our verification service to confirm the purchase before applying it\./g,
      'Purchases are confirmed by Google Play on your device before they are applied.');
    // No Stripe references at all in the Android bundle (URLs, copy, comments).
    text = text.replace(/Stripe/g, 'Google Play').replace(/stripe/g, 'google-play');
    if (text !== before) { writeFileSync(p, text); files++; }
  }
};
walk(dest);

if (configReplaced !== 1) throw new Error(`sync-web: expected 1 STRIPE_LINKS config in dist, replaced ${configReplaced} — dist checkout code changed; update scripts/sync-web.mjs`);

// Hard gate: zero Stripe URLs (or mentions) anywhere in www.
const offenders = [];
const scan = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { scan(p); continue; }
    if (/stripe/i.test(readFileSync(p, 'utf8'))) offenders.push(p);
  }
};
scan(dest);
if (offenders.length) throw new Error(`sync-web: Stripe reference survived in: ${offenders.join(', ')}`);

console.log(`sync-web: dist -> www (${files} file(s) transformed, Play Billing adapter injected, 0 Stripe references)`);
