// Node logic harness for the embedded controller. Does not check layout or device APIs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx;
function boot(search=''){
 dom={};
 function get(id){
   return dom[id]??={style:{},handlers:{},classList:{add(){},remove(){}},addEventListener(t,f){(this.handlers[t]??=[]).push(f)},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return this},animate(){},append(){},showModal(){this.open=true},close(){this.open=false}};
 }
 ctx=vm.createContext({URLSearchParams,location:{search,protocol:'file:'},navigator:{userAgent:'node'},addEventListener(){},document:{getElementById:get,createElement:()=>({}),querySelectorAll(){return []},elementFromPoint(){return null}},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},matchMedia:()=>({matches:true}),setTimeout:f=>f()});
 vm.runInContext(code,ctx);
}
const run=(s)=>vm.runInContext(s,ctx);
async function tap(x,y){
 const ev={target:{closest(){return {dataset:{x,y}}}},pointerId:1,preventDefault(){}};
 for(const f of dom.board.handlers.pointerdown||[])f(ev);
 for(const f of dom.board.handlers.pointerup||[])await f(ev);
 await new Promise(r=>setImmediate(r));
}
async function slideOff(x,y){ // press then slide off: must NOT commit
 const ev={target:{closest(){return {dataset:{x,y}}}},pointerId:1,preventDefault(){},clientX:0,clientY:0};
 for(const f of dom.board.handlers.pointerdown||[])f(ev);
 for(const f of dom.board.handlers.pointermove||[])f(ev);
 for(const f of dom.board.handlers.pointerup||[])await f(ev);
}
(async()=>{
 boot('?ref=1');const tapsBefore=run('taps');await slideOff(0,0);assert.equal(run('taps'),tapsBefore,'slide-off must cancel');await tap(1,0);assert.match(dom.dlg.innerHTML,/tall stack/);
 run('dlg.close();restart()');await tap(0,0);assert.match(dom.dlg.innerHTML,/Three naps/);
 assert.equal(Object.keys(cache).length,0,'demo must not write the save');
 // Creative capture states: deterministic board/taps, scripted tap wins, save untouched.
 for(const [q,board,tapsLeft,win] of [
  ['?creative=A',['PPP','Y','BM'],1,/Three naps/],
  ['?creative=B',['YY','Y','Y'],1,/Found it/],
  ['?creative=C',['YMPY','Y','B','YY'],2,/Four naps/]
 ]){
  boot(q);assert.equal(run('mode'),'demo');assert.equal(JSON.stringify(run('b')),JSON.stringify(board));assert.equal(run('taps'),tapsLeft);
  await tap(0,0);assert.match(dom.dlg.innerHTML,win);
  assert.equal(Object.keys(cache).length,0,'creative capture must not write the save');
 }
 boot('?creative=X');assert.equal(run('mode'),'story','invalid creative value falls back to story');
 run("switchTo('demo')");assert.equal(run('capture'),'ref');assert.equal(JSON.stringify(run('b')),JSON.stringify(['PPP','Y','BM']));
 run('returnStory()');assert.equal(run('mode'),'story');assert.equal(run('capture'),null);
 // Save compatibility: a finished 30-level save resumes at level 31, and an
 // in-progress old save keeps its level/room. Additive fields default safely.
 const saveKey='ysj.purrfall.lab.v1';
 cache[saveKey]=JSON.stringify({l:29,j:3,streak:4,clear:30,days:['2026-12-01'],muted:false,active:null,done:true,events:[]});
 boot();assert.equal(run('room.id'),'31.1');assert.equal(run('save.done'),false);assert.equal(run('save.clear'),30);
 cache[saveKey]=JSON.stringify({l:10,j:1,streak:2,clear:10,days:[],muted:false,active:null,done:false,events:[]});
 boot();assert.equal(run('room.id'),'11.2');assert.equal(run('save.streak'),2);
 delete cache[saveKey];
 // Weekly event: Monday-Sunday weeks, theme rotates, stale week rolls over
 // without touching earned patches.
 boot();
 assert.equal(run("weekInfo('2026-12-28').id"),run("weekInfo('2027-01-03').id"));
 assert.equal(run("weekInfo('2027-01-04').id"),run("weekInfo('2026-12-28').id")+1);
 run("save.week={id:-999,wins:[1,2],claimed:false};save.badges=['kept patch']");
 assert.equal(run('currentWeek().wins.length'),0);assert.equal(run('save.badges[0]'),'kept patch');
 delete cache[saveKey];
 boot();
 const data=require('./rooms.json');
 assert.equal(data.story.length,50);assert.equal(data.daily.length,28);
 let n=0;
 for(const level of data.story){
  for(const r of level){
   assert.equal(run('room.id'),r.id);
   for(const [x,y] of r.route){
    if(n===50)boot();
    await tap(x,y);n++;
   }
  }
  assert(dom.dlg.open);
  if(!run('save.done'))run('dlg.close();start()');
 }
 assert(run('save.done'));assert.equal(run('save.clear'),50);
 assert.equal(run('save.moonlit'),true,'full quilt earns the moonlit bedspread');
 assert(run('save.badges.length')>=1,'weekly event patch earned during campaign');
 run('dlg.close();quilt()');assert.match(dom.dlg.innerHTML,/50 \/ 50 patches/);assert.match(dom.dlg.innerHTML,/Moonlit bedspread/);
 run('dlg.close();levels()');assert.match(dom.dlg.innerHTML,/data-level="49"/);
 boot();assert.equal(run('menuOpen'),true,'finished player starts at main menu');run('menuPlay()');assert.match(dom.dlg.innerHTML,/All tucked/);assert.match(dom.dlg.innerHTML,/50 levels\. 150 rooms/);
 for(let i=0;i<2;i++){
   run("dlg.close();switchTo('guest')");
   const r=data.daily.find(d=>d.id===run('room.id'));
   for(const t of r.route)await tap(...t);
 }
 assert.equal(run('save.days.length'),1);
 // Guest rotation walks all 28 boards by UTC day; consecutive days differ.
 const guestIds=new Set();
 for(let d=1;d<=28;d++){
   const day='2027-02-'+String(d).padStart(2,'0');
   run("dlg.close();mode='guest';guestDay='"+day+"';start()");
   const expected=data.daily[Math.floor(Date.parse(day)/86400000)%28].id;
   assert.equal(run('room.id'),expected);guestIds.add(expected);
 }
 assert.equal(guestIds.size,28,'28 consecutive days cover all 28 guest boards');
 console.log(n,'campaign taps, loss, demo win, reload, story finish, daily dedupe, migration, weekly event, guest rotation OK');
})().catch(e=>{console.error(e);process.exitCode=1});
