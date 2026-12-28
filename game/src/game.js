// The playable layer over the town: story, people, money, clock, saves and their UI.
import data from './missions.json'
import {create,makeJob} from './missions.js'
import {network,progress} from './routes.js'
import {fresh,personal,load,store,swap,keep,peek,SLOTS,LEADS,KEY,slotKey} from './save.js'
import {inr,commit} from './wallet.js'
import {createCalls} from './calls.js'
import {createPhone} from './phone.js'
import {createHandset} from './handset.js'
import {GROUPS} from './chatter.js'
import {post,receive} from './cell.js'
import {face as faceOf} from './faces.js'
import {partsOf,PRICE,poor,pumping,tank,litres} from './motoring.js'
import {happening} from './calendar.js'
import {createDealings} from './dealings.js'
import {createPerson} from './person.js'
import {LOT,charge,take,shelf,comfort,pace,owe,GEAR,worn,wear as putOn,holdOf,stage as closeness} from './commerce.js'
import {openAt} from './shops.js'
import {dayOfRain,HAPPEN,PHASE_TEXT,SEASON,month,dateOf,mendCost} from './earth.js'
import {WARDROBE} from './homes.js'
import {restyle,extrasOf} from './looks.js'
import {load as burden,pack as packOf,begin,NEW,thing,fits,HOLD,served} from './bag.js'
import {createKitbag,SAYS} from './kitbag.js'
import {TITLE} from './models.js'
import {heard,gossip} from './gossip.js'
import {leftOff} from './hints.js'
import {createShowroom} from './showroom.js'
import {createDaily,receipt,daily as today_} from './daily.js'
import {MOVES} from './gym.js'
import {reached,goals} from './goals.js'
import {unread as unreadOf} from './cell.js'
import {createAlbum,pictures} from './album.js'
import {body,able,live,slept,knock as bruise,summary,cured,firstAid,washed,drank} from './body.js'
import {createCyber} from './cybercafe.js'
import {createHoldings} from './holding.js'
import {createThreads} from './threads.js'
import {createLore} from './lore.js'
import {FIRMS} from './plots.js'
import {SITES} from './landmarks.js'
import {createTownlife} from './townlife.js'
import {WEATHER,follow,daylight} from './sky.js'
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const clockText=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h%1*6)*10).padStart(2,'0')
export {data}
export function createGame(w){
 const album=createAlbum(pictures());
 const {T,scene,$,storage}=w,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const net=network(w.roads,w.blocked),sky=daylight(w),S=fresh()
 for(const id in NEW)data.items[id]??=NEW[id]
 let on=false,talk=null,fuelling=null,ringIn=40,castIn=0,oddJobs=[],lens=false,hits=0,saveIn=20,weatherIn=240,guide=null,guideIn=0,uiIn=0,retryAsked=false,hint=0
 // ---- places and people
 const spots=new Map()
 function where(at){
  const key=String(at)
  const seat=w.spot(key);if(seat)return seat
  if(!spots.has(key)){const [x,z]=typeof at==='string'?data.places[at].at:at,lives=Object.values(data.characters).some(c=>c.home===at);spots.set(key,lives?w.verge(x,z):w.safe(x,z,false))}
  return spots.get(key)
 }
 const people=Object.entries(data.characters).map(([id,c])=>{const g=w.human(false,+c.coat,id);g.visible=false;return {id,...c,g,x:0,z:0,turn:0,t:Math.random()*6,at:undefined}})
 // Shopkeepers of the enterable shops and open stalls.
 const shops=[...w.rooms.filter(r=>!r.store.home),...w.stalls].map(r=>{const g=w.human(false,+r.store.coat);g.visible=false;return {...r.store,room:r,g,x:r.keeper[0],z:r.keeper[1],turn:r.turn??Math.PI-r.face,t:Math.random()*6}})
 for(const p of shops)w.park(p.g,p.x,p.z,p.turn)
 const beacon=new T.Mesh(new T.CylinderGeometry(1,1,1,20,1,true),w.stage?new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gNight:w.stage.U.gNight,gTime:w.stage.U.gTime},
  vertexShader:'varying float h;varying vec3 n,v;void main(){h=position.y+.5;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float h;varying vec3 n,v;uniform float gNight,gTime;void main(){float rim=1.-abs(dot(normalize(n.xz),normalize(v.xz))),a=pow(1.-h,6.)*(.22+.78*rim*rim)*(.85+.15*sin(gTime*2.4))+.8*smoothstep(.012,.0,h);gl_FragColor=vec4(vec3(1.,.60,.18)*mix(.70,.022,smoothstep(0.,.4,gNight))*a,1.);}'}):new T.MeshBasicMaterial({color:0xffca70,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,fog:false}))
 beacon.visible=false;scene.add(beacon)
 // Something to see and pick up at every collection point.
 const props={bag:w.prop([[0x5a3a26,0,.27,0,.62,.42,.26],[0x2b1c14,0,.27,.135,.64,.05,.02],[0xb08d57,0,.52,0,.22,.07,.05]]),milk:w.prop([[0x3c6e9e,0,.2,0,.72,.4,.5],...[-.2,0,.2].flatMap(x=>[-.12,.12].map(z=>[0xf1efe6,x,.46,z,.13,.3,.13]))]),bread:w.prop([[0x8d6a3f,0,.08,0,.9,.12,.6],...[-.28,0,.28].flatMap(x=>[-.14,.14].map(z=>[0xc98d45,x,.2,z,.22,.14,.2]))]),parcel:w.prop([[0xb48a5a,0,.2,0,.55,.4,.45],[0xe2d6b4,0,.402,0,.56,.01,.08]])}
 const story=create(data,S,(type,a,b)=>on&&events[type]?.(a,b))
 // Where somebody is: the mission decides, then an appointment, then where that person was left when last played.
 function whereIs(p,cast){
  if(p.id===S.who)return null
  if(p.covers)return S.who===p.covers?p.home:null
  const m=story.current();if(m&&(p.id in (m.cast||{})||m.objectives.some((o,i)=>i<=S.active.step&&o.cast&&p.id in o.cast)))return cast[p.id]
  const d=!m&&S.diary.find(d=>d.state==='set'&&d.who===p.id&&due(d)>-.35);if(d)return d.place
  const left=!m&&S.people[p.id]?.player;if(left)return left.home?'home_'+p.id:[left.x,left.z]
  if(!m&&!S.people[p.id]&&w.homes.of(p.id)&&night()&&!story.available().some(m=>m.giver===p.id))return 'home_'+p.id
  if(!m&&!story.available().some(m=>m.giver===p.id)){const at=life.placeOf(p);if(at!==undefined)return at}
  return cast[p.id]??data.leads[p.id]?.home??null
 }
 const due=d=>(S.day-d.day)*24+S.hour-d.hour
 const night=()=>S.hour>=21.5||S.hour<6.5
 // The two who are not being played go home for the night and are back at work in the morning. Their homes stay as they left them.
 function routines(){
  for(const id of LEADS){
   const o=S.people[id],h=w.homes.of(id);w.homes.dress(h,id===S.who?S.home:o?.home);if(id===S.who||!o||o.active)continue
   if(night()){if(!o.player?.home&&!(o.player&&dist(o.player,w.avatar)<70)){const [x,z,a]=h.r.rest;o.player={x,z,yaw:a,home:true}}}
   else if(o.player?.home&&S.hour>=7)o.player=null
  }
 }
 function placePeople(){
  routines();const cast=story.cast()
  for(const p of people){
   if(dealings.company.is(p)){p.here=true;continue}
   const at=whereIs(p,cast);p.g.visible=false
   if(!at){p.here=false;continue}
   const s=where(at);if(p.here&&!S.active&&!s.sit&&data.days[p.id]&&stroll(p,s)){p.here=true;continue}p.walk=null;p.here=true;p.spot_=at
   if(p.x!==s.x||p.z!==s.z){p.x=s.x;p.z=s.z;const r=net.snap(s.x,s.z,'foot');p.turn=s.a!=null?s.a:Math.atan2(r.x-s.x,s.z-r.z);w.park(p.g,p.x,p.z,p.turn)}p.sit=!!s.sit
  }
 }
 // Somebody whose place has changed walks there when the player could see it, by the paths everyone else uses.
 function stroll(p,s){
  if(p.walk?.to===s)return true;if(p.x===s.x&&p.z===s.z)return false
  const a=w.avatar;if(dist(p,a)>110&&dist(s,a)>110)return false
  const way=dist(p,s)>12?net.route(p,s,'foot'):null;p.walk={to:s,i:0,path:[...(way?way.points:[]).map(q=>Array.isArray(q)?{x:q[0],z:q[1]}:q),{x:s.x,z:s.z}]};p.sit=false;return true
 }
 function walking(p,dt){
  const W=p.walk,q=W.path[W.i],d=dist(p,q),v=1.25*dt;if(dist(p,w.avatar)<1&&W.i<W.path.length-1)return false
  const h=Math.atan2(q.x-p.x,p.z-q.z);if(d<=v){p.x=q.x;p.z=q.z;if(++W.i>=W.path.length){p.walk=null;w.park(p.g,p.x,p.z,p.turn);return false}}else{p.x+=Math.sin(h)*v;p.z-=Math.cos(h)*v}
  p.g.position.set(p.x,w.floorY(p.x,p.z),p.z);p.turn=h;return true
 }
 // ---- dialogue: a list of [speaker, line], then an optional set of choices
 let social=null // the person being spoken to, while there is time for more than business
 function say(lines,then,choices){
  if(social){const p=social,page_=cyber.D.mine(S)[0],more=[...(page_&&data.contacts[p.id]?[{label:'A page for you: '+page_.name,run(){const again=cyber.D.net(S).given?.some(q=>q.to===p.id&&q.day===S.day),h=cyber.D.hand(S,page_.id,p.id);if(!h)return;if(!again)S.rel[p.id]=(S.rel[p.id]||0)+1;save();say([[p.id,'You made this? It goes on the wall over my table, where I can see it.']])}}]:[]),...(dealings.canGive(p.id)?[{label:'I have something for you',run:()=>dealings.gift(p.id)}]:[]),...(daily.wish(p)?[daily.wish(p)]:[]),...(S.items.sparekey>0&&closeness(S,p.id)>=2&&!S.home.spare?[{label:'Will you keep my spare key?',run:()=>daily.giveSpare(p)}]:[]),...(data.contacts[p.id]?.friend&&!dealings.company.of?[{label:'Come along with me',run:()=>dealings.invite(p)}]:[])];social=null;if(more.length){const l=choices||[{label:'Goodbye',run:()=>then?.()}];choices=[...l.slice(0,-1),...more,l[l.length-1]];if(choices.length>9)choices.splice(8,choices.length-9)}}
  talk={lines,i:0,then,choices,with:w.ride?null:castNear(lines)};w.clearInput();showLine()
 }
 // Who of the speakers is standing here. The camera frames the two of them, line by line.
 function castNear(lines){for(const [who] of lines){if(who==='you')continue;const p=people.find(p=>p.id===who&&p.here!==false);if(p&&dist(p,w.avatar)<4.2)return p}return null}
 function showLine(){
  const [who,text]=talk.lines[talk.i],last=talk.i===talk.lines.length-1,ch=last&&talk.choices
  $('speaker').textContent=who==='you'?data.leads[S.who].name:nameOf(who)
  $('speech').textContent=text
  $('choices').innerHTML=ch?ch.map((c,i)=>'<button data-i="'+i+'"><b>'+(i+1)+'</b> '+esc(c.label)+'</button>').join(''):'<button data-i="-1"><b>E</b> '+(last?'Done':'Next')+'</button>'+(!last&&talk.lines.length-talk.i>2?'<button data-i="-2"><b>⌫</b> Skip</button>':'')
  $('talk').hidden=false
 }
 function next(i=-1){
  if(!talk)return
  const t=talk
  if(t.i<t.lines.length-1){t.i=i===-2?t.lines.length-1:t.i+1;showLine();return}
  if(t.choices&&!t.choices[i])return
  talk=null;$('talk').hidden=true
  if(t.choices)t.choices[i].run?.();else t.then?.()
 }
 const OFFICES={works:'Works office',land:'Land office',bank:'Lake Town Bank',guests:'Guest book',wool:'Kumaon Woollens',...Object.fromEntries(Object.entries(FIRMS).map(([k,f])=>['firm_'+k,f.name])),...Object.fromEntries(data.plots.map(p=>['plot_'+p.id,p.name]))},soil=()=>w.earth?.()
 const nameOf=id=>OFFICES[id]||GROUPS[id]?.name||data.characters[id]?.name||data.leads[id]?.name||id
 // Hours that pass away from the clock's own ticking.
 let owing=0
 function pass(h){dealings.hours(h);if(on)daily.hours(h);if(on)handset?.hours(h);if(on&&(owing+=h)>.04){live(S,owing,{...w.strain(),load:burden(S),weather:S.weather,night:night(),inside:!!w.roomAt(w.avatar.x,w.avatar.z),warm:comfort(S,S.weather).warm,soaked:w.wet,calm:w.seated||phone.open&&w.speed<.1});owing=0}S.hour+=h;while(S.hour>=24){S.hour-=24;S.day++}}
 // ---- story events
 function checkpoint(){
  const a=w.avatar
  S.active.cp={x:a.x,z:a.z,kind:w.kind(),slot:w.slot()}
 }
 const events={
  begin(m){
   if(dealings.company.of)dealings.part();if(dealings.shift.on)dealings.shift.stop()
   w.toast(m.title,3.2);w.tone(392,.35,587)
   if(m.scene){if(m.scene.hour<S.hour)S.day++;S.hour=m.scene.hour;S.weather=m.scene.weather;sky.set(S.weather);weatherIn=1e9}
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
   weatherIn=200;ringIn=35;life.finished(m);for(const [who,line] of m.texts||[])phone.text(who,line)
   const rest=()=>{
    if(m.epilogue){if(m.epilogue.hour<S.hour)S.day++;S.hour=m.epilogue.hour;S.weather=m.epilogue.weather;sky.set(S.weather);w.heal(100)}
    w.toast(m.title+' complete'+(pay?'  ·  '+inr(pay):''),4.5);w.tone(523,.5,1046);placePeople();guide=null;save()
   }
   if(talk)talk.then=rest;else rest()
  },
  fail(m,why){retryAsked=true;say([[m.title,why+'.']],null,[{label:'Try again from the checkpoint',run:retry},{label:'Give up for now',run:quit}])},
  abandon(m){life.dropped(m);placePeople();guide=null;w.toast('Mission set aside');save()}
 }
 function retry(){
  retryAsked=false
  const cp=S.active?.cp;if(!cp)return
  w.travel(cp.x,cp.z);w.heal(100)
  if(cp.kind)w.remount(cp.slot,cp.kind,{...cp,vid:undefined})
  story.retry();{const g=story.goal();if(g?.type==='enter'&&g.supply==null&&!w.ride)w.fetch(g.vehicle)}
 }
 // Taken in by the police: a fine, three hours gone and the job lost.
 function arrest(n,fine){commit(S,{paise:-Math.round(fine*100),why:'Police fine',party:'Mallital Police'});S.record.arrests++;heard(S,'fine');S.record.fines+=fine;pass(3);S.weather=follow(S.weather);sky.set(S.weather);if(S.active&&!S.active.failed)story.fail('You were arrested');save()}
 function quit(){retryAsked=false;if(S.active){story.abandon();weatherIn=60}}
 function start(m){
  if(m.start){const s=where(m.start);w.travel(s.x,s.z)}
  story.begin(m)
  const t=target();if(m.start&&t)w.look(Math.atan2(t.x-w.avatar.x,w.avatar.z-t.z))
 }
 function job(kind){start(makeJob(kind,data,w.avatar,net));w.screenMode('hud')}
 // ---- services offered by the people of Tallital
 function pay(cost,why,party){
  const r=charge(S,{paise:Math.round(cost*100),why,party});if(!r.ok){w.toast('You need '+inr(cost));return false}
  w.toast(why+'  ·  −'+inr(cost)+(r.bank?' from the bank':''));w.tone(700,.1,500);return true
 }
 const bye={label:'Leave'}
 const services={
  fuel(){
   const v=w.near(w.PUMP,7),ask=[['govind',v?'Engine off, please. How much?':'Bring it into a bay and switch off, then come and tell me.']]
   if(fuelling)return say([['govind','Let me finish this one first.']])
   if(!v)return say(ask)
   if(v===w.ride)return say([['govind','Step out first. Rules of the pump.']])
   const model=v.userData.model||'taxi',c=w.cond(v),t=tank(model),rate=PRICE[t.fuel];
   const room=t.cap-c.fuel;if(room<200)return say([['govind','Full to the neck already. Save your money.']])
   const fill=(want,label)=>({label,run(){start_(v,want)}}),R=rs=>rs*100*1000/rate
   const wet=t.fuel!=='battery',each=wet?'litres':'units';say([['govind',(wet?t.fuel[0].toUpperCase()+t.fuel.slice(1):'The charging point is behind the shed. Power is')+(wet?' at ':' ')+inr(rate/100)+' a '+each.slice(0,-1)+'. You have '+litres(c.fuel).toFixed(1)+' of '+litres(t.cap).toFixed(0)+' '+each+'.'+(wet?'':' It slows down once she is four fifths full.')]],null,[fill(R(200),inr(200)),fill(R(500),inr(500)),fill(5000,'5 '+each+'  '+inr(rate*5/100)),fill(room,'Fill it up  '+inr(Math.ceil(room*rate/1000/100))),bye])
  },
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
 // The pump runs in the world's own time. It is paid for when it stops, once, for what went in.
 function start_(v,want){
  const c=w.cond(v),p=pumping(c,v.userData.model||'taxi',{want,paise:S.paise});if(p.done)return w.toast(p.why==='funds'?'Not enough money for fuel':'The tank is full')
  fuelling={v,p,id:'fuel'+(++S.serial)+'.'+S.day,x:v.position.x,z:v.position.z};w.tone(180,.3,240)
 }
 function settle(){
  if(!fuelling)return
  const {v,p,id}=fuelling;p.cancel();fuelling=null;if(!p.given)return w.toast('Nothing pumped, nothing owed')
  const t=tank(v.userData.model||'taxi'),L=litres(p.given),name=t.fuel==='battery'?'Charge':t.fuel[0].toUpperCase()+t.fuel.slice(1),unit=t.fuel==='battery'?' units':' L';commit(S,{id,paise:-p.paise,why:name+' '+L.toFixed(2)+unit,party:'Pahaad Fuels'})
  w.toast(name+'  ·  '+L.toFixed(2)+unit+' × '+inr(p.rate/100)+' = '+inr(p.paise/100)+(p.why==='full'?'  ·  Tank full':''),5);w.tone(880,.18,1174);story.used('fuel');save()
 }
 // ---- under the bonnet
 const wrench=()=>S.who==='kabir'||Math.hypot(w.avatar.x-where('garage').x,w.avatar.z-where('garage').z)<34
 function inspect(v){
  const c=w.cond(v),bad=partsOf(v.userData.model).filter(p=>poor(c,p.id)),can=wrench(),k=S.who==='kabir'?.5:1,t=tank(v.userData.model||'taxi')
  story.used('inspect')
  say([['you',c.plate+', '+Math.round(c.km).toLocaleString('en-IN')+' km. '+(bad.length?bad.map(p=>p.name+': '+p.low.toLowerCase()).join('. ')+'.':v.userData.model==='ev'?'Drive unit, inverter, cables and coolant all look right.':'Oil, coolant, belt and battery all look right.')],['you',(bad.length&&!can?'This needs a mechanic. ':'')+(t.fuel==='battery'?'Charge ':'Fuel ')+litres(c.fuel).toFixed(1)+' of '+litres(t.cap).toFixed(0)+(t.fuel==='battery'?' units':' litres')+'. Bodywork '+Math.ceil(v.userData.integrity)+'%.']],null,
   [...(can?bad.slice(0,4).map(p=>({label:p.act+'  '+inr(p.cost*k),run(){if(pay(p.cost*k,p.act)){w.service(c,p.id);story.used('mend',p.id);save()}inspect(v)}})):[]),{label:'Close the bonnet',run(){w.shutBonnet();save()}}])
 }
 // ---- somebody lying hurt in the street
 function help(p){
  say([['you','They are breathing, but they are not getting up.']],null,[...(S.items.firstaid?[{label:'Use the first aid kit',run(){S.items.firstaid--;if(!S.items.firstaid)delete S.items.firstaid;revive(p,45)}}]:[]),{label:'Call 108 and stay with them',run(){w.toast(w.rescue().call(S,p)?'108: "Help is on the way. Stay close."':'108: "We are already out on a call near you."',4);save()}},bye])
 }
 function revive(p,hp){p.aid=false;w.revive(p,hp);S.rep.town++;w.toast('They are on their feet again',4);w.tone(523,.3,784);save()}
 const life=createTownlife({S,data,w,story,say,pay,pass,save:()=>save(),phone:{text:(...a)=>phone.text(...a)},clock:clockText,dist,where})
 const showroom=createShowroom({$,S,w,esc,calm:()=>!!w.calm?.()})
 const dealings=createDealings({showroom,S,data,w,story,say,pay,pass,commit,curtain:(...a)=>w.curtain(...a),save:()=>save(),phone:{text:(...a)=>phone.text(...a),show:(...a)=>phone.show(...a),draw:()=>phone.draw(),hide:()=>phone.hide(),guide(q){w.mark(q);phone.hide()}},clock:clockText,dist,where,nameOf,job:k=>{phone.hide();job(k)},shops:()=>shops,trade:(...a)=>trade(...a),trunk:(...a)=>trunk(...a),stage:{vessel:w.vessel,seat:w.seat,unseat:w.unseat}})
 // ---- the computers of the town
 const worths=new Map(data.stores.flatMap(s=>(s.items||[]).filter(i=>i.keep).map(i=>[i.id,i.price])))
 const cyber=createCyber({S,data,w,$,esc,say,pay,save:()=>save(),nameOf,inr,clock:clockText,shops:()=>shops,open:s=>openAt(s,S.hour)&&!(s.kind==='school'&&S.day%7===0)&&!soil()?.closed(s.id),
  phone:()=>({weather:()=>news.weather(),events:()=>news.events()}),contacts:()=>news.contacts(),worth:id=>worths.get(id)||0,site:id=>SITES.find(q=>q.id===id),owe:o=>owe(S,o),meet:id=>arrange(id,true),threads:()=>threads,
  incidents(){const E=soil();return E?E.open().map(I=>{const s=E.byId[I.site];return {id:I.id,name:E.words(I),phase:PHASE_TEXT[I.phase],shut:I.shut.length>0,words:s.road+' '+I.kind,x:s.x,z:s.z}}):[]},
  // From here to the first open place beyond what is shut, by the streets that are open.
  round(id){const E=soil(),I=E?.open().find(i=>i.id===id);if(!I)return 'That road is open again.';const s=E.byId[I.site],a=w.avatar,far=around(s,a);if(!far)return 'There is no other way for now. '+shutFor(I)+'.';w.mark(far);return 'The way round is on your map, '+Math.round(far.d)+' m from here.'}})
 function around(s,a){const dx=s.x-a.x,dz=s.z-a.z,d=Math.hypot(dx,dz)||1;for(const past of [60,110,180]){const at={x:s.x+dx/d*past,z:s.z+dz/d*past},p=net.route(a,at,'car');if(p&&!p.points.some(q=>Math.hypot(q[0]-s.x,q[1]-s.z)<14))return {...at,d:p.length}}return null}
 // ---- telephone
 const friends=Object.keys(data.contacts),meetings=()=>S.diary.filter(d=>d.state==='set')
 function presence(id){
  const c=data.contacts[id],asleep=c.hours&&!(S.hour>=c.hours[0]&&S.hour<c.hours[1])
  return asleep?{answer:false,why:'asleep',voicemail:true,label:'Asleep, back at '+clockText(c.hours[0])}:{answer:true,after:1.4+(id.length%4)*.5,label:c.role||data.characters[id]?.role||data.leads[id]?.role||''}
 }
 const calls=createCalls({now:()=>S.played,resolve:presence,log:()=>S.phone.log,emit(kind,c,row){
  if(row&&c.video)row.video=true;if(row){row.day=S.day;row.hour=+S.hour.toFixed(2)}
  if(kind==='dialling')w.tone(425,.9,425)
  if(kind==='incoming'){w.toast(nameOf(c.who)+' is calling  ·  '+(w.touch()?'open the phone':'P to answer'),6);phone.draw()}
  if(kind==='connected'){w.tone(600,.08,700);converse(c)}
  if(kind==='ended'){
   if(row.state==='missed'){ringIn=130;phone.text(c.who,c.plan.missed||'Tried calling. Ring me when you can.');w.toast('Missed call from '+nameOf(c.who),4)}
   if(row.state==='voicemail')w.toast(nameOf(c.who)+' is not picking up. The phone took a message',3.5)
   if(row.state==='busy')w.toast(nameOf(c.who)+' is on another call')
   if(row.state==='declined')ringIn=160
   if(talk?.call){talk=null;$('talk').hidden=true}
   w.tone(480,.12,320);phone.draw();save()
  }
 }})
 const hangLater=()=>{if(calls.busy)calls.hang()}
 // What two people have to say to each other. The call ends when they do.
 function converse(c){
  const id=c.who,C=data.contacts[id],g=story.goal(),line=(lines,then,choices)=>{say(lines,()=>{then?.();hangLater()},choices?.map(o=>({...o,run(){o.run?.();if(!talk)hangLater()}})));talk.call=true}
  if(c.plan.offer)return offer(c.plan.offer,line)
  if(g?.type==='call'&&g.who===id&&!S.active.failed)return line(g.lines,()=>story.used('call',id))
  const m=story.available().find(m=>m.caller===id);if(m)return offer(m,line)
  const o=[]
  if(id==='dev'&&!S.active&&S.who!=='meera'){if(S.unlocked.includes('taxi')||S.who==='kabir')o.push({label:'Any fares?',run:()=>job('taxi')});if(S.unlocked.includes('parcel'))o.push({label:'Any parcels?',run:()=>job('parcel')})}
  if(id===(S.who==='kabir'?'bunty':'kabir'))o.push({label:'I need fuel brought out  '+inr(450),run:rescue})
  if(C.friend&&!S.active&&!meetings().some(d=>d.who===id))o.push({label:'Shall we meet?',run:()=>arrange(id)})
  const talkLines=C.lines,n=(S.day+S.phone.log.length)%talkLines.length
  line([[id,talkLines[n]]],null,[...o,{label:'Talk later'}])
 }
 function offer(m,line){line(m.intro,null,[{label:'I will do it',run(){story.begin(m);const t=target();void t}},{label:'Not now',run(){ringIn=240}}])}
 function rescue(){
  const v=w.near(w.avatar,14,v=>!v.userData.bike||true);if(!v)return w.toast('Stand by the vehicle first')
  if(!pay(450,'Fuel brought out'))return;oddJobs.push({t:14,run(){const c=w.cond(v),t=tank(v.userData.model||'taxi');c.fuel=Math.min(t.cap,c.fuel+3000);w.toast('Three litres poured in. Enough to reach the pump',4.5);save()}});phone.text(S.who==='kabir'?'bunty':'kabir','On the way with a can. Stay with the vehicle.')
 }
 function arrange(id,written=false){
  // An hour passes in a minute, so there has to be time to cross the town.
  let day=S.day,hour=Math.ceil((S.hour+3.5)*2)/2;if(hour>20.5){day++;hour=10.5}else if(hour<9)hour=9.5
  S.diary.push({id:'d'+(++S.serial),who:id,place:'cafe_table',placeName:'Willow Cafe',day,hour,text:'Coffee with '+nameOf(id).split(' ')[0],state:'set'});if(S.diary.length>20)S.diary.shift()
  if(written)return save();talk=null;say([[id,'Willow Cafe, '+(day>S.day?'tomorrow at ':'')+clockText(hour)+'. I will take the table by the window.']],hangLater);talk.call=true;phone.text(id,'Willow Cafe, '+clockText(hour)+'. Do not be late.')
 }
 function keepDate(d,p){
  w.sit(where('cafe_across'));const end=()=>{w.sit(null)},n=S.rel[d.who]||0,L=data.contacts[d.who].table
  const treat=(cost,what,k)=>()=>{if(!pay(cost,what))return;d.state='met';dealings.kept(d.who,k);eat(35);pass(.75);say([[d.who,L[n%L.length]],[d.who,k>1?'That was kind of you. Next one is mine.':'Good to sit down for once.']],end);phone.text(d.who,'Good to see you today.');save()}
  void p;say([[d.who,due(d)>.4?'There you are. I nearly finished the sugar.':'Right on time. Sit, sit.']],null,[{label:'Two coffees  '+inr(120),run:treat(120,'Two coffees',1)},{label:'Coffee and apple cake  '+inr(210),run:treat(210,'Coffee and cake',2)},{label:'I cannot stay',run(){d.state='met';end()}}])
 }
 const news={$,S,esc,inr,clock:clockText,names:nameOf,calls,presence,
  plans:id=>data.contacts[id]?.friend?handset.plans(id):[],contacts:()=>friends.filter(id=>id!==S.who&&(!data.contacts[id].only||data.contacts[id].only===S.who)&&(!data.contacts[id].after||S.done.includes(data.contacts[id].after))),
  // Somebody the story needs can always be reached: a borrowed line from the nearest shop, if nothing else.
  dial(id,video){const g=story.goal(),need=g?.type==='call'&&g.who===id||story.available().some(m=>m.caller===id);if(!need&&!handset.online())return w.toast(S.os.air?'Airplane mode is on':'No service here. Try nearer the road');if(calls.dial(id,video)&&need)calls.call.story=true;return true},answer:()=>calls.answer(),hang:()=>{talk&&(talk=null,$('talk').hidden=true);calls.hang()},
  opened(o){w.clearInput();w.phoning(o);if(o)lens=false;save()},goal:()=>story.goal()?.text||'',
  whereabouts(id){const p=people.find(p=>p.id===id);return p?.here?'Near '+w.district(p):''},
  find(id){const p=people.find(p=>p.id===id);if(p?.here){w.mark({x:p.x,z:p.z});phone.hide();w.toast('Marked '+p.name)}else w.toast('No location')},
  guide(o){const q=o.place?where(o.place):o;w.mark({x:q.x,z:q.z});phone.hide()},cancel(d){d.state='off';phone.text(d.who,'Another day, then.');castIn=0},
  map(){phone.hide();w.screenMode('atlas')},filming(long){phone.hide();lens=long?'long':'clip';w.toast(long?'E starts it, E again ends it':'Hold still, then film. Three seconds',4)},camera(kind){if(!handset.alive())return;phone.hide();lens=kind==='selfie'?'selfie':true;w.toast(w.touch()?'Frame it, then tap the button':'Frame it with the mouse. E takes it, P puts the phone away',4)},click(){if(!S.os.silent)w.tone(1500,.018,1300)},
  date:()=>handset.date(),month:()=>handset.sheet(),places:q=>handset.places(q),net:()=>handset.net(),canPlug:k=>handset.canPlug(k),plug:k=>handset.plug(k),write:(id,t,x)=>handset.chat.write(id,t,x),face:faceOf,
  // The town's own letters always arrive. What friends write waits for a line.
  deliver(id,m){if(handset&&!OFFICES[id]&&friends.includes(id)&&!m.now)return handset.chat.deliver(id,m);const q=post(S,id,m.me?{...m,mark:0}:m);if(!m.me)handset?.ping('NainiChat',nameOf(id),m.text||'',['thread',id],id);return q},
  more:{},leads:()=>LEADS.map(id=>{const L=data.leads[id],o=id===S.who?S:S.people[id];return {id,name:L.name,role:L.role,here:id===S.who,money:o?(o.paise+(o.bank||0))/100:L.money,place:id===S.who?w.district(w.avatar):o?.player?w.district(o.player):w.district(where(night()?'home_'+id:L.home)),...profile(id),why:id===S.who?'':switchBar()}}),
  swap:id=>{const why=switchTo(id);if(why)w.toast(why,3.5)},
  vehicles:()=>w.owned().map(v=>{const c=w.cond(v),m=v.userData.model||(v.userData.bike?'scooter':'taxi'),bad=partsOf(m).filter(p=>poor(c,p.id)).length,f=S.fleet.find(f=>f.vid===v.userData.vid);return {mine:f?.vid,name:f?.name||TITLE[m]||m,plate:c.plate,fuel:Math.round(c.fuel/tank(m).cap*100)+'% '+tank(m).fuel,state:v.userData.integrity<100?'Bodywork '+Math.ceil(v.userData.integrity)+'%':bad?bad+' part'+(bad>1?'s':'')+' worn':'In good order',away:Math.round(dist(v.position,w.avatar))+' m',x:v.position.x,z:v.position.z}}),
  events:()=>life.board(),
  weather:()=>handset.forecast({now:WEATHER[S.weather].label,rows:[['Roads',sky.now.grip<.8?'Slippery, brake early':sky.now.rain>.05?'Wet':'Dry'],['Lake',['storm'].includes(S.weather)?'Boats are staying in':'Boats are out'],['Daylight','About 07:10 to 17:15']]})},phone=createPhone(news)
 phone.extend(dealings.screens)
 // The sky a few hours on: what is overhead until it turns, and then what it is turning into.
 let coming=null
 const turn_=()=>(coming?.from===S.weather?coming:coming={from:S.weather,to:follow(S.weather,Math.random,SEASON[month(S.day)])}).to,weatherAt=i=>i*60<weatherIn?S.weather:turn_()
 var handset=createHandset({S,data,w,phone,story,names:nameOf,clock:clockText,esc,save:()=>save(),where,people,contacts:()=>news.contacts(),presence,net,calls,say,pay,due,weatherAt,
  kept:(id,n)=>dealings.kept(id,n),pass:h=>pass(h),eat:n=>eat(n),along:p=>dealings.company.start(p),part:()=>dealings.part(),company:()=>dealings.company.of,vehicles:()=>news.vehicles(),shops:()=>shops,shut:()=>{const E=soil(),I=E?.open().find(I=>I.shut.length);return I?E.byId[I.site].road:''},
  office:id=>!!OFFICES[id]&&!GROUPS[id],dial:(...a)=>news.dial(...a),camera:k=>news.camera(k),filming:l=>news.filming(l),trim:()=>trim(),lens:()=>lens,regard(){guide=null;guideIn=0},lead:()=>lead(),later:(run,t)=>oddJobs.push({t,run}),
  counter:()=>shops.find(p=>p.room.open&&p.items?.length&&dist(w.avatar,p)<4.2)||null,big:(b,p)=>w.big?.(b,p),pack:()=>{phone.hide();bag.show()},profile:()=>{phone.hide();self.show()},me:()=>({name:data.leads[S.who].name,line:data.leads[S.who].role,rows:sheet_()})})
 const trim=()=>{const P=S.phone.photos,most=album.room?160:24;while(P.length>most)P.shift()},sheet_=()=>{const s=profile(S.who),b=body(S);return [['Money',inr((S.paise+S.bank)/100)],['Health',Math.round(s.health)+'%'],['Strength',Math.round(b.strength)+'%'],['Fitness',Math.round(b.fitness)+'%'],['Friends',String(Object.keys(S.bonds).length)],['Town reputation',String(S.rep.town)],['Jobs done',String(S.done.length)]]}
 // Land, building work and what a house of one's own is used for.
 // The road that keeps people and post from a place, if one is shut.
 function shutNear(at,r=700){const E=soil(),I=E?.open().find(I=>I.shut.length&&Math.hypot(E.byId[I.site].x-at[0],E.byId[I.site].z-at[1])<r);return I?{id:I.id,road:E.byId[I.site].road}:null}
 const threads=createThreads({S,data,w,say,pay,talking:()=>!!talk,save:()=>save(),inr,owe:o=>owe(S,o),text:(...p)=>phone.text(...p),suits:()=>WARDROBE[S.who],
  // Parcels come by van to the post office, or to the letter box of an own house.
  shutFor(q){const h=S.plots.find(h=>h.who===q.who&&h.house),P=h&&data.plots.find(p=>p.id===h.plot),o=shops.find(p=>p.id==='post');return P&&shutNear(P.at)||(o?shutNear([o.x,o.z]):null)}})
 const holdings=createHoldings({S,data,w,say,save:()=>save(),phone:{text:(...a)=>phone.text(...a),show:(...a)=>phone.show(...a),draw:()=>phone.draw(),hide:()=>phone.hide(),guide(q){w.mark(q);phone.hide()}},clock:clockText,dist,curtain:(...a)=>w.curtain(...a),pass,nameOf,planner:o=>w.planner(o),machine:(k,f)=>w.machine(k,f),rest,dress,cook,trunk,
  rainOf:d=>soil()?dayOfRain(soil().L,d):0,season:d=>({summer:1.25,monsoon:.7,winter:.85}[SEASON[month(d)]]||1),shutNear,closedNear:at=>shutNear(at)?.road||''})
 phone.extend(holdings.screens)
 // The works office: what has moved, what is shut, what is being done about it, and how the buildings are standing.
 const shutFor=I=>I.shut.length?'Closed to '+({foot:'everyone',scooter:'all vehicles',car:'cars, trucks and buses',truck:'trucks and buses',bus:'buses'}[I.shut[0]]):'Open with care',line=(label,sub,run,o={})=>({label,sub,run,...o})
 let looked=null
 phone.extend({
  works(){const E=soil(),O=E?E.open():[],B=E?Object.entries(E.L.built).filter(([id,b])=>b.word&&b.word!=='sound').sort((a,b)=>a[1].c-b[1].c).slice(0,5):[];return {title:'Town works',lead:dateOf(S.day)+'. '+(E?E.forecast():''),rows:[
   ...O.map(I=>line(E.words(I),PHASE_TEXT[I.phase]+' · '+shutFor(I),()=>{looked=I.id;phone.show('incident')},{dot:!I.shut.length})),
   ...(O.length?[]:[line('All roads are open','Nothing has been reported',null,{quiet:true})]),
   ...B.map(([id,b])=>line(nameOf(id),'Walls: '+b.word+(b.shut>S.day?' · closed for repair until '+dateOf(b.shut):''),()=>{looked=id;phone.show('building')})),
   line('Tremors: '+(S.tremors?'on':'off'),'Made up for the game. They say nothing about real ground',()=>{S.tremors=!S.tremors;save();phone.draw()})]}},
  incident(){const E=soil(),I=E?.L.incidents.find(i=>i.id===looked);if(!I)return {title:'Town works',rows:[]};const s=E.byId[I.site];return {title:HAPPEN[I.kind].name,lead:s.road+'. '+shutFor(I)+'. '+(I.phase==='done'?'Open again.':'About '+Math.max(1,I.left)+' more days of work.'),rows:[
   ...(I.phase==='open'?[line('Report it',I.photo?'With your photograph':'A photograph of it helps',()=>{E.tell(I);phone.draw()},{main:true})]:[]),line('Show the way','',()=>w.guide({x:s.x,z:s.z,name:E.words(I)})),...I.log.slice(-6).reverse().map(([d,t])=>line(t,dateOf(d),null,{quiet:true})),line('Reference',I.id,null,{quiet:true})]}},
  building(){const E=soil(),b=E?.L.built[looked];if(!b)return {title:'Town works',rows:[]};const mine=looked==='home_'+S.who||looked===S.who||(looked==='willow'&&S.biz),cost=mendCost(b);return {title:nameOf(looked),lead:'A mark for the game, not a judgement of any real building.',rows:[line('Walls and roof',b.word,null,{tag:Math.round(b.c*100)+'%',quiet:true}),line('Ground under it',b.sunk>1?'Has settled a little':'Steady',null,{quiet:true}),line('Last mended',b.fixed?dateOf(b.fixed):'Not since it was built',null,{quiet:true}),
   line(b.word==='sound'?'Nothing to mend':'Pay for the repair',b.word==='sound'?'':mine?'It is yours to look after':'As a gift to the owner',b.word==='sound'?null:()=>{if(pay(cost,'Repair, '+nameOf(looked))){E.mendBuilding(looked,S.day);if(!mine)S.rep.town+=2;save();phone.draw()}},{main:true,tag:inr(cost)})]}}
 })
 const lore=createLore({S,data,w,say,pay,save:()=>save(),inr,where,dist,clock:clockText,line,owe:o=>owe(S,o),text:(...p)=>phone.text(...p),show:(...p)=>phone.show(...p),draw:()=>phone.draw(),guide:q=>news.guide(q),later:(run,t=.1)=>oddJobs.push({t,run})})
 lore.build();phone.extend(lore.screens)
 // ---- changing hands
 // Somebody who is not being played is still somewhere, doing something, in the state they were left in.
 const own=id=>id===S.who?S:Object.assign(S.people[id]||person(id),{who:id,day:S.day})
 function doing(id){
  const o=id===S.who?S:S.people[id],p=o?.player
  if(id===S.who)return S.active?story.current().title:w.ride?'At the wheel':w.seated?'Sitting down':'Yours to decide'
  if(o?.active)return 'In the middle of: '+(data.missions.find(m=>m.id===o.active.id)?.title||'a job')
  if(p?.home||!p&&night())return S.hour>=22.5||S.hour<6.2?'Asleep at home':'At home for the evening'
  if(p?.kind)return 'By the '+(p.kind==='bike'?'motorcycle':'car')+', where you left it'
  if(p)return 'Where you left '+(w.roomAt(p.x,p.z)?'things, indoors':'things')
  return (data.leads[id].doing||[]).reduce((t,d)=>S.hour>=d[0]?d:t,[0,data.leads[id].role])[1]
 }
 function profile(id){const o=own(id),s=summary(o,id===S.who?w.health:o.health,id===S.who?w.stamina:undefined),W=WARDROBE[id];return {...s,doing:doing(id),suit:o.worn||0,outfit:(W[o.worn||0]||W[0])[0]}}
 function switchBar(){
  if(w.wanted())return 'Not while the police are after you';if(calls.busy)return 'Finish the call first';if(fuelling)return 'Finish at the pump first';if(w.wet)return 'Get out of the water first'
  if(w.unwell())return 'Get your breath back first';if(w.ride&&Math.abs(w.speed)>1)return 'Stop the vehicle first';if(S.active&&story.goal()?.time&&!story.goal().time.optional)return 'The clock is running on this job'
  if(S.who==='ayaan'&&!S.done.includes('m01')&&!S.free)return 'Settle in at the lodge first';return ''
 }
 function switchTo(id){
  if(id===S.who||!LEADS.includes(id))return 'Already here';const why=switchBar();if(why)return why
  phone.hide();cyber.pahad.close();lens=false;w.sit(null);dealings.reset();handset.reset();body(S).stamina=w.stamina;save();const L=data.leads[id],was=doing(id)
  if(!swap(S,id,person(id)))return 'Not now'
  const at=S.player||where(night()?'home_'+id:L.home)
  begin(S);bag.reset();w.flight(L.name.split(' ')[0].toUpperCase(),()=>{
   w.arrive(at,S.player,id,S.health);if(!S.player&&L.look&&!night())w.look(L.look);if(S.active&&!story.current())S.active=null
   guide=null;ringIn=25;placePeople();w.toast(L.name+'  ·  '+was,3.5);save();if(S.active?.failed)events.fail(story.current(),S.active.failed)
  },at);return ''
 }
 // ---- photographs. A clip is six small pictures, half a second apart, and lives beside them.
 let reel=null
 const keep_=(shot,more={})=>{S.phone.photos.push({subject:shot.subject,img:shot.img,day:S.day,hour:+S.hour.toFixed(2),weather:S.weather,x:+w.avatar.x.toFixed(1),z:+w.avatar.z.toFixed(1),yaw:+w.yaw.toFixed(2),...more});trim()}
 function film(dt){if(!reel)return;if(!lens||talk){if(reel.frames.length>2)cutReel();else reel=null;return}reel.t-=dt;if(reel.t>0)return;reel.t=reel.long?1:.5;const shot=w.snap(160);reel.frames.push(shot.img);reel.subject??=shot.subject;w.tone(900,.02,900);if(reel.frames.length>=(reel.long?12:6))cutReel()}
 function cutReel(){const r=reel;reel=null;keep_({subject:'Clip: '+r.subject,img:r.frames[0]},{frames:r.frames});w.toast('Saved: a clip of '+r.subject);save()}
 function photograph(){
  const shot=w.snap();if(lens==='selfie'){const p=dealings.company.of||people.find(p=>p.here&&dist(p,w.avatar)<3);shot.subject='Me'+(p?' and '+p.name.split(' ')[0]:'')+', '+w.district(w.avatar);keep_(shot,{self:true,people:!!p});daily.group(people.filter(q=>q.here&&data.contacts[q.id]?.friend&&dist(q,w.avatar)<4).map(q=>q.id));w.tone(1500,.05,900);w.flash();w.toast('Saved: '+shot.subject);return save()}
  keep_(shot);w.tone(1500,.05,900);w.flash()
  const g=story.goal();if(g?.type==='photo'&&!S.active.failed){const s=where(g.at),f=g.face,a=f?Math.atan2(f[0]-w.avatar.x,w.avatar.z-f[1]):w.yaw,off=Math.abs(Math.atan2(Math.sin(a-w.yaw),Math.cos(a-w.yaw)));if(dist(w.avatar,s)>(g.r||14))w.toast('Too far from the place');else if(off>.6)w.toast('The subject is out of the frame');else{lens=false;story.used('photo')}}else if(!S.active&&lore.photo(w.avatar))lens=false;else w.toast('Saved: '+shot.subject)
  save()
 }
 // The workshop looks over whatever is parked by its door.
 const bay=p=>w.near({x:p.room.door[0],z:p.room.door[1]},18)
 function workshop(p,line){
  const v=bay(p);if(!v)return trade(p,'Bring it to the door and I will have a look.')
  const c=w.cond(v),m=v.userData.model||'taxi',k=S.who==='kabir'?.5:1,worn=partsOf(m).filter(q=>c[q.id]<.6),bad=worn.filter(q=>poor(c,q.id)),hurt=v.userData.integrity<100?Math.max(50,Math.round((100-v.userData.integrity)*12/10)*10):0,all=Math.round(worn.reduce((n,q)=>n+q.cost,0)*.9/10)*10
  const doit=(cost,what,run,hours)=>()=>{if(!pay(cost,what))return workshop(p,'No credit, sorry. My father tried that once.');run();pass(hours);save();workshop(p,'Done. Start her up and listen.')}
  const tell=line||(bad.length?bad.map(q=>q.name).join(', ')+(bad.length>1?' are':' is')+' finished. ':worn.length?'Nothing urgent, but '+worn[0].name.toLowerCase()+' will not last the season. ':'She is in good order. ')+(hurt?'The body has taken some knocks too.':'')
  say([[p.keeper,c.plate+'. '+tell]],null,[
   ...(worn.length?[{label:'Full service  '+inr(all*k),run:doit(all*k,'Full service',()=>{for(const q of worn){w.service(c,q.id);story.used('mend',q.id)}},1)}]:[]),
   ...bad.slice(0,3).map(q=>({label:q.act+'  '+inr(q.cost*k),run:doit(q.cost*k,q.act,()=>{w.service(c,q.id);story.used('mend',q.id)},.25)})),
   ...(hurt?[{label:'Straighten the body  '+inr(hurt*k),run:doit(hurt*k,'Body repair',()=>w.fix(v),1)}]:[]),{label:'Back',run:()=>trade(p,'Anything from the shelf?')}])
 }
 // Food that travels: wrapped in paper and put in the pack, to be eaten later.
 const DRY=['samosa','balmithai','sandwich','popcorn','biscuits','bun','apple','plumcake','corn'],parcelled=i=>!i.keep&&DRY.includes(served(i.id))
 function wrap(p,price){say([[p.keeper,'Wrapped, then. Keep it flat.']],null,[...p.items.filter(parcelled).map(i=>{const id=served(i.id),n=/^two /i.test(i.name)?2:1,cost=price(i),go=(how,ref)=>{take(S,p,i);S.items[id]=(S.items[id]||0)+n;receipt(S,{shop:p.id,name:p.name,how,ref,lines:[{id,name:i.name,price:cost,n:1}]});w.toast(i.name+' in the pack',2.5);save()}
  return {label:i.name+'  '+inr(cost),run(){if(shelf(S,p,i)<1)return trade(p,'That was the last of it today. There will be more tomorrow.');const why=fits(S,id,n);if(why)return trade(p,why+'. Put something down first.');if(handset.checkout(p,i.name,cost,{cash(){if(pay(cost,i.name,p.name))go('cash')},back:()=>wrap(p,price),got:r=>go('phone',r?.id)}))return;if(pay(cost,i.name,p.name))go('cash')}}}),{label:'Back',run:()=>trade(p,'Anything else?')}])}
 function trade(p,line){
  if(p.kind==='booking')return w.counter(hand(),p)
  if(p.kind==='hospital')return life.clinic(p)
  if(p.kind==='school')return life.lesson(p)
  if(p.kind==='cinema')return life.box(p)
  const end=()=>say([[p.keeper,p.bye]])
  dealings.shift.on&&dealings.shift.stop()
  if(S.active&&p.items.every(i=>i.rest!=null))return say([[p.keeper,'Finish what you started, then I will find you a room.']])
  const price=i=>p.deal?Math.round(i.price*.8/5)*5||i.price:i.price
  const talk_=line?null:gossip(S,p.id)
  say(talk_?[[p.keeper,talk_],[p.keeper,p.hello]]:[[p.keeper,line||p.hello]],null,[...(p.kind==='garage'&&bay(p)?[{label:'Look over my vehicle',run:()=>workshop(p)}]:[]),...p.items.map(i=>({label:dealings.tag(p,i,price(i)),run(){
   if(shelf(S,p,i)<1)return trade(p,'That was the last of it today. There will be more tomorrow.')
   if(i.keep){const why=fits(S,i.id);if(why)return trade(p,why+'. Put something down first.')}if(i.pack&&(S.bag.size===i.pack||(S.bag.own||[]).includes(i.pack)))return trade(p,'You have that one already.')
   if(i.pass==='golf'&&S.active)return say([[p.keeper,'Finish what you started first. The holes are not going anywhere.']])
   const again=()=>trade(p,'Anything else?'),cost=price(i);let how='cash',ref=null
   if(handset.checkout(p,i.name,cost,{cash(){if(pay(cost,i.name,p.name))got()},back:again,got(r){if(i.keep&&r)r.item=i.id;how='phone';ref=r?.id;w.toast(i.name+'  ·  '+inr(cost)+' by NainiPay');got()}}))return
   if(!pay(cost,i.name,p.name))return;got()
   function got(){
   take(S,p,i);if(i.pack){if(!bag.buyPack(i.pack))w.toast('You have one like it');else w.toast(i.name+(S.bag.size===i.pack?' on your back. The old one is kept at home':' is waiting at home'),4)}else if(i.heal&&!bag.served(i)){eat(i.heal);const t=served(i.id)&&thing(served(i.id));if(t?.water)drank(S,t.water)}
   if(i.keep){S.items[i.id]=(S.items[i.id]||0)+1;receipt(S,{shop:p.id,name:p.name,how,ref,lines:[{id:i.id,name:i.name,price:cost,n:1}]})}
   if(i.lamp)w.light()
   if(i.pass)w.admit(i.pass)
   if(i.rest!=null){sleep(i.rest);if(p.room.bed)w.travel(...p.room.bed);save()}else save()
   }
  }})),...(p.haggle&&!p.asked?[{label:'Bargain',run(){p.asked=true;p.deal=Math.random()<.7;trade(p,p.deal?'For you, a little less. Do not tell the others.':'At that price I would be paying you.')}}]:[]),...(()=>{const more=[...threads.atShop(p,()=>trade(p,'Anything else?')),...cyber.atShop(p,()=>trade(p,'Anything else?')),...p.room.stall?[]:dealings.counter(p),...(p.items.filter(i=>i.keep&&!i.pack&&!i.pass&&i.rest==null).length>2?[{label:'Take a basket',run:()=>daily.basket(p,{price,back:line=>trade(p,line)})}]:[]),...(p.items.some(parcelled)?[{label:'Something to take away',run:()=>wrap(p,price)}]:[]),...(daily.receipts().some(r=>r.shop===p.id&&S.day-r.day<=2)?[{label:'Return something',run:()=>daily.returns(p,line=>trade(p,line))}]:[])],n=p.items.length+(p.haggle&&!p.asked?1:0)+(p.kind==='garage'&&bay(p)?1:0)+1;return n+more.length>9?[{label:'Something else',run:()=>say([[p.keeper,'What is it?']],null,[...more,{label:'Back',run:()=>trade(p,'Anything from the shelf?')}])}]:more})(),{label:'Leave',run:end}])
 }
 // Shutters follow the clock, but never close on a customer.
 function hours(){
  const a=w.avatar,here=w.roomAt(a.x,a.z,.6)
  for(const p of shops){const open=openAt(p,S.hour)&&!(p.kind==='school'&&S.day%7===0)&&!soil()?.closed(p.id)||here===p.room&&p.room.open;if(open!==p.room.open)p.room.gate(open);p.room.shutter.visible=!open&&dist(a,p)<190}
 }
 function sleep(hour){const was=S.hour;if(hour<=S.hour)S.day++;S.hour=hour;S.weather=follow(S.weather,Math.random,SEASON[month(S.day)]);sky.set(S.weather);w.heal(100);handset.sleep();slept(S,(hour-was+24)%24||24);if(hour<12)daily.did('wake');S.needs.rest=100;w.toast('Rested until '+clockText(hour));save()}
 const eat=n=>{w.heal(n);S.needs.food=Math.min(100,S.needs.food+n*1.3)}
 function speak(p){
  if(dealings.company.is(p))return dealings.along(p)
  const g=story.goal(),offer=story.available().find(m=>m.giver===p.id),d=S.diary.find(d=>d.state==='set'&&d.who===p.id&&due(d)>-.35)
  if(d&&!S.active&&p.sit&&(!d.kind||d.kind==='cafe'))return keepDate(d,p);if(d&&!S.active&&['walk','lift','dinner','visit'].includes(d.kind))return handset.meeting(d,p)
  if(g?.type==='talk'&&g.npc===p.id)return say(g.lines,()=>story.used('talk',p.id))
  if(!S.active&&life.meet(p.id))return
  dealings.hello(p.id)
  if(offer)return say(offer.intro,null,[{label:'Let’s go',run:()=>start(offer)},{label:'Not now'}])
  if(!S.active)social=p
  if(p.service&&(!S.active||p.service!=='work'&&p.service!=='rest')){services[p.service]();social=null;return}
  say([[p.id,S.active?'Finish what you started, then we will talk.':'Lovely day for the lake.']])
 }
 // ---- at home: the door, the bed, clothes, the trunk, the stove and the furniture
 function household(a){
  const H=w.homes,q=H.held
  if(q)return q.ok?{label:'Put the '+q.p.P.name+' down',run(){const d=H.drop();if(d){S.home.set[d.p.id]=[d.p.u,d.p.v,Math.atan2(Math.sin(d.p.t),Math.cos(d.p.t))].map(v=>+v.toFixed(3));save()}}}:{label:'No room here  ·  put it back',run:()=>H.putBack()}
  const h=H.at(a),d=H.door(a);if(d&&!d.want)return h&&h.id!==S.who?{label:'Open the door',run:()=>H.open(d)}:h?{label:'Open the door',run(){S.home.open=true;H.open(d)}}:d.id===S.who?daily.doorway(d,a):{label:'Knock at '+d.name,run:()=>knock(d)}
  if(!h||h.id!==S.who)return null
  const at=H.spot(h,a);if(at)return {bed:{label:'Lie down',run:rest},wardrobe:{label:'Open the wardrobe',run:dress},trunk:{label:'Open the trunk',run:()=>trunk()},basin:daily.bath.basin(),shower:daily.bath.shower(),stove:{label:'Use the stove',run:cook},light:{label:h.r.dark?'Lights on':'Lights off',run(){h.r.dark=!h.r.dark;w.homes.click()}}}[at]
  const p=H.piece(h,a);return p?{label:'Move the '+p.P.name,run:()=>H.lift(h,p)}:null
 }
 function knock(h){
  const p=people.find(p=>p.id===h.id),[x,z]=h.r.rest,name=data.leads[h.id].name.split(' ')[0],in_=p.here&&Math.hypot(p.x-x,p.z-z)<9
  if(!in_)return w.toast('Nobody is at home');if(S.hour>=22.5||S.hour<6.5)return w.toast('No answer. '+name+' must be asleep')
  w.homes.open(h,9);say([[h.id,'It is open. Mind the step and come in.']])
 }
 function rest(){
  if(S.active)return w.toast('Finish what you started, then you can sleep')
  say([['you',night()?'Long day. The lake is quiet now.':'My own bed, for once.']],null,[{label:'Sleep until 07:00',run:()=>nap(7)},{label:'Lie down for two hours',run:()=>nap((S.hour+2)%24)},{label:'Lie down with the phone',run(){w.recline?.();phone.show()}},{label:'Not now'}])
 }
 function nap(hour){w.curtain(data.leads[S.who].name.split(' ')[0].toUpperCase(),()=>{sleep(hour);placePeople()})}
 function dress(){
  const L=WARDROBE[S.who];say([['you','What will it be today?']],null,[...L.map(([name,,own],i)=>own&&!S.items[own]?null:({label:name+(i===S.worn?'  ·  wearing it':''),run(){if(i===S.worn)return;S.worn=i;w.figure(S.who,i);pass(.1);daily.did('dress');w.toast(name+' on');save()}})).filter(Boolean),{label:'Close it'}])
 }
 // Trunks, boots, side boxes and cupboards are laid out next to the pack.
 function trunk(box=S.home.stash,name='Trunk',as='home'){bag.show({...HOLD[as],name,box,as})}
 const gloveOf=f=>f.glove||={},within=(a,p,r)=>Math.hypot(a.x-p.x,a.z-p.z)<r
 function places(){
  const a=w.avatar,o=[],h=w.homes.at(a);if(h?.id===S.who)o.push({name:'Trunk',box:S.home.stash,as:'home'},{name:'Kitchen shelf',box:S.home.pantry||={},as:'pantry'},{name:'Wardrobe',box:S.home.robe||={},as:'wardrobe'});if(Object.keys(daily.sack()).length)o.push({name:'Shopping bag',box:daily.sack(),kg:8,l:18,as:'sack'})
  for(const f of S.fleet){const v=w.byId(f.vid);if(!v)continue;const as=holdOf(v.userData);if(v===w.ride){if(as==='car')o.push({name:'Glove box',box:gloveOf(f),as:'glove'});continue}if(within(a,w.tail(v),1.9)||within(a,v.position,2.4))o.push({name:as==='car'?'Boot':as==='scooter'?'Under the seat':'Panniers',box:f.boot,as})}
  return o
 }
 const talking_=()=>calls.busy&&calls.call?.state!=='incoming'
 const bag=createKitbag({S,$,w,data,esc,save:()=>save(),say,dist,pass,places,phoning:()=>phone.open||talking_()||!!lens&&S.kit.hand!=='camera_',free:()=>on&&!talk&&!phone.open&&!talking_()&&!cyber.pahad.open&&!w.drafting()&&!lens&&!w.unwell(),
  beside:r=>people.find(p=>p.here&&!p.sit&&dist(p,w.avatar)<r)||people.find(p=>p.here&&dist(p,w.avatar)<r)||null,gift:(id,k)=>dealings.present(id,k),shared:(id,why)=>dealings.shared(id,why),home:()=>w.homes.at(w.avatar)?.id===S.who,
  charge(){const k=['bank','home','room','cafe','car'].find(k=>handset.canPlug(k));if(!k)return 'Nothing left in it to give';const off=S.os.plug===k;handset.plug(off?null:k);return off?'Unplugged.':'Charging. The telephone is at '+Math.round(S.os.bat)+'%.'},
  did:k=>daily.did(k),empty:o=>daily.empty(o),hung:v=>S.fleet.find(f=>f.vid===v?.userData.vid)?.hung,rainSuit:()=>WARDROBE[S.who].findIndex(q=>/raincoat/i.test(q[0])),suit(i){S.worn=i;w.figure(S.who,i)},address:()=>data.homes[S.who]?.address||data.homes[S.who]?.name||'a house in Nainital'})
 function cook(){
  say([['you','The gas is on. What shall I make?']],null,[{label:'A glass of tea',run(){pass(.2);w.heal(12);drank(S,12);daily.did('breakfast');w.toast('Ginger tea, strong and sweet');save()}},{label:'Dal and rice  '+inr(40),run(){if(!pay(40,'Groceries'))return;pass(.7);eat(50);daily.did('breakfast');w.toast('Better than the dhaba');save()}},...(S.home.pantry&&Object.keys(S.home.pantry).length?[{label:'Something from the shelf',run:()=>trunk(S.home.pantry,'Kitchen shelf','pantry')}]:[]),{label:'Turn it off'}])
 }
 // ---- interaction with whatever is within reach
 const opening=()=>story.available().find(m=>!m.giver&&!m.caller)
 // What a place in the world may ask of the game.
 // What a buyer would give today: a vehicle loses a little with every kilometre, land keeps its price.
 const worth=()=>({cars:S.fleet.filter(f=>f.kind==='own').reduce((n,f)=>{const v=w.byId(f.vid),L=LOT.find(l=>l.id===f.lot)||LOT.find(l=>l.model===f.lot),km=v?w.cond(v).km:20000;return n+Math.round((L?.buy||90000)*100*Math.max(.35,.92-km/160000)*(v?.6+.4*v.userData.integrity/100:.9))},0),land:S.plots.filter(h=>h.who===S.who&&h.how==='own').reduce((n,h)=>n+Math.round(h.paid*90)-(h.loan?.left||0),0)})
 const self=createPerson({S,$,esc,w:{figure:w.person,clearInput:w.clearInput,busy:()=>!!talk||cyber.pahad.open||w.drafting()||w.unwell(),people:()=>w.people?.()},get:()=>{const P=profile(S.who),home=data.homes.find(h=>h.home===S.who),o=w.homeDoor?.();return {leads:data.leads,characters:data.characters,plots:data.plots,missions:data.missions.length,nameOf,place:w.district(w.avatar),address:home?.address,home:home?.name,outfit:P.outfit,pack:packOf(S).name,load:burden(S),health:w.health,stamina:w.stamina,worth,pack_:()=>bag.show(),high}}})
 const high=p=>w.floorY(p.x,p.z)>200;let wantIn=3
 // Something wanted for a long time, and got.
 function wishes(dt){if((wantIn-=dt)>0||talk||S.active)return;wantIn=2;for(const g of reached(S,high)){S.body.stress=Math.max(0,S.body.stress-25);S.rel[g.who]=(S.rel[g.who]||0)+2;S.rep.town=Math.min(100,S.rep.town+1);w.tone(660,.12,880);w.toast('Done: '+g.name,5);phone.text(g.who,g.line);save()}}
 const daily=createDaily({S,w,data,save:()=>save(),say,people,dist,nameOf,inr,pay,pass,says:id=>SAYS[id],stage:id=>closeness(S,id),bond:id=>dealings.bond(id),shared:(id,why)=>dealings.shared(id,why),shelf:(p,i)=>shelf(S,p,i),sold:(p,i)=>take(S,p,i),restock(p,id){const k=S.stock[p.id];if(k?.day===S.day)k.back[id]=(k.back[id]||0)+1},
  checkout:(...a)=>handset.checkout(...a),refund(n,how,party,name){if(how==='phone')receive(S,{paise:Math.round(n*100),why:'Refund: '+name,party,cat:'other'});else commit(S,{paise:Math.round(n*100),why:'Refund: '+name,party})},company:()=>dealings.company.of,companyState:()=>dealings.company.state,text:(...a)=>phone.text(...a),ping:(t,x,who)=>handset.ping?.(t,x,who),home:()=>{const h=w.homes.of(S.who);return {x:h.r.door[0],z:h.r.door[1]}}})
 const hand=()=>({toast:w.toast,tone:w.tone,busy:!!S.active,wanted:w.wanted(),hour:S.hour,weather:S.weather,pay,say,board:w.board,scope:w.scope,sit:w.sit,day:S.day,get ticket(){return S.ticket},set ticket(t){S.ticket=t;save()},refund(n,why){commit(S,{paise:Math.round(n*100),why});save()},pass(h){pass(h);w.heal(8);save()},x:w.avatar.x,z:w.avatar.z,photos:S.phone.photos,give(id){S.items[id]=(S.items[id]||0)+1;save()},credit(id,n=1){S.rep.town+=n;S.credit[id]=S.day;save()},get shown(){return S.credit.shown},set shown(d){S.credit.shown=d;save()}})
 function reach(){
  if(!on||talk||phone.open||bag.open||showroom.open||cyber.pahad.open||w.drafting())return null
  if(lens==='clip'||lens==='long')return reel?(reel.long?{label:'Stop filming',run:cutReel}:null):{label:'Film a clip',run(){reel={t:0,frames:[],long:lens==='long'}}};if(lens==='selfie')return {label:'Take the selfie',run:photograph};if(lens)return {label:'Take the photo',run:photograph}
  if(w.ride||w.wet)return null
  const out=w.outing(hand());if(out!==undefined&&out?.d===undefined)return out
  const a=w.avatar,g=story.goal()
  if(w.seated)return cyber.atLap()||{label:'Stand up',run:()=>w.sit(null)}
  const own=household(a);if(own)return own
  const plot_=holdings.near(a);if(plot_)return plot_
  const deal=dealings.near(a);if(deal)return deal
  const left_=bag.near(a);if(left_)return left_
  const wall=handset.near(a);if(wall)return wall
  if(fuelling&&dist(a,fuelling.v.position)<7)return {label:'Stop the pump  ·  '+litres(fuelling.p.given).toFixed(2)+' L  ·  '+inr(fuelling.p.paise/100),run:settle}
  if(g?.type==='use'&&dist(a,where(g.at))<2.8)return {label:g.label,run:()=>story.used('use')}
  const by=life.near(a);if(by)return by
  const desk_=w.ride?null:threads.near(a)||cyber.near(a);if(desk_)return desk_
  const dig=soil()?.near(a);if(dig)return dig
  const old=w.ride?null:lore.near(a);if(old)return old
  const hurt=w.fallen();if(hurt&&!hurt.aid)return {label:'Help them',run:()=>help(hurt)}
  const first=opening();if(first&&dist(a,where('arrival'))<2.6)return {label:'Start the story: '+first.title,run:()=>start(first)}
  const lid=w.lifted;if(lid&&dist(a,w.nose(lid))<1.7)return {label:'Look over the engine',run:()=>inspect(lid)}
  let best=null,d=2.9
  for(const p of people)if(p.here&&dist(a,p)<d&&!dealings.company.is(p)){d=g?.type==='talk'&&g.npc===p.id?0:dist(a,p);best=p}
  if(best&&!(out&&out.d+.6<d))return {label:'Talk to '+best.name,run:()=>speak(best)}
  if(out)return out
  const used=first=>{for(const u of w.uses.concat(w.events.uses))if(!!u.first===first&&dist(a,u)<u.r){const label=typeof u.label==='function'?u.label(S.hour):u.label;if(label)return {label,run:()=>u.run(hand())}}return null}
  const at_=used(true);if(at_)return at_
  for(const p of shops){
   if(p.room.open){if(dist(a,p)<2.7&&(p.room.stall||w.roomAt(a.x,a.z)===p.room))return {label:p.kind==='offerings'?'Speak to the priest':p.ask?p.ask:p.kind==='tickets'?'Buy a zoo ticket':p.kind==='hotel'?'Ask at reception':p.kind==='garage'?'Speak to the mechanic':'Shop at '+p.name,run:()=>trade(p)}}
   else if(Math.hypot(a.x-p.room.door[0],a.z-p.room.door[1])<1.8)return {label:p.name+' is closed',run:()=>w.toast('Opens at '+clockText(p.opens))}
  }
  const nose=w.bonnetAt();if(nose)return {label:'Open the bonnet',run:()=>w.openBonnet(nose)}
  const last=used(false);if(last)return last;const with_=dealings.company.of;return with_&&dist(a,with_)<2.6?{label:'Talk to '+with_.name,run:()=>speak(with_)}:null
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
    const r=handset.way(a,to)||net.route(a,to,mode)
    // Ignore the road when it is a silly detour for somebody on foot.
    if(r&&(mode==='car'||r.length<direct*2.6+60))guide.path=r.points
   }
  }else guide.to={x:to.x,z:to.z} // a small move of the target needs no new route
  if(!guide.path)return {...guide,left:dist(a,to),next:guide.to}
  const p=progress(guide.path,a,ahead);if(p.gap>22)guideIn=Math.min(guideIn,.4)
  const tail=guide.path[guide.path.length-1]
  return {...guide,left:p.gap+p.left+Math.hypot(tail[0]-to.x,tail[1]-to.z),next:dist(a,to)<24?guide.to:p.next}
 }
 // People this person has become close to, for the small map.
 const mates=()=>on?people.filter(p=>p.here!==false&&p.g?.visible&&closeness(S,p.id)>=2):[]
 function markers(){
  if(!on)return []
  const first=opening(),out=story.available().filter(m=>m.giver).map(m=>{const p=people.find(p=>p.id===m.giver);return {x:p.x,z:p.z,color:'#ffd05e',text:'!',label:m.title}})
  if(first){const s=where('arrival');out.push({x:s.x,z:s.z,color:'#ffd05e',text:'!',label:first.title})}
  const t=target();if(t)out.push({x:t.x,z:t.z,color:'#ffbc5b',text:'',label:''})
  return out
 }
 // ---- saving
 function save(){
  if(!on||visiting)return
  if(fuelling)return settle() // settling pays and then saves
  const a=w.anchor()||w.avatar // out on the water or in the bus, the game resumes at the landing or the next stop
  S.player={x:a.x,z:a.z,up:w.sites().at?.storey||0,yaw:w.yaw,kind:w.kind(),slot:w.slot(),vid:w.vid()};S.health=w.health;S.folk=w.folk()
  S.vehicles=w.garage();S.land=soil()?.pack()??S.land;store(storage,S,album.pack)
 }
 const existing=load(storage)
 album.ready.then(ok=>{if(!ok)return;if(existing)album.hydrate(existing);album.hydrate(S);if(phone.open)phone.draw();album.tidy(Object.keys(storage).filter(k=>k.startsWith(KEY)).map(k=>storage[k]))})
 function menu(){
  slots()
  if(existing){const [name,what,when]=kept_();$('savedAt').innerHTML='<b>'+esc(name)+'</b>, '+esc(what)+'. '+esc(when)}
  w.screenMode('start')
 }
 const kept_=()=>{const s=existing,m=data.missions.find(m=>m.id===s.active?.id);return [data.leads[s.who].name,m?m.title:s.free?'open world':'between missions','Day '+s.day+', '+clockText(s.hour)+', '+inr(s.money)+(s.recovered?' (recovered copy)':'')]}
 // ---- how each of the four looks. Before a game is open the changes go into the saved one, and into the next new one.
 const taste=()=>{try{return JSON.parse(storage['naini.looks'])||{}}catch{return {}}},plain=(id,i)=>WARDROBE[id][i]&&!WARDROBE[id][i][2]?i:0
 const looks={
  raw:id=>{const s=on?S:existing;return (s?s.looks:taste())[id]},
  of(id){const s=on?S:existing,L=looks.raw(id)||{},o=s&&(id===s.who?s:s.people[id]),suit=o?o.worn||0:plain(id,L.worn||0);return {suit,colours:L.suits?.[suit]||[null,null,null],hair:L.hair??null}},
  person(id){const s=on?S:existing;return s?(id===s.who?s:s.people[id]):null},
  extras(id){const o=looks.person(id);return o?extrasOf(o,worn(o)):[]},
  toggle(id,k){const o=looks.person(id);if(!o||!(o.items[k]>0))return;if(GEAR[k])putOn(o,k);else{const m=(o.bag.on||={});m[k]=!m[k]}if(on)save();else store(storage,existing,album.pack)},
  has(id,item){const s=on?S:existing,o=s&&(id===s.who?s:s.people[id]);return !!(o?o.items:data.leads[id].items)?.[item]},
  set(id,v){
   const s=on?S:existing,o=s&&(id===s.who?s:s.people[id]),suit=v&&'suit'in v?v.suit:looks.of(id).suit,t=taste()
   for(const L of s?[s.looks,t]:[t]){if(v)(L[id]||={}).worn=suit;restyle(L,id,v)}
   if(v&&o)o.worn=suit;storage['naini.looks']=JSON.stringify(t)
   if(on){if(id===S.who)w.figure(S.who,S.worn);w.redress?.(id);save()}else if(existing)store(storage,existing,album.pack)
  }}
 const styled=()=>{const t=taste();return {looks:t,worn:plain('ayaan',t.ayaan?.worn||0)}}
 // Puts the saved game into the first empty slot, before a new one takes its place.
 function spare(){const n=SLOTS.find(n=>!storage[slotKey(n)]);if(!n||!storage[KEY])return false;try{storage[slotKey(n)]=storage[KEY];return !!peek(storage,n)}catch{return false}}
 // Slots kept by hand. Loading one starts the page again, so nothing of the old town is left standing.
 function slots(){
  const label=n=>{const s=peek(storage,n);return s?data.leads[s.who].name.split(' ')[0]+', day '+s.day+', '+clockText(s.hour)+', '+inr(s.money):'Empty'}
  $('keepSlots').innerHTML=SLOTS.map(n=>'<button data-keep="'+n+'"><b>Save '+n+'</b><span>'+esc(label(n))+'</span></button>').join('')
  const any=SLOTS.filter(n=>storage[slotKey(n)]);$('openSlots').innerHTML=any.map(n=>'<button data-open="'+n+'"><b>Load '+n+'</b><span>'+esc(peek(storage,n)?label(n):'Cannot be read')+'</span></button>').join('')
 }
 $('keepSlots').onclick=e=>{const n=+e.target.closest('button')?.dataset.keep;if(!n||!on)return;save();w.toast(keep(storage,n,S,album.pack)?'Saved in slot '+n:'There was no room to save');slots()}
 $('openSlots').onclick=e=>{const n=+e.target.closest('button')?.dataset.open;if(n)openSlot(n)}
 function openSlot(n){if(!peek(storage,n))return false;if(storage[KEY])storage[KEY+'.previous']=storage[KEY];on=false;storage[KEY]=storage[slotKey(n)];storage['naini.resume']='1';w.reload();return true}
 function newGame(){
  if(storage[KEY])storage[KEY+'.previous']=storage[KEY]
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh(),styled())
  on=true;soil()?.hydrate();w.figure(S.who);w.restore();belongings();begin(S);bag.reset();sky.set('clear');placePeople();start(data.missions[0]);w.screenMode('hud')
 }
 // What some people bring into the story with them. A vehicle stands at its owner's door from the first day, once and never again.
 function belongings(){
  if(!S.begun.length&&!S.vehicles.length)w.sweep() // a new game: nothing bought in the last one is still parked about
  for(const id of LEADS){
   const L=data.leads[id];if(!L.vehicles||S.begun.includes(id))continue
   const o=id===S.who?S:S.people[id]||=person(id),at=where(L.home);S.begun.push(id)
   for(const [model,color,name] of L.vehicles){
    const v=w.spawn(model,+color,at);if(!v)continue;const c=w.cond(v);c.fuel=Math.round(tank(model).cap*.62);c.km=model==='suv'?148200:23900;c.dirt=model==='suv'?.45:.2;for(const q of partsOf(model))c[q.id]=model==='suv'?.48:.82;if(model==='trail')c.hill=1
    o.fleet.push({vid:v.userData.vid,kind:'own',lot:model,name,deposit:0,fuel:.62,until:null,boot:model==='suv'?{towrope:1}:{},history:[{day:S.day,what:'Has been in the family for a while',km:Math.round(c.km)}]})
   }
  }
 }
 const person=id=>{const L=data.leads[id];return {...personal(),paise:(L.money-(L.bank||0))*100,bank:(L.bank||0)*100,items:{...L.items},unlocked:[...L.unlocked],worn:plain(id,S.looks?.[id]?.worn||0)}}
 // Straight into the town. The story can be started later from the bus stand or the journal.
 function freeRoam({who='ayaan',hour=10,weather='clear'}={}){
  if(storage[KEY])storage[KEY+'.previous']=storage[KEY]
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh(),styled(),{free:true,money:500,hour,weather,unlocked:['rest','taxi','parcel']});if(who!=='ayaan'){swap(S,who,person(who));S.unlocked=[...new Set([...S.unlocked,'rest','taxi','parcel'])]}
  on=true;soil()?.hydrate();w.figure(S.who);w.restore();belongings();begin(S);bag.reset();sky.set(weather);placePeople();w.screenMode('hud');w.toast('Free roam. The story waits at the bus stand',4);save()
 }
 // A visit: a clean town to look at, drive in or film. The game in hand is saved first, and nothing is written from here on.
 let visiting=false
 function visit(){const had=on;if(had)save();if(had||existing)storage['naini.resume']=had?'1':'';if(!storage['naini.resume'])delete storage['naini.resume'];visiting=true;Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh(),styled(),{free:true,money:5000,hour:10,unlocked:['rest']});on=true;soil()?.hydrate();w.figure(S.who);w.restore();belongings();begin(S);bag.reset();sky.set('clear');placePeople();w.screenMode('hud')}
 const real=()=>{if(!on)existing?resume():freeRoam();S.needs.on=true;w.screenMode('hud');save()}
 function resume(){
  Object.assign(S,existing);on=true;soil()?.hydrate();sky.set(S.weather)
  w.figure(S.who);w.setGarage(S.vehicles);belongings();begin(S);bag.reset();if(S.player){w.upstairs(S.player);w.travel(S.player.x,S.player.z)}else S.player={...where(data.leads[S.who].home),yaw:0};w.look(S.player.yaw);w.setHealth(S.health||100)
  if(S.player.kind)w.remount(S.player.slot,S.player.kind,S.player)
  if(S.active&&!story.current())S.active=null
  placePeople();w.setFolk(S.folk);w.screenMode('hud')
  if(S.active?.failed)events.fail(story.current(),S.active.failed)
  else if(!S.active)w.toast(leftOff(S,story.available()[0],goals(S).find(q=>!q.done)),5)
 }
 const happeningNow=()=>{const q=happening(S.day,S.hour,S.weather);return q.length?[q[0].name+' is on just now. Go and see.']:[]}
 // ---- journal
 function journal(){
  const m=story.current(),stars=S.rating.count?(S.rating.sum/S.rating.count).toFixed(1)+' ★':'No fares yet'
  const row=(a,b)=>'<li><span>'+esc(a)+'</span><b>'+esc(b)+'</b></li>'
  $('journalBody').innerHTML='<div><h2>'+(m?esc(m.title):'No active mission')+'</h2><p>'+esc(m?m.description||story.goal().text:story.available().some(x=>x.caller)?'Somebody has work for you. Answer the phone, or call them.':story.available().length?'Look for the gold ! on the map.':'You have finished every story mission so far. Dev has taxi and parcel work.')+'</p>'
   +(m?'<nav><button data-do="retry">Restart from checkpoint</button><button data-do="quit">Set aside</button></nav>':'<nav>'+story.available().filter(x=>!x.giver&&!x.caller).map(x=>'<button data-do="'+x.id+'">Start '+esc(x.title)+'</button>').join('')+(S.unlocked.includes('taxi')?'<button data-do="taxi">Take a taxi fare</button>':'')+(S.unlocked.includes('parcel')?'<button data-do="parcel">Take a parcel</button>':'')+'</nav>')
   +'<h2>Story</h2><ul>'+data.missions.filter(x=>x.lead===S.who).map(x=>row(x.title,S.done.includes(x.id)?'Complete':m===x?'In progress':x.requires.every(r=>S.done.includes(r))?'Available':'Locked')).join('')+'</ul></div>'
   +'<div><h2>You</h2><ul>'+row('Money',inr(S.money))+row('Town reputation',S.rep.town)+Object.entries(S.rep.districts).map(([d,n])=>row(d,n)).join('')+row('Driver rating',stars)+row('Places found',S.found.length)+'</ul><h2>Carrying</h2><ul>'+(Object.entries(S.items).map(([i,n])=>GEAR[i]?'<li><span>'+esc(data.items[i])+'<small> '+esc(GEAR[i].says)+'</small></span><button data-wear="'+i+'">'+(worn(S).includes(i)?'Take off':'Wear')+'</button></li>':row(data.items[i],n)).join('')||row('Nothing',''))+'</ul></div>'
 }
 $('journalBody').onclick=e=>{
  const on_=e.target.closest('button')?.dataset.wear;if(on_){dealings.gear(on_);return journal()}
  const k=e.target.closest('button')?.dataset.do;if(!k)return
  if(k==='retry'){w.screenMode('hud');retry()}else if(k==='quit'){w.screenMode('hud');quit()}else{const m=data.missions.find(m=>m.id===k);if(m){w.screenMode('hud');start(m)}else job(k)}
 }
 $('choices').onclick=e=>{const b=e.target.closest('button');if(b)next(+b.dataset.i)}
 $('act').onclick=act;$('phoneBtn').onclick=()=>phone.open?phone.hide():ringUp()
 $('continue2').onclick=resume
 // ---- per-step and per-frame work
 function tick(dt){
  if(!on){const p=w.preview?.();sky.update(p?.hour??9.6,p?.sky||'clear',dt,w.player.position,null,0);return}
  const a=w.avatar;S.played+=dt
  if(!talk){
   pass(dt/60)
   weatherIn-=dt;if(weatherIn<=0){weatherIn=150+Math.random()*200;S.weather=turn_()}
   story.tick({x:a.x,z:a.z,kind:w.kind(),speed:w.speed,hit:hits},dt,where);hits=0
   if(w.ride&&!w.ride.userData.integrity&&story.goal()?.vehicle===w.kind())story.fail('The vehicle is wrecked')
  }
  if(!talk)soil()?.tick(dt,a);dealings.tick(dt,a);cyber.tick(dt);bag.tick(dt);if(phone.open&&w.wet&&!w.ride)phone.hide();wishes(dt);threads.tick(dt);lore.tick(dt,a);film(dt);{const r=w.roomAt(a.x,a.z);daily.tick(dt,{rain:sky.now.rain,inside:!!r,ride:!!w.ride,lake:!!w.wet&&!w.vessel(),cover:w.covered?.()?1:bag.isOn('raincoat')?.8:0,sun:!night()&&S.weather==='clear',walk:w.speed_?.()>.4,run:w.speed_?.()>3?1:0,soft:w.soft?.(a.x,a.z),damp:w.damp?.()||0,air:r?20:S.weather==='snow'?-2:S.weather==='storm'?8:S.weather==='rain'?11:night()?7:S.hour<9?10:15,phone:phone.open,busy:phone.open||calls.busy||bag.open})}if(!visiting)holdings.tick(dt);handset.tick(dt,!S.active&&!talk&&!calls.busy&&!visiting&&!w.wanted());calls.tick(dt);if(calls.call?.state==='incoming'&&(calls.call.beat=(calls.call.beat??0)-dt)<0){calls.call.beat=2.4;w.tone(784,.18,784);w.tone(988,.4,988);w.buzz()}
  if(fuelling){const f=fuelling;f.p.tick(dt);if(f.p.done||dist(a,f.v.position)>7.5||Math.hypot(f.v.position.x-f.x,f.v.position.z-f.z)>.3)settle()}
  for(let i=oddJobs.length-1;i>=0;i--)if((oddJobs[i].t-=dt)<=0)oddJobs.splice(i,1)[0].run()
  if(!S.active&&!talk&&!phone.open&&!calls.busy&&!w.wanted()&&!w.ride&&handset.alive()&&(ringIn-=dt)<0){ringIn=200;const m=story.available().find(m=>m.caller&&presence(m.caller).answer);if(m)calls.ring(m.caller,{offer:m,missed:m.missed})}
  if((castIn-=dt)<0){castIn=2;for(const d of S.diary)if(d.state==='set'&&due(d)>2){d.state='missed';dealings.missed(d.who);phone.text(d.who,'I waited. Call me when you have time.');w.toast('You missed '+d.text.toLowerCase(),4)}if(!talk){placePeople();life.word()}}
  guideIn-=dt;saveIn-=dt;if(saveIn<=0&&!fuelling){saveIn=20;save()}
  for(const p of people){
   const d=dist(a,p);p.g.visible=!!p.here&&d<130
   if(!p.g.visible)continue
   if(dealings.company.is(p))continue
   if(p.walk&&talk?.with!==p&&walking(p,dt)){p.t+=dt*6;p.g.pose(p.t,.42,false,false,false);if(p.g.actor)p.g.actor.mood.sit=false;p.g.rotation.y=-p.turn;continue}
   p.t+=dt*1.5;p.g.pose(p.t,.018,false,false,false);if(p.g.actor)p.g.actor.mood.sit=p.sit
   const want=d<6&&!p.sit?Math.atan2(a.x-p.x,p.z-a.z):p.turn,now=-p.g.rotation.y
   p.g.rotation.y=-(now+Math.atan2(Math.sin(want-now),Math.cos(want-now))*Math.min(1,dt*5))
  }
  hours()
  for(const p of shops){
   const d=dist(a,p);p.g.visible=p.room.open&&d<26;if(d>60)p.asked=p.deal=false;if(!p.g.visible)continue
   p.t+=dt*1.5;p.g.pose(p.t,.018,false,false,false)
   const want=d<6?Math.atan2(a.x-p.x,p.z-a.z):p.turn,now=-p.g.rotation.y
   p.g.rotation.y=-(now+Math.atan2(Math.sin(want-now),Math.cos(want-now))*Math.min(1,dt*5))
  }
  sky.update(S.hour,S.weather,dt,w.player.position,w.ride,w.heading,w.roomAt(a.x,a.z)?.lamp,w.beam?.())
 }
 function ringUp(){if(w.wet&&!w.ride&&!phone.open)return w.toast('Not with wet hands. Get out of the water first',2.5);if(calls.call?.state==='incoming'){phone.show('call');calls.answer()}else phone.show()}
 // The player collapsed (`hurt`) or asked to be put back at Tallital.
 function down(hurt=false){calls.interrupt();cyber.pahad.close();lens=false;phone.hide();if(on&&hurt)life.admitted()
  if(on&&S.active&&!S.active.failed)story.fail('You were hurt')
 }
 function hud(){
  const g=story.goal(),t=on&&target(),r=reach(),A=S.active,R=on&&!A&&(dealings.card()||w.round())
  if(phone.open)phone.draw();{const n=phone.news()+(calls.call?.state==='incoming'?1:0);$('phoneBtn').hidden=!on;$('phoneBtn').classList.toggle('news',!!n)}
  $('money').textContent=inr(S.money);$('time').textContent=data.leads[S.who].name.split(' ')[0]+', '+clockText(S.hour)+', '+WEATHER[S.weather].label.toLowerCase()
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
 if(storage['naini.resume']&&existing){delete storage['naini.resume'];queueMicrotask(()=>resume())}
 return {
  S,story,net,sky,where,people,shops,reach,data,pay,tick,hud,act,next,lead,markers,journal,menu,looks,spare,savedGame:()=>existing,about:()=>existing?'You have a game with '+kept_()[0].split(' ')[0]+', '+kept_()[2].toLowerCase()+'.':'',keeps:()=>SLOTS.some(n=>storage[slotKey(n)]),newGame,freeRoam,resume,save,down,arrest,job,say,retry,
  visit,real,radioClock:h=>clockText(h??S.hour),radioNews:()=>{const b=happeningNow();return b},world:w,target,phone,handset,calls,life,dealings,cyber,holdings,threads,lore,get comfort(){const c=comfort(S,S.weather);return on?{tire:c.tire/pace(S),ride:(sky.now.grip<.9?c.ridewet:1)*able(S).grip}:{tire:1,ride:1}},able:(slope=0)=>able(S,{load:burden(S),slope}),phone_:news,struck:(n,how)=>on?bruise(S,n,how):n,saved(t){if(t)S.rep.town++;save()},switchTo,whereIs,inspect,settle,openSlot,slots,revive,presence,
  get fuelling(){return fuelling},get lens(){return lens},set lens(v){lens=v},
  hit(n){hits+=n},
  friends:mates,self,bag,showroom,trunk,beam:()=>w.beam?.(),key(code){if(cyber.pahad.open)return true;if(showroom.open)return showroom.key(code);if(bag.open)return bag.key(code);if(self.open)return self.key(code);if(!talk){if(on&&!phone.open&&!lens){if(code==='KeyB'){bag.show();return true}if(code==='KeyI'){self.show();return true}if(code==='KeyX'&&bag.away())return true;if(code==='KeyG'){bag.quick();return true}}if(phone.key(code))return true;if(code==='KeyP'&&on){if(lens)lens=false;else ringUp();return true}return false}if(/^Digit[1-9]$/.test(code))next(+code[5]-1);else if(code==='Backspace'&&talk.i<talk.lines.length-1)next(-2);else if(['KeyE','Enter','Space'].includes(code))next();return true},
  notify(I,s,phase){if(!on||visiting)return;const E=soil();if(phase==='tremor')return phone.text('works','A tremor was felt. Roads and walls are being looked at. Take care near steep banks.');const t={open:E.words(I)+'. '+shutFor(I)+'.',supplied:'Materials have reached '+s.road+'. The crew starts on the '+HAPPEN[I.kind].name.toLowerCase()+'.',done:s.road+' is open again. The new surface will need a season to darken.',reported:I.by==='resident'?'A resident has reported the '+HAPPEN[I.kind].name.toLowerCase()+' on '+s.road+'.':'Thank you. The '+HAPPEN[I.kind].name.toLowerCase()+' on '+s.road+' is in our book as '+I.id+'.'}[phase];if(t&&I.notes!==phase){I.notes=phase;phone.text('works',t[0].toUpperCase()+t.slice(1))}},
  photo(subject){keep_({...w.snap(),subject});w.tone(1500,.05,900);w.flash();save()},
  pass,commit,daily,trained(e){if(!e.reps)return;const b=body(S);b.water=Math.max(0,b.water-e.reps*.35);b.stress=Math.max(0,b.stress-Math.min(8,e.reps*.5));S.daily.sweat=Math.min(1,(S.daily.sweat||0)+e.reps*.02);const k=e.id;const best=(b.best||={})[k]||0;if(e.reps>best)b.best[k]=e.reps;w.toast(e.reps+' '+MOVES[k].name.toLowerCase()+(e.reps>best&&best?', your best yet':'')+(b.trained.n>=6?'. That is all a body learns in one day':''),3.5);save()},lock:()=>daily.lock(),enter:v=>!on||daily.enter(v),left(v){if(on)daily.left(v)},mounted(v){if(on)daily.mounted(v)},
  heard:(k,name)=>heard(S,k,name),unread:()=>Object.keys(S.phone.threads).reduce((n,id)=>n+unreadOf(S,id),0),refund(n,why){commit(S,{paise:Math.round(n*100),why});save()},
  get on(){return on},get talking(){return !!talk||phone.open||bag.open||showroom.open||self.open||cyber.pahad.open||w.drafting()},get talk(){return talk},get grip(){return on?sky.now.grip:1},get rain(){return on?sky.now.rain:0},
  get quiet(){return on&&(sky.now.rain>.3||S.hour<6.5||S.hour>21.5)},get locked(){return on&&!!S.active}
 }
}
