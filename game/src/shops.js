// Shops that can be entered. Rooms are cut into mapped footprints. What they sell is data in missions.json.
import {cafe,hotel,RISE} from './interiors.js'
const {sin,cos,min,max,abs,hypot}=Math,LAYOUT={cafe,hotel}
// The hotel's back room stands above the lobby, so its walls and ceiling reach higher.
export const heightOf=s=>HEIGHT+(s.layout==='hotel'?RISE:0)
export const openAt=(s,h)=>s.closes>=s.opens?h>=s.opens&&h<s.closes:h>=s.opens||h<s.closes
export const HEIGHT=2.72
// Keep the part of a polygon where u*nu+v*nv<=c.
export function clip(p,nu,nv,c){
 const out=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],s=a[0]*nu+a[1]*nv-c,t=b[0]*nu+b[1]*nv-c
  if(s<=0)out.push(a)
  if(s<0&&t>0||s>0&&t<0){const k=s/(s-t);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}
 }
 return out
}
const size=p=>abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0))/2
// Local frame of a frontage: u runs along the wall, v runs into the building.
export function frame(a,b){
 const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,ang=Math.atan2(a[1]-b[1],b[0]-a[0]),s=sin(ang),c=cos(ang)
 return {x,z,ang,len:hypot(a[0]-b[0],a[1]-b[1]),out:(u,v)=>[x+u*c-v*s,z-u*s-v*c],in:(X,Z)=>[(X-x)*c-(Z-z)*s,-(X-x)*s-(Z-z)*c]}
}
// Largest room up to the wanted size that stays inside the footprint.
export function fit(p,f,store,within){
 const u=store.shift||0,poly=p.map(q=>f.in(...q))
 for(let W=min(store.wide||6.4,f.len-.7);W>=3;W-=.2){
  for(let D=store.deep||5.8;D>=3.6;D-=.2){
   if([[u-W/2-.2,.05],[u+W/2+.2,.05],[u-W/2-.2,D+.2],[u+W/2+.2,D+.2]].every(q=>within(...q,poly)))return {store,f,u,W,D,H:HEIGHT}
  }
 }
 return null
}
// What stays solid once the rooms on one frontage are hollowed out.
export function solids(p,f,rooms){
 const poly=p.map(q=>f.in(...q)),out=[],R=[...rooms].sort((a,b)=>a.u-b.u);let left=-1e3
 const add=q=>{if(q.length>2&&size(q)>.02)out.push(q.map(v=>f.out(...v)))}
 for(const r of R){
  const a=r.u-r.W/2,b=r.u+r.W/2
  add(clip(clip(poly,-1,0,-left),1,0,a));add(clip(clip(clip(poly,-1,0,-a),1,0,b),0,-1,-r.D));left=b
 }
 add(clip(poly,-1,0,-left));return out
}
// Fixtures, goods, shutter and collision for one room. `r.y` is the floor level.
export function furnish(r,w){
 const {store:s,f,u:U,W,D,H,y:Y}=r,{stamp,cyl,sphere,pine,oak,chance,bright}=w,tint=+s.tint
 const put=(u,y,v,W,h,d,c,g,tilt)=>{const [x,z]=f.out(U+u,v);stamp(x,Y+y,z,W,h,d,v>.13?bright(c):c,f.ang,g,tilt)}
 const solid=(u0,u1,v0,v1,h,type)=>w.solid([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>f.out(U+u,v)),h,type)
 const roll=(k)=>chance(f.x+U+k*1.37,f.z-k*.71,k),pickOf=(a,k)=>a[Math.floor(roll(k)*a.length)]
 let k=0
 // Shell: floor, ceiling, lining and lamp.
 put(0,-.09,D/2,W,.18,D,s.kind==='hotel'?0x8c6f56:0x9a9184);const T=heightOf(s);if(T>H){put(0,H,2.6,W,.08,5.2,0xd9d3c4);put(0,T,(D+5.2)/2,W,.08,D-5.2,0xd9d3c4)}else put(0,H,D/2,W,.08,D,0xd9d3c4)
 put(0,T/2,D-.03,W,T,.06,tint);for(const e of [-1,1])put(e*(W/2-.03),T/2,D/2,.06,T,D,tint)
 if(!s.layout)for(let i=1;i<D/.6;i++)put(0,.004,i*.6,W,.006,.018,0x756d61)
 put(0,H-.09,D*.5,1.25,.05,.09,0xfff6df);{const [x,z]=f.out(U,D*.5);r.lamp=[x,Y+H-.35,z];w.lamp(...r.lamp,.34)}
 // Open front: two piers, a lintel, a doorway and a display bench.
 const door=1.5,side=roll(1)>.5?1:-1,dU=side*(W/2-.2-door/2),bU=-side*door/2,bW=W-.4-door
 if(!s.layout){
 for(const e of [-1,1]){put(e*(W/2-.1),H/2,.1,.2,H,.24,0x8d7f6b);solid(e*(W/2-.1)-.1,e*(W/2-.1)+.1,0,.22,9)}
 put(0,2.55,.1,W,.34,.24,0x6d5c4a)
 const glass=s.kind==='hotel'
 put(bU,.42,.32,bW,.84,.5,glass?0x6d4c35:0x7b5b3e);solid(bU-bW/2,bU+bW/2,.05,.57,glass?9:.85);put(bU,.86,.32,bW+.06,.05,.56,0xa98a62)
 if(glass)for(let i=0;i<=3;i++)put(bU+(i/3-.5)*bW,1.62,.2,.06,1.5,.06,0x4c3627)
 }
 solid(-W/2,W/2,.02,.1,.6,'curb') // vehicles stay out
 // Stone steps where the floor stands above the street.
 const flight=max(0,Math.ceil(r.rise/.18)-1),tread=r.stoop/(flight+1)
 for(let i=0;i<flight;i++)put(dU,-r.rise*(i+1)/(flight+1)-.48,-(i+.5)*tread,door+.3,1,tread+.02,0x9b9283)
 // Stone plinth below the floor, plain rendered wall either side of the opening.
 put(0,-1.52,.02,W,3,.16,0x7f7667)
 for(const e of [-1,1]){
  const g=(e<0?U-r.from:r.to-U)-W/2,plain=g>2.4?.5:g;if(g<=.15)continue
  put(e*(W/2+g/2),-1.3,-.02,g,3.2,.16,0x7f7667);put(e*(W/2+plain/2),.55,0,plain,3.9,.14,tint)
  // A long house keeps closed shopfronts beside the open one.
  if(g>2.4){const q=g-plain;put(e*(W/2+plain+q/2),1.25,-.04,q,2.58,.14,0x223333);for(let i=.1;i<q;i+=1.7)put(e*(W/2+plain+i),1.24,-.2,.087,2.5,.078,0x99735b)}
 }
 r.door=f.out(U+dU,-r.stoop);r.threshold=f.out(U+dU,.6);r.inside=f.out(U+dU,1.3);r.face=f.ang
 if(s.layout)LAYOUT[s.layout](r,w,dU,door);else shelves()
 function shelves(){
 // Counter with the keeper behind it.
 const cw=W-.14,cv=D-1.55,cu=0 // wall to wall, with a flap
 put(cu,.5,cv,cw,1,.55,0x72513a);put(cu,1.02,cv,cw+.1,.05,.65,0xb39468);solid(cu-cw/2,cu+cw/2,cv-.29,cv+.29,1.04)
 r.keeper=f.out(U+cu,D-.85);r.front=f.out(U+cu,cv-.75)
 // Shelves on the back wall and along one side.
 const wool=[0x8e2f3c,0x2f5070,0xc08a3a,0x4d6b45,0x7b4a78,0xc9b79a,0xb35b33],goods={
  candles:[0xd9534a,0xe8b84c,0x5a9a8a,0xf0e6cf,0x8a5aa0,0xe58fa0],sweets:[0x5b3420,0xe9dcc2,0xc98a35,0xd9743c,0x89a24b],
  books:[0x7a2f2b,0x2f4b66,0x3f6146,0xc4a35a,0x59405f,0xb8b0a0],chemist:[0xf2f4f1,0x3f8f74,0xd8e4ee,0xc94f4a,0x5b86b8],
  kirana:[0xc93f2c,0xe0a92e,0x3f7f4a,0x2f5c9a,0xe8e0cc,0x8a5a34],cafe:[0xf2eee3,0x9a4c32,0xdcc79a,0x4d6b6a],hotel:[0xb8923f],wool,
  bakery:[0xc98d45,0xe3b878,0x8a5226,0xf0dfc0,0xd9707a],gifts:[0x2f6f8c,0xc9503a,0xe0a92e,0x3f7f5a,0x7b4a78,0xe8e0cc],fruit:[0xc9502c,0xe0a92e,0x5f8a3a,0xb03038,0xe07b2a]
 }[s.kind]
 function row(y,from,to,place,big){ // one shelf of goods between two positions
  for(let q=from;q<to;){
   const c=pickOf(goods,++k),t=roll(k+90);let a=.16,h=.2,g
   if(s.kind==='books'){a=.045+t*.04;h=.2+t*.1}else if(s.kind==='wool'){a=.42;h=.1+t*.16}
   else if(s.kind==='candles'){a=.1+t*.08;h=.1+t*.22;g=t>.8?pine:cyl}else if(s.kind==='chemist'){a=.12+t*.1;h=.09+t*.12}
   else if(s.kind==='cafe'){a=.13;h=.13;g=cyl}else if(s.kind==='kirana'){a=.15+t*.08;h=.17+t*.14;g=t>.5?cyl:undefined}else if(s.kind==='fruit'){a=.15;h=.14;g=oak}else if(s.kind==='bakery'){a=.24;h=.1+t*.07;g=t>.45?oak:undefined}
   else if(s.kind==='gifts'){a=.12+t*.12;h=.1+t*.22;g=t>.75?pine:t>.45?cyl:undefined}else{a=.26;h=.07+t*.08}
   const half=g&&g!==undefined?.5:1
   place(q+a/2,y+h/2,a*half*.92,g===oak?h/2:h,(big||.2)*half,c,g);q+=a+(s.kind==='books'?.004:.05)
  }
 }
 if(s.kind==='hotel'){
  put(0,1.62,D-.09,2.3,1,.06,0x5a3d2a)
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){put(-.9+j*.3,1.98-i*.25,D-.14,.035,.1,.03,0xd2a94a);if(roll(i*7+j)>.4)put(-.9+j*.3,1.9-i*.25,D-.15,.06,.1,.02,0x9d2f2b)}
  put(-side*.2,.012,D*.42,min(3,W-1.4),.02,1.7,0x7b2f35);put(-side*.2,.02,D*.42,min(2.6,W-1.8),.02,1.3,0xb98d57)
  const a=-side*(W/2-.5);put(a,.25,D*.42,.75,.3,1.7,0x3f5b52);put(a-side*.3,.6,D*.42,.16,.65,1.7,0x3f5b52);solid(a-.4,a+.4,D*.42-.85,D*.42+.85,.9)
  for(const e of [-1,1])put(a,.45,D*.42+e*.4,.6,.12,.75,0x567468)
  put(side*(W/2-.4),.3,D-2.15,.22,.6,.22,0xa65f3d,cyl);put(side*(W/2-.4),.95,D-2.15,.36,.5,.36,0x3a6237,sphere)
  put(cu,1.12,cv,.32,.05,.24,0xe9e3d2);put(cu+.6,1.09,cv,.06,.05,.06,0xd6b04c,sphere)
 }else{
  for(let i=0;i<4;i++){
   const y=.55+i*.5;put(0,y,D-.2,W-.2,.035,.32,0x6b4d35);row(y+.02,-W/2+.14,W/2-.3,(u,h,a,b,d,c,g)=>put(u,h,D-.2,a,b,d,c,g))
   if(s.kind!=='cafe'){const e=-side*(W/2-.2);put(e,y,D*.42,.32,.035,D*.5,0x6b4d35);row(y+.02,D*.17,D*.66,(v,h,a,b,d,c,g)=>put(e,h,v,d,b,a,c,g))}
  }
  if(s.kind!=='cafe'){const e=-side*(W/2-.2);solid(e-.18,e+.18,D*.17,D*.67,2.2)}
  // Bench by the street and the counter top.
  row(.89,bU-bW/2+.1,bU+bW/2-.25,(u,h,a,b,d,c,g)=>put(u,h,.32,a,b,d,c,g),.34)
  row(1.05,cu-cw/2+.1,cu+cw/2-1,(u,h,a,b,d,c,g)=>put(u,h,cv,a,b,d,c,g),.3)
  put(cu+cw/2-.45,1.13,cv,.34,.16,.3,0x3b4246)
 }
 if(s.kind==='wool')for(let i=0;i<5;i++){const e=side*(W/2-.1);if(D*.3+i*.5<D-1.9)put(e,1.5,D*.3+i*.5,.05,1.5,.42,wool[i])}
 if(s.kind==='kirana')for(let i=0;i<4;i++){const v=1.95,uu=side*(W/2-.36);if(v+i*.52<D-1.9){put(uu,.2,v+i*.52,.27,.3,.25,0xc9b48a,sphere);put(uu,.44,v+i*.52,.18,.08,.17,[0xe7e0cb,0xc58a2c,0x8d3b22,0xe3cf7a][i],sphere)}}
 if(s.kind==='cafe')for(const e of [-1,1]){
  const a=e*(W/2-.6),v=D*.38+(e===side?.45:0);if(W<4.4&&e===side)continue
  put(a,.72,v,.8,.05,.8,0x9a7650);put(a,.36,v,.07,.72,.07,0x3b2f28);solid(a-.4,a+.4,v-.4,v+.4,.75)
  for(const q of [-1,1])put(a,.23,v+q*.64,.34,.46,.3,0x6b4d35)
  put(a+.1,.79,v,.05,.09,.05,0xf2eee3,cyl)
 }
 }
 // Fascia sign, and the rolling shutter used outside opening hours.
 const at=f.out(U,-.48);w.sign(s.sign,at[0],at[1],f.ang,s.color,min(W-.2,s.layout?6.4:4.6),Y+3)
 const mid=f.out(U,-.02),g=w.shutter(mid[0],Y+1.2,mid[1],W-.02,2.42,f.ang),bar=w.solid([[-W/2,-.05],[W/2,-.05],[W/2,.06],[-W/2,.06]].map(([u,v])=>f.out(U+u,v)),9)
 r.gate=open=>{r.open=open;bar.h=open?-9:9;r.shutter=g};r.gate(false)
 // Nothing else may be placed on the doorstep while the town is being built.
 const keep=w.solid([[dU-1,-1-r.stoop],[dU+1,-1-r.stoop],[dU+1,0],[dU-1,0]].map(([u,v])=>f.out(U+u,v)),9);r.settled=()=>{keep.h=-9}
 return r
}
