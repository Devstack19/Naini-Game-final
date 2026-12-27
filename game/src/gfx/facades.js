// Modelled joinery on the town's houses and the things that stand along its streets. The far view of a house is
// its shaded wall alone. Nearer by, the windows get simple frames, sills and hoods, and right beside the player the
// full models from blender/props-town.blend. Everything is instanced: one draw call for each kind of piece.
import * as T from 'three'
import {SMALL,SKYLESS} from './views.js'
import {propMaterial,hasProp} from './props.js'
const f=Math.fround,fract=x=>f(x-Math.floor(x)),floor=Math.floor
// The same number the shader draws, so that frames are hung only where the wall shows a window.
export function hash12(x,y){let a=fract(f(f(x)*f(.1031))),b=fract(f(f(y)*f(.1031))),c=a;const k=f(33.33),d=f(f(f(a*f(b+k))+f(b*f(c+k)))+f(c*f(a+k)));a=f(a+d);b=f(b+d);c=f(c+d);return fract(f(f(a+b)*c))}
export const rough=s=>f(floor(s*4096+.5)/4096)
const FRAME=[0xcfccc2,0x74512f,0x3f6a55,0x446684],CELL=32
// Every window of a wall: where it is, and whether the wall is blank there. `w` is a wall noted by architecture().
export function windows(w,out){
 const s=rough(w.seed),h1=fract(f(s*f(7.13))),h2=fract(f(s*f(31.7))),h3=fract(f(s*f(113.9))),bay=w.len/w.n,tall=h3<.35,y0=tall?.10:.31,y1=tall?.80:.79,hw=(.24+.12*h2)*Math.min(1,2.7/bay),stone=h1>=.97,n=floor(w.o),m=Math.ceil(w.o+(w.top-w.bottom)/3.14)
 for(let j=n;j<m;j++)for(let i=0;i<w.n;i++){
  const y=w.bottom+(j+y0-w.o)*3.14,base=y-(w.ga+w.gk*(i+.5)),r=hash12(f(i+f(s*97)),f(j+f(s*97)));if(base<-1.8||y+(y1-y0)*3.14>w.top+.02)continue
  const door=i===w.door&&base<2.6
  out(i,j,(i+.5)/w.n*w.len,y,hw*2*bay,(y1-y0)*3.14,r>.9||base<(stone?.5:.35)||bay<1.7||door,r,tall,h1,base)
 }
}
export function createFacades({scene,props,q,walls,shops}){
 const NEAR={low:14,medium:20,high:28,ultra:38,cinematic:46}[q.name]||20,FAR={low:46,medium:66,high:95,ultra:130,cinematic:150}[q.name]||66
 const stuff=propMaterial(true),kinds=new Map(),cells=new Map(),things=[],rocking=[],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),P=new T.Vector3(),Z=new T.Vector3(),C=new T.Color()
 let x0=1e9,z0=1e9,late=null,awake=false,total=0
 const key=(x,z)=>floor(x/CELL)+':'+floor(z/CELL),file=(x,z,o)=>{const k=key(x,z);(cells.get(k)||cells.set(k,{x:(floor(x/CELL)+.5)*CELL,z:(floor(z/CELL)+.5)*CELL,walls:[],shops:[]}).get(k))[o.kind?'shops':'walls'].push(o)}
 for(const w of walls)file((w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2,w)
 for(const w of shops)file(w.x,w.z,Object.assign(w,{kind:1}))
 function kind(name,layer,shadow){let k=kinds.get(name);if(!k)kinds.set(name,k={name,layer,shadow,n:0,cap:0,mesh:null,geo:null});return k}
 function grow(k){
  k.geo||=props.shape(k.name);const cap=Math.max(24,k.cap*2),m=new T.InstancedMesh(k.geo,stuff,cap);m.setColorAt(0,C.set(0xffffff));if(k.mesh){m.instanceMatrix.array.set(k.mesh.instanceMatrix.array);m.instanceColor.array.set(k.mesh.instanceColor.array);scene.remove(k.mesh);k.mesh.dispose()}
  m.frustumCulled=false;m.castShadow=k.shadow;m.receiveShadow=true;m.layers.set(k.layer);m.name='town '+k.name;k.mesh=m;k.cap=cap;scene.add(m)
 }
 function put(name,x,y,z,a,sx,sy,sz,color,layer=SMALL,shadow=true,roll=0,pitch=0){
  const k=kind(name,layer,shadow&&q.cascades>1&&!/_far$/.test(name));if(k.n===k.cap)grow(k);M.compose(P.set(x,y,z),Q.setFromEuler(E.set(pitch,a,roll)),Z.set(sx,sy,sz));k.mesh.setMatrixAt(k.n,M);k.mesh.setColorAt(k.n,C.set(color??0xffffff));return k.n++
 }
 function wall(w,ax,az){
  const u=[(w.b[0]-w.a[0])/w.len,(w.b[1]-w.a[1])/w.len],ang=Math.atan2(w.a[1]-w.b[1],w.b[0]-w.a[0]),nx=Math.sin(ang),nz=Math.cos(ang),s=rough(w.seed),h1=fract(f(s*f(7.13))),h4=fract(s*57.3),h5=fract(s*271.1),paint=FRAME[h1<.35?0:h1<.62?1:h1<.8?2:3],front=(ax-w.a[0])*nx+(az-w.a[1])*nz
  if(front<-1)return // seen from behind
  const at=(t,d,run)=>{const x=w.a[0]+u[0]*t+nx*d,z=w.a[1]+u[1]*t+nz*d,D=Math.hypot(x-ax,z-az);if(D<FAR)run(x,z,D<NEAR,D)}
  windows(w,(i,j,t,y,W,H,blank,r,tall,h1,base)=>{
   if(w.shut&&base<3.0||w.holes?.some(q=>t+W/2>q[0]-.1&&t-W/2<q[1]+.1&&y<q[2]))return
   at(t,0,(x,z,near)=>{
    const far=near?'':'_far'
    if(blank){if(!near||base<2.2||w.gallery)return;if(r>.965)put('ac_unit',x,y+.2,z,ang,1,1,1);else if(r>.95)put('dish_tv',x,y+1.2,z,ang,1,1,1);return}
    let st=h4<.42?'a':h4<.72?'b':'c';const balcony=tall&&!w.gallery&&base>2.4&&h5<.62&&(r*8.3%1)<.55&&w.free&&w.n>1
    if(st==='c'&&(w.gallery||balcony||base<1.2))st='a'
    const wide=W>1.48,name='win_'+st+(wide?'w':'n')+(tall?'t':'s')+far;put(name,x,y,z,ang,W/(wide?1.68:1.28),H/(tall?2.2:1.5),1,st==='b'?paint:st==='c'?0x8f979b:0x2a3034)
    if(balcony){const k=Math.min(1,w.len/w.n/2.8),wood=st==='b';put((wood?'balcony_wood':'balcony_iron')+far,x,y-.06,z,ang,k,1,1,wood?paint:0x2a3034);if(near&&r*31%1<.35)put('pots_row',x+nx*.80,y-.05,z+nz*.80,ang,k,1,1);else if(near&&r*31%1<.6)put('laundry',x+nx*.92,y+1.62,z+nz*.92,ang,.95*k,1,1)}
   })
  })
  if(w.door>=0){const t=(w.door+.5)/w.n*w.len;at(t,.03,(x,z,near)=>{if(near)put(h4<.6?'door_wood':'door_steel',x,w.sill,z,ang,1,1,1,h4<.6?paint:0x3a4a52)})}
  if(w.pipe)at(.16,.02,(x,z,near)=>{if(near)for(let y=w.top-3.14;y>w.ga-3.1;y-=3.14)put('pipe_rain',x,y,z,ang,1,1,1,h4<.5?0x8a8f86:0x7a4a38)})
 }
 function shop(s,ax,az){
  const n=Math.max(1,Math.round(s.len/2.6)),k=s.len/n/2.6,cx=Math.cos(s.ang),cz=-Math.sin(s.ang),nx=Math.sin(s.ang),nz=Math.cos(s.ang)
  for(let i=0;i<n;i++){const t=(i+.5-n/2)*s.len/n,x=s.x+cx*t,z=s.z+cz*t,D=Math.hypot(x-ax,z-az);if(D>FAR||(ax-x)*nx+(az-z)*nz<-1)continue
   const h=fract(Math.sin(x*12.9+z*78.2)*4375.5+1e4),what=!awake||h<.2?'front_shut':h<.42?'front_kirana':h<.60?'front_fruit':h<.82?'front_cloth':'front_sweet'
   if(s.shut)put(D<NEAR*1.6||what==='front_shut'?what:'front_shut',x+nx*.11,s.base,z+nz*.11,s.ang,k,1,1,h*5%1<.5?0x8f979b:0x5f7a86)
   if(s.awning)put('awning',x+nx*.02,s.base+2.62,z+nz*.02,s.ang,k,1,1,s.color)}
 }
 return {
  front(o){file(o.x,o.z,Object.assign(o,{kind:1}))}, // a closed or open shop front beside a room of its own
  // Something that stands in the open: a full model near by and a light one beyond, out to `reach`.
  add(name,x,y,z,a,o={}){things.push({far:hasProp(name+'_far'),name,x,y,z,a,k:o.k||1,sx:o.sx||1,color:o.color,near:o.near||NEAR*1.6,reach:o.reach||260,shadow:o.shadow!==false,bob:o.bob})},
  things,kinds,stats:()=>({pieces:total,kinds:[...kinds.values()].filter(k=>k.n).length,tris:[...kinds.values()].reduce((n,k)=>n+(k.n&&k.geo.index.count/3*k.n),0)}),
  update(a,hour,t){
   if(!props.ready)return;const open=hour>=8&&hour<21.5
   if(Math.hypot(a.x-x0,a.z-z0)>5||open!==awake){
    x0=a.x;z0=a.z;awake=open;rocking.length=0;for(const k of kinds.values())k.n=0
    for(const c of cells.values())if(Math.hypot(c.x-x0,c.z-z0)<FAR+CELL){for(const w of c.walls)wall(w,x0,z0);for(const s of c.shops)shop(s,x0,z0)}
    for(const o of things){const D=Math.hypot(o.x-x0,o.z-z0);if(D>o.reach)continue;const near=D<o.near;if(!near&&!o.far)continue;const i=put(near?o.name:o.name+'_far',o.x,o.y,o.z,o.a,o.sx*o.k,o.k,o.k,o.color,SKYLESS,o.shadow);if(near&&o.bob)rocking.push([o,i])}
    total=0;for(const k of kinds.values()){total+=k.n;if(k.mesh){k.mesh.count=k.n;k.mesh.visible=k.n>0;k.mesh.instanceMatrix.needsUpdate=k.mesh.instanceColor.needsUpdate=true}}
   }
   // Moored boats ride the ripples.
   for(const [o,i] of rocking){const k=kinds.get(o.name),p=o.x*.7+o.z*.3;M.compose(P.set(o.x,o.y+Math.sin(t*1.2+p)*.014,o.z),Q.setFromEuler(E.set(Math.sin(t*.9+p*2)*.012,o.a+Math.sin(t*.23+p)*.03,Math.sin(t*.8+p)*.022)),Z.setScalar(o.k));k.mesh.setMatrixAt(i,M);k.mesh.instanceMatrix.needsUpdate=true}
  }
 }
}
