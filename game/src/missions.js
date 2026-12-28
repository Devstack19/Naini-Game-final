import {heard} from './gossip.js'
import {commit} from './wallet.js'
// Mission state machine. It knows nothing about rendering: the game feeds it a small
// snapshot of the player and listens for events. Progress lives in the save object.
export function create(data,S,emit=()=>{}){
 const byId=new Map(data.missions.map(m=>[m.id,m]))
 const current=()=>S.active?S.active.job||byId.get(S.active.id):null
 const goal=()=>current()?.objectives[S.active.step]||null
 const available=()=>S.active?[]:data.missions.filter(m=>(m.lead||'ayaan')===(S.who||'ayaan')&&!S.done.includes(m.id)&&m.requires.every(r=>S.done.includes(r)))
 function enter(step){
  const A=S.active,g=current().objectives[step]
  A.step=step;A.point=0;A.late=false;A.left=g.time?g.time.limit:null
  if(g.checkpoint||!step)A.checkpoint=step
  emit('step',g,!!(g.checkpoint||!step))
 }
 function begin(mission){
  if(S.active)return false
  S.active={id:mission.id,job:byId.has(mission.id)?null:mission,step:0,comfort:100,bonus:0}
  emit('begin',mission);enter(0);return true
 }
 function advance(){
  const A=S.active,m=current(),g=goal()
  if(g.time?.bonus&&!A.late)A.bonus+=g.time.bonus
  if(g.gives)for(const i of g.gives)S.items[i]=(S.items[i]||0)+1
  if(g.takes)for(const i of g.takes){S.items[i]=(S.items[i]||0)-1;if(S.items[i]<=0)delete S.items[i]}
  emit('reached',g)
  if(A.step+1<m.objectives.length)return enter(A.step+1)
  const r=m.reward,rated=m.objectives.some(o=>o.comfort)
  const pay=Math.round((r.money||0)*(A.job&&rated?.5+A.comfort/200:1))+A.bonus
  if(pay)S.ledger?commit(S,{paise:pay*100,why:m.title}):S.money+=pay;S.rep.town+=r.rep||0
  if(m.district)S.rep.districts[m.district]=(S.rep.districts[m.district]||0)+(r.rep||0)
  if(rated){S.rating.sum+=1+A.comfort/25;S.rating.count++}
  for(const i of r.items||[])S.items[i]=(S.items[i]||0)+1
  for(const u of r.unlocks||[])if(!S.unlocked.includes(u))S.unlocked.push(u)
  if(!A.job){S.done.push(m.id);heard(S,'mission',m.title)}
  S.active=null
  emit('done',m,pay)
 }
 function fail(why){if(S.active&&!S.active.failed){S.active.failed=why;emit('fail',current(),why)}}
 function retry(){
  const A=S.active;if(!A)return
  A.failed=null;A.comfort=100;enter(A.checkpoint)
 }
 function abandon(){
  const m=current();S.active=null
  for(const o of m.objectives)for(const i of o.gives||[])if(o.temporary!==false)delete S.items[i]
  emit('abandon',m)
 }
 // The item, character or service the player just used. Returns true when it was the goal.
 function used(type,what){
  const g=goal()
  if(!g||S.active.failed||g.type!==type)return false
  if(type==='talk'&&g.npc!==what||type==='buy'&&g.shop!==what||type==='call'&&g.who!==what||type==='mend'&&g.part&&g.part!==what)return false
  advance();return true
 }
 const spot=()=>{const g=goal();return g&&(g.points?g.points[S.active.point]:g.at)}
 // where() turns a place id or [x,z] into coordinates.
 function tick(p,dt,where){
  const A=S.active,g=goal();if(!g||A.failed)return
  if(A.left!=null&&!A.late){
   A.left-=dt
   if(A.left<=0){A.late=true;if(!g.time.optional)return fail('Out of time');emit('late',g)}
  }
  if(g.comfort&&p.hit){A.comfort=Math.max(0,A.comfort-p.hit*1.1);if(!A.comfort)return fail('The passenger got out')}
  if(g.type==='enter'){if(p.kind===g.vehicle)advance();return}
  if(g.type==='exit'){if(!p.kind)advance();return}
  if(g.type!=='goto'&&g.type!=='course')return
  if(g.vehicle&&p.kind!==(g.vehicle==='foot'?null:g.vehicle))return
  const t=where(spot())
  if(Math.hypot(p.x-t.x,p.z-t.z)>(g.r||6)||g.stop&&Math.abs(p.speed)>1)return
  if(g.type==='course'&&A.point+1<g.points.length){A.point++;emit('point',g);return}
  advance()
 }
 // Characters stay home unless the active mission has moved them. null hides a character.
 function cast(){
  const out={};for(const [id,c] of Object.entries(data.characters))out[id]=c.home||null
  const m=current();if(!m)return out
  Object.assign(out,m.cast)
  for(let i=0;i<=S.active.step;i++)Object.assign(out,m.objectives[i].cast)
  return out
 }
 return {current,goal,spot,available,begin,used,tick,fail,retry,abandon,cast}
}
// Free-roam work, built from the same objectives as the story.
export function makeJob(kind,data,from,net,random=Math.random){
 const pick=a=>a[Math.floor(random()*a.length)],far=(a,b)=>net.route({x:a[0],z:a[1]},{x:b[0],z:b[1]})?.length??Infinity
 const near=data.stops.map(s=>({s,d:far([from.x,from.z],s.at)})).sort((a,b)=>a.d-b.d).slice(0,3)
 const start=pick(near).s,ends=data.stops.map(s=>({s,d:far(start.at,s.at)})).filter(e=>e.d>400&&e.d<3500),end=pick(ends)
 const money=Math.round(Math.min(900,Math.max(300,200+end.d*.28))/10)*10
 if(kind==='taxi')return {id:'job-taxi',title:'Taxi fare',district:start.district,reward:{money,rep:2},cast:{guest:start.at},objectives:[
  {type:'enter',vehicle:'car',text:'Get in a car',checkpoint:true},
  {type:'goto',at:start.at,vehicle:'car',stop:true,r:9,text:'Pick up a passenger at '+start.name},
  {type:'goto',at:end.s.at,vehicle:'car',stop:true,r:9,comfort:true,checkpoint:true,cast:{guest:null},text:'Drive to '+end.s.name+' without a rough ride',time:{limit:Math.round(end.d/7+45),optional:true,bonus:100}}]}
 return {id:'job-parcel',title:'Parcel delivery',district:start.district,reward:{money,rep:2},objectives:[
  {type:'use',at:start.at,label:'Pick up parcel',gives:['parcel'],text:'Collect a parcel at '+start.name,checkpoint:true},
  {type:'use',at:end.s.at,label:'Hand over parcel',takes:['parcel'],text:'Deliver it to '+end.s.name,checkpoint:true,time:{limit:Math.round(end.d/6+75)}}]}
}
