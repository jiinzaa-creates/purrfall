// Purrfall • deterministic core, no DOM, no dependencies.
// Patch = same color connected in 8 directions (orthogonal + diagonal),
// per Jawanza's rule change 2026-12-31.
// One string per kitten, mattress first. Empty means asleep.
function groups(b){
 const out=[],seen=new Set();
 for(let x=0;x<b.length;x++)for(let y=0;y<b[x].length;y++){
  if(seen.has(x*32+y))continue;
  const patch=[], q=[[x,y]], c=b[x][y];
  while(q.length){
    const [i,j]=q.pop(), id=i*32+j;
    if(b[i]?.[j]!==c||seen.has(id))continue;
    seen.add(id);patch.push([i,j]);q.push([i-1,j],[i+1,j],[i,j-1],[i,j+1],[i-1,j-1],[i-1,j+1],[i+1,j-1],[i+1,j+1]);
  }
  out.push(patch);
 }
 return out;
}
function step(b,patch){
 let cut=b.map(()=>new Set());
 for(const [x,y] of patch)cut[x].add(y);
 let after=b.map((s,i)=>[...s].filter((_,y)=>!cut[i].has(y)).join(''));
 const stages=[{b:after,land:b.flatMap((s,i)=>s&&!after[i]?[i]:[])}];
 let owed=stages[0].land.length;
 while(owed && after.some(Boolean)){
  owed--;
  const before=after;
  after=before.map(s=>s.slice(1));
  const land=before.flatMap((s,i)=>s&&!after[i]?[i]:[]);
  stages.push({b:after,land});
  owed+=land.length;
 }
 return {b:after,stages};
}
function press(b,x,y){let p=groups(b).find(p=>p.some(([i,j])=>i===x&&j===y));return p?step(b,p):null}

// Search every opening to a depth limit. null means the search was truncated.
function solve(b,limit=10,budget=15000){
 const memo=new Map(); let count=0;
 function search(board,left){
   if(!board.some(Boolean))return [];
   if(!left)return false;
   const key=board.join('|');
   if((memo.get(key)||0)>=left)return false;
   if(++count>budget)throw 'cutoff';
   const options=groups(board).map(p=>{
     const next=step(board,p).b;
     return {next,tap:p[0],score:next.reduce((n,s)=>n+s.length+(s?Math.sqrt(s.length):0),0)};
   }).sort((a,b)=>a.score-b.score);
   if(left===1)return options[0].score===0?[options[0].tap]:false;
   for(const {next,tap} of options){
     const tail=search(next,left-1);
     if(tail)return [tap,...tail];
   }
   memo.set(key,left);return false;
 }
 try{
  for(let d=0;d<=limit;d++){
   const route=search(b,d);
   if(route)return {route,count};
  }
  return false;
 }catch(e){if(e!=='cutoff')throw e;return null;}
}
if(typeof module!=='undefined') module.exports={groups,step,press,solve};
