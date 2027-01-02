// Main menu unlock harness. Headless logic only.
// Rule: Levels 1-3 FTUE straight into game; completing Level 3 unlocks
// the main menu with a celebration; from then on launch starts at menu.
// Existing players past L3 unlocked immediately. Challenge/invite/demo
// links bypass the menu. Menu navigation preserves streak/daily/shop/share.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx;
function boot(search=''){
 dom={};
 function get(id){
   return dom[id]??={style:{setProperty(){}},handlers:{},children:[],hidden:true,
     classList:{add(){},remove(){},contains(){return false}},
     addEventListener(t,f){(this.handlers[t]??=[]).push(f)},
     insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return this},
     animate(){return{}},append(x){this.children.push(x)},
     showModal(){this.open=true},close(){this.open=false}};
 }
 ctx=vm.createContext({URLSearchParams,console,
  location:{search,protocol:'https:',origin:'https://jiinzaa-creates.github.io',pathname:'/purrfall/'},
  history:{replaceState(){}},
  navigator:{userAgent:'node',clipboard:{writeText:async()=>{}}},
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
function menuButtons(){
 const kids=dom.mainMenu.children;
 const play=kids[kids.length-3],grid=kids[kids.length-2];
 return[play,...grid.children];
}
function clickMenu(re){
 const btn=menuButtons().find(b=>re.test(b.textContent));
 assert(btn,'menu button '+re+' in '+menuButtons().map(b=>b.textContent).join(' | '));
 btn.onclick();
}
function clickDlg(re){
 const btn=[...dom.dlg.children].reverse().find(b=>re.test(b.textContent)&&!b.disabled);
 assert(btn,'dialog button '+re);
 btn.onclick();
}

// 1. New player: straight into Level 1, no menu.
fresh(null);
assert.equal(run('menuOpen'),false,'new player: no menu');
assert.equal(run('save.menuUnlocked'),false);
assert.equal(run('save.l'),0,'new player starts Level 1');

// 2. Pre-unlock player (clear 2) still straight into game.
fresh(seed(2,{streak:2}));
assert.equal(run('menuOpen'),false,'clear 2: no menu yet');
assert.equal(run('save.l'),2);

// 3. Completing Level 3: celebration unlock, then menu.
run("save.j=pack.story[2].length-1;mode='story';start();b=room.b.map(()=>'');taps=2;finish()");
assert.equal(run('save.clear'),3);
assert.equal(run('save.menuUnlocked'),true,'menu unlocked after L3');
assert.match(dom.dlg.innerHTML,/Main Menu unlocked/);
assert(run('save.events').some(e=>e.type==='menu_unlock'),'menu_unlock logged');
clickDlg(/Open main menu/);
assert.equal(run('menuOpen'),true,'menu opens after unlock');
assert.equal(dom.mainMenu.hidden,false);
const labels=menuButtons().map(b=>b.textContent).join(' | ');
assert.match(labels,/Continue · Level 4/);
assert.match(labels,/🔒 Daily Guest/,'daily locked until L5 clear');
assert.match(labels,/Quilt/);assert.match(labels,/🔒 Shop/);
assert.match(labels,/🔒 Cosmetics/);assert.match(labels,/Share/);
assert.match(labels,/Levels/);assert.match(labels,/Install/);assert.match(labels,/Settings/);assert.match(labels,/Daily Rewards/);assert.match(labels,/Kittens/);
// Locked daily explains itself, back to menu.
clickMenu(/Daily Guest/);
assert.match(dom.dlg.innerHTML,/unlocks after Level 5/);
clickDlg(/Back to main menu/);
assert.equal(run('menuOpen'),true);
// Play continues to Level 4, streak preserved.
const streakBefore=run('save.streak');
clickMenu(/Continue · Level 4/);
assert.equal(run('menuOpen'),false);
assert.equal(run('save.l'),3,'play lands on Level 4');
assert.equal(run('save.streak'),streakBefore,'streak preserved through menu');

// 4. Existing player past L3: menu immediately on launch.
fresh(seed(10,{streak:4,coins:250}));
assert.equal(run('menuOpen'),true,'existing player starts at menu');
assert.equal(run('save.menuUnlocked'),true);
assert.equal(run('save.streak'),4,'streak untouched at menu');
assert.match(menuButtons().map(b=>b.textContent).join(' | '),/Continue · Level 11/);
assert.match(menuButtons().map(b=>b.textContent).join(' | '),/🌙 Daily Guest/,'daily unlocked at clear 10');
clickMenu(/Continue · Level 11/);
assert.equal(run('menuOpen'),false);
assert.equal(run('save.l'),10);
assert.equal(run('save.streak'),4);

// 5. Menu navigation round-trips (clear 10): daily, shop, cosmetics,
//    share, levels, quilt, settings — all return to menu, state intact.
fresh(seed(10,{streak:4}));
clickMenu(/Daily Guest/);
assert.equal(run('mode'),'guest','daily guest opens');
assert.equal(run('menuOpen'),false);
run('showMenu()');
clickMenu(/🪙 Shop/);
assert.match(dom.dlg.innerHTML,/Cosmetics/,'shop defaults to Cosmetics tab (v19)');
clickDlg(/Coins & Power-ups tab/);
assert.match(dom.dlg.innerHTML,/Dream Coins/,'coins tab reachable from cosmetics');
clickDlg(/^Back$/);
assert.equal(run('menuOpen'),true,'shop back returns to menu');
clickMenu(/Cosmetics/);
assert.match(dom.dlg.innerHTML,/Cosmetics/);
clickDlg(/^Done$/);
assert.equal(run('menuOpen'),true,'cosmetics done returns to menu');
clickMenu(/Share/);
assert.match(dom.dlg.innerHTML,/Share Purrfall/);
clickDlg(/^Back$/);
assert.equal(run('menuOpen'),true,'share back returns to menu');
clickMenu(/Levels/);
assert.match(dom.dlg.innerHTML,/Choose a level/);
clickDlg(/^Back$/);
assert.equal(run('menuOpen'),true,'levels back returns to menu');
clickMenu(/Quilt/);
assert.match(dom.dlg.innerHTML,/night quilt/);
clickDlg(/Main menu/);
assert.equal(run('menuOpen'),true,'quilt returns to menu');
clickMenu(/Settings/);
assert.match(dom.dlg.innerHTML,/Settings/);
clickDlg(/Mute sound/);
assert.equal(run('save.muted'),true,'settings mute works');
clickDlg(/Back to main menu/);
assert.equal(run('menuOpen'),true,'settings back returns to menu');
assert.equal(run('save.streak'),4,'streak preserved through all menu nav');
assert.equal(run('save.clear'),10,'progress preserved through menu nav');

// 6. Pause menu offers Main menu once unlocked.
clickMenu(/Continue/);
run('pause()');
clickDlg(/Main menu/);
assert.equal(run('menuOpen'),true,'pause -> main menu');

// 7. Challenge link bypasses menu into the challenge.
fresh(seed(10),'?challenge=2&taps=1');
assert.equal(run('menuOpen'),false,'challenge bypasses menu');
assert.match(dom.dlg.innerHTML,/Challenge received/);
clickDlg(/Accept challenge/);
assert.equal(run('challengeAttempt.level'),2);
assert.equal(run('save.l'),1,'challenge level loaded');

// 8. Invite link bypasses menu for existing players.
fresh(seed(10),'?ref=invite');
assert.equal(run('menuOpen'),false,'invite bypasses menu');

// 9. Demo/capture bypasses menu.
fresh(seed(10),'?creative=A');
assert.equal(run('menuOpen'),false,'demo bypasses menu');
assert.equal(run('mode'),'demo');

// 10. Pending next-level transition is consumed by Play (ad gate intact).
fresh(seed(10));
run('pendingNextLevel=10');
clickMenu(/Continue/);
assert.equal(run('pendingNextLevel'),null,'play consumes pending transition');
assert.equal(run('menuOpen'),false);
assert.equal(run('mode'),'story');

console.log('menu-test: all pass (FTUE no-menu, L3 unlock celebration, launch menu, locked gates, nav round-trips, challenge/invite/demo bypass, pending transition)');
