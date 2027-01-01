// Cosmetics harness: catalog, buy/equip/preview, decor multi-equip,
// premium pack grants, save migration. Headless logic only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx;
function boot(search=''){
 dom={};
 function get(id){
  return dom[id]??={style:{setProperty(){}},handlers:{},children:[],dataset:{},
   classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},contains(c){return this._s.has(c)}},
   addEventListener(t,f){(this.handlers[t]??=[]).push(f)},insertAdjacentHTML(){},
   querySelectorAll(){return []},querySelector(){return this},animate(){return{}},
   append(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false}};
 }
 ctx=vm.createContext({URLSearchParams,location:{search,protocol:'file:'},navigator:{userAgent:'node'},
  addEventListener(){},document:{hidden:false,getElementById:get,
   createElement:()=>({style:{},dataset:{},classList:{add(){},remove(){},contains(){return false}}}),
   querySelectorAll(){return[]},elementFromPoint(){return null}},
  localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},
  matchMedia:()=>({matches:true}),setTimeout:f=>f(),setInterval:()=>0,clearInterval(){},clearTimeout(){}});
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
const saveKey='ysj.purrfall.lab.v1';
function fresh(seed){
 for(const k of Object.keys(cache))delete cache[k];
 if(seed)cache[saveKey]=JSON.stringify(seed);
 boot();
}
// Catalog shape + prices
fresh();
assert.equal(run("COSMETICS.filter(c=>c.slot==='skin').length"),7);
assert.equal(run("COSMETICS.filter(c=>c.slot==='pillow').length"),5);
assert.equal(run("COSMETICS.filter(c=>c.slot==='room').length"),6);
assert.equal(run("COSMETICS.filter(c=>c.slot==='trail').length"),4);
assert.equal(run("COSMETICS.filter(c=>c.slot==='quilt').length"),4);
assert.equal(run("COSMETICS.filter(c=>c.slot==='toy').length"),7);
assert.equal(run("COSMETICS.filter(c=>c.slot==='decor').length"),8);
assert(run("COSMETICS.filter(c=>c.cost>0).every(c=>c.cost>=150&&c.cost<=800)"),'coin prices 150-800');
assert(run("COSMETICS.every(c=>['common','rare','epic','legendary'].includes(c.rarity))"));
// Defaults owned/equipped, old save migration
assert.equal(run("save.cosmetics.equipped.skin"),'default');
assert.equal(run("save.cosmetics.equipped.toy"),'none');
fresh({l:8,j:0,streak:1,clear:8,days:[],muted:false,active:null,done:false,events:[],coins:500,owned:{lamp:true},theme:'lamp'});
assert.equal(run("save.cosmetics.equipped.room"),'lamp','lamp theme migrates to room cosmetic');
assert.equal(run("save.coins"),500);
// Buy with coins -> owned + equipped + events; insufficient fails safe
run("save.coins=1000;buyCosmetic('skin:calico')");
assert.equal(run("save.coins"),850);
assert.equal(run("save.cosmetics.equipped.skin"),'calico');
run("buyCosmetic('toy:yarn')");
assert.equal(run("save.cosmetics.equipped.toy"),'yarn');
assert.equal(run("save.coins"),700);
run("save.coins=10;buyCosmetic('skin:golden')");
assert.equal(run("save.coins"),10,'insufficient: no spend');
assert.equal(run("!!save.cosmetics.owned['skin:golden']"),false);
// Decor multi-equip toggle
run("save.coins=2000;buyCosmetic('decor:plant');buyCosmetic('decor:lights')");
assert.equal(run("JSON.stringify(save.cosmetics.equipped.decor)"),JSON.stringify(['plant','lights']));
run("buyCosmetic('decor:plant')"); // owned -> toggle off
assert.equal(run("JSON.stringify(save.cosmetics.equipped.decor)"),JSON.stringify(['lights']));
// Preview does not own/equip
run("previewCosmetic('skin:galaxy')");
assert.equal(run("!!save.cosmetics.owned['skin:galaxy']"),false);
assert.equal(run("save.cosmetics.equipped.skin"),'calico');
run("cosPreview=null;draw()");
// Skin rendering differs
assert(run("kitten(0,false,'galaxy')!==kitten(0,false,'default')"));
assert(run("kitten(0,false,'panda').includes('#2b2b3a')"));
// Premium packs: fail-safe grants, worker amounts, Play IDs
assert.equal(run("JSON.stringify(PREMIUM_PACKS.map(i=>[i.grant,i.price]))"),
 JSON.stringify([['galaxy_pack','$2.99'],['royal_pack','$4.99']]));
run("applyGrantItem('galaxy_pack')");
assert.equal(run("!!save.cosmetics.owned['skin:galaxy']"),true);
assert.equal(run("!!save.cosmetics.owned['room:moonlight']"),true);
run("applyGrantItem('royal_pack')");
assert.equal(run("!!save.cosmetics.owned['skin:golden']"),true);
assert.equal(run("PLAY_PRODUCTS.galaxy_pack.consumable"),false);
assert.equal(run("PLAY_PRODUCTS.royal_pack.productId"),'royal_pack');
const worker=fs.readFileSync('events-worker/worker.js','utf8');
assert.match(worker,/galaxy_pack: 299, royal_pack: 499/,'worker pack amounts');
for(const t of ['cosmetic_buy','cosmetic_equip','cosmetic_preview'])
 assert(worker.includes(t),'worker allows '+t);
const types=run("save.events.map(e=>e.type)");
for(const t of ['cosmetic_buy','cosmetic_equip','cosmetic_preview'])
 assert(types.includes(t),'event logged '+t);
// Shop gating + cosmetics tab renders
fresh({l:2,j:0,streak:0,clear:2,days:[],muted:false,active:null,done:false,events:[],coins:900});
run('shop()');assert.match(dom.dlg.innerHTML,/Galaxy Pack/);
fresh({l:8,j:0,streak:0,clear:8,days:[],muted:false,active:null,done:false,events:[],coins:900});
run('cosmeticsShop()');
for(const s of ['Kitten skins','Cat toys','Decor','Yarn Ball','Fireplace','Preview','legendary'])
 assert(dom.dlg.innerHTML.includes(s),'cosmetics shop shows '+s);
console.log('Cosmetics OK: catalog/prices, buy/equip/preview, decor multi-equip, premium grants, migration, shop gating');
