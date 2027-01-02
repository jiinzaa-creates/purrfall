// Diagonal rule change (Jawanza, 2026-12-31): patches connect in 8
// directions. Boards/ids/order unchanged (saves keep progress); each room
// gets a proven-minimum route under the new rule and a budget of
// minimum+2 (levels 6-30, softened v19) or minimum+1 (levels 31-50).
// Raise-only: a rerun never shrinks an existing budget.
// Levels 1-5 FTUE budgets unchanged. Run: node diagonal-rebalance.js
const fs=require('node:fs');
const pack=require('./rooms.json');
const {press,solve,groups,step}=require('./engine');
let changed=0,totalOld=0,totalNew=0;
function bestClosingRoute(r,minLen){
 // Among minimum-length routes prefer wave-to-landing links, then chain.
 let best=null;const seen=new Map();
 (function dfs(b,route,links,chain){
  if(!b.some(Boolean)){
   if(route.length===minLen&&(!best||links>best.links||(links===best.links&&chain>best.chain)))
    best={route,links,chain};
   return;
  }
  if(route.length>=minLen)return;
  const key=b.join('|')+'@'+route.length;
  if((seen.get(key)||-1)>=links)return;seen.set(key,links);
  for(const p of groups(b)){
   const o=step(b,p);
   dfs(o.b,[...route,p[0]],
    Math.max(links,o.stages.filter(s=>s.land.length).length),
    Math.max(chain,o.stages.flatMap(s=>s.land).length));
  }
 })(r.b,[],0,0);
 return best;
}
function rebalance(r,slack,closing=false){
 const sol=solve(r.b,r.taps,600000);
 if(!sol||!sol.route)throw new Error('no proven route for '+r.id);
 if(closing){
  // Only search when the solver's minimum route misses the closing-room
  // wave-to-landing property (links>=2); otherwise keep it (fast + proven).
  let bb=r.b,lk=0;
  for(const [x,y] of sol.route){const o=press(bb,x,y);bb=o.b;
   lk=Math.max(lk,o.stages.filter(s=>s.land.length).length)}
  if(lk<2){
   const alt=bestClosingRoute(r,sol.route.length);
   if(alt)sol.route=alt.route;
  }
 }
 let b=r.b,chain=0,links=0;
 for(const [x,y] of sol.route){
  const out=press(b,x,y);if(!out)throw new Error('bad route '+r.id);
  b=out.b;chain=Math.max(chain,out.stages.flatMap(s=>s.land).length);
  links=Math.max(links,out.stages.filter(s=>s.land.length).length);
 }
 if(b.some(Boolean))throw new Error('route does not win '+r.id);
 totalOld+=r.taps;
 const taps=Math.max(r.taps,sol.route.length+slack);
 if(taps!==r.taps||JSON.stringify(sol.route)!==JSON.stringify(r.route))changed++;
 r.taps=taps;r.route=sol.route;r.proof='minimum';r.chain=chain;r.links=links;
 totalNew+=r.taps;
}
pack.story.forEach((level,i)=>{
 if(i<5)return; // FTUE budgets/routes stay as designed
 const slack=i<30?2:1;
 level.forEach((r,j)=>rebalance(r,slack,j===level.length-1));
});
pack.daily.forEach(r=>rebalance(r,1)); /* guest budgets unchanged (raise-only) */
pack.version=3;
fs.writeFileSync('rooms.json',JSON.stringify(pack));
console.log('rebalanced rooms changed:',changed,'budget total',totalOld,'->',totalNew,'version',pack.version);
