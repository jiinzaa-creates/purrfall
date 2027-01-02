// v19 review-recs harness (Jawanza approved all 17). Headless logic only:
// menu hero/guest preview, low-tap counter, power-up tooltips, shop default
// Cosmetics tab, win hierarchy, press ring, blanket tuck, wave timing,
// menu zoom, idle life, softened budgets, streak HUD, login calendar,
// named kittens, chapter themes, near-miss ladder.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('Purrfall.html','utf8');
const code=html.split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx,sharePayloads;
function boot(search=''){
 dom={};sharePayloads=[];
 function get(id){
   if(dom[id])return dom[id];
   const el={style:{setProperty(k,v){(this.props??={})[k]=v},removeProperty(k){if(this.props)delete this.props[k]}},
     handlers:{},children:[],hidden:true,innerHTML:'',textContent:'',
     classList:{set:new Set(),history:[],add(c){this.set.add(c);this.history.push(c)},remove(c){this.set.delete(c)},contains(c){return this.set.has(c)}},
     addEventListener(t,f){(this.handlers[t]??=[]).push(f)},
     insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return this},
     getBoundingClientRect(){return{left:0,top:0,width:50,height:50}},
     animate(){return{}},append(x){this.children.push(x)},
     showModal(){this.open=true},close(){this.open=false}};
   let _html='';
   Object.defineProperty(el,'innerHTML',{get(){return _html},set(v){_html=v;el.children=[]}});
   return dom[id]=el;
 }
 ctx=vm.createContext({URLSearchParams,console,
  location:{search,protocol:'https:',origin:'https://jiinzaa-creates.github.io',pathname:'/purrfall/'},
  history:{replaceState(){}},
  navigator:{userAgent:'node',clipboard:{writeText:async()=>{}},
    share:async p=>{sharePayloads.push(p)},canShare:()=>false},
  addEventListener(){},
  document:{hidden:false,getElementById:get,
    createElement:()=>({style:{},children:[],classList:{add(){},remove(){}}}),
    querySelectorAll(){return[]},elementFromPoint(){return null}},
  localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},
  matchMedia:()=>({matches:true}),setTimeout:f=>f(),setInterval:()=>0,clearInterval(){},clearTimeout(){}});
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
const saveKey='ysj.purrfall.lab.v1';
function fresh(seedObj,search=''){
 for(const k of Object.keys(cache))delete cache[k];
 if(seedObj)cache[saveKey]=JSON.stringify(seedObj);
 boot(search);
}
const seed=(clear,extra={})=>({l:clear,j:0,streak:0,clear,days:[],muted:false,active:null,done:false,events:[],coins:100,...extra});
const dlgButtons=()=>dom.dlg.children;

// 1. Menu hero + tonight guest preview + names + new entries.
fresh(seed(10,{streak:4}));
assert.equal(run('menuOpen'),true);
assert.match(dom.mainMenu.innerHTML,/menuHero/,'menu hero');
assert.match(dom.mainMenu.innerHTML,/Tonight's guest room/,'guest preview');
assert.match(dom.mainMenu.innerHTML,/guestCell/,'guest board cells');
assert.match(dom.mainMenu.innerHTML,/Mochi · Biscuit · Pudding · Waffles · Miso/,'kitten names on menu');
const grid=dom.mainMenu.children[dom.mainMenu.children.length-2];
const labels=grid.children.map(b=>b.textContent).join(' | ');
assert.match(labels,/Daily Rewards/);assert.match(labels,/Kittens/);

// 2/3/13. Low-tap counter pulse, power-up tooltips, streak HUD.
run('menuPlay();reduced=false;taps=3;draw()');
assert(dom.counter.classList.contains('lowTaps'),'counter pulses at 3 taps');
run('taps=6;draw()');
assert(!dom.counter.classList.contains('lowTaps'),'counter calm above 3 taps');
assert.match(dom.powerBar.innerHTML,/data-tip="🐾 Hint Paw:/,'power-up tooltip');
assert.match(dom.powerBar.innerHTML,/class=nm>Hint Paw</,'power-up tiny label');
assert.match(dom.streakHud.textContent,/🔥 Streak 4/,'streak HUD visible in game');
assert.equal(dom.streakHud.style.display,'');

// 4. Shop defaults to Cosmetics tab; coins tab reachable.
run('shop()');
assert.match(dom.dlg.innerHTML,/🎨 Cosmetics/,'shop default cosmetics');
assert(dlgButtons().some(b=>/Coins & Power-ups tab/.test(b.textContent)));
run("shop('coins')");
assert.match(dom.dlg.innerHTML,/Dream Coins — balance/,'coins tab explicit');
assert(dlgButtons().some(b=>/Cosmetics tab/.test(b.textContent)));

// 5. Win popup: Next huge/primary first, rest secondary.
fresh(seed(10));
run("dlg.close();save.j=pack.story[save.l].length-1;b=room.b.map(()=>'');taps=2;finish()");
assert.match(dlgButtons()[0].textContent,/▶️ Level 12/,'next first');
assert.equal(dlgButtons()[0].className,'primaryBtn','next huge');
assert(dlgButtons().slice(1).every(b=>b.className==='secondaryBtn'),'rest secondary');

// 6. Press ring flash in pillow color over whole diagonal patch.
fresh(seed(10));
run("menuPlay();reduced=false;b=['PP','P','BL'];taps=3;draw()");
const pressEv={target:{closest:sel=>sel==='.pillow'?{dataset:{x:0,y:0},getBoundingClientRect:()=>({left:0,top:0,width:50,height:50})}:null},
 pointerId:1,preventDefault(){}};
for(const f of dom.board.handlers.pointerdown||[])f(pressEv);
assert(dom.board.classList.contains('pressed'),'patch outlined on press');
assert.equal(dom.board.style.props['--pressColor'],'#ff7d9c','ring/outline in pillow color');
assert.match(html,/ring\(t,fxColors\[b\[x\]\[y\]\]/,'press ring flash wired');

// 7. Blanket tuck flip over landed kittens.
run("b=['','P'];justLanded=new Set([0]);draw()");
assert.match(dom.board.innerHTML,/blanket tuck/,'blanket tuck flip on landing');
run("justLanded=new Set();draw()");
assert.match(dom.board.innerHTML,/class="blanket"/,'blanket stays, no re-flip');

// 8/9/10. Wave slowed 10%, menu zoom, idle life frequency (source-level).
assert.match(html,/duration:374/,'wave sweep 340->374ms');
assert.match(html,/duration:231,delay:i\*42/,'wave dissolve slowed 10%');
assert.match(html,/await wait\(237\)/,'wave wait slowed 10%');
fresh(seed(10));run('reduced=false;menuPlay()');
assert(dom.stage.classList.history.includes('zoomIn'),'menu->game zoom');
assert.match(html,/\.cat \.ear\{animation-duration:3\.4s\}/,'ear twitches more frequent');
assert.match(html,/\},1900\); \/\* idle glances/,'idle life interval tightened');
assert.match(html,/menuCats svg\{width:24cqw\}/,'menu hero cats');

// 11. Softened budgets L6-30 minimum+2, boards/routes untouched.
const pack=require('./rooms.json');
pack.story.forEach((level,i)=>{for(const r of level){
 if(i>=5&&i<30)assert(r.taps>=r.route.length+2,'budget min+2 '+r.id);
}});
assert.equal(pack.version,3);

// 12. Economy unchanged.
assert.equal(JSON.stringify(run('POWERUPS.map(p=>p.cost)')),'[40,15,30,50,20]');
assert.match(html,/const roomCoins=CFG\.rewards\.roomWinBase\+Math\.min\(save\.streak\*CFG\.rewards\.roomWinStreakPer,CFG\.rewards\.roomWinStreakCap\)/);
assert.match(html,/earnCoins\(CFG\.rewards\.levelWin,'level_win'\)/);

// 14. Daily login calendar: claim, same-day cap, pause-not-reset, cycle.
fresh(seed(10));
assert.equal(run('loginClaimable()'),true);
let got=run("claimLogin('2027-01-01')");
assert.equal(got.day,1);assert.equal(run('save.coins'),150,'day1 +50');
assert.equal(run("claimLogin('2027-01-01')"),null,'same day cannot re-claim');
got=run("claimLogin('2027-01-05')"); /* missed days: pauses, does not reset */
assert.equal(got.day,2,'missed days pause calendar');
assert.equal(run('save.powerups.hint'),4,'day2 +2 Hint Paw (2 starter + 2)');
run("save.login.day=6;save.login.last=null");
got=run("claimLogin('2027-01-06')");
assert.equal(got.day,7);
assert.equal(run("save.cosmetics.owned['trail:hearts']"),true,'day7 cosmetic');
assert.equal(run('save.cosmetics.equipped.trail'),'hearts');
assert.equal(run('save.login.day'),0,'calendar cycles');
assert.equal(run('save.login.cycles'),1);
run("save.login.day=6;save.login.last=null");
const coinsBefore=run('save.coins');
got=run("claimLogin('2027-01-07')");
assert.equal(run('save.coins'),coinsBefore+300,'owned cosmetic falls back to coins');
run('loginCalendar()');
assert.match(dom.dlg.innerHTML,/loginGrid/);
assert.match(dom.dlg.innerHTML,/never reset|pauses/);
assert(run('save.events').some(e=>e.type==='login_claim'));

// 15. Named kittens: defaults, rename, personality, per-kitten skin, share.
fresh(seed(10));
assert.equal(JSON.stringify(run('kittenNames()')),JSON.stringify(['Mochi','Biscuit','Pudding','Waffles','Miso']));
assert.equal(run("renameKitten(0,'  Sir Napsalot The Third  ')"),'Sir Napsalot T');
assert.equal(run("renameKitten(0,'')"),'Mochi','blank name falls back');
run("setKittenPersonality(1,'chaos gremlin')");
assert.equal(run('save.kittens[1].personality'),'chaos gremlin');
run("save.cosmetics.owned['skin:calico']=true;cycleKittenSkin(0)");
assert.equal(run('save.kittens[0].skin'),'calico','per-kitten skin');
assert.equal(run('save.kittens[1].skin'),'default','other kittens untouched');
run("equipCosmetic(COSMETICS.find(c=>c.id==='calico'))");
assert(run('save.kittens.every(k=>k.skin==="calico")'),'equipping skin dresses all kittens');
run('kittensScreen()');
assert.match(dom.dlg.innerHTML,/Your Kittens|data-kitten-name/);
assert.match(dom.dlg.innerHTML,/Mochi/);
(async()=>{
 await run('shareShowcase()');
 assert.match(sharePayloads.at(-1).text,/Mochi, Biscuit, Pudding, Waffles, Miso/,'names on share text');
 assert.match(html,/kittenNamesLine\(\)/,'names on share cards');

 // 16. Chapter themes + cosmetic override.
 assert.equal(run('chapterFor(1).name'),'Nursery');
 assert.equal(run('chapterFor(11).name'),'Forest Cabin');
 assert.equal(run('chapterFor(21).name'),'Sakura Room');
 assert.equal(run('chapterFor(31).name'),'Neon Night');
 assert.equal(run('chapterFor(41).name'),'Royal Suite');
 fresh(seed(24));run('menuPlay();draw()');
 assert(dom.stage.classList.contains('chapter-sakura'),'L25 sakura chapter');
 assert.match(dom.decorLayer.innerHTML,/chapterBadge/);
 run("save.cosmetics.owned['room:neon']=true;save.cosmetics.equipped.room='neon';draw()");
 assert(dom.stage.classList.contains('room-neon'),'cosmetic room applies');
 assert(!dom.stage.classList.contains('chapter-sakura'),'cosmetic overrides chapter');

 // 17. Near-miss ladder: free Hint Paw first time, then rewarded revive.
 fresh(seed(10,{streak:3}));
 run(`save.pendingLoss={roomId:room.id,l:save.l,j:save.j,b:['P','',''],bonus:false,attemptId:'nm1',
   reviveUsed:false,revived:false,eligible:true,winningPatch:[[0,0]],streak:3,pillowsLeft:1,nearMiss:true};
  b=['P','',''];taps=0;showLoss(false)`);
 let btns=dlgButtons();
 assert.match(btns[0].textContent,/Free Hint Paw/,'free hint first');
 assert.equal(btns[0].className,'primaryBtn');
 assert(btns.some(b=>/Watch for 1 tap/.test(b.textContent)),'revive ladder still offered');
 btns[0].onclick();
 assert.equal(run('save.nearMissHintUsed'),true);
 assert.equal(run('taps'),1,'free hint grants the tap to use it');
 assert.equal(JSON.stringify(run('hintPatch')),'[[0,0]]','winning pillow glows');
 assert.equal(run('save.powerups.hint'),2,'inventory Hint Paw not consumed');
 assert(run('save.events').some(e=>e.type==='near_miss_hint'));
 /* Second near-miss: no free hint, rewarded revive is the offer. */
 run(`save.pendingLoss={roomId:room.id,l:save.l,j:save.j,b:['P','',''],bonus:false,attemptId:'nm2',
   reviveUsed:false,revived:false,eligible:true,winningPatch:[[0,0]],streak:3,pillowsLeft:1,nearMiss:true};
  b=['P','',''];taps=0;reviveUsed=false;showLoss(false)`);
 btns=dlgButtons();
 assert(!btns.some(b=>/Free Hint Paw/.test(b.textContent)),'free hint once ever');
 assert.match(btns[0].textContent,/Watch for 1 tap/,'then rewarded revive');
 /* Near-miss before revive eligibility (early game) still gets free hint. */
 fresh(seed(2));
 run(`save.pendingLoss={roomId:room.id,l:save.l,j:save.j,b:['P',''],bonus:false,attemptId:'nm3',
   reviveUsed:false,revived:false,eligible:false,winningPatch:[[0,0]],streak:0,pillowsLeft:1,nearMiss:true};
  b=['P',''];taps=0;showLoss(false)`);
 assert(dlgButtons().some(b=>/Free Hint Paw/.test(b.textContent)),'early near-miss free hint');

 // Worker + analytics allowlists carry the new events.
 const worker=fs.readFileSync('events-worker/worker.js','utf8');
 const client=fs.readFileSync('analytics-client.js','utf8');
 for(const t of ['login_view','login_claim','kitten_rename','kitten_skin','near_miss_offer','near_miss_hint']){
  assert(worker.includes(t),'worker allows '+t);
  assert(client.includes(t),'client allows '+t);
  assert(html.includes(t),'game logs/allows '+t);
 }
 assert.match(fs.readFileSync('dist/sw.js','utf8'),/purrfall-v20/);
 assert.match(html,/build:'purrfall-v20'/);
 console.log('review-test: all pass (17 recs: hero/guest, counter, tooltips, shop tab, win hierarchy, press ring, blanket, wave, zoom, idle, budgets, economy, streak HUD, calendar, kittens, chapters, near-miss)');
})().catch(e=>{console.error(e);process.exitCode=1});
