// Woodland drawn at three distances: full leaf-card trees beside the player, photographed impostors out to
// kilometres, and grass, ferns, shrubs and stones scattered over the ground nearby. Everything bends in the wind.
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {U,recipe,NOISE} from './core.js'
import {LIB,LAYER} from './library.js'
import {SKYLESS,SMALL} from './views.js'
const {sin,cos,PI,floor,min,max,hypot}=Math,CELL=256
async function pixels(name,cols,rows,size,out){
 const image=await createImageBitmap(await (await fetch(name)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=c.height=out
 const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(out*out*4*cols*rows)
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){g.clearRect(0,0,out,out);g.drawImage(image,k*size,r*size,size,size,0,0,out,out);d.set(g.getImageData(0,0,out,out).data,(r*cols+k)*out*out*4)}
 return d
}
function layers(d,size,n,srgb,aniso){const t=new T.DataArrayTexture(d,size,size,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;if(srgb)t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
const WIND=/* glsl */`uniform float gTime;uniform vec3 gWind;
vec3 sway(vec3 root,float up,float limber){float a=root.x*.045+root.z*.06,g=sin(gTime*.9+a)*.6+sin(gTime*2.3+a*3.1)*.28+sin(gTime*5.1+a*9.)*.12;return vec3(gWind.x,0.,gWind.y)*(.55+g)*up*up*limber;}
`
const DITHER='float ign_(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(gFrame,16.),vec2(.06711056,.00583715))));}\n'
export async function createForest({renderer,scene,q,trees,ground,scatter}){
 const [info,tc,tn,cc,cn]=await Promise.all([fetch('trees.json').then(r=>r.json()),...[['trees-color.webp',8,6,512,q.cell>512?512:256],['trees-normal.webp',8,6,512,q.cell>512?512:256],['cards-color.webp',6,6,256,256],['cards-normal.webp',6,6,256,256]].map(a=>pixels(...a))])
 const big=q.cell>512?512:256,aniso=min(4,renderer.capabilities.getMaxAnisotropy()),tex={tTree:{value:layers(tc,big,48,true,aniso)},tTreeN:{value:layers(tn,big,48,false,aniso)},tCard:{value:layers(cc,256,36,true,aniso)},tCardN:{value:layers(cn,256,36,false,aniso)}}
 const nearEdge={value:0},reach={value:q.treeReach},SPEC=info.map(t=>t.size)
 // ---- impostors
 const quad=new T.BufferGeometry();quad.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));quad.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));quad.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));quad.setIndex([0,1,2,0,2,3])
 const BILL=/* glsl */`
 attribute vec4 spot;attribute vec4 kind;varying vec2 vPic;varying vec3 vView;varying vec3 vTone;varying float vGone;flat varying vec3 vRight;flat varying vec3 vFace;
 uniform float nearEdge,treeReach;const float SPEC[6]=float[6](${SPEC.map(v=>v.toFixed(2)).join()});
 ${WIND}`,PLACE=/* glsl */`
 vec3 eye_=isOrthographic?spot.xyz+vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])*100.:cameraPosition;vec3 to_=eye_-spot.xyz;to_.y=0.;to_=normalize(to_+vec3(1e-4,0.,0.));vec3 rt=normalize(vec3(to_.z,0.,-to_.x));
 float sz=SPEC[int(kind.x)]*spot.w;vec3 transformed=spot.xyz+rt*position.x*sz+vec3(0.,position.y*sz,0.)+sway(spot.xyz,position.y,sz*.030);
 float az=atan(to_.z*-1.,to_.x)-kind.y,v_=az/.7853982;v_=mod(v_,8.);vView=vec3(floor(v_),mod(floor(v_)+1.,8.),fract(v_))+vec3(kind.x*8.,kind.x*8.,0.);vPic=uv;vTone=vec3(kind.z,kind.w,position.y);vRight=rt;vFace=to_;
 float away_=distance(cameraPosition,spot.xyz);vGone=isOrthographic?1.:smoothstep(nearEdge-5.,nearEdge+1.,away_)*(1.-smoothstep(treeReach*.90,treeReach,away_));`
 const SAMPLE=/* glsl */`
 vec2 pick_=vPic;float lod_=max(0.,log2(max(length(dFdx(vPic)),length(dFdy(vPic)))*${big}.));float mixer=step(ign_(gl_FragCoord.xy+17.),smoothstep(.25,.75,vView.z));float layer_=mix(vView.x,vView.y,mixer);
 vec4 pic=texture(tTree,vec3(pick_.x,1.-pick_.y,floor(layer_+.5)));if(pic.a*(1.+lod_*.32)<.42||vGone<ign_(gl_FragCoord.xy)*.98+.01)discard;`
 // Leaves dissolve right in front of the camera, and further out where they would hide the player.
 const CLEAR='{float D_=length(vViewPosition),off_=length(vViewPosition.xy)/max(vViewPosition.z,.05);if(min(smoothstep(1.3,3.6,D_),max(smoothstep(4.2,6.4,D_),smoothstep(.22,.46,off_)))<ign_(gl_FragCoord.xy)*.98+.01)discard;}\n'
 const far=recipe(new T.MeshStandardMaterial({roughness:.86,side:T.DoubleSide}),'impostor',s=>{
  Object.assign(s.uniforms,tex,{nearEdge,treeReach:reach})
  s.vertexShader='uniform vec3 gSun;\n'+BILL+s.vertexShader.replace('#include <begin_vertex>',PLACE).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,.3,1.);')
   .replace('#include <shadowmap_vertex>','worldPosition.xyz+=gSun*sz*.36; // clear of the tree\'s own card in the shadow map\n#include <shadowmap_vertex>')
  s.fragmentShader='varying vec2 vPic;varying vec3 vView;varying vec3 vTone;varying float vGone;flat varying vec3 vRight;flat varying vec3 vFace;uniform highp sampler2DArray tTree,tTreeN;\n'+s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+DITHER).replace('#include <map_fragment>',`${CLEAR}${SAMPLE}
  vec3 bumpy=texture(tTreeN,vec3(pick_.x,1.-pick_.y,floor(layer_+.5))).xyz*2.-1.;diffuseColor.rgb=pic.rgb*vTone.x*mix(vec3(1.),vec3(1.25,.98,.62),vTone.y);
  float bark_=step(pic.g,pic.r*1.02);`)
   .replace('#include <normal_fragment_maps>',`{vec3 round_=normalize(vRight*(vPic.x-.5)*2.2+vFace*.75+vec3(0.,(vPic.y-.45)*1.3,0.));vec3 leafN=normalize(vRight*bumpy.x+vec3(0.,1.,0.)*bumpy.y+vFace*max(bumpy.z,.1));normal=normalize((viewMatrix*vec4(normalize(round_+leafN*.55),0.)).xyz);nonPerturbedNormal=normalize((viewMatrix*vec4(normalize(round_+vec3(0.,.35,0.)),0.)).xyz);diffuseColor.rgb*=mix(.55,1.,smoothstep(.12,.75,vPic.y));}\n#include <normal_fragment_maps>`)
 },{TRANSLUCENT:'.55',THIN:1,SNOWPROOF:'.35',POROUS:'.3'})
 const farDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});farDepth.userData.key='impostorDepth'
 farDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,U,tex,{nearEdge,treeReach:reach});s.vertexShader=BILL+s.vertexShader.replace('#include <begin_vertex>',PLACE);s.fragmentShader='varying vec2 vPic;varying vec3 vView;varying vec3 vTone;varying float vGone;uniform highp sampler2DArray tTree;uniform float gFrame;\n'+DITHER+s.fragmentShader.replace('#include <map_fragment>',SAMPLE)}
 const cells=new Map();for(const t of trees){const k=floor(t.x/CELL)+':'+floor(t.z/CELL);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t)}
 const sheets=[]
 for(const list of cells.values()){
  const g=new T.InstancedBufferGeometry();for(const k of ['position','normal','uv'])g.setAttribute(k,quad.attributes[k]);g.setIndex(quad.index);const a=new Float32Array(list.length*4),b=new Float32Array(list.length*4),box=new T.Box3(),v=new T.Vector3()
  list.forEach((t,i)=>{a.set([t.x,t.y,t.z,t.k],i*4);b.set([t.s,t.a,t.tone,t.dry],i*4);const r=SPEC[t.s]*t.k;box.expandByPoint(v.set(t.x-r/2,t.y,t.z-r/2));box.expandByPoint(v.set(t.x+r/2,t.y+r,t.z+r/2))})
  g.setAttribute('spot',new T.InstancedBufferAttribute(a,4));g.setAttribute('kind',new T.InstancedBufferAttribute(b,4));g.instanceCount=list.length;g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const m=new T.Mesh(g,far);m.customDepthMaterial=farDepth;m.castShadow=m.receiveShadow=true;m.layers.set(SKYLESS);m.matrixAutoUpdate=false;scene.add(m);sheets.push({m,list,c:g.boundingSphere})
 }
 // ---- full trees close by: scanned limbs with crossed cards of real foliage
 const card=recipe(new T.MeshStandardMaterial({roughness:.72,side:T.DoubleSide}),'card',s=>{
  Object.assign(s.uniforms,tex)
  s.vertexShader='attribute vec3 leaf;attribute vec3 tone;varying vec3 vLeaf;varying vec3 vTone;varying vec3 vRound;\n'+WIND+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vLeaf=vec3(uv,leaf.x);vTone=vec3(tone.xy,leaf.y);').replace('#include <project_vertex>',`vec3 root_=instanceMatrix[3].xyz;float k_=length(instanceMatrix[1].xyz);vec4 mvPosition=instanceMatrix*vec4(transformed,1.);vRound=normalize(mat3(instanceMatrix)*normal);float hgt=max(0.,mvPosition.y-root_.y);mvPosition.xyz+=sway(root_,hgt/14.,.42);
  float ph=dot(mvPosition.xyz,vec3(1.3,2.1,1.7));mvPosition.xyz+=vec3(sin(gTime*3.1+ph),sin(gTime*3.7+ph*1.3)*.6,cos(gTime*2.9+ph))*(uv.y-.0)*leaf.z*.055*(.25+gWind.z)*k_;mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`).replace('#include <fog_vertex>','#ifdef USE_FOG\nvAir=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);\n#endif').replace('#include <worldpos_vertex>','vec4 worldPosition=vec4((mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix),1.);')
  s.fragmentShader='varying vec3 vLeaf;varying vec3 vTone;varying vec3 vRound;uniform highp sampler2DArray tCard,tCardN;\n'+s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+DITHER).replace('#include <map_fragment>',`${CLEAR}vec3 where_=vec3(vLeaf.x,1.-vLeaf.y,floor(vLeaf.z+.5));vec4 pic=texture(tCard,where_);float lod_=max(0.,log2(max(length(dFdx(vLeaf.xy)),length(dFdy(vLeaf.xy)))*256.));if(pic.a*(1.+lod_*.3)<.45)discard;vec3 bumpy=texture(tCardN,where_).xyz*2.-1.;diffuseColor.rgb=pic.rgb*vTone.x*mix(vec3(1.),vec3(1.25,.98,.62),vTone.y)*vTone.z;`)
   .replace('#include <normal_fragment_maps>',`{vec3 r=normalize((viewMatrix*vec4(vRound,0.)).xyz);nonPerturbedNormal=normalize(r+vec3(viewMatrix[1].xyz)*.4);normal=normalize(r*1.1+vec3(bumpy.xy,max(bumpy.z,.0))*.62);}\n#include <normal_fragment_maps>`)
 },{TRANSLUCENT:'.8',THIN:1,SNOWPROOF:'.3',POROUS:'.3'})
 const cardDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});cardDepth.userData.key='cardDepth'
 cardDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,U,tex);s.vertexShader='attribute vec3 leaf;varying vec3 vLeaf;\n'+WIND+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLeaf=vec3(uv,leaf.x);').replace('#include <project_vertex>','vec3 root_=instanceMatrix[3].xyz;vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz+=sway(root_,max(0.,mvPosition.y-root_.y)/14.,.42);mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;')
  s.fragmentShader='varying vec3 vLeaf;uniform highp sampler2DArray tCard;\n'+s.fragmentShader.replace('#include <map_fragment>','if(texture(tCard,vec3(vLeaf.x,1.-vLeaf.y,floor(vLeaf.z+.5))).a<.42)discard;')}
 const bark=recipe(new T.MeshStandardMaterial({roughness:.92}),'bark',s=>{
  s.vertexShader='attribute vec3 tone;varying vec3 vStem;varying vec3 vStemN;varying float vOak;\n'+WIND+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStem=position*length(instanceMatrix[1].xyz);vStemN=normal;vOak=tone.z;').replace('#include <project_vertex>','vec3 root_=instanceMatrix[3].xyz;vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz+=sway(root_,max(0.,mvPosition.y-root_.y)/14.,.42);mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;').replace('#include <fog_vertex>','#ifdef USE_FOG\nvAir=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);\n#endif')
  s.fragmentShader='varying vec3 vStem;varying vec3 vStemN;varying float vOak;\n'+s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+LIB+'vec2 where_,bump;').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  {vec3 w=abs(vStemN);where_=w.x>w.z?vStem.zy:vStem.xy;Surf a=lib(vOak>.5?${LAYER.oakbark}.:${LAYER.bark}.,where_);bump=a.n*1.3;float moss=smoothstep(.45,.7,fbm(vStem.xy*2.+vStem.z*3.)+.15*smoothstep(1.6,.1,vStem.y));diffuseColor.rgb=mix(a.color,a.color*vec3(.50,.62,.28),moss*.7)*a.ao;roughnessFactor=a.rough;}`)
   .replace('#include <normal_fragment_maps>','normal=bend(normal,-vViewPosition,where_,bump);\n#include <normal_fragment_maps>')
 },{SNOWPROOF:'.5'})
 let seed=77;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const MAX=max(1,q.nearTrees),kinds=info.map((t,s)=>{
  const pos=[],nor=[],uv=[],leaf=[],idx=[],wide=t.step*1.16,conifer=s<4,m=new T.Matrix4(),e=new T.Euler(),v=new T.Vector3(),top=t.height,mid=conifer?top*.55:top*.62
  for(const [x,Z,y0,w] of t.clusters){const y=y0,z=-Z;for(let j=0;j<(conifer?3:3);j++){
    const out=Math.atan2(z,x);e.set((rnd()-.5)*(conifer?.7:1.6),-out+PI/2+(j-1)*1.05+(rnd()-.5)*.5,(rnd()-.5)*(conifer?.35:1.2),'YXZ');m.makeRotationFromEuler(e);const n=pos.length/3,h=wide*(.85+.35*rnd())*(.75+.25*w),pic=s*6+floor(rnd()*6),shade=.62+.38*min(1,hypot(x,z)/(t.radius*.6)),flip=rnd()<.5
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(a*h,b*h,0).applyMatrix4(m);pos.push(x+v.x,y+v.y,z+v.z);const r=new T.Vector3(x+v.x*.6,(y+v.y*.6-mid)*(conifer?.35:.9),z+v.z*.6).normalize();nor.push(r.x,r.y,r.z);uv.push(flip?.5-a/2:a/2+.5,b/2+.5);leaf.push(pic,shade,1)}
    idx.push(n,n+1,n+2,n,n+2,n+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('leaf',new T.Float32BufferAttribute(leaf,3));g.setIndex(idx)
  const w=new T.BufferGeometry(),P=t.trunk.p,N=t.trunk.n,p=[],n=[];for(let i=0;i<P.length;i+=3){p.push(P[i],P[i+2],-P[i+1]);n.push(N[i],N[i+2],-N[i+1])}w.setAttribute('position',new T.Float32BufferAttribute(p,3));w.setAttribute('normal',new T.Float32BufferAttribute(n,3));w.setIndex(t.trunk.i)
  const tone=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);g.setAttribute('tone',tone);w.setAttribute('tone',tone)
  const A=new T.InstancedMesh(g,card,MAX),B=new T.InstancedMesh(w,bark,MAX);A.customDepthMaterial=cardDepth;for(const o of [A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.count=0;o.layers.set(SKYLESS);scene.add(o)}
  return {A,B,tone}
 })
 const last=new T.Vector3(1e9,0,0),M=new T.Matrix4(),Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),S=new T.Vector3(),W=new T.Vector3()
 function nearby(p){
  const found=[];for(const c of sheets){if(hypot(c.c.center.x-p.x,c.c.center.z-p.z)>c.c.radius+90)continue;for(const t of c.list){const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d<8100)found.push([d,t])}}
  found.sort((a,b)=>a[0]-b[0]);const list=found.slice(0,q.nearTrees);nearEdge.value=list.length<q.nearTrees?88:max(8,Math.sqrt(list[list.length-1][0])-1);for(const k of kinds)k.A.count=k.B.count=0
  for(const [,t] of list){const k=kinds[t.s],i=k.A.count++;k.B.count=k.A.count;M.compose(W.set(t.x,t.y,t.z),Q.setFromAxisAngle(UP,t.a),S.setScalar(t.k));k.A.setMatrixAt(i,M);k.B.setMatrixAt(i,M);k.tone.setXYZ(i,t.tone,t.dry,t.s>3?1:0)}
  for(const k of kinds){k.A.instanceMatrix.needsUpdate=k.B.instanceMatrix.needsUpdate=k.tone.needsUpdate=true}
 }
 // ---- ground cover
 const cover=q.grass?await undergrowth({scene,q,ground,scatter,rnd}):null
 return {sheets,kinds,cover,card,cardDepth,update(p,eye){
  if(q.nearTrees&&hypot(p.x-last.x,p.z-last.z)>2.5){last.copy(p);nearby(p)}
  for(const c of sheets)c.m.visible=hypot(c.c.center.x-eye.x,c.c.center.z-eye.z)<q.treeReach+c.c.radius
  cover?.update(p)
 }}
}
function blades(n,rnd,tall){
 const pos=[],nor=[],uv=[],idx=[]
 for(let i=0;i<n;i++){const a=rnd()*PI*2,r=Math.sqrt(rnd())*.26,x=cos(a)*r,z=sin(a)*r,h=(.55+rnd()*.45)*tall,f=rnd()*PI*2,w=.006+.006*rnd(),lean=(.18+rnd()*.5)*h,dx=cos(f),dz=sin(f),b=pos.length/3
  for(let k=0;k<4;k++){const t=k/3,W=w*(1-t*t*.96),X=x+dx*lean*t*t,Z=z+dz*lean*t*t,Y=h*t*(1-.16*t);for(const s of k===3?[0]:[-1,1]){pos.push(X-dz*W*s,Y,Z+dx*W*s);nor.push(dx*.35,.9,dz*.35);uv.push(t,rnd())}}
  idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4,b+4,b+5,b+6)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g
}
async function undergrowth({scene,q,ground,scatter,rnd}){
 const R=q.grassReach,TILE=8,fade={value:R},push={value:new T.Vector4(0,-99,0,.9)},sets=[]
 const load=n=>new Promise((ok,no)=>new GLTFLoader().load(n,g=>{const out=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){const c=o.geometry.clone().applyMatrix4(o.matrixWorld);out.push([c,o.material])}});ok(out)},undefined,no))
 const bendy=(limber,extra)=>s=>{Object.assign(s.uniforms,{fadeAt:fade,pushAt:push})
  s.vertexShader='uniform float fadeAt;uniform vec4 pushAt;varying float vUp;varying float vMix;\n'+WIND+NOISE+s.vertexShader.replace('#include <project_vertex>',`vec3 root_=instanceMatrix[3].xyz;vec4 mvPosition=instanceMatrix*vec4(transformed,1.);float d_=distance(root_.xz,cameraPosition.xz);float up_=max(0.,mvPosition.y-root_.y);vMix=hash12(root_.xz*3.1);
  mvPosition.xyz=mix(root_,mvPosition.xyz,smoothstep(fadeAt,fadeAt*.72,d_+vMix*3.));mvPosition.xyz+=sway(root_,min(up_*2.2,1.3),${limber.toFixed(2)})+vec3(sin(gTime*4.+root_.x*3.),0.,cos(gTime*3.4+root_.z*3.))*up_*up_*.05*gWind.z;vec3 o_=mvPosition.xyz-pushAt.xyz;float n_=length(o_.xz);if(n_<pushAt.w&&abs(o_.y)<1.2){float k_=(1.-n_/pushAt.w);mvPosition.xz+=o_.xz/max(n_,.05)*k_*up_*1.2;mvPosition.y-=k_*up_*.7;}
  vUp=up_;mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`).replace('#include <fog_vertex>','#ifdef USE_FOG\nvAir=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);\n#endif');extra?.(s)}
 const grass=recipe(new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}),'grass',bendy(.26,s=>{s.vertexShader='varying vec2 vBlade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlade=uv;');s.fragmentShader='varying vec2 vBlade;varying float vUp;varying float vMix;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float dry_=smoothstep(.30,.75,vnoise(vAir.xz*.11)*.6+vMix*.3+vBlade.y*.25);diffuseColor.rgb=mix(mix(vec3(.035,.055,.012),vec3(.13,.17,.045),vBlade.x),mix(vec3(.10,.075,.035),vec3(.42,.34,.17),vBlade.x),dry_)*(.6+.5*vBlade.x);}').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.65));nonPerturbedNormal=normal;')}),{TRANSLUCENT:'.7',THIN:1,SNOWPROOF:'.45',POROUS:'.2'})
 const plant=map=>recipe(new T.MeshStandardMaterial({map,roughness:.7,side:T.DoubleSide,alphaTest:.4}),'plant',bendy(.10,s=>{s.fragmentShader='varying float vUp;varying float vMix;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(1.25,1.,.62),smoothstep(.3,.9,vMix))*(.55+.5*smoothstep(0.,.35,vUp));')}),{TRANSLUCENT:'.6',THIN:1,SNOWPROOF:'.3',POROUS:'.3'})
 const rocky=(map,normalMap)=>recipe(new T.MeshStandardMaterial({map,normalMap,roughness:.9}),'stone')
 const set=(name,geos,mat,per,max_,shadow,scale)=>geos.forEach((g,i)=>{const o=new T.InstancedMesh(g,mat,max_);o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.castShadow=shadow;o.layers.set(SMALL);scene.add(o);sets.push({name,o,per:per/geos.length,max:max_,scale,i})})
 set('grass',[blades(16,rnd,.34),blades(13,rnd,.52)],grass,64*2.6*q.grass,floor(26000*q.grass),false,[.7,.7])
 const area=q.grass
 for(const [name,file,per,m,shadow,scale] of [['fern','plant-fern.glb',1.5,420,true,[.7,.7]],['shrub','plant-shrub.glb',.55,150,true,[.8,.8]],['tuft','plant-tuft.glb',2.6,700,false,[.8,.7]],['rock','prop-mossrock.glb',.34,130,true,[.25,.9]],['rock','prop-stone.glb',.8,240,true,[.15,.45]]]){
  const parts=await load(file).catch(e=>(console.error(file,e),[]));for(const [g,mat] of parts){g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new T.Vector3());g.translate(-c.x,name==='rock'?-b.min.y-(b.max.y-b.min.y)*.22:-b.min.y,-c.z);const s=name==='rock'?1/hypot(b.max.x-b.min.x,b.max.z-b.min.z):1;g.scale(s,s,s);mat.map&&(mat.map.anisotropy=4);set(name,[g],name==='rock'?rocky(mat.map,mat.normalMap):plant(mat.map),per*area/parts.length,floor(m*area)+4,shadow,scale)}}
 const tiles=new Map(),at=new T.Vector3(1e9,0,0),M=new T.Matrix4(),Qt=new T.Quaternion(),Y=new T.Vector3(0,1,0),P=new T.Vector3(),S=new T.Vector3(),N=new T.Vector3(),tip=new T.Quaternion()
 function fill(i,j){
  let s=(i*73856093^j*19349663)>>>0;const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),out=sets.map(()=>[])
  sets.forEach((k,n)=>{const c=k.per,m=floor(c)+(r()<c%1?1:0);for(let a=0;a<m;a++){const x=(i+r())*TILE,z=(j+r())*TILE,v=r(),w=scatter(x,z,k.name,v);if(!w)continue;out[n].push(x,w.y,z,r()*PI*2,(k.scale[0]+r()*k.scale[1])*(w.k||1),w.nx||0,w.nz||0)}})
  return out
 }
 return {sets,update(p){
  push.value.set(p.x,p.y,p.z,.75);if(hypot(p.x-at.x,p.z-at.z)<2)return;at.copy(p)
  const a=floor(p.x/TILE),b=floor(p.z/TILE),n=Math.ceil(R/TILE),want=[];let made=0
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const d=hypot((a+i+.5)*TILE-p.x,(b+j+.5)*TILE-p.z);if(d<R+TILE*.7)want.push([d,a+i,b+j])}
  want.sort((u,v)=>u[0]-v[0]);const live=new Set();for(const s of sets)s.n=0
  for(const [d,i,j] of want){const k=i+':'+j;live.add(k);if(!tiles.has(k)){if(made>26&&d>12){at.x=1e9;continue}tiles.set(k,fill(i,j));made++}
   tiles.get(k).forEach((l,m)=>{const s=sets[m];for(let q=0;q<l.length&&s.n<s.max;q+=7){Qt.setFromAxisAngle(Y,l[q+3]);if(l[q+5]||l[q+6]){tip.setFromUnitVectors(Y,N.set(l[q+5],1,l[q+6]).normalize());Qt.premultiply(tip)}M.compose(P.set(l[q],l[q+1],l[q+2]),Qt,S.setScalar(l[q+4]));M.toArray(s.o.instanceMatrix.array,s.n++*16)}})}
  for(const s of sets){s.o.count=s.n;s.o.instanceMatrix.needsUpdate=true}
  if(tiles.size>1400)for(const k of tiles.keys())if(!live.has(k))tiles.delete(k)
 }}
}

// Hedges, pots and boulders placed by hand in the town: clipped oak foliage and scanned rocks, one per block.
export async function planted({scene,leafy,stones,card,cardDepth}){
 const load=n=>new Promise((ok,no)=>new GLTFLoader().load(n,g=>{const out=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){const c=o.geometry.clone().applyMatrix4(o.matrixWorld);out.push([c,o.material])}});ok(out)},undefined,no))
 const [moss,plain]=await Promise.all(['prop-mossrock.glb','prop-stone.glb'].map(load)),out=[]
 const unit=g=>{g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());g.translate(-c.x,-c.y,-c.z);g.scale(2/max(s.x,s.z),2/s.y,2/max(s.x,s.z));return g}
 let seed=5;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // A clipped bush: twigs standing out of a rounded block, darker towards the middle.
 const bush=()=>{
  const pos=[],nor=[],uv=[],leaf=[],idx=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),d=new T.Vector3(),Z=new T.Vector3(0,0,1),n=86
  for(let i=0;i<n;i++){
   const y=1-(i+.5)/n*1.75,a=i*2.399963,r=Math.sqrt(max(0,1-y*y)),deep=i%4===3?.62:.9;d.set(cos(a)*r,y,sin(a)*r);const s=1/Math.pow(Math.abs(d.x)**4+Math.abs(d.y)**4+Math.abs(d.z)**4,.25);d.multiplyScalar(s*deep)
   q.setFromUnitVectors(Z,v.copy(d).normalize()).multiply(new T.Quaternion().setFromEuler(e.set((rnd()-.5)*1.5,(rnd()-.5)*1.5,rnd()*PI*2)));m.makeRotationFromQuaternion(q);const h=.36+.12*rnd(),k=pos.length/3,pic=4*6+floor(rnd()*6)
   for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(x*h,z*h,0).applyMatrix4(m);pos.push(d.x+v.x,d.y+v.y,d.z+v.z);const u=new T.Vector3(d.x+v.x*.5,d.y+v.y*.5+.15,d.z+v.z*.5).normalize();nor.push(u.x,u.y,u.z);uv.push(x/2+.5,z/2+.5);leaf.push(pic,deep<.7?.42:.78+.22*max(0,d.y),.25)}
   idx.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('leaf',new T.Float32BufferAttribute(leaf,3));g.setIndex(idx);return g
 }
 const rock=m=>recipe(new T.MeshStandardMaterial({map:m.map,normalMap:m.normalMap,roughness:.9}),'stone')
 const put=(list,geos,k,tone,depth)=>{
  const tiles=new Map();list.forEach((m,i)=>{const e=m.elements,key=floor(e[12]/110)+':'+floor(e[14]/110)+':'+i%geos.length;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(m)})
  const S=new T.Matrix4().makeScale(k,k*1.05,k),R=new T.Matrix4();for(const [key,l] of tiles){
   let [g,mat]=geos[+key.split(':')[2]];if(tone){const own=new T.BufferGeometry();for(const n in g.attributes)own.setAttribute(n,g.attributes[n]);own.setIndex(g.index);own.setAttribute('tone',new T.InstancedBufferAttribute(new Float32Array(l.flatMap(()=>[.75+.4*rnd(),rnd()*.35,1])),3));g=own}
   const o=new T.InstancedMesh(g,mat,l.length);l.forEach((m,i)=>o.setMatrixAt(i,m.clone().multiply(S).multiply(R.makeRotationY(tone?floor(i*2.4)*PI/2:i*2.4))));if(depth)o.customDepthMaterial=depth;o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();scene.add(o);out.push(o)}
 }
 if(card&&leafy.length)put(leafy,[[bush(),card],[bush(),card]],1.06,true,cardDepth)
 put(stones,[...moss,...plain].map(([g,m])=>[unit(g),rock(m)]),1.1);return out
}
