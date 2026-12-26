// The photoscanned material library: twenty CC0 surface scans in two texture arrays.
// Colour array: albedo + height. Normal array: normal x, normal y, roughness, occlusion.
import * as T from 'three'
import index from '../library.json'
import {U,recipe} from './core.js'
export const LAYER=Object.fromEntries(index.layers.map((l,i)=>[l.name,i]))
export const SIZE=index.layers.map(l=>l.size)
const count=index.layers.length
export async function loadLibrary(renderer,cell=1024){
 const size=Math.min(cell,index.cell),read=async name=>{
  const image=await createImageBitmap(await (await fetch(name)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true})
  return i=>{g.drawImage(image,i%index.cols*index.cell,Math.floor(i/index.cols)*index.cell,index.cell,index.cell,0,0,size,size);return g.getImageData(0,0,size,size).data}
 }
 const [color,normal,height]=await Promise.all(['library-color.jpg','library-normal.jpg','library-height.jpg'].map(read))
 const A=new Uint8Array(size*size*4*count),B=new Uint8Array(size*size*4*count)
 for(let i=0;i<count;i++){
  const c=color(i),n=normal(i),h=height(i),o=i*size*size*4
  for(let k=0;k<size*size*4;k+=4){A[o+k]=c[k];A[o+k+1]=c[k+1];A[o+k+2]=c[k+2];A[o+k+3]=h[k];B[o+k]=n[k];B[o+k+1]=n[k+1];B[o+k+2]=n[k+2];B[o+k+3]=h[k+1]}
  if(i%3===2)await new Promise(r=>setTimeout(r))
 }
 const make=(d,srgb)=>{const t=new T.DataArrayTexture(d,size,size,count);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
 U.gLibColor.value=make(A,true);U.gLibNormal.value=make(B,false)
 return U
}
const neutral=index.layers.map(l=>l.tint)
export const LIB=/* glsl */`
#ifndef LIB_PARS
#define LIB_PARS
uniform highp sampler2DArray gLibColor,gLibNormal;
const float LIB_SIZE[${count}]=float[${count}](${SIZE.map(s=>s.toFixed(2)).join()});
struct Surf{vec3 color;float height;vec2 n;float rough;float ao;};
Surf libAt(float layer,vec2 uv,vec2 dx,vec2 dy){vec4 a=textureGrad(gLibColor,vec3(uv,layer),dx,dy),b=textureGrad(gLibNormal,vec3(uv,layer),dx,dy);return Surf(a.rgb,a.a,b.xy*2.-1.,b.z,b.w);}
Surf blend(Surf a,Surf b,float k){return Surf(mix(a.color,b.color,k),mix(a.height,b.height,k),mix(a.n,b.n,k),mix(a.rough,b.rough,k),mix(a.ao,b.ao,k));}
// Height-aware blend, so gravel fills the gaps between leaves instead of fading through them.
Surf over(Surf a,Surf b,float k){float w=1.-abs(k*2.-1.);return blend(a,b,smoothstep(.2,.8,k+(b.height-a.height)*.7*w));}
Surf lib(float layer,vec2 metres){vec2 uv=metres/LIB_SIZE[int(layer+.5)];return libAt(layer,uv,dFdx(uv),dFdy(uv));}
// Breaks up repetition: two shifted copies are mixed by large soft patches, so no tile grid shows.
Surf libFree(float layer,vec2 metres){
 vec2 uv=metres/LIB_SIZE[int(layer+.5)],dx=dFdx(uv),dy=dFdy(uv);float k=vnoise(uv*.37)*8.,i=floor(k),f=fract(k);
 vec2 a=sin(vec2(3.,7.)*i)*.5,b=sin(vec2(3.,7.)*(i+1.))*.5;Surf p=libAt(layer,uv+a,dx,dy),q=libAt(layer,uv+b,dx,dy);
 return blend(p,q,smoothstep(.2,.8,f-.1*dot(p.color-q.color,vec3(1.))));
}
// Tangent-space detail on any uv, without stored tangents.
vec3 bend(vec3 nrm,vec3 pos,vec2 uv,vec2 d){vec3 q0=dFdx(pos),q1=dFdy(pos);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 p1=cross(q1,nrm),p0=cross(nrm,q0),t=p1*s0.x+p0*s1.x,b=p1*s0.y+p0*s1.y;float m=max(dot(t,t),dot(b,b)),k=m==0.?0.:inversesqrt(m);return normalize(nrm*sqrt(max(.05,1.-dot(d,d)))+(t*d.x+b*d.y)*k);}
// Parallax occlusion mapping: march the view ray through the scanned height field.
vec2 relief(float layer,vec2 metres,vec3 pos,vec3 nrm,float depth,float fade){
 if(fade<=.01)return metres;float size=LIB_SIZE[int(layer+.5)];vec2 uv=metres/size,dx=dFdx(uv),dy=dFdy(uv);vec3 q0=dFdx(pos),q1=dFdy(pos),v=normalize(pos);
 vec3 p1=cross(q1,nrm),p0=cross(nrm,q0);float det=dot(q0,p1);if(abs(det)<1e-9)return metres;vec3 t=(p1*dx.x+p0*dy.x)/det,b=(p1*dx.y+p0*dy.y)/det;
 float nv=max(-dot(v,nrm),.18);vec2 step_=vec2(dot(v,t),dot(v,b))/nv*depth*fade/14.;float h=1.,last=0.;vec2 p=uv;
 for(int i=0;i<14;i++){float a=textureGrad(gLibColor,vec3(p,layer),dx,dy).a;if(a>=h){float k=(a-h)/max(1e-4,(a-h)+last);p-=step_*k;break;}last=h-a;p+=step_;h-=1./14.;}
 return p*size;
}
#endif
`
// Which scan suits a plain colour chosen by the older modelling code.
const hsl={h:0,s:0,l:0},probe=new T.Color()
export function finish(color){
 probe.set(color).getHSL(hsl,T.SRGBColorSpace);const {h,s,l}=hsl
 if(l<.2)return {layer:LAYER.concrete,rough:.55,amount:.35}                                   // painted iron, shadow gaps
 if(h>.03&&h<.12&&s>.22&&l<.56)return {layer:LAYER.planks,rough:.72,amount:.9}                 // timber
 if(s<.17&&l<.75)return {layer:LAYER.concrete,rough:.86,amount:.9}                             // stone and cement
 if(l>.62&&s<.6)return {layer:LAYER.plaster,rough:.8,amount:.95}                               // limewash
 return {layer:LAYER.plaster,rough:.5,amount:.45}                                              // gloss paint
}
const SURFACE=(planar,extra='')=>/* glsl */`
 vec3 way=abs(vSurfN);vec2 at=way.y>max(way.x,way.z)?vSurf.xz:way.x>way.z?vSurf.zy:vSurf.xy;float layerNow=floor(vSkin.x+.5);
 Surf skin=lib(layerNow,at);float isTint=LIB_TINT[int(layerNow)];float wear=fbm(vSurf.xz*.7+vSurf.y*.9);
 vec3 painted=diffuseColor.rgb*mix(vec3(1.),mix(skin.color*2.,skin.color*3.2+.32,1.-isTint),vSkin.z);
 diffuseColor.rgb=painted*(.86+.24*wear)*mix(1.,skin.ao,.6);${extra}`
// Generic scanned finish for boxes, posts, signs, furniture and landmark parts. Instances carry their own layer.
export function surface(m,{instanced=false,world=false}={}){
 const f=instanced?null:finish(m.color||0xffffff)
 return recipe(m,'surface'+(instanced?'I':'')+(world?'W':''),s=>{
  if(f)s.uniforms.skinNow={value:new T.Vector3(f.layer,f.rough,f.amount)}
  s.vertexShader='varying vec3 vSurf,vSurfN;varying vec3 vSkin;\n'+(instanced?'attribute vec3 skin;\n':m.vertexColors&&m.userData.skinned2?'attribute vec3 skin;\n':'uniform vec3 skinNow;\n')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vSkin=${instanced||m.userData.skinned2?'skin':'skinNow'};vSurfN=normal;vSurf=position;
  #ifdef USE_INSTANCING
  vSurf*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vSurf+=fract(instanceMatrix[3].xyz*.137)*7.;
  #else
  vSurf*=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
  #endif`)
  s.fragmentShader='varying vec3 vSurf,vSurfN;varying vec3 vSkin;\n'+s.fragmentShader.replace('#include <lights_pars_begin>',`#include <lights_pars_begin>\n${LIB}\nconst float LIB_TINT[${count}]=float[${count}](${neutral.map(x=>x.toFixed(1)).join()});`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n${SURFACE()}\n roughnessFactor=mix(vSkin.y,skin.rough,vSkin.z*.6)*(.86+.28*wear);`)
   .replace('#include <normal_fragment_maps>',`normal=bend(normal,-vViewPosition,at,skin.n*vSkin.z*.8);\n#include <normal_fragment_maps>`)
 })
}
