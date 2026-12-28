// The rules of a shared outing, kept by the server alone. Clients only ask; what they get back is what happened.
// No clock and no chance of its own: the caller passes the time, so every case can be played again in a test.
const {min,max,hypot,floor}=Math,num=v=>Number.isFinite(v)?v:0,clip=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n)
export const FACES=['ayaan','kabir','meera','arjun','guest'],LIMIT=4,AWAY=60,START=500
export const STOCK={shawl:{name:'Striped stole',price:450,n:1},torch:{name:'Torch',price:120,n:3},tea:{name:'Flask of tea',price:40,n:8}}
export const FARES=[{id:'f1',name:'Tallital to the Flats',from:[-71,-43],to:[-941,-1090],pay:360},{id:'f2',name:'Bus stand to Snow View road',from:[-62,-22],to:[-869,-1417],pay:420},{id:'f3',name:'The Flats to Tallital',from:[-941,-1090],to:[-71,-43],pay:360}]
export const WEATHER=['clear','clear','cloudy','rain','cloudy','mist']
const SPEED=34 // metres a second. Nothing in the town is quicker, so a longer step is a slip or a cheat.
export function createRoom(code,{now=0,token=()=>Math.random().toString(36).slice(2,12)}={}){
 const people=new Map(),R={code,people,host:null,started:false,born:now,cars:{c1:{model:'taxi',x:-86.1,z:-40.8,a:-1.571,seats:[null,null,null,null]},c2:{model:'suv',x:-53.3,z:-32.2,a:.494,seats:[null,null,null,null]}},stock:Object.fromEntries(Object.entries(STOCK).map(([k,v])=>[k,v.n])),job:null,race:null,bests:{},done:[],reports:[],bank:{},log:[]}
 let next=1
 const live=()=>[...people.values()].filter(p=>p.on),say=(text)=>{R.log.push({t:text});if(R.log.length>40)R.log.shift()}
 const seatOf=id=>{for(const [c,v] of Object.entries(R.cars)){const i=v.seats.indexOf(id);if(i>=0)return [c,i]}return null},free=id=>{const s=seatOf(id);if(s)R.cars[s[0]].seats[s[1]]=null}
 const view=p=>({id:p.id,name:p.name,face:p.face,ready:p.ready,on:p.on,x:p.x,z:p.z,a:p.a,v:p.v,seat:seatOf(p.id),host:R.host===p.id})
 function join({name,face,key},t){
  if(key){const old=[...people.values()].find(p=>p.key===key);if(old){old.on=true;old.seen=old.moved=t;say(old.name+' is back');return {ok:true,id:old.id,key:old.key,again:true}}}
  if(live().length>=LIMIT||people.size>=LIMIT*2)return {ok:false,why:'full'};const taken=[...people.values()].map(p=>p.face),f=FACES.includes(face)&&(face==='guest'||!taken.includes(face))?face:FACES.find(k=>k==='guest'||!taken.includes(k))
  const p={id:'p'+next++,key:token(),name:clip(name,16)||'Guest',face:f,ready:false,on:true,x:-71,z:-43,a:0,v:0,seen:t,moved:t,ids:new Set(),chat:[],paise:START*100,items:{},hush:new Set(),rank:true};people.set(p.id,p);R.host??=p.id;say(p.name+' joined');return {ok:true,id:p.id,key:p.key}
 }
 function gone(id,t,forGood=false){const p=people.get(id);if(!p)return;p.on=false;p.seen=t;p.ready=false
  const s=seatOf(id);if(s&&(forGood||s[1]===0))R.cars[s[0]].seats[s[1]]=null
  if(R.job?.crew.includes(id)&&!R.job.crew.some(k=>people.get(k)?.on))R.job.held=t
  if(forGood){free(id);people.delete(id);if(R.job){R.job.crew=R.job.crew.filter(k=>k!==id);if(!R.job.crew.length)R.job=null}}if(R.host===id)R.host=live()[0]?.id||[...people.keys()][0]||null;say(p.name+(forGood?' left':' lost the line'))}
 // Every request carries its own number. The same number twice is the same request, answered but not done again.
 function ask(id,m,t){
  const p=people.get(id);if(!p||!p.on)return {ok:false,why:'not here'};p.seen=t
  if(m.k==='move')return move(p,m,t)
  if(m.n!=null){if(p.ids.has(m.n))return {ok:false,why:'repeat'};p.ids.add(m.n);if(p.ids.size>400)p.ids=new Set([...p.ids].slice(-200))}
  const act=ACTS[m.k];return act&&Object.prototype.hasOwnProperty.call(ACTS,m.k)?act(p,m,t):{ok:false,why:'unknown'}
 }
 function move(p,m,t){
  const dt=max(.02,min(3,t-p.moved)),x=num(m.x),z=num(m.z),d=hypot(x-p.x,z-p.z);const s=seatOf(p.id);if(s&&s[1]>0)return {ok:true} // passengers are carried
  if(d>SPEED*dt+3){p.moved=t;return {ok:false,why:'too fast',x:p.x,z:p.z}}p.x=x;p.z=z;p.a=num(m.a);p.v=max(-SPEED,min(SPEED,num(m.v)));p.moved=t
  if(s){const c=R.cars[s[0]];c.x=x;c.z=z;c.a=p.a;for(const k of c.seats)if(k&&k!==p.id){const q=people.get(k);if(q){q.x=x;q.z=z;q.a=p.a}}}
  const J=R.job;if(J&&s&&s[1]===0&&J.crew.includes(p.id)&&hypot(x-J.goal[0],z-J.goal[1])<16&&abs_(p.v)<1.5){if(J.phase==='fetch'){J.phase='carry';J.goal=J.to;say('Passenger aboard: '+J.name)}else finish(J,t)}
  const Q=R.race;if(Q&&Q.on&&Q.in.includes(p.id)&&!Q.times[p.id]&&t>=Q.start&&hypot(x-Q.to[0],z-Q.to[1])<14){const s_=+(t-Q.start).toFixed(2);Q.times[p.id]=s_;say(p.name+' is there in '+s_+' s');if(p.rank&&(!R.bests[p.name]||s_<R.bests[p.name]))R.bests[p.name]=s_;if(Q.in.every(k=>Q.times[k]||!people.get(k)?.on))Q.on=false}
  return {ok:true}
 }
 const abs_=v=>v<0?-v:v
 function finish(J,t){R.job=null;R.done.push(J.n);const crew=J.crew.filter(k=>people.has(k)),each=floor(J.pay*100/crew.length);for(const k of crew)people.get(k).paise+=each;say(J.name+' done, ₹'+floor(each/100)+' each')}
 const ACTS={
  ready(p,m){p.ready=!!m.on;if(live().every(q=>q.ready)&&live().length>1&&!R.started){R.started=true;say('Everybody is ready')}return {ok:true}},
  face(p,m){if(R.started)return {ok:false,why:'started'};if(!FACES.includes(m.face)||m.face!=='guest'&&[...people.values()].some(q=>q!==p&&q.face===m.face))return {ok:false,why:'taken'};p.face=m.face;return {ok:true}},
  seat(p,m){const c=R.cars[m.car],i=m.i|0;if(!c||i<0||i>=c.seats.length)return {ok:false,why:'no seat'};if(hypot(c.x-p.x,c.z-p.z)>7)return {ok:false,why:'too far'};if(c.seats[i]&&c.seats[i]!==p.id)return {ok:false,why:'taken'};free(p.id);c.seats[i]=p.id;return {ok:true}},
  out(p){const s=seatOf(p.id);if(!s)return {ok:false,why:'not seated'};free(p.id);p.v=0;return {ok:true}},
  buy(p,m){const I=Object.prototype.hasOwnProperty.call(STOCK,m.item)?STOCK[m.item]:null;if(!I)return {ok:false,why:'unknown'};if(R.stock[m.item]<1)return {ok:false,why:'sold out'};if(p.paise<I.price*100)return {ok:false,why:'funds'};R.stock[m.item]--;p.paise-=I.price*100;p.items[m.item]=(p.items[m.item]||0)+1;return {ok:true}},
  give(p,m){const q=people.get(m.to);if(!q||q===p||!(p.items[m.item]>0))return {ok:false,why:'nothing to give'};if(hypot(q.x-p.x,q.z-p.z)>6)return {ok:false,why:'too far'};if(!--p.items[m.item])delete p.items[m.item];q.items[m.item]=(q.items[m.item]||0)+1;return {ok:true}},
  fare(p,m){if(R.job)return {ok:false,why:'busy'};const F=FARES.find(f=>f.id===m.id);if(!F)return {ok:false,why:'unknown'};const s=seatOf(p.id);if(!s||s[1])return {ok:false,why:'drive first'};R.job={n:'j'+(R.done.length+1)+F.id,name:F.name,pay:F.pay,from:F.from,to:F.to,goal:F.from,phase:'fetch',crew:R.cars[s[0]].seats.filter(Boolean)};say(p.name+' took a fare: '+F.name);return {ok:true}},
  drop(p){if(!R.job?.crew.includes(p.id))return {ok:false,why:'no job'};R.job=null;say('The fare was set aside');return {ok:true}},
  race(p,m,t){if(R.race?.on)return {ok:false,why:'busy'};R.race={on:true,start:t+5,to:FARES[m.to|0]?.to||FARES[0].to,in:live().map(q=>q.id),times:{}};say('A race in five seconds');return {ok:true}},
  rank(p,m){p.rank=!!m.on;if(!p.rank)delete R.bests[p.name];return {ok:true}},
  ping(p,m){R.log.push({ping:[num(m.x),num(m.z)],by:p.id,name:p.name});return {ok:true}},
  chat(p,m,t){p.chat=p.chat.filter(k=>t-k<10);const text=clip(m.text,160);if(!text)return {ok:false,why:'empty'};if(p.chat.length>=6)return {ok:false,why:'slow down'};p.chat.push(t);R.log.push({chat:text,by:p.id,name:p.name});if(R.log.length>40)R.log.shift();return {ok:true}},
  hush(p,m){if(!people.has(m.who)||m.who===p.id)return {ok:false,why:'nobody'};m.on===false?p.hush.delete(m.who):p.hush.add(m.who);return {ok:true}},
  report(p,m){const q=people.get(m.who);if(!q||q===p)return {ok:false,why:'nobody'};R.reports.push({by:p.id,who:q.id,why:clip(m.why,120),said:R.log.filter(l=>l.by===q.id&&l.chat).slice(-5).map(l=>l.chat)});p.hush.add(q.id);return {ok:true}},
  remove(p,m,t){if(R.host!==p.id||!people.has(m.who)||m.who===p.id)return {ok:false,why:'not yours to do'};const q=people.get(m.who);gone(m.who,t,true);return {ok:true,removed:q.id}},
  leave(p,m,t){gone(p.id,t,true);return {ok:true,left:true}}
 }
 // One sky and one clock for everybody: an hour is a minute, from ten in the morning.
 const sky=t=>{const h=10+(t-R.born)/60;return {day:1+floor(h/24),hour:+(h%24).toFixed(3),weather:WEATHER[floor((t-R.born)/300)%WEATHER.length]}}
 function tick(t){for(const p of [...people.values()]){if(p.on&&t-p.seen>12)gone(p.id,t);if(!p.on&&t-p.seen>AWAY)gone(p.id,t,true)}if(R.job?.held&&R.job.crew.some(k=>people.get(k)?.on))delete R.job.held;if(R.race?.on&&t-R.race.start>400)R.race.on=false}
 // What one person may see: near people in full, far ones only by name, and never the words of someone they have muted.
 function seen(id,t,from=0){const p=people.get(id);if(!p)return null
  return {t:+t.toFixed(3),sky:sky(t),you:{id,paise:p.paise,items:{...p.items},hush:[...p.hush]},started:R.started,host:R.host,people:[...people.values()].map(q=>{const v=view(q),far=q!==p&&hypot(q.x-p.x,q.z-p.z)>450;if(far){v.far=true;v.x=Math.round(q.x/50)*50;v.z=Math.round(q.z/50)*50}return v}),cars:R.cars,stock:R.stock,job:R.job,race:R.race,bests:R.bests,log:R.log.map((l,i)=>l).filter(l=>!l.by||!p.hush.has(l.by)).slice(-12)}}
 return Object.assign(R,{join,ask,gone,tick,seen,sky,seatOf,live})
}
// What changed since the last picture, so a quiet moment costs a few bytes.
export function delta(a,b){const o={};for(const k in b)if(JSON.stringify(a?.[k])!==JSON.stringify(b[k]))o[k]=b[k];return o}
// Where somebody was a moment ago, drawn between two known places. Beyond them it carries on for a quarter of a second, then waits.
export function between(L,t){
 if(!L.length)return null;if(t<=L[0].t)return L[0];const n=L.length;for(let i=1;i<n;i++)if(t<=L[i].t){const a=L[i-1],b=L[i],k=(t-a.t)/(b.t-a.t||1);if(hypot(b.x-a.x,b.z-a.z)>40)return b;let d=b.a-a.a;d-=Math.round(d/(2*Math.PI))*2*Math.PI;return {t,x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,a:a.a+d*k,v:b.v}}
 const e=L[n-1],k=min(.25,t-e.t);return {...e,x:e.x+Math.sin(e.a)*e.v*k,z:e.z-Math.cos(e.a)*e.v*k}
}
