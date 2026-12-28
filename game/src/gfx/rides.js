// Modelled vehicles: clearcoat paint, glazed cabins, working lamps, steering, turning wheels on their springs,
// crumple zones drawn in the vertex shader, and the anchor points that hold a driver or rider.
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {paintSkin,glassSkin} from './skins.js'
import {U,recipe} from './core.js'
const {sin,cos,min,max,PI,abs}=Math,clamp=(v,a,b)=>max(a,min(b,v)),DENTS=6,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Half width, half length, foot and head of the windscreen, belt and roof heights, for the models whose bonnet is a separate panel.
const FRONT={suv:[.895,1.9975,1.02,.26,1.045,1.64],taxi:[.8275,1.85,1.13,.52,1.03,1.66],sedan:[.8675,2.05,1.10,.28,.955,1.515]};Object.assign(FRONT,{ev:FRONT.sedan,ridge:[.90,1.98,.86,.56,1.16,1.86],naina:[.865,1.90,1.12,.36,.965,1.495],himadri:[.95,2.37,1.26,.50,1.115,1.765],kingfisher:[.925,2.18,1.06,.14,.885,1.335]})
const lids=new WeakMap()
// One panel of a mesh, picked out by its triangles. Both halves share the vertices of the whole.
function part(geo,test){
 const P=geo.attributes.position,I=geo.index,a=[],b=[];for(let i=0;i<I.count;i+=3){const t=[I.getX(i),I.getX(i+1),I.getX(i+2)],c=k=>(P.getComponent(t[0],k)+P.getComponent(t[1],k)+P.getComponent(t[2],k))/3;(test(c(0),c(1),c(2))?a:b).push(...t)}
 return [a,b].map(ix=>{const g=new T.BufferGeometry();for(const [k,v] of Object.entries(geo.attributes))g.setAttribute(k,v);g.setIndex(ix);g.boundingSphere=geo.boundingSphere;g.boundingBox=geo.boundingBox;return g})
}
const METAL=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.25}),DARK=new T.MeshStandardMaterial({color:0x0c0d0e,roughness:.7}),UNDERSIDE=new T.MeshStandardMaterial({color:0x33383b,roughness:.9,side:T.BackSide})
// Cut a mesh along planes. What lies inside all of them comes back first, the rest second, with clean edges.
function cut(geo,planes,up=false){ // `up`: only what faces the sky is taken out, not the wheel arches underneath
 const names=Object.keys(geo.attributes),A=names.map(k=>geo.attributes[k]),N=A.map(a=>a.itemSize),I=geo.index,at=names.indexOf('position')
 const read=i=>A.map((a,k)=>Array.from({length:N[k]},(_,c)=>a.getComponent(i,c))),mix=(p,q,t)=>p.map((v,k)=>v.map((n,c)=>n+(q[k][c]-n)*t)),inside=[],rest=[]
 const fan=(out,poly)=>{for(let i=2;i<poly.length;i++)out.push(poly[0],poly[i-1],poly[i])}
 for(let i=0;i<(I?I.count:A[at].count);i+=3){
  let poly=[0,1,2].map(k=>read(I?I.getX(i+k):i+k))
  for(const f of planes){
   const d=poly.map(v=>f(...v[at])),a=[],b=[]
   for(let k=0;k<poly.length;k++){const n=(k+1)%poly.length;(d[k]>=0?a:b).push(poly[k]);if(d[k]>=0!==d[n]>=0){const m=mix(poly[k],poly[n],d[k]/(d[k]-d[n]));a.push(m);b.push(m)}}
   if(b.length>2)fan(rest,b);poly=a;if(poly.length<3)break
  }
  if(poly.length>2){const [p,q,r]=[0,1,2].map(k=>poly[k][at]),a=q.map((v,k)=>v-p[k]),b=r.map((v,k)=>v-p[k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];fan(up&&n[1]<.2*Math.hypot(...n)?rest:inside,poly)}
 }
 return [inside,rest].map(v=>{const g=new T.BufferGeometry();names.forEach((k,j)=>{const out=new Float32Array(v.length*N[j]);v.forEach((q,i)=>out.set(q[j],i*N[j]));g.setAttribute(k,new T.BufferAttribute(out,N[j]))});g.boundingSphere=geo.boundingSphere;g.boundingBox=geo.boundingBox;return g})
}
// What is under the bonnet, in a unit bay one wide and one long: liner, block, air box, battery, bottles, belt and hoses.
// It is laid out in a bay 0.84 m long, then pressed to the length of this one and narrowed towards the nose.
function bay(w,from,to,top,electric){
 const z0=0,z1=-.84
 const items=[],col=(g,c)=>{const n=g.attributes.position.count,k=new T.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));delete g.attributes.uv;return g.index?g.toNonIndexed():g}
 const L=z0-z1,m=(z0+z1)/2,box=(x,y,z,a,b,c,k)=>items.push(col(new T.BoxGeometry(a,b,c).translate(x,y,z),k)),rod=(x,y,z,r,h,k,ax='y')=>{const g=new T.CylinderGeometry(r,r,h,14);if(ax==='x')g.rotateZ(PI/2);if(ax==='z')g.rotateX(PI/2);items.push(col(g.translate(x,y,z),k))},hose=(pts,r,k)=>items.push(col(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),14,r,7),k))
 const f=top-.52;box(0,f,m,w*2,.03,L,0x15171a);for(const e of [-1,1]){box(e*w,f+.2,m,.04,.42,L,0x24282b);box(e*(w-.13),f+.36,z0-.24,.22,.12,.3,0x2c3134);rod(e*(w-.13),f+.45,z0-.24,.07,.05,0x9a9d9e);box(e*(w-.03),f+.42,m,.05,.03,L,0x3a4043)}
 box(0,f+.22,z0-.02,w*2,.44,.05,0x1f2326);box(0,f+.2,z1+.05,w*1.5,.38,.07,0x101214);for(let i=0;i<9;i++)box(0,f+.05+i*.038,z1+.088,w*1.42,.01,.01,0x4c5357);box(0,f+.42,z1+.06,w*1.6,.05,.10,0x2b3033)
 if(electric){ // a storage tray, the drive unit and inverter, orange high-voltage cables, a small battery and two bottles
  box(0,f+.12,m-.08,.62,.2,.34,0x8f979a);box(0,f+.25,m-.02,.54,.12,.40,0xc4cacb);for(let i=0;i<7;i++)box(-.21+i*.07,f+.325,m-.02,.012,.03,.34,0x8d9698);box(.02,f+.35,m-.06,.20,.012,.10,0xe0b020)
  rod(-.40,f+.18,m-.06,.10,.16,0x6a7276,'x');rod(.40,f+.18,m-.06,.10,.16,0x6a7276,'x');for(const [a,b,y] of [[-.12,-.34,.32],[-.02,.1,.34],[.12,.36,.32]])hose([[a,f+y,m+.12],[(a+b)/2,f+.40,z0-.18],[b,f+.30,z0-.06]],.019,0xe8720c)
  box(-w+.27,f+.26,z0-.52,.20,.17,.15,0x16181a);box(-w+.22,f+.36,z0-.52,.05,.02,.05,0xb02a22);rod(-w+.32,f+.355,z0-.52,.016,.03,0xb8bcbd)
  box(w-.2,f+.27,z1+.27,.15,.2,.18,0xe8dfc9);box(w-.2,f+.215,z1+.27,.152,.09,.182,0x5fa8c4);rod(w-.2,f+.385,z1+.27,.03,.035,0x15181a);box(-w+.2,f+.27,z1+.26,.14,.19,.17,0xd9e6ee);rod(-w+.2,f+.38,z1+.26,.032,.03,0x2a63b8)
  box(0,f+.30,z1+.20,.52,.10,.18,0x23282b);box(0,f+.355,z1+.20,.44,.012,.12,0x3a4248)
 }else{
 box(-.04,f+.17,m+.02,.56,.30,.42,0x4a4f52);box(-.04,f+.35,m+.02,.50,.08,.30,0x1c2022);box(-.04,f+.395,m+.02,.36,.015,.14,0x7a1f1c);for(let i=0;i<4;i++)rod(-.20+i*.11,f+.40,m+.02,.018,.04,0x0c0d0e);rod(.14,f+.41,m-.04,.032,.035,0xe0b020)
 rod(.27,f+.15,m+.02,.075,.03,0x9a9d9e,'x');rod(.27,f+.28,m-.07,.045,.03,0x9a9d9e,'x');box(.285,f+.215,m-.04,.012,.18,.03,0x0b0b0c);rod(.38,f+.2,m-.1,.07,.13,0x8a8f92,'x')
 box(-w+.27,f+.27,z0-.50,.24,.19,.17,0x16181a);box(-w+.27,f+.37,z0-.50,.25,.015,.18,0x30363a);rod(-w+.20,f+.395,z0-.50,.016,.035,0xb8bcbd);rod(-w+.34,f+.395,z0-.50,.016,.035,0xb8bcbd);box(-w+.20,f+.41,z0-.50,.05,.02,.05,0xb02a22)
 box(w-.27,f+.27,z0-.52,.26,.2,.24,0x1a1d1f);box(w-.27,f+.38,z0-.52,.28,.03,.26,0x24282b);hose([[w-.36,f+.32,z0-.40],[w-.5,f+.38,m+.1],[.1,f+.36,m+.12]],.035,0x111314)
 box(w-.2,f+.27,z1+.27,.15,.2,.18,0xe8dfc9);box(w-.2,f+.215,z1+.27,.152,.09,.182,0xd56a86);rod(w-.2,f+.385,z1+.27,.03,.035,0x15181a);box(-w+.2,f+.27,z1+.26,.14,.19,.17,0xd9e6ee);rod(-w+.2,f+.38,z1+.26,.032,.03,0x2a63b8);rod(.18,f+.36,z0-.13,.045,.09,0xe9e2cc);rod(.18,f+.41,z0-.13,.04,.02,0x15181a)
 hose([[.1,f+.32,m-.18],[.2,f+.38,m-.3],[.26,f+.36,z1+.12]],.024,0x0d0f10);hose([[-.2,f+.2,m-.18],[-.3,f+.24,m-.3],[-.3,f+.2,z1+.12]],.024,0x0d0f10);hose([[-w+.20,f+.42,z0-.5],[-.3,f+.42,m+.3],[-.2,f+.3,m+.2]],.009,0xb02a22)
 }
 const g=mergeGeometries(items),P=g.attributes.position;for(let i=0;i<P.count;i++){const t=clamp(-P.getZ(i)/.84,0,1);P.setX(i,P.getX(i)*(1-.24*t*t));P.setZ(i,from+(to-from)*t)}
 g.computeVertexNormals();return g
}
const NAMES=['suv','taxi','sedan','bus','bike','scooter','police','erick','pickup','trail','ridge','naina','himadri','kingfisher','racer','cruiser']
export async function loadRides(stage){
 const q=stage.q,small=q.name==='low'||q.name==='medium',loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),models={}
 // tools/packrides.mjs stores small whole numbers; dents, wipers and the bonnet cut want metres.
 const plain=(o,a)=>{
  if(a.position.array instanceof Float32Array&&a.surf.array instanceof Float32Array)return
  const n=a.position.count,v=new T.Vector3(),P=new Float32Array(n*3),N=new Float32Array(n*3),F=new Float32Array(n*3),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld)
  for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld).toArray(P,i*3);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize().toArray(N,i*3);F[i*3]=a.surf.getX(i)/255;F[i*3+1]=a.surf.getY(i)/255;F[i*3+2]=a.surf.getZ(i)/16}
  a.position=new T.BufferAttribute(P,3);a.normal=new T.BufferAttribute(N,3);a.surf=new T.BufferAttribute(F,3)
 }
 await Promise.all(NAMES.map(async n=>{
  const g=(await loader.loadAsync(`ride-${n}.glb`)).scene,m={parts:{},info:null};g.updateMatrixWorld(true);g.traverse(o=>{
   if(o.userData.ride)m.info=JSON.parse(o.userData.ride)
   const k=o.isMesh&&/^(body|steer|fork|wheel\d|door\d)(paint|trim|glass)(\d)/.exec(o.name);if(k){const g=new T.BufferGeometry(),a=g.attributes,{_surf,_SURF,uv,...b}=o.geometry.attributes;Object.assign(a,b,{surf:_surf||_SURF});g.setIndex(o.geometry.index);plain(o,a);g.computeBoundingBox();g.computeBoundingSphere();((m.parts[k[1]]??={})[k[2]]??=[])[+k[3]]=g} // two wheels may share one shape in the file, so each part gets its own
  });models[n]=m
  // With the doors shut a car is one body; the hinged pieces only take over while a door is moving.
  if(m.parts.door0){m.parts.shut={};for(const k of Object.keys(m.parts.body))m.parts.shut[k]=m.parts.body[k].map((g,l)=>{const j=mergeGeometries([g,m.parts.door0[k]?.[l],m.parts.door1[k]?.[l]].filter(Boolean));j.computeBoundingSphere();return j})}
 }))
 if(models.cruiser)models.cruiser.info.hip=[0,.845,.2] // sits up close to the tank, so the bars are within reach without leaning
 models.ev={...models.sedan,info:{...models.sedan.info,exhaust:null}}
 // ---- materials
 const HEAD=`varying vec3 vSurf;uniform vec4 lamp;uniform vec2 siren;\n`
 const crumple=(s,u)=>{
  s.uniforms.dents=u.dents;s.uniforms.push=u.push;s.uniforms.wear=u.wear
  s.vertexShader=`uniform vec4 dents[${DENTS}],push[${DENTS}];varying float vDent;\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vDent=0.;for(int i=0;i<${DENTS};i++){if(dents[i].w<=0.)continue;float k=1.-smoothstep(dents[i].w*.12,dents[i].w,distance(position,dents[i].xyz));k*=.72+.28*sin(position.x*21.+position.y*33.+position.z*17.+float(i)*2.);transformed+=push[i].xyz*k;transformed.y+=abs(push[i].w)*k*.25*sin(position.x*9.+position.z*7.);vDent+=k*push[i].w;}`)
  s.fragmentShader='varying float vDent;uniform float wear;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float hurt=clamp(vDent*2.2,0.,1.);if(hurt>.02){vec3 flat_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(flat_,normal)<0.)flat_=-flat_;normal=normalize(mix(normal,flat_,hurt*.75));
 nonPerturbedNormal=normal;}}`)
 }
 function trim(u,dented){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,emissive:0xffffff})
  return recipe(m,'ride-trim'+dented,s=>{
   s.uniforms.lamp=u.lamp;s.uniforms.siren=u.siren;s.vertexShader='attribute vec3 surf;varying vec3 vSurf,vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSurf=surf;vAt=position;')
   s.fragmentShader=HEAD+'varying vec3 vAt;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float rough=vSurf.x;float roughnessFactor=rough;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=vSurf.y;
 float id=floor(vSurf.z+.5);{float dust=${dented?'smoothstep(.55,.12,vAt.y+vnoise(vAt.xz*7.)*.2)*.45':'.10+.16*vnoise(vAt.zy*9.)'}*step(id,.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.165,.125),dust);roughnessFactor=mix(roughnessFactor,.92,dust);metalnessFactor*=1.-dust;}
 // Cloth is woven and moulded plastic has a grain. Both fade out before the threads are finer than the picture.
 float weft=0.;vec2 thread=vec2(0.);if(id>8.5){vec3 face_=abs(cross(dFdx(vAt),dFdy(vAt)));vec2 p=face_.x>max(face_.y,face_.z)?vAt.zy:face_.y>face_.z?vAt.xz:vAt.xy;
  if(id<9.5){vec2 q=p*430.;float f=1.-smoothstep(.22,.62,max(fwidth(q.x),fwidth(q.y)));vec2 c=floor(q),e=fract(q)-.5;float over_=mod(c.x+c.y,2.);weft=(over_>.5?1.-4.*e.x*e.x:1.-4.*e.y*e.y)*f;diffuseColor.rgb*=mix(1.,.62+.62*weft*(.8+.4*hash12(c)),f)*(.96+.08*vnoise(p*90.));thread=(over_>.5?vec2(e.x,0.):vec2(0.,e.y))*f*.9;}
  else{vec2 q=p*620.;float f=1.-smoothstep(.25,.75,max(fwidth(q.x),fwidth(q.y))),a=vnoise(q),b=vnoise(q+vec2(.35,0.)),c=vnoise(q+vec2(0.,.35));thread=vec2(b-a,c-a)*f*.75;roughnessFactor=clamp(roughnessFactor*(.92+.18*vnoise(p*21.)),.05,1.);diffuseColor.rgb*=.97+.06*vnoise(p*40.);}
  diffuseColor.rgb*=.66;}`) // under a roof little of the sky gets in
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(id>8.5)normal=normalize(normal+vec3(thread,0.));`)
    .replace('#include <emissivemap_fragment>',`{vec3 e=vec3(0.),d=diffuseColor.rgb;if(id==1.)e=vec3(1.,.93,.80)*lamp.x*34.;else if(id==2.)e=vec3(1.,.035,.02)*(lamp.y*1.6+lamp.z*13.);else if(id==3.)e=d.g>.5?d*(.05+2.6*lamp.x):vec3(1.,.34,.03)*lamp.w*13.;else if(id==6.)e=vec3(.35,.8,.75)*.35*lamp.x;else if(id==7.)e=vec3(1.,.03,.02)*siren.x*24.;else if(id==8.)e=vec3(.04,.16,1.)*siren.y*30.;totalEmissiveRadiance=e;}`)
   if(dented)crumple(s,u)
  },{SNOWPROOF:'.5'})
 }
 const extend=(m,tag,f)=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);f(s)};m.userData.key+=tag;return m}
 function finish(color,u,model){
  const flake=model==='bus'?0:model==='taxi'?.35:1,paint=extend(paintSkin(color,{flake,dirt:u.grime}),'dent',s=>{crumple(s,u);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 {float bare=smoothstep(.30,.62,vDent*(.65+.7*vnoise(vBody.zy*24.+vBody.x*13.))+.18*step(.93,vnoise(vBody.zy*vec2(5.,70.)))*clamp(vDent*4.,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.22,.21),bare);roughnessFactor=mix(roughnessFactor,.72,bare);metalnessFactor=mix(metalnessFactor,.55,bare);}`)})
  if(model==='bus'){paint.metalness=.02;paint.roughness=.42}else if(model==='taxi')paint.metalness=.05
  if(small){paint.clearcoat=q.name==='low'?0:1;if(q.name==='low')paint.roughness=.22}
  const glass=extend(glassSkin(0x0a1012),'dent',s=>{crumple(s,u);s.uniforms.cabin=u.cabin;s.vertexShader='varying vec3 vPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=position;');s.fragmentShader='varying vec3 vPane;uniform float cabin;\n'+s.fragmentShader.replace('//CABIN','reflectedLight.indirectSpecular*=1.-.93*cabin;reflectedLight.directSpecular*=1.-.93*cabin;').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(wear>.38){vec2 g=vPane.zy*9.+vPane.x*9.,b=floor(g),f=fract(g);float a=9.,c=9.;for(int i=0;i<9;i++){vec2 o=vec2(i%3,i/3)-1.;float d=length(o+hash22(b+o)-f);if(d<a){c=a;a=d;}else c=min(c,d);}float line=(1.-smoothstep(.0,.022,c-a))*smoothstep(.38,.9,wear+vDent*.5)*.75;diffuseColor=mix(diffuseColor,vec4(.75,.8,.82,.9),line);roughnessFactor=mix(roughnessFactor,.6,line);}`)})
  glass.opacity=model==='bus'?.50:.58;glass.side=T.DoubleSide
  return {paint,glass,trim:trim(u,1),rig:trim(u,0),rigPaint:extend(paintSkin(color,{flake,dirt:u.grime}),'rig',()=>{})}
 }
 // A soft dark patch under the body for overcast light, when there is no sun shadow to hold it down.
 const px=new Uint8Array(64*64*4);for(let i=0;i<4096;i++){const x=abs((i%64)-31.5)/31.5,y=abs((i>>6)-31.5)/31.5,f=t=>{t=clamp((1-t)/.5,0,1);return t*t*(3-2*t)};px.set([0,0,0,190*f(x)*f(y)],i*4)}
 const under=new T.DataTexture(px,64,64);under.magFilter=T.LinearFilter;under.needsUpdate=true;const shade=new T.MeshBasicMaterial({map:under,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});shade.userData.key='undershade';const flat=new T.PlaneGeometry(1,1).rotateX(-PI/2)
 function fit(g){
  const {model,color}=g.userData,{info,parts}=models[model],u={lamp:{value:new T.Vector4(0,0,0,0)},dents:{value:Array.from({length:DENTS},()=>new T.Vector4(0,0,0,0))},push:{value:Array.from({length:DENTS},()=>new T.Vector4(0,0,0,0))},wear:{value:0},grime:{value:.38},cabin:{value:0},siren:{value:new T.Vector2(0,0)}},mats=finish(color,u,model),root=new T.Group(),levels=[[],[],[]]
  for(const o of [...g.children])if(!o.userData.keep)g.remove(o)
  g.add(root);const skins=[],put=(host,part,rig,set)=>{for(const [k,list] of Object.entries(parts[part]||{}))list.forEach((geo,l)=>{const m=new T.Mesh(geo,k==='glass'?mats.glass:k==='paint'?rig?mats.rigPaint:mats.paint:rig?mats.rig:mats.trim);m.castShadow=k!=='glass';m.receiveShadow=true;m.set=set;m.visible=l===1&&(!set||set==='shut');m.renderOrder=k==='glass'?2:0;host.add(m);levels[l].push(m);if(FRONT[model]&&(part==='body'||part==='shut'))skins.push({m,geo,k})})}
  if(parts.shut)put(root,'shut',false,'shut');else put(root,'body');const hinges=[],angle=[0,0]
  function hinge(){if(hinges.length)return;put(root,'body',false,'split');info.doors.forEach((at,k)=>{const h=new T.Group(),o=new T.Group();h.position.set(...at);o.position.set(...at).multiplyScalar(-1);h.add(o);root.add(h);put(o,'door'+k,false,'split');hinges.push(h)})}
  const show=()=>{levels.forEach((L,l)=>L.forEach(m=>m.visible=(m.every||l===B.level)&&(!m.set||(m.set==='lid'?B.lid>0:m.set===(B.ajar?'split':'shut')))));for(const s of skins){const g=s.k==='trim'&&blades?still(s.geo)[1]:s.geo;s.m.geometry=!(B.lid>0)?g:s.k==='paint'?panel(s.geo)[1]:lined(g)}}
  const F=FRONT[model]
  // Outline of the bonnet: nose, cowl, both wings and the lower edge.
  const edges=F&&(()=>{const [W,L,A,,belt]=F,zf=-L*.93,zm=-(A+.10),zb=-(A+.035)
   // The wings are cut once for each side, so a triangle over the middle line is still cut straight.
   const wing=(e,f)=>(x,y,z)=>{const [x0,z0,x1,z1]=f;return (x0+(x1-x0)*(z-z0)/(z1-z0))-e*x}
   const a=[W*.53,zf,W*.80,zm],b=[W*.80,zm,W*.58,zb];return [(x,y,z)=>z-zf,(x,y,z)=>zb-z,(x,y)=>y-(belt-.36),...[-1,1].flatMap(e=>[wing(e,a),wing(e,b)])]})()
  const lifted=new WeakMap(),panel=geo=>{if(!lids.has(geo))lids.set(geo,cut(geo,edges,true));return lids.get(geo)}
  // Liner sheets hang under the paint in the trim and the glass. They go while the bonnet is up.
  const lined=geo=>{if(!lifted.has(geo))lifted.set(geo,cut(geo,[...edges.slice(0,2),(x,y)=>y-(F[4]-.6),...edges.slice(3)])[1]);return lifted.get(geo)}
  // The modelled wipers are fixed to the car. They are taken out of the trim once the moving pair is fitted.
  const lean=F&&T.MathUtils.clamp(Math.atan2(F[2]-F[3],F[5]-F[4]),.2,1.3),onGlass=(x,y,z)=>{const t=(y-F[4])/(F[5]-F[4]),q=z+F[2]-(F[2]-F[3])*max(0,t);return abs(x)<.66&&y>F[4]-.03&&y<F[4]+.13&&q>-.075&&q<.035+.06*abs(x)*abs(x)}
  const still=geo=>{if(!lids.has(geo))lids.set(geo,part(geo,onGlass));return lids.get(geo)}
  let hood=null,strut=null,blades=null
  function bonnet(){
   const [W,L,A,,belt]=F,y=belt-.045,at=V(0,y,-(A+.055));hood=new T.Group();const o=new T.Group();hood.position.copy(at);o.position.copy(at).multiplyScalar(-1);hood.add(o);root.add(hood)
   for(const [k,list] of Object.entries(parts.body))if(k==='paint')list.forEach((geo,l)=>{const g=panel(geo)[0];for(const inner of [false,true]){const m=new T.Mesh(g,inner?UNDERSIDE:mats.paint);m.castShadow=!inner;m.set='lid';m.visible=false;o.add(m);levels[l].push(m)}})
   const well=new T.Mesh(bay(W*.74,-(A+.10),-L*.925,belt-.075,model==='ev'),METAL);well.receiveShadow=true;well.set='lid';well.every=true;root.add(well);levels[0].push(well)
   strut=new T.Mesh(new T.CylinderGeometry(.008,.008,1,7),METAL);strut.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(strut.geometry.attributes.position.count*3).fill(.55),3));strut.foot=V(W*.56,belt-.16,-L*.90);strut.head=V(W*.50,-.05,-.82*(L*.93-A-.055));strut.visible=false;root.add(strut)
  }
  function wipers(){
   blades=new T.Group();blades.position.set(0,F[4]+.012,-F[2]+.01);blades.rotation.x=lean;blades.arms=[-.50,.04].map(x=>{const arm=new T.Group();arm.position.set(x,.03,-.035-.05*(1-abs(x)*1.4)*0);const a=new T.Mesh(new T.BoxGeometry(.30,.014,.012).translate(.15,0,-.012),DARK),b=new T.Mesh(new T.BoxGeometry(.46,.010,.022).translate(.29,.02,.004),DARK);arm.add(a,b);blades.add(arm);return arm});root.add(blades);show()
  }
  const patch=new T.Mesh(flat,shade);patch.scale.set(info.half[0]*(info.kind==='bike'?1.5:2.5),1,info.half[1]*(info.kind==='bike'?2.1:2.35));patch.position.y=.022;patch.renderOrder=1;g.add(patch)
  const wheels=info.wheels.map((w,i)=>{const hub=new T.Group(),turn=new T.Group();hub.position.set(...w.at);hub.add(turn);put(turn,'wheel'+(w.mesh??i),true);root.add(hub);return {hub,turn,r:w.r,at:w.at}})
  let fork=null,axis=null,wheelRim=null
  if(info.fork){fork=new T.Group();fork.position.set(...info.fork.at);root.add(fork);put(fork,'fork',true);axis=V(0,cos(info.fork.rake),sin(info.fork.rake));fork.add(wheels[0].hub);wheels[0].hub.position.sub(fork.position)}
  if(info.steer){const tilt=new T.Group();tilt.position.set(...info.steer.at);tilt.rotation.x=-info.steer.tilt;wheelRim=new T.Group();tilt.add(wheelRim);put(wheelRim,'steer',true);root.add(tilt)}
  const hands=[[0,0,0],[0,0,0]],tmp=V(),Q=new T.Quaternion();let count=0,roll=0,blink=0,smooth=0
  const B={lid:0,bonnet(k){if(!F||k===B.lid)return;if(!hood)bonnet();const was=B.lid>0;B.lid=k;const e=k*k*(3-2*k);hood.rotation.x=1.02*e;if(was!==k>0)show();strut.visible=k>.92;if(strut.visible){const h=strut.head.clone().applyAxisAngle(V(1,0,0),hood.rotation.x).add(hood.position),d=h.clone().sub(strut.foot);strut.scale.y=d.length();strut.position.copy(strut.foot).addScaledVector(d,.5);strut.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}},
   // Blades sweep while `t` runs and finish their stroke before they park.
   wipe(t,dt=0){if(!F)return;if(t==null&&!blades)return;if(!blades)wipers();if(t==null){if(!B.sweep)return;B.phase+=dt*4;if(B.sweep<.03)B.sweep=0;else B.sweep=(1-cos(B.phase))/2}else{B.phase=t;B.sweep=max(.001,(1-cos(t))/2)}for(const a of blades.arms)a.rotation.z=B.sweep*1.62},
   // Gloss, metallic or matt paint, and film on the windows.
   dress(c={}){const f=c.finish|0,t=c.tint|0;if(f===B.finish&&t===B.tint)return;B.finish=f;B.tint=t;for(const m of [mats.paint,mats.rigPaint]){const o=m.userData.own??={r:m.roughness,m:m.metalness,c:m.clearcoat,k:m.clearcoatRoughness};m.roughness=f===2?.78:f===1?.30:o.r;m.metalness=f===2?.08:f===1?.68:o.m;m.clearcoat=o.c&&(f===2?.18:o.c);m.clearcoatRoughness=f===2?.62:o.k}
    const o=mats.glass.userData.own??={o:mats.glass.opacity};mats.glass.opacity=[o.o,Math.max(o.o,.76),Math.max(o.o,.90)][t]},
   phase:0,sweep:0,info,root,model,wheels,mats,lamp:u.lamp.value,level:1,head:0,
   get seat(){return info},
   lod(d,scale=1){const k=(small?1:0)+0,l=max(k,d<15*scale?0:d<50*scale?1:2);if(l===B.level)return;B.level=l;show()},
   ajar:false,door(k,a){if(!info.doors)return;angle[k]=a;const open=angle[0]>.002||angle[1]>.002;if(open){hinge();hinges.forEach((h,i)=>h.rotation.y=(i?-1:1)*angle[i])}if(open!==B.ajar){B.ajar=open;show()}},siren(r,b){u.siren.value.set(r,b)},
   // steer: road wheel angle; spins: metres rolled front and rear; travel: spring movement per wheel; lift: how far the body sits off its rest height
   pose({steer=0,spin=[0,0],travel=null},dt=0){
    if(info.kind==='bike'){patch.rotation.z=-g.rotation.z;patch.visible=Math.abs(g.rotation.z)<.9}
    smooth+=(steer-smooth)*(dt?1-Math.exp(-dt*18):1)
    wheels.forEach((w,i)=>{const front=info.kind==='bike'?i===0:i<2;w.turn.rotation.x=-(spin[front?0:1]/w.r);if(front&&!fork)w.hub.rotation.y=-smooth;if(travel&&!fork)w.hub.position.y=w.at[1]+clamp(travel[i]||0,-.09,.09)})
    if(fork)fork.quaternion.setFromAxisAngle(axis,-smooth);if(wheelRim)wheelRim.rotation.z=-smooth*5.2
   },
   grips(){
    if(fork)for(let k=0;k<2;k++){tmp.fromArray(info.grips[k]).applyQuaternion(fork.quaternion).add(fork.position);tmp.toArray(hands[k])}
    else{const s=info.steer,t=clamp(smooth*5.2,-1.15,1.15);for(let k=0;k<2;k++){const a=(k?.22:PI-.22)-t;hands[k][0]=s.at[0]+cos(a)*s.r;hands[k][1]=s.at[1]+cos(s.tilt)*sin(a)*s.r+.012;hands[k][2]=s.at[2]-sin(s.tilt)*sin(a)*s.r+.02}}
    return hands
   },
   lights(night,brake=0,left=false,right=false,time=0){B.head=night;const l=u.lamp.value;l.x=night;l.y=night;l.z=brake>.05?1:0;l.w=(left||right)&&time%.8<.42?1:0},
   dent(at,dir,power){const i=count++%DENTS,d=u.dents.value[i],p=u.push.value[i],k=min(1,power/45);d.set(at.x,at.y,at.z,(info.kind==='bike'?.35:.55)+k*(info.kind==='bike'?.3:.75));p.set(dir.x,dir.y-.05,dir.z,1).multiplyScalar((info.kind==='bike'?.06:.09)+k*(info.kind==='bike'?.10:.24));p.w=.25+k*.75},
   wear(x){u.wear.value=x},grime(x){u.grime.value=.12+x*.8},
   cabin(x){u.cabin.value=x}, // seen from a seat, the panes mirror the dim inside and not the sky

   seatFor(o={}){return Object.assign(o,{bike:info.kind==='bike',hip:info.hip,hands:B.grips(),feet:info.feet,drop:0})},
   dispose(){for(const m of Object.values(mats))m.dispose()}
  }
  // Drivers sit on the right; the middle of the group is the middle of the car.
  g.userData.body=B;g.userData.seat=true;B.dress(g.userData.c||undefined);return B
 }
 return {fit,models}
}
