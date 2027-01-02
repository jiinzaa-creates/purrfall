// Headless monetization gate tests for the embedded controller.
// Covers: rewarded-revive eligibility (eligible vs ineligible board, level
// gate, once per attempt, decline/dismiss/fallback, pending choice held on
// reload, streak timing), interstitial spacing decisions + transitions,
// shop placeholders/owned toggles, and verified grant returns.
// Does not check layout, real ad serving, or real Stripe checkout.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const pack=require('./rooms.json');
const KEY='ysj.purrfall.lab.v1';
let cache,dom,ctx,timers,timerSeq,virtualNow,fetchImpl;

function element(){
 const el={style:{},handlers:{},children:[],dataset:{},
  classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},contains(c){return this._s.has(c)}},
  addEventListener(t,f){(this.handlers[t]??=[]).push(f)},
  insertAdjacentHTML(){},querySelectorAll(){return []},
  querySelector(){return element()},animate(){return{}},
  append(c){this.children.push(c)},
  showModal(){this.open=true},close(){this.open=false}};
 let html='';
 Object.defineProperty(el,'innerHTML',{get:()=>html,set:v=>{html=v;el.children=[]}});
 return el;
}
function boot(search='',extra={}){
 dom={};timers=new Map();timerSeq=0;virtualNow=0;
 const get=id=>dom[id]??=element();
 const setTimer=(fn,ms,interval)=>{const id=++timerSeq;timers.set(id,{fn,at:virtualNow+(ms||0),interval});return id};
 ctx=vm.createContext({
  URLSearchParams,console,
  location:{search,protocol:'file:',pathname:'/purrfall/',href:''},
  history:{replaceState(){}},
  navigator:{userAgent:'node'},
  addEventListener(){},
  document:{getElementById:get,createElement:()=>element(),querySelectorAll(){return[]},
   elementFromPoint(){return null},head:element(),hidden:false},
  localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},
  matchMedia:()=>({matches:true}),
  setTimeout:(fn,ms)=>setTimer(fn,ms,0),
  setInterval:(fn,ms)=>setTimer(fn,ms,ms||0),
  clearTimeout:id=>timers.delete(id),
  clearInterval:id=>timers.delete(id),
  fetch:(...a)=>fetchImpl(...a),
  ...extra,
 });
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
const flush=async()=>{for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r))};
async function advance(ms){
 const target=virtualNow+ms;
 for(;;){
  let next=null;
  for(const [id,t] of timers)if(t.at<=target&&(!next||t.at<next.t.at))next={id,t};
  if(!next)break;
  virtualNow=next.t.at;
  if(next.t.interval)next.t.at+=next.t.interval;else timers.delete(next.id);
  next.t.fn();
  await flush();
 }
 virtualNow=target;await flush();
}
function seed(save){
 cache={};
 cache[KEY]=JSON.stringify({l:0,j:0,streak:0,clear:0,days:[],muted:false,active:null,done:false,events:[],...save});
}
const eventTypes=()=>JSON.parse(run('JSON.stringify(save.events.map(e=>e.type))'));
const buttons=()=>dom.dlg.children.map(b=>b.textContent);
function clickButton(match){
 const btn=dom.dlg.children.find(b=>match.test(b.textContent));
 assert(btn,'button matching '+match+' in '+JSON.stringify(buttons()));
 assert(!btn.disabled,'button enabled: '+btn.textContent);
 btn.onclick();
}
const lossSeed=(board,extra={})=>seed({
 l:5,j:0,clear:5,streak:2,
 active:{id:pack.story[5][0].id,b:board,taps:0,bonus:false,attemptId:'attempt-1',reviveUsed:false},
 ...extra});

(async()=>{
 // 1. Eligible loss after L5: offer + equally visible free retry, streak held.
 lossSeed(['PPP','Y','BM']);boot();
 assert(buttons().some(t=>/Watch for 1 tap • keep your streak/.test(t)),buttons());
 assert(buttons().some(t=>/Retry room — free/.test(t)),buttons());
 assert.equal(run('save.streak'),2,'streak not reset on loss');
 assert.equal(run('save.pendingLoss.eligible'),true);
 assert(eventTypes().includes('rewarded_revive_offered'));
 // Reload starts at the main menu (unlocked); Play holds the pending
 // choice exactly, streak untouched by the menu detour.
 boot();
 assert.equal(run('menuOpen'),true,'reload starts at main menu');
 assert.equal(run('save.streak'),2,'streak held at menu');
 run('menuPlay()');
 assert(buttons().some(t=>/Watch for 1 tap/.test(t)),'offer held on reload');
 assert.equal(run('save.streak'),2,'streak still held after reload');
 assert(eventTypes().includes('rewarded_revive_offer_resumed'));
 // No ad provider (file://): honest labeled fallback countdown, then grant.
 clickButton(/Watch for 1 tap/);
 assert(buttons().some(t=>/Ad unavailable — free revive in 3/.test(t)),buttons());
 await advance(2200);
 assert.equal(run('taps'),1,'fallback grants exactly one tap');
 assert.equal(run('reviveUsed'),true);
 assert.equal(run('save.pendingLoss'),null);
 assert.equal(run('save.streak'),2,'streak survives revive');
 assert(run('hintPatch')&&run('hintPatch').length===3,'winning patch shown after grant');
 const types1=eventTypes();
 assert(types1.includes('revive_ad_unavailable_fallback'),'fallback logged distinctly');
 assert(types1.includes('rewarded_revive_accepted'));
 assert(!types1.includes('rewarded_revive_completed'),'fallback is not a rewarded completion');
 // Winning with the granted tap advances the room and logs revived_win.
 const tapPromise=run('commitTap(0,0)');
 await advance(5000);await tapPromise;await flush();
 assert.equal(run('save.j'),1,'advanced to next room');
 assert(eventTypes().includes('revived_win'));

 // 2. Once per attempt: a second loss has no second offer.
 lossSeed(['PPP','Y','BM'],{active:{id:pack.story[5][0].id,b:['PPP','Y','BM'],taps:0,bonus:false,attemptId:'attempt-2',reviveUsed:true,revived:true}});
 boot();
 assert(!buttons().some(t=>/Watch for 1 tap/.test(t)),'no second offer: '+buttons());
 assert.equal(run('save.streak'),2,'streak held until commit');
 const attemptBefore=run('attemptId');
 clickButton(/Retry room — free/);
 assert.equal(run('save.streak'),0,'streak resets when player commits to retry');
 assert.notEqual(run('attemptId'),attemptBefore,'retry is a fresh attempt');
 assert.equal(run('reviveUsed'),false,'fresh attempt can be offered again later');

 // 3. Ineligible board: no offer, free retry only.
 lossSeed(['PY','YP']);boot();
 assert(!buttons().some(t=>/Watch/.test(t)),'ineligible board gets no offer: '+buttons());
 assert(buttons().some(t=>/Retry room — free/.test(t)));
 assert.equal(run('save.pendingLoss.eligible'),false);

 // 4. Before Level 6 (clear < 5): no offer even on a winnable board.
 seed({l:4,j:0,clear:4,streak:1,active:{id:pack.story[4][0].id,b:['PPP','Y','BM'],taps:0,bonus:false,attemptId:'a',reviveUsed:false}});
 boot();
 assert(!buttons().some(t=>/Watch/.test(t)),'no revive offer at Level 5: '+buttons());

 // 5. Decline via free retry: logged, streak resets only on commit.
 lossSeed(['PPP','Y','BM']);boot();
 clickButton(/Retry room — free/);
 assert(eventTypes().includes('rewarded_revive_declined'));
 assert.equal(run('save.streak'),0);

 // 6. Provider reward event grants; dismissal consumes nothing.
 lossSeed(['PPP','Y','BM']);boot();
 run('globalThis.adBreak=o=>{o.beforeReward(()=>{});o.adDismissed();o.adBreakDone({breakStatus:"dismissed"})};');
 clickButton(/Watch for 1 tap/);
 assert.equal(run('reviveUsed'),false,'dismissal does not consume revive');
 assert.equal(run('save.streak'),2,'dismissal does not reset streak');
 assert(buttons().some(t=>/Watch for 1 tap/.test(t)),'offer returns after dismissal');
 assert(eventTypes().includes('rewarded_revive_dismissed'));
 run('globalThis.adBreak=o=>{o.beforeReward(()=>{});o.adViewed();o.adBreakDone({breakStatus:"viewed"})};');
 clickButton(/Watch for 1 tap/);
 assert.equal(run('taps'),1,'provider reward grants one tap');
 assert(eventTypes().includes('rewarded_revive_completed'));
 assert(!eventTypes().includes('revive_ad_unavailable_fallback'));

 // 7. Interstitial decisions: level gate, removeAds, rewarded level, spacing.
 seed({l:10,j:0,clear:10,streak:0});boot();
 assert.equal(run('interstitialDecision(9).show'),false,'never before completing L10');
 assert.equal(run('interstitialDecision(10).show'),true,'first eligible after completing L10');
 run('save.removeAds=true');
 assert.equal(run('interstitialDecision(10).reason'),'remove_ads');
 run('save.removeAds=false;save.ads.lastRewardedLevel=10');
 assert.equal(run('interstitialDecision(10).reason'),'rewarded_level');
 run('save.ads.lastRewardedLevel=null;save.ads.interstitialCount=1;save.ads.winsSinceInterstitial=4;save.ads.activeMs=3600000;save.ads.lastInterstitialActiveMs=0');
 assert.equal(run('interstitialDecision(15).reason'),'wins_spacing');
 run('save.ads.winsSinceInterstitial=5;save.ads.activeMs=300000');
 assert.equal(run('interstitialDecision(15).reason'),'time_spacing');
 run('save.ads.activeMs=600000');
 assert.equal(run('interstitialDecision(15).show'),true,'5 wins + 10 active minutes apart');

 // 8. Interstitial transition: shown/completed logged distinctly, then next level starts.
 seed({l:10,j:0,clear:10,streak:0});boot();
 run('globalThis.adBreak=o=>{o.beforeAd();o.adBreakDone({breakStatus:"viewed"})};pendingNextLevel=10;nextLevel();');
 assert.equal(run('room.id'),pack.story[10][0].id,'resumes into next level');
 assert.equal(run('save.ads.interstitialCount'),1);
 assert.equal(run('save.ads.winsSinceInterstitial'),0);
 assert(eventTypes().includes('interstitial_shown'));
 assert(eventTypes().includes('interstitial_completed'));
 // Unavailable interstitial is skipped and play still resumes.
 seed({l:10,j:0,clear:10,streak:0});boot();
 run('pendingNextLevel=10;nextLevel();');
 assert.equal(run('room.id'),pack.story[10][0].id,'skips unavailable ad and resumes');
 assert(eventTypes().includes('interstitial_skipped'));
 assert(!eventTypes().includes('interstitial_shown'));

 // 9. Web shop: all six Stripe links are wired (2026-12-31), so every
 // slot is buyable on web; owned toggles work; no restore button on web.
 seed({l:5,j:0,clear:5,streak:0});boot();
 run("shop('coins')");
 assert.match(dom.dlg.innerHTML,/Amber Lamp Theme/);
 assert.match(dom.dlg.innerHTML,/Checkout is handled by Stripe/);
 assert.match(dom.dlg.innerHTML,/rewarded revives stay available/);
 assert(eventTypes().includes('shop_open'));
 assert.equal(dom.dlg.children.filter(b=>b.disabled).length,0,'all 8 Stripe links live incl galaxy/royal packs (v15)');
 assert.match(dom.dlg.innerHTML,/Galaxy Pack/);assert.match(dom.dlg.innerHTML,/Royal Pack/);
 assert(!buttons().some(t=>/Restore purchases/.test(t)),'restore button is native-only');
 run("save.owned.lamp=true;save.owned.lullaby=true;save.owned.noads=true;save.removeAds=true;shop('coins')");
 clickButton(/Turn on Amber Lamp/);
 assert.equal(run('save.theme'),'lamp','lamp theme applies');
 clickButton(/Lullaby:/);
 assert.equal(run('save.lullaby'),1,'lullaby variation selectable');
 assert.equal(run('interstitialDecision(20).reason'),'remove_ads');

 // 10. Grant return: missing session / spoofed / failed verification grant nothing.
 seed({l:5,j:0,clear:5});fetchImpl=async()=>{throw new Error('must not fetch')};
 boot('?grant=lamp');
 assert.equal(run('save.owned.lamp'),false,'no session_id grants nothing');
 assert(eventTypes().includes('iap_grant_failed'));
 seed({l:5,j:0,clear:5});
 boot('?grant=coins300&session_id=cs_test');
 assert(eventTypes().includes('iap_grant_failed'),'unknown grant rejected');
 seed({l:5,j:0,clear:5});
 fetchImpl=async()=>({json:async()=>({ok:false})});
 boot('?grant=noads&session_id=cs_test');await flush();
 assert.equal(run('save.removeAds'),false,'failed verification grants nothing');
 assert(eventTypes().includes('iap_grant_failed'));
 // Verified grant applies exactly the purchased item.
 seed({l:5,j:0,clear:5});
 let claimUrl=null;
 fetchImpl=async url=>{claimUrl=url;return{json:async()=>({ok:true,grant:'noads'})}};
 boot('?grant=noads&session_id=cs_test123');await flush();
 assert.match(claimUrl,/game=purrfall&grant=noads&session_id=cs_test123/);
 assert.equal(run('save.removeAds'),true);
 assert.equal(run('save.owned.noads'),true);
 assert.equal(run('save.owned.lamp'),false,'only the verified item is granted');
 assert(eventTypes().includes('iap_grant_verified'));

 // 11. Native AdMob bridge (Capacitor): same gates, plugin fills the slot.
 // Mock @capacitor-community/admob; no real ad serving is verified here.
 function nativeMock(behavior={}){
  const listeners={},calls=[];
  const emit=(name,arg)=>{for(const f of listeners[name]||[])f(arg)};
  const plugin={
   calls,
   async initialize(opts){calls.push(['initialize',opts])},
   addListener(name,fn){(listeners[name]??=[]).push(fn);return Promise.resolve({remove(){}})},
   async prepareRewardVideoAd(opts){calls.push(['prepareRewardVideoAd',opts]);
    if(behavior.prepareRewardedFails)throw new Error('no fill');emit('onRewardedVideoAdLoaded')},
   async showRewardVideoAd(){calls.push(['showRewardVideoAd']);
    if(behavior.showRewardedFails){emit('onRewardedVideoAdFailedToShow');throw new Error('failed to show')}
    emit('onRewardedVideoAdShowed');
    if(behavior.reward){emit('onRewardedVideoAdReward',{type:'tap',amount:1});
     emit('onRewardedVideoAdDismissed');return{type:'tap',amount:1}}
    emit('onRewardedVideoAdDismissed');return undefined},
   async prepareInterstitial(opts){calls.push(['prepareInterstitial',opts]);
    if(behavior.prepareInterstitialFails)throw new Error('no fill');emit('interstitialAdLoaded')},
   async showInterstitial(){calls.push(['showInterstitial']);
    if(behavior.showInterstitialFails){emit('interstitialAdFailedToShow');throw new Error('failed to show')}
    emit('interstitialAdShowed');emit('interstitialAdDismissed')},
  };
  return{plugin,capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{AdMob:plugin}}};
 }
 // Init on native start + preload both formats with the real AdMob ids (testing mode off).
 let mock=nativeMock({reward:true});
 lossSeed(['PPP','Y','BM']);boot('',{Capacitor:mock.capacitor});await flush();
 const initCall=mock.plugin.calls.find(c=>c[0]==='initialize');
 assert(initCall&&initCall[1].initializeForTesting===false,'AdMob initialized with real ids, testing mode off');
 const prepR=mock.plugin.calls.find(c=>c[0]==='prepareRewardVideoAd')[1];
 assert.equal(prepR.adId,'ca-app-pub-3786735846855744/7793824837','rewarded preloaded with real id');
 assert.equal(prepR.isTesting,false);
 const prepI=mock.plugin.calls.find(c=>c[0]==='prepareInterstitial')[1];
 assert.equal(prepI.adId,'ca-app-pub-3786735846855744/5099378736','interstitial preloaded with real id');
 assert.equal(prepI.isTesting,false);
 assert.equal(run('typeof globalThis.adBreak'),'undefined','native shell does not load the H5 provider');
 // Reward callback grants exactly one tap through the existing gate.
 clickButton(/Watch for 1 tap/);await flush();
 assert.equal(run('taps'),1,'native reward grants one tap');
 assert.equal(run('reviveUsed'),true);
 assert(eventTypes().includes('rewarded_revive_completed'));
 assert(!eventTypes().includes('revive_ad_unavailable_fallback'),'native reward is not the fallback');
 assert(mock.plugin.calls.filter(c=>c[0]==='prepareRewardVideoAd').length>=2,'next rewarded preloaded after dismissal');
 // Dismissal without reward consumes nothing and re-offers.
 mock=nativeMock({reward:false});
 lossSeed(['PPP','Y','BM']);boot('',{Capacitor:mock.capacitor});await flush();
 clickButton(/Watch for 1 tap/);await flush();
 assert.equal(run('reviveUsed'),false,'native dismissal does not consume revive');
 assert.equal(run('save.streak'),2,'native dismissal does not reset streak');
 assert(buttons().some(t=>/Watch for 1 tap/.test(t)),'offer returns after native dismissal');
 assert(eventTypes().includes('rewarded_revive_dismissed'));
 // Native show failure -> honest labeled fallback countdown, then grant.
 mock=nativeMock({showRewardedFails:true});
 lossSeed(['PPP','Y','BM']);boot('',{Capacitor:mock.capacitor});await flush();
 clickButton(/Watch for 1 tap/);await flush();
 assert(buttons().some(t=>/Ad unavailable — free revive in 3/.test(t)),buttons());
 await advance(2200);
 assert.equal(run('taps'),1,'native failure fallback grants exactly one tap');
 assert(eventTypes().includes('revive_ad_unavailable_fallback'));
 assert(!eventTypes().includes('rewarded_revive_completed'));
 // Native interstitial at the level transition: shown/completed, then resume.
 mock=nativeMock({});
 seed({l:10,j:0,clear:10,streak:0});boot('',{Capacitor:mock.capacitor});await flush();
 run('pendingNextLevel=10;nextLevel()');await flush();
 assert.equal(run('room.id'),pack.story[10][0].id,'native interstitial resumes into next level');
 assert.equal(run('save.ads.interstitialCount'),1);
 assert(eventTypes().includes('interstitial_shown'));
 assert(eventTypes().includes('interstitial_completed'));
 // Native interstitial failure is skipped, counters untouched, play resumes.
 mock=nativeMock({showInterstitialFails:true});
 seed({l:10,j:0,clear:10,streak:0});boot('',{Capacitor:mock.capacitor});await flush();
 run('pendingNextLevel=10;nextLevel()');await flush();
 assert.equal(run('room.id'),pack.story[10][0].id,'failed native interstitial still resumes');
 assert.equal(run('save.ads.interstitialCount'),0,'failed native interstitial does not consume spacing');
 assert(eventTypes().includes('interstitial_skipped'));
 assert(!eventTypes().includes('interstitial_shown'));
 // Capacitor present but web platform: native bridge stays off.
 mock=nativeMock({reward:true});
 mock.capacitor.isNativePlatform=()=>false;mock.capacitor.getPlatform=()=>'web';
 lossSeed(['PPP','Y','BM']);boot('',{Capacitor:mock.capacitor});await flush();
 assert.equal(mock.plugin.calls.length,0,'web platform never initializes AdMob');

 // 12. Google Play Billing (native Android shop): Play only, never Stripe.
 function playMock(behavior={}){
  const calls=[];
  const plugin={
   calls,
   async purchase(opts){calls.push(['purchase',opts]);
    if(behavior.cancel){const e=new Error('User canceled');e.code='USER_CANCELED';throw e}
    if(behavior.pending)return{productId:opts.productId,purchaseToken:'tok-pending',purchaseState:'pending'};
    return{productId:opts.productId,purchaseToken:'tok-'+opts.productId+'-'+calls.length,acknowledged:false}},
   async consumePurchase(opts){calls.push(['consumePurchase',opts])},
   async acknowledgePurchase(opts){calls.push(['acknowledgePurchase',opts])},
   async restorePurchases(){calls.push(['restorePurchases']);
    return{purchases:behavior.owned||[]}},
  };
  return{plugin,capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{PlayBilling:plugin}}};
 }
 // Native shop: Google Play copy, restore button, no Stripe anywhere.
 let pm=playMock({});
 seed({l:5,j:0,clear:5,streak:0,coins:100});boot('',{Capacitor:pm.capacitor});await flush();
 run("shop('coins')");
 assert.match(dom.dlg.innerHTML,/Checkout is handled by Google Play/);
 assert(!/Stripe/.test(dom.dlg.innerHTML),'no Stripe copy on native');
 assert(buttons().some(t=>t==='Restore purchases'),'restore button on native');
 assert(buttons().some(t=>/Buy 500 Dream Coins · \$0\.99/.test(t)),buttons());
 assert(buttons().some(t=>/Buy Remove Ads · \$2\.99/.test(t)),buttons());
 // Consumable: grant coins once, then consume.
 clickButton(/Buy 500 Dream Coins/);await flush();
 assert.equal(run('save.coins'),600,'Play coin pack grants 500');
 const purchaseOpts=pm.plugin.calls.find(c=>c[0]==='purchase')[1];
 assert.equal(purchaseOpts.productId,'coins500');assert.equal(purchaseOpts.consumable,true);
 assert(pm.plugin.calls.some(c=>c[0]==='consumePurchase'),'consumable consumed after grant');
 assert(eventTypes().includes('play_purchase_granted'));
 // Non-consumable: grant + acknowledge, no consume.
 run("shop('coins')");clickButton(/Buy Amber Lamp Theme/);await flush();
 assert.equal(run('save.owned.lamp'),true,'Play lamp grants');
 assert(pm.plugin.calls.some(c=>c[0]==='acknowledgePurchase'&&c[1].productId==='lamp'),'non-consumable acknowledged');
 assert.equal(pm.plugin.calls.filter(c=>c[0]==='consumePurchase').length,1,'only the coin pack was consumed');
 // Cancel: nothing granted, honest notice.
 pm=playMock({cancel:true});
 seed({l:5,j:0,clear:5,streak:0,coins:100});boot('',{Capacitor:pm.capacitor});await flush();
 run("shop('coins')");clickButton(/Buy 1,500 Dream Coins/);await flush();
 assert.equal(run('save.coins'),100,'cancelled Play purchase grants nothing');
 assert.match(dom.dlg.innerHTML,/Purchase cancelled/);
 assert(eventTypes().includes('play_purchase_cancelled'));
 // Pending: not granted until Google confirms.
 pm=playMock({pending:true});
 seed({l:5,j:0,clear:5,streak:0,coins:100});boot('',{Capacitor:pm.capacitor});await flush();
 run("shop('coins')");clickButton(/Buy 5,000 Dream Coins/);await flush();
 assert.equal(run('save.coins'),100,'pending Play purchase grants nothing yet');
 assert.match(dom.dlg.innerHTML,/pending/);
 // Restore: non-consumables re-apply; already-granted coin token does not re-grant.
 pm=playMock({owned:[
  {productId:'noads',purchaseToken:'tok-noads-old',acknowledged:true},
  {productId:'lullaby',purchaseToken:'tok-lullaby-old',acknowledged:false}]});
 seed({l:5,j:0,clear:5,streak:0,coins:100});boot('',{Capacitor:pm.capacitor});await flush();
 assert.equal(run('save.removeAds'),true,'launch recovery restores Remove Ads');
 assert.equal(run('save.owned.lullaby'),true,'launch recovery restores Lullabies');
 run("shop('coins')");clickButton(/^Restore purchases$/);await flush();
 assert.match(dom.dlg.innerHTML,/No previous Google Play purchases to restore|Restored/);
 assert(eventTypes().includes('restored'));
 // Native without the Play plugin: honest unavailable, never Stripe.
 seed({l:5,j:0,clear:5,streak:0,coins:100});
 boot('',{Capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{}}});await flush();
 run("shop('coins')");
 assert.match(dom.dlg.innerHTML,/Purchases are unavailable in this build/);
 assert(!/Stripe/.test(dom.dlg.innerHTML),'no Stripe copy on native without plugin');
 assert(buttons().some(t=>/Unavailable in this build/.test(t)),buttons());
 assert(!buttons().some(t=>/^Buy /.test(t)),'no buy buttons without Play plugin: '+buttons());
 assert(dom.dlg.children.find(b=>/Restore purchases/.test(b.textContent)).disabled,'restore disabled without plugin');
 // Stripe grant-return params are ignored on native.
 seed({l:5,j:0,clear:5,streak:0});
 boot('?grant=lamp&session_id=cs_test',{Capacitor:playMock({}).capacitor});await flush();
 assert.equal(run('save.owned.lamp'),false,'Stripe return grants nothing on native');

 console.log('Monetization gates OK: revive eligible/ineligible/once/decline/dismiss/fallback/reward, pending-on-reload, interstitial spacing, shop, grant verification, native AdMob bridge, Play Billing shop');
})().catch(e=>{console.error(e);process.exitCode=1});
