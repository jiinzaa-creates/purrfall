// Run with node generate.js, then node generate-extension.js (levels 31-50 +
// guest boards D15-D28, append-only). No modules to install. Seed v1.
const fs=require('node:fs');
const {groups,step,press,solve}=require('./engine.js');
let seed=27182818;
function roll(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
const sum=b=>b.reduce((n,s)=>n+s.length,0);
function beam(b,depth=14,width=60){
 let queue=[{b,route:[]}];
 for(let i=0;i<depth;i++){
  const seen=new Set(),next=[];
  for(const node of queue){
   for(const p of groups(node.b)){
    const t=step(node.b,p).b,key=t.join('|');
    if(seen.has(key))continue;
    seen.add(key);
    let route=[...node.route,p[0]];
    if(!t.some(Boolean))return route;
    const l=t.map(s=>s.length).filter(Boolean);
    next.push({b:t,route,score:sum(t)+Math.min(...l)*0.45+groups(t).length*0.33});
   }
  }
  queue=next.sort((a,b)=>a.score-b.score).slice(0,width);
 }
 return null;
}
function verify(r) {
 let b=r.b; let chain=0,links=0;
 for(const [x,y] of r.route){
  const out=press(b,x,y);
  if(!out||!b.some(Boolean))throw Error('invalid tap '+r.id);
  b=out.b;chain=Math.max(chain,out.stages.flatMap(s=>s.land).length);
  links=Math.max(links,out.stages.filter(s=>s.land.length).length);
 }
 if(b.some(Boolean)||r.route.length>r.taps)throw Error('invalid route '+r.id);
 return {chain,links};
}
let story=[], daily=[], used=new Set();
function fingerprint(b){
 const normalize=cols=>{let u='';return cols.join('|').replace(/[A-Z]/g,c=>{if(!u.includes(c))u+=c;return u.indexOf(c)})};
 return [normalize(b),normalize([...b].reverse())].sort()[0];
}
function room(id,b,taps,route,proof){
 const r={id,b,taps,route,proof};
 Object.assign(r,verify(r));return r;
}
const ftue=[
 [['PP'],1],
 [['PP','PY'],2],
 [['Y','MM'],1],
 [['PBP','PBM','PPY'],2],
 [['PPP','Y','BML'],2]
];
ftue.forEach(([b,m],i)=>{
 const sol=solve(b,m);
 if(!sol)throw Error('ftue '+(i+1));
 const r=room((i+1)+'.1',b,m,sol.route,'minimum');
 used.add(fingerprint(b));story.push([r]);
});
function create(id,level,j,count){
 // Offsets produce a lighter first room and a denser closing room.
 const late=level>=21, mid=level>=11;
 const n=late?[4,5,4,5][j]:mid?[3,4,4][j]:3;
 const h=late?[6,6,6,6][j]:mid?[5,5,6][j]:[4,5][j];
 const lo=late?[6,7,7,8][j]:mid?[4,5,6][j]:[3,4][j];
 const colors=level<9?3:level<15?4:5;
 for(let k=0;k<400;k++){
  const b=Array.from({length:n},(_,x)=>{
   const size=h-roll(j===count-1?2:3);
   return Array.from({length:Math.max(2,size)},()=>'PYBML'[roll(colors)]).join('');
  });
  const key=fingerprint(b);
  if(used.has(key))continue;
  const g=groups(b);
  if(!g.some(p=>new Set(p.map(t=>t[0])).size>1))continue;
  if(Math.max(...g.map(p=>p.length))>sum(b)*.55)continue;
  let route=beam(b,lo+3,40);
  if(!route||route.length<lo||route.length>lo+2)continue;
  let proof='witness';
  if(route.length<=5){
    const exact=solve(b,route.length,1800);
    if(exact){route=exact.route;proof='minimum';}
  }
  if(route.length<lo)continue;
  let slack=(j<count-1||level<=7)?1:0;
  let r=room(id,b,route.length+slack,route,proof);
  if(j===count-1&&r.links<2)continue;
  if(j===count-1&&level%5===0&&r.chain<3)continue;
  used.add(key);return r;
 }
 throw Error('candidate budget exceeded: '+id);
}
for(let i=6;i<=30;i++){
 const n=i<11?2:i<21?3:4;
 story.push(Array.from({length:n},(_,j)=>create(i+'.'+(j+1),i,j,n)));
}
for(let i=1;i<=14;i++)daily.push(create('D'+i,14+(i%6),i%3,3));
const ref=press(story[4][0].b,2,2).b;
if(ref.join('|')!=='PPP|Y|BM'||groups(ref).filter(p=>!step(ref,p).b.some(Boolean)).length!==1)throw Error('ref');
const all=story.flat(),total=f=>all.reduce((s,r)=>s+f(r),0);
console.log('campaign rooms',all.length,'extra guest rooms',daily.length,'distinct',used.size,'min proven',total(r=>+(r.proof==='minimum')),'taps',total(r=>r.route.length),'budget',total(r=>r.taps),'multi-cat',total(r=>+(r.chain>1)),'wave to landing',total(r=>+(r.links>=2)));
console.log('FTUE',JSON.stringify(story.slice(0,5)));
console.log('path lengths',story.map(a=>a.map(r=>r.route.length).join('+')).join(', '));
fs.writeFileSync('rooms.json',JSON.stringify({version:1,story,daily}));
