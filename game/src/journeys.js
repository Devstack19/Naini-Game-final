// Getting about without driving: the town bus and its timetable, and a rowing boat hired by the lake.
// The rules are here and need no graphics. main.js draws the bus and the boat, game.js sells the tickets, missions.json holds stops, piers and prices.
const {sin,cos,hypot,abs,min,max,atan2,exp,PI}=Math,clamp=(v,a,b)=>max(a,min(b,v)),turn=(a,b)=>atan2(sin(b-a),cos(b-a))
// ---- a route is a list of legs: a road segment and the end it is entered from
// Shortest way over directed segments, so a one-way road is respected and the bus never turns on the spot.
export function wayFor(net,oneWay,need=3){
 const N=net.nodes,far=(e,n)=>e.a===n?e.b:e.a,cls=need>=3?'bus':need>=2.2?'truck':'car',ok=(e,n)=>e.w>=need&&!e.shut?.includes(cls)&&net.main.car.has(e.a)&&(!oneWay(e)||e.a===n),head=(e,n)=>{const a=N[n],b=N[far(e,n)];return atan2(b.x-a.x,a.z-b.z)}
 return function(first,to){ // first: a leg to continue from; to: {x,z}
  const goal=nearest(net,to,need),key=l=>l.e.id_+(l.from===l.e.a?'+':'-');if(!goal)return null
  net.edges.forEach((e,i)=>e.id_=i);const best=new Map(),queue=[{l:first,c:0,p:null}];best.set(key(first),0)
  while(queue.length){
   let k=0;for(let i=1;i<queue.length;i++)if(queue[i].c<queue[k].c)k=i;const q=queue.splice(k,1)[0]
   if(q.l.e===goal.e&&q.p){const out=[];for(let s=q;s.p;s=s.p)out.unshift(s.l);return out}
   if(q.c>(best.get(key(q.l))??1e9))continue
   const n=far(q.l.e,q.l.from),h=head(q.l.e,q.l.from)
   for(const e of N[n].out){if(e===q.l.e||!ok(e,n)||abs(turn(h,head(e,n)))>2.2)continue;const l={e,from:n},c=q.c+e.d;if(c<(best.get(key(l))??1e9)){best.set(key(l),c);queue.push({l,c,p:q})}}
  }
  return null
 }
}
export function nearest(net,p,need=3){
 let best=null,d=1e9;for(const e of net.edges){if(e.w<need||!net.main.car.has(e.a))continue;const a=net.nodes[e.a],b=net.nodes[e.b],u=b.x-a.x,v=b.z-a.z,t=clamp(((p.x-a.x)*u+(p.z-a.z)*v)/(u*u+v*v||1),0,1),q=hypot(a.x+u*t-p.x,a.z+v*t-p.z);if(q<d){d=q;best={e,t,x:a.x+u*t,z:a.z+v*t,gap:q}}}
 return best
}
// A line: a run-up of road behind the first stop for the bus to come along, then the way past every stop in turn.
export function line(net,oneWay,list,back=240,need=3){
 const N=net.nodes,far=(e,n)=>e.a===n?e.b:e.a,way=wayFor(net,oneWay,need),spot=s=>({x:s.at[0],z:s.at[1]}),near=list.map(s=>nearest(net,spot(s),need)),at=near[0];if(near.some(q=>!q)||at.e===near[1].e)return null
 let best=null;for(const from of [at.e.a,at.e.b]){if(oneWay(at.e)&&from!==at.e.a)continue;const more=way({e:at.e,from},spot(list[1]));if(!more)continue;const c=more.reduce((s,l)=>s+l.e.d,0)+(from===at.e.a?1-at.t:at.t)*at.e.d;if(!best||c<best.c)best={c,from,more}}
 if(!best)return null
 const legs=[{e:at.e,from:best.from}],head=(e,n)=>{const q=N[n],r=N[far(e,n)];return atan2(r.x-q.x,q.z-r.z)};let run=0
 while(run<back){const f=legs[0],h=head(f.e,f.from),q=N[f.from].out.filter(e=>e!==f.e&&e.w>=need&&!legs.some(l=>l.e===e)&&(!oneWay(e)||e.b===f.from)).map(e=>({e,from:far(e,f.from)})).map(l=>[abs(turn(head(l.e,l.from),h)),l]).filter(q=>q[0]<1.6).sort((x,y)=>x[0]-y[0])[0];if(!q)break;legs.unshift(q[1]);run+=q[1].e.d}
 const at_=[legs.length-1];legs.push(...best.more);at_.push(legs.length-1)
 for(let i=2;i<list.length;i++){const more=way({...legs[legs.length-1]},spot(list[i]));if(!more)return null;legs.push(...more);at_.push(legs.length-1)}
 let sum=0;for(const l of legs){l.s=sum;sum+=l.e.d}
 const stops=list.map((s,k)=>{const i=at_[k],q=near[k],l=legs[i],t=l.from===l.e.a?q.t:1-q.t,n=N[l.from],m=N[far(l.e,l.from)],ux=(m.x-n.x)/l.e.d,uz=(m.z-n.z)/l.e.d,d=t*l.e.d,x=n.x+ux*d,z=n.z+uz*d;return {...s,e:l.e,leg:i,s:l.s+d,x,z,ux,uz,kerb:[x+uz*(l.e.w+1.1),z-ux*(l.e.w+1.1)]}})
 return {legs,stops,length:stops[stops.length-1].s-stops[0].s}
}
export const fareFor=metres=>10+5*Math.ceil(metres/500)
export const busOpen=(hour,weather)=>weather==='snow'?'No buses until the road is cleared':hour<6||hour>=21?'First bus at 06:00':''
// ---- the timetable. A bus an hour each way, a few minutes later at each stop along the line. Hours are written as decimals.
export const FIRST=6,LAST=20,HALT=5
const luck=(a,b,c)=>{const t=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return t-Math.floor(t)}
export const slotAt=(line,k,n)=>n+(line.from+k*line.gap)/60
// How one departure is doing: minutes late, or taken off. The same day, hour and weather always give the same answer.
export function running(line,day,n,weather){
 const r=luck(day,n,line.from+3),slow={rain:4,drizzle:2,mist:5,fog:6,storm:9}[weather]||0
 return {off:weather==='snow'||weather==='storm'&&r<.3,late:Math.round((r>.72?(r-.72)*22:0)+slow*r*1.4)}
}
// The next departures from stop k: when they are due, how late they run and whether they run at all.
export function departures(line,k,day,hour,weather,count=3){
 const out=[];for(let n=FIRST;n<=LAST&&out.length<count;n++){const at=slotAt(line,k,n),q=running(line,day,n,weather);if((q.off?at:at+q.late/60)>hour)out.push({n,at,due:at+q.late/60,key:line.id+day+'.'+n,...q})}
 return out
}
// ---- the boat. h is the heading, u the speed along the keel, v sideways, w the turn.
export const WIND={clear:.12,cloudy:.22,mist:.05,fog:.04,drizzle:.25,rain:.38,storm:1.1,snow:.12}
export const boatOpen=(hour,weather)=>weather==='storm'?'The boats are staying in':hour<6||hour>=18?'Boats go out from 06:00 to 18:00':''
export const boat=(x,z,h)=>({x,z,h,u:0,v:0,w:0,phase:0,pull:0,bump:0,far:0})
const HULL=[[0,-1.9],[0,1.75],[.55,-.7],[-.55,-.7],[.55,.8],[-.55,.8]]
export function fits(b,free,x=b.x,z=b.z,h=b.h){const s=sin(h),c=cos(h);return HULL.every(([p,q])=>free(x+p*c-q*s,z+p*s+q*c))}
// ---- how the boat sits on the water
// Height of the lake over its level: a few crossing swells, lower than a hand in a breeze and knee high in a storm.
export function swell(x,z,t,wind){const A=.006+.042*wind*wind+.02*wind;return A*(sin(x*.9+z*.35-t*1.55)+.6*sin(x*-.42+z*1.3-t*1.9+1.7)+.35*sin(x*1.9-z*1.6-t*2.6+.4))}
// Six floats under the hull, each pushed up by the water it is in, against the weight of whoever is aboard and where they sit.
// load: [kg, to starboard, towards the stern]. push: turning moments in N·m as [bow up, starboard up].
const FLOATS=[[0,-1.85],[0,1.7],[.55,-.7],[-.55,-.7],[.55,.8],[-.55,.8]],STIFF=5300,EMPTY=95
export function afloat(f,dt,{x,z,h,t,wind=.1,load=[],push=[0,0]}){
 f.y??=-.017;f.p??=0;f.r??=0;f.vy??=0;f.vp??=0;f.vr??=0
 const s=sin(h),c=cos(h),n=max(1,Math.ceil(dt*60-.01)),q=min(dt,.1)/n;let kg=EMPTY,W=0,P=0,R=0;for(const [m,a,b] of load){kg+=m;W+=m*9.81;P+=m*9.81*b;R-=m*9.81*a}
 for(let k=0;k<n;k++){
  let Y=-W,A=P+push[0],B=R+push[1];for(const [a,b] of FLOATS){const lift=STIFF*(swell(x+a*c-b*s,z+a*s+b*c,t,wind)-(f.y+.017+a*f.r-b*f.p));Y+=lift;A-=lift*b;B+=lift*a}
  f.vy+=(Y/kg-f.vy*7)*q;f.vp+=(A/(kg*1.5)-f.vp*5)*q;f.vr+=(B/(kg*.30)-f.vr*4.2)*q;f.y+=f.vy*q;f.p=clamp(f.p+f.vp*q,-.3,.3);f.r=clamp(f.r+f.vr*q,-.35,.35)
 }
 return f
}
// One step of rowing. gas and steer are -1..1, power is the oarsman, wind pushes along [wx,wz].
export function row(b,dt,{gas=0,steer=0,power=1,wx=0,wz=0},free){
 const s=sin(b.h),c=cos(b.h),busy=abs(gas)>.1||abs(steer)>.1,rate=busy?2.5+.9*power:0,was=b.phase;b.phase+=rate*dt
 b.pull=busy?max(0,sin(b.phase)):0;b.stroke=busy&&Math.floor(was/PI/2)!==Math.floor(b.phase/PI/2)
 // Two oars: both pull to go ahead, one alone brings her round. Backing water is slow.
 b.u+=((gas>0?3.3*gas:1.2*gas)*power*b.pull*1.57+(wx*s-wz*c)*.32)*dt;b.v+=(wx*c+wz*s)*.42*dt;b.w+=(steer*1.15*power*b.pull*1.57)*dt
 b.u*=exp(-dt*(.42+.10*abs(b.u)));b.v*=exp(-dt*1.5);b.w*=exp(-dt*1.35)
 const dx=(s*b.u+c*b.v)*dt,dz=(-c*b.u+s*b.v)*dt,dh=b.w*dt;b.bump=0
 // Against a bank or a pier the hull is eased off by whichever part of it touches, so she slides, turns and is never wedged.
 let x=b.x+dx,z=b.z+dz,h=b.h+dh,nx=0,nz=0,ok=false
 for(let k=0;k<10;k++){
  let px=0,pz=0,n=0;const S=sin(h),C=cos(h);for(const [p,q] of HULL){const X=p*C-q*S,Z=p*S+q*C;if(!free(x+X,z+Z)){px-=X;pz-=Z;n++}}
  if(!n){ok=true;break}
  const l=hypot(px,pz)||1;nx+=px/l;nz+=pz/l;x+=px/l*.035;z+=pz/l*.035
 }
 if(ok){b.far+=hypot(x-b.x,z-b.z);b.x=x;b.z=z;b.h=h}else{b.w*=-.3;b.x+=nx*.01;b.z+=nz*.01}
 const l=hypot(nx,nz);if(l){ // the part of her way that went into the wall is gone
  nx/=l;nz/=l;let vx=s*b.u+c*b.v,vz=-c*b.u+s*b.v;const into=-(vx*nx+vz*nz);if(into>0){b.bump=into;vx+=nx*into*1.15;vz+=nz*into*1.15;b.u=(vx*s-vz*c)*.99;b.v=vx*c+vz*s}
 }
 return b
}
// The nearest stretch of shore to a pier: the point on the edge and the way out over the water.
export function berth(shore,p,inside){
 let best=null,d=1e9;for(let i=0;i<shore.length-1;i++){const [x,z]=shore[i],[u,v]=shore[i+1],l=hypot(u-x,v-z);if(!l)continue;const t=clamp(((p[0]-x)*(u-x)+(p[1]-z)*(v-z))/(l*l),0,1),X=x+(u-x)*t,Z=z+(v-z)*t,q=hypot(X-p[0],Z-p[1]);if(q<d){d=q;best={x:X,z:Z,nx:(v-z)/l,nz:-(u-x)/l}}}
 if(!inside(best.x+best.nx*2,best.z+best.nz*2)){best.nx*=-1;best.nz*=-1}
 best.a=atan2(best.nx,best.nz) // stamp angle: local +z points over the water
 return best
}
