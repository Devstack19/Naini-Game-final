// Traffic. Every vehicle follows a smooth lane through the real street network, on the left, keeps its distance,
// takes turns at junctions, eases past anything parked and sounds its horn. None appears or leaves in view.
const {sin,cos,hypot,PI,abs,min,max,atan2,floor,random,sqrt,exp}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,delta=(a,b)=>atan2(sin(b-a),cos(b-a)),pick=l=>l[random()*l.length|0]
export const ONE_WAY=/^(Upper|Lower) Mall Road$/
export function createTraffic(w,cars,size){
 const {park,floorY,inside,valid}=w,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),me=()=>w.avatar(),holds=new Map(),things=[]
 let clock=0,roads=null,close=[],closeAt=null,closeIn=0,was=null,spawnIn=0
 const net=()=>w.net(),nodeAt=i=>net().nodes[i],far=(e,n)=>e.a===n?e.b:e.a
 const oneWay=e=>e.one??=ONE_WAY.test(e.name||''),closed=(e,need)=>!!e.shut&&e.shut.includes(need>=3?'bus':need>=2.2?'truck':'car'),open=(e,from,need)=>e.w>=need&&!closed(e,need)&&(!oneWay(e)||e.a===from)&&net().main.car.has(e.a)
 const degree=n=>nodeAt(n).ways??=nodeAt(n).out.filter(e=>e.w>=2&&net().main.car.has(e.a)).length
 const laneOf=(e,g)=>oneWay(e)?1.25:min(1.42,e.w-g.half-.08)
 function survey(p){
  if(closeAt&&dist(closeAt,p)<40&&closeIn>0)return;closeAt={x:p.x,z:p.z};closeIn=6
  roads??=net().edges.filter(e=>e.w>=2.1&&net().main.car.has(e.a)&&valid(nodeAt(e.a).x,nodeAt(e.a).z)&&valid(nodeAt(e.b).x,nodeAt(e.b).z))
  close=[];for(const e of roads){const a=nodeAt(e.a),b=nodeAt(e.b),x=(a.x+b.x)/2,z=(a.z+b.z)/2,d=hypot(x-p.x,z-p.z);if(d<250)close.push({e,d,k:e.d*(e.w>4?2:e.w>3?1.5:.55)*(/Mall/.test(e.name||'')?1.5:1)*(d<130?1.4:.6)})}
 }
 function wanted(p){
  const len=close.reduce((s,q)=>s+q.e.d*(q.e.w>3?1:.5),0),h=w.hour(),day=h<5?.18:h<7?.45:h<9?.9:h<11?1:h<16?.9:h<20?1:h<22?.6:.3,sky={storm:.6,snow:.5,rain:.85,fog:.8}[w.weather()]??1
  return Math.round(clamp(len/72,1,size)*day*sky)
 }
 // ---- the lane ahead, as points a metre or so apart
 function begin(g,e,from,s){
  g.half??=w.halfOf(g)[0];g.len??=w.halfOf(g)[1];g.P=[];g.done=1;g.turns=[];g.edge=e;g.from=from;g.i=0
  const a=nodeAt(from),b=nodeAt(far(e,from)),ux=(b.x-a.x)/e.d,uz=(b.z-a.z)/e.d,o=laneOf(e,g),back=max(0,s-9)
  // A short run-up behind the start, so the tail of the vehicle has somewhere to be.
  for(let k=9;k>0;k-=1.5)add(g,a.x+ux*(back-k)+uz*o,a.z+uz*(back-k)-ux*o,e);stretch(g,e,from,back,o);g.s=9+(s-back);g.o=g.oTo=0;g.ex=g.ez=0;g.wait=0;g.hornIn=1+random()*3
 }
 function add(g,x,z,e){const P=g.P,q=P[P.length-1],d=q?hypot(x-q.x,z-q.z):0;if(q&&d<.05)return;P.push({x,z,c:q?q.c+d:0,e})}
 function stretch(g,e,from,s0,o){
  const a=nodeAt(from),b=nodeAt(far(e,from)),ux=(b.x-a.x)/e.d,uz=(b.z-a.z)/e.d,end=e.d-min(corner(far(e,from)),e.d*.42);if(s0<end)for(let s=s0;;s=min(end,s+2.4)){add(g,a.x+ux*s+uz*o,a.z+uz*s-ux*o,e);if(s>=end)break}
 }
 const corner=n=>degree(n)>2?5.2:2.6
 function next(g){
  // A bus on a timetable knows its way; once that is used up it is ordinary traffic again.
  if(g.plan){const l=g.plan.shift(),n=far(g.edge,g.from);if(!g.plan.length)g.plan=null;if(l&&l.from===n)return l.e;g.plan=null}
  const n=far(g.edge,g.from),all=nodeAt(n).out.filter(e=>e!==g.edge&&open(e,n,g.need)),h=heading(nodeAt(g.from),nodeAt(n)),usable=all.filter(e=>abs(delta(h,heading(nodeAt(n),nodeAt(far(e,n)))))<2.35)
  if(g.aim&&usable.length>1){const best=usable.map(e=>[e,dist(nodeAt(far(e,n)),g.aim)]).sort((a,b)=>a[1]-b[1]);return best[0][0]}
  if(usable.length){let k=usable.map(e=>(e.w>4?2.4:e.w>3?1.6:.6)*(degree(far(e,n))<2?.05:1)),r=random()*k.reduce((a,b)=>a+b,0),i=0;while(i<k.length-1&&(r-=k[i])>0)i++;return usable[i]}
  return null
 }
 const heading=(a,b)=>atan2(b.x-a.x,a.z-b.z)
 function extend(g){
  while(g.P[g.P.length-1].c-g.s<74){
   const n=far(g.edge,g.from),q=nodeAt(n),e=next(g),last=g.P[g.P.length-1]
   if(!e){ // the road ends: swing round
    if(g.ending)return;const a=nodeAt(g.from),h=heading(a,q),o=laneOf(g.edge,g),back=g.edge;if(oneWay(back)){g.ending=true;return}
    for(let k=0;k<=8;k++){const t=h+PI*k/8,r=o+.55*sin(PI*k/8);add(g,q.x-cos(t)*r+sin(h)*sin(PI*k/8)*2.2,q.z-sin(t)*r-cos(h)*sin(PI*k/8)*2.2,back)}g.from=n;stretch(g,back,n,min(3,back.d*.4),o);continue
   }
   const b=nodeAt(far(e,n)),ux=(b.x-q.x)/e.d,uz=(b.z-q.z)/e.d,o=laneOf(e,g),o0=laneOf(g.edge,g),a=nodeAt(g.from),vx=(q.x-a.x)/g.edge.d,vz=(q.z-a.z)/g.edge.d,s0=min(corner(n),e.d*.42),x2=q.x+ux*s0+uz*o,z2=q.z+uz*s0-ux*o
   // Meet at the point where both lanes cross, rounded off.
   const m=(o+o0)/2,nx=uz+vz,nz=-ux-vx,l=nx*nx+nz*nz,k=l>.3?min(1.6,2/l*1)*m:0,cx=q.x+nx*k,cz=q.z+nz*k,x0=last.x,z0=last.z,span=hypot(x2-x0,z2-z0),N=max(2,Math.ceil(span/1.1))
   if(degree(n)>2)g.turns.push({n,s:last.c+span/2,from:g.edge,to:e,turn:delta(atan2(vx,-vz),atan2(ux,-uz))})
   for(let i=1;i<=N;i++){const t=i/N,u=1-t;add(g,x0*u*u+cx*2*u*t+x2*t*t,z0*u*u+cz*2*u*t+z2*t*t,e)}
   g.edge=e;g.from=n;stretch(g,e,n,s0,o)
  }
  // Round off the kinks of the surveyed line before anyone drives over it.
  const P=g.P,z=P.length-7;if(z>g.done+4){for(let k=0;k<9;k++){let px=P[g.done-1].x,pz=P[g.done-1].z;for(let i=g.done;i<z;i++){const p=P[i],q=P[i+1],x=p.x,y=p.z;p.x=(px+x*2+q.x)/4;p.z=(pz+y*2+q.z)/4;px=x;pz=y}}for(let i=g.done;i<P.length;i++)P[i].c=P[i-1].c+hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);g.done=z}
  // Forget the road well behind.
  if(g.s-g.P[0].c>60){let k=0;while(g.P[k+1].c<g.s-24)k++;g.P.splice(0,k);g.i=max(0,g.i-k);g.done=max(1,g.done-k)}
  while(g.turns.length&&g.turns[0].s<g.s-g.len-7){const t=g.turns.shift();if(holds.get(t.n)?.g===g)holds.delete(t.n)}
 }
 const spot={x:0,z:0,a:0,e:null}
 function on(g,s,out=spot){
  const P=g.P;let i=g.i;while(i<P.length-2&&P[i+1].c<s)i++;while(i>0&&P[i].c>s)i--;const a=P[i],b=P[i+1],t=(s-a.c)/(b.c-a.c);out.x=a.x+(b.x-a.x)*t;out.z=a.z+(b.z-a.z)*t;out.a=atan2(b.x-a.x,a.z-b.z);out.e=b.e;out.i=i;return out
 }
 // ---- coming and going
 function clear(x,z,r,but){for(const g of cars)if(g!==but&&g.visible&&hypot(g.position.x-x,g.position.z-z)<r)return false;return !w.vehicleAt(x,z,2.4,but)&&dist(me(),{x,z})>9}
 function enter(g,fresh=false){
  const a=me();g.half??=w.halfOf(g)[0];g.len??=w.halfOf(g)[1];let sum=0;for(const q of close)if(q.e.w>=g.need)sum+=q.k;if(!sum)return false
  for(let k=0;k<14;k++){
   let r=random()*sum,q=null;for(q of close)if(q.e.w>=g.need&&(r-=q.k)<0)break;const e=q.e;if(e.w<g.need||e.d<3||closed(e,g.need))continue
   const from=oneWay(e)||random()<.5?e.a:e.b,s=random()*e.d;begin(g,e,from,s);const p=on(g,g.s),d=dist(p,a);if(d<(fresh?16:34)||d>235||!clear(p.x,p.z,g.len*2+9,g))continue;if(!fresh&&d<175&&!w.hidden(p.x,p.z))continue
   g.v=(fresh?.7:.9)*limit(g,e);g.face=p.a;g.visible=true;g.gone=0;g.userData.push=g.userData.down=null;g.userData.last_=null;g.bold=.88+random()*.26;g.crewed=true;g.halt=g.back=g.yield=0;g.haltIn=20+random()*70;extend(g);park(g,p.x,p.z,p.a);return true
  }
  g.visible=false;return false
 }
 function leave(g){g.visible=false;g.plan=null;for(const [n,h] of holds)if(h.g===g)holds.delete(n)}
 // Put a vehicle on a planned route, `s` metres along it, and keep it until it is released.
 function dispatch(g,t,s){
  leave(g);let i=t.legs.length-1;while(i>0&&t.legs[i].s>s)i--;const l=t.legs[i]
  begin(g,l.e,l.from,min(l.e.d-.1,max(0,s-l.s)));g.plan=t.legs.slice(i+1);if(!g.plan.length)g.plan=null
  extend(g);const p=on(g,g.s,{});for(const c of cars)if(c!==g&&c.visible&&!c.keep&&dist(c.position,p)<g.len+c.len+5)leave(c)
  g.v=.6*limit(g,l.e);g.face=p.a;g.visible=true;g.gone=0;g.keep=true;g.userData.push=g.userData.down=null;g.userData.last_=null;g.bold=1;g.crewed=true;g.halt=0;g.hold=null;g.ending=false;park(g,p.x,p.z,p.a)
 }
 // Metres still to go to a stop, once it is on the stretch of lane being driven. Negative after passing it.
 function ahead(g,q){
  let best=null,d=9;for(const p of g.P||[]){if(p.e!==q.e)continue;const k=hypot(p.x-q.x,p.z-q.z);if(k<d){d=k;best=p}}
  return best&&best.c+(q.x-best.x)*q.ux+(q.z-best.z)*q.uz-g.s
 }
 const limit=(g,e)=>(e.w>4?11:e.w>3?/Mall/.test(e.name||'')?6.6:8.6:5.6)*(g.need>=3?.86:g.userData.bike?1.08:1)*(g.bold||1)*(.6+.4*w.grip())
 // ---- driving
 function gather(){
  things.length=0;const a=me(),car=w.ride()
  const body=(g,vx,vz,kind)=>{const h=w.halfOf(g),A=-g.rotation.y,n=h[1]>3?5:h[1]>1.4?3:1,r=h[1]>1.4?h[0]+.06:.5;for(let i=0;i<n;i++){const t=n>1?(i/(n-1)*2-1)*(h[1]-r*.8):0;things.push({x:g.position.x+sin(A)*t,z:g.position.z-cos(A)*t,r,vx,vz,kind,g})}}
  for(const g of cars)if(g.visible)body(g,sin(g.face)*(g.v||0),-cos(g.face)*(g.v||0),g.userData.push?'still':'car')
  for(const g of w.parked())if(g.visible!==false&&dist(g.position,a)<270)if(g===car){const v=w.speed(),A=-g.rotation.y;body(g,sin(A)*v,-cos(A)*v,'you')}else body(g,0,0,'still')
  if(!car&&!w.wet())things.push({x:a.x,z:a.z,r:.42,vx:0,vz:0,kind:'you',g:null})
  for(const p of w.folk())if(p.on&&!p.indoor)things.push({x:p.x,z:p.z,r:p.rag?.6:.34,vx:sin(p.h)*p.v,vz:-cos(p.h)*p.v,kind:p.rag?'still':'walker',p})
  if(w.barriers)for(const t of w.barriers())if(dist(t,a)<270)things.push(t)
 }
 function go(g,dt){
  extend(g);const len=g.len,near=[],reach=9+g.v*2.6+len,here=on(g,g.s,{});g.i=max(0,here.i-6);const X=g.position.x,Z=g.position.z,W=here.e.w,L=laneOf(here.e,g),one=oneWay(here.e)
  // Everything ahead in lane coordinates: metres along the lane and metres to its right.
  const ahead=[];for(let d=-len-2;d<reach+26;d+=1.7){const s=g.s+d;if(s<g.P[0].c||s>g.P[g.P.length-1].c)continue;ahead.push({...on(g,s,{}),d})}
  for(const t of things){if(t.g===g)continue;const dx=t.x-X,dz=t.z-Z;if(dx*dx+dz*dz>(reach+30)**2)continue;let best=1e9,q=null;for(const p of ahead){const k=(p.x-t.x)**2+(p.z-t.z)**2;if(k<best){best=k;q=p}}if(!q||best>64)continue
   const u=t.x-q.x,v=t.z-q.z;near.push({t,d:q.d+u*sin(q.a)-v*cos(q.a),lat:u*cos(q.a)+v*sin(q.a),along:t.vx*sin(q.a)-t.vz*cos(q.a)})}
  // A hold-up ahead: ease round it when there is room and nobody is coming.
  const tight=g.wait>4?.08:.3,room=(n,o)=>abs(n.lat-o)-(g.half+n.t.r),inWay=(o,from,to,m)=>near.filter(n=>n.d+n.t.r>from&&n.d-n.t.r<to&&room(n,o)<m)
  const slow=near.filter(n=>n.along<1.9&&n.along>-1.6&&n.d>-len-n.t.r-.4&&n.d<9+g.v*2.2+len&&!(n.t.kind==='car'&&n.t.g?.wait>=0&&n.t.g.queue))
  let want=0;const right=L+W-g.half-.05,left=L-W+g.half+.05
  if(slow.some(n=>room(n,0)<tight)){
   const options=[];for(const n of slow){if(room(n,0)>=tight&&room(n,g.o)>=tight)continue;options.push(n.lat+n.t.r+g.half+tight+.12,n.lat-n.t.r-g.half-tight-.12)}
   options.sort((a,b)=>abs(a-g.o*.6)-abs(b-g.o*.6));want=null
   for(const o of options){if(o>right||o<left||slow.some(n=>room(n,o)<tight))continue;if(!one&&o>.35&&near.some(n=>n.along<-1.6&&n.d>0&&n.d<14+g.v*3-n.along*3&&room(n,o)<.35))continue;want=o;break}
   if(want===null)want=g.o
  }
  g.oTo=g.halt>0?left*.8:g.back>0||clock<g.yield?left:want
  // Stopped nose to nose with something parked, a driver shuffles over rather than wait for ever.
  const lateral=clamp(g.oTo-g.o,-1,1)*min(.34*max(g.v,g.back>0?1.7:0,g.wait>6&&g.why?.kind==='still'?.7:0),1.3),rate=mix(g.oRate||0,lateral,1-exp(-dt*5));g.oRate=rate;g.o+=rate*dt
  // Distance to whatever is in the way.
  let gap=1e9,vLead=0,who=null;for(const n of near){if(n.t.g&&n.t.g===g.past&&clock<g.pastTill||n.t.p&&n.d<len&&abs(n.lat-g.o)<g.half*.7)continue;const front=n.d-n.t.r-len;if(n.d<0||front>reach)continue;const m=n.d<len+n.t.r*.5?-.1:g.wait>2.5?.1:n.t.kind==='walker'||n.t.kind==='you'?.32:.12;if(min(room(n,g.o),room(n,g.oTo)+.05)>=m)continue;if(n.along<-1.6&&room(n,g.o)>-.25&&n.t.kind==='car')continue;if(front<gap){gap=front;vLead=max(0,n.along);who=n.t}}
  g.queue=who?.kind==='car'
  // On a road too narrow to pass, whoever meets you backs up to the edge and waits until you are by; those behind back up too.
  const mine=w.ride(),onto=who?.kind==='you'&&mine,facing=onto&&cos(delta(g.face,-mine.rotation.y))<0,push=who?.g?.back>0&&gap<3
  if(!(g.back>0)&&!g.userData.push&&(onto&&(g.wait>(facing?3:7)&&gap<9||!facing&&w.speed()<-.3&&gap<2.5)||push)){g.back=push?5:9;g.backTill=clock+9}
  let astern=0;if(g.back>0){
   let free=g.s-len*.62-g.P[0].c-.3;for(const n of near)if(n.d<0&&room(n,g.o)<.12)free=min(free,-n.d-n.t.r-len)
   astern=clamp((free-.5)*1.2,0,1.7);g.back-=astern*dt;if(clock>g.backTill)g.back=0;if(!(g.back>0)){g.back=0;g.yield=clock+5;g.wait=0}
  }
  // Corners and road width set the pace.
  let v0=limit(g,here.e);if(abs(g.o)>.5)v0=min(v0,4.8);if(w.pace)for(const d of [-1.2,0,1.2,3,5,7.5,10]){const p=on(g,min(g.s+d,g.P[g.P.length-1].c-.1),{}),q=L+g.o,v=w.pace(p.x+cos(p.a)*q,p.z+sin(p.a)*q);if(v!=null)v0=min(v0,sqrt(v*v+max(0,d)*3.4))} // eases over humps and holes
  for(let d=2;d<4+g.v*2.2;d+=2.5){const p=on(g,min(g.s+d,g.P[g.P.length-1].c-.1),{}),q=on(g,min(g.s+d+2.5,g.P[g.P.length-1].c-.05),{}),k=abs(delta(p.a,q.a))/2.5;v0=min(v0,sqrt(1.9/max(k,1e-3)+d*2.4))}
  // One at a time through a junction, except behind the one that is already through.
  const j=g.turns.find(t=>t.s>g.s-1);g.signal=j&&j.s-g.s<26&&abs(j.turn)>.45?Math.sign(j.turn):0
  if(j&&j.s-g.s-len<12){
   const h=holds.get(j.n);if(!h||h.g===g||!h.g.visible||h.g.userData.push||clock-h.t>7||dist(h.g.position,nodeAt(j.n))>22){if(h?.g!==g){const rival=cars.find(c=>c!==g&&c.visible&&c.turns?.some(t=>t.n===j.n&&t.s-c.s<14&&t.s-c.s>0)&&c.P&&on(c,c.s,{}).e.w>here.e.w+.5);if(!rival||g.wait>3)holds.set(j.n,{g,t:clock});else stop(j)}}
   else if(h.from!==j.from&&h.g.lastFrom!==j.from)stop(j)
   if(holds.get(j.n)?.g===g)g.lastFrom=j.from
  }
  function stop(j){const d=j.s-5.4-len-g.s;if(d>-1.5&&d<gap){gap=max(.05,d+1.6);vLead=0;who={kind:'junction',n:j.n,g:holds.get(j.n)?.g}}}
  if(g.ending){const d=g.P[g.P.length-1].c-g.s-len-1;if(d<gap){gap=max(.05,d);vLead=0}if(d<2)g.gone=9}
  if(g.back>0||clock<g.yield&&near.some(n=>n.t.kind==='you'&&n.d>-len&&n.d<14))v0=0
  if(g.hold!=null)v0=min(v0,sqrt(2.1*max(0,g.hold-.6))) // told to stop at a place
  // Taxis and buses pull in now and then.
  if(g.stops&&!g.keep&&g.halt<=0&&(g.haltIn-=dt)<0&&here.e.w>3&&!one&&!j){g.halt=5+random()*6;g.haltIn=50+random()*90}if(g.halt>0){g.halt-=dt;v0=g.halt>1?max(0,(g.halt-4)*1.2):v0}
  const a=g.userData.bike?2.6:g.need>=3?1.25:1.9,b=3.2,sx=1.7+max(0,g.v*1.05+g.v*(g.v-vLead)/(2*sqrt(a*b)));let acc=a*(1-(g.v/max(v0,.1))**4-(gap<1e8?(sx/max(gap,.15))**2:0));if(v0<.2)acc=-3
  g.v=max(0,g.v+clamp(acc,-9,a)*dt);if(gap<.35)g.v=0;g.brake=acc<-.7
  g.why=who;g.wait=g.v<.3&&g.halt<=0?g.wait+dt:max(0,g.wait-dt*2)
  // Two that wait for each other: one of them squeezes through.
  const rival=who?.g;if(g.wait>3.2&&rival&&rival.why?.g===g&&rival.past!==g&&!g.userData.push){g.past=rival;g.pastTill=clock+4.5}
  // The same for a ring of several, or one that waits for whoever has the junction.
  else if(g.wait>5&&rival&&rival!==g&&!g.userData.push&&!(g.past===rival&&clock<g.pastTill)){
   let c=rival;for(let n=0;c&&c!==g&&n<9;n++)c=c.wait>2?c.why?.g:null
   if(c===g){g.past=rival;g.pastTill=clock+4.5;if(who.kind==='junction')holds.set(who.n,{g,t:clock})}
  }
  // Patience runs out.
  g.hornIn-=dt;if(g.hornIn<0){const you=who?.kind==='you',folk=who?.kind==='walker';if((you&&g.wait>.8||folk&&g.wait>.7||g.wait>4&&random()<.3)){w.horn(g);if(who?.p)w.aside(who.p,g);g.hornIn=you?1.6+random()*3:4+random()*7;if(you&&g.wait>3&&random()<.6)w.shout(g)}else g.hornIn=.5+random()*.8}
  if(random()<dt*.012&&abs(g.curve||0)>.05)w.horn(g,.6) // a warning before a blind bend, as everyone does up here
  // Move, turning about the wheels.
  g.s+=(g.v-(g.v<.05?astern:0))*dt;const wb=len*.62,f=on(g,min(g.s+wb,g.P[g.P.length-1].c-.02),{}),r=on(g,max(g.s-wb,g.P[0].c+.02),{}),shift=(p)=>({x:p.x+cos(p.a)*g.o,z:p.z+sin(p.a)*g.o}),F=shift(f),R=shift(r),aim=atan2(F.x-R.x,R.z-F.z)+atan2(rate,max(1.5,g.v))*(g.v>.4?1:0)
  const fade=exp(-g.v*dt/4.2);g.ex*=fade;g.ez*=fade;const pull=hypot(g.ex,g.ez)>.05?atan2(-(g.ex*cos(aim)+g.ez*sin(aim)),4.2):0
  const turn=delta(g.face,aim+pull),old=g.face;g.face+=turn*(1-exp(-dt*(g.lost>0?min(5,g.v*1.3+.2):14)));if(g.lost>0)g.lost-=dt;g.curve=mix(g.curve||0,delta(old,g.face)/max(dt,1e-3)/max(1.2,g.v),1-exp(-dt*8));g.turning=clamp(g.curve*len*1.4,-.6,.6)
  const x=(F.x+R.x)/2+g.ex,z=(F.z+R.z)/2+g.ez;park(g,x,z,g.face);if(g.userData.bike){g.leaning=mix(g.leaning||0,clamp(-g.curve*g.v*g.v/9.8,-.55,.55),1-exp(-dt*6));g.rotation.z+=g.leaning}
  if(!w.live&&!g.userData.bike){const l=len*.6,dy=floorY(x+sin(g.face)*l,z-cos(g.face)*l)-floorY(x-sin(g.face)*l,z+cos(g.face)*l);g.rotation.order='YXZ';g.rotation.x=clamp(atan2(dy,2*l),-.5,.5)}
 }
 // Shoved off course: find the road again from wherever the slide ended.
 function rejoin(g){
  const x=g.position.x,z=g.position.z,h=-g.rotation.y,q=net().snap(x,z);if(!q||q.gap>14){g.gone=9;g.v=0;return}
  const a=nodeAt(q.e.a),b=nodeAt(q.e.b),fwd=oneWay(q.e)||cos(delta(heading(a,b),h))>=0,from=fwd?q.e.a:q.e.b,s=(fwd?q.t:1-q.t)*q.e.d;begin(g,q.e,from,s);extend(g);const p=on(g,g.s,{});g.ex=x-p.x;g.ez=z-p.z;g.face=h;g.v=0;g.lost=6
 }
 // A road has closed or opened: whoever had it planned turns off before it.
 let seen=0
 function replan(){for(const g of cars){if(!g.visible||!g.P||g.keep)continue;const here=on(g,g.s,{}).e,k=g.P.findIndex(p=>p.c>g.s+g.len+2&&p.e!==here&&closed(p.e,g.need));if(k<3)continue
  const bad=g.P[k].e;g.P.length=k;const e=g.P[k-1].e,n=[e.a,e.b].find(n=>n===bad.a||n===bad.b);if(n==null){g.gone=9;continue}g.edge=e;g.from=far(e,n);g.done=max(1,min(g.done,k-1));g.turns=g.turns.filter(t=>t.s<g.P[k-1].c);g.plan=null;g.ending=false}}
 // Nobody stays parked where earth has come down: whoever stood between the two barriers is gone while the dust is up.
 function clearSlide(){const t=w.barriers?.()||[];for(let i=0;i+1<t.length;i+=2){const m={x:(t[i].x+t[i+1].x)/2,z:(t[i].z+t[i+1].z)/2},R=dist(t[i],t[i+1])/2;for(const g of cars)if(g.visible&&!g.keep&&!(g.v>1)&&dist(g.position,m)<R)leave(g)}}
 function update(dt){
  clock+=dt;closeIn-=dt;spawnIn-=dt;const a=me();if(!net())return
  if(net().rev!==seen){seen=net().rev;replan()}
  if(!was||dist(was,a)>90){survey(a);let n=wanted(a);for(const g of cars)if(g.visible&&!g.keep&&dist(g.position,a)>150)leave(g);let c=cars.filter(g=>g.visible).length;for(const g of mixed())if(!g.visible&&c<n&&enter(g,true))c++}
  was={x:a.x,z:a.z};survey(a);gather()
  if(spawnIn<=0){spawnIn=.35;clearSlide();const n=wanted(a);let c=0;for(const g of cars)if(g.visible)c++;if(c<n){const g=pick(cars.filter(g=>!g.visible&&!g.service));if(g)enter(g)}
   for(const g of cars){if(!g.visible||g.keep)continue;const d=dist(g.position,a);if(d>290||(d>240||g.gone>5||g.wait>14||c>n+2&&d>90)&&w.hidden(g.position.x,g.position.z)&&d>30)leave(g)}}
  for(const g of cars){if(!g.visible)continue;if(g.userData.push){g.shoved=true;continue}if(g.shoved){g.shoved=false;g.daze=1.2+random()*1.6;rejoin(g);continue}if(g.daze>0){g.daze-=dt;g.v=0;g.brake=true;continue}if(g.crewed===false||!g.P){g.v=0;continue}go(g,dt)}
 }
 const mixed=()=>cars.filter(g=>!g.service).map(g=>[random(),g]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
 return {cars,update,dispatch,ahead,enter,leave,begin,extend,on,rejoin,wanted,oneWay,reset(){was=null;closeAt=null},get near(){return close}}
}
