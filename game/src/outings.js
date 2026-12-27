// The town bus and the hired boat in the world: stop poles, piers, the boat itself, and the player as a passenger or at the oars.
import {trip,fareFor,busOpen,boatOpen,boat,row,fits,berth,WIND} from './journeys.js'
const {sin,cos,hypot,abs,min,max,atan2,PI}=Math,turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const GUST=.6 // the bearing the wind comes along, as in the weather
export function createOutings(w){
 const {T,data,stamp,cyl,sphere,solid,deck,sign,floorY,inside,shore,oneWay}=w,uses=[],moored=[]
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 // ---- piers: a plank landing on posts, three boats tied up, a board with the prices
 const piers=data.lake.piers.map(p=>{
  const b=berth(shore,p.at,inside),at=(u,v)=>[b.x+cos(b.a)*u+sin(b.a)*v,b.z-sin(b.a)*u+cos(b.a)*v],put=(u,y,v,W,H,d,c,g,tilt)=>{const [x,z]=at(u,v);stamp(x,y,z,W,H,d,c,b.a,g,tilt)}
  // A ramp down from the bank, then level planks.
  const L=6.4,top=.2,bank=floorY(...at(0,-2.4));deck(...at(0,-.9),b.a,2.5,3,bank,top);deck(...at(0,L/2+.3),b.a,2.5,L-.6,top,top)
  for(let i=0;i<L/.3+8;i++){const v=-2.25+i*.3;if(v>L)break;put(0,(v<.6?bank+(top-bank)*(v+2.4)/3:top)-.03,v,2.46,.055,.275,[0x8a6a48,0x7a5c3e,0x94744f][i%3])}
  for(const u of [-1.15,1.15])for(let v=.4;v<=L;v+=1.5){put(u,.28,v,.075,1.5,.075,0x5b4530,cyl);put(u,1.02,v,.1,.06,.1,0xd9d4c4,cyl)}
  for(const u of [-1.15,1.15])put(u,.6,L/2,.035,.035,L-1.2,0xc9b48a) // rope rail
  // Rails either side; the end stays open for stepping aboard.
  for(const u of [-1.28,1.28])solid(...at(u,L/2),.12,L-.2,b.a,1.1)
  const berths=[[-3.3,3.4],[-3.5,5.6],[3.4,3]].map(([u,v])=>at(u,v))
  for(const [i,q] of berths.entries())moored.push({x:q[0],z:q[1],a:b.a+(i%2?.12:-.08),i})
  {const [x,z]=at(-2.3,-1.6),y=floorY(x,z);stamp(x,y+1,z,.09,2,.09,0x5b4530);sign(p.sign,x+sin(b.a+PI)*.08,z+cos(b.a+PI)*.08,b.a+PI,'#1d5262',2.2,y+1.9).userData.reach=90}
  const end=at(0,L-.7),out=at(0,L+2.6),q={...p,b,end:{x:end[0],z:end[1]},out:{x:out[0],z:out[1]},h:atan2(b.nx,-b.nz)}
  uses.push({x:end[0],z:end[1],r:3.4,label:h=>S.boat?null:boatOpen(h,w.weather())||'Hire a boat',run:g=>hire(q,g)});return q
 })
 // ---- stops: a pole with a round plate, a timetable and a bench
 const stops=data.bus.stops.map(s=>{
  const q=w.verge(s.at[0],s.at[1]),y=floorY(q.x,q.z),a=atan2(s.at[0]-q.x,s.at[1]-q.z);stamp(q.x,y+1.25,q.z,.045,2.5,.045,0x4d5553,0,cyl);stamp(q.x,y+2.45,q.z,.3,.05,.3,0xb8322a,a,cyl,PI/2);stamp(q.x+sin(a)*.03,y+2.45,q.z+cos(a)*.03,.22,.05,.22,0xf2ead6,a,cyl,PI/2)
  sign('BUS  ·  '+s.name.toUpperCase(),q.x+sin(a)*.05,q.z+cos(a)*.05,a,'#1f4a3a',1.5,y+1.95).userData.reach=70;stamp(q.x+sin(a)*.05,y+1.4,q.z+cos(a)*.05,.42,.55,.03,0xf2ead6,a);for(let i=0;i<6;i++)stamp(q.x+sin(a)*.07,y+1.58-i*.07,q.z+cos(a)*.07,.34,.018,.012,i?0x55605c:0xb8322a,a)
  const p={...s,pole:q};uses.push({x:q.x,z:q.z,r:3.2,label:h=>S.bus?S.bus.phase==='coming'?'Cancel the wait':null:busOpen(h,w.weather())||'Catch a bus from '+s.name,run:g=>S.bus?drop('You let the bus go'):board(p,g)});return p
 })
 // ---- state
 const S={bus:null,boat:null,eye:null};let hull=null,oars=[],mate=null,talkIn=0,said=new Set(),strokeIn=0
 const planned=new Map(),plan=(a,b)=>{const k=a.id+'>'+b.id;if(!planned.has(k))planned.set(k,trip(w.net(),oneWay,a,b));return planned.get(k)}
 // ---- the bus
 function board(from,g){
  const shut=busOpen(g.hour,g.weather);if(shut)return g.toast(shut);if(g.wanted)return g.toast('Not while the police are after you');if(g.busy)return g.toast('Finish or set aside your mission first')
  const to=stops.filter(s=>s!==from).map(s=>({s,t:plan(from,s)})).filter(q=>q.t&&q.t.length<3400).sort((a,b)=>a.t.length-b.t.length).slice(0,4)
  g.say([['Timetable',from.name+'. Pay the conductor when you get on.']],null,[...to.map(({s,t})=>({label:s.name+'  ₹'+fareFor(t.length)+'  ·  '+Math.max(1,Math.round(t.length/360))+' min',run(){call(from,s,t,g)}})),{label:'Leave'}])
 }
 function call(from,to,t,g){
  const G=w.service;let d=t.from.s-95;for(let b=95;b<t.from.s-14;b+=12){const s=t.from.s-b,l=t.legs.filter(l=>l.s<=s).pop(),n=w.net().nodes[l.from],k=(s-l.s)/l.e.d,m=w.net().nodes[l.e.a===l.from?l.e.b:l.e.a];d=s;if(b>200||w.hidden(n.x+(m.x-n.x)*k,n.z+(m.z-n.z)*k))break}
  w.roads.dispatch(G,t,max(2,d));S.bus={phase:'coming',from,to,t,G,fare:fareFor(t.length),time:0,stay:0};g.toast('The bus to '+to.name+' is on its way. Wait by the road',4)
 }
 function release(){const b=S.bus;if(!b)return;b.G.hold=null;b.G.keep=false;b.G.plan=null;S.bus=null}
 function drop(why){release();if(why)w.toast(why,3.5)}
 const riding=()=>S.bus&&(S.bus.phase==='riding'||S.bus.phase==='letoff')
 function alight(text,refund){
  const b=S.bus,G=b.G,h=G.face,k=b.phase==='letoff'||refund?null:b.t.to.kerb,side={x:G.position.x-cos(h)*2.1,z:G.position.z-sin(h)*2.1},p=w.verge(...(k||[side.x,side.z]));S.eye=null;release();w.land(p,h);w.toast(text,3.5);if(refund)w.refund(b.fare,'Bus fare returned')
 }
 function bus(dt){
  const b=S.bus;if(!b)return;const G=b.G,me=w.avatar();b.time+=dt;b.still=G.v<.2?(b.still||0)+dt:0
  // Off the planned way with the stop nowhere ahead: that bus is not coming any more.
  const d=w.roads.ahead(G,b.phase==='coming'||b.phase==='waiting'?b.t.from:b.t.to)
  if(!G.visible||G.userData.push||!G.plan&&b.phase!=='waiting'&&d==null){if(riding())return alight('The bus has broken down. The conductor gives your fare back',true);return drop('That bus is not coming. Ask for the next one')}
  if(b.phase==='coming'){
   G.hold=d==null?null:max(0,d);if(d!=null&&d<14)G.halt=.3
   if(d!=null&&(d<4.5&&G.v<.2||d<16&&b.still>2)){b.phase='waiting';b.stay=28;w.door();w.toast('The bus to '+b.to.name+' is in',3)}
   else if(b.time>100)return drop('The bus is stuck in traffic. Ask for the next one')
   if(dist(me,b.from.pole)>130)return drop('You walked away from the stop')
  }else if(b.phase==='waiting'){
   G.hold=0;G.halt=.3;b.stay-=dt;if(b.stay<0||dist(me,G.position)>70)return drop('The bus has left')
  }else{
   if(b.phase==='letoff'){G.hold=max(0,b.off-G.s);G.halt=.3;if(G.v<.15)return alight('You get down here')}
   else{G.hold=d==null?null:max(0,d);if(d!=null&&d<14)G.halt=.3;if(d!=null&&(d<4.5&&G.v<.2||d<16&&b.still>2))return alight('Arrived: '+b.to.name)}
   carry(dt)
  }
 }
 // Seat by a left window, behind the door. The view turns with the bus.
 const SEAT=[-.80,1.42,-.42],v=new T.Vector3(),pose={hip:[...SEAT],yaw:0,pitch:.04,roll:0,sit:1,feet:[[-.92,1.02,-.92],[-.68,1.02,-.92]],hands:[{p:[-.93,1.52,-.78],w:.9},{p:[-.67,1.52,-.78],w:.9}]}
 function carry(){const G=S.bus.G,h=G.face;if(S.was!=null)w.look(turn(S.was,h));S.was=h;const a=w.avatar();a.x=G.position.x;a.z=G.position.z}
 function getOn(g){const b=S.bus;if(!g.pay(b.fare,'Bus fare to '+b.to.name))return;b.phase='riding';b.time=b.still=0;S.was=null;S.out=false;w.settle(b.G.face-1.1);b.G.hold=null;w.door();carry();company(b.G)}
 // A few people already aboard.
 const others=[];function company(G){
  if(!w.live||others.length)return;for(const [x,z] of [[.80,-1.22],[-.80,1.98],[.80,2.78],[.42,.38]].slice(0,w.crowd)){const p=w.human(false,null,null);p.userData.keep=true;G.add(p);p.position.set(0,0,0);p.driver=G;p.board={hip:[x,1.42,z],yaw:0,pitch:.05,roll:0,sit:1,feet:[[x-.12,1.02,z-.5],[x+.12,1.02,z-.5]],hands:[{p:[x-.13,1.52,z-.36],w:.9},{p:[x+.13,1.52,z-.36],w:.9}]};others.push(p)}
 }
 function ask(g){
  const b=S.bus
  g.say([['Conductor',b.to.name+' ahead. What is it?']],null,[{label:'Let me off here',run(){const G=b.G;b.phase='letoff';b.off=G.s+G.v*G.v/4+3}},{label:'Rest your eyes until '+b.to.name,run(){w.curtain(b.to.name.toUpperCase(),()=>{if(S.bus!==b||!riding())return;g.pass(.4);w.roads.dispatch(b.G,b.t,max(2,b.t.to.s-1));alight('Arrived: '+b.to.name)})}},{label:'Stay on'}])
 }
 // ---- the boat
 function build(){
  const out=new T.Group(),g=new T.Group();out.add(g);const lay=(ring,mat)=>{const pos=[],idx=[],n=ring(0).length,N=18;for(let i=0;i<=N;i++)for(const p of ring(i/N*2-1))pos.push(...p);for(let i=0;i<N;i++)for(let j=0;j<n-1;j++){const a=i*n+j;idx.push(a,a+n,a+1,a+1,a+n,a+n+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(pos.flatMap((_,i)=>i%3?[]:[pos[i+2],pos[i+1]+pos[i]]),2));q.setIndex(idx);q.computeVertexNormals();const m=new T.Mesh(q,mat);m.castShadow=m.receiveShadow=true;out.add(m)}
  const wide=t=>.76*Math.pow(max(0,1-Math.pow(abs(t),t<0?2.3:3.4)),.62)+.03,rise=t=>.40+.17*t*t,ring=(k,up)=>t=>{const W=wide(t)*k,y=rise(t),z=t*2.12*(k<1?.985:1),b=-.17+.12*t*t+up;return [[W,y],[W*.96,y*.5+.02],[W*.72,b+.06],[0,b],[-W*.72,b+.06],[-W*.96,y*.5+.02],[-W,y]].map(([x,Y])=>[x,Y,z])}
  const skin=(c,r=.5)=>{const m=w.mat(c).clone();m.side=T.DoubleSide;if('roughness' in m)m.roughness=r;return m};lay(ring(1,0),skin(0xa12d23));lay(ring(.93,.07),skin(0x9a6f45,.75))
  const box=(c,...a)=>w.box(g,c,...a)
  for(const s of [-1,1])for(let i=0;i<17;i++){const t=(i+.5)/8.5-1,a=(i)/8.5-1,b=(i+1)/8.5-1,W=wide(t),l=hypot((b-a)*2.12,wide(b)-wide(a));box(0xd8b078,s*W,rise(t)+.01,t*2.12,.07,.04,l+.02,-s*atan2(wide(a)-wide(b),(b-a)*2.12))}
  // Rower's thwart, a cushioned stern seat with a back, floorboards, a bow deck.
  for(const [z,W] of [[-.15,1.38],[-1.2,1.02]])box(0xc49a62,0,.30,z,W,.05,.27);box(0x8a5a38,0,.27,1.22,1.2,.05,.62);box(0x2f5f7a,0,.335,1.2,1.1,.09,.54);box(0x2f5f7a,0,.58,1.52,1.04,.42,.09);box(0xe8dcc0,0,.72,1.47,.5,.12,.02);for(const x of [-.34,-.12,.1,.32])box(0x8a6a48,x,-.03,.1,.19,.022,2.7);box(0xc49a62,0,.47,-1.78,.42,.03,.5)
  w.weld(g);hull=out;w.scene.add(hull);oars=[-1,1].map(s=>{const o=new T.Group();hull.add(o);o.position.set(s*.80,.47,.12);w.box(o,0xd9bb88,s*.42,0,0,2.5,.042,.042);w.box(o,0xa12d23,s*1.72,0,0,.52,.02,.15);w.box(o,0x3a3a3a,0,0,0,.05,.07,.06);o.s=s;return o});hull.rotation.order='YXZ';hull.visible=false;return hull
 }
 function hire(p,g){
  const shut=boatOpen(g.hour,g.weather);if(shut)return g.toast(shut);if(g.wanted)return g.toast('Not while the police are after you');if(g.busy)return g.toast('Finish or set aside your mission first')
  const P=data.lake.price;g.say([[p.keeper,p.hello]],null,[{label:'Row yourself  ₹'+P.self,run(){launch(p,g,false)}},{label:'Take a boatman along  ₹'+P.crew,run(){launch(p,g,true)}},{label:'Leave'}])
 }
 const free=(x,z)=>inside(x,z)&&!piers.some(p=>{const u=(x-p.b.x)*cos(p.b.a)-(z-p.b.z)*sin(p.b.a),q=(x-p.b.x)*sin(p.b.a)+(z-p.b.z)*cos(p.b.a);return abs(u)<1.35&&q<6.7&&q>-1})&&!moored.some(m=>hypot(m.x-x,m.z-z)<1.1)
 function launch(p,g,crew){
  if(!g.pay(crew?data.lake.price.crew:data.lake.price.self,'Boat hire'))return;if(!hull)build()
  const h=p.h;S.boat={...boat(p.out.x,p.out.z,h),crew,from:p,paid:crew?data.lake.price.crew:data.lake.price.self,calm:true};said=new Set();talkIn=6
  if(!fits(S.boat,free))for(let k=0;k<40&&!fits(S.boat,free);k++){S.boat.x+=p.b.nx*.25;S.boat.z+=p.b.nz*.25}
  if(crew&&w.live&&!mate){mate=w.human(false,0x395268,'boatman');mate.userData.keep=true;hull.add(mate);mate.position.set(0,0,0);mate.driver=hull;hull.userData.body=true}
  if(mate)mate.visible=crew;hull.visible=true;w.settle(h);w.splash(S.boat.x,S.boat.z,.5);g.toast(crew?'Point the way and the boatman rows. Tie up at either stand':'Forward to row, left and right to turn. Tie up at either stand',5)
 }
 const berthNear=()=>S.boat&&piers.find(p=>hypot(p.out.x-S.boat.x,p.out.z-S.boat.z)<6.5)
 function tie(){
  const p=berthNear(),b=S.boat;if(!p)return;S.boat=null;hull.visible=false;w.land(p.end,p.h+PI);w.toast('Tied up at '+p.name+'  ·  '+Math.round(b.far)+' m on the water',4)
  if(!b.calm)w.refund(Math.round(b.paid/2),'Half the hire back, for the weather')
 }
 function sail(dt){
  const b=S.boat;if(!b)return;const kind=w.weather(),wind=WIND[kind]??.2,i=w.input(),tired=b.crew?1:w.stamina()>5?1:.45,sprint=i.sprint&&!b.crew&&tired===1
  row(b,dt,{gas:i.z,steer:i.x,power:b.crew?1.35:tired*(sprint?1.3:1),wx:cos(GUST)*wind*(b.crew?.35:1),wz:sin(GUST)*wind*(b.crew?.35:1)},free)
  if(!b.crew)w.tire((abs(i.z)>.1||abs(i.x)>.1)?(sprint?-7:2)*dt:10*dt)
  if(b.stroke)strokeIn=.01;if(strokeIn>0&&sin(b.phase)>.3){strokeIn=0;for(const s of [-1,1])w.splash(b.x+cos(b.h)*s*1.9,b.z+sin(b.h)*s*1.9,.16);w.sound(.35)}
  if(b.bump>.5){w.thud(min(1,b.bump));w.splash(b.x,b.z,.4)}
  if(kind==='storm'&&b.calm){b.calm=false;w.toast('The wind is getting up. Make for a stand, half the hire comes back',5)}
  const a=w.avatar(),was=S.was??b.h;a.x=b.x;a.z=b.z;w.look(turn(was,b.h)*.9);S.was=b.h
  const t=w.clock(),chop=.012+wind*.05,o=oars;hull.position.set(b.x,-.04+sin(t*1.3)*chop,b.z);hull.rotation.set(sin(t*1.05)*chop*1.2-b.pull*.012,-b.h,sin(t*.83+1)*chop*1.6+b.w*.05)
  // Oars: forward out of the water, back through it. They rest across the gunwale when nobody pulls.
  const rest=abs(i.z)<.1&&abs(i.x)<.1;S.rest=(S.rest??1)+((rest?1:0)-(S.rest??1))*min(1,dt*4)
  for(const q of o){const back=i.z<-.1?-1:1,one=abs(i.z)<.1?i.x*-q.s:1,k=(1-S.rest)*(one<0?-1:1),sweep=cos(b.phase)*.62*back*k,dip=sin(b.phase)*.17*(one<-.1&&abs(i.z)<.1?.6:1);q.rotation.set(0,q.s*sweep,q.s*(S.rest*.04-(1-S.rest)*(.10+dip)))}
  if(b.crew&&(talkIn-=dt)<0){talkIn=5;const l=data.lake.lines.find((l,n)=>!said.has(n)&&hypot(l.at[0]-b.x,l.at[1]-b.z)<l.r);if(l){said.add(data.lake.lines.indexOf(l));talkIn=16;w.toast(b.from.keeper+': '+l.say,6)}}
 }
 // Hands on the grips, feet against the stretcher. The rower looks aft, as rowers do; a guest looks ahead.
 const grip=q=>v.set(-q.s*.70,0,0).applyEuler(q.rotation).add(q.position).toArray(),oarPose={hip:[0,.42,-.12],yaw:PI,pitch:0,roll:0,sit:1,feet:[[.13,.03,.62],[-.13,.03,.62]],hands:[{p:[0,0,0],w:1},{p:[0,0,0],w:1}]},guest={hip:[0,.47,1.2],yaw:0,pitch:-.05,roll:0,sit:1,feet:[[-.13,.03,.66],[.13,.03,.66]],hands:[{p:[-.16,.55,.86],w:.9},{p:[.16,.55,.86],w:.9}]}
 function rower(){oarPose.pitch=(1-S.rest)*(cos(S.boat.phase)*-.24)+.06;oarPose.hands[0].p=grip(oars[1]);oarPose.hands[1].p=grip(oars[0]);return oarPose}
 // The player's figure, wherever it sits.
 function place(player){
  const m=player.actor?.mood
  if(S.boat){player.position.copy(hull.position);player.quaternion.copy(hull.quaternion);if(m)m.board=S.boat.crew?guest:rower();if(mate?.actor&&S.boat.crew)mate.actor.mood.board=rower();return true}
  if(riding()){const G=S.bus.G;player.position.copy(G.position);player.quaternion.copy(G.quaternion);if(m)m.board=pose;for(const p of others)if(p.actor)p.actor.mood.board=p.board;return true}
  return false
 }
 return {uses,stops,piers,moored,state:S,get aboard(){return !!S.boat||!!riding()},get boating(){return !!S.boat},get riding(){return !!riding()},get service(){return w.service},get hull(){return hull},
  update(dt){bus(dt);sail(dt);if(!S.boat&&!riding())S.was=null},place,
  // What E does. Undefined means nothing out here concerns the player.
  reach(g){
   if(S.boat){const p=berthNear();return p&&hypot(S.boat.u,S.boat.v)<1.6?{label:'Tie up at '+p.name,run:tie}:null}
   if(riding())return S.bus.phase==='riding'?{label:'Speak to the conductor',run:()=>ask(g)}:null
   if(S.bus?.phase==='waiting'&&dist(w.avatar(),S.bus.G.position)<6.5)return {label:'Board for '+S.bus.to.name+'  ₹'+S.bus.fare,run:()=>getOn(g)}
  },
  // Window seat, or from outside once V is pressed.
  eye(out){const G=w.service,seated=!!riding()&&!S.out;G.userData.body?.cabin(seated?1:0);if(!seated)return null;out.set(SEAT[0]+.12,SEAT[1]+.72,SEAT[2]+.16).applyQuaternion(G.quaternion).add(G.position);return out},
  toggle(){if(!riding())return false;S.out=!S.out;return true},
  // Moved by a mission, a save or a switch: whatever was going on ends quietly.
  reset(){release();if(S.boat){S.boat=null;hull.visible=false}S.was=null},
  // Where a save should put somebody who is out on the water or in the bus.
  anchor(){if(S.boat){const p=piers.reduce((m,p)=>hypot(p.end.x-S.boat.x,p.end.z-S.boat.z)<hypot(m.end.x-S.boat.x,m.end.z-S.boat.z)?p:m);return p.end}if(riding()){const [x,z]=S.bus.t.to.kerb;return {x,z}}return null}}
}
