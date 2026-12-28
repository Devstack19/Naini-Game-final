// The law. Crimes that somebody sees are reported, and the more there are the more of the Uttarakhand Police turn out:
// constables on foot, then cars, then armed officers and roadblocks. Break their line of sight for long enough and the search ends.
import {drive,place,newState} from './drive.js'
import {progress} from './routes.js'
const {sin,cos,hypot,PI,abs,min,max,atan2,random,exp,sign}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,delta=(a,b)=>atan2(sin(b-a),cos(b-a)),pick=l=>l[random()*l.length|0]
const STEPS=[1,2,3.6,5.6,8.2],FORCE=[[0,0],[2,1],[2,2],[3,3],[4,4],[6,5]],HIDE=[0,13,20,30,42,56]
export const FINES=[0,300,600,1200,2500,5000]
const SAY={
 stop:['Ruko! Police!','Haath upar!','Wahin ruk jao!','Police! Ruko warna goli chalegi!','Bhaagna mat!'],
 hunt:['Kahan gaya?','Idhar dekho!','Control, suspect dikhai nahi de raha.','Aas paas hi hoga.','Gali check karo!'],
 near:['Pakdo isko!','Gher lo!','Bach ke kahan jayega?'],
 shoot:['Goli chalao!','Fire!','Cover lo!'],
 beat:['Namaste sir.','Side mein chaliye please.','No parking here, bhaiya.','Seat belt lagaiye.','Move along, please.']
}
export function createPolice(w,{officers=8,cars=4}={}){
 const S={heat:0,stars:0,last:{x:0,z:0},hide:0,seen:false,cuff:0,armed:0,calls:[],since:0,busted:0,on:true},dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),me=()=>w.avatar(),town=w.town
 const force=Array.from({length:officers},(_,i)=>{const p=town.enlist(w.human(i%4===3?'policewoman':'police'),'police');p.duty='off';p.brain=brain;return p})
 const fleet=Array.from({length:cars},()=>{const g=w.cruiser();g.visible=false;const s=newState();s.of=g;g.state=s;return {g,s,mode:'off',crew:[],route:null,think:0,stuck:0,back:0,tries:0}})
 const posts=w.posts.map(([x,z,h])=>({...w.verge(x,z),h,p:null}))
 let clock=0,callIn=0,footIn=0,carIn=0,seenAt=-99,blockIn=8
 const star=()=>{let n=0;while(n<5&&S.heat>=STEPS[n])n++;return n}
 // ---- sight
 function sees(p,a,r=62){
  const dx=a.x-p.x,dz=a.z-p.z,d=hypot(dx,dz);if(d>r)return false;if(d<3)return true
  const y0=w.floorY(p.x,p.z)+1.6,y1=w.floorY(a.x,a.z)+1.2
  for(let t=1.2;t<d-.8;t+=1.15){const x=p.x+dx*t/d,z=p.z+dz*t/d,h=mix(y0,y1,t/d)-w.floorY(x,z);if(h<0||h<9&&w.obstacle(x,z,.04,false,h))return false}
  return true
 }
 // ---- crime
 function crime(kind,heat,at=me()){
  if(!S.on||w.pardon())return
  const officer=force.some(p=>p.on&&!p.rag&&p.hp>0&&dist(p,at)<48&&(p.sees||sees(p,at,48)));if(kind==='shots')S.armed=26
  if(S.stars||officer){raise(heat);return}
  const eye=town.folk.find(p=>p.on&&!p.role&&p.hp>0&&!p.rag&&dist(p,at)<(kind==='shots'?60:34));if(eye)S.calls.push({heat,t:2.5+random()*3,at:{x:at.x,z:at.z},by:eye})
 }
 function raise(heat){const was=S.stars;S.heat=min(10,S.heat+heat);S.stars=max(S.stars,star());if(S.stars>was){S.last={...me()};seenAt=clock;S.hide=0;if(!was){S.since=clock;footIn=1.2;carIn=3.5;w.notice('police')}w.alert(S.stars)}}
 function clear(quiet=false){const had=S.stars;S.heat=S.stars=0;S.calls.length=0;S.hide=S.cuff=S.armed=0;for(const c of fleet)if(c.mode!=='off')c.leave=true;for(const p of force)p.gun=false;if(had&&!quiet)w.notice('lost')}
 // ---- turning out
 function spare(){return force.find(p=>!p.on&&!p.car)||force.find(p=>p.on&&p.duty==='off'&&!p.car&&w.hidden(p.x,p.z)&&dist(p,me())>40)}
 function ready(p){Object.assign(p,{hp:100,rag:null,rest:0,rising:0,panic:0,plan:[],act:null,down:0,sees:false,think:random()*.3,route:null,routeIn:0,fire:1+random(),swing:0,talkIn:1+random()*4,told:false,sit:null,clip:null})}
 function sendFoot(){
  const a=S.last,p=spare();if(!p)return;for(let k=0;k<26;k++){const r=30+random()*42,t=random()*PI*2,q=w.safe(a.x+cos(t)*r,a.z+sin(t)*r);if(dist(q,me())<24||!w.hidden(q.x,q.z)||w.roomAt(q.x,q.z))continue;if(p.on)town.rest(p);ready(p);town.put(p,q.x,q.z,atan2(a.x-q.x,q.z-a.z));p.duty='chase';return true}
 }
 function lineUp(c,near,far,behind=true){ // a stretch of road out of sight to come from
  const net=w.net(),a=me(),L=net.edges.filter(e=>{if(e.w<2.1||e.d<5||!net.main.car.has(e.a))return false;const q=net.nodes[e.a],d=dist(q,a);return d>near&&d<far})
  for(let k=0;k<30&&L.length;k++){const e=pick(L),n=net.nodes[e.a],m=net.nodes[e.b],x=(n.x+m.x)/2,z=(n.z+m.z)/2;if(!w.hidden(x,z)&&dist({x,z},a)<190||w.vehicleAt(x,z,4,c.g))continue;const r=net.route({x,z},a,'car');if(!r||r.length>far*2.6)continue;const p=progress(r.points,{x,z},10).next;return {x,z,h:atan2(p.x-x,z-p.z)}}
 }
 function sendCar(){
  const c=fleet.find(c=>c.mode==='off');if(!c)return;const crew=[];for(const p of force)if(crew.length<2&&(!p.on||p.duty==='off'&&w.hidden(p.x,p.z))&&!p.car)crew.push(p);if(!crew.length)return
  const at=lineUp(c,85,230);if(!at)return;for(const p of crew){if(p.on)town.rest(p);ready(p);p.car=c;p.duty='ride'}
  place(c.s,'car',at.x,at.z,at.h,9,w.floorY);c.s.of=c.g;Object.assign(c,{mode:'chase',crew,route:null,think:0,stuck:0,back:0,tries:0,leave:false,out:0});c.g.visible=true;c.g.userData.push=c.g.userData.down=null;c.g.userData.integrity=100;c.g.taken=false;pose(c);return true
 }
 function roadblock(){
  const net=w.net(),a=me(),h=w.heading();const free=fleet.filter(c=>c.mode==='off');if(!free.length)return
  let q=net.snap(a.x,a.z);if(!q)return;let n=cos(delta(atan2(net.nodes[q.e.b].x-net.nodes[q.e.a].x,net.nodes[q.e.a].z-net.nodes[q.e.b].z),h))>0?q.e.b:q.e.a,e=q.e,len=dist(net.nodes[n],a);while(len<130){const out=net.nodes[n].out.filter(o=>o!==e&&o.w>=2.1);if(!out.length)return;e=pick(out);n=e.a===n?e.b:e.a;len+=e.d}
  const A=net.nodes[e.a],B=net.nodes[e.b],x=(A.x+B.x)/2,z=(A.z+B.z)/2,dir=atan2(B.x-A.x,A.z-B.z);if(!w.hidden(x,z)&&len<170||w.vehicleAt(x,z,5))return
  const two=e.w>2.6&&free.length>1?2:1;for(let i=0;i<two;i++){const c=free[i],o=two>1?(i?1.9:-1.9):0,X=x+cos(dir)*o,Z=z+sin(dir)*o;place(c.s,'car',X,Z,dir+PI/2+(i?.25:-.2),0,w.floorY);c.s.of=c.g;Object.assign(c,{mode:'block',crew:[],leave:false,out:0,till:clock+45});c.g.visible=true;c.g.userData.push=null;c.g.userData.integrity=100;c.g.taken=false;pose(c)
   const p=spare();if(p){ready(p);const k=delta(dir,atan2(a.x-x,z-a.z)),side=cos(k)>0?-1:1;town.put(p,X+sin(dir)*2.3*side,Z-cos(dir)*2.3*side,dir+(side>0?PI:0));p.duty='chase';p.hold=0;p.guard=clock+20}}
 }
 // ---- officers on foot
 // Where to put the next steps when a vehicle stands in the way: along its side or across its end, never into it.
 const frame=(g,x,z)=>{const c=cos(g.rotation.y),n=sin(g.rotation.y),u=x-g.position.x,b=z-g.position.z;return [u*c-b*n,u*n+b*c]},out_=(g,l,k)=>{const c=cos(g.rotation.y),n=sin(g.rotation.y);return {x:g.position.x+l*c+k*n,z:g.position.z-l*n+k*c}},size=g=>g.userData.half||(g.userData.bike?[.35,1]:[.96,2.14])
 function round(p,t){
  const D=dist(p,t);let g=null;for(let s=.3;s<min(D,2.6)&&!g;s+=.3)g=w.vehicleAt(p.x+(t.x-p.x)/D*s,p.z+(t.z-p.z)/D*s,.26);if(!g)return t
  const [hw,hl]=size(g),H=hw+.5,E=hl+.55,[l,k]=frame(g,p.x,p.z),[tl,tk]=frame(g,t.x,t.z)
  if(abs(k)>hl+.24){const s=(abs(tl)>hw?sign(tl):sign(l)||1)*(p.flip?-1:1);return l*s>=H-.2?out_(g,s*H,clamp(tk,-E,E)):out_(g,s*H,sign(k)*E)}
  const s=sign(l)||1;if(tl*s>hw)return out_(g,s*H,clamp(tk,-E,E));return out_(g,s*H,abs(k-E)+abs(tk-E)<abs(k+E)+abs(tk+E)?E:-E)
 }
 function brain(p,dt,a){
  if(p.climb){p.climb.t+=dt;const m=p.g.actor?.mood,e=p.climb.m.update(dt);if(m)m.board=e?null:p.climb.m.pose;if(e)p.climb=null;p.v=0;return true}
 p.think-=dt;if(p.think<=0){p.think=.22+random()*.1;p.sees=S.stars>0&&!w.indoors()&&sees(p,a)}
  if(p.sees){seenAt=clock;S.last.x=a.x;S.last.z=a.z}
  p.gun=false;p.talkIn-=dt;if(p.swing>0)p.swing-=dt
  if(!S.stars){if(p.beat)return beat(p,dt,a);if(p.duty!=='off'){p.duty='off';p.route=null;town.relocate(p)}p.look=null;town.stroll(p,1.35,dt);return true}
  p.duty='chase';p.clip=null;const ride=w.ride(),v=w.speed(),d=dist(p,a),armed=S.stars>=3||S.armed>0
  if(p.talkIn<0){p.talkIn=3+random()*5;if(d<30)w.say(p,pick(p.sees?armed&&d<25&&random()<.5?SAY.shoot:d<9?SAY.near:SAY.stop:SAY.hunt))}
  // Back to the car when the chase leaves on wheels.
  if(p.car&&ride&&d>16&&p.car.mode==='out'&&!p.car.g.taken){const c=p.car,q=door(c,p);if(town.walk(p,q.x,q.z,5.4,dt,.5)||dist(p,q)<.8)climbIn(p);return true}
  if(p.sees&&armed&&d<(ride?46:34)&&d>2.6&&w.alive()){ // take aim, and fire when it is steady
   p.look=a;p.gun=true;if(d>17&&!(p.guard>clock)&&!ride)town.walk(p,a.x,a.z,2.1,dt,14);else town.face(p,atan2(a.x-p.x,p.z-a.z),dt,7)
   p.fire-=dt;if(p.fire<=0&&abs(delta(p.h,atan2(a.x-p.x,p.z-a.z)))<.2){p.fire=S.stars>=5?.28+random()*.5:.6+random()*1.1;const move=ride?abs(v)*.6:w.pace(),hit=random()<clamp((S.stars>=4?.62:.46)-d*.010-move*.045,.06,.7);w.fired(p,hit,S.stars>=4?11:8)}
   return true
  }
  if(d<1.65&&p.sees&&!w.wet()){
   town.face(p,atan2(a.x-p.x,p.z-a.z),dt,9);p.look=a;const still=ride?abs(v)<1.2:w.pace()<1.4&&!w.aiming();if(still&&S.stars<4||S.cuff>.6){S.cuff+=dt;p.clip='use_';if(S.cuff>1.25&&!S.busted){S.busted=.01;w.busted(S.stars)}}else if(p.swing<=0&&!ride){p.swing=1.05+random()*.5;w.baton(p)}
   return true
  }
  const goal=p.sees?a:S.last,D=dist(p,goal);if(p.guard>clock)return town.face(p,atan2(a.x-p.x,p.z-a.z),dt,5),true
  if(!p.sees&&D<4){ // look around where they were last seen
   if(!p.poke||dist(p,p.poke)<1||p.stuck>1.5){const t=random()*PI*2,r=6+random()*16,q=w.safe(S.last.x+cos(t)*r,S.last.z+sin(t)*r);p.poke=q;p.stuck=0}town.walk(p,p.poke.x,p.poke.z,2.4,dt,.6);return true}
  p.routeIn-=dt;if(p.sees&&d<26||D<7)p.route=null;else if(p.routeIn<=0){p.routeIn=2.4+random();const r=w.net().route(p,goal,'foot');p.route=r&&r.length<D*2.4+30?r.points:null}
  let to=goal,close=.9;if(p.route){const q=progress(p.route,p,3.2);to=q.left<3?goal:q.next}
  // A car that has stopped is approached at a door: its ends are too far from whoever sits in it.
  if(p.sees&&ride&&d<9&&abs(v)<3){const l=frame(ride,p.x,p.z)[0];to=out_(ride,(sign(l)||1)*(size(ride)[0]+.42),0);close=.2}
  const step=round(p,to);town.walk(p,step.x,step.z,min(6.1,4.7+S.stars*.22+(p.i%3)*.2),dt,step===to?close:.2);if(p.stuck>1.2){p.stuck=0;p.flip=!p.flip;p.routeIn=0;const q=w.safe(p.x+(random()-.5)*3,p.z+(random()-.5)*3);p.poke=q}
  p.look=p.sees?a:null;return true
 }
 function beat(p,dt,a){
  const b=p.beat
  // Asked to make way, a constable does, then goes back to the post.
  if(p.dodge>0){p.dodge-=dt;const x=p.x+p.dx*2*dt,z=p.z+p.dz*2*dt;if(town.free(p,x,z)){p.x=x;p.z=z}if(p.dodge<=0)p.slow=0;return true}
  if(dist(p,b)>.6){town.walk(p,b.x,b.z,1.4,dt,.3);p.clip=null;return true}
  town.face(p,b.h+sin(clock*.13+p.i)*.7,dt,1.6);p.clip=(clock*.05+p.i)%2<1?'stand':'fold';const d=dist(p,a);p.look=d<5?a:null
  if(d<3.2&&p.talkIn<0){p.talkIn=14;w.say(p,pick(SAY.beat))}
  // Somebody waving a pistol about is noticed at once.
  if(w.aiming()&&d<30&&sees(p,a)){S.armed=20;raise(1)}
  return true
 }
 // ---- cars
 const door=(c,p)=>{const k=c.crew.indexOf(p)===0?1:-1,h=c.s.h;return {x:c.s.x+cos(h)*k*1.5+sin(h)*.1,z:c.s.z+sin(h)*k*1.5-cos(h)*.1}}
 function climbIn(p){const c=p.car;p.on=false;p.g.visible=false;p.duty='ride';c.aboard=c.crew.filter(q=>q.duty==='ride').length}
 function pose(c){const g=c.g,s=c.s;g.position.set(s.x,s.y,s.z);g.rotation.order='YXZ';g.rotation.set(s.pitch,-s.h,s.roll);g.v=s.u||0;g.face=s.h}
 function deploy(c){
  c.mode='out';c.out=clock;for(const p of c.crew){if(p.hp<=0)continue;const q=door(c,p),at=w.obstacle(q.x,q.z,.3)?w.safe(q.x,q.z):q;ready(p);town.put(p,at.x,at.z,c.s.h);p.duty='chase';w.step?.(p,c,c.crew.indexOf(p)===0?1:-1)}
 }
 const input={},near=(p,r)=>fleet.filter(c=>c.mode!=='off'&&dist(c.s,p)<r)
 function chase(c,dt){
  const s=c.s,a=me(),ride=w.ride(),g=c.g;c.think-=dt;const v=hypot(s.vx,s.vz),d=dist(s,a)
  if(c.think<=0){c.think=.45+random()*.3;c.sees=c.crew.some(p=>p.duty==='ride')&&S.stars>0&&!w.indoors()&&sees({x:s.x,z:s.z},a,85);c.plan=(c.plan||0)-1;if(c.plan<=0){c.plan=3;const goal=c.leave?c.away??=pick(w.net().nodes.filter(n=>dist(n,s)>200&&dist(n,s)<420)):S.last;const r=goal&&w.net().route(s,goal,'car');c.route=r?.points}}
  if(c.sees){seenAt=clock;S.last.x=a.x;S.last.z=a.z}
  if(c.leave){if(d>70&&w.hidden(s.x,s.z)||d>260)return retire(c)}
  let to=null,want=7;const lead=ride?min(1.2,d/28):0,aim={x:a.x+w.vel().x*lead,z:a.z+w.vel().z*lead},direct=!c.leave&&c.sees&&d<34
  if(direct)to=aim;else if(c.route){const q=progress(c.route,s,6.5+v*.62),r=progress(c.route,s,15+v*1.1);to=q.next;const bend=abs(delta(atan2(q.next.x-s.x,s.z-q.next.z),atan2(r.next.x-q.next.x,q.next.z-r.next.z)));want=clamp(21+S.stars-bend*17,6,24);if(c.leave)want=min(want,9);else if(q.left<10)want=min(want,6);if(q.gap>12)want=min(want,7)}
  if(!to){if(w.hidden(s.x,s.z)&&d>50)retire(c);input.gas=-1;to=aim}
  const turn=delta(s.h,atan2(to.x-s.x,s.z-to.z));if(direct)want=ride?S.stars>=2?min(27,abs(w.speed())+7):min(20,abs(w.speed())+(d>14?5:-1)):clamp((d-8)*1.3,0,14)
  want*=clamp(1.25-abs(turn)*.8,.3,1)*(.6+.4*w.grip())
  // Keep out of the back of whoever is in front.
  for(const o of w.vehicles())if(o!==g&&o!==ride&&o.visible){const x=o.position.x-s.x,z=o.position.z-s.z,f=x*sin(s.h)-z*cos(s.h),l=x*cos(s.h)+z*sin(s.h);if(f>0&&f<6+v*.8&&abs(l)<1.7){want=min(want,max(2.5,(f-5)*1.6));to={x:to.x+cos(s.h)*(l>0?-2.6:2.6),z:to.z+sin(s.h)*(l>0?-2.6:2.6)}}}
  input.steer=clamp(delta(s.h,atan2(to.x-s.x,s.z-to.z))*2.1-s.w*.16,-1,1);input.gas=clamp((want-(s.u||0))*.45,-1,1);input.hand=false;input.grip=w.grip();input.health=g.userData.integrity/100;input.dead=g.userData.integrity<=0
  if(c.back>0){c.back-=dt;input.gas=-.8;input.steer=-input.steer;if(c.back<=0)c.stuck=0}else if(want>2&&v<.7)c.stuck+=dt;else c.stuck=max(0,c.stuck-dt);if(c.stuck>1.7&&c.back<=0){c.back=1.3;c.tries++;c.stuck=0;if(c.tries>3&&w.hidden(s.x,s.z)&&d>40)return retire(c)}
  drive(s,dt,input,w.env);for(const h of s.hits)if(h.power>4){g.userData.integrity=max(0,g.userData.integrity-h.power*1.4);w.crunch(c,h)}pose(c)
  if(g.userData.integrity<=0&&v<2)return deploy(c)
  // Out of the car once it can go no further or the suspect is on foot.
  if(!c.leave&&!ride&&d<15&&c.sees||!c.leave&&ride&&abs(w.speed())<1.5&&d<9&&c.sees){input.gas=0;if(v<2.4)deploy(c);else{s.vx*=1-dt*3;s.vz*=1-dt*3}}
  else if(!c.leave&&!c.sees&&dist(s,S.last)<14&&v<9&&clock-seenAt>4)deploy(c)
 }
 function retire(c){c.mode='off';c.g.visible=false;for(const p of c.crew){p.car=null;if(p.duty==='ride')p.duty='off'}c.crew=[];c.away=null;c.leave=false}
 function rest_(c,dt){ // standing with its crew out
  input.gas=0;input.steer=0;input.hand=true;input.grip=w.grip();input.health=1;input.dead=true;if(!c.g.taken){drive(c.s,dt,input,w.env);pose(c)}
  if(c.g.taken){for(const p of c.crew)p.car=null;c.crew=[];if(w.ride()!==c.g&&dist(c.g.position,me())>170){c.g.taken=false;c.g.state=c.s;retire(c)}return}
  if(c.mode==='block'){if((clock>c.till||!S.stars)&&w.hidden(c.s.x,c.s.z)&&dist(c.s,me())>40)retire(c);return}
  const crew=c.crew.filter(p=>p.hp>0);if(!S.stars){for(const p of crew)if(p.on&&!p.rag&&p.duty!=='ride'){const q=door(c,p);p.brainOff=true;if(town.walk(p,q.x,q.z,1.5,dt,.6)||dist(p,q)<.9)climbIn(p)}}
  if(crew.length&&crew.every(p=>p.duty==='ride')||c.aboard&&clock-c.out>9&&crew.some(p=>p.duty==='ride')&&!crew.some(p=>p.on&&dist(p,c.s)<14)){c.mode='chase';c.aboard=0;c.plan=0;c.think=0;c.leave=!S.stars;for(const p of c.crew)if(p.duty!=='ride')p.car=null;c.crew=c.crew.filter(p=>p.duty==='ride')}
  else if(dist(c.s,me())>150&&w.hidden(c.s.x,c.s.z)&&!crew.some(p=>p.on&&dist(p,me())<70)){for(const p of crew)if(p.on)town.rest(p);retire(c)}
 }
 // ---- every step
 function update(dt){
  clock+=dt;const a=me();if(S.armed>0)S.armed-=dt;if(w.aiming()&&S.stars)S.armed=max(S.armed,6)
  for(let i=S.calls.length-1;i>=0;i--){const c=S.calls[i];if((c.t-=dt)>0)continue;S.calls.splice(i,1);if(c.by.hp>0&&!c.by.rag){raise(c.heat);S.last={...c.at}}}
  // Constables on their beats.
  callIn-=dt;if(callIn<=0){callIn=.7;for(const b of posts){const d=dist(b,a);if(b.p&&(!b.p.on||b.p.beat!==b)){b.p=null}if(!b.p&&!S.stars&&d<135&&(d>90||w.hidden(b.x,b.z)||clock<2)){const p=spare();if(p){if(p.on)town.rest(p);ready(p);town.put(p,b.x,b.z,b.h);p.beat=b;p.duty='beat';b.p=p}}else if(b.p&&d>170){const p=b.p;b.p=null;p.beat=null;p.duty='off';town.rest(p)}}
   for(const p of force)if(p.on&&!p.beat&&!p.car&&!S.stars&&dist(p,a)>45&&w.hidden(p.x,p.z)&&(p.hp>0||p.down>60)){p.duty='off';town.rest(p)}
   for(const p of force)if(p.on&&S.stars&&dist(p,a)>150&&w.hidden(p.x,p.z)&&!p.car){p.beat=null;p.duty='off';town.rest(p)}}
  for(const c of fleet){if(c.mode==='chase')chase(c,dt);else if(c.mode==='out'||c.mode==='block')rest_(c,dt)}
  const n=S.stars;if(!n)return
  S.seen=clock-seenAt<.7;S.hide=S.seen?0:S.hide+dt;if(!force.some(p=>p.on&&dist(p,a)<2.2))S.cuff=max(0,S.cuff-dt*2);if(S.hide>HIDE[n]){clear();return}
  const [foot,wheels]=FORCE[n],out=force.filter(p=>p.on&&p.duty==='chase'&&p.hp>0&&!p.rag&&dist(p,a)<130).length,rolling=fleet.filter(c=>c.mode!=='off'&&c.mode!=='block').length
  footIn-=dt;if(footIn<=0){footIn=out<foot&&!w.ride()&&sendFoot()?4:1.6}
  carIn-=dt;if(carIn<=0){carIn=rolling<min(wheels,cars-(n>=3?1:0))&&sendCar()?7-n*.6:1.5}
  if(n>=3&&w.ride()&&abs(w.speed())>8){blockIn-=dt;if(blockIn<=0){blockIn=24;roadblock()}}
 }
 // Hitting an officer or their car makes everything worse.
 const blips=()=>[...force.filter(p=>p.on&&p.hp>0&&(S.stars||p.beat)).map(p=>({x:p.x,z:p.z})),...fleet.filter(c=>c.mode!=='off').map(c=>({x:c.s.x,z:c.s.z,car:true}))]
 function reset(){clear(true);S.busted=0;for(const c of fleet)retire(c);for(const p of force){p.car=null;if(p.on&&!p.beat){town.rest(p);p.duty='off'}}}
 const empty=g=>{const c=fleet.find(c=>c.g===g);return !!c&&(c.g.taken||c.mode==='out'||c.mode==='block')},take=g=>{g.taken=true;g.state=null}
 // What a car shows: its crew count while they are aboard, and whether it is on a call.
 const car=g=>{const c=fleet.find(c=>c.g===g);return c&&c.mode!=='off'&&!g.taken?{on:true,crew:c.crew.filter(p=>p.duty==='ride').length,mode:c.mode}:null}
 return {posts,car,empty,take,state:S,crime,raise,clear,update,force,fleet,blips,reset,near,sees,get stars(){return S.stars},get searching(){return S.stars>0&&!S.seen}}
}
