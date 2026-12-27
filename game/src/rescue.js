// The 108 ambulance. One call makes one incident: a vehicle comes by road from the hospital, the medic walks the last stretch,
// tends to the person, takes them along, and they are found in the ward until the next day. It costs the caller nothing.
import {line} from './journeys.js'
const {hypot,sin,cos,atan2,max,min}=Math,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const BEDTIME=20 // hours in the ward
export const stamp_=S=>S.day*24+S.hour
// The ward has two beds for people from the street; the third is kept for whoever is being played.
export function admit(S,i,why){
 if(S.patients.some(p=>p.i===i))return false
 const used=S.patients.map(p=>p.bed),bed=[0,1].find(b=>!used.includes(b))??S.patients.shift().bed
 S.patients.push({i,bed,why,from:+stamp_(S).toFixed(2),until:+(stamp_(S)+BEDTIME).toFixed(2)});return true
}
export const discharge=S=>{const now=stamp_(S),gone=S.patients.filter(p=>p.until<=now);if(gone.length)S.patients=S.patients.filter(p=>p.until>now);return gone}
export function createRescue(w){
 let medic=null,run=null
 const base=()=>w.base()
 function call(S,p){if(S.incident||p.ward)return false;S.incident={id:'108.'+(++S.serial),i:p.i,x:+p.x.toFixed(1),z:+p.z.toFixed(1),phase:'called',day:S.day,hour:+S.hour.toFixed(2)};p.aid=true;run={t:0,p};return true}
 function release(){const G=w.G;if(G.busy){G.hold=null;G.keep=false;G.plan=null;G.busy=false}if(medic)medic.visible=false}
 // Over, whichever way it went: the person is in the ward, and the incident is gone from the save.
 function close(S,taken,say=true){
  const I=S.incident,p=w.folk()[I.i];S.incident=null;run=null;release();if(p)p.aid=false
  if(taken){if(p&&p.on)w.rest(p);admit(S,I.i,'street');if(say)w.toast('The ambulance has them. Visit the ward at Talli Community Hospital',5)}
  w.saved(taken)
 }
 // Where the vehicle leaves the main way: as close as the road allows.
 function send(S){
  const I=S.incident,G=w.G,b=base();let L=null;try{L=line(w.net(),w.roads.oneWay,[{at:[b.x,b.z]},{at:[I.x,I.z]}],60,2.2)}catch{}
  if(!L)return false;const stop=L.stops[1];let s=max(L.stops[0].s-20,stop.s-240);for(let b=70;b<min(260,stop.s-2);b+=14){const q=stop.s-b,l=L.legs.filter(l=>l.s<=q).pop();if(!l)break;const N=w.net().nodes,n=N[l.from],m=N[l.e.a===l.from?l.e.b:l.e.a],k=(q-l.s)/l.e.d;if(w.hidden(n.x+(m.x-n.x)*k,n.z+(m.z-n.z)*k)){s=q;break}}
  w.roads.dispatch(G,L,max(2,s));G.busy=true;run.stop=stop;run.t=0;return true
 }
 function step(q,to,pace,dt){
  const d=dist(q,to);if(d<.05)return 0;const a=atan2(to.x-q.x,q.z-to.z);let best=null
  for(const o of [0,.5,-.5,1.1,-1.1,1.7,-1.7]){const x=q.x+sin(a+o)*pace*dt,z=q.z-cos(a+o)*pace*dt;if(!w.obstacle(q.x+sin(a+o)*.45,q.z-cos(a+o)*.45,.2)){best={x,z,a:a+o};break}}
  if(!best||run.slow>3){best={x:q.x+sin(a)*pace*dt,z:q.z-cos(a)*pace*dt,a}} // squeezes past, rather than leave anybody waiting
  q.x=best.x;q.z=best.z;q.h=best.a;const left=dist(q,to);run.slow=left>(run.was??1e9)-.004?(run.slow||0)+dt:0;run.was=left;return left
 }
 function update(dt,a,S){
  discharge(S);const I=S.incident;if(!I)return
  const p=w.folk()[I.i];if(!run)return close(S,true) // resumed from a save: they were taken in meanwhile
  if(!p||!p.on||dist(a,I)>190)return close(S,true)
  if(p.hp>0&&I.phase!=='load')return close(S,false)
  run.t+=dt;const G=w.G
  if(I.phase==='called'){if(run.t>2.5){I.phase=send(S)?'coming':'walk';run.t=0;w.toast(I.phase==='coming'?'108: "Stay with them. We are on the way."':'108: "The lane is narrow. Our medic is coming on foot."',4.5)}return}
  if(I.phase==='coming'){
   const d=w.roads.ahead(G,run.stop);G.hold=d==null?null:max(0,d);if(d!=null&&d<12)G.halt=.3;run.still=G.v<.2?(run.still||0)+dt:0
   if(d!=null&&d<5&&G.v<.3||run.still>9&&dist(G.position,p)<70||run.t>70||!G.visible||G.userData.push){I.phase='walk';run.t=0;w.door()}
   return
  }
  if(I.phase==='walk'){
   if(!run.m){const near=G.busy&&G.visible&&dist(G.position,p)<90,h=G.face||0,q=near?{x:G.position.x-cos(h)*1.6,z:G.position.z-sin(h)*1.6}:w.verge(I.x+18,I.z+14);run.m={x:q.x,z:q.z,h:0};run.was=null;G.hold=0}
   if(G.busy)G.halt=.3;const left=step(run.m,p,2.6,dt);show(dt);if(left<1.05||run.t>40){I.phase='tend';run.t=0}return
  }
  if(I.phase==='tend'){if(G.busy)G.halt=.3;run.m.h=atan2(p.x-run.m.x,run.m.z-p.z);show(dt,true);if(run.t>4){w.revive(p,30);p.panic=0;I.phase='load';run.t=0;run.was=null}return}
  if(I.phase==='load'){
   if(G.busy)G.halt=.3;p.panic=0;const back=G.busy&&G.visible&&dist(G.position,p)<90?{x:G.position.x-cos(G.face)*1.7+sin(G.face)*-1.4,z:G.position.z-sin(G.face)*1.7+cos(G.face)*1.4}:w.verge(I.x+18,I.z+14)
   if(!p.rag&&!(p.rising>0)){if(!run.lead){run.lead=true;p.lead=null;p.plan=[{x:back.x,z:back.z,pace:1.1,close:.9}]}step(run.m,back,1.2,dt)}show(dt)
   if(run.t>16||run.lead&&(dist(p,back)<1.6||!p.plan.length))close(S,true)
  }
 }
 function show(dt,busy){if(!medic){medic=w.human(false,0x2f6f8a,'medic');medic.t=0}const m=run.m;medic.visible=true;medic.position.set(m.x,w.floorY(m.x,m.z),m.z);const now=-medic.rotation.y;medic.rotation.y=-(now+atan2(sin(m.h-now),cos(m.h-now))*min(1,dt*7));medic.t+=dt*8;medic.pose(medic.t,busy?.02:.5,false,false,false);if(medic.actor)medic.actor.mood.pose=busy?'use':null}
 return {call,update,get siren(){return !!run&&w.G.busy&&w.G.visible&&w.G.v>1},get phase(){return run?1:0},forget(){run=null;release()}}
}

