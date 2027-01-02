const {story,daily}=require('./rooms.json'),{groups,press,step,solve}=require('./engine');
const assert=require('node:assert/strict');
const storyRooms=story.flat(),rooms=storyRooms.concat(daily);
// Content shape: 50 levels / 150 campaign rooms + 28 guest boards. The first
// Boards/ids/order are the original bank (existing saves depend on it);
// routes/budgets were rebalanced for the diagonal rule (2026-12-31,
// diagonal-rebalance.js): proven-minimum routes. v19 softened difficulty
// (Jawanza approved review recs): L6-30 budget minimum+2, L31-50 minimum+1
// (some rooms keep a larger legacy budget; budgets never shrink).
assert.equal(story.length,50);assert.equal(storyRooms.length,150);assert.equal(daily.length,28);
assert.deepEqual(story.map(a=>a.length),
 [...Array(5).fill(1),...Array(5).fill(2),...Array(10).fill(3),...Array(10).fill(4),...Array(15).fill(3),...Array(5).fill(4)]);
assert.deepEqual(daily.map(r=>r.id),Array.from({length:28},(_,i)=>'D'+(i+1)));
assert.equal(new Set(rooms.map(r=>r.id)).size,rooms.length);
const baseHash=require('node:crypto').createHash('sha256')
 .update(JSON.stringify({story:story.slice(0,30),daily:daily.slice(0,14)})).digest('hex');
assert.equal(baseHash,'6ef8117da7ea57585e2ce039d4b3b50483009a40a960e19fd34300a0fbda9591','rebalanced bank changed (boards/routes/budgets)');
// No duplicate boards under reflection or color renaming, across the whole pack.
function fingerprint(b){
 const normalize=cols=>{let u='';return cols.join('|').replace(/[A-Z]/g,c=>{if(!u.includes(c))u+=c;return u.indexOf(c)})};
 return [normalize(b),normalize([...b].reverse())].sort()[0];
}
assert.equal(new Set(rooms.map(r=>fingerprint(r.b))).size,rooms.length,'duplicate board under reflection/color renaming');
// Closing rooms (level 6+) require a landing-induced follow-up; every fifth
// level's closing room lands at least three cats.
story.forEach((level,i)=>{
 if(i<5)return;
 const closing=level.at(-1);
 assert(closing.links>=2,'closing room needs wave-to-landing: '+closing.id);
 if((i+1)%5===0)assert(closing.chain>=3,'landmark needs three-cat payoff: '+closing.id);
});
function independently(b,x,y){
 let symbol=b[x][y],pad=b.map(t=>[...t]);
 function fill(i,j){if(pad[i]?.[j]!==symbol)return;pad[i][j]=null;for(let [a,c]of [[i+1,j],[i-1,j],[i,j-1],[i,j+1],[i+1,j+1],[i+1,j-1],[i-1,j+1],[i-1,j-1]])fill(a,c);}
 fill(x,y);
 let after=pad.map(c=>c.join('')),waves=0;
 while(true){
  let fresh=after.filter((c,i)=>!c&&b[i]).length;
  if(fresh<=waves)break;
  after=after.map(c=>c.slice(1));waves++;
 }
 return after;
}
let comparisons=0;
for(const r of rooms){
 let b=r.b;
 for(const [x,y] of r.route){
   for(let i=0;i<b.length;i++)for(let j=0;j<b[i].length;j++){
     const out=press(b,i,j);
     assert.deepEqual(out.b,independently(b,i,j));comparisons++;
   }
   b=press(b,x,y).b;
 }
 assert(!b.some(Boolean)&&r.route.length<=r.taps);
 if(r.proof==='minimum'){const sol=solve(r.b,r.route.length,600000);assert(sol&&sol.route,'minimum search truncated: '+r.id);assert.equal(sol.route.length,r.route.length,'route is proven minimum: '+r.id)}
}
assert.deepEqual(press(['P','P','BML'],0,0).b,['','','L']);
assert.deepEqual(press(['PP','P','BL'],0,0).b,['','','']);
assert.equal(press(['P'],1,0),null);
const target=press(story[4][0].b,2,2).b;
assert.deepEqual(target,['PPP','Y','BM']);
assert.deepEqual(groups(target).filter(p=>!step(target,p).b.some(Boolean)),[[[0,0],[0,1],[0,2]]]);
// Creative capture states (?creative=A|B|C in ui.html): real mid-room boards,
// exactly one winning patch each, scripted tap (0,0) wins with the stated naps.
for(const [room,pre,board,tapsLeft,naps] of [
 [story[4][0],[[2,2]],['PPP','Y','BM'],1,3],
 [story[8][1],[[2,1],[0,1],[0,1]],['YY','Y','Y'],2,3],
 [story[13][1],[[1,1],[2,0],[2,0]],['YMPY','Y','B','YY'],3,4]
]){
 let cb=room.b;for(const [x,y] of pre)cb=press(cb,x,y).b;
 assert.deepEqual(cb,board);assert.equal(room.taps-pre.length,tapsLeft);
 assert.equal(groups(cb).filter(p=>!step(cb,p).b.some(Boolean)).length,1);
 const out=press(cb,0,0);assert(!out.b.some(Boolean));
 assert.equal(out.stages.flatMap(s=>s.land).length,naps);
}
// v19 difficulty: L6-30 budgets are at least proven-minimum+2; FTUE unchanged.
story.forEach((level,i)=>{for(const r of level){
 if(i>=5&&i<30)assert(r.taps>=r.route.length+2,'L6-30 budget minimum+2: '+r.id);
 if(i>=30)assert(r.taps>=r.route.length+1,'L31-50 budget minimum+1: '+r.id);
}});
console.log('All replays + minimum claims + last-tap test passed.',comparisons,'tap comparisons');
function sim(b,m,mode){
 while(m-->0&&b.some(Boolean)){
  const o=groups(b).map(p=>({p,b:step(b,p).b}));
  const score=v=>mode==='largest'?v.p.length:-v.b.join('').length;
  b=o.sort((a,b)=>score(b)-score(a))[0].b;
 }
 return !b.some(Boolean);
}
for(const a of [storyRooms.slice(0,5),storyRooms.slice(5,15),storyRooms.slice(15,45),storyRooms.slice(45,85),storyRooms.slice(85),storyRooms]){
 console.log(a[0].id,a.length,'rooms. Greedy clears without bonus and with +1',...['largest','fewest-left'].map(mode=>[mode,...[0,1].map(x=>a.filter(r=>sim(r.b,r.taps+x,mode)).length)]));
}
// Diagnostics only. The first five levels never offer ads or receive the bonus.
for(const plus of [0,1]){
 const eligible=storyRooms.slice(5);
 let failures=0,offerable=0;
 for(const r of eligible){
   let b=r.b;
   for(let i=0;i<r.taps+plus&&b.some(Boolean);i++){
    const p=groups(b).sort((p,q)=>q.length-p.length)[0];b=step(b,p).b;
   }
   if(b.some(Boolean)){
     failures++;
     if(groups(b).some(p=>!step(b,p).b.some(Boolean)))offerable++;
   }
 }
 console.log('L6-50. Each run independently sets bonus to',plus,eligible.length,'rooms',failures,'losses',offerable,'one-tap recoveries');
}
