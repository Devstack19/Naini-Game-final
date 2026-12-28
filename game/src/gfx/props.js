// Modelled furniture, goods and fittings. The models come from blender/props-*.blend, packed by tools/pack.mjs.
// Rooms only note what stands where. When somebody comes near, everything in the room is joined into one mesh
// (and one for glass), so a furnished room costs two draw calls, and it is let go again once they have left.
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import index from '../kit.json'
import names from '../props.json'
import {U,recipe} from './core.js'
import {MIRROR,REFLECT} from './skins.js'
import {SMALL} from './views.js'
import baked from '../lights.json'
const KNOWN=new Set(Object.values(names).flat()),count=index.layers.length
async function loadSurfaces(renderer,want){
 const size=Math.min(want,index.cell),read=async name=>{const image=await createImageBitmap(await (await fetch(name)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high'
  const out=new Uint8Array(size*size*4*count);for(let i=0;i<count;i++){g.drawImage(image,i%index.cols*index.cell,Math.floor(i/index.cols)*index.cell,index.cell,index.cell,0,0,size,size);out.set(g.getImageData(0,0,size,size).data,i*size*size*4);if(i%6===5)await new Promise(r=>setTimeout(r))}return out}
 // Rows are turned over so that v runs upwards, as it does in the models.
 const flip=d=>{const row=size*4,t=new Uint8Array(row);for(let l=0;l<count;l++)for(let y=0;y<size/2;y++){const a=(l*size+y)*row,b=(l*size+size-1-y)*row;t.set(d.subarray(a,a+row));d.copyWithin(a,b,b+row);d.set(t,b)}return d}
 const make=(d,srgb)=>{const t=new T.DataArrayTexture(flip(d),size,size,count);t.format=T.RGBAFormat;if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
 const [c,n]=await Promise.all(['kit-color.jpg','kit-normal.jpg'].map(read));U.gKitColor={value:make(c,true)};U.gKitNormal={value:make(n,false)}
}
// `many`: for instanced pieces, where the colour of each goes only to the parts meant to be painted.
export function propMaterial(many,cloth){
 return recipe(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0}),many?'prop-many':cloth?'prop-cloth':'prop',s=>{
  // Curtains hang from their rod and stir in the draught: the lower, the more.
  const stir=cloth?'\nif(skin.z>.0&&skin.z<.12){float h=skin.z*8.5;transformed+=normal*(sin(gTime*.9+position.x*2.3+position.z*1.9)+.5*sin(gTime*2.1+position.x*4.1-position.z*3.3))*.016*h*h*(1.+length(gWind)*.35);}':''
  if(many)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=skin.z>.39?instanceColor.rgb:color.rgb;\n#endif');
  s.vertexShader=(cloth?'uniform float gTime;uniform vec3 gWind;\n':'')+'attribute vec4 skin;attribute vec2 kit,lm;varying vec4 vSkin;varying vec2 vKit,vLm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSkin=skin;vKit=kit;vLm=lm;'+stir)
  s.fragmentShader=`varying vec4 vSkin;varying vec2 vKit,vLm;uniform sampler2D gRoomDay_,gRoomLamp_;uniform vec3 gRoomDay,gRoomLamp;uniform vec4 gFeet[6];uniform highp sampler2DArray gKitColor,gKitNormal;const float KIT_METAL[${count}]=float[${count}](${index.layers.map(l=>l.metal.toFixed(1)).join()});
vec3 bendKit(vec3 nrm,vec3 pos,vec2 uv,vec2 d){vec3 q0=dFdx(pos),q1=dFdy(pos);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 p1=cross(q1,nrm),p0=cross(nrm,q0),t=p1*s0.x+p0*s1.x,b=p1*s0.y+p0*s1.y;float m=max(dot(t,t),dot(b,b)),k=m==0.?0.:inversesqrt(m);return normalize(nrm*sqrt(max(.05,1.-dot(d,d)))+(t*d.x+b*d.y)*k);}
`+s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+MIRROR+REFLECT).replace('#include <color_fragment>',`#include <color_fragment>
 float kitLayer=floor(vSkin.x*31.875);vec4 kitN=texture(gKitNormal,vec3(vKit,kitLayer));diffuseColor.rgb*=texture(gKitColor,vec3(vKit,kitLayer)).rgb*2.;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(kitN.z*vSkin.y*2.,.045,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=KIT_METAL[int(kitLayer)];')
   .replace('#include <normal_fragment_maps>','normal=bendKit(normal,-vViewPosition,vKit,kitN.xy*2.-1.);\n#include <normal_fragment_maps>')
   .replace('#include <emissivemap_fragment>','if(vSkin.z>.12&&vSkin.z<.4)totalEmissiveRadiance+=vColor.rgb*GLOW;')
   .replace('#include <aomap_fragment>',`{float o=roomK>0.&&vLm.x>0.?1.:vSkin.w; // a picture of light already has the shade of corners in it
 reflectedLight.indirectDiffuse*=o*o;reflectedLight.indirectSpecular*=o*o;reflectedLight.directDiffuse*=.55+.45*o;
 // Whoever stands on the floor darkens it where they touch it.
 if(roomK>0.&&roomW.y>.7){float d=1.;for(int i=0;i<6;i++){vec3 f=vAir-gFeet[i].xyz;f.y*=2.;d*=1.-gFeet[i].w*.62*exp(-dot(f,f)*7.);}reflectedLight.indirectDiffuse*=d;}
 // A polished floor shows the room upside down, sharper where it is smoother.
 if(roomK>0.&&roomW.y>.97&&gMirrorOn>.5){vec2 tilt=(kitN.xy*2.-1.)*.012;vec4 m=mirrorAt(vAir,tilt,roughnessFactor*.62);float F=.045+.955*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,m.rgb*F*(1.-smoothstep(.35,.85,roughnessFactor)),m.a*step(vSkin.w,1.1));}
 }`)
 },{GLOW:'mix(.35+1.5*gNight,3.2*gRoomGlow,gRoomOn)',
  ROOMMAP:'if(vLm.x>0.){vec3 a=texture2D(gRoomDay_,vLm).rgb,b=texture2D(gRoomLamp_,vLm).rgb;e=(a*a*gRoomDay+b*b*gRoomLamp)*3.14159;}',
  ROOMSHINE:'if(gProbeOn>.5){vec3 q=probeAt(r,material.roughness);e=mix(q,e,smoothstep(.25,.8,material.roughness));}'})
}
export const hasProp=n=>KNOWN.has(n)
export function createProps({renderer,scene,q}){
 const models={},rooms=[],wait=[];let ready=false,open=null
 const solid=propMaterial(false,true),clear=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:1,roughness:.05,metalness:0,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.4})
 const load=async()=>{
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),v=new T.Vector3(),nm=new T.Matrix3()
  const files=Promise.all(Object.keys(names).map(async set=>{const g=(await loader.loadAsync(`props-${set}.glb`)).scene;g.updateMatrixWorld(true);g.traverse(o=>{
   if(!o.isMesh)return;const name=KNOWN.has(o.name.replace('-glass',''))?o.name:o.parent.name,glass=/-glass$/.test(name),key=glass?name.slice(0,-6):name,a=o.geometry.attributes,n=a.position.count,m={n,pos:new Float32Array(n*3),nor:new Float32Array(n*3),uv:new Float32Array(n*2),col:new Float32Array(n*3),skin:new Uint8Array(n*4),index:Uint32Array.from(o.geometry.index.array)};nm.getNormalMatrix(o.matrixWorld)
   for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld).toArray(m.pos,i*3);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize().toArray(m.nor,i*3);if(a.uv1){(m.uv1||=new Float32Array(n*2))[i*2]=a.uv1.getX(i);m.uv1[i*2+1]=1-a.uv1.getY(i)}if(a.uv){m.uv[i*2]=a.uv.getX(i);m.uv[i*2+1]=1-a.uv.getY(i)}const c=a.color,s=a._skin
    m.col.set([c.getX(i),c.getY(i),c.getZ(i)],i*3);m.skin.set([s.getX(i),s.getY(i),s.getZ(i),s.getW(i)].map(v=>Math.round(v*255)),i*4)}
   // How many metres the whole of its light patch spans.
   if(m.uv1){let A=0,B=0;const P=m.pos,Q=m.uv1,I=m.index;for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]];if(Q[a*2]+Q[a*2+1]+Q[b*2]+Q[b*2+1]<4e-4)continue;const e=[0,1,2].map(k=>P[b*3+k]-P[a*3+k]),f=[0,1,2].map(k=>P[c*3+k]-P[a*3+k]);A+=Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]);B+=Math.abs((Q[b*2]-Q[a*2])*(Q[c*2+1]-Q[a*2+1])-(Q[c*2]-Q[a*2])*(Q[b*2+1]-Q[a*2+1]))}m.span=Math.sqrt(A/Math.max(B,1e-6));let c=7;for(let i=0;i<Q.length;i+=2)c=(c*31+Math.round(Q[i]*400)*(1+Math.round(P[i/2*3+1]*50))+Math.round(Q[i+1]*400)*7)>>>0;m.laid=c}
   (models[key]||=[null,null])[glass?1:0]=m;o.geometry.dispose()})}))
  await Promise.all([files,loadSurfaces(renderer,q.cell>=1024?512:256)]);ready=true;for(const f of wait.splice(0))f()
 }
 const M=new T.Matrix4(),NM=new T.Matrix3(),p=new T.Vector3(),paint=new T.Color()
 // Every visible face of every slab gets its own patch in the room's light picture, packed in rows, tallest first.
 // The packing depends only on the slabs, so Blender and the game agree on it; `hash` tells when they no longer do.
 // A model with patches of its own adds how they are laid out: Blender may lay them another way each time it builds the model.
 let SIZE=1024 // big rooms get a picture of 2048
 function pack(r){
  const b=r.box,faces=[],boards=[];let hash=7,top=0;for(const it of r.items)if(it.slab)top=Math.max(top,it.m.elements[13]-b.y);for(const it of r.items)it.over=it.slab&&it.m.elements[13]-b.y>top-.05
  for(const it of r.items){const e=it.m.elements;if(!it.slab){const m=models[it.name]?.[0];if(m?.uv1){const k=Math.cbrt(Math.abs(it.m.determinant())),w=m.span*k;faces.push({it,uv:m.uv1,w,h:w});hash=(hash*31+Math.round(w*200)+Math.round((e[13]-b.y)*100)+m.laid)>>>0}continue}const m=it.slab;m.lm=new Float32Array(48)
   for(let f=0;f<6;f++){const o=f*4,c=[0,1,2].map(k=>(m.pos[o*3+k]+m.pos[o*3+6+k])/2),n=[0,1,2].map(k=>m.nor[o*3+k]),W=a=>[e[0]*a[0]+e[4]*a[1]+e[8]*a[2],e[1]*a[0]+e[5]*a[1]+e[9]*a[2],e[2]*a[0]+e[6]*a[1]+e[10]*a[2]],p=W(c),d=W(n),[u,v]=b.f.in(p[0]+e[12],p[2]+e[14]),[u1,v1]=b.f.in(p[0]+e[12]+d[0]*.1,p[2]+e[14]+d[2]*.1),y=p[1]+e[13]-b.y,x=u-b.u
    top=Math.max(top,y);const du=u1-u,dv=v1-v;if(d[1]>.5&&y>2.5&&it.over||du*Math.sign(x)>.05&&Math.abs(x)>b.W/2-.12||dv>.05&&v>b.D-.12||dv<-.05&&v<.1||d[1]<-.5&&y<.03)continue
    const L=(i,j)=>Math.hypot(...[0,1,2].map(k=>m.pos[(o+i)*3+k]-m.pos[(o+j)*3+k])),w=L(0,1),h=L(1,2);if(w*h<.006||Math.min(w,h)<.012)continue
    if(d[1]>.5&&Math.min(w,h)<.3&&Math.max(w,h)>.6){boards.push({m,o,y,at:[0,1,2,3].map(i=>{const q=W([0,1,2].map(k=>m.pos[(o+i)*3+k]));return b.f.in(q[0]+e[12],q[2]+e[14])})});continue}
    if(Math.min(w,h)<.16)continue // too narrow for a patch: lit from the grid
    faces.push({m,o,w,h});hash=(hash*31+Math.round(w*200)*7+Math.round(h*200)*13+Math.round(y*100)+Math.round(v*100)*3)>>>0}}
  // Floorboards that lie side by side share one patch.
  {const R=v=>Math.round(v*50),rows=new Map();for(const q of boards){const U=q.at.map(a=>a[0]),V=q.at.map(a=>a[1]);q.u=[Math.min(...U),Math.max(...U)];q.v=[Math.min(...V),Math.max(...V)];q.along=q.u[1]-q.u[0]>q.v[1]-q.v[0];const L=q.along?q.u:q.v,k=[q.along,R(q.y),R(L[0]),R(L[1])].join();rows.has(k)?rows.get(k).push(q):rows.set(k,[q])}
   for(const row of rows.values()){const cross=q=>q.along?q.v:q.u;row.sort((a,b)=>cross(a)[0]-cross(b)[0]);let run=[]
    const end=()=>{if(!run.length)return;const u0=Math.min(...run.map(q=>q.u[0])),u1=Math.max(...run.map(q=>q.u[1])),v0=Math.min(...run.map(q=>q.v[0])),v1=Math.max(...run.map(q=>q.v[1])),w=u1-u0,h=v1-v0;if(Math.min(w,h)>=.16){faces.push({run:run.map(q=>({...q,st:q.at.map(a=>[(a[0]-u0)/w,(a[1]-v0)/h])})),w,h});hash=(hash*31+Math.round(w*200)*7+Math.round(h*200)*13+R(run[0].y))>>>0}run=[]}
    for(const q of row){if(run.length&&cross(q)[0]-cross(run[run.length-1])[1]>.03)end();run.push(q)}end()}}
  b.H=top+.02;if(!faces.length)return hash
  // Tall patches are laid on their side.
  for(const f of faces){f.turn=f.h>f.w;if(f.turn)[f.w,f.h]=[f.h,f.w]}
  const order=faces.map((f,i)=>i).sort((a,b)=>faces[b].h-faces[a].h||a-b)
  const fits=k=>{let x=2,y=2,row=0,ok=true;for(const i of order){const f=faces[i];f.W=Math.max(2,Math.ceil(f.w*k));f.H=Math.max(2,Math.ceil(f.h*k));if(f.W+4>SIZE){ok=false;break}if(x+f.W+2>SIZE){x=2;y+=row+3;row=0}f.x=x;f.y=y;x+=f.W+3;row=Math.max(row,f.H);if(y+row+2>SIZE){ok=false;break}}return ok}
  search:for(SIZE of [1024,2048])for(let k=150;k>(SIZE<2048?40:4);k*=.95)if(fits(k))break search
  r.size=SIZE;r.rects=faces.map(f=>[f.x,f.y,f.W,f.H])
  for(const f of faces)if(f.run)for(const q of f.run)for(let i=0;i<4;i++){let [a,c]=q.st[i];if(f.turn)[a,c]=[c,a];q.m.lm[(q.o+i)*2]=(f.x+.5+a*(f.W-1))/SIZE;q.m.lm[(q.o+i)*2+1]=(f.y+.5+c*(f.H-1))/SIZE}
  for(const f of faces)if(f.run)continue;else if(f.it){const n=f.uv.length/2,o=f.it.lm=new Float32Array(n*2);for(let i=0;i<n;i++){if(f.uv[i*2]+f.uv[i*2+1]<2e-4)continue;o[i*2]=(f.x+.5+Math.min(1,Math.max(0,f.uv[i*2]))*(f.W-1))/SIZE;o[i*2+1]=(f.y+.5+Math.min(1,Math.max(0,f.uv[i*2+1]))*(f.H-1))/SIZE}}else for(let i=0;i<4;i++){let a=i===1||i===2?1:0,c=i>1?1:0;if(f.turn)[a,c]=[c,a];f.m.lm[(f.o+i)*2]=(f.x+.5+a*(f.W-1))/SIZE;f.m.lm[(f.o+i)*2+1]=(f.y+.5+c*(f.H-1))/SIZE}
  return hash
 }
 // Boards and walls first, then big things, middling ones and small goods, so that a pass can stop where it has seen enough.
 const extent=m=>m.size??=(()=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<m.pos.length;i++){const k=i%3,v=m.pos[i];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}return Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])})()
 const tier=(it,m)=>{if(it.slab)return 0;const k=extent(m)*Math.cbrt(Math.abs(it.m.determinant()));return k>1.5?1:k>.45?2:3}
 let lavish=false // draws everything in every pass, to measure what leaving things out saves
 // The sun's wide shadows, reflections and distant views do without the small goods; close to, everything is drawn.
 function thrift(mesh,ends,r){
  const all=ends[3],to=k=>{mesh.geometry.drawRange.count=lavish?all:ends[k]},whole=()=>{mesh.geometry.drawRange.count=all},away=cam=>{const e=cam.matrixWorld.elements;return Math.hypot(e[12]-r.x,e[14]-r.z)-(r.box?0:34)}
  mesh.onBeforeShadow=(_,o,cam,sun)=>{const span=sun.right*2;to(r.box?span<30&&away(cam)<16?2:0:span<100?2:1)};mesh.onAfterShadow=whole
  mesh.onBeforeRender=(_,scene,cam)=>{const d=away(cam);to(cam.layers.mask&1<<SMALL?d<(r.box?32:60)?3:d<110?2:1:r.box?d<16?2:0:1)};mesh.onAfterRender=whole
 }
 const ONE=[1,1,1]
 // Join a list of placed models into meshes around (x,y,z).
 function join(items,x,y,z,lit,r){
  const out=[]
  for(const g of [0,1]){
   let n=0,t=0;const list=[];for(const it of items){const m=it.slab?g?null:it.slab:models[it.name]?.[g];if(m){list.push([it,m]);n+=m.n;t+=m.index.length}}if(!n)continue
   const ends=[0,0,0,0];if(r&&!g){const T_=new Map(list.map(q=>[q,tier(...q)]));list.sort((a,b)=>T_.get(a)-T_.get(b));for(const q of list)for(let k=T_.get(q);k<4;k++)ends[k]+=q[1].index.length}
   const pos=new Float32Array(n*3),nor=new Int8Array(n*4),uv=new Float32Array(n*2),col=new Uint16Array(n*4),skin=new Uint8Array(n*4),lm=g?null:new Uint16Array(n*2),idx=n>65535?new Uint32Array(t):new Uint16Array(t);let a=0,b=0
   for(const [it,m] of list){
    M.copy(it.m);M.elements[12]-=x;M.elements[13]-=y;M.elements[14]-=z;NM.getNormalMatrix(M);if(it.color!=null)paint.set(it.color)
    const e=M.elements,f=NM.elements,P=m.pos,N=m.nor
    for(let i=0;i<m.n;i++){const j=i*3,o=(a+i)*3,w=(a+i)*4,X=P[j],Y=P[j+1],Z=P[j+2];pos[o]=e[0]*X+e[4]*Y+e[8]*Z+e[12];pos[o+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];pos[o+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14]
     p.set(f[0]*N[j]+f[3]*N[j+1]+f[6]*N[j+2],f[1]*N[j]+f[4]*N[j+1]+f[7]*N[j+2],f[2]*N[j]+f[5]*N[j+1]+f[8]*N[j+2]).normalize();nor[w]=p.x*127;nor[w+1]=p.y*127;nor[w+2]=p.z*127
     // Clear glass shows what is behind it: next to no colour of its own, only a sheen. Goods under a strip lamp take its warmth.
     const own=it.color!=null&&m.skin[i*4+2]>100,k=g&&m.skin[i*4+1]<130?[.22,.22,.22]:it.warm||ONE;col[w]=Math.min(1,(own?paint.r:m.col[j])*k[0])*65535;col[w+1]=Math.min(1,(own?paint.g:m.col[j+1])*k[1])*65535;col[w+2]=Math.min(1,(own?paint.b:m.col[j+2])*k[2])*65535;col[w+3]=g?65535*(m.skin[i*4+1]<130?m.skin[i*4+1]/255*.32:.16+(m.skin[i*4+1]/255-.5)*1.5):65535}
    uv.set(m.uv,a*2);skin.set(m.skin,a*4);if(/^curtain_/.test(it.name)&&!g){let lo=1e9,hi=-1e9;for(let i=0;i<m.n;i++){const Y=m.pos[i*3+1];if(Y<lo)lo=Y;if(Y>hi)hi=Y}for(let i=0;i<m.n;i++)skin[(a+i)*4+2]=Math.round((hi-m.pos[i*3+1])/(hi-lo||1)*30)}{const L=it.lm||m.lm;if(lit&&L&&lm)for(let i=0;i<m.n*2;i++)lm[a*2+i]=L[i]*65535}{const back=M.determinant()<0;for(let i=0;i<m.index.length;i+=3){idx[b+i]=m.index[i]+a;idx[b+i+1]=m.index[i+(back?2:1)]+a;idx[b+i+2]=m.index[i+(back?1:2)]+a}}a+=m.n;b+=m.index.length
   }
   const G=new T.BufferGeometry(),set=(k,d,s,norm)=>G.setAttribute(k,new T.BufferAttribute(d,s,norm));set('position',pos,3);set('normal',nor,4,true);set('color',col,4,true);if(!g){set('kit',uv,2);set('skin',skin,4,true);set('lm',lm,2,true)}G.setIndex(new T.BufferAttribute(idx,1));G.computeBoundingSphere()
   const mesh=new T.Mesh(G,g?clear:solid);mesh.position.set(x,y,z);mesh.castShadow=!g&&q.cascades>1;mesh.receiveShadow=!g;mesh.renderOrder=g?4:0;mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.name=g?'props glass':'props';if(r&&!g)thrift(mesh,ends,r);out.push(mesh)
  }
  return out
 }
 const E=new T.Euler(0,0,0,'YXZ'),Q=new T.Quaternion(),S=new T.Vector3(),matrix=(x,y,z,a,o)=>new T.Matrix4().compose(p.set(x,y,z),Q.setFromEuler(E.set(o?.rx||0,a,o?.rz||0,'YXZ')),Array.isArray(o?.k)?S.set(...o.k):S.setScalar(o?.k||1))
 const cells=new Map(),cell=(x,z)=>{const k=Math.floor(x/48)+':'+Math.floor(z/48);if(!cells.has(k)){const r={x:(Math.floor(x/48)+.5)*48,z:(Math.floor(z/48)+.5)*48,reach:q.cascades>1?170:110,items:[]};cells.set(k,r);rooms.push(r)}return cells.get(k)}
 function place(name,x,y,z,a=0,o){if(!KNOWN.has(name))throw Error('no such prop: '+name);(open||cell(x,z)).items.push({name,m:matrix(x,y,z,a,o),color:o?.color,warm:o?.warm})}
 // A plain board, wall or slab, cut to size and covered with one of the surfaces: 'teak:7a5236/1.2' is layer, colour, roughness.
 const LAYER=Object.fromEntries(index.layers.map((l,i)=>[l.name,i])),ink=new T.Color()
 function slab(x,y,z,W,H,D,a,mat){
  const [,l,c,k]=/^(\w+):(\w+)(?:\/([\d.]+))?$/.exec(mat),glow=l==='glow',n=glow?0:LAYER[l],size=index.layers[n].size,long=l==='teak'||l==='pine'||l==='walnut',S=[W,H,D],m={n:24,pos:new Float32Array(72),nor:new Float32Array(72),uv:new Float32Array(48),col:new Float32Array(72),skin:new Uint8Array(96),index:new Uint32Array(36)},off=long?[Math.abs(x*7.3+z*3.1)%1,Math.abs(z*5.7+y*2.3)%1]:[0,0];ink.set('#'+c);let i=0
  for(let f=0;f<6;f++){const ax=f>>1,q=f&1?-1:1,b=(ax+1)%3,d=(ax+2)%3;let [u,v]=ax===1?[2,0]:ax===0?[2,1]:[0,1];if(long&&S[u]>S[v])[u,v]=[v,u]
   for(const [e,g] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const P=[0,0,0];P[ax]=q*S[ax]/2;P[b]=e*S[b]/2;P[d]=g*S[d]/2;m.pos.set(P,i*3);m.nor[i*3+ax]=q;m.uv[i*2]=(P[u]+S[u]/2)/size+off[0];m.uv[i*2+1]=(P[v]+S[v]/2)/size+off[1];m.col.set([ink.r,ink.g,ink.b],i*3);m.skin.set([Math.round((n+.5)*8),Math.min(255,(+k||1)*127.5),glow?77:0,255],i*4);i++}
   const o=f*4;m.index.set(q>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2],f*6)}
  (open||cell(x,z)).items.push({slab:m,m:matrix(x,y,z,a)})
 }
 const shared=new Map(),drop=r=>{for(const m of r.built){scene.remove(m);m.geometry.dispose()}r.built=null}
 // One piece by itself, to be held, worn, turned about or bitten into. `own` gives it a body of its own that may be changed.
 const kept=new Map();function make(name,{color=null,own=false}={}){if(!models[name])return null;const key=name+'|'+color,G=new T.Group();let L=own?null:kept.get(key);if(!L){L=join([{name,m:new T.Matrix4(),color}],0,0,0,false,null);if(!own)kept.set(key,L)}for(const m of L){const o=own?m:m.clone();o.frustumCulled=false;o.castShadow=m.castShadow;G.add(o)}G.name=name;return G}
 return {load,place,slab,models,make,get ready(){return ready},set lavish(v){lavish=v},
  // Where the copies of a model nearest to a point stand, as [x,y,z,heading].
  find:(name,x,z)=>rooms.flatMap(r=>r.items).filter(i=>i.name===name).map(i=>i.m.elements).map(e=>[e[12],e[13],e[14],Math.atan2(e[8],e[10])]).sort((a,b)=>Math.hypot(a[0]-x,a[2]-z)-Math.hypot(b[0]-x,b[2]-z)),
  shape:name=>{if(!KNOWN.has(name))throw Error('no such prop: '+name);return join([{name,m:new T.Matrix4()}],0,0,0)[0].geometry},
  rooms,
  room(x,z,reach,run,box){const was=open,r=open={x,z,reach,items:[],box};try{run()}finally{open=was}if(r.items.length)rooms.push(r);return r},
  // Takes a furnished room away again, when the house round it is changed or pulled down.
  clear(r){const i=rooms.indexOf(r);if(i>=0)rooms.splice(i,1);if(r.built)drop(r)},
  // A thing that can be moved: its meshes go into a group of its own.
  piece(group,name,color,o){if(!KNOWN.has(name))throw Error('no such prop: '+name);const key=color==null&&!o?name:null,f=()=>{const made=key&&shared.get(key)||join([{name,m:matrix(o?.x||0,o?.y||0,o?.z||0,o?.a||0,o),color}],0,0,0);if(key)shared.set(key,made);for(let m of made){if(key){m=new T.Mesh(m.geometry,m.material);m.renderOrder=/glass/.test(name)?4:0}m.castShadow=true;m.receiveShadow=true;group.add(m)}};ready?f():wait.push(f);return group},
  update(a){if(!ready)return;let next=null,far=1e9;for(const r of rooms)if(!r.built&&r.items.length){const d=Math.hypot(r.x-a.x,r.z-a.z);if(d<r.reach&&d<far){far=d;next=r}}
   for(const r of rooms){const d=Math.hypot(r.x-a.x,r.z-a.z);if(d<r.reach){if(r===next){const y=r.items[0].m.elements[13];r.lit=false;if(r.box&&!r.box.own){r.hash=pack(r);r.lit=baked[r.box.id]?.hash===r.hash;if(baked[r.box.id]&&!r.lit)console.warn('light of '+r.box.id+' is out of date')}r.built=join(r.items,r.x,y,r.z,r.lit,r);for(const m of r.built)scene.add(m)}if(r.built)for(const m of r.built)m.visible=true}else if(r.built){if(d>r.reach+30)drop(r);else for(const m of r.built)m.visible=false}}},
  // Everything the light baker needs to know about one room, in room coordinates.
  dump(r,full){r.hash=pack(r);const [m,pane]=join(r.items,0,0,0,true),g=m.geometry.attributes,b=r.box,n=g.position.count,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const [u,v]=b.f.in(g.position.getX(i),g.position.getZ(i));pos.set([u-b.u,g.position.getY(i)-b.y,v],i*3)}m.geometry.dispose()
   // For pictures made in Blender: surfaces, normals and glass as well.
   const s=Math.sin(b.f.ang),c=Math.cos(b.f.ang),spin=(a,flat)=>{const o=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(flat)o.set([x*c-z*s,y,-x*s-z*c],i*3);else{const [u,v]=b.f.in(x,z);o.set([u-b.u,y-b.y,v],i*3)}}return o},P=pane?.geometry,more=full?{uv:g.kit.array,nor:spin(g.normal,1),...P&&{gpos:spin(P.attributes.position),gcol:P.attributes.color.array,gidx:Uint32Array.from(P.index.array)}}:{}
   return {...more,hash:r.hash,size:r.size,rects:r.rects,W:b.W,H:b.H,D:b.D,pos,col:g.color.array,skin:g.skin.array,lm:g.lm.array,idx:Uint32Array.from(m.geometry.index.array)}},
  stats:()=>({rooms:rooms.length,built:rooms.filter(r=>r.built).length,placed:rooms.reduce((n,r)=>n+r.items.length,0),tris:rooms.reduce((n,r)=>n+(r.built||[]).reduce((k,m)=>k+m.geometry.index.count/3,0),0)})
 }
}
