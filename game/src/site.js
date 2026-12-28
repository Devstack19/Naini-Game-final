// Plots of land as they stand in the town: boundary stones, the building site hour by hour, and the finished house,
// with floors to walk on, walls to bump into, furniture, light and people. The rules are in plots.js, the shapes in house.js;
// what belongs to whom is in the save and is handled by holding.js. This file only shows it.
import {LAYER} from './gfx/library.js'
import {RISE,RUN,WIDTH,CELL,covers,onFlight,solids,bounds,front,flight,furnish,fraction,have,progress,inPoly,openStages,wear} from './plots.js'
import {house,steps,panes,lampsOf,light,rects,well,TALL,DONE} from './house.js'
const {min,max,abs,hypot,floor,ceil,round,sin,cos,atan2,PI}=Math
const mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>min(b,max(a,x))
// Which model stands for a piece of furniture in a plan, its colour, and what hangs or lies with it.
const MODEL={divan:['divan'],table_low:['table_low'],cabinet_low:['cabinet_low'],bed:['bed_double'],wardrobe:['wardrobe'],chair:['chair_wood'],unit_base:['unit_base'],cylinder_gas:['cylinder_gas'],basin:['basin'],commode:['commode'],bench:['bench_wait'],counter_plain:['counter_unit'],shelf_goods:['shelf_bay']}
const TURN=[PI,PI/2,0,-PI/2] // plots.js counts the way a piece faces: away from the road, right, to the road, left
// The frame of a plot: u to the right along the road, v away from it.
export function frame([x,z],a){const ang=a+PI,c=cos(ang),s=sin(ang);return {ang,out:(u,v)=>[x+u*c-v*s,z-u*s-v*c],in:(X,Z)=>{const dx=X-x,dz=Z-z;return [dx*c-dz*s,-dx*s-dz*c]}}}
// How high the floor lies, and the way from the road to the front door. `g(u,v)` is the height of the ground.
export function stand(plan,g){
 const b=bounds(plan),E=front(plan);if(!b)return null
 let high=-1e9,low=1e9;for(let u=b.u0;u<=b.u1+.01;u+=.5)for(let v=b.v0;v<=b.v1+.01;v+=.5)if(covers(plan,0,min(u,b.u1-.05),min(v,b.v1-.05))){const y=g(u,v);high=max(high,y);low=min(low,y)}
 const o=E?.o||{u:(b.u0+b.u1)/2,v:b.v0},n=E?.n||[0,-1],road=g(clamp(o.u,-9,9),-1.6),below=road-high>.8,y0=below?road+.14:max(high+.15,road+.1)
 const gf=g(o.u+n[0]*1.6,o.v+n[1]*1.6),foot=below?road-.01:n[1]<0?clamp(max(road-.02,gf+.03),y0-1.4,y0-.1):min(y0-.1,gf+.03),rise=y0-foot,st=steps(plan,rise)||{len:0,off:0},F=[o.u+n[0]*st.len,o.v+n[1]*st.len]
 // Straight to the road from a front or side door; round the corner of the house from a back door.
 const way=n[1]>.5?[[b.u1+1,-1.1],[b.u1+1,F[1]],F]:[[F[0],-1.1],F];if(n[1]<=.5&&way[0][1]>F[1]-.05)way.length=0
 let long=0;const at=[0];for(let i=1;i<way.length;i++)at.push(long+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]))
 const along=(u,v,pad=0)=>{for(let i=1;i<way.length;i++){const a=way[i-1],q=way[i],l=at[i]-at[i-1];if(l<.01)continue;const du=(q[0]-a[0])/l,dv=(q[1]-a[1])/l,t=(u-a[0])*du+(v-a[1])*dv,k=abs((u-a[0])*-dv+(v-a[1])*du);if(t>=-.01-(i>1?.75:0)&&t<=l+.02&&k<=.8+pad)return clamp((at[i-1]+t)/long,0,1)}return null}
 return {b,E,n,o,y0,road,below,rise,foot,st,way,long,along,low}
}
export function createSites(w){
 const {T,scene,live}=w,HEAD={x:0,z:0}
 const own=[],V=new T.Vector3(),Q=new T.Quaternion(),E_=new T.Euler(),S_=new T.Vector3(),M=new T.Matrix4()
 const wedge=live&&(()=>{const g=new T.BufferGeometry(),p=[[-.5,-.5,.5],[.5,-.5,.5],[0,.5,.5],[.5,-.5,-.5],[-.5,-.5,-.5],[0,.5,-.5]],tri=[[0,1,2],[3,4,5],[1,3,5],[1,5,2],[4,0,2],[4,2,5],[4,3,1],[4,1,0]],P=[],U=[];for(const t of tri)for(const i of t){P.push(...p[i]);U.push(p[i][0]+.5,p[i][1]+.5)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g})()
 const heap=live&&(()=>{const g=new T.ConeGeometry(.5,1,14,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=atan2(p.getZ(i),p.getX(i)),r=hypot(p.getX(i),p.getZ(i)),k=1+.12*sin(a*3+y*5)+.07*sin(a*7);p.setXYZ(i,cos(a)*r*k,y+(y>.45?-.12:.06*sin(a*5)*(y>-.45)),sin(a)*r*k)}g.computeVertexNormals();return g})()
 const SHAPE={box:w.cube,wedge,heap,ball:w.sphere,rod:w.cyl}
 function instances(list,site,y0){
  const out=[],G=new Map();for(const b of list){const k=b.g||'box';(G.get(k)||G.set(k,[]).get(k)).push(b)}
  for(const [k,L] of G){
   const src=SHAPE[k],geo=new T.BufferGeometry();for(const a of ['position','normal','uv'])geo.setAttribute(a,src.attributes[a]);if(src.index)geo.setIndex(src.index)
   const im=new T.InstancedMesh(geo,w.stuff,L.length),skin=new Float32Array(L.length*3),c=new T.Color()
   L.forEach((b,i)=>{const [x,z]=site.f.out(b.u,b.v);im.setMatrixAt(i,M.compose(V.set(x,y0+b.y,z),Q.setFromEuler(E_.set(b.tilt||0,site.f.ang+b.a,b.roll||0,'YXZ')),S_.set(b.w,b.h,b.d)));im.setColorAt(i,c.set(b.color??0xffffff));skin.set([LAYER[b.layer],b.rough??.85,b.amount??1],i*3)})
   geo.setAttribute('skin',new T.InstancedBufferAttribute(skin,3));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);out.push(im)}
  return out
 }
 const discard=L=>{for(const m of L){scene.remove(m);m.geometry.dispose();m.dispose?.()}L.length=0}
 // ---- a plot, whether anything stands on it or not
 for(const P of w.plots){
  const f=frame(P.at,P.a),g=(u,v)=>w.streetY(...f.out(u,v)),site={P,f,g,id:P.id,meshes:[],fine:[],glass:null,walls:[],rails:[],room:null,props:null,lamps:[],crew:[],truck:null,key:'',sig:'',storey:0,dark:false}
  site.gate=f.out(0,.2);site.board=f.out(P.d>0?-6.2:0,.55);own.push(site)
  if(live){const [x,z]=f.out(-6.2,.35),y=w.streetY(x,z),B=w.sign(P.name.toUpperCase()+' · '+round(P.area)+' m²',x,z,f.ang,'#3c4a3a',1.9,max(y+1.35,g(-6.2,-1.6)+1.2));site.sign=B}
  for(let u=-13;u<=13;u+=6)for(let v=-3;v<=P.d+4;v+=6)w.markRoom(...f.out(u,v))
 }
 const byId=Object.fromEntries(own.map(s=>[s.id,s]))
 const keep=(x,z)=>{for(const s of own){if(hypot(x-s.P.at[0],z-s.P.at[1])>30)continue;const [u,v]=s.f.in(x,z);if(v>-1&&u>s.P.u0-1.2&&u<s.P.u1+1.2&&v<s.P.d+1.2)return true}return false}
 // ---- the floor plan under one's feet
 function rooms(site,plan,X){
  const {b,st,n,o}=X,ver=plan.veranda&&{u0:b.u0,u1:b.u1,v0:b.v0-plan.veranda.d,v1:b.v0},N=plan.levels.length,bal=plan.balconies.map(q=>{const m=[[0,-1],[0,1],[1,0],[-1,0]].find(([x,y])=>!covers(plan,q.level,q.u+x*.3,q.v+y*.3)&&covers(plan,q.level,q.u-x*.3,q.v-y*.3))||[0,-1];return {q,m,has:(u,v)=>{const a=(u-q.u)*m[0]+(v-q.v)*m[1],c=(u-q.u)*m[1]-(v-q.v)*m[0];return a>-.12&&a<q.d+.08&&abs(c)<q.w/2}}})
  const strip=(u,v)=>{const a=(u-o.u)*n[0]+(v-o.v)*n[1],c=abs((u-o.u)*n[1]-(v-o.v)*n[0]);return a>-.1&&a<=st.len+.02&&c<=.8?a:null}
  // Height above the ground floor, on the storey where the player is.
  function level(u,v){
   const k=site.storey;for(const s of plan.stairs){if(s.level!==k&&s.level!==k-1)continue;const t=onFlight(s,u,v,.02);if(t!=null)return (s.level+t)*RISE}
   if(k>0||covers(plan,0,u,v)||ver&&u>=ver.u0&&u<=ver.u1&&v>=ver.v0&&v<=ver.v1)return k*RISE
   const a=strip(u,v);if(a!=null)return a<=st.off?0:-X.rise*clamp((a-st.off)/max(.01,st.len-st.off),0,1)
   const t=X.along(u,v);return t==null?0:mix(X.road,X.foot,t)-X.y0
  }
  function holds(u,v){
   if(site.storey>0)return covers(plan,site.storey,u,v)||bal.some(q=>q.q.level===site.storey&&q.has(u,v))||plan.stairs.some(s=>s.level===site.storey-1&&onFlight(s,u,v,.02)!=null)
   return covers(plan,0,u,v)||!!(ver&&u>=ver.u0&&u<=ver.u1&&v>=ver.v0&&v<=ver.v1)||strip(u,v)!=null||X.along(u,v)!=null
  }
  const [dx,dz]=site.f.out(o.u,o.v),mid=site.f.out((b.u0+b.u1)/2,(b.v0+b.v1)/2)
  return {f:site.f,u:(b.u0+b.u1)/2,y:X.y0,W:b.u1-b.u0,D:b.v0+b.v1,H:RISE,stoop:0,holds,level,inside:(u,v)=>covers(plan,site.storey,u,v),ceil:(u,v)=>site.storey*RISE+(covers(plan,site.storey,u,v)?.35:30),store:{id:'plot_'+site.id,name:site.P.name,home:true,kind:'house',layout:'house'},door:[dx,dz],threshold:[dx,dz],box:null,seats:[],lamps:[],keeper:mid,plot:site,open:true,N,lamp:undefined}
 }
 // Everything one can bump into: walls by storey, the sides of the stairs, rails round balconies and along a raised path.
 function bump(site,plan,X,furn){
  const add=(a,b,l,thick=.16,h=2.6)=>{const len=hypot(b[0]-a[0],b[1]-a[1]);if(len<.03)return;const [x,z]=site.f.out((a[0]+b[0])/2,(a[1]+b[1])/2),o=w.solid(x,z,len,thick,site.f.ang+atan2(b[1]-a[1],b[0]-a[0]),h);o.full=h;o.level=l;site.walls.push(o)}
  plan.levels.forEach((_,l)=>{for(const s of solids(plan,l))add(s.a,s.b,l)})
  for(const s of plan.stairs){const {d,n,foot,top}=flight(s),q=WIDTH/2+.03;for(const l of [s.level,s.level+1])for(const e of [-1,1])add([foot[0]+n[0]*q*e,foot[1]+n[1]*q*e],[top[0]+n[0]*q*e,top[1]+n[1]*q*e],l,.07);add([top[0]+n[0]*q,top[1]+n[1]*q],[top[0]-n[0]*q,top[1]-n[1]*q],s.level,.07);add([foot[0]+n[0]*q,foot[1]+n[1]*q],[foot[0]-n[0]*q,foot[1]-n[1]*q],s.level+1,.07)}
  for(const {q,m} of balconies(plan)){const t=[m[1],-m[0]],P=(a,o)=>[q.u+t[0]*a+m[0]*o,q.v+t[1]*a+m[1]*o];add(P(-q.w/2,q.d+.06),P(q.w/2,q.d+.06),q.level,.1);for(const e of [-1,1])add(P(e*q.w/2,.08),P(e*q.w/2,q.d+.06),q.level,.1)}
  for(const [a,b] of site.rails)add(a,b,0,.1,1.1)
  for(const q of furn){const o=w.solid(...site.f.out(q.u,q.v),q.w,q.d,site.f.ang,1);o.full=1;o.level=q.level;site.walls.push(o)}
  floors(site)
 }
 const balconies=plan=>plan.balconies.map(q=>({q,m:[[0,-1],[0,1],[1,0],[-1,0]].find(([x,y])=>!covers(plan,q.level,q.u+x*.3,q.v+y*.3)&&covers(plan,q.level,q.u-x*.3,q.v-y*.3))||[0,-1]}))
 const floors=site=>{for(const o of site.walls)o.h=o.level===site.storey?o.full:-1}
 // ---- what is built round the house: the path, its rails, and the edge of a raised veranda
 function yard(site,plan,X){
  const B=[],put=(layer,u,y,v,W,H,D,a=0,o={})=>B.push({u,y,v,w:W,h:H,d:D,a,layer,...o}),{b}=X;site.rails=[]
  const rail=(a,c)=>{const l=hypot(c[0]-a[0],c[1]-a[1]);if(l<.3)return;site.rails.push([a,c]);const A=atan2(c[1]-a[1],c[0]-a[0]),n=max(1,round(l/1.1));for(const h of [.5,.96])put('planks',(a[0]+c[0])/2,yAt((a[0]+c[0])/2,(a[1]+c[1])/2)+h,(a[1]+c[1])/2,l,.06,.05,A,{color:0x5b4634});for(let i=0;i<=n;i++){const u=mix(a[0],c[0],i/n),v=mix(a[1],c[1],i/n);put('planks',u,yAt(u,v)+.5,v,.07,1,.07,A,{color:0x5b4634})}}
  const yAt=(u,v)=>{const t=X.along(u,v,.2);return t==null?0:mix(X.road,X.foot,t)-X.y0}
  for(let i=1;i<X.way.length;i++){const a=X.way[i-1],c=X.way[i],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/.55)),A=atan2(c[1]-a[1],c[0]-a[0]);if(l<.05)continue;let deep=0
   for(let k=0;k<n;k++){const t=(k+.5)/n,u=mix(a[0],c[0],t),v=mix(a[1],c[1],t),y=yAt(u,v),low=min(...[-.8,0,.8].map(q=>site.g(u-sin(A)*q,v+cos(A)*q)))-X.y0,H=max(.12,y-low+.25);deep=max(deep,y-low);put('stones',u,y-H/2-.03,v,l/n+.01,H-.06,1.62,A,{color:0xa59d90});put('paving',u,y-.03,v,l/n+.012,.07,1.7,A,{color:0xb9b2a3,rough:.8})}
   if(deep>.7)for(const e of [-1,1]){const q=.84*e,s=-sin(A)*q,k=cos(A)*q;rail([a[0]+s,a[1]+k+(i<2?.9*abs(sin(A)):0)],[c[0]+s,c[1]+k])}}
  if(plan.veranda){const v=b.v0-plan.veranda.d+.05,drop=-max(site.g(b.u0,v),site.g(b.u1,v))+X.y0;if(drop>.6){const gap=X.n[1]<0?X.o.u:null;if(gap==null)rail([b.u0,v],[b.u1,v]);else{rail([b.u0,v],[gap-.85,v]);rail([gap+.85,v],[b.u1,v])}rail([b.u0,v],[b.u0,b.v0]);rail([b.u1,v],[b.u1,b.v0])}}
  // a letter box and a house plate at the gate
  const L=X.way[0]||[X.o.u,0];site.box=site.f.out(L[0]+1.15,.05);const by=site.g(L[0]+1.15,-1.2)-X.y0;put('planks',L[0]+1.15,by+.5,.02,.08,1.3,.08,0,{color:0x5b4634});put('tin',L[0]+1.15,by+1.2,0,.34,.24,.22,0,{color:0x9c2f27,rough:.4});return B
 }
 // ---- the working day of a site: poles and boards, heaps, covered stores and a fence
 function works(site,job,X,rain,hour){
  const B=[],put=(layer,u,y,v,W,H,D,a=0,o={})=>B.push({u,y,v,w:W,h:H,d:D,a,layer,...o}),{b}=X,P=site.P,F=q=>fraction(job,q),gy=(u,v)=>site.g(u,v)-X.y0,wood={color:0xb08a5c},pole={color:0x7d6a50}
  for(let u=P.u0+.3;u<=P.u1;u+=1.9){const gate=X.way[0]?.[0]??0;if(abs(u-gate)<1.5)continue;const y=gy(u,.1);put('planks',u,y+.55,.1,.08,1.3,.08,0,pole);if(u+1.9<=P.u1&&abs(u+1.9-gate)>=1.5&&!(u<gate&&u+1.9>gate)){put('plaster',u+.95,(y+gy(u+1.9,.1))/2+.62,.1,1.9,.85,.02,0,{color:0x2f7a55,rough:.9,amount:.5,roll:0});put('planks',u+.95,(y+gy(u+1.9,.1))/2+1.08,.1,1.9,.07,.04,0,{color:0xd8b13a})}}
  // poles and boards go up with the walls and come down before the paint is dry
  const N=job.plan.levels.length,up=job.plan.levels.reduce((n,_,i)=>n+(F('walls'+(i||''))||0),0);if(up>.12&&F('finish')<.35&&F('site')>=1){const top=min(N*RISE+.6,up*RISE+1.5),e=1.05,sides=[[b.u0-.2,b.v0-e,b.u1+.2,b.v0-e],[b.u0-.2,b.v1+e,b.u1+.2,b.v1+e],[b.u0-e,b.v0-.2,b.u0-e,b.v1+.2],[b.u1+e,b.v0-.2,b.u1+e,b.v1+.2]]
   for(const [u0,v0,u1,v1] of sides){const l=hypot(u1-u0,v1-v0),n=max(2,ceil(l/2.1)),A=atan2(v1-v0,u1-u0);for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n),v=mix(v0,v1,i/n);if(v<b.v0&&abs(u-(X.way[0]?.[0]??99))<.7)continue;const y=min(gy(u,v),0);put('planks',u,(y+top)/2,v,.09,top-y,.09,A,{g:'rod',...pole})}for(let y=1.75;y<top;y+=1.8){put('planks',(u0+u1)/2,y,(v0+v1)/2,l+.3,.05,.62,A,wood);put('planks',(u0+u1)/2,y+.95,(v0+v1)/2,l+.2,.05,.05,A,pole)}}}
  // what lies in store stands at the side of the plot, under a sheet when it rains
  const yardU=b.u1+3.1<P.u1-.4?b.u1+2.7:b.u0-2.7,inYard=(du,dv)=>[clamp(yardU+du,P.u0+.7,P.u1-.7),clamp(b.v0+.4+dv,.9,P.d-1)],store=[['brick',k=>{const n=min(9,ceil(k/.5));for(let i=0;i<n;i++){const [u,v]=inYard((i%3)*.62-.6,0);put('brick',u,gy(u,v)+.24+floor(i/3)*.46,v,.56,.44,.9,0,{color:0xa8705a})}}],['stone',k=>{for(let i=0;i<min(14,ceil(k*2));i++){const [u,v]=inYard((i%4)*.5-.7,1.6+(i%3)*.35);put('stones',u,gy(u,v)+.16+floor(i/6)*.28,v,.5,.34,.42,i*.7,{color:0xa29a8c})}}],['cement',k=>{for(let i=0;i<min(24,ceil(k/3));i++){const [u,v]=inYard((i%3)*.5-.5,3.1+(i%2)*.36);put('concrete',u,gy(u,v)+.14+floor(i/6)*.17,v,.48,.16,.34,(i%2)*.06,{color:0xb4b2a6})}}],['timber',k=>{for(let i=0;i<min(12,ceil(k*8));i++){const [u,v]=inYard(-.4+(i%4)*.2,5.2);put('planks',u,gy(u,v)+.1+floor(i/4)*.12,v,.14,.1,3,.02*i%.05,wood)}}],['sheet',k=>{const [u,v]=inYard(.7,5.4);put('tin',u,gy(u,v)+.1,v,.9,min(.4,k*.006)+.03,2.4,0,{color:0x8e3429,rough:.45})}],['slate',k=>{const [u,v]=inYard(.8,5.2);for(let i=0;i<min(8,ceil(k/16));i++)put('stones',u+(i%2)*.4,gy(u,v)+.13+floor(i/2)*.24,v,.36,.24,.5,0,{color:0x59626a})}],['steel',k=>{const [u,v]=inYard(-1,5.2);for(let i=0;i<min(6,ceil(k));i++)put('concrete',u+i*.05,gy(u,v)+.07+i%2*.04,v,.035,.035,3.4,0,{color:0x6e5a4c,rough:.5,amount:.4})}]]
  for(const [k,draw] of store){const n=have(job,k);if(n>.02)draw(n)}
  if(rain&&have(job,'cement')>.5){const [u,v]=inYard(0,3.25);put('plaster',u,gy(u,v)+.55,v,1.9,.05,1.3,0,{color:0x2f6d8f,rough:.5,amount:.3,tilt:.08})}
  if(F('base')<1){const [u,v]=inYard(-.4,7.5);const k=.5+F('site');for(const [x,z,r,h] of [[0,0,1,1],[.75,.35,.62,.62],[-.6,.5,.7,.55],[.15,-.7,.66,.5],[-.75,-.35,.5,.4]])put('ground',u+x*k,gy(u+x*k,v+z*k)-.15+h*.42*k,v+z*k,2.1*k*r,.95*k*h+.3,2*k*r,x*3,{g:'heap',color:0x8d7f68})}
  if(up>0&&F('finish')<1)for(let i=0;i<16;i++){const u=mix(P.u0+1,P.u1-1,(i*.618)%1),v=mix(1,min(P.d-1,b.v1+2),(i*.381+.1)%1);if(u>b.u0-.3&&u<b.u1+.3&&v>b.v0-.3&&v<b.v1+.3)continue;put(i%3?'brick':'planks',u,gy(u,v)+.05,v,.12+.1*(i%3),.07,.1,i*1.3,{color:i%3?0xa8705a:0xb08a5c})}
  // mixer: a drum of two cones on a frame with wheels, its mouth tipped to the path, and the motor behind it
  {const [u,v]=inYard(-1.7,1.9),y=gy(u,v),paint={color:0xb9782a,rough:.55,amount:.8},steel={color:0x43484a,rough:.6};for(const [du,dy,r,h] of [[-.16,-.12,.62,.26],[0,0,.78,.3],[.2,.16,.7,.24],[.36,.29,.54,.2],[.47,.38,.42,.08]])put('tin',u+du,y+.98+dy,v,r,h,r,0,{g:'rod',roll:-.9,...paint});put('concrete',u+.5,y+1.405,v,.33,.05,.33,0,{g:'rod',roll:-.9,color:0x6f6a62});for(const e of [-1,1]){put('concrete',u-.05,y+.5,v+e*.42,.07,.95,.07,0,steel);put('concrete',u-.05,y+.2,v+e*.42,1.1,.07,.07,0,steel);put('concrete',u-.42,y+.2,v+e*.5,.4,.09,.4,0,{g:'rod',tilt:PI/2,color:0x25282a,rough:.9})}put('tin',u-.52,y+.62,v,.34,.4,.4,0,{color:0x3d5f52,rough:.5});site.mixer=site.f.out(u,v)}
  return B
 }
 // Two shapes of one house share most of their boards. What is new grows from the ground up; what goes, goes first.
 const tag=b=>[b.u,b.y,b.v,b.w,b.h,b.d,b.a].map(x=>round(x*50)).join()+b.layer+b.color+(b.g||'')
 function turning(job,X,F){
  const o={deep:X.deep,rise:X.rise},A=house(job.old,DONE,o),B=house(job.plan,DONE,o),a=new Set(A.map(tag)),c=new Set(B.map(tag)),gone=A.filter(b=>!c.has(tag(b))).sort((p,q)=>q.y-p.y),come=B.filter(b=>!a.has(tag(b))).sort((p,q)=>p.y-q.y),k=progress(job),t0=min(1,k/.35),t1=clamp((k-.12)/.86,0,1)
  return [...A.filter(b=>c.has(tag(b))),...gone.slice(floor(gone.length*t0)),...come.slice(0,floor(come.length*t1))]
 }
 const stages=job=>Object.fromEntries(['site','base','walls','walls1','walls2','roof','services','plaster','finish','furnish','handover'].map(k=>[k,fraction(job,k)]))
 // ---- draw a plot anew when something about it has changed
 function show(site,h,day,hour,weather){
  discard(site.meshes);discard(site.fine);if(site.glass){scene.remove(site.glass);site.glass.geometry.dispose();site.glass=null}
  for(const o of site.walls)w.unsolid(o);site.walls=[];site.rails=[];if(site.room){const i=w.rooms.indexOf(site.room);if(i>=0)w.rooms.splice(i,1);site.room=null}
  if(site.props){w.props?.clear(site.props);site.props=null}for(const l of site.lamps){const i=w.lamps.indexOf(l);if(i>=0)w.lamps.splice(i,1)}site.lamps=[];site.X=null;site.box=null;site.mixer=null
  const job=h?.job?.state==='on'||h?.job?.state==='ready'?h.job:null,plan=h?.house?h.house.plan:job?.plan
  if(!plan){if(live)site.meshes=instances([...stones(site,h),...wall_(site,0,null)],site,0);return}
  const X=site.X=stand(plan,site.g);X.deep=(u,v)=>X.y0-site.g(u,v)
  const F=job&&!job.old?stages(job):DONE,done=!!h.house,age=done?wear(h.house,day):{wall:0,roof:0},rain=['rain','storm','snow'].includes(weather)
  const B=job?.old?turning(job,X,F):house(plan,F,{deep:X.deep,rise:X.rise,age}),R=F.base>=1?yard(site,plan,X):[];R.push(...wall_(site,X.y0,F.site>0?X.way[0]?.[0]??X.o.u:null));if(job)B.push(...works(site,job,X,rain,hour))
  const furn=done?h.furn||[]:[]
  if(live){
   const fine=b=>min(b.w,b.h,b.d)<.055||max(b.w,b.h,b.d)<.5,all=[...B,...R];site.meshes=instances(all.filter(b=>!fine(b)),site,X.y0);site.fine=instances(all.filter(fine),site,X.y0)
   if(F.finish>.55){const L=panes(plan),geo=new T.PlaneGeometry(1,1),im=new T.InstancedMesh(geo,site.pane||=new T.MeshStandardMaterial({color:0x93a7ad,roughness:.07,metalness:0,transparent:true,opacity:.28,side:T.DoubleSide,emissive:0xffb765,emissiveIntensity:0}),max(1,L.length));L.forEach((q,i)=>{const [x,z]=site.f.out(q.u,q.v);im.setMatrixAt(i,M.compose(V.set(x,X.y0+q.y,z),Q.setFromEuler(E_.set(0,site.f.ang+q.a,0,'YXZ')),S_.set(q.w-.08,q.h-.08,1)))});im.count=L.length;im.renderOrder=3;im.computeBoundingSphere();scene.add(im);site.glass=im}
  }
  if(done){
   const r=site.room=rooms(site,plan,X);w.rooms.push(r);bump(site,plan,X,furn);dressing(site,plan,X,furn,h)
   for(const q of lampsOf(plan)){const l=[...swap3(site.f.out(q.u,q.v),X.y0+q.y),.3*q.k,'plot_'+site.id];l.own=site;w.lamps.push(l);site.lamps.push(l);r.lamps.push(l.slice(0,3))}
  }else if(F.base>.4){ // a shell without a floor is fenced off by its own walls
   const b=X.b,add=(a,c)=>{const o=w.solid(...site.f.out((a[0]+c[0])/2,(a[1]+c[1])/2),max(.2,hypot(c[0]-a[0],c[1]-a[1])),.2,site.f.ang+atan2(c[1]-a[1],c[0]-a[0]),1.4);o.full=1.4;o.level=0;site.walls.push(o)};add([b.u0,b.v0],[b.u1,b.v0]);add([b.u0,b.v1],[b.u1,b.v1]);add([b.u0,b.v0],[b.u0,b.v1]);add([b.u1,b.v0],[b.u1,b.v1])}
  if(!site.room)site.storey=0
 }
 const swap3=([x,z],y)=>[x,y,z]
 // The painted stone wall that keeps wheels on the road, open where the path comes up to it.
 const kerb=w.kerbs?.map(k=>{const s=byId[k.id];return {site:s,dark:k.dark,a:[...s.f.in(k.a[0],k.a[1]),k.a[2]],b:[...s.f.in(k.b[0],k.b[1]),k.b[2]]}})||[]
 function wall_(site,y0,gate){
  const B=[];for(const k of kerb){if(k.site!==site)continue;const l=hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]),at=u=>(u-k.a[0])/(k.b[0]-k.a[0]||1e-6);let parts=[[0,1]];if(gate!=null){const [p,q]=[at(gate-1.02),at(gate+1.02)].sort((x,y)=>x-y);if(p<1&&q>0)parts=[[0,p],[q,1]]}
   for(const [p,q] of parts)if((q-p)*l>.04){const m=(p+q)/2,y=mix(k.a[2],k.b[2],m)-y0;B.push({u:mix(k.a[0],k.b[0],m),v:mix(k.a[1],k.b[1],m),y:y+.31,w:hypot((q-p)*l,(k.b[2]-k.a[2])*(q-p))+.01,h:.84,d:.28,a:atan2(k.b[1]-k.a[1],k.b[0]-k.a[0]),roll:atan2(k.b[2]-k.a[2],l),layer:'stones',color:k.dark?0x4d4c49:0xdcd7ca})}}
  return B
 }
 // Boundary stones with a string between them; bought land has fresh pegs.
 function stones(site,h){const B=[],E=site.P.edge;E.forEach(([u,v],i)=>{const [p,q]=E[(i+1)%E.length],l=hypot(p-u,q-v),n=max(1,round(l/4)),y=site.g(u,v);B.push({u,v,y:y+.22,w:.2,h:.6,d:.2,a:.1,layer:h?'planks':'stones',color:h?0xc9a466:0xd9d4c8});for(let k=0;k<n;k++){const a=k/n,c=(k+1)/n,x0=mix(u,p,a),z0=mix(v,q,a),x1=mix(u,p,c),z1=mix(v,q,c),y0=site.g(x0,z0)+.45,y1=site.g(x1,z1)+.45,d=hypot(x1-x0,z1-z0);if(k)B.push({u:x0,v:z0,y:y0-.2,w:.05,h:.55,d:.05,a:0,layer:'planks',color:0x9a8260});B.push({u:(x0+x1)/2,v:(z0+z1)/2,y:(y0+y1)/2,w:hypot(d,y1-y0),h:.014,d:.014,a:atan2(z1-z0,x1-x0),roll:atan2(y1-y0,d),layer:'plaster',color:h?0xd8b13a:0xe6e1d2,rough:.8,amount:.2})}});return B}
 // Floors, ceilings, skirting and wall tiles, in the same finishes as the furnished rooms of the town.
 const FLOOR={tile:'tile:cbbfa6/1.1',wood:'teak:8d623d/1.1',stone:'granite:8d8a80/1.1'}
 function finish(site,plan,X){
  const slab=(l,u0,u1,y0,y1,v0,v1,m)=>{const [x,z]=site.f.out((u0+u1)/2,(v0+v1)/2);if(u1-u0>.02&&v1-v0>.004||u1-u0>.004&&v1-v0>.02)w.props.slab(x,X.y0+l*RISE+(y0+y1)/2,z,u1-u0,y1-y0,v1-v0,site.f.ang,m)}
  plan.levels.forEach((L,l)=>{const bars=solids(plan,l)
   for(const r of L.rooms){const wet=['bath','kitchen'].includes(r.use),B={u0:r.u,u1:r.u+r.w,v0:r.v,v1:r.v+r.d},floor=wet?r.use==='bath'?'tile:dfe4dc/.9':'tile:d8d2c4/1.1':FLOOR[plan.finish.floor]||FLOOR.tile
    for(const q of rects((u,v)=>!(l&&well(plan,l,u,v)),B)){if(floor[0]==='t'&&floor[1]==='e')for(let v=q.v;v<q.v+q.d-.01;v+=.125)slab(l,q.u,q.u+q.w,.003,.007,v+.001,v+.124,floor);else slab(l,q.u,q.u+q.w,.003,.007,q.v,q.v+q.d,floor)}
    for(const q of rects((u,v)=>!(plan.levels[l+1]&&well(plan,l+1,u,v)),B))slab(l,q.u,q.u+q.w,RISE-.232,RISE-.224,q.v,q.v+q.d,'plain:efeae0/1.5')
    for(const s of bars){if(s.w.free)continue;const up=Math.abs(s.a[0]-s.b[0])<.01,at=up?s.a[0]:s.a[1],lo=Math.max(up?r.v:r.u,Math.min(up?s.a[1]:s.a[0],up?s.b[1]:s.b[0])),hi=Math.min(up?r.v+r.d:r.u+r.w,Math.max(up?s.a[1]:s.a[0],up?s.b[1]:s.b[0]));if(hi-lo<.05)continue
     const near=up?r.u:r.v,far=near+(up?r.w:r.d),e=Math.abs(at-near)<.02?1:Math.abs(at-far)<.02?-1:0;if(!e)continue
     const sill=Math.min(9,...s.w.holes.filter(h=>h.kind==='window').map(h=>h.y0)),bands=wet?[[0,Math.min(r.use==='bath'?1.5:1.35,sill-.06),r.use==='bath'?'tile:a9c6c0/.9':'tile:d8d2c4/.9',.012]]:[[0,.09,plan.finish.floor==='wood'?'teak:6d4a2e':'granite:7c776d/1.2',.016]]
     for(const [y0,y1,m,t] of bands){const o=at+e*(s.w.out?.1:.06),p=o+e*t;up?slab(l,Math.min(o,p),Math.max(o,p),y0,y1,lo,hi,m):slab(l,lo,hi,y0,y1,Math.min(o,p),Math.max(o,p),m)}}}})
 }
 function dressing(site,plan,X,furn,h){
  if(!w.props)return
  const at=(u,v)=>site.f.out(u,v),mid=at((X.b.u0+X.b.u1)/2,(X.b.v0+X.b.v1)/2),A=site.f.ang,put=(n,l,u,y,v,a=0,o)=>{const [x,z]=at(u,v);w.props.place(n,x,X.y0+l*RISE+y,z,A+a,o)}
  const N=plan.levels.length,box={id:'plot_'+site.id,own:(u,v)=>plan.levels.some((_,l)=>covers(plan,l,u,v)),f:site.f,u:(X.b.u0+X.b.u1)/2,v0:X.b.v0+.1,W:X.b.u1-X.b.u0-.2,D:X.b.v1-X.b.v0-.2,H:N*RISE,y:X.y0}
  const cloth=[0x8a5a44,0x4f6f7d,0x6f7d58,0x9a7b3f][site.id.length%4]
  site.props=w.props.room(mid[0],mid[1],46,()=>{
   for(const q of furn)put(MODEL[q.name]?.[0]||'trunk',q.level,q.u,.008,q.v,TURN[q.turn],q.name==='bed'||q.name==='divan'?{color:cloth}:undefined)
   for(const q of lampsOf(plan))put('pendant',q.level,q.u,TALL,q.v)
   for(const q of panes(plan)){const l=q.level,bath=plan.levels[l].rooms.some(r=>r.use==='bath'&&q.u>r.u-.3&&q.u<r.u+r.w+.3&&q.v>r.v-.3&&q.v<r.v+r.d+.3);if(bath)continue;const t=[cos(q.a),sin(q.a)],o=.17,top=q.y+q.h/2-l*RISE+.12,face=atan2(-q.n[0],q.n[1]);for(const e of [-1,1])put('curtain_tied',l,q.u-q.n[0]*o+t[0]*e*(q.w/2-.06),top-2.1,q.v-q.n[1]*o+t[1]*e*(q.w/2-.06),face,{k:[e*.8,1,.8],color:cloth})}
   for(const [l,L] of plan.levels.entries())for(const r of L.rooms){const u=r.u+r.w/2,v=r.v+r.d/2,mine=furn.filter(q=>q.level===l&&q.room===r.id);if(['living','bed','guest'].includes(r.use)&&min(r.w,r.d)>2.6&&!plan.stairs.some(s=>s.level===l&&onFlight(s,u,v,.9)!=null))put(r.use==='living'?'rug_a':'rug_b',l,u,.012,v,r.w>r.d?0:PI/2);for(const q of mine){if(q.name==='basin')put('mirror',l,q.u-[0,1,0,-1][q.turn]*.13,1.5,q.v-[1,0,-1,0][q.turn]*.13,TURN[q.turn]);if(q.name==='table_low')put('newspaper',l,q.u,.42,q.v,.4);if(q.name==='cabinet_low')put('radio',l,q.u,.62,q.v,TURN[q.turn])}}
   finish(site,plan,X)
  },box)
  if(w.roomLight)w.roomLight.lend(box.id,light(plan,plan.levels.map((_,l)=>solids(plan,l))))
 }
 // ---- every frame
 let shownAt=-9
 function tick(dt,t){
  const a=w.avatar,day=t.day,hour=t.hour
  for(const site of own){
   const far=hypot(a.x-site.P.at[0],a.z-site.P.at[1]),h=w.holding(site.id),job=h?.job
   // on which storey the player stands
   if(site.room&&h?.house){const [u,v]=site.f.in(a.x,a.z),plan=h.house.plan;let k=site.storey;for(const s of plan.stairs){const q=onFlight(s,u,v,.05);if(q!=null&&(s.level===k||s.level===k-1))k=q>.55?s.level+1:q<.45?s.level:k}if(k&&!site.room.holds(u,v)&&!onAny(plan,u,v))k=0;if(k!==site.storey){site.storey=k;floors(site)}}
   const seen=far<1500,step=!seen?'far':JSON.stringify([h?.house&&[h.house.rev,h.furn?.length,h.moved||0],job&&[job.id,job.state,round(progress(job)*60),Object.entries(job.stock||{}).map(([k])=>round(have(job,k)*2)),['rain','storm','snow'].includes(t.weather)],h?.how,h?.house?floor(wear(h.house,day).wall*5):0])
   if(step!==site.sig){site.sig=step;show(site,h,day,hour,t.weather)}
   if(!live)continue
   for(const m of site.fine)m.visible=far<150;if(site.sign)site.sign.visible=far<120&&!h?.house
   const inside=site.room&&w.roomOf(w.eye.x,w.eye.z)===site.room&&w.eye.y>site.X.y0-1,on=t.night*(h?.house&&!site.dark&&(h.house.use||true)?1:0);site.within=inside
   if(site.pane){site.pane.opacity=far<90?.26:.72;site.pane.emissiveIntensity=inside?0:on*(far<60?.18:.75)}
   for(const l of site.lamps)l[3]=site.dark?0:.3
   people(site,h,far,t,dt)
  }
 }
 const onAny=(plan,u,v)=>plan.levels.some((_,l)=>covers(plan,l,u,v))
 // The crew at work, resting at one, gone in the rain and at night; a truck at the kerb in the hour it comes.
 function people(site,h,far,t,dt){
  const job=h?.job,on=job?.state==='on'&&far<170&&t.day>=job.start&&t.day%7!==0&&t.hour>=9&&t.hour<17&&!['rain','storm','snow'].includes(t.weather)&&job.unpaid!==t.day&&openStages(job,t.weather).some(o=>!o.why)
  if(on&&!site.crew.length)for(let i=0;i<4;i++){const g=w.human(false,[0xc7641e,0x3b6a4c,0x4d5f7a,0x8b6a3a][i],null);g.userData.keep=true;scene.add(g);site.crew.push(g)}
  if(site.crew.length&&!on&&(far>200||job?.state!=='on')){for(const g of site.crew)w.gone(g);site.crew=[]}
  const b=site.X?.b,rest=floor(t.hour)===13;site.crew.forEach((g,i)=>{g.visible=on&&!!b;if(!g.visible)return;const s=[[b.u0-.75,b.v0+1.2,1],[b.u1+.8,b.v0+2.2,-1],[(b.u0+b.u1)/2,b.v0-.75,0],[b.u1+2.1,b.v0+1.4,2]][i],u=rest?b.u1+1.8+(i%2)*.8:s[0],v=rest?b.v0+.4+i*.7:s[1],[x,z]=site.f.out(u,v);g.position.set(x,site.g(u,v)+.0,z);g.rotation.y=site.f.ang+(rest?i*1.7:[PI/2,-PI/2,PI,-PI/2][i]);g.pose((g.t_=(g.t_||i)+dt*2.2),.05,false,false,false);if(g.actor)g.actor.mood.pose=rest?null:'use'})
  const T_=job?.state==='on'&&job.trucks.find(q=>q.state==='here'&&q.came[0]===t.day&&t.hour>=q.came[1]&&t.hour<q.came[1]+1.3)
  if(T_&&far<220&&!site.truck){const [x,z]=site.f.out(5.5,-1.7);site.truck=w.modelled('pickup',0x6f7f86);site.truck.position.set(x,w.floorY(x,z),z);site.truck.rotation.y=site.f.ang+PI/2;site.truck.userData.shown=true}
  if(site.truck)site.truck.visible=!!T_&&far<220
  // whoever lives or trades in the finished house
  const who=h?.house&&{tailor:0x5c4a72,cyber:0x3d5d73,rent:0x7a4c3c}[h.house.use],open=t.hour>=9&&t.hour<20,want=who&&far<60&&(h.house.use==='rent'?t.hour>18||t.hour<9:open)||h?.house?.use==='stay'&&far<60&&h.house.guest?.day===t.day&&t.hour>=(h.house.guest.eta||15)
  if(want&&!site.host){const g=w.human(false,who||0x6a7d86,null);g.userData.keep=true;scene.add(g);site.host=g}
  if(site.host){site.host.visible=!!want;if(want&&site.room){const c=h.furn.find(q=>q.name===(h.house.use==='stay'||h.house.use==='rent'?'wardrobe':'counter_plain'))||h.furn[0],l=c?.level||0,d=c&&[[0,1],[1,0],[0,-1],[-1,0]][c.turn],off=c?.name==='counter_plain'?-.75:.85,u=c?c.u+d[0]*off:0,v=c?c.v+d[1]*off:0,[x,z]=site.f.out(u,v);site.host.position.set(x,site.X.y0+l*RISE,z);site.host.rotation.y=site.f.ang+TURN[c?.turn||0];site.host.pose((site.host.t_=(site.host.t_||0)+dt),.03,false,false,false);site.hostAt={x,z,level:l}}else site.hostAt=null}
 }
 return {own,byId,keep,tick,frame,furnish:(plan,kept)=>furnish(plan,kept),ground:id=>{const s=byId[id];return (u,v)=>s.g(u,v)},stand:(id,plan)=>stand(plan,byId[id].g),redraw(id){byId[id].sig='';},floors,
  // On which storey somebody arrives who loads a save or is moved.
  enter(id,storey){const s=byId[id];if(s.room){s.storey=storey;floors(s)}},get at(){return own.find(s=>s.room&&w.roomOf(w.avatar.x,w.avatar.z)===s.room)||null}}
}
