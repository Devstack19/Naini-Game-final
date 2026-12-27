// The playable layer over the town: story, people, money, clock, saves and their UI.
import data from './missions.json'
import {create,makeJob} from './missions.js'
import {network,progress} from './routes.js'
import {fresh,load,store,KEY} from './save.js'
import {openAt} from './shops.js'
import {WEATHER,follow,daylight} from './sky.js'
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const clockText=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h%1*6)*10).padStart(2,'0')
export {data}
export function createGame(w){
 const {T,scene,$,storage}=w,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const net=network(w.roads,w.blocked),sky=daylight(w),S=fresh()
 let on=false,talk=null,hits=0,saveIn=20,weatherIn=240,guide=null,guideIn=0,uiIn=0,retryAsked=false,hint=0
 // ---- places and people
 const spots=new Map()
 function where(at){
  const key=String(at)
  if(!spots.has(key)){const [x,z]=typeof at==='string'?data.places[at].at:at;spots.set(key,w.safe(x,z,false))}
  return spots.get(key)
 }
 const people=Object.entries(data.characters).map(([id,c])=>{const g=w.human(false,+c.coat,id);g.visible=false;return {id,...c,g,x:0,z:0,turn:0,t:Math.random()*6,at:undefined}})
 // Shopkeepers of the enterable shops and open stalls.
 const shops=[...w.rooms,...w.stalls].map(r=>{const g=w.human(false,+r.store.coat);g.visible=false;return {...r.store,room:r,g,x:r.keeper[0],z:r.keeper[1],turn:Math.PI-r.face,t:Math.random()*6}})
 for(const p of shops)w.park(p.g,p.x,p.z,p.turn)
 const beacon=new T.Mesh(new T.CylinderGeometry(1,1,1,20,1,true),w.stage?new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gNight:w.stage.U.gNight,gTime:w.stage.U.gTime},
  vertexShader:'varying float h;varying vec3 n,v;void main(){h=position.y+.5;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float h;varying vec3 n,v;uniform float gNight,gTime;void main(){float rim=1.-abs(dot(normalize(n.xz),normalize(v.xz))),a=pow(1.-h,6.)*(.22+.78*rim*rim)*(.85+.15*sin(gTime*2.4))+.8*smoothstep(.012,.0,h);gl_FragColor=vec4(vec3(1.,.60,.18)*mix(.70,.022,smoothstep(0.,.4,gNight))*a,1.);}'}):new T.MeshBasicMaterial({color:0xffca70,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,fog:false}))
 beacon.visible=false;scene.add(beacon)
 // Something to see and pick up at every collection point.
 const props={bag:w.prop([[0x5a3a26,0,.27,0,.62,.42,.26],[0x2b1c14,0,.27,.135,.64,.05,.02],[0xb08d57,0,.52,0,.22,.07,.05]]),milk:w.prop([[0x3c6e9e,0,.2,0,.72,.4,.5],...[-.2,0,.2].flatMap(x=>[-.12,.12].map(z=>[0xf1efe6,x,.46,z,.13,.3,.13]))]),bread:w.prop([[0x8d6a3f,0,.08,0,.9,.12,.6],...[-.28,0,.28].flatMap(x=>[-.14,.14].map(z=>[0xc98d45,x,.2,z,.22,.14,.2]))]),parcel:w.prop([[0xb48a5a,0,.2,0,.55,.4,.45],[0xe2d6b4,0,.402,0,.56,.01,.08]])}
 const story=create(data,S,(type,a,b)=>on&&events[type]?.(a,b))
 function placePeople(){
  const cast=story.cast()
  for(const p of people){
   const at=cast[p.id];p.g.visible=false
   if(!at){p.here=false;continue}
   const s=where(at);p.here=true
   if(p.x!==s.x||p.z!==s.z){p.x=s.x;p.z=s.z;const r=net.snap(s.x,s.z,'foot');p.turn=Math.atan2(r.x-s.x,s.z-r.z);w.park(p.g,p.x,p.z,p.turn)}
  }
 }
 // ---- dialogue: a list of [speaker, line], then an optional set of choices
 function say(lines,then,choices){
  talk={lines,i:0,then,choices};w.clearInput();showLine()
 }
 function showLine(){
  const [who,text]=talk.lines[talk.i],last=talk.i===talk.lines.length-1,ch=last&&talk.choices
  $('speaker').textContent=who==='you'?'You':data.characters[who]?.name||who
  $('speech').textContent=text
  $('choices').innerHTML=ch?ch.map((c,i)=>'<button data-i="'+i+'"><b>'+(i+1)+'</b> '+esc(c.label)+'</button>').join(''):'<button data-i="-1"><b>E</b> '+(last?'Done':'Next')+'</button>'
  $('talk').hidden=false
 }
 function next(i=-1){
  if(!talk)return
  const t=talk
  if(t.i<t.lines.length-1){t.i++;showLine();return}
  if(t.choices&&!t.choices[i])return
  talk=null;$('talk').hidden=true
  if(t.choices)t.choices[i].run?.();else t.then?.()
 }
 // ---- story events
 function checkpoint(){
  const a=w.avatar
  S.active.cp={x:a.x,z:a.z,kind:w.kind(),slot:w.slot()}
 }
 const events={
  begin(m){
   w.toast(m.title,3.2);w.tone(392,.35,587)
   if(m.scene){S.hour=m.scene.hour;S.weather=m.scene.weather;sky.set(S.weather);weatherIn=1e9}
  },
  step(g,mark){
   if(mark)checkpoint()
   if(g.supply!=null&&!(g.vehicle===w.kind()))w.supply(g.supply)
   placePeople();guide=null;guideIn=0;save()
  },
  point(){w.tone(620,.12,820);guide=null;guideIn=0},
  reached(g){w.tone(520,.16,780);if(g.after)say(g.after)},
  late(){w.toast('Time bonus missed')},
  done(m,pay){
   weatherIn=200
   const rest=()=>{
    if(m.epilogue){S.hour=m.epilogue.hour;S.weather=m.epilogue.weather;sky.set(S.weather);w.heal(100)}
    w.toast(m.title+' complete  ·  '+inr(pay),4.5);w.tone(523,.5,1046);placePeople();guide=null;save()
   }
   if(talk)talk.then=rest;else rest()
  },
  fail(m,why){retryAsked=true;say([[m.title,why+'.']],null,[{label:'Try again from the checkpoint',run:retry},{label:'Give up for now',run:quit}])},
  abandon(){placePeople();guide=null;w.toast('Mission set aside');save()}
 }
 function retry(){
  retryAsked=false
  const cp=S.active?.cp;if(!cp)return
  w.travel(cp.x,cp.z);w.heal(100)
  if(cp.kind)w.remount(cp.slot,cp.kind,cp)
  story.retry()
 }
 // Taken in by the police: a fine, three hours gone and the job lost.
 function arrest(n,fine){S.money-=fine;S.record.arrests++;S.record.fines+=fine;S.hour=(S.hour+3)%24;S.weather=follow(S.weather);sky.set(S.weather);if(S.active&&!S.active.failed)story.fail('You were arrested');save()}
 function quit(){retryAsked=false;if(S.active){story.abandon();weatherIn=60}}
 function start(m){
  if(m.start){const s=where(m.start);w.travel(s.x,s.z)}
  story.begin(m)
  const t=target();if(m.start&&t)w.look(Math.atan2(t.x-w.avatar.x,w.avatar.z-t.z))
 }
 function job(kind){start(makeJob(kind,data,w.avatar,net));w.screenMode('hud')}
 // ---- services offered by the people of Tallital
 function pay(cost,why){
  if(S.money<cost){w.toast('You need '+inr(cost));return false}
  S.money-=cost;w.toast(why+'  ·  −'+inr(cost));w.tone(700,.1,500);return true
 }
 const bye={label:'Leave'}
 const services={
  tea(){
   say([['meera','What will you have?']],null,[...data.shops.tea.map(i=>({label:i.name+'  '+inr(i.price),run(){if(pay(i.price,i.name)){w.heal(i.heal);story.used('buy','tea');save()}}})),bye])
  },
  repair(){
   const v=w.wreck(),cost=v?Math.max(50,Math.round((100-v.userData.integrity)*12/10)*10):0
   if(!v)return say([['kabir','Nothing bent, nothing leaking. Come back when you have been less careful.']])
   say([['kabir','I can straighten that. Parts and labour.']],null,[{label:'Repair  '+inr(cost),run(){if(pay(cost,'Repaired')){w.fix(v);save()}}},bye])
  },
  rest(){
   if(!S.unlocked.includes('rest'))return say([['leela','The kettle is on. Find Dev first, he worries.']])
   say([['leela','Your room is ready whenever you are.']],null,[{label:'Rest until morning',run(){sleep(8)}},{label:'Rest until evening',run(){sleep(18.2)}},bye])
  },
  work(){
   const c=[]
   if(S.unlocked.includes('taxi'))c.push({label:'Taxi fare',run:()=>job('taxi')})
   if(S.unlocked.includes('parcel'))c.push({label:'Parcel delivery',run:()=>job('parcel')})
   if(!c.length)return say([['dev','Nothing for you just now. Ask around, people here always need a hand.']])
   say([['dev','Phone has not stopped. What do you want?']],null,[...c,bye])
  }
 }
 function trade(p,line){
  const end=()=>say([[p.keeper,p.bye]])
  if(S.active&&p.items.every(i=>i.rest!=null))return say([[p.keeper,'Finish what you started, then I will find you a room.']])
  const price=i=>p.deal?Math.round(i.price*.8/5)*5||i.price:i.price
  say([[p.keeper,line||p.hello]],null,[...p.items.map(i=>({label:i.name+'  '+inr(price(i)),run(){
   if(i.pass==='golf'&&S.active)return say([[p.keeper,'Finish what you started first. The holes are not going anywhere.']])
   if(!pay(price(i),i.name))return
   if(i.heal)w.heal(i.heal)
   if(i.keep)S.items[i.id]=(S.items[i.id]||0)+1
   if(i.lamp)w.light()
   if(i.pass)w.admit(i.pass)
   if(i.rest!=null)sleep(i.rest);else save()
  }})),...(p.haggle&&!p.asked?[{label:'Bargain',run(){p.asked=true;p.deal=Math.random()<.7;trade(p,p.deal?'For you, a little less. Do not tell the others.':'At that price I would be paying you.')}}]:[]),{label:'Leave',run:end}])
 }
 // Shutters follow the clock, but never close on a customer.
 function hours(){
  const a=w.avatar,here=w.roomAt(a.x,a.z,.6)
  for(const p of shops){const open=openAt(p,S.hour)||here===p.room&&p.room.open;if(open!==p.room.open)p.room.gate(open);p.room.shutter.visible=!open&&dist(a,p)<190}
 }
 function sleep(hour){S.hour=hour;S.weather=follow(S.weather);sky.set(S.weather);w.heal(100);w.toast('Rested until '+clockText(hour));save()}
 function speak(p){
  const g=story.goal(),offer=story.available().find(m=>m.giver===p.id)
  if(g?.type==='talk'&&g.npc===p.id)return say(g.lines,()=>story.used('talk',p.id))
  if(offer)return say(offer.intro,null,[{label:'Let’s go',run:()=>start(offer)},{label:'Not now'}])
  if(p.service&&(!S.active||p.service!=='work'&&p.service!=='rest'))return services[p.service]()
  say([[p.id,S.active?'Finish what you started, then we will talk.':'Lovely day for the lake.']])
 }
 // ---- interaction with whatever is within reach
 const opening=()=>story.available().find(m=>!m.giver)
 function reach(){
  if(!on||talk||w.ride||w.wet)return null
  const a=w.avatar,g=story.goal()
  if(g?.type==='use'&&dist(a,where(g.at))<2.8)return {label:g.label,run:()=>story.used('use')}
  const first=opening();if(first&&dist(a,where('arrival'))<2.6)return {label:'Start the story: '+first.title,run:()=>start(first)}
  let best=null,d=2.9
  for(const p of people)if(p.here&&dist(a,p)<d){d=dist(a,p);best=p}
  if(best)return {label:'Talk to '+best.name,run:()=>speak(best)}
  for(const p of shops){
   if(p.room.open){if(dist(a,p)<2.7&&(p.room.stall||w.roomAt(a.x,a.z)===p.room))return {label:p.kind==='offerings'?'Speak to the priest':p.ask?p.ask:p.kind==='tickets'?'Buy a zoo ticket':p.kind==='hotel'?'Ask at reception':'Shop at '+p.name,run:()=>trade(p)}}
   else if(Math.hypot(a.x-p.room.door[0],a.z-p.room.door[1])<1.8)return {label:p.name+' is closed',run:()=>w.toast('Opens at '+clockText(p.opens))}
  }
  for(const u of w.uses)if(dist(a,u)<u.r){const label=typeof u.label==='function'?u.label(S.hour):u.label;if(label)return {label,run:()=>u.run({toast:w.toast,tone:w.tone,busy:!!S.active,hour:S.hour,weather:S.weather,pay,board:w.board,scope:w.scope,pass(h){S.hour=(S.hour+h)%24;w.heal(8);save()}})}}
  return null
 }
 function act(){
  if(talk){next();return true}
  const r=reach();if(!r)return false
  r.run();return true
 }
 // ---- objective target and road guidance
 function target(){
  const g=story.goal(),R=!S.active&&w.round();if(R){const to=R.atBall?R.pin:R.ball;return {...to,direct:true,quiet:R.atBall&&dist(w.avatar,R.pin)<12}}
  if(!g||S.active.failed)return null
  const kind=w.kind(),need=g.type==='enter'?g.vehicle:g.vehicle&&kind!==g.vehicle?g.vehicle:null
  if(need){const v=w.closest(need);return v&&{x:v.position.x,z:v.position.z,note:g.type==='enter'?null:'Get back in a '+(need==='car'?'car':'two-wheeler')}}
  if(g.type==='talk'){const p=people.find(p=>p.id===g.npc);return {x:p.x,z:p.z}}
  const at=story.spot();return at?where(at):null
 }
 function lead(ahead=16){
  const a=w.avatar,to=w.waypoint||target()
  if(!to){guide=null;return null}
  if(!guide||guideIn<=0||dist(guide.to,to)>2){
   const mode=w.kind()?'car':'foot',old=guide,direct=dist(a,to)
   guide={to:{x:to.x,z:to.z},mode,path:null};guideIn=6
   if(direct>28&&!to.direct){
    const r=net.route(a,to,mode)
    // Ignore the road when it is a silly detour for somebody on foot.
    if(r&&(mode==='car'||r.length<direct*2.6+60))guide.path=r.points
   }
  }else guide.to={x:to.x,z:to.z} // a small move of the target needs no new route
  if(!guide.path)return {...guide,left:dist(a,to),next:guide.to}
  const p=progress(guide.path,a,ahead);if(p.gap>22)guideIn=Math.min(guideIn,.4)
  const tail=guide.path[guide.path.length-1]
  return {...guide,left:p.gap+p.left+Math.hypot(tail[0]-to.x,tail[1]-to.z),next:dist(a,to)<24?guide.to:p.next}
 }
 function markers(){
  if(!on)return []
  const first=opening(),out=story.available().filter(m=>m.giver).map(m=>{const p=people.find(p=>p.id===m.giver);return {x:p.x,z:p.z,color:'#ffd05e',text:'!',label:m.title}})
  if(first){const s=where('arrival');out.push({x:s.x,z:s.z,color:'#ffd05e',text:'!',label:first.title})}
  const t=target();if(t)out.push({x:t.x,z:t.z,color:'#ffbc5b',text:'',label:''})
  return out
 }
 // ---- saving
 function save(){
  if(!on)return
  const a=w.avatar
  S.player={x:a.x,z:a.z,yaw:w.yaw,kind:w.kind(),slot:w.slot()};S.health=w.health;S.folk=w.folk()
  S.vehicles=w.garage();store(storage,S)
 }
 const existing=load(storage)
 function menu(){
  $('continue2').hidden=!existing;for(const b of ['continue2','freeRoam','newGame'])$(b).className=(existing?'continue2':'freeRoam')===b?'main':''
  if(existing){const m=data.missions.find(m=>m.id===existing.active?.id);$('savedAt').textContent=[m?m.title:existing.free?'Free roam':'Between missions',clockText(existing.hour),inr(existing.money)].join('  ·  ')}
  w.screenMode('start')
 }
 function newGame(){
  if(storage[KEY])storage[KEY+'.previous']=storage[KEY]
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh())
  on=true;w.restore();sky.set('clear');placePeople();start(data.missions[0]);w.screenMode('hud')
 }
 // Straight into the town. The story can be started later from the bus stand or the journal.
 function freeRoam(){
  if(storage[KEY])storage[KEY+'.previous']=storage[KEY]
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh(),{free:true,money:500,hour:10,unlocked:['rest','taxi','parcel']})
  on=true;w.restore();sky.set('clear');placePeople();w.screenMode('hud');w.toast('Free roam. The story waits at the bus stand',4);save()
 }
 function resume(){
  Object.assign(S,existing);on=true;sky.set(S.weather)
  w.setGarage(S.vehicles);w.travel(S.player.x,S.player.z);w.look(S.player.yaw);w.setHealth(S.health||100)
  if(S.player.kind)w.remount(S.player.slot,S.player.kind,S.player)
  if(S.active&&!story.current())S.active=null
  placePeople();w.setFolk(S.folk);w.screenMode('hud')
  if(S.active?.failed)events.fail(story.current(),S.active.failed)
 }
 // ---- journal
 function journal(){
  const m=story.current(),stars=S.rating.count?(S.rating.sum/S.rating.count).toFixed(1)+' ★':'No fares yet'
  const row=(a,b)=>'<li><span>'+esc(a)+'</span><b>'+esc(b)+'</b></li>'
  $('journalBody').innerHTML='<div><h2>'+(m?esc(m.title):'No active mission')+'</h2><p>'+esc(m?m.description||story.goal().text:story.available().length?'Look for the gold ! on the map.':'You have finished every story mission so far. Dev has taxi and parcel work.')+'</p>'
   +(m?'<nav><button data-do="retry">Restart from checkpoint</button><button data-do="quit">Set aside</button></nav>':'<nav>'+story.available().filter(x=>!x.giver).map(x=>'<button data-do="'+x.id+'">Start '+esc(x.title)+'</button>').join('')+(S.unlocked.includes('taxi')?'<button data-do="taxi">Take a taxi fare</button>':'')+(S.unlocked.includes('parcel')?'<button data-do="parcel">Take a parcel</button>':'')+'</nav>')
   +'<h2>Story</h2><ul>'+data.missions.map(x=>row(x.title,S.done.includes(x.id)?'Complete':m===x?'In progress':x.requires.every(r=>S.done.includes(r))?'Available':'Locked')).join('')+'</ul></div>'
   +'<div><h2>You</h2><ul>'+row('Money',inr(S.money))+row('Town reputation',S.rep.town)+Object.entries(S.rep.districts).map(([d,n])=>row(d,n)).join('')+row('Driver rating',stars)+row('Places found',S.found.length)+'</ul><h2>Carrying</h2><ul>'+(Object.entries(S.items).map(([i,n])=>row(data.items[i],n)).join('')||row('Nothing',''))+'</ul></div>'
 }
 $('journalBody').onclick=e=>{
  const k=e.target.closest('button')?.dataset.do;if(!k)return
  if(k==='retry'){w.screenMode('hud');retry()}else if(k==='quit'){w.screenMode('hud');quit()}else{const m=data.missions.find(m=>m.id===k);if(m){w.screenMode('hud');start(m)}else job(k)}
 }
 $('choices').onclick=e=>{const b=e.target.closest('button');if(b)next(+b.dataset.i)}
 $('act').onclick=act
 $('newGame').onclick=newGame;$('freeRoam').onclick=freeRoam;$('continue2').onclick=resume
 // ---- per-step and per-frame work
 function tick(dt){
  if(!on){sky.update(9.6,'clear',dt,w.player.position,null,0);return}
  const a=w.avatar;S.played+=dt
  if(!talk){
   S.hour=(S.hour+dt/60)%24
   weatherIn-=dt;if(weatherIn<=0){weatherIn=150+Math.random()*200;S.weather=follow(S.weather)}
   story.tick({x:a.x,z:a.z,kind:w.kind(),speed:w.speed,hit:hits},dt,where);hits=0
   if(w.ride&&!w.ride.userData.integrity&&story.goal()?.vehicle===w.kind())story.fail('The vehicle is wrecked')
  }
  guideIn-=dt;saveIn-=dt;if(saveIn<=0){saveIn=20;save()}
  for(const p of people){
   const d=dist(a,p);p.g.visible=!!p.here&&d<130
   if(!p.g.visible)continue
   p.t+=dt*1.5;p.g.pose(p.t,.018,false,false,false)
   const want=d<6?Math.atan2(a.x-p.x,p.z-a.z):p.turn,now=-p.g.rotation.y
   p.g.rotation.y=-(now+Math.atan2(Math.sin(want-now),Math.cos(want-now))*Math.min(1,dt*5))
  }
  hours()
  for(const p of shops){
   const d=dist(a,p);p.g.visible=p.room.open&&d<26;if(d>60)p.asked=p.deal=false;if(!p.g.visible)continue
   p.t+=dt*1.5;p.g.pose(p.t,.018,false,false,false)
   const want=d<6?Math.atan2(a.x-p.x,p.z-a.z):p.turn,now=-p.g.rotation.y
   p.g.rotation.y=-(now+Math.atan2(Math.sin(want-now),Math.cos(want-now))*Math.min(1,dt*5))
  }
  sky.update(S.hour,S.weather,dt,w.player.position,w.ride,w.heading,w.roomAt(a.x,a.z)?.lamp)
 }
 function down(){ // the player collapsed and was brought back to Tallital
  if(on&&S.active&&!S.active.failed)story.fail('You were hurt')
 }
 function hud(){
  const g=story.goal(),t=on&&target(),r=reach(),A=S.active,R=on&&!A&&w.round()
  $('money').textContent=inr(S.money);$('time').textContent=clockText(S.hour)+'  ·  '+WEATHER[S.weather].label
  $('goal').hidden=!R&&(!on||!g||!!A?.failed)
  if(R){$('goalTitle').textContent=R.title;$('goalText').textContent=R.text;$('goalMore').textContent=R.more}
  if(g&&!A?.failed){
   const extra=[]
   if(A.left!=null&&!A.late)extra.push((g.time.optional?'Bonus ':'')+Math.floor(A.left/60)+':'+String(Math.floor(A.left%60)).padStart(2,'0'))
   if(g.comfort)extra.push('Passenger comfort '+Math.round(A.comfort)+'%')
   if(g.points)extra.push((A.point+1)+' of '+g.points.length)
   $('goalTitle').textContent=story.current().title;$('goalText').textContent=t?.note||g.text;$('goalMore').textContent=extra.join('   ·   ')
  }
  $('act').hidden=!r;if(r)$('act').innerHTML='<b>E</b> '+esc(r.label)
  for(const [id,p] of Object.entries(props)){p.visible=!!g&&g.type==='use'&&!!g.gives?.includes(id);if(p.visible){const s=where(g.at);p.position.set(s.x,w.floorY(s.x,s.z),s.z)}}
  beacon.visible=!!t&&!t.quiet&&!w.waypoint
  if(t){const big=w.kind()?3.4:1.1;beacon.scale.set(big,14,big);beacon.position.set(t.x,w.floorY(t.x,t.z)+7,t.z)}
  if(on)for(const [name,x,z] of w.places)if(!S.found.includes(name)&&Math.hypot(a0().x-x,a0().z-z)<38){S.found.push(name);if(!talk&&!S.active)w.toast('Found '+name)}
 }
 const a0=()=>w.avatar
 return {
  S,story,net,sky,where,people,shops,reach,data,pay,tick,hud,act,next,lead,markers,journal,menu,newGame,freeRoam,resume,save,down,arrest,job,say,retry,
  hit(n){hits+=n},
  key(code){if(!talk)return false;if(/^Digit[1-9]$/.test(code))next(+code[5]-1);else if(['KeyE','Enter','Space'].includes(code))next();return true},
  get on(){return on},get talking(){return !!talk},get talk(){return talk},get grip(){return on?sky.now.grip:1},get rain(){return on?sky.now.rain:0},
  get quiet(){return on&&(sky.now.rain>.3||S.hour<6.5||S.hour>21.5)},get locked(){return on&&!!S.active}
 }
}
