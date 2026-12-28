// The town bus and the hired boat in the world: the bus stand, stop poles, piers, the boat itself, and the player as a passenger or at the oars.
import {line,departures,fareFor,busOpen,boatOpen,boat,row,fits,afloat,berth,WIND,HALT} from './journeys.js'
const {sin,cos,hypot,abs,min,max,atan2,PI}=Math,turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const clock=h=>{const m=Math.floor(h*60+1e-6);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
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
  for(const u of [-1.15,1.15])for(let v=.4;v<=L;v+=1.5){if(w.post){const [X,Z]=at(u,v);w.post('pier_post',X,.14,Z,b.a)}else{put(u,.28,v,.075,1.5,.075,0x5b4530,cyl);put(u,1.02,v,.1,.06,.1,0xd9d4c4,cyl)}}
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
  const p={...s,pole:q};uses.push({x:q.x,z:q.z,r:3.2,label:h=>S.bus?S.bus.phase==='coming'?'Let this one go':null:busOpen(h,w.weather())||sign_(p),run:g=>S.bus?drop('You let the bus go'):timetable(p,g)});return p
 })
 // ---- the bus stand: a roofed shelter with a ticket window, benches, luggage and a board of departures
 const stalls=[],waiting=[],benches=[],taken=c=>waiting.some(p=>hypot(p.seat.x-c.x,p.seat.z-c.z)<.1);let screen=null,shown='',noticeIn=0
 {
  const d=data.bus.stand,[X,Z,a]=d.at,y=floorY(X,Z),at=(u,v)=>[X+cos(a)*u+sin(a)*v,Z-sin(a)*u+cos(a)*v],put=(u,h,v,W,H,D,c,g,tilt)=>{const [x,z]=at(u,v);stamp(x,y+h,z,W,H,D,c,a,g,tilt)},wall=(u0,u1,v0,v1,h)=>{const [x,z]=at((u0+u1)/2,(v0+v1)/2);solid(x,z,u1-u0,v1-v0,a,h)}
  const steel=0x5f6d70,cream=0xe6dcc4,green=0x2f5a4a,wood=0x8a6442
  // Plinth, posts, truss and a corrugated roof that falls to the back.
  put(0,-.13,0,7.6,.3,4.4,0x8f8878);for(let i=0;i<8;i++)put(-3.33+i*.95,.021,0,.012,.004,4.3,0x6f695c)
  for(const u of [-3.6,0,3.6])for(const v of [-1.95,1.85]){const h=v>0?2.95:2.6;put(u,h/2,v,.09,h,.09,steel);if(v>0)wall(u-.06,u+.06,v-.06,v+.06,3)}
  for(const u of [-3.6,0,3.6])put(u,2.72,-.05,.07,.09,4.0,steel,undefined,-.09);put(0,2.83,-.1,7.9,.045,4.9,0x7d3a30,undefined,-.09);for(let i=0;i<20;i++)put(-3.8+i*.4,2.86,-.1,.07,.05,4.9,0x8f463a,undefined,-.09);put(0,2.78,-.1,7.7,.03,4.7,new T.Color(0xd8d2c2).multiplyScalar(2.6),undefined,-.09)
  // Back wall: a dado, whitewash above it, and one end closed against the wind.
  put(0,.5,-1.98,7.3,1,.1,green);put(0,1.75,-1.98,7.3,1.55,.09,cream);put(3.62,.5,-.9,.1,1,2.2,green);put(3.62,1.75,-.9,.09,1.55,2.2,cream);wall(-3.7,3.7,-2.05,-1.9,2.6);wall(3.55,3.7,-2,.2,2.6)
  // Ticket office: a closed booth with a counter, a grille, a lamp, ticket rolls and the takings tin.
  const bu=-2.45;put(bu,.5,.1,2.2,1,.12,green);put(bu,1.03,.1,2.3,.05,.42,wood);for(let i=0;i<14;i++)if(abs(i-6.5)>1.2)put(bu-1.02+i*.157,1.5,.1,.014,.9,.014,steel,cyl);put(bu,1.96,.1,2.2,.06,.06,steel);put(bu,2.3,.1,2.2,.62,.1,cream)
  put(bu+1.1,1.3,-.93,.09,2.6,2.0,cream);put(bu-1.13,1.3,-.93,.09,2.6,2.0,cream);wall(bu-1.2,bu+1.16,-1.95,.18,2.6)
  for(let i=0;i<4;i++)put(bu-.75+i*.13,1.1,.02,.05,.09,.05,[0xd9c26a,0xc96a5a,0x6a9ac0,0x7fae6a][i],cyl);put(bu+.6,1.11,.0,.3,.12,.2,0x3f4a52);put(bu+.6,1.18,.0,.26,.02,.16,0x59666e);put(bu+.05,1.06,.18,.24,.012,.16,0xf2ead6);put(bu-.55,2.2,-1.9,.5,.36,.02,0x7a4a2c);put(bu-.55,2.2,-1.885,.42,.28,.02,0xb9c9c0)
  {const [x,z]=at(bu,.17);sign('टिकट  ·  TICKETS',x,z,a,'#2f5a4a',1.9,y+2.3).userData.reach=45}
  {const [x,z]=at(0,2.46);sign(d.sign,x,z,a,d.color,4.6,y+3.0).userData.reach=110}
  // Benches of slats on iron legs, and what people carry.
  const seat=(u,v,L)=>{for(let i=0;i<3;i++)put(u,.45,v-.16+i*.15,L,.035,.12,wood);for(let i=0;i<2;i++)put(u,.68+i*.17,v-.29,L,.11,.03,wood);for(const e of [-1,1])for(const q of [-.14,.12])put(u+e*(L/2-.15),.22,v+q,.05,.44,.05,0x2f3436);wall(u-L/2,u+L/2,v-.32,v+.2,.5)
   for(let i=0;i<Math.floor(L/.7);i++){const [x,z]=at(u-L/2+.45+i*.7,v+.02);chairs.push({x,z,a:PI-a,y})}}
  const chairs=[];seat(1.5,-1.5,3.4);seat(1.5,.25,2.6)
  for(const c of chairs)uses.push({...c,r:.8,label:()=>taken(c)?null:'Sit down',run:g=>g.sit(c)})
  const bag=(u,v,W,H,D,c)=>{put(u,H/2+.02,v,W,H,D,c);put(u,H+.05,v,W*.4,.04,.03,0x2b2320);put(u-W*.3,H/2+.02,v+D/2+.005,.03,H*.96,.01,0x2b2320);put(u+W*.3,H/2+.02,v+D/2+.005,.03,H*.96,.01,0x2b2320)}
  bag(3.25,-.55,.42,.6,.26,0x3d5c78);bag(3.22,-.1,.5,.36,.3,0x7a3a34);bag(-.62,-1.55,.55,.42,.32,0x6a5a3a);wall(3.0,3.5,-.75,.1,.6);wall(-.92,-.34,-1.75,-1.38,.5)
  put(-.95,.36,1.55,.36,.72,.36,0x3a6a58,cyl);put(-.95,.73,1.55,.38,.03,.38,0x23443a,cyl);wall(-1.1,-.8,1.4,1.7,.75)
  // A painted map of the line, notices, a drinking-water pot and a tube light.
  put(3.05,1.65,-1.915,.8,.62,.02,0xf2ead6);{const n=data.bus.lines[0].stops.length;put(3.05,1.62,-1.9,.62,.02,.01,0xb8322a);for(let i=0;i<n;i++)put(2.74+i*.62/(n-1),1.62,-1.895,.03,.03,.01,0x1f4a3a,sphere)}put(3.05,1.84,-1.9,.5,.05,.01,0x1f4a3a)
  put(-.75,1.6,-1.915,.34,.46,.02,0xf4efe0);put(-.75,1.72,-1.9,.24,.05,.01,0xb8322a);for(let i=0;i<4;i++)put(-.75,1.62-i*.06,-1.9,.24,.018,.01,0x59635e);put(.9,2.52,-.2,1.3,.05,.09,0xfff6df)
  {const [x,z]=at(.9,-.2);w.lamp(x,y+2.35,z,.4)}{const [x,z]=at(bu,-.7);w.lamp(x,y+2.2,z,.25)}
  // The board: black, with yellow lettering, redrawn as the day goes on.
  {const c=document.createElement('canvas');c.width=512;c.height=256;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.5,1.25),new T.MeshBasicMaterial({map,toneMapped:true})),[x,z]=at(1.4,-1.90);m.position.set(x,y+1.72,z);m.rotation.y=a;w.scene.add(m);put(1.4,1.72,-1.93,2.62,1.36,.04,0x1b1e1f);screen={c,g:c.getContext('2d'),map,m,x,z}}
  const k=at(bu,-.55),f=at(bu,1.15),room={store:{kind:'booking',items:[],ask:'Ticket window',...d},stall:true,keeper:k,front:f,door:f,face:a,lamp:[at(bu,0)[0],y+2.1,at(bu,0)[1]],shutter:{visible:false}};room.gate=o=>{room.open=o};room.gate(false);stalls.push(room)
  benches.push(...chairs.map(c=>({...c,y})))
 }
 function notice(dt){
  if((noticeIn-=dt)>0)return;noticeIn=.5;const near=dist(w.avatar(),screen),open=!busOpen(w.hour(),w.weather());screen.m.visible=near<60
  if(w.live&&near<70&&!waiting.length)for(const i of [0,3]){const p=w.human(false,null,null),c=benches[i];p.seat=c;p.position.set(c.x,c.y,c.z);p.rotation.y=-c.a;waiting.push(p)}
  for(const p of waiting){p.visible=near<70&&open;if(p.actor)p.actor.mood.sit=true}
  if(near>60)return
  const rows=calls(stops.find(s=>s.id===data.bus.stand.stop),4).flatMap(c=>c.next.map(d=>[clock(d.at),bound(c.L),state(d)])),text=clock(w.hour()).slice(0,4)+JSON.stringify(rows);if(text===shown)return;shown=text
  const g=screen.g;g.fillStyle='#0d1112';g.fillRect(0,0,512,256);g.textBaseline='middle';g.font='600 25px sans-serif';g.fillStyle='#e8e4d4';g.textAlign='left';g.fillText('DEPARTURES  ·  प्रस्थान',20,28);g.textAlign='right';g.fillText(clock(Math.floor(w.hour()*6)/6),492,28);g.fillStyle='#3b4446';g.fillRect(16,50,480,2)
  g.font='500 27px sans-serif';rows.forEach(([t,to,st],i)=>{const Y=80+i*44;g.textAlign='left';g.fillStyle='#f2c14a';g.fillText(t,20,Y);g.fillText(to,118,Y);g.textAlign='right';g.fillStyle=st==='on time'?'#8fcf8a':st==='cancelled'?'#e0644e':'#f0a04a';g.fillText(st,492,Y)});if(!rows.length){g.textAlign='center';g.fillStyle='#f2c14a';g.fillText('No more buses tonight',256,140)}
  screen.map.needsUpdate=true
 }
 // ---- state
 const S={bus:null,boat:null,eye:null,float:{}};let hull=null,oars=[],mate=null,talkIn=0,said=new Set(),strokeIn=0
 // ---- the timetable: two lines, each a string of stops along one way through town
 const lines=data.bus.lines.map(L=>({...L,on:L.stops.map(id=>stops.find(s=>s.id===id)),t:null})),way=L=>{const n=w.net();if(!L.t||L.rev!==n.rev){L.rev=n.rev;const t=line(n,oneWay,L.on);if(!L.base){const keep=n.edges.map(e=>e.shut);n.edges.forEach(e=>{e.shut=null});L.base=line(n,oneWay,L.on);n.edges.forEach((e,i)=>{e.shut=keep[i]})}L.cut=!t;L.round=t?max(0,t.length-L.base.length):0;L.t=t||L.base}return L.t},bound=L=>L.on[L.on.length-1].name
 const calls=(p,n=3)=>lines.flatMap(L=>{const k=L.on.indexOf(p);return k<0||k===L.on.length-1?[]:[{L,k,next:(way(L),departures(L,k,w.day(),w.hour(),w.weather(),n).map(d=>L.cut?{...d,off:true}:L.round>30?{...d,late:d.late+Math.ceil(L.round/400),due:d.due+Math.ceil(L.round/400)/60}:d))}]})
 const state=d=>d.off?'cancelled':d.late>1?d.late+' min late':'on time'
 function sign_(p){const c=calls(p,1).filter(c=>c.next.length).sort((a,b)=>a.next[0].at-b.next[0].at)[0];return c?'Timetable  ·  '+bound(c.L)+' '+clock(c.next[0].at)+', '+state(c.next[0]):'Timetable  ·  no more buses tonight'}
 const wayTo=(L,k,j)=>way(L).stops[j].s-way(L).stops[k].s,ride=(L,k,j)=>fareFor(wayTo(L,k,j))
 function timetable(p,g){
  const shut=busOpen(g.hour,g.weather);if(shut)return g.toast(shut);if(g.wanted)return g.toast('Not while the police are after you');if(g.busy)return g.toast('Finish or set aside your mission first')
  const C=calls(p);if(!C.some(c=>c.next.length))return g.toast('No more buses tonight')
  g.say(C.map(c=>['Timetable','To '+bound(c.L)+': '+(c.next.map(d=>clock(d.at)+(d.off?' cancelled':d.late>1?' ('+d.late+' min late)':'')).join(',  ')||'no more tonight')+'.']),null,
   [...C.flatMap(c=>{const d=c.next.find(d=>!d.off);return d?[{label:'Wait for the '+clock(d.at)+' to '+bound(c.L),run(){
     const left=d.due-w.hour()-LEAD/60;if(left<.05)return g.toast('It is nearly here')
     w.curtain(clock(d.at),()=>{if(S.bus||dist(w.avatar(),p.pole)>30)return;g.pass(max(0,d.due-w.hour()-LEAD/60))})}}]:[]}),{label:'Leave'}])
 }
 // ---- the bus. It comes by the clock to the stop where the player is standing, and leaves with or without them.
 const LEAD=17;let watchIn=0
 function watch(dt){
  if(S.bus||(watchIn-=dt)>0)return;watchIn=.4;if(!w.free())return
  const me=w.avatar(),p=stops.find(p=>dist(me,p.pole)<28);if(!p||busOpen(w.hour(),w.weather()))return
  for(const c of calls(p)){const d=c.next.find(d=>!d.off);if(d&&d.key!==S.gone&&(d.due-w.hour())*60<LEAD)return send(p,c,d)}
 }
 function send(p,{L,k},slot){
  const G=w.service,t=way(L),from=t.stops[k];let d=from.s-95;for(let b=95;b<from.s-14;b+=12){const s=from.s-b,l=t.legs.filter(l=>l.s<=s).pop(),n=w.net().nodes[l.from],k=(s-l.s)/l.e.d,m=w.net().nodes[l.e.a===l.from?l.e.b:l.e.a];d=s;if(b>200||w.hidden(n.x+(m.x-n.x)*k,n.z+(m.z-n.z)*k))break}
  w.roads.dispatch(G,t,max(2,d));S.gone=slot.key;S.bus={phase:'coming',L,k,t,from,pole:p.pole,slot,G,time:0,stay:0,still:0};w.toast('The '+clock(slot.at)+' to '+bound(L)+' is coming',3)
 }
 function release(){const b=S.bus;if(!b)return;b.G.hold=null;b.G.keep=false;b.G.plan=null;S.bus=null}
 function drop(why){release();if(why)w.toast(why,3.5)}
 const riding=()=>S.bus&&(S.bus.phase==='riding'||S.bus.phase==='letoff')
 function alight(text,at,refund){
  const b=S.bus,G=b.G,h=G.face,k=at?.kerb,side={x:G.position.x-cos(h)*2.1,z:G.position.z-sin(h)*2.1},p=w.verge(...(k||[side.x,side.z]));S.eye=null;release();w.land(p,h);w.toast(text,3.5);if(refund)w.refund(b.fare,'Bus fare returned')
 }
 function bus(dt){
  watch(dt);const b=S.bus;if(!b)return;const G=b.G,me=w.avatar(),goal=riding()?b.t.stops[b.at]:b.from;b.time+=dt;b.still=G.v<.2?b.still+dt:0
  // Off the planned way with the stop nowhere ahead: that bus is not coming any more.
  const d=w.roads.ahead(G,goal),here=d!=null&&(d<4.5&&G.v<.2||d<16&&b.still>2)
  if(!G.visible||G.userData.push||!G.plan&&b.phase!=='waiting'&&!b.halt&&d==null){if(riding())return alight('The bus has broken down. The conductor gives your fare back',null,true);return drop('That bus is not coming. The next one is on the timetable')}
  if(b.phase==='coming'){
   G.hold=d==null?null:max(0,d);if(d!=null&&d<14)G.halt=.3
   if(d!=null&&d<60)company(G)
   if(here){b.phase='waiting';b.stay=28;w.door();w.getOff(G);w.toast('The bus to '+bound(b.L)+' is in',3)}
   else if(b.time>100)return drop('The bus is stuck in traffic. The next one is on the timetable')
   if(dist(me,b.pole)>130)return drop()
  }else if(b.phase==='waiting'){
   G.hold=0;G.halt=.3;b.stay-=dt;if(b.stay<0||dist(me,G.position)>70)return drop(dist(me,G.position)<40?'The bus has left':'')
  }else{
   if(b.phase==='letoff'){G.hold=max(0,b.off-G.s);G.halt=.3;if(G.v<.15)return alight('You get down here')}
   else if(b.halt){G.hold=0;G.halt=.3;if((b.halt-=dt)<=0){b.halt=0;b.at++;G.hold=null;b.still=0;w.door()}}
   else{G.hold=d==null?null:max(0,d);if(d!=null&&d<14)G.halt=.3;if(here){if(b.at===b.to)return alight('Arrived: '+goal.name,goal);b.halt=HALT;w.door();w.getOff(G);w.toast(goal.name+'.  Next stop '+b.t.stops[b.at+1].name,3.5)}}
   carry(dt)
  }
 }
 // Seat by a left window, behind the door. The view turns with the bus.
 const SEAT=[-.80,1.42,-.42],v=new T.Vector3(),pose={hip:[...SEAT],yaw:0,pitch:.04,roll:0,sit:1,feet:[[-.92,1.02,-.92],[-.68,1.02,-.92]],hands:[{p:[-.93,1.52,-.78],w:.9},{p:[-.67,1.52,-.78],w:.9}]}
 function carry(){const G=S.bus.G,h=G.face;if(S.was!=null)w.look(turn(S.was,h));S.was=h;const a=w.avatar();a.x=G.position.x;a.z=G.position.z}
 function getOn(g,j,ticket){
  const b=S.bus;if(b?.phase!=='waiting')return g.toast('The bus has left');const to=b.t.stops[j],fare=ride(b.L,b.k,j)
  if(ticket){b.fare=ticket.paid;g.ticket=null}else{if(!g.pay(fare,'Bus fare to '+to.name))return;b.fare=fare}
  b.phase='riding';b.to=j;b.at=b.k+1;b.time=b.still=b.halt=0;S.was=null;S.out=false;w.settle(b.G.face-1.1);b.G.hold=null;w.door();carry();company(b.G)
 }
 function choose(g){
  const b=S.bus;if(g.busy)return g.toast('Finish or set aside your mission first');if(g.wanted)return g.toast('Not while the police are after you')
  b.stay=max(b.stay,24);const t=valid(g),mine=t&&t.line===b.L.id&&t.from===b.from.id?b.t.stops.findIndex(s=>s.id===t.to):-1
  g.say([['Conductor','Get in, get in. Where to?']],null,[...(mine>b.k?[{label:'Show the ticket to '+b.t.stops[mine].name,run:()=>getOn(g,mine,t)}]:[]),...b.t.stops.map((s,j)=>[s,j]).filter(([,j])=>j>b.k&&j!==mine).map(([s,j])=>({label:s.name+'  ₹'+ride(b.L,b.k,j)+'  ·  '+max(1,Math.round(wayTo(b.L,b.k,j)/360))+' min',run:()=>getOn(g,j)})),{label:'Not this one'}])
 }
 // ---- tickets, sold at the stand for the same day
 const valid=g=>g.ticket&&g.ticket.day===g.day?g.ticket:null
 function counter(g,p){
  const from=stops.find(s=>s.id===data.bus.stand.stop),C=calls(from,2),t=valid(g),next=C[0]?.next[0],bye={label:'Leave',run:()=>g.say([[p.keeper,p.bye]])}
  if(t){
   const off=!C.find(c=>c.L.id===t.line)?.next.some(d=>!d.off)||next?.off,back=off?t.paid:max(0,t.paid-5)
   return g.say([[p.keeper,'You have a ticket to '+stops.find(s=>s.id===t.to).name+'. '+(next?'The '+clock(next.at)+' is '+(next.off?'cancelled.':next.late>1?next.late+' minutes late.':'on time.'):'There are no more buses tonight.')]],null,[{label:'Give it back  ₹'+back,run(){g.ticket=null;g.refund(back,'Bus ticket returned');g.toast(off?'The whole fare came back':'Five rupees kept for the paper')}},bye])
  }
  if(busOpen(g.hour,g.weather)||!next)return g.say([[p.keeper,busOpen(g.hour,g.weather)||'The last bus has gone. Try the taxis.']])
  g.say([[p.keeper,p.hello],[p.keeper,'Next is the '+clock(next.at)+', '+(next.off?'and that one is cancelled':next.late>1?next.late+' minutes late':'on time')+'.']],null,[...C.flatMap(({L,k})=>L.on.map((s,j)=>[s,j]).filter(([,j])=>j>k).map(([s,j])=>({label:s.name+'  ₹'+ride(L,k,j),run(){const paid=ride(L,k,j);if(!g.pay(paid,'Bus ticket to '+s.name))return;g.ticket={line:L.id,from:from.id,to:s.id,day:g.day,paid};g.toast('Ticket to '+s.name+'. Show it to the conductor today',4)}}))),bye])
 }
 // A few people already aboard.
 // The conductor stands in the aisle by the door, and walks down it once the bus is rolling.
 let cash=null,aisle=-1.9,to_=-1.9,rest_=0
 const inBus={hip:[-.10,1.93,-1.9],yaw:PI,pitch:.03,roll:0,sit:0,feet:[[-.2,1.02,-1.9],[0,1.02,-1.9]],hands:[null,{p:[.2,2.5,-1.9],w:1}]}
 function collect(dt){
  if(!cash?.actor)return;const G=S.bus?.G||w.service,moving=riding()&&!S.bus.halt;cash.visible=!!G?.visible&&dist(w.avatar(),G.position)<60;if(!cash.visible)return
  if(!moving)to_=-1.9;else if((rest_-=dt)<0){rest_=5+Math.random()*6;to_=[-1.5,-.9,.9,1.9][Math.random()*4|0]}
  const d=to_-aisle,going=abs(d)>.03,v=going?Math.sign(d)*min(abs(d),dt*.55):0;aisle+=v;const s=going?sin(aisle*9):0,face=going?(d>0?PI:0):!moving?-PI/2:to_<0?PI-.5:-.4
  inBus.yaw+=turn(inBus.yaw,face)*min(1,dt*5);inBus.hip[2]=aisle;const c=cos(inBus.yaw),n=sin(inBus.yaw);inBus.feet.forEach((f,i)=>{const e=i?1:-1;f[0]=inBus.hip[0]+c*.10*e+n*s*.17*e;f[2]=aisle+n*.10*e-c*s*.17*e;f[1]=1.02+max(0,going?cos(aisle*9)*e:0)*.05})
  const h=inBus.hands[1].p;h[0]=inBus.hip[0]+c*.22;h[2]=aisle+n*.22;h[1]=2.52;cash.actor.mood.board=inBus
 }
 const others=[];function company(G){
  if(!w.live||others.length)return;cash=w.human(false,0x8d7a4e,'singh');cash.userData.keep=true;G.add(cash);cash.position.set(0,0,0);cash.driver=G;cash.board=inBus
  for(const [x,z] of [[.80,-1.22],[-.80,1.98],[.80,2.78],[.42,.38]].slice(0,w.crowd)){const p=w.human(false,null,null);p.userData.keep=true;G.add(p);p.position.set(0,0,0);p.driver=G;p.board={hip:[x,1.42,z],yaw:0,pitch:.05,roll:0,sit:1,feet:[[x-.12,1.02,z-.5],[x+.12,1.02,z-.5]],hands:[{p:[x-.13,1.52,z-.36],w:.9},{p:[x+.13,1.52,z-.36],w:.9}]};others.push(p)}
 }
 function ask(g){
  const b=S.bus,to=b.t.stops[b.to]
  g.say([['Conductor',b.t.stops[b.at].name+' next. You are down for '+to.name+'.']],null,[{label:'Let me off here',run(){if(S.bus!==b||b.phase!=='riding')return;const G=b.G;b.phase='letoff';b.off=G.s+G.v*G.v/4+3}},{label:'Rest your eyes until '+to.name,run(){w.curtain(to.name.toUpperCase(),()=>{if(S.bus!==b||!riding())return;g.pass(.4);w.roads.dispatch(b.G,b.t,max(2,to.s-1));alight('Arrived: '+to.name,to)})}},{label:'Stay on'}])
 }
 // ---- the boat
 function build(){
  // Near a graphics card the boat is the Blender model; the checks keep this plain one of the same size.
  if(w.piece){const out=new T.Group();w.piece(out,'boat_row',0xa12d23);hull=out;w.scene.add(hull);oars=[-1,1].map(s=>{const o=new T.Group(),i=new T.Group();hull.add(o);o.add(i);i.rotation.y=s>0?0:PI;o.position.set(s*.80,.47,.12);w.piece(i,'oar',0xa12d23);o.s=s;return o});hull.rotation.order='YXZ';hull.visible=false;return hull}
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
  if(mate)mate.visible=crew;hull.visible=true;S.float={vr:.55,vy:-.15};w.settle(h);w.splash(S.boat.x,S.boat.z,.5);g.toast(crew?'Point the way and the boatman rows. Tie up at either stand':'Forward to row, left and right to turn. Tie up at either stand',5)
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
  const t=w.clock(),o=oars,F=S.float,swing=(1-(S.rest??1))*cos(b.phase)
  // Whoever rows leans back and forth over the thwart, one oar alone lifts its side, and a turn at speed makes her heel.
  afloat(F,dt,{x:b.x,z:b.z,h:b.h,t,wind,load:b.crew?[[72,0,-.12+swing*.16],[70,0,1.2]]:[[72,.02*sin(t*.7),-.12+swing*.16]],push:[b.pull*-26,b.w*b.u*55+i.x*b.pull*38]})
  hull.position.set(b.x,F.y,b.z);hull.rotation.set(F.p,-b.h,F.r)
  // Her stem parts the water and the wake spreads behind her.
  if((S.wake=(S.wake||0)-dt)<0&&abs(b.u)>.25){S.wake=.10;const k=b.u>0?1:-1,q=min(1,abs(b.u)/2.2);w.splash(b.x+sin(b.h)*1.9*k,b.z-cos(b.h)*1.9*k,.10+.20*q);for(const e of [-1,1])w.splash(b.x-sin(b.h)*1.7*k+cos(b.h)*.45*e,b.z+cos(b.h)*1.7*k+sin(b.h)*.45*e,-.07*q)}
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
 return {uses,stops,lines,way,piers,moored,stalls,counter,calls,state:S,get aboard(){return !!S.boat||!!riding()},get wind(){const k=WIND[w.weather()]??.2;return {to:Math.atan2(cos(GUST),-sin(GUST)),k,says:k<.25?'light air':k<.6?'breeze':k<1.1?'fresh wind':'strong wind'}},get boating(){return !!S.boat},get riding(){return !!riding()},get service(){return w.service},get hull(){return hull},
  update(dt){bus(dt);collect(dt);sail(dt);notice(dt);if(!S.boat&&!riding())S.was=null},place,
  // What E does. Undefined means nothing out here concerns the player.
  reach(g){
   if(S.boat){const p=berthNear();return p&&hypot(S.boat.u,S.boat.v)<1.6?{label:'Tie up at '+p.name,run:tie}:null}
   if(riding()){const b=S.bus;return b.phase!=='riding'?null:b.halt?{label:'Get down at '+b.t.stops[b.at].name,run(){if(S.bus===b&&b.halt)alight('You get down at '+b.t.stops[b.at].name,b.t.stops[b.at])}}:{label:'Speak to the conductor',run:()=>ask(g)}}
   if(S.bus?.phase==='waiting'&&dist(w.avatar(),S.bus.G.position)<6.5){const G=S.bus.G,a=w.avatar(),x=a.x-G.position.x,z=a.z-G.position.z,c=cos(G.rotation.y),n=sin(G.rotation.y);// How far its side is: somebody standing closer than that is spoken to first.
    return {label:'Board the bus to '+bound(S.bus.L),run:()=>choose(g),d:hypot(Math.max(0,abs(x*c-z*n)-1.25),Math.max(0,abs(x*n+z*c)-4.2))}}
  },
  // Window seat, or from outside once V is pressed.
  eye(out){const G=w.service,seated=!!riding()&&!S.out;G.userData.body?.cabin(seated?1:0);if(!seated)return null;out.set(SEAT[0]+.12,SEAT[1]+.72,SEAT[2]+.16).applyQuaternion(G.quaternion).add(G.position);return out},
  toggle(){if(!riding())return false;S.out=!S.out;return true},
  // Moved by a mission, a save or a switch: whatever was going on ends quietly.
  reset(){release();if(S.boat){S.boat=null;hull.visible=false}S.was=null},
  // Where a save should put somebody who is out on the water or in the bus.
  anchor(){if(S.boat){const p=piers.reduce((m,p)=>hypot(p.end.x-S.boat.x,p.end.z-S.boat.z)<hypot(m.end.x-S.boat.x,m.end.z-S.boat.z)?p:m);return p.end}if(riding()){const [x,z]=S.bus.t.stops[S.bus.at].kerb;return {x,z}}return null}}
}
