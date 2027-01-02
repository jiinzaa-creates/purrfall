// Parity: game.json values must match the bundled game's live behavior.
// Boots Purrfall.html in the same DOM-stub harness style as other tests
// and compares config against in-game catalogs/rewards/gates.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const cfg=require('./game.json');
const E=require('../engine/src');
assert.ok(E.config.validateConfig(cfg).ok,'game.json valid: '+E.config.validateConfig(cfg).errors.join('; '));
// Stripe links in config == STRIPE_LINKS.json
const links=require('./STRIPE_LINKS.json');
for(const p of cfg.shop.products)assert.equal(p.stripeLink,links[p.grant],'stripe link parity '+p.grant);
// Boot bundled game fresh
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx;
function boot(search=''){
 dom={};
 const get=id=>dom[id]??={style:{},handlers:{},classList:{add(){},remove(){}},addEventListener(t,f){(this.handlers[t]??=[]).push(f)},insertAdjacentHTML(){},querySelectorAll(){return[]},querySelector(){return this},animate(){},append(){},showModal(){this.open=true},close(){this.open=false}};
 ctx=vm.createContext({URLSearchParams,location:{search,protocol:'file:'},navigator:{userAgent:'node'},addEventListener(){},document:{getElementById:get,createElement:()=>({}),querySelectorAll(){return[]},elementFromPoint(){return null}},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},matchMedia:()=>({matches:true}),setTimeout:f=>f()});
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
boot();
assert.equal(run('GAME_CONFIG.meta.id'),'purrfall');
assert.equal(run('COSMETICS.length'),cfg.cosmetics.length);
assert.equal(run("COSMETICS.find(c=>c.slot==='skin'&&c.id==='golden').cost"),800);
assert.equal(run('POWERUPS.length'),cfg.powerups.length);
assert.equal(run("POWERUPS.find(p=>p.id==='hint').cost"),15);
assert.equal(run('SHOP_ITEMS.length'),3);
assert.equal(run('COIN_PACKS.length'),3);
assert.equal(run('PREMIUM_PACKS.length'),2);
assert.equal(run('CHAPTERS.length'),5);
assert.equal(run('LOGIN_REWARDS.length'),7);
assert.equal(run('KITTEN_DEFAULTS[0].name'),'Mochi');
assert.equal(run('save.coins'),cfg.economy.startingCoins);
assert.equal(run('save.powerups.hint'),cfg.economy.startingPowerups.hint);
assert.equal(run('ADS_PUB_ID'),cfg.ads.adsensePubId);
assert.equal(run('ADMOB_IDS.rewarded'),cfg.ads.admob.rewarded);
assert.equal(run('CLAIM_URL'),cfg.iap.claimUrl);
assert.equal(run("PLAY_PRODUCTS.coins500.consumable"),true);
assert.equal(run("PLAY_PRODUCTS.noads.consumable"),false);
// Gates from config drive behavior
assert.equal(run('interstitialDecision(9).show'),false);
run('save.clear=10');assert.equal(run('interstitialDecision(10).show'),true);
run('save.removeAds=true');assert.equal(run('interstitialDecision(10).reason'),'remove_ads');
// Bundle cost from config
run('save.coins=1000;save.removeAds=false');const before=run('save.coins');
run('buyBundle()');assert.equal(run('save.coins'),before-cfg.powerupBundle.cost);
// Changing config in-memory changes catalog-derived behavior (data-driven proof)
run("CFG.powerups.find(p=>p.id==='hint').cost=999");
assert.equal(run("POWERUPS.find(p=>p.id==='hint').cost"),999,'powerup cost is config-driven');
console.log('config-parity-test: all assertions passed');
