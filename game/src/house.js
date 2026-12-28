// A house from its plan: every board and wall as a box, at any moment of the building work, and the light inside it.
// Plot metres throughout: u along the road, v away from it, y up from the ground floor. Nothing here draws; site.js does.
import {RISE,CELL,RUN,WIDTH,DIRS,PAINTS,ROOFS,walls,covers,bounds,flight,front} from './plots.js'
const {min,max,abs,hypot,floor,ceil,round,atan2,tan,PI}=Math
export const TALL=RISE-.2,DONE={site:1,base:1,walls:1,walls1:1,walls2:1,roof:1,services:1,plaster:1,finish:1,furnish:1,handover:1}
// layer of the scanned library, roughness, how much of the scan shows, colour laid over it
const SKIN={brick:['brick',.9,1,0x9b8f88],stone:['stones',.92,1,0xa09a90],block:['masonry',.92,1,0x9c968c],plaster:['plaster',.86,.8],raw:['concrete',.92,1,0xb9b3a6],concrete:['concrete',.88,1,0xb0afa9],timber:['planks',.75,1,0xa98a68],dark:['planks',.7,.8,0x5b4634],tin:['tin',.42,.9],slate:['stones',.7,.7,0x59626a],shingle:['planks',.85,1,0x73593f],earth:['ground',.97,1,0xa89a86],flat:['concrete',.9,1,0x9d9a92],steel:['concrete',.4,.3,0x7d8487],cloth:['plaster',.9,.4,0x2f6d8f],tile:['paving',.4,.5,0xc9c2b2],step:['concrete',.55,.3,0xb7b0a2]}
// Whole rectangles out of the quarter-metre squares for which `test` holds.
export function rects(test,b){
 const nu=round((b.u1-b.u0)/CELL),nv=round((b.v1-b.v0)/CELL),on=[],out=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)on.push(!!test(b.u0+(i+.5)*CELL,b.v0+(j+.5)*CELL))
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(!on[j*nu+i])continue;let w=1,h=1;while(i+w<nu&&on[j*nu+i+w])w++;grow:while(j+h<nv){for(let k=0;k<w;k++)if(!on[(j+h)*nu+i+k])break grow;h++}for(let y=0;y<h;y++)for(let k=0;k<w;k++)on[(j+y)*nu+i+k]=false;out.push({u:b.u0+i*CELL,v:b.v0+j*CELL,w:w*CELL,d:h*CELL})}
 return out
}
// The hole in an upper floor over a flight of stairs.
export const well=(plan,l,u,v)=>plan.stairs.some(s=>{if(s.level!==l-1)return false;const {d,n}=flight(s),a=(u-s.u)*d[0]+(v-s.v)*d[1],b=(u-s.u)*n[0]+(v-s.v)*n[1];return abs(a)<=RUN/2+.01&&abs(b)<=WIDTH/2+.01})
// Which way is out of a wall.
const outward=(plan,l,w)=>{const m=[(w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2],[x,y]=w.n;return covers(plan,l,m[0]+x*.15,m[1]+y*.15)?[-x,-y]:[x,y]}
// `F` holds how far each stage has come, 0 to 1. `deep(u,v)` is how far the ground lies below the floor, `rise` the same at the foot of the front steps.
export function house(plan,F=DONE,{deep=()=>.4,rise=.4,age={wall:0,roof:0}}={}){
 const B=[],fin=plan.finish,tint=parseInt(PAINTS[fin.paint]||PAINTS.cream,16),roofTint=parseInt(ROOFS[fin.tint]||ROOFS.red,16),top=plan.levels.length-1,b=bounds(plan);if(!b)return B
 const add=(kind,u,y,v,w,h,d,a=0,o={})=>{if(w<=.004||h<=.004||d<=.004)return;const s=SKIN[kind];B.push({u,y,v,w,h,d,a,tilt:o.tilt||0,g:o.g||'box',layer:s[0],rough:o.rough??s[1],amount:s[2],color:o.color??s[3]??0xffffff})}
 // ---- foundation: a stone plinth that follows the slope down in steps
 if(F.base>0)for(const r of rects((u,v)=>covers(plan,0,u,v),b)){const n=max(1,round(r.d/2.5));for(let i=0;i<n;i++){const v0=r.v+r.d*i/n,d=r.d/n;let low=0;for(const x of [0,.5,1])for(const z of [0,1])low=max(low,deep(r.u+r.w*x,v0+d*z));const H=(low+.35)*F.base;add('stone',r.u+r.w/2,-low-.35+H/2-.02,v0+d/2,r.w+.3,H,d+(i&&i<n-1?0:.3))}}
 // ---- walls, storey by storey
 const plastered=fin.wall==='plaster',W=plan.levels.map((_,i)=>walls(plan,i)),count=W.reduce((n,w)=>n+w.length,0);let seen=0
 plan.levels.forEach((L,i)=>{
  const f=F['walls'+(i||'')]??0,Y=i*RISE,high=TALL*min(1,f*1.15),y1=q=>min(q,high)
  if(i&&f>0){const Q=rects((u,v)=>covers(plan,i,u,v)&&!well(plan,i,u,v),b);for(const r of Q)add(F.plaster>.6?'plaster':'raw',r.u+r.w/2,Y-.11,r.v+r.d/2,r.w+.198,.22,r.d+.198,0,{color:F.plaster>.6?plastered&&F.finish>.6?tint:0xe9e5da:undefined})}
  for(const w of W[i]){
   const k=seen++/max(1,count-1),skin=F.plaster>k*.98,painted=F.finish>.62+k*.3,du=(w.b[0]-w.a[0])/w.len,dv=(w.b[1]-w.a[1])/w.len,a=atan2(dv,du),n=w.out?outward(plan,i,w):w.n
   const at=(t,o)=>[w.a[0]+du*t+n[0]*o,w.a[1]+dv*t+n[1]*o]
   const piece=(t0,t1,p,q)=>{q=y1(q);if(t1-t0<.01||q-p<.01)return;const h=q-p,y=Y+p+h/2,m=(t0+t1)/2,l=t1-t0
    if(w.out){const e0=t0<=0?.1:0,e1=t1>=w.len-.001?.1:0,[u,v]=at(m+(e1-e0)/2,.03),fade=age.wall*.32,c=plastered?skin?painted?mixed(tint,0x8d8873,fade):0xb8b2a4:undefined:undefined;add(plastered?skin?'plaster':'brick':fin.wall==='stone'?'stone':fin.wall==='timber'?'timber':fin.wall==='concrete'?'concrete':'brick',u,y,v,l+e0+e1,h,.14,a,{color:c??(fade>.02&&!plastered?mixed(SKIN[fin.wall==='timber'?'timber':fin.wall]?.[3]??0x9b8f88,0x6d6a60,fade):undefined)})
     const [x,z]=at(m,-.07);add(skin?'plaster':'brick',x,y,z,l,h,.06,a,{color:skin?painted?0xefeadd:0xc4bfb2:undefined})}
    else{const [u,v]=at(m,0);add(skin?'plaster':'brick',u,y,v,l,h,.12,a,{color:skin?painted?0xefeadd:0xc4bfb2:undefined})}}
   let t=0;for(const h of w.holes){piece(t,h.t0,0,TALL);if(h.y0>0)piece(h.t0,h.t1,0,h.y0);piece(h.t0,h.t1,h.y1,TALL);t=h.t1
    // frames, glass is laid by site.js
    if(F.finish>.25&&high>=h.y1){const m=(h.t0+h.t1)/2,l=h.t1-h.t0,H=h.y1-h.y0,c=0x4a3524,o=w.out?.06:0,thick=w.out?.12:.14,frame=(q,y,W_,H_)=>{const [u,v]=at(q,o);add('dark',u,Y+y,v,W_,H_,thick,a,{color:c})}
     frame(h.t0+.03,h.y0+H/2,.06,H);frame(h.t1-.03,h.y0+H/2,.06,H);frame(m,h.y1-.03,l,.06)
     if(h.kind==='window'){frame(m,h.y0+.03,l,.06);const [u,v]=at(m,.14);add('concrete',u,Y+h.y0-.04,v,l+.16,.07,.16,a,{color:0xd9d4c6});const small=fin.glass==='small',nx=small?max(2,round(l/.32)):max(1,round(l/.7)),ny=small?max(2,round(H/.36)):1;for(let q=1;q<nx;q++){const [x,z]=at(h.t0+l*q/nx,.05);add('dark',x,Y+h.y0+H/2,z,small?.022:.04,H,.04,a,{color:c})}for(let q=1;q<ny;q++){const [x,z]=at(m,.05);add('dark',x,Y+h.y0+H*q/ny,z,l,.022,.04,a,{color:c})}
      if(fin.glass==='shutter')for(const e of [-1,1]){const [x,z]=at(m+e*(l/2+l/4),.13);add('timber',x,Y+h.y0+H/2,z,l/2-.03,H,.035,a,{color:0x4f6b57});for(const q of [.15,.5,.85]){const [x,z]=at(m+e*(l*.75),.155);add('timber',x,Y+h.y0+H*q,z,l/2-.05,.05,.02,a,{color:0x415a49})}}}
     else if(!w.out||F.finish>.4){const hinge=h.t0+.06,open=w.out?1.35:1.5,A=a+(w.out?-open:open),s=l-.14,x0=at(hinge,w.out?-.02:0),U=x0[0]+Math.cos(A)*s/2,V=x0[1]+Math.sin(A)*s/2;add('timber',U,Y+1.02,V,s,2.02,.045,A,{color:w.out?0x6b4a30:0x8d6a48});add('steel',x0[0]+Math.cos(A)*(s-.08),Y+1.0,x0[1]+Math.sin(A)*(s-.08),.05,.12,.12,A,{color:0xb08d4a})}}}
   piece(t,w.len,0,TALL)}
  // ---- floors
  if(F.finish>.45)for(const r of L.rooms){const wet=['bath','kitchen'].includes(r.use),k=wet?'tile':fin.floor==='wood'?'timber':fin.floor==='stone'?'block':'tile';for(const q of rects((u,v)=>u>r.u&&u<r.u+r.w&&v>r.v&&v<r.v+r.d&&!(i&&well(plan,i,u,v)),{u0:r.u,u1:r.u+r.w,v0:r.v,v1:r.v+r.d}))add(k,q.u+q.w/2,Y-.009,q.v+q.d/2,q.w,.022,q.d,0,{color:wet?0xd9dcd6:fin.floor==='tile'?0xd6cdb9:undefined})}
 })
 // ---- stairs, with a rail on the open side and round the well above
 for(const s of plan.stairs){const f=F['walls'+(s.level+1)]??0;if(f<.35)continue;const {d,n,foot}=flight(s),N=16,a=atan2(d[1],d[0]),Y=s.level*RISE,k=min(1,(f-.35)/.5);for(let i=0;i<N*k;i++){const t=(i+.5)/N*RUN,h=RISE*(i+1)/N;add(plan.finish.floor==='wood'?'timber':F.finish>.6?'step':'raw',foot[0]+d[0]*t,Y+h-min(h,.34)/2,foot[1]+d[1]*t,RUN/N+.01,min(h,.34),WIDTH-.06,a)}
  if(F.finish>.5)for(const e of [-1,1]){const q=e*(WIDTH/2-.05);for(let i=0;i<=4;i++){const t=i/4*RUN;add('dark',foot[0]+d[0]*t+n[0]*q,Y+RISE*i/4+.45,foot[1]+d[1]*t+n[1]*q,.05,.9,.05,a)}const L=hypot(RUN,RISE);add('dark',s.u+n[0]*q,Y+RISE/2+.92,s.v+n[1]*q,.06,.06,L,a-PI/2,{tilt:atan2(RISE,RUN)})
   add('dark',s.u+n[0]*(q+e*.07),Y+RISE+.92,s.v+n[1]*(q+e*.07),RUN,.05,.05,a);for(let i=0;i<=5;i++)add('dark',foot[0]+d[0]*RUN*i/5+n[0]*(q+e*.07),Y+RISE+.46,foot[1]+d[1]*RUN*i/5+n[1]*(q+e*.07),.04,.92,.04,a)}
  if(F.finish>.5){const x=foot[0]-d[0]*.02,z=foot[1]-d[1]*.02;add('dark',x,Y+RISE+.92,z,.05,.05,WIDTH,a);for(const e of [-.25,.25])add('dark',x+n[0]*e*WIDTH,Y+RISE+.46,z+n[1]*e*WIDTH,.04,.92,.04,a)}}
 // ---- roofs: whatever has nothing above it
 if(F.roof>0)plan.levels.forEach((L,i)=>{const Y=i*RISE+TALL,Q=rects((u,v)=>covers(plan,i,u,v)&&!covers(plan,i+1,u,v),b),f=F.roof
  for(const r of Q){const u=r.u+r.w/2,v=r.v+r.d/2,done=n=>f>=n
   if(done(.3))add(F.plaster>.6?'plaster':'raw',u,Y+.05,v,r.w+.16,.1,r.d+.16,0,{color:F.plaster>.6?0xece8dd:undefined})
   if(i<top||plan.roof.kind==='flat'){if(done(.6)){add('flat',u,Y+.17,v,r.w+.5,.14,r.d+.5,0,{color:mixed(0xa8a59c,0x5f6457,age.roof*.5)});for(const [x,z,w,d] of [[u,r.v-.18,r.w+.5,.14],[u,r.v+r.d+.18,r.w+.5,.14],[r.u-.18,v,.14,r.d+.5],[r.u+r.w+.18,v,.14,r.d+.5]]){const X=x<r.u?r.u-.4:x>r.u+r.w?r.u+r.w+.4:x,Z=z<r.v?r.v-.4:z>r.v+r.d?r.v+r.d+.4:z;if(!covers(plan,i+1,X,Z)&&!covers(plan,i,X,Z))add(plastered?'plaster':'concrete',x,Y+.55,z,w,.72,d,0,{color:plastered?tint:undefined})}}continue}
   const along=min(r.w,r.d)<2.6?r.w>r.d?'u':'v':plan.roof.along,len=(along==='u'?r.w:r.d)+.9,half=(along==='u'?r.d:r.w)/2,a=along==='u'?0:PI/2,slope=.52,out=.5,run=half+out,L_=run/Math.cos(slope),ridge=Y+.16+half*tan(slope)
   for(let x=-len/2+.3;x<=len/2-.2;x+=.9)for(const e of [-1,1]){const o=e*run/2,[p,q]=along==='u'?[u+x,v+o]:[u-o,v+x];if(f>(x/len+.5)*.4)add('timber',p,ridge+.0-abs(o)*tan(slope)-.02,q,.09,.13,L_,a,{tilt:e*slope*(along==='u'?-1:-1)})}
   const kind=fin.roof==='slate'?'slate':fin.roof==='shingle'?'shingle':'tin',color=mixed(fin.roof==='sheet'?roofTint:SKIN[kind][3],fin.roof==='sheet'?0x8a5a3c:0x4f5244,age.roof*.45),rows=ceil(len/1.05);for(let x=0;x<rows;x++)if(f>.42+.5*x/rows)for(const e of [-1,1]){const o=e*run/2,m=-len/2+(x+.5)*len/rows,[p,q]=along==='u'?[u+m,v+o]:[u-o,v+m];add(kind,p,ridge+.085-abs(o)*tan(slope),q,len/rows+.02,.035,L_,a,{tilt:-e*slope,color})}
   if(done(.9)){const [w,d]=along==='u'?[len,.26]:[.26,len];add(kind,u,ridge+.1,v,w,.06,d,0,{color})}
   // the gables are closed with the stuff of the walls
   if(done(.55))for(const e of [-1,1]){const o=e*((along==='u'?r.w:r.d)/2+.03),[p,q]=along==='u'?[u+o,v]:[u,v+o],skin=F.plaster>.9,painted=F.finish>.9;add(plastered?skin?'plaster':'brick':fin.wall==='stone'?'stone':fin.wall==='timber'?'timber':fin.wall==='concrete'?'concrete':'brick',p,Y+.08+half*tan(slope)/2,q,half*2+.1,half*tan(slope),.14,a+PI/2,{g:'wedge',color:plastered&&skin?painted?tint:0xb8b2a4:undefined})}}})
 // ---- balconies and the veranda
 for(const q of plan.balconies){if((F['walls'+q.level]??0)<.6)continue;const w=W[q.level].filter(w=>w.out).sort((x,y)=>near(q,x)-near(q,y))[0];if(!w)continue;const n=outward(plan,q.level,w),a=atan2((w.b[1]-w.a[1])/w.len,(w.b[0]-w.a[0])/w.len),t=[Math.cos(a),Math.sin(a)],Y=q.level*RISE,at=(x,o)=>[q.u+t[0]*x+n[0]*o,q.v+t[1]*x+n[1]*o]
  let p=at(0,q.d/2+.1);add('raw',p[0],Y-.1,p[1],q.w,.16,q.d,a,{color:0xc9c4b7});for(const e of [-.4,0,.4]){p=at(e*q.w,.4);add('dark',p[0],Y-.32,p[1],.09,.3,.6,a)}
  if(F.finish>.3){p=at(0,q.d+.06);add('dark',p[0],Y+.98,p[1],q.w,.06,.07,a);add('dark',p[0],Y+.08,p[1],q.w,.05,.06,a);for(let x=-q.w/2;x<=q.w/2+.01;x+=q.w/round(q.w/.16)){p=at(x,q.d+.06);add('dark',p[0],Y+.5,p[1],.035,.92,.035,a)}for(const e of [-1,1]){p=at(e*(q.w/2-.03),q.d/2+.1);add('dark',p[0],Y+.98,p[1],.06,.06,q.d,a);for(let x=0;x<q.d;x+=.17){p=at(e*(q.w/2-.03),.14+x);add('dark',p[0],Y+.5,p[1],.035,.92,.035,a)}}}}
 if(plan.veranda&&F.roof>.5){const d=plan.veranda.d,w=b.u1-b.u0,u=(b.u0+b.u1)/2,v0=b.v0-d,low=max(deep(b.u0,v0),deep(b.u1,v0),0);add('stone',u,-(low+.35)/2-.02,v0+d/2,w+.1,low+.35,d,0);add('timber',u,-.009,v0+d/2,w,.022,d,0);const n=max(2,round(w/2)+1);for(let i=0;i<n;i++)add('dark',b.u0+.08+(w-.16)*i/(n-1),1.12,v0+.1,.11,2.24,.11);add('dark',u,2.27,v0+.1,w,.13,.12);add(fin.roof==='slate'?'slate':fin.roof==='shingle'?'shingle':'tin',u,2.5,v0+d/2-.12,w+.4,.04,d+.55,0,{tilt:.2,color:fin.roof==='sheet'?roofTint:undefined})}
 // ---- the way in
 const E=front(plan);if(E&&F.base>.9){const n=[-E.n[0],-E.n[1]].map(x=>-x),N=max(1,round(rise/.17)),a=atan2(n[1],n[0]),off=plan.veranda&&n[1]<0?plan.veranda.d:.1;for(let i=0;i<N;i++){const h=rise*(N-i)/(N+1);const o=off+(i+.5)*.3;add('concrete',E.o.u+n[0]*o,-rise+h/2-.15,E.o.v+n[1]*o,.31,h+.3,1.5,a)}}
 // ---- pipes and tank
 if(F.services>.5&&plan.levels.some(l=>l.rooms.some(r=>['bath','kitchen'].includes(r.use)))){const r=plan.levels[0].rooms.find(r=>['bath','kitchen'].includes(r.use));if(r)add('steel',b.u1+.17,(top+1)*RISE/2-.3,min(b.v1-.2,r.v+r.d/2),.09,(top+1)*RISE-.6,.09,0,{color:0xc9ccca})}
 return B
}
const near=(q,w)=>{const x=w.b[0]-w.a[0],y=w.b[1]-w.a[1],t=min(1,max(0,((q.u-w.a[0])*x+(q.v-w.a[1])*y)/(x*x+y*y||1)));return hypot(q.u-w.a[0]-x*t,q.v-w.a[1]-y*t)}
export const mixed=(a,b,k)=>{let c=0;for(const s of [16,8,0])c|=round((a>>s&255)*(1-k)+(b>>s&255)*k)<<s;return c}
// Where the front steps lie: from the door outwards.
export function steps(plan,rise){const E=front(plan);if(!E)return null;const n=E.n,N=max(1,round(rise/.17)),off=plan.veranda&&n[1]<0?plan.veranda.d:.1;return {u:E.o.u,v:E.o.v,n,off,len:off+N*.3,rise}}
// Panes of glass: middle, size and heading of each.
export const panes=plan=>plan.levels.flatMap((_,i)=>walls(plan,i).filter(w=>w.out).flatMap(w=>w.holes.filter(h=>h.kind==='window').map(h=>{const t=(h.t0+h.t1)/2,d=[(w.b[0]-w.a[0])/w.len,(w.b[1]-w.a[1])/w.len],n=outward(plan,i,w);return {level:i,u:w.a[0]+d[0]*t+n[0]*.05,v:w.a[1]+d[1]*t+n[1]*.05,y:i*RISE+(h.y0+h.y1)/2,w:h.t1-h.t0,h:h.y1-h.y0,a:atan2(d[1],d[0]),n}})))
// One lamp hangs in every room.
export const lampsOf=plan=>plan.levels.flatMap((l,i)=>l.rooms.map(r=>({level:i,u:r.u+r.w/2,v:r.v+r.d/2,y:i*RISE+TALL-.3,room:r.id,k:min(1.4,.5+r.w*r.d/22)})))
// ---- the light inside, worked out on a coarse grid: daylight through the windows and the lamps, each with one bounce.
// Six numbers for every point, one for each way a surface can face, in the order the shader reads: right, left, up, down, in, out.
export function light(plan,barrier){
 const b=bounds(plan),W=b.u1-b.u0,D=b.v1-b.v0,N=plan.levels.length,H=N*RISE,nx=max(3,min(12,ceil(W/1))),ny=3*N,nz=max(3,min(12,ceil(D/1))),n=nx*ny*nz,day=new Float32Array(n*6),lamp=new Float32Array(n*6),win=panes(plan),lamps=lampsOf(plan)
 const cross=(p,q,a,c)=>{const o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return o(p,q,a)*o(p,q,c)<0&&o(a,c,p)*o(a,c,q)<0},clear=(l,p,q)=>!barrier[l].some(s=>cross(p,q,s.a,s.b))
 const WAY=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],put=(A,i,d,r,E)=>{for(let f=0;f<6;f++){const c=(d[0]*WAY[f][0]+d[1]*WAY[f][1]+d[2]*WAY[f][2])/r;if(c>0)A[f*n+i]+=E*c}}
 for(let l=0;l<N;l++){const sum=new Map(),cells=[]
  for(let j=0;j<3;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){
   let u=b.u0+(i+.5)/nx*W,v=b.v0+(k+.5)/nz*D;const y=(l+(j+.5)/3)*RISE,c=i+nx*(l*3+j+ny*k),r=plan.levels[l].rooms.find(r=>u>=r.u&&u<=r.u+r.w&&v>=r.v&&v<=r.v+r.d);if(r){u=max(r.u+.3,min(r.u+r.w-.3,u));v=max(r.v+.3,min(r.v+r.d-.3,v))}
   for(const q of win){if(q.level!==l)continue;const p=[q.u-q.n[0]*.3,q.v-q.n[1]*.3],d=[p[0]-u,q.y+.15-y,p[1]-v],R=max(.5,hypot(...d));const face=(d[0]*q.n[0]+d[2]*q.n[1])/R;if(face<=.02||!clear(l,[u,v],p))continue;put(day,c,d,R,q.w*q.h*face/(PI*R*R+q.w*q.h))}
   for(const q of lamps){if(q.level!==l)continue;const d=[q.u-u,q.y-y,q.v-v],R=max(.7,hypot(...d));if(R>9||!clear(l,[u,v],[q.u,q.v]))continue;put(lamp,c,d,R,q.k/(R*R))}
   cells.push([c,r?.id]);let s=sum.get(r?.id);if(!s)sum.set(r?.id,s=[0,0,0]);for(let f=0;f<6;f++){s[0]+=day[f*n+c];s[1]+=lamp[f*n+c]}s[2]++}
  // What the walls throw back, and a little that finds its way through the doors.
  const all=[...sum.values()].reduce((a,s)=>[a[0]+s[0],a[1]+s[1],a[2]+s[2]],[0,0,0]);for(const [c,id] of cells){const s=sum.get(id);for(let f=0;f<6;f++){day[f*n+c]+=s[0]/s[2]*.32+all[0]/all[2]*.05+.004;lamp[f*n+c]+=s[1]/s[2]*.22+all[1]/all[2]*.03}}}
 return {n:[nx,ny,nz],day,lamp,H}
}
