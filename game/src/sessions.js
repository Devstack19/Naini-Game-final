// Other ways to spend time in the town. Each one is a visit: the saved game is put away first and comes back untouched, so nothing
// earned, spent, driven or photographed here can reach it. The one exception is "Real life", which is the ordinary game with needs on.
import {along,lengthOf,fly,lens} from './film.js'
const {round,max,min,abs,hypot,floor}=Math
export const MODES=[
 {id:'real',name:'Real life',text:'Work, friends, a home, meals and sleep. Hunger and tiredness count. This is your own game and it is saved.'},
 {id:'tour',name:'Visit the town',text:'See every landmark at your own pace, in any light and weather. No police, no fighting, no money. Nothing is saved.'},
 {id:'drive',name:'Driving',text:'Choose a vehicle, a road and the weather. Best times are kept on this device. Your saved game is not touched.'},
 {id:'film',name:'Film maker',text:'A flying camera with lenses, key frames and real pictures of the game. Your saved game is not touched.'}]
export const LIGHT=[['Dawn',6.2],['Morning',9.5],['Noon',12.5],['Evening',17.6],['Dusk',18.5],['Night',21]],SKIES=['clear','cloudy','mist','rain','storm','fog','snow']
// ---- the sums of a drive
export const newTrip=(goal,left)=>({goal,plan:left,t:0,m:0,top:0,knocks:0,hard:0,fuel:0,was:0,jerk:0})
export function log(T,{speed,dt,knocked=0,used=0}){T.t+=dt;T.m+=abs(speed)*dt;T.top=max(T.top,abs(speed));T.fuel+=used;if(knocked)T.knocks++;const a=(speed-T.was)/dt;if(a<-6.5&&T.jerk<=0){T.hard++;T.jerk=1.5}T.jerk-=dt;T.was=speed;return T}
export const marks=T=>max(0,round(100-T.knocks*12-T.hard*5-max(0,T.t/max(1,T.plan/7.5)-1)*40))
export const EXERCISES=[{id:'route',name:'Drive to a place'},{id:'stop',name:'Emergency stop',text:'Reach 45 km/h, then stop as short as you can.'},{id:'hill',name:'Hill start',text:'Pull away up the slope without rolling back.'}]
export function createSessions(w){
 const {$,esc,inr:_,S,sky,clock}=w;let mode='',P=$('session'),rows=[],page='',tour={i:0,guided:false,t:0},film=null,trip=null,ex=null,busy=false
 const opt=(label,run,sub='',on)=>({label,run,sub,on})
 function draw(){
  if(globalThis.document?.body?.dataset)document.body.dataset.mode=mode;if(!P)return;P.hidden=!mode||busy;if(!mode)return;const v=pages[page]();rows=v.rows;P.innerHTML='<h2>'+esc(v.title)+'</h2>'+(v.text?'<p>'+esc(v.text)+'</p>':'')+(v.note?'<small>'+esc(v.note)+'</small>':'')+'<div>'+rows.map((r,i)=>'<button data-i="'+i+'"'+(r.on?' class="main"':'')+'>'+esc(r.label)+(r.sub?'<i>'+esc(r.sub)+'</i>':'')+'</button>').join('')+'</div>'
 }
 if(P)P.onclick=e=>{const r=rows[+e.target.closest('button')?.dataset.i];if(r?.run){r.run();draw()}}
 const go=p=>()=>{page=p},press=re=>{const r=rows.find(r=>re.test(r.label));if(r){r.run();draw()}return !!r}
 const sky_=()=>({title:'Light and weather',text:clock(S.hour)+' · '+sky.now.label,rows:[...LIGHT.map(([n,h])=>opt(n,()=>{S.hour=h},'',abs(S.hour-h)<.3)),opt('An hour later',()=>{S.hour=(S.hour+1)%24}),...SKIES.map(k=>opt(k[0].toUpperCase()+k.slice(1),()=>{S.weather=k;sky.set(k)},'',S.weather===k)),opt('Back',go(mode))]})
 // ---- the tour
 const place=()=>w.guide[tour.i]
 function visit(i){tour.i=(i+w.guide.length)%w.guide.length;tour.t=0;const g=place();w.travel(g.x,g.z);if(tour.guided)w.orbit(g);if(tour.aloud)read()}
 function read(){try{const V=globalThis.speechSynthesis;if(!V)return w.toast('This device has no reading voice');V.cancel();const u=new SpeechSynthesisUtterance(place().name+'. '+place().text);u.rate=.95;V.speak(u)}catch{}}
 // ---- driving
 const best=()=>{try{return JSON.parse(w.storage['naini.drive'])||{}}catch{return {}}},keep=(id,v,less)=>{const b=best();if(b[id]==null||(less?v<b[id]:v>b[id])){b[id]=v;w.storage['naini.drive']=JSON.stringify(b);return true}return false}
 let car='sedan',goal=null
 function begin(id){
  const L=w.cars.find(c=>c[0]===car),spot=id==='hill'?w.slope():id==='stop'?w.straight():w.start();if(!spot)return w.toast('No free road for that just now');ex={id,phase:0,low:0,dx:spot.dx,dz:spot.dz};trip=null
  w.drive(L[0],L[2],spot);if(id==='route'){goal=goal||w.guide[4];w.mark(goal);const r=w.net().route(w.avatar,goal,'car');if(!r)return w.toast('No road goes there for this vehicle');trip=newTrip(goal,r.length)}
  else trip=newTrip(null,300);ex.at={...w.avatar};page='driving';w.toast(id==='route'?'Drive to '+goal.name:EXERCISES.find(e=>e.id===id).text,5)
 }
 function finish(score,text,id,less){const record=keep(id,score,less);ex=null;w.mark(null);pages.result=()=>({title:record?'A personal best':'Done',text,rows:[opt('Again',()=>begin(pages.result.id)),opt('Choose another',go('drive'),'',true),opt('Leave',leave)]});pages.result.id=id.split('.')[0];page='result';draw()}
 function driving(dt){
  if(!ex||!trip)return;const v=w.speed;if(!w.ride){if(ex.id!=='route'&&(ex.off=(ex.off||0)+dt)>3){ex=null;page='drive';draw()}return}
  log(trip,{speed:v,dt,knocked:w.integrity()<(trip.ok??100)-1,used:0});trip.ok=w.integrity()
  if(ex.id==='route'&&hypot(w.avatar.x-goal.x,w.avatar.z-goal.z)<(goal.reach||26)&&abs(v)<1){const n=marks(trip);finish(n,round(trip.m)+' m in '+floor(trip.t/60)+' min '+round(trip.t%60)+' s, '+round(trip.m/trip.t*3.6)+' km/h on average, '+round(trip.top*3.6)+' at most. '+trip.knocks+' knocks, '+trip.hard+' hard stops. '+n+' marks of 100.','route.'+goal.name+'.'+car)}
  if(ex?.id==='stop'){if(!ex.phase&&v>12.5){ex.phase=1;w.toast('Now. Stop!',2);w.beep();ex.from=null}else if(ex.phase===1){if(!ex.from&&v<12){ex.from={...w.avatar}}if(ex.from&&abs(v)<.3){const m=+hypot(w.avatar.x-ex.from.x,w.avatar.z-ex.from.z).toFixed(1);finish(m,'Stopped in '+m+' metres on a '+(sky.now.grip<.9?'slippery':'dry')+' road.','stop.'+car+'.'+S.weather,true)}}}
  if(ex?.id==='hill'){const up=(w.avatar.x-ex.at.x)*ex.dx+(w.avatar.z-ex.at.z)*ex.dz;ex.low=min(ex.low,up);if(up>14){const m=+max(0,-ex.low).toFixed(2);finish(m,m<.3?'Away without rolling back.':'Rolled back '+m+' metres first.','hill.'+car,true)}}
 }
 // ---- film
 const guides=['None','Thirds','Centre','Cinema bars'],SPAN=[2,4,8]
 function key(){film.keys.push({at:film.keys.length?lengthOf(film.keys)+SPAN[film.span]:0,p:[...film.c.p],yaw:film.c.yaw,pitch:film.c.pitch,mm:film.mm,focus:film.focus});w.toast('Key '+film.keys.length+' at '+lengthOf(film.keys)+' s',1.6)}
 function play(rec){if(film.keys.length<2)return w.toast('Set at least two keys first');film.t=0;film.playing=true;if(rec)film.rec=w.record();busy=!!rec;draw()}
 function stopPlay(){film.playing=false;busy=false;if(film.rec){film.rec.stop();film.rec=null;w.toast('The film was saved with your downloads',4)}draw()}
 const pages={
  menu:()=>({title:'',rows:[]}),
  tour:()=>{const g=place();return {title:g.name,text:g.text,note:'Written from general knowledge of the town and the open map. Not checked on the spot, and not for finding your way in the real Nainital.',rows:[opt('Next place',()=>visit(tour.i+1),'',true),opt('Place before',()=>visit(tour.i-1)),opt(tour.guided?'Walk by myself':'Guide me',()=>{tour.guided=!tour.guided;tour.t=0;tour.guided?w.orbit(place()):w.orbit(null)}),opt('All places',go('places')),opt('Light and weather',go('sky')),opt(tour.aloud?'Stop reading aloud':'Read aloud',()=>{tour.aloud=!tour.aloud;tour.aloud?read():globalThis.speechSynthesis?.cancel()}),opt('Leave',leave)]}},
  places:()=>({title:'All places',rows:[...w.guide.map((g,i)=>opt(g.name,()=>{visit(i);page='tour'},'',i===tour.i)),opt('Back',go('tour'))]}),
  sky:sky_,
  drive:()=>({title:'Driving',text:w.cars.find(c=>c[0]===car)[1]+(goal?' to '+goal.name:''),rows:[...EXERCISES.map(e=>opt(e.name,()=>begin(e.id),(b=>b==null?'':'Best '+b)(best()[e.id==='route'?'route.'+(goal||w.guide[4]).name+'.'+car:e.id==='stop'?'stop.'+car+'.'+S.weather:'hill.'+car]),e.id==='route')),opt('Vehicle: '+w.cars.find(c=>c[0]===car)[1],()=>{car=w.cars[(w.cars.findIndex(c=>c[0]===car)+1)%w.cars.length][0]}),opt('Where to: '+(goal||w.guide[4]).name,go('goals')),opt('Light and weather',go('sky')),opt('Leave',leave)]}),
  goals:()=>({title:'Where to',rows:[...w.guide.map(g=>opt(g.name,()=>{goal=g;page='drive'},'',g===goal)),opt('Back',go('drive'))]}),
  driving:()=>({title:ex?.id==='route'?'To '+goal.name:EXERCISES.find(e=>e.id===ex?.id)?.name||'',text:'',rows:[opt('Start over',()=>begin(ex.id)),opt('Stop',()=>{ex=null;w.mark(null);page='drive'})]}),
  result:()=>pages.drive(),
  film:()=>({title:'Film maker',text:round(film.mm)+' mm · f/'+film.f+' · focus '+film.focus.toFixed(0)+' m · '+film.keys.length+' keys',note:'W A S D fly, Space up, Ctrl down, Shift fast, mouse looks. Hide this panel with H.',rows:[opt('Set a key',key,'',true),opt('Play',()=>play(false)),opt('Film it',()=>play(true)),opt('Take a picture',()=>w.still()),opt('Undo a key',()=>film.keys.pop()),opt('Time between keys: '+SPAN[film.span]+' s',()=>{film.span=(film.span+1)%3}),
   opt('Longer lens',()=>{film.mm=min(135,film.mm*1.3)}),opt('Wider lens',()=>{film.mm=max(16,film.mm/1.3)}),opt('Blur: '+(film.f>=22?'off':'f/'+film.f),()=>{film.f={22:8,8:2.8,2.8:1.4,1.4:22}[film.f]}),opt('Focus on what is ahead',()=>{film.focus=w.ahead()}),opt('Brighter',()=>{film.ev=min(2,film.ev+.25)},film.ev.toFixed(2)),opt('Darker',()=>{film.ev=max(.4,film.ev-.25)}),opt('Guides: '+guides[film.guide],()=>{film.guide=(film.guide+1)%4;w.frame(film.guide)}),opt(film.still?'Let time run':'Hold time still',()=>{film.still=!film.still}),opt('Come to the camera',()=>{w.place(film.c.p[0],film.c.p[2])},'moves the person'),opt('Light and weather',go('sky')),opt('Leave',leave)]})
 }
 function start(id){
  if(!MODES.some(m=>m.id===id))return false;if(id==='real'){w.real();return true}
  w.aside();mode=page=id;w.sandbox(true);S.free=true;if(id==='tour'){tour.i=0;visit(0)}
  if(id==='film'){const a=w.avatar;film={c:{p:[a.x-4,w.floorY(a.x-4,a.z+4)+1.9,a.z+4],v:[0,0,0],yaw:.6,pitch:-.04},mm:35,f:22,focus:8,ev:1,keys:[],span:1,guide:0,t:0}}
  draw();return true
 }
 function leave(){globalThis.speechSynthesis?.cancel();w.frame(0);w.done()}
 return {MODES,start,leave,press,draw,get mode(){return mode},get film(){return film},get trip(){return trip},get rows(){return rows},get page(){return page},get exercise(){return ex},set goal(g){goal=g},hide(){busy=!busy;draw();return true},key:()=>key(),play,
  update(dt){
   if(!mode)return;if(mode==='tour'&&tour.guided&&(tour.t+=dt)>16){visit(tour.i+1);draw()}if(mode==='drive')driving(dt)
  },
  // The camera for this frame, or nothing when the usual one is fine.
  shot(dt,input){
   if(mode!=='film')return null;if(film.playing){film.t+=dt;const q=along(film.keys,film.t);if(film.t>=lengthOf(film.keys)+.25)stopPlay();return {...q,fov:lens(q.mm),iris:film.f<22?1/film.f:0,ev:film.ev}}
   fly(film.c,input,dt,{floor:w.floorY,home:w.avatar});film.c.yaw+=input.yaw||0;film.c.pitch=max(-1.4,min(1.4,film.c.pitch-(input.pitch||0)));return {p:film.c.p,yaw:film.c.yaw,pitch:film.c.pitch,fov:lens(film.mm),focus:film.focus,iris:film.f<22?1/film.f:0,ev:film.ev}
  }}
}
