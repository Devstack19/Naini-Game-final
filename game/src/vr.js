// Looking round the town through a headset. Seated or standing, at true scale: one metre is one metre.
// Turning goes in steps and moving can be a jump with a dark blink, because smooth motion makes many people ill.
// Written against the WebXR standard. It has not been tried on a real headset.
const {sin,cos,abs,hypot}=Math
export const COMFORT={turn:Math.PI/6,jump:3.2,smooth:1.9,dead:.6}
// Sticks to moves. `held` stops one push from turning twice.
export function intent(axes,held,{smooth=false}={}){
 const [x=0,y=0,u=0]=axes,o={turn:0,jump:0,walk:0,side:0},h={...held};if(abs(u)>COMFORT.dead){if(!h.turn){o.turn=u>0?COMFORT.turn:-COMFORT.turn;h.turn=1}}else if(abs(u)<.3)h.turn=0
 if(smooth){o.walk=abs(y)>.2?-y*COMFORT.smooth:0;o.side=abs(x)>.2?x*COMFORT.smooth*.6:0}else if(y<-COMFORT.dead){if(!h.jump){o.jump=COMFORT.jump;h.jump=1}}else if(y>-.3)h.jump=0;return {o,h}
}
export function createVR(w){
 const xr=globalThis.navigator?.xr;let session=null,held={},yaw=0,blink=0,smooth=false,rig=null,shade=null,sign=null,last=0,back=null,was=[]
 async function able(){try{return !!(xr&&await xr.isSessionSupported('immersive-vr'))}catch{return false}}
 async function start(){
  const T=w.T,R=w.renderer;session=await xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');back={parent:w.cam.parent,tone:R.toneMapping,near:w.cam.near};await R.xr.setSession(session)
  rig=new T.Group();w.scene.add(rig);rig.add(w.cam);yaw=w.yaw;R.toneMapping=T.ACESFilmicToneMapping;shade=new T.Mesh(new T.SphereGeometry(.4,12,8),new T.MeshBasicMaterial({color:0,side:T.BackSide,transparent:true,opacity:0,depthTest:false}));shade.renderOrder=999;w.cam.add(shade)
  const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#0f1c22';g.fillRect(0,0,512,192);g.fillStyle='#f2d497';g.font='600 34px sans-serif';['Left stick: go · Right stick: turn','Trigger: next place','Grip: smooth or jump · B: leave'].forEach((t,i)=>g.fillText(t,20,52+i*52));sign=new T.Mesh(new T.PlaneGeometry(.8,.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),toneMapped:false}));sign.position.set(0,1.0,-1.1);sign.rotation.x=-.35;rig.add(sign)
  session.addEventListener('end',stop);last=0;R.setAnimationLoop(tick);w.begin()
 }
 function stop(){if(!session)return;session=null;const R=w.renderer;R.setAnimationLoop(null);R.xr.enabled=false;R.toneMapping=back.tone;w.cam.remove(shade);(back.parent||{add(){}}).add(w.cam);if(!back.parent)rig.remove(w.cam);w.scene.remove(rig);sign.geometry.dispose();sign.material.map.dispose();sign.material.dispose();w.end()}
 function tick(t){
  const dt=last?Math.min(.05,(t-last)/1000):.011;last=t;let axes=[0,0,0],press=[]
  for(const s of session.inputSources){const p=s.gamepad;if(!p)continue;const x=p.axes[2]??p.axes[0]??0,y=p.axes[3]??p.axes[1]??0;if(s.handedness==='right')axes[2]=x;else{axes[0]=x;axes[1]=y}p.buttons.forEach((b,i)=>{if(b.pressed)press[i]=1})}
  const {o,h}=intent(axes,held,{smooth});held=h;const hit=i=>press[i]&&!was[i];if(hit(0))w.next();if(hit(1))smooth=!smooth;if(hit(5)){session.end();return}was=press
  if(o.turn){yaw+=o.turn;blink=1}const go=(f,s)=>{const a=yaw,x=w.avatar.x+sin(a)*f+cos(a)*s,z=w.avatar.z-cos(a)*f+sin(a)*s;if(hypot(f,s)>1){for(let k=1;k>.2;k-=.2){const u=w.avatar.x+(x-w.avatar.x)*k,v=w.avatar.z+(z-w.avatar.z)*k;if(w.free(u,v)){w.move(u,v);blink=1;break}}}else if(w.free(x,z))w.move(x,z)}
  if(o.jump)go(o.jump,0);if(o.walk||o.side)go(o.walk*dt,o.side*dt);blink=Math.max(0,blink-dt*5);shade.material.opacity=blink;w.step(dt);rig.position.set(w.avatar.x,w.floorY(w.avatar.x,w.avatar.z),w.avatar.z);rig.rotation.y=-yaw;w.renderer.render(w.scene,w.cam)
 }
 return {able,start,stop,get on(){return !!session}}
}
