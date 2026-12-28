// A small room of its own with a figure or a thing in it, drawn into a picture on the page: the face on a video call,
// the person on the profile page, the thing turned over in the backpack. The town is not in it and it leaves no mark on the town.
import * as T from 'three'
import {U} from './core.js'
const {min,max,pow,floor}=Math
// Half floats straight to what the page shows: the same soft shoulder for every channel.
let TONE=null
const tone=()=>{if(TONE)return TONE;TONE=new Uint8Array(65536);for(let i=0;i<65536;i++){let c=T.DataUtils.fromHalfFloat(i);if(!(c>0)){TONE[i]=0;continue}c=min(c,60);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=min(1,max(0,c));TONE[i]=255*(c<=.0031308?12.92*c:1.055*pow(c,1/2.4)-.055)+.5}return TONE}
// What the shaders of the town share is put to sleep for one picture.
export const quiet=run=>{const S={},set=(k,v)=>{S[k]=U[k].value;U[k].value=v};for(const k of ['gRoomOn','gWet','gPool','gSnow','gMirrorOn','gProbeOn','gNight','gCloud'])set(k,0);set('gEnv',.62);const w=U.gCoverBox.value.w,f=U.gFog.value.clone(),L=U.gLampColor.value.map(v=>v.w),C=U.gLampColor.value.map(v=>v.clone());U.gCoverBox.value.w=0;U.gFog.value.set(0,.012,0,0);U.gLampColor.value.forEach(v=>v.set(0,0,0,0));try{run()}finally{for(const k in S)U[k].value=S[k];U.gCoverBox.value.w=w;U.gFog.value.copy(f);U.gLampColor.value.forEach((v,i)=>v.copy(C[i]))}}
export function createPortrait(renderer,cast){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,.75,.02,12),key=new T.DirectionalLight(0xfff1dc,1.7),fill=new T.DirectionalLight(0xbcd3e6,.35),rim=new T.DirectionalLight(0xffffff,1.5),sky=new T.HemisphereLight(0xdfe8ee,0xa8957c,.12)
 key.position.set(-1.6,2.2,-2.4);fill.position.set(2.2,1,-1.6);rim.position.set(.8,2.2,2.4);scene.add(key,fill,rim,sky,key.target,fill.target,rim.target)
 // The town's surfaces expect air and a sky around them: thin air, and a plain studio with a window of light.
 scene.fog=new T.Fog(0xffffff,1,1e4);{const room=new T.Scene(),side=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};side([.62,.62,.60],0,0,8,20,20);side([.70,.72,.76],0,0,-8,20,20);side([.55,.58,.62],8,0,0,20,20);side([.62,.60,.56],-8,0,0,20,20);side([1.1,1.1,1.1],0,8,.01,20,20);side([.34,.32,.29],0,-8,.01,20,20);side([5,4.8,4.4],-4,4,-6,3.4,5);side([2.6,2.9,3.3],6,2,-3,1.6,6)
  const g=new T.PMREMGenerator(renderer);scene.environment=g.fromScene(room,.02).texture;g.dispose()}
 const who=new Map(),stand=new T.Group();scene.add(stand);let rt=null,bytes=null,image=null,shown=null,last=0
 function person(name,tint){
  const k=name+'/'+(tint??'');let p=who.get(k);if(p){who.delete(k);who.set(k,p);return p}
  if(who.size>4){const [old,q]=who.entries().next().value;stand.remove(q.g);q.a.lods[0].skeleton.dispose?.();who.delete(old)}
  const g=new T.Group();stand.add(g);const a=cast.actor(g,name,tint??null,{floorAt:()=>0,hits:()=>false,shove(){}});a.mood.level=true;a.mood.still=true;p={g,a};who.set(k,p);return p
 }
 // cv: a 2D canvas. o: {name,tint,thing,turn,near,mood,back,gap}, and rig(actor), frame {from,at,fov} for a closer look at what somebody does.
 function draw(cv,o,now=performance.now()){
  if(!cv?.getContext||now-last<(o.gap??70))return false;const dt=min(.1,(now-last)/1000);last=now;const W=cv.width,H=cv.height
  if(!rt||rt.width!==W||rt.height!==H){rt?.dispose();rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});bytes=new Uint16Array(W*H*4);image=new ImageData(W,H)}
  if(shown&&shown!==o.thing){scene.remove(shown);shown=null}
  for(const p of who.values())p.g.visible=false;cam.aspect=W/H
  if(o.thing){if(!shown){shown=o.thing;scene.add(shown)}shown.visible=true;const s=o.size||.4;cam.fov=26;cam.position.set(0,s*.55,-s*2.9);cam.lookAt(0,0,0);shown.rotation.set(0,o.turn||0,0)}
  else{const p=person(o.name,o.tint),h=p.a.f.eye.y;Object.assign(p.a.mood,{talk:false,look:null,hands:null},o.mood);p.g.visible=true;p.g.rotation.y=o.turn||0;p.a.lod(0,1);if(!p.a.lods[0].visible)return false
   if(o.near){cam.fov=34;cam.position.set(.05,h+.01+(o.sway||0),-.72);cam.lookAt(0,h-.055,0);const v=cam.position.clone();p.a.mood.look=o.away?null:v}else{cam.fov=24;cam.position.set(0,h*.62,-4.6);cam.lookAt(0,h*.54,0)}
   if(o.frame){cam.fov=o.frame.fov||24;cam.position.set(...o.frame.from);cam.lookAt(...o.frame.at)}o.rig?.(p.a,dt);scene.updateMatrixWorld(true);if(!o.held)p.a.update(dt)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const auto=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget(),col=renderer.getClearColor(new T.Color()),al=renderer.getClearAlpha()
  renderer.shadowMap.autoUpdate=false;quiet(()=>{renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam)});renderer.readRenderTargetPixels(rt,0,0,W,H,bytes);renderer.setRenderTarget(old);renderer.setClearColor(col,al);renderer.shadowMap.autoUpdate=auto
  const t=tone(),d=image.data,one=15360;for(let y=0;y<H;y++)for(let x=0,i=y*W*4,j=(H-1-y)*W*4;x<W;x++,i+=4,j+=4){const a=bytes[j+3];if(a>=one){d[i]=t[bytes[j]];d[i+1]=t[bytes[j+1]];d[i+2]=t[bytes[j+2]];d[i+3]=255}else if(!a)d[i+3]=0;else{const f=T.DataUtils.fromHalfFloat(a),q=n=>t[T.DataUtils.toHalfFloat(min(60,T.DataUtils.fromHalfFloat(bytes[j+n])/f))];d[i]=q(0);d[i+1]=q(1);d[i+2]=q(2);d[i+3]=f*255}}
  const g=cv.getContext('2d');pad.width=W;pad.height=H;pad.getContext('2d').putImageData(image,0,0);g.clearRect(0,0,W,H);o.back?.(g,W,H);g.drawImage(pad,0,0);o.front?.(g,W,H);return true
 }
 const pad=document.createElement('canvas')
 return {draw,forget(){if(shown){scene.remove(shown);shown=null}}}
}
