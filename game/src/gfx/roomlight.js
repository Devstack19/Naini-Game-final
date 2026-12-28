// Light inside furnished rooms, worked out beforehand by Blender Cycles (tools/bake.cjs, tools/blender/bake.py).
// Every room has two pictures of the light on its floors, walls and ceilings and two coarse grids of light for
// everything else that stands or walks in it: one for the daylight that comes in, one for its own lamps.
// The game mixes the two by the hour, the weather and whether the lamps are on.
import * as T from 'three'
import baked from '../lights.json'
import {U} from './core.js'
const dot=(d=0)=>{const t=new T.DataTexture(new Uint8Array([d,d,d,255]),1,1);t.needsUpdate=true;return t},none=dot()
const empty=(()=>{const t=new T.Data3DTexture(new Uint8Array(24).fill(0),1,1,6);t.format=T.RGBAFormat;t.needsUpdate=true;return t})()
Object.assign(U.gRoomVol,{value:empty});U.gRoomDay_.value=none;U.gRoomLamp_.value=none
const hold=new Map(),V=new T.Vector3()
async function fetch_(id){
 const info=baked[id],[bin,...pics]=await Promise.all([fetch(`light-${id}.bin`).then(r=>r.arrayBuffer()),...['a','b'].map(async k=>{const b=await createImageBitmap(await (await fetch(`light-${id}-${k}.jpg`)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'flipY'}),t=new T.Texture(b);t.flipY=false;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})])
 const [x,y,z]=info.n,d=new Uint8Array(bin),n=x*y*z*6,data=new Uint8Array(n*4),vol=new T.Data3DTexture(data,x,y,z*6);vol.format=T.RGBAFormat;vol.minFilter=vol.magFilter=T.LinearFilter;vol.unpackAlignment=1
 return {info,vol,data,day:d.subarray(0,n*3),lamp:d.subarray(n*3,n*6),pics,n,mixed:null}
}
export function createRoomLight(q){
 let now=null,lampOn=1;const day=new T.Vector3(),lamp=new T.Vector3(),sum=new T.Vector3()
 // The two grids are mixed here, on the processor, whenever the light has changed enough to be seen.
 function mix(h){
  const a=h.info.day,b=h.info.lamp,key=[day.x,day.y,day.z,lamp.x].map(v=>Math.round(Math.log2(v+1e-4)*14)).join();if(h.mixed===key)return;h.mixed=key
  const A=day.toArray().map(v=>v*a),B=lamp.toArray().map(v=>v*b),top=Math.max(...A)+Math.max(...B),D=h.data;h.top=top
  for(let i=0;i<h.n;i++)for(let c=0;c<3;c++){const p=h.day[i*3+c]/255,s=h.lamp[i*3+c]/255;D[i*4+c]=Math.sqrt((p*p*A[c]+s*s*B[c])/top)*255}
  h.vol.needsUpdate=true
 }
 // A house drawn by the player has no pictures from Blender. Its grid is reckoned in the game and lent here.
 const grid=(L,n,tint=[1,1,1])=>{let top=1e-4;for(const v of L)top=Math.max(top,v);const o=new Uint8Array(n*3);for(let i=0;i<n*3;i++)o[i]=Math.sqrt(L[i/3|0]/top*tint[i%3])*255;return [o,top]}
 function lend(id,L){
  const was=hold.get(id);if(was?.vol)was.vol.dispose();const [x,y,z]=L.n,n=x*y*z*6,data=new Uint8Array(n*4),vol=new T.Data3DTexture(data,x,y,z*6);vol.format=T.RGBAFormat;vol.minFilter=vol.magFilter=T.LinearFilter;vol.unpackAlignment=1
  const [day,a]=grid(L.day,n),[lamp,b]=grid(L.lamp,n,[1,.81,.57]);hold.set(id,{own:true,ok:true,vol,data,day,lamp,pics:[none,none],n,mixed:null,info:{n:L.n,day:a,lamp:b*1.5,dayMap:0,lampMap:0}})
 }
 return {lend,uniforms:U,
  get room(){return now?.r||null},get on(){return U.gRoomOn.value>.5},has:id=>!!baked[id],hash:id=>baked[id]?.hash,
  // The nearest baked room that is close enough to look into. `box` is {id,f,u,W,H,D,y}.
  update(rooms,eye,{lit=()=>1,dt=.016}={}){
   let best=null,far=17;for(const r of rooms){const b=r.box;if(!b||!(baked[b.id]||b.own&&hold.has(b.id))||!r.built)continue;const [u,v_]=b.f.in(eye.x,eye.z),v=v_-(b.v0||0),d=Math.hypot(Math.max(0,Math.abs(u-b.u)-b.W/2),Math.max(0,-v,v-b.D),Math.max(0,b.y-1-eye.y,eye.y-b.y-b.H));if(d<far&&(!b.own||b.own(u,v_))){far=d;best=r}}
   if(!best){U.gRoomOn.value=0;now=null;return}
   const id=best.box.id;let h=hold.get(id);if(!h){h={};hold.set(id,h);fetch_(id).then(v=>Object.assign(h,v,{ok:true}),e=>console.error(e));if(hold.size>4)for(const [k,o] of hold)if(k!==id&&o.ok&&!o.own&&hold.size>3){o.vol.dispose();o.pics.forEach(t=>t.dispose());hold.delete(k)}}
   if(!h.ok){if(now?.r!==best)U.gRoomOn.value=0;return}
   const b=best.box,want=lit(b.id),jump=now?.r!==best;lampOn=jump?want:lampOn+(want-lampOn)*(1-Math.exp(-dt*9));now={r:best}
   // Daylight: the sky's own colour, and what the sun throws back off the street when it faces the windows.
   const s=U.gSun.value,face=Math.max(0,s.x*Math.sin(b.f.ang)+s.z*Math.cos(b.f.ang)),up=Math.max(0,s.y);day.copy(U.gHaze.value).multiplyScalar(3.4).addScaledVector(U.gSunColor.value,.085*up+.15*face*Math.min(1,up*6))
   // By day half the lamps are off and the eye is set for the window.
   lamp.setScalar(1.05*lampOn*(1-.72*Math.min(1,up*4)));mix(h)
   const c=Math.cos(b.f.ang),k=Math.sin(b.f.ang),[ox,oz]=b.f.out(b.u,b.v0||0);U.gRoomAt.value.set(ox,b.y,oz,1);U.gRoomTurn.value.set(c,k);U.gRoomSize.value.set(b.W,b.H,b.D);U.gRoomN.value.set(...h.info.n)
   U.gRoomVol.value=h.vol;U.gRoomTop.value=h.top;U.gRoomDay_.value=h.pics[0];U.gRoomLamp_.value=h.pics[1];U.gRoomDay.value.copy(day).multiplyScalar(h.info.dayMap);U.gRoomLamp.value.copy(lamp).multiplyScalar(h.info.lampMap);U.gRoomGlow.value=lampOn;U.gRoomOn.value=1
  }
 }
}
