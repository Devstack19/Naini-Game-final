// Two games for the town's computers, both our own. Rules only: they draw nothing and keep nothing but what they are given.
// Every level is made from its number and is solved by a search before anybody is asked to, so all of them can be won.
const dice=n=>{let s=n*7919+17>>>0;for(let i=0;i<3;i++)s=(Math.imul(s,1664525)+1013904223)>>>0;return k=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*k)}}
// ---- Ridge Dispatch: one jeep, four seats, people who want to be somewhere by a certain hour, and weather that shuts roads.
export const RIDGE={seats:4,places:['Stand','Bazaar','Church Bend','Ridge School','Snow Point','Far Village'],at:[[50,86],[20,66],[52,56],[82,64],[34,26],[76,24]]}
const ROADS=[[0,1,1],[0,2,1],[0,3,2],[1,2,1],[1,4,2],[2,3,1],[2,4,2],[2,5,2],[3,5,2],[4,5,1]]
const shut=(L,i,t)=>L.weather.some(w=>w.road===i&&t>=w.from&&t<w.to&&w.shut),slow=(L,i,t)=>L.weather.some(w=>w.road===i&&t>=w.from&&t<w.to&&!w.shut)?1:0
export const ridgeStart=L=>({at:0,t:0,on:[],left:L.people.map((_,i)=>i),late:0,done:0,moves:0,path:[0]})
// Where the jeep can go from here, how long it takes, and why not where it cannot.
export const ridgeRoads=(L,s)=>ROADS.map(([a,b,h],i)=>({i,to:a===s.at?b:b===s.at?a:-1,hours:h+slow(L,i,s.t),shut:shut(L,i,s.t)})).filter(r=>r.to>=0)
function settle(L,s){ // people whose stop this is get out, then those waiting get in while there are seats, the most hurried first
 for(const i of s.on.slice())if(L.people[i].to===s.at){s.on.splice(s.on.indexOf(i),1);if(s.t<=L.people[i].by)s.done+=L.people[i].n;else s.late+=L.people[i].n}
 let seats=RIDGE.seats-s.on.reduce((n,i)=>n+L.people[i].n,0);for(const i of s.left.slice().sort((a,b)=>L.people[a].by-L.people[b].by))if(L.people[i].from===s.at&&L.people[i].n<=seats){seats-=L.people[i].n;s.left.splice(s.left.indexOf(i),1);s.on.push(i)}
 return s}
export function ridgeGo(L,old,to){
 if(to==='wait')return settle(L,{...old,on:old.on.slice(),left:old.left.slice(),t:old.t+1,moves:old.moves+1,path:old.path})
 const r=ridgeRoads(L,old).find(r=>r.to===to);if(!r||r.shut)return null
 return settle(L,{...old,on:old.on.slice(),left:old.left.slice(),at:to,t:old.t+r.hours,moves:old.moves+1,path:old.path.concat(to)})}
export const ridgeBegin=L=>settle(L,ridgeStart(L))
export const ridgeState=(L,s)=>s.late||[...s.on,...s.left].some(i=>L.people[i].by<s.t)?'late':!s.on.length&&!s.left.length?'won':'on'
function ridgeSolve(L){ // least hours, by trying everything in order of the clock
 const first=settle(L,ridgeStart(L)),key=s=>[s.at,s.t,s.on.slice().sort(),'|',s.left.slice().sort()].join(),queue=[first],seen=new Set([key(first)])
 while(queue.length){let k=0;for(let i=1;i<queue.length;i++)if(queue[i].t<queue[k].t)k=i;const s=queue.splice(k,1)[0],st=ridgeState(L,s);if(st==='won')return s;if(st==='late'||s.t>14)continue
  for(const to of [...ridgeRoads(L,s).filter(r=>!r.shut).map(r=>r.to),'wait']){const n=ridgeGo(L,s,to),q=n&&key(n);if(n&&!seen.has(q)){seen.add(q);queue.push(n)}}}
 return null}
const ridgeLevels=new Map()
export function ridge(level){
 if(ridgeLevels.has(level))return ridgeLevels.get(level)
 for(let k=0;;k++){const d=dice(level*101+k),n=Math.min(5,2+Math.floor(level/2)),people=[],weather=[]
  for(let i=0;i<n;i++){const from=i<2?0:d(6);let to=d(6);if(to===from)to=(to+1+d(5))%6;people.push({n:1+d(2),from,to,by:14})}
  for(let i=0;i<Math.min(4,1+Math.floor(level/2));i++){const from=d(6);weather.push({road:d(ROADS.length),from,to:from+3+d(4),shut:d(3)>0})}
  const L={level,people,weather},easy=ridgeSolve(L);if(!easy||easy.t<4)continue
  // The hours people ask for are cut down to what a good run needs, plus a little room.
  {let s=settle(L,ridgeStart(L));const arrive={};for(const to of ways(L,easy)){const was=s.on.slice();s=ridgeGo(L,s,to);for(const i of was)if(!s.on.includes(i))arrive[i]=s.t}people.forEach((p,i)=>p.by=(arrive[i]??easy.t)+(level<4?2:1))}
  const best=ridgeSolve(L);if(!best)continue;L.par=best.t;ridgeLevels.set(level,L);return L}
}
// The steps of the best run, for `won` states found by the search: moves are read back from its path, waits from the clock.
function ways(L,goal){
 let best=null;const go=(s,acts,k)=>{if(best)return;if(s.t===goal.t&&ridgeState(L,s)==='won'){best=acts;return}if(s.t>=goal.t)return;if(goal.path[k]!=null)for(const n of [ridgeGo(L,s,goal.path[k])])if(n)go(n,acts.concat(goal.path[k]),k+1);go(ridgeGo(L,s,'wait'),acts.concat('wait'),k)}
 go(settle(L,ridgeStart(L)),[],1);return best||[]}
export const ridgeAnswer=L=>ways(L,ridgeSolve(L))
// ---- Loom Lines: a strip of twelve threads. Each shuttle colours some of them and covers what was there. Match the order.
export const THREADS=12,HUES=['#b3372f','#d9a92f','#2f5f9a','#3f7f4c','#f2ede0']
const LIFTS=[['every thread',()=>true],['every other',i=>i%2===0],['the ones between',i=>i%2===1],['every third',i=>i%3===0],['pairs',i=>i%4<2],['the left half',i=>i<6],['the edges',i=>i<2||i>9],['the middle',i=>i>3&&i<8]]
export const loomWeave=(L,moves)=>{const s=Array(THREADS).fill(4);for(const m of moves){const q=L.shuttles[m];for(let i=0;i<THREADS;i++)if(LIFTS[q.lift][1](i))s[i]=q.hue}return s}
export const loomWon=(L,moves)=>loomWeave(L,moves).every((v,i)=>v===L.order[i])
function loomSolve(L){let row=[[]];const seen=new Set([loomWeave(L,[]).join()]);for(let n=0;n<=6;n++){const next=[];for(const m of row){if(loomWon(L,m))return m;for(let k=0;k<L.shuttles.length;k++){const q=m.concat(k),c=loomWeave(L,q).join();if(!seen.has(c)){seen.add(c);next.push(q)}}}row=next}return null}
const loomLevels=new Map()
export function loom(level){
 if(loomLevels.has(level))return loomLevels.get(level)
 const want=Math.min(5,2+Math.floor(level/3));let best=null
 for(let k=0;k<400;k++){const d=dice(level*211+k),shuttles=[];while(shuttles.length<Math.min(6,3+Math.floor(level/2))){const q={hue:d(4),lift:d(LIFTS.length)};if(!shuttles.some(s=>s.hue===q.hue&&s.lift===q.lift))shuttles.push(q)}
  const L={level,shuttles,order:[]};L.order=loomWeave(L,Array.from({length:want+1},()=>d(shuttles.length)));const m=loomSolve(L);if(!m)continue;L.par=m.length;L.passes=m.length+(level<3?2:1);L.answer=m;if(!best||Math.abs(L.par-want)<Math.abs(best.par-want))best=L;if(best.par===want)break}
 loomLevels.set(level,best);return best
}
export const liftName=q=>LIFTS[q.lift][0],lifts=(q,i)=>LIFTS[q.lift][1](i)
