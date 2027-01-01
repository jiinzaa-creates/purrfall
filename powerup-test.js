// Power-ups + Dream Coins harness. Headless logic only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx;
function boot(search=''){
 dom={};
 function get(id){
   return dom[id]??={style:{setProperty(){}},handlers:{},children:[],classList:{add(){},remove(){},contains(){return false}},addEventListener(t,f){(this.handlers[t]??=[]).push(f)},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return this},animate(){return{}},append(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false}};
 }
 ctx=vm.createContext({URLSearchParams,location:{search,protocol:'file:'},navigator:{userAgent:'node'},addEventListener(){},document:{hidden:false,getElementById:get,createElement:()=>({style:{},classList:{add(){},remove(){}}}),querySelectorAll(){return []},elementFromPoint(){return null}},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},matchMedia:()=>({matches:true}),setTimeout:f=>f(),setInterval:()=>0,clearInterval(){},clearTimeout(){}});
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
const saveKey='ysj.purrfall.lab.v1';
function fresh(seedObj){
 for(const k of Object.keys(cache))delete cache[k];
 if(seedObj)cache[saveKey]=JSON.stringify(seedObj);
 boot();
}
(async()=>{
 // Starter wallet/inventory + old-save migration (additive).
 fresh();
 assert.equal(run('save.coins'),100,'starter 100 Dream Coins');
 for(const id of ['extraTap','hint','shuffle','popStar','undo'])
   assert.equal(run('save.powerups.'+id),2,'starter 2x '+id);
 fresh({l:10,j:1,streak:2,clear:10,days:[],muted:false,active:null,done:false,events:[]});
 assert.equal(run('room.id'),'11.2','old save keeps level/room');
 assert.equal(run('save.coins'),100,'old save gets starter coins');
 assert.equal(run('save.powerups.hint'),2,'old save gets starter inventory');
 fresh({l:0,j:0,streak:0,clear:0,days:[],muted:false,active:null,done:false,events:[],coins:37,powerups:{hint:5}});
 assert.equal(run('save.coins'),37,'existing coins preserved');
 assert.equal(run('save.powerups.hint'),5,'existing inventory preserved');
 assert.equal(run('save.powerups.undo'),2,'missing power-up defaults to starter');

 // Extra Tap anytime.
 fresh();run("b=['PP','PY'];taps=1;draw()");
 await run("usePowerup('extraTap')");
 assert.equal(run('taps'),2);assert.equal(run('save.powerups.extraTap'),1);

 // Hint Paw highlights a patch.
 await run("usePowerup('hint')");
 assert.equal(run('save.powerups.hint'),1);
 assert(run('hintPatch&&hintPatch.length>=1'),'hint patch set');

 // Shuffle: same multiset/heights, proven solvable, consumed only on success.
 run("b=['PPY','PYM','BML'];taps=6;draw()");
 const before=run("b.join('').split('').sort().join('')");
 await run("usePowerup('shuffle')");
 assert.equal(run('save.powerups.shuffle'),1,'shuffle consumed');
 assert.equal(run("b.join('').split('').sort().join('')"),before,'shuffle keeps pillow multiset');
 assert.equal(run("JSON.stringify(b.map(c=>c.length))"),JSON.stringify([3,3,3]),'shuffle keeps heights');
 assert(run("!!solve(b,taps,20000)"),'shuffled board solvable within taps');

 // Pop Star: arm, then single pillow pops free (no tap cost).
 run("b=['PP','PY'];taps=2;draw()");
 await run("usePowerup('popStar')");
 assert.equal(run('popStarArmed'),true);
 await run('commitTap(1,1)');
 assert.equal(run("JSON.stringify(b)"),JSON.stringify(['PP','P']),'only the starred pillow popped');
 assert.equal(run('taps'),2,'Pop Star costs no tap');
 assert.equal(run('save.powerups.popStar'),1);

 // Undo reverts last tap incl. waves.
 run("b=['PP','YY','BM'];taps=3;undoStack=[];draw()");
 await run('commitTap(0,0)'); // pops PP, landing wave clears bottom Y+B
 assert.equal(run("JSON.stringify(b)"),JSON.stringify(['','Y','M']),'tap + wave applied');
 await run("usePowerup('undo')");
 assert.equal(run("JSON.stringify(b)"),JSON.stringify(['PP','YY','BM']),'undo restores board incl waves');
 assert.equal(run('taps'),3,'undo restores taps');
 assert.equal(run('save.powerups.undo'),1);

 // Coin earn/spend/buy/bundle/insufficient.
 const c0=run('save.coins');
 run("earnCoins(10,'room_win')");
 assert.equal(run('save.coins'),c0+10);
 run("buyPowerup('hint',1)"); // 15 coins
 assert.equal(run('save.powerups.hint'),2,'hint restocked (1 left +1)');
 assert.equal(run('save.coins'),c0+10-15);
 run("save.coins=200;buyBundle()");
 assert.equal(run('save.coins'),80,'bundle costs 120');
 assert.equal(run('save.powerups.extraTap'),4,'bundle +3 extraTap (1+3)');
 run("save.coins=10;buyPowerup('popStar',1)");
 assert.equal(run('save.coins'),10,'insufficient coins: no spend');
 const types=run("save.events.map(e=>e.type)");
 for(const t of ['powerup_use','coin_earn','coin_spend','powerup_buy'])
   assert(types.includes(t),'event logged: '+t);

 // Coin pack grants + amounts (worker amounts pinned in source).
 assert.equal(run("JSON.stringify(COIN_PACKS.map(i=>[i.grant,i.coins,i.price]))"),
   JSON.stringify([['coins500',500,'$0.99'],['coins1500',1500,'$1.99'],['coins5000',5000,'$4.99']]));
 run('save.coins=0;applyGrantItem("coins500")');assert.equal(run('save.coins'),500);
 run('applyGrantItem("coins1500")');assert.equal(run('save.coins'),2000);
 run('applyGrantItem("coins5000")');assert.equal(run('save.coins'),7000);
 assert.equal(run('applyGrantItem("bogus")'),false);
 const worker=fs.readFileSync('events-worker/worker.js','utf8');
 assert.match(worker,/coins500: 99, coins1500: 199, coins5000: 499/,'worker grant amounts');
 for(const t of ['powerup_use','powerup_buy','coin_earn','coin_spend','coin_pack_purchase'])
   assert(worker.includes(t),'worker allows event '+t);

 // Shop renders coin packs (Coming soon until Stripe links), power-ups, bundle.
 fresh();run('shop()');
 assert.match(dom.dlg.innerHTML,/Dream Coins — balance 100/);
 assert.match(dom.dlg.innerHTML,/500 Dream Coins/);
 assert.match(dom.dlg.innerHTML,/Cozy Bundle/);
 assert.match(dom.dlg.innerHTML,/Hint Paw/);
 assert.match(dom.dlg.innerHTML,/always free/);

 // Out-of-stock power-up opens shop shortcut instead of consuming.
 run('save.powerups.hint=0;dlg.close();usePowerup("hint")');
 assert.equal(dom.dlg.open,true,'empty power-up opens shop');
 assert.match(dom.dlg.innerHTML,/Out of Hint Paw/);

 console.log('Power-ups OK: starter/migration, extra tap, hint, shuffle solvability, pop star, undo, coin earn/spend/buy/bundle, grant amounts, shop');
})().catch(e=>{console.error(e);process.exitCode=1});
