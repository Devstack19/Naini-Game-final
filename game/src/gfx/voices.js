// What people say, floating over their heads. Only a few at once, and only near the camera.
import * as T from 'three'
const {min,max,hypot}=Math
export function createVoices(cam,layer){
 const v=new T.Vector3(),wait=[],pool=Array.from({length:6},()=>{const d=document.createElement('div');d.className='say';d.hidden=true;layer.append(d);return {d,p:null,t:0}})
 let sound=null
 const at=p=>{if(p.g.actor)p.g.actor.world('head',v);else v.copy(p.g.position).setY(p.g.position.y+1.6);v.y+=.34;return v}
 return {
  set voice(f){sound=f},
  say(p,text,t=2.6,delay=0){if(delay>0){wait.push({p,text,t,delay});return}const d=cam.position.distanceTo(p.g.position);if(d>32)return;let s=pool.find(s=>s.p===p)||pool.find(s=>!s.p);if(!s){s=pool.reduce((a,b)=>a.t<b.t?a:b);if(d>12)return}s.p=p;s.t=t;s.d.textContent=text;sound?.(p,text,d)},
  update(dt,show){
   for(let i=wait.length-1;i>=0;i--)if((wait[i].delay-=dt)<=0){const q=wait.splice(i,1)[0];if(q.p.g.visible)this.say(q.p,q.text,q.t)}
   const W=innerWidth,H=innerHeight
   for(const s of pool){
    if(!s.p){if(!s.d.hidden)s.d.hidden=true;continue}
    s.t-=dt;if(s.t<=0||!s.p.g.visible||!show){s.p=null;s.d.hidden=true;continue}
    const d=cam.position.distanceTo(at(s.p));v.project(cam);const on=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&d<34;s.d.hidden=!on;if(!on)continue
    s.d.style.transform=`translate(-50%,-100%) translate(${((v.x*.5+.5)*W).toFixed(1)}px,${((.5-v.y*.5)*H).toFixed(1)}px) scale(${max(.62,min(1,7/d)).toFixed(3)})`;s.d.style.opacity=min(1,s.t*4,max(0,(36-d)/10))
   }
  }}
}
