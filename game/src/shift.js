// A rush at Willow Cafe, worked by hand: ask at the table, make it at the counter, carry it over before the guest gives up.
import {MENU} from './commerce.js'
const {hypot,PI,min,max,ceil}=Math
const AT={coffee:'machine',chai:'machine',chocolate:'machine',cake:'case',noodles:'hatch',sandwich:'hatch'},WORK={machine:1.6,case:.7,hatch:3.2}
const VERB={machine:'Make the ',case:'Cut the ',hatch:'Cook the '}
export const PAY=30,GUESTS=8,LONG=210
export function createShift(w){
 let J=null;const figures=[]
 const room=()=>w.rooms.find(r=>r.store.layout==='cafe'),near=(a,q,r)=>hypot(a.x-q.x,a.z-q.z)<r
 // `sell(kind)` takes the stock of the owner's own cafe, or always agrees for a hired hand.
 function start({kinds=Object.keys(MENU),guests=GUESTS,sell=()=>true,done,rnd=Math.random}){
  const r=room();if(J||!r?.seats?.length)return false
  J={r,kinds,left:guests,total:guests,served:0,lost:0,tips:0,t:LONG,hands:[],making:null,tables:[],sell,done,rnd,wait:0};const n=min(3,r.seats.length);for(let i=0;i<n;i++)arrive();return true
 }
 function arrive(){
  if(!J||J.left<=0)return;const used=new Set(J.tables.map(g=>g.i)),free=J.r.seats.map((q,i)=>i).filter(i=>!used.has(i));if(!free.length)return
  const i=free[J.rnd()*free.length|0],q=J.r.seats[i];let f=figures.find(f=>!f.g.visible);if(!f){f={g:w.human(false,[0x7a3f35,0x39556b,0x5a6b3f,0x8a7350][figures.length%4])};figures.push(f)}
  J.left--;w.park(f.g,q.x,q.z,q.a);f.g.visible=true;J.tables.push({i,q,f,kind:J.kinds[J.rnd()*J.kinds.length|0],phase:'ask',calm:75,n:J.total-J.left})
 }
 function leave(g){g.f.g.visible=false;if(g.f.g.actor)g.f.g.actor.mood.sit=false;J.tables.splice(J.tables.indexOf(g),1);J.wait=2.5}
 function end(why){const R={served:J.served,lost:J.lost+J.tables.length+J.left,tips:J.tips,total:J.total,why};for(const g of [...J.tables])leave(g);const d=J.done;J=null;d?.(R);return R}
 const word=k=>MENU[k].name.toLowerCase()
 return {
  get on(){return !!J},start,stop:()=>J&&end('left'),get state(){return J},
  card(){if(!J)return null;const wants=J.tables.filter(g=>g.phase==='wait').map(g=>'Guest '+g.n+': '+word(g.kind)),c=J.hands.length?'Carrying '+J.hands.map(word).join(' and '):'';return {title:'The rush at Willow Cafe',text:J.making?VERB[AT[J.making.kind]]+word(J.making.kind)+'…':c||(wants.length?wants.join(',  '):'Take the orders at the tables'),more:J.served+' of '+J.total+' served   ·   '+Math.floor(J.t/60)+':'+String(Math.floor(J.t%60)).padStart(2,'0')}},
  // The nearest thing to do, or nothing. Shown before the shopkeeper's own prompt.
  near(a){
   if(!J)return null;if(J.making)return {label:'Making the '+word(J.making.kind),run(){}}
   const g=J.tables.filter(g=>near(a,g.q,1.75)).sort((x,y)=>hypot(a.x-x.q.x,a.z-x.q.z)-hypot(a.x-y.q.x,a.z-y.q.z)).find(g=>g.phase==='ask'||J.hands.includes(g.kind))
   if(g?.phase==='ask')return {label:'Take the order from guest '+g.n,run(){g.phase='wait';g.calm=max(g.calm,60);w.toast('Guest '+g.n+' would like: '+word(g.kind),3);w.tone(660,.08,740)}}
   if(g)return {label:'Serve the '+word(g.kind),run(){J.hands.splice(J.hands.indexOf(g.kind),1);const tip=ceil(max(0,g.calm)/75*3)*5;J.served++;J.tips+=tip;w.tone(784,.14,1046);w.toast(['Just what I needed.','That was quick!','Lovely, thank you.'][g.n%3]+(tip?'  ·  tip ₹'+tip:''),2.5);leave(g)}}
   for(const [at,q] of Object.entries(J.r.work))if(near(a,q,1.25)){
    const kind=J.tables.filter(g=>g.phase==='wait'&&AT[g.kind]===at).map(g=>g.kind).find(k=>!J.hands.includes(k)||J.tables.filter(g=>g.phase==='wait'&&g.kind===k).length>J.hands.filter(h=>h===k).length)
    if(kind)return J.hands.length>1?{label:'Both hands are full',run(){}}:{label:VERB[at]+word(kind),run(){if(!J.sell(kind)){const g=J.tables.find(g=>g.kind===kind);w.toast('Out of '+word(kind)+'. Say sorry to guest '+g.n);J.lost++;leave(g);return}J.making={kind,t:WORK[at]};w.tone(220,.3,180)}}
   }
   return near(a,{x:J.r.door[0],z:J.r.door[1]},1.4)?{label:'Hang up the apron',run(){end('left')}}:null
  },
  update(dt,a){
   if(!J)return;J.t-=dt;if(J.making&&(J.making.t-=dt)<=0){J.hands.push(J.making.kind);w.tone(880,.08,988);J.making=null}
   for(const g of [...J.tables]){g.calm-=dt;const act=g.f.g;act.pose?.((g.f.t=(g.f.t||0)+dt*1.4),.015,false,false,false);if(act.actor)act.actor.mood.sit=true;if(g.calm<0){J.lost++;w.toast('Guest '+g.n+' has given up and gone',3);leave(g)}}
   if((J.wait-=dt)<0&&J.left>0&&J.tables.length<min(4,J.r.seats.length)){J.wait=6+J.rnd()*5;arrive()}
   if(!J.left&&!J.tables.length)return void end('done');if(J.t<=0||hypot(a.x-J.r.door[0],a.z-J.r.door[1])>26)end(J.t<=0?'time':'left')
  }
 }
}
