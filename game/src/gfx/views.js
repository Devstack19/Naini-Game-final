// Extra looks at the scene: a mirrored camera under the lake or wet road, a small cube around the
// player's vehicle for its paint, and a depth map from straight above that tells rain where the roofs are.
import * as T from 'three'
import {U} from './core.js'
export const SMALL=1,SKYLESS=2 // layers: 1 grass, particles and glows (never reflected), 2 trees (not counted as roofs)
const black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true
export function createMirror(renderer,scene,q){
 U.gMirror.value=black
 if(!q.mirror)return {update(){},off(){}}
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),cam=new T.PerspectiveCamera(),n=new T.Vector3(),p=new T.Vector3(),eye=new T.Vector3(),look=new T.Vector3(),up=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),Q=new T.Vector4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 return {rt,
  // height and tilt of the reflecting surface; quarter-rate updates are enough when it is only a damp road
  update(view,normal,point,w,h,before,after){
   const W=Math.max(64,w*q.mirror|0),H=Math.max(64,h*q.mirror|0);if(rt.width!==W||rt.height!==H)rt.setSize(W,H)
   n.copy(normal).normalize();view.getWorldPosition(eye);const above=eye.clone().sub(point).dot(n);if(above<=.02)return false
   const refl=v=>v.addScaledVector(n,-2*v.dot(n))
   p.copy(eye).sub(point);refl(p);cam.position.copy(p).add(point);look.set(0,0,-1).transformDirection(view.matrixWorld);refl(look);up.set(0,1,0).transformDirection(view.matrixWorld);refl(up)
   cam.up.copy(up);cam.lookAt(look.add(cam.position));cam.near=view.near;cam.far=view.far;cam.updateMatrixWorld();cam.projectionMatrix.copy(view.projectionMatrix);cam.projectionMatrix.elements[0]/=1.12;cam.projectionMatrix.elements[5]/=1.12;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
   U.gMirrorMatrix.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
   plane.setFromNormalAndCoplanarPoint(n,point).applyMatrix4(cam.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
   const e=cam.projectionMatrix.elements;Q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);clip.multiplyScalar(2/clip.dot(Q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.01;e[14]=clip.w
   U.gMirrorPlane.value.set(n.x,n.y,n.z,-n.dot(point));U.gMirror.value=black;const on=U.gMirrorOn.value;U.gMirrorOn.value=0
   const auto=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget();renderer.shadowMap.autoUpdate=false;cam.layers.set(0);cam.layers.enable(SKYLESS);before?.();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);after?.();renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto
   U.gMirror.value=rt.texture;U.gMirrorOn.value=on;return true
  },off(){U.gMirrorOn.value=0}}
}
export function createProbe(renderer,scene,q){
 if(!q.probe){const c=new T.CubeTexture();U.gProbe.value=c;return {update(){}}}
 const rt=new T.WebGLCubeRenderTarget(q.probe,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),shot=[new T.WebGLCubeRenderTarget(q.probe,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),rt],cams=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]].map(([x,y,z,u,v,w])=>{const c=new T.PerspectiveCamera(-90,1,.4,700);c.up.set(u,v,w);c.userData.to=new T.Vector3(x,y,z);c.layers.set(0);c.layers.enable(SKYLESS);return c})
 let face=0,which=0;const at=new T.Vector3(),blank=new T.CubeTexture();U.gProbe.value=rt.texture
 return {update(pos,hide,show){
  if(!face)at.copy(pos);const c=cams[face],to=shot[which];c.position.copy(at);c.lookAt(at.x+c.userData.to.x,at.y+c.userData.to.y,at.z+c.userData.to.z);c.updateMatrixWorld()
  const auto=renderer.shadowMap.autoUpdate,on=U.gProbeOn.value,m=U.gMirrorOn.value,old=renderer.getRenderTarget();renderer.shadowMap.autoUpdate=false;U.gProbeOn.value=0;U.gMirrorOn.value=0;hide();to.texture.generateMipmaps=face===5;renderer.setRenderTarget(to,face);renderer.clear();renderer.render(scene,c);show();renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;U.gProbeOn.value=on;U.gMirrorOn.value=m
  if(++face===6){face=0;U.gProbe.value=to.texture;U.gProbeOn.value=1;which^=1}
 },reset(){face=0;U.gProbeOn.value=0}}
}
export function createCover(renderer,scene,size=512,span=36){
 const rt=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});rt.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter
 const cam=new T.OrthographicCamera(-span,span,span,-span,0,400);cam.up.set(0,0,-1);cam.layers.set(0);const mat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,fog:false});mat.userData.key='cover';const last=new T.Vector3(1e9,0,0);let wait=0
 U.gCover.value=rt.depthTexture
 return {rt,update(p,dt,hide,show){
  wait-=dt;if(Math.hypot(p.x-last.x,p.z-last.z)<8&&Math.abs(p.y-last.y)<6&&wait>0)return
  wait=4;const step=span*2/size,x=Math.round(p.x/step)*step,z=Math.round(p.z/step)*step;last.set(p.x,p.y,p.z);cam.position.set(x,p.y+220,z);cam.lookAt(x,p.y,z);cam.updateMatrixWorld();U.gCoverBox.value.set(x,z,span,0)
  const auto=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget(),o=scene.overrideMaterial;renderer.shadowMap.autoUpdate=false;scene.overrideMaterial=mat;hide?.();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);show?.();scene.overrideMaterial=o;renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto
  U.gCoverBox.value.w=1;U.gCoverTop.value=p.y+220
 }}
}
