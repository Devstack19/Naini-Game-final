// Shops that can be entered. Rooms are cut into mapped footprints. What they sell is data in missions.json.
import {cafe,hotel,garage,RISE} from './interiors.js'
import {stock} from './goods.js'
import {flat} from './homes.js'
import {hospital,school,STOREY} from './civic.js'
import {cinema,TALL} from './cinema.js'
import {residence,RES_H} from './residence.js'
import {police,post,bank,visitors,service,cyber,fire,gallery,showroom} from './offices.js'
const {sin,cos,min,max,abs,hypot}=Math,LAYOUT={cafe,hotel,garage,flat,hospital,school,cinema,residence,police,post,bank,visitors,service,cyber,fire,gallery,showroom}
// The back room of the hotel, and the ward of the hospital, stand above the front, so their walls reach higher.
export const heightOf=s=>s.layout==='cinema'?TALL:s.layout==='residence'?RES_H:HEIGHT+(s.layout==='hotel'?RISE:s.layout==='hospital'?STOREY:0)
// Layouts that bring their own ceiling and lamps.
const OWN=new Set(['hospital','cinema','residence']),LIT=new Set(['hospital','cinema','school','residence','police','post','bank','visitors','service','cyber','fire','gallery','showroom'])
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
 const roll=(k)=>chance(f.x+U+k*1.37,f.z-k*.71,k)
 // Shell: floor, ceiling, lining and lamp.
 put(0,-.09,D/2,W,.18,D,s.kind==='hotel'?0x8c6f56:0x9a9184);const T=heightOf(s);if(OWN.has(s.layout));else if(T>H){put(0,H,2.6,W,.08,5.2,0xd9d3c4);put(0,T,(D+5.2)/2,W,.08,D-5.2,0xd9d3c4)}else put(0,H,D/2,W,.08,D,0xd9d3c4)
 put(0,T/2,D-.03,W,T,.06,tint);for(const e of [-1,1])put(e*(W/2-.03),T/2,D/2,.06,T,D,tint)
 if(!LIT.has(s.layout)){const [x,z]=f.out(U,D*.5);r.lamp=[x,Y+H-.35,z];w.lamp(...r.lamp,.34)}
 // Open front: two piers, a lintel, a doorway and a display bench.
 const door=1.5,side=roll(1)>.5?1:-1,dU=side*(W/2-.2-door/2),bU=-side*door/2,bW=W-.4-door
 if(!s.layout){
 for(const e of [-1,1]){put(e*(W/2-.1),H/2,.1,.2,H,.24,0x8d7f6b);solid(e*(W/2-.1)-.1,e*(W/2-.1)+.1,0,.22,9)}
 put(0,2.55,.1,W,.34,.24,0x6d5c4a)
 const glass=s.kind==='hotel'
 solid(bU-bW/2,bU+bW/2,.05,.57,glass?9:.85);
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
  if(plain>.46&&!(r.bill?.w>plain))r.bill={w:plain,u:U+e*(W/2+min(plain/2,.42)),v:-.094}
  // A long house keeps closed shopfronts beside the open one.
  if(g>2.4){const q=g-plain;put(e*(W/2+plain+q/2),1.25,-.04,q,2.58,.14,0x223333);if(w.fronted)w.fronted(...f.out(U+e*(W/2+plain+q/2),-.13),Y,f.ang,q-.1);else for(let i=.1;i<q;i+=1.7)put(e*(W/2+plain+i),1.24,-.2,.087,2.5,.078,0x99735b)}
 }
 r.door=f.out(U+dU,-r.stoop);r.threshold=f.out(U+dU,.6);r.inside=f.out(U+dU,1.3);r.face=f.ang;r.doorway={u:U+dU}
 if(s.layout)LAYOUT[s.layout](r,w,dU,door);else{
  // Counter with the keeper behind it, wall to wall with a flap. The goods are in goods.js.
  const cw=W-.14,cv=D-1.55
  solid(-cw/2,cw/2,cv-.29,cv+.29,1.04)
  r.keeper=f.out(U,D-.85);r.front=f.out(U,cv-.75);w.fine(r,()=>stock(r,w,{side,door,bU,bW,dU}))
 }
 // Fascia sign, and the rolling shutter used outside opening hours.
 const at=f.out(U,-.48);if(!s.home)w.sign(s.sign,at[0],at[1],f.ang,s.color,min(W-.2,s.layout?6.4:4.6),Y+3)
 const mid=f.out(U,-.02),g=s.home?{visible:false}:w.shutter(mid[0],Y+1.2,mid[1],W-.02,2.42,f.ang),bar=w.solid((s.home?[[dU-.55,.04],[dU+.55,.04],[dU+.55,.16],[dU-.55,.16]]:[[-W/2,-.05],[W/2,-.05],[W/2,.06],[-W/2,.06]]).map(([u,v])=>f.out(U+u,v)),9)
 r.gate=open=>{r.open=open;bar.h=open?-9:9;r.shutter=g};r.gate(false)
 // Nothing else may be placed on the doorstep while the town is being built.
 const keep=w.solid([[dU-1,-1-r.stoop],[dU+1,-1-r.stoop],[dU+1,0],[dU-1,0]].map(([u,v])=>f.out(U+u,v)),9);r.settled=()=>{keep.h=-9}
 return r
}
