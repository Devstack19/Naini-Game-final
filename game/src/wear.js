// What rain, frost and buses did to the roads: potholes, repairs, cracked and sunken places, manhole covers and
// speed breakers. No graphics here: the same list shapes the ground under every wheel and the pictures of it.
const {sin,cos,abs,min,max,hypot,atan2,floor,sqrt,exp,PI}=Math
export const KINDS={pit:0,patch:1,cracks:2,hump:3,cover:4,rumble:5}
const seedOf=(x,z)=>{let h=(floor(x*7.3)*374761393+floor(z*7.3)*668265263)|0;h=(h^h>>>13)*1274126177|0;return (h^h>>>16)>>>0}
const random=a=>()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// The uneven outline of a hole; skins.js draws the very same line.
export const outline=(a,s)=>1+.18*sin(2*a+s)+.12*sin(3*a+s*2)+.07*sin(5*a+s*3)
const value=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,h=(a,b)=>{let q=(a*374761393+b*668265263)|0;q=(q^q>>>13)*1274126177|0;return ((q^q>>>16)>>>0)/4294967296},U=u*u*(3-2*u),V=v*v*(3-2*v);return (h(i,j)*(1-U)+h(i+1,j)*U)*(1-V)+(h(i,j+1)*(1-U)+h(i+1,j+1)*U)*V}
/** roads: [half width, name, line]. sites: places with speed breakers before and after them, [x, z]. clear: [x, z, r] without any wear. */
export function createWear({roads,sites=[],clear=[],inLake=()=>false}){
 const list=[],humps=[],cells=new Map(),SIZE=8
 const free=(x,z,r=0)=>!clear.some(c=>hypot(c[0]-x,c[1]-z)<c[2]+r)
 function add(o){o.id=list.length;o.R=max(o.rx,o.rz)*1.35;o.s=sin(o.a);o.c=cos(o.a);list.push(o);if(o.kind==='hump')humps.push(o);for(let i=floor((o.x-o.R)/SIZE);i<=floor((o.x+o.R)/SIZE);i++)for(let j=floor((o.z-o.R)/SIZE);j<=floor((o.z+o.R)/SIZE);j++){const k=i*4096+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)}return o}
 // Nothing is laid over something that is there already.
 const taken=(x,z,R)=>{for(let i=floor((x-R)/SIZE);i<=floor((x+R)/SIZE);i++)for(let j=floor((z-R)/SIZE);j<=floor((z+R)/SIZE);j++)for(const q of cells.get(i*4096+j)||[])if(hypot(q.x-x,q.z-z)<q.R*.75+R*.8)return true;return false}
 const near=(x,z)=>cells.get(floor(x/SIZE)*4096+floor(z/SIZE))
 // ---- where roads meet, nothing is laid across the mouth
 const meets=new Map();for(const [w,,line] of roads)if(w>=2)line.forEach((p,i)=>{const k=p[0]+','+p[1];meets.set(k,(meets.get(k)||0)+(i&&i<line.length-1?2:1))})
 const mouths=[...meets].filter(m=>m[1]>2).map(m=>m[0].split(',').map(Number)),clearOf=(x,z,r)=>!mouths.some(m=>hypot(m[0]-x,m[1]-z)<r)
 const lines=roads.filter(r=>r[0]>=2).map(([w,name,line])=>{let c=0;const P=line.map((p,i)=>({x:p[0],z:p[1],c:c+=i?hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):0}));return {w,name,P,len:c}})
 const at=(L,s)=>{let i=1;while(i<L.P.length-1&&L.P[i].c<s)i++;const a=L.P[i-1],b=L.P[i],t=max(0,min(1,(s-a.c)/((b.c-a.c)||1)));return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,a:atan2(b.x-a.x,a.z-b.z),end:min(s-a.c,b.c-s)}}
 function hump(L,s,kind='hump'){
  if(s<14||s>L.len-14)return null;let p=at(L,s);if(p.end<3){s+=p.end+3.4;p=at(L,s)}
  if(p.end<2.2||!clearOf(p.x,p.z,13)||!free(p.x,p.z,3)||humps.some(o=>hypot(o.x-p.x,o.z-p.z)<26))return null
  return add({kind,x:p.x,z:p.z,a:p.a,rx:L.w-.12,rz:kind==='hump'?1.55:.42,h:kind==='hump'?.085:.028,depth:0,seed:seedOf(p.x,p.z)%64/10})
 }
 for(const [x,z] of sites){
  let best=null;for(const L of lines)for(let i=1;i<L.P.length;i++){const a=L.P[i-1],b=L.P[i],u=b.x-a.x,v=b.z-a.z,t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1))),d=hypot(a.x+u*t-x,a.z+v*t-z);if(!best||d<best.d)best={d,L,s:a.c+t*(b.c-a.c)}}
  if(best&&best.d<40)for(const o of [-24,24])hump(best.L,best.s+o)||hump(best.L,best.s+o*1.6)
 }
 // ---- the rest by the state each stretch is in
 for(const L of lines){
  const r=random(seedOf(L.P[0].x+L.len,L.P[0].z)),busy=/Mall/.test(L.name)
  for(let s0=0;s0<L.len;s0+=64){
   const n=min(64,L.len-s0),bad=value(s0/210+L.P[0].x,L.P[0].z)*1.25-.1+(L.w<3?.14:L.w>4?-.16:0)+(busy?-.12:0) // 0 newly laid, 1 forgotten
   const put=(kind,side,rx,rz,o={})=>{const s=s0+r()*n,p=at(L,s),x=p.x+cos(p.a)*side,z=p.z+sin(p.a)*side,R=max(rx,rz);if(abs(side)+min(rx,L.w)>L.w+.05&&kind!=='patch')return null;if(!free(x,z,R)||inLake(x,z)||taken(x,z,R))return null;return add({kind,x,z,a:p.a+(o.turn||0),rx,rz,depth:o.depth||0,h:0,seed:r()*6.4})}
   const track=()=>(r()<.5?-1:1)*(L.w*.46+(r()<.5?-.74:.74)+(r()-.5)*.5)
   for(let k=0;k<n/64*(1+bad*4);k++){const rx=.55+r()*.75;put('patch',track()*.8,rx,rx*(.7+r()*1.7))}
   if(bad>.3&&r()<bad*.5)put('patch',0,L.w-.1,.34) // a trench for a water pipe, cut across and filled
   for(let k=0;k<n/64*max(0,bad-.25)*5;k++){const q=.8+r()*1.1;put('cracks',track(),min(q,L.w*.5),q*(1+r()*1.2))}
   if(bad>.42)for(let k=0;k<n/64*(bad-.30)*9*r()+.4;k++){const q=.20+r()*r()*.55;put('pit',track(),q,q*(.8+r()*.7),{depth:.028+q*.062+r()*.012,turn:r()*PI})}
   if((busy||L.w>3)&&L.name&&r()<.22)put('cover',track()*.6,.34,.34,{depth:.012})
   if(L.w>4&&r()<.05){const s=s0+r()*n;for(let k=0;k<4;k++){const p=at(L,min(L.len-1,s+k*1.5));if(p.end>1&&clearOf(p.x,p.z,18)&&free(p.x,p.z,3)&&!humps.some(o=>hypot(o.x-p.x,o.z-p.z)<22))add({kind:'rumble',x:p.x,z:p.z,a:p.a,rx:L.w-.3,rz:.20,h:.012,depth:0,seed:k})}}
  }
 }
 const local=(o,x,z)=>{const u=x-o.x,v=z-o.z;return [u*o.c+v*o.s,u*o.s-v*o.c]} // to the right of the road, and along it
 function one(o,x,z){
  const [u,v]=local(o,x,z);if(o.h){if(abs(u)>o.rx||abs(v)>o.rz)return 0;const t=v/o.rz;return o.h*(1-t*t)*ss(o.rx,o.rx-.35,abs(u))}
  if(!o.depth)return o.kind==='patch'&&abs(u)<o.rx&&abs(v)<o.rz?.010*ss(1,.86,max(abs(u)/o.rx,abs(v)/o.rz)):o.kind==='cracks'?-.012*ss(1,.3,hypot(u/o.rx,v/o.rz)):0
  const e=hypot(u/o.rx,v/o.rz)/(o.kind==='pit'?outline(atan2(v/o.rz,u/o.rx),o.seed):1);return -o.depth*ss(1,.62,e)
 }
 return {list,humps,local,free,
  /** Height above the smooth road at a point. */
  delta(x,z){const c=near(x,z);if(!c)return 0;let up=0,down=0;for(const o of c){const d=one(o,x,z);if(d>up)up=d;else if(d<down)down=d}return up+down},
  /** The slow roll of an old road surface, a few millimetres, for wheels only. */
  ripple(x,z,w=3){const k=w<3?1.5:w>4?.55:1;return ((value(x*.42+90,z*.42)-.5)*.018+(value(x*1.35,z*1.35+40)-.5)*.005)*k},
  /** How fast a careful driver takes the ground at a point, m/s, or null. */
  pace(x,z){const c=near(x,z);if(!c)return null;let v=null;for(const o of c){if(!(o.h>.05||o.depth>.045))continue;const [a,b]=local(o,x,z);if(abs(a)<o.rx+.5&&abs(b)<o.rz+1.3)v=min(v??99,o.h?3.6:5.2)}return v},
  at:(x,z)=>(near(x,z)||[]).filter(o=>{const [u,v]=local(o,x,z);return abs(u)<=o.rx&&abs(v)<=o.rz}),
 }
}
