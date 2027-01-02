// Share / viral loop harness. Headless logic only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('Purrfall.html','utf8').split('<script>')[1].split('</script>')[0];
const cache={};let dom,ctx,shareCalls,clipboardText,shareBehavior;
function boot(search=''){
 dom={};shareCalls=[];clipboardText=null;
 function get(id){
   return dom[id]??={style:{setProperty(){}},handlers:{},children:[],classList:{add(){},remove(){},contains(){return false}},addEventListener(t,f){(this.handlers[t]??=[]).push(f)},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return this},animate(){return{}},append(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false}};
 }
 const navigator={userAgent:'node',clipboard:{writeText:async t=>{clipboardText=t}}};
 if(shareBehavior!=='none'){
   navigator.share=async payload=>{shareCalls.push(payload);
     if(shareBehavior==='cancel'){const e=new Error('cancel');e.name='AbortError';throw e}};
   navigator.canShare=()=>false;
 }
 ctx=vm.createContext({URLSearchParams,console,
  location:{search,protocol:'https:',origin:'https://jiinzaa-creates.github.io',pathname:'/purrfall/'},
  history:{replaceState(){}},
  navigator,addEventListener(){},
  document:{hidden:false,getElementById:get,createElement:()=>({style:{},classList:{add(){},remove(){}}}),querySelectorAll(){return []},elementFromPoint(){return null}},
  localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},
  matchMedia:()=>({matches:true}),setTimeout:f=>f(),setInterval:()=>0,clearInterval(){},clearTimeout(){}});
 vm.runInContext(code,ctx);
}
const run=s=>vm.runInContext(s,ctx);
const saveKey='ysj.purrfall.lab.v1';
function fresh(seedObj,search='',behavior='ok'){
 for(const k of Object.keys(cache))delete cache[k];
 if(seedObj)cache[saveKey]=JSON.stringify(seedObj);
 shareBehavior=behavior;boot(search);
}
(async()=>{
 // Invite bonus: fresh install only, once.
 fresh(null,'?ref=invite');
 assert.equal(run('save.coins'),200,'fresh invite: 100 starter + 100 bonus');
 assert.equal(run('save.powerups.hint'),3,'fresh invite: +1 Hint Paw');
 assert.equal(run('save.share.inviteRedeemed'),true);
 shareBehavior='ok';boot('?ref=invite'); // reload same install
 assert.equal(run('save.coins'),200,'invite bonus not granted twice');
 fresh({l:3,j:0,streak:1,clear:3,days:[],muted:false,active:null,done:false,events:[],coins:50},'?ref=invite');
 assert.equal(run('save.coins'),50,'existing player gets no invite bonus');

 // Challenge share: completed sheet rewards +100 once/day.
 fresh();
 let r=await run('shareChallenge(5,2)');
 assert.equal(r.completed,true);assert.equal(r.rewarded,true);
 assert.equal(run('save.coins'),200,'share reward +100');
 assert.match(shareCalls[0].url,/challenge=5/);assert.match(shareCalls[0].url,/taps=2/);
 assert.match(shareCalls[0].url,/ref=invite/);
 assert.match(shareCalls[0].text,/Can you beat it/);
 r=await run('shareInvite()');
 assert.equal(r.completed,true);assert.equal(r.rewarded,false,'daily cap');
 assert.equal(run('save.coins'),200,'no second reward same day');

 // Cancelled share sheet: no reward, no copy fallback.
 fresh(null,'','cancel');
 r=await run('shareInvite()');
 assert.equal(r.completed,false);assert.equal(r.via,'cancelled');
 assert.equal(run('save.coins'),100,'cancel earns nothing');
 assert.equal(clipboardText,null,'cancel does not fall back to copy');

 // Copy fallback rewards once and carries the invite link.
 fresh(null,'','none');
 r=await run('shareInvite()');
 assert.equal(r.via,'copy');assert.equal(r.rewarded,true);
 assert.match(clipboardText,/ref=invite/);
 assert.equal(run('save.coins'),200);

 // Daily grid is Wordle-style emoji rows.
 fresh();
 const grid=run("dailyGrid({b:['PY','B','MLP']})");
 assert.equal(grid.split('\n').length,3);
 assert.match(grid,/🩷|⭐|🌙/);
 run("save.share.lastGuest={day:'2027-01-01',tapsLeft:2,grid:"+JSON.stringify(grid)+",days:3}");
 await run('shareDaily()');
 assert.match(shareCalls[0].text,/Daily Guest 2027-01-01/);
 assert.match(shareCalls[0].text,/taps to spare/);

 // Showcase share lists quilt progress.
 fresh({l:9,j:0,streak:2,clear:9,days:[],muted:false,active:null,done:false,events:[],coins:10});
 await run('shareShowcase()');
 assert.match(shareCalls[0].text,/9\/50 quilt patches/);

 // Challenge link: banner, accept, beat it, story position restored.
 fresh({l:0,j:0,streak:4,clear:0,days:[],muted:false,active:null,done:false,events:[],coins:10},'?challenge=2&taps=1');
 assert.match(dom.dlg.innerHTML,/Challenge received/);
 const accept=dom.dlg.children.find(b=>/Accept challenge/.test(b.textContent||''));
 assert(accept,'accept button present');accept.onclick();
 assert.equal(run('save.l'),1,'challenge jumps to level 2');
 assert.equal(run('challengeAttempt.taps'),1);
 run("save.j=pack.story[save.l].length-1;b=[''];taps=2;finish()");
 assert.match(dom.dlg.innerHTML,/You beat it/);
 const back=dom.dlg.children.filter(b=>/Back to my story/.test(b.textContent||'')).pop();
 back.onclick();
 assert.equal(run('save.l'),0,'story position restored after challenge');
 assert.equal(run('save.streak'),4,'streak restored after challenge');
 assert.equal(run('save.clear'),0,'challenge does not fake campaign clear');

 // Analytics events recorded locally.
 const types=run("JSON.stringify(save.events.map(e=>e.type))");
 assert.match(types,/challenge_start/);assert.match(types,/challenge_complete/);

 console.log('share-test: all pass');
})().catch(e=>{console.error(e);process.exit(1)});
