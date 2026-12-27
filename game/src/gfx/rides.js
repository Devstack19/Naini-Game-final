// Modelled vehicles: clearcoat paint, glazed cabins, working lamps, steering, turning wheels on their springs,
// crumple zones drawn in the vertex shader, and the anchor points that hold a driver or rider.
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {paintSkin,glassSkin} from './skins.js'
import {U,recipe} from './core.js'
const {sin,cos,min,max,PI,abs}=Math,clamp=(v,a,b)=>max(a,min(b,v)),DENTS=6,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const NAMES=['suv','taxi','sedan','bus','bike','scooter','police','erick','pickup']
export async function loadRides(stage){
 const q=stage.q,small=q.name==='low'||q.name==='medium',loader=new GLTFLoader(),models={}
 await Promise.all(NAMES.map(async n=>{
  const g=(await loader.loadAsync(`ride-${n}.glb`)).scene,m={parts:{},info:null};g.traverse(o=>{
   if(o.userData.ride)m.info=JSON.parse(o.userData.ride)
   const k=o.isMesh&&/^(body|steer|fork|wheel\d|door\d)(paint|trim|glass)(\d)/.exec(o.name);if(k){const a=o.geometry.attributes;a.surf=a._surf||a._SURF;delete a._surf;delete a._SURF;delete a.uv;o.geometry.computeBoundingSphere();((m.parts[k[1]]??={})[k[2]]??=[])[+k[3]]=o.geometry}
  });models[n]=m
  // With the doors shut a car is one body; the hinged pieces only take over while a door is moving.
  if(m.parts.door0){m.parts.shut={};for(const k of Object.keys(m.parts.body))m.parts.shut[k]=m.parts.body[k].map((g,l)=>{const j=mergeGeometries([g,m.parts.door0[k]?.[l],m.parts.door1[k]?.[l]].filter(Boolean));j.computeBoundingSphere();return j})}
 }))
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
 float id=floor(vSurf.z+.5);{float dust=${dented?'smoothstep(.55,.12,vAt.y+vnoise(vAt.xz*7.)*.2)*.45':'.10+.16*vnoise(vAt.zy*9.)'}*step(id,.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.165,.125),dust);roughnessFactor=mix(roughnessFactor,.92,dust);metalnessFactor*=1.-dust;}`)
    .replace('#include <emissivemap_fragment>',`{vec3 e=vec3(0.),d=diffuseColor.rgb;if(id==1.)e=vec3(1.,.93,.80)*lamp.x*34.;else if(id==2.)e=vec3(1.,.035,.02)*(lamp.y*1.6+lamp.z*13.);else if(id==3.)e=d.g>.5?d*(.05+2.6*lamp.x):vec3(1.,.34,.03)*lamp.w*13.;else if(id==6.)e=vec3(.35,.8,.75)*.35*lamp.x;else if(id==7.)e=vec3(1.,.03,.02)*siren.x*24.;else if(id==8.)e=vec3(.04,.16,1.)*siren.y*30.;totalEmissiveRadiance=e;}`)
   if(dented)crumple(s,u)
  },{SNOWPROOF:'.5'})
 }
 const extend=(m,tag,f)=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);f(s)};m.userData.key+=tag;return m}
 function finish(color,u,model){
  const flake=model==='bus'?0:model==='taxi'?.35:1,paint=extend(paintSkin(color,{flake,dirt:.38}),'dent',s=>{crumple(s,u);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 {float bare=smoothstep(.30,.62,vDent*(.65+.7*vnoise(vBody.zy*24.+vBody.x*13.))+.18*step(.93,vnoise(vBody.zy*vec2(5.,70.)))*clamp(vDent*4.,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.22,.21),bare);roughnessFactor=mix(roughnessFactor,.72,bare);metalnessFactor=mix(metalnessFactor,.55,bare);}`)})
  if(model==='bus'){paint.metalness=.02;paint.roughness=.42}else if(model==='taxi')paint.metalness=.05
  if(small){paint.clearcoat=q.name==='low'?0:1;if(q.name==='low')paint.roughness=.22}
  const glass=extend(glassSkin(0x0a1012),'dent',s=>{crumple(s,u);s.vertexShader='varying vec3 vPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=position;');s.fragmentShader='varying vec3 vPane;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(wear>.38){vec2 g=vPane.zy*9.+vPane.x*9.,b=floor(g),f=fract(g);float a=9.,c=9.;for(int i=0;i<9;i++){vec2 o=vec2(i%3,i/3)-1.;float d=length(o+hash22(b+o)-f);if(d<a){c=a;a=d;}else c=min(c,d);}float line=(1.-smoothstep(.0,.022,c-a))*smoothstep(.38,.9,wear+vDent*.5)*.75;diffuseColor=mix(diffuseColor,vec4(.75,.8,.82,.9),line);roughnessFactor=mix(roughnessFactor,.6,line);}`)})
  glass.opacity=model==='bus'?.50:.58;glass.side=T.DoubleSide
  return {paint,glass,trim:trim(u,1),rig:trim(u,0),rigPaint:extend(paintSkin(color,{flake,dirt:.3}),'rig',()=>{})}
 }
 // A soft dark patch under the body for overcast light, when there is no sun shadow to hold it down.
 const px=new Uint8Array(64*64*4);for(let i=0;i<4096;i++){const x=abs((i%64)-31.5)/31.5,y=abs((i>>6)-31.5)/31.5,f=t=>{t=clamp((1-t)/.5,0,1);return t*t*(3-2*t)};px.set([0,0,0,190*f(x)*f(y)],i*4)}
 const under=new T.DataTexture(px,64,64);under.magFilter=T.LinearFilter;under.needsUpdate=true;const shade=new T.MeshBasicMaterial({map:under,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});shade.userData.key='undershade';const flat=new T.PlaneGeometry(1,1).rotateX(-PI/2)
 function fit(g){
  const {model,color}=g.userData,{info,parts}=models[model],u={lamp:{value:new T.Vector4(0,0,0,0)},dents:{value:Array.from({length:DENTS},()=>new T.Vector4(0,0,0,0))},push:{value:Array.from({length:DENTS},()=>new T.Vector4(0,0,0,0))},wear:{value:0},siren:{value:new T.Vector2(0,0)}},mats=finish(color,u,model),root=new T.Group(),levels=[[],[],[]]
  for(const o of [...g.children])if(!o.userData.keep)g.remove(o)
  g.add(root);const put=(host,part,rig,set)=>{for(const [k,list] of Object.entries(parts[part]||{}))list.forEach((geo,l)=>{const m=new T.Mesh(geo,k==='glass'?mats.glass:k==='paint'?rig?mats.rigPaint:mats.paint:rig?mats.rig:mats.trim);m.castShadow=k!=='glass';m.receiveShadow=true;m.set=set;m.visible=l===1&&(!set||set==='shut');m.renderOrder=k==='glass'?2:0;host.add(m);levels[l].push(m)})}
  if(parts.shut)put(root,'shut',false,'shut');else put(root,'body');const hinges=[],angle=[0,0]
  function hinge(){if(hinges.length)return;put(root,'body',false,'split');info.doors.forEach((at,k)=>{const h=new T.Group(),o=new T.Group();h.position.set(...at);o.position.set(...at).multiplyScalar(-1);h.add(o);root.add(h);put(o,'door'+k,false,'split');hinges.push(h)})}
  const show=()=>levels.forEach((L,l)=>L.forEach(m=>m.visible=l===B.level&&(!m.set||m.set===(B.ajar?'split':'shut'))))
  const patch=new T.Mesh(flat,shade);patch.scale.set(info.half[0]*(info.kind==='bike'?1.5:2.5),1,info.half[1]*(info.kind==='bike'?2.1:2.35));patch.position.y=.022;patch.renderOrder=1;g.add(patch)
  const wheels=info.wheels.map((w,i)=>{const hub=new T.Group(),turn=new T.Group();hub.position.set(...w.at);hub.add(turn);put(turn,'wheel'+(w.mesh??i),true);root.add(hub);return {hub,turn,r:w.r,at:w.at}})
  let fork=null,axis=null,wheelRim=null
  if(info.fork){fork=new T.Group();fork.position.set(...info.fork.at);root.add(fork);put(fork,'fork',true);axis=V(0,cos(info.fork.rake),sin(info.fork.rake));fork.add(wheels[0].hub);wheels[0].hub.position.sub(fork.position)}
  if(info.steer){const tilt=new T.Group();tilt.position.set(...info.steer.at);tilt.rotation.x=-info.steer.tilt;wheelRim=new T.Group();tilt.add(wheelRim);put(wheelRim,'steer',true);root.add(tilt)}
  const hands=[[0,0,0],[0,0,0]],tmp=V(),Q=new T.Quaternion();let count=0,roll=0,blink=0,smooth=0
  const B={info,root,model,wheels,mats,lamp:u.lamp.value,level:1,head:0,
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
   wear(x){u.wear.value=x},
   seatFor(o={}){return Object.assign(o,{bike:info.kind==='bike',hip:info.hip,hands:B.grips(),feet:info.feet,drop:0})},
   dispose(){for(const m of Object.values(mats))m.dispose()}
  }
  // Drivers sit on the right; the middle of the group is the middle of the car.
  g.userData.body=B;g.userData.seat=true;return B
 }
 return {fit,models}
}
