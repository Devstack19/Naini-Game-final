// Getting in and out. Every move is worked out in the vehicle's own frame (x right, y up, z back): the door swings on its
// hinge, a hand stays on the handle, one leg goes in, the hips follow, the other leg comes after, and the door shuts.
const {sin,cos,min,max,PI,hypot}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
// Smooth curve through timed points: [[t,x,y,z]...]
function along(K,t){
 let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(K.length-1,i+2)],u=clamp((t-b[0])/(c[0]-b[0])),w=c[0]-b[0],out=[]
 for(let k=1;k<4;k++){const m=(c[k]-a[k])/max(1e-3,c[0]-a[0])*w,n=(d[k]-b[k])/max(1e-3,d[0]-b[0])*w,s=u*u,r=s*u;out.push((2*r-3*s+1)*b[k]+(r-2*s+u)*m+(3*s-2*r)*c[k]+(r-s)*n)}return out
}
const spin=(x,z,a)=>[x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)]
const OPEN=1.12
// kind of move for a model: which side, where to stand, how it looks at each moment
export function boarding(body,side,{build,ground=0,out=false,quick=1,pull=null,dragged=false}){
 const i=body.info,bike=i.kind==='bike',bus=i.kind==='bus',door=!bike&&!bus&&!!i.doors,H=i.half[0],hip=i.hip,y0=ground+build.hip-.02,fy=ground+build.foot,s=bike||bus?-1:side
 const k=s>0?0:1,D=door?i.doors[k].at??i.doors[k]:null,hz=door?i.handle[2]:hip[2]+.16,hy=door?i.handle[1]:.9
 const swing=(x,y,z,a)=>{const [u,w]=spin(s*x-D[0],z-D[2],s*a);return [D[0]+u,y,D[2]+w]},latch=a=>swing(H+.045,hy,hz,a),inner=a=>swing(H-.21,hy+.02,(hz+D[2])/2-.02,a),edge=a=>swing(H+.02,hy+.06,hz+.10,a)
 const near=bike?[-.52,0,hip[2]-.02]:bus?[-H-.55,0,-3.12]:[s*(H+.44),0,hz+.24],away=door?[s*(H+.54),0,hz+.42]:near
 const parts=[];let T=0;const add=(n,d)=>{parts.push({n,a:T,b:T+=d/quick})}
 if(bike){if(dragged)add('off',.62);else{if(pull&&!out)add('pull',.62);add('sit',out?.85:1.05)}}else if(bus)add('sit',2.1);else if(!door){if(pull&&!out)add('pull',.95);add('sit',.95)}
 else if(out){add('push',.42);add('sit',.85);add('shut',.36)}else{add('reach',.26);add('open',.40);if(pull)add('pull',.95);add('sit',.88);add('shut',.40);add('settle',.14)}
 // ---- where hips, feet and turn are, u: 0 standing outside, 1 seated
 const inn=s>0?0:1,far=1-inn,wheel=()=>body.grips().map(g=>[...g])
 function stance(x,z,yaw,wide=.11){const c=cos(yaw),q=sin(yaw);return [[x-c*wide,fy,z-q*wide],[x+c*wide,fy,z+q*wide]]}
 function car(u){
  const seat=[s*Math.abs(hip[0]),hip[1],hip[2]],over=s*hip[0]<0,sill=max(.34,i.feet[0][1]+.12),a=[0,away[0],y0,away[2]],K=[a,[.32,s*(H+.23),y0-.05,hz-.02],[.66,seat[0]+s*.12,hip[1]+.13,hip[2]+.03],[over?.82:1,...seat]];if(over)K.push([1,...hip])
  const p=along(K,u),yaw=-s*mix(1.25,0,smooth(.05,.62,u)),st=stance(away[0],away[2],-s*1.25),near_=stance(s*(H+.20),hz,-s*.3,.09),f=[];
  const lift=(from,to,t,h)=>[mix(from[0],to[0],t),mix(from[1],to[1],t)+sin(t*PI)*h,mix(from[2],to[2],t)]
  const g1=smooth(.08,.46,u),g2=smooth(.0,.30,u),g3=smooth(.56,.94,u);f[inn]=lift(st[inn],i.feet[inn],g1,sill);f[far]=g3>0?lift(near_[far],i.feet[far],g3,sill):lift(st[far],near_[far],g2,.10)
  return {hip:p,yaw,feet:f,pitch:-.30*sin(PI*smooth(.1,.9,u)),roll:-s*.24*sin(PI*smooth(.18,.92,u)),sit:smooth(.30,.86,u)}
 }
 function astride(u){
  const K=[[0,near[0],y0,hip[2]+.02],[.35,-.36,y0+.01,hip[2]+.03],[.72,-.10,hip[1]+.07,hip[2]+.02],[1,hip[0],hip[1],hip[2]]],p=along(K,u),R=i.feet[1],w=smooth(.12,.92,u),F=[[0,near[0]+.12,fy,.22],[.30,-.22,.55,hip[2]+.42],[.52,-.02,hip[1]+.17,hip[2]+.44],[.72,.24,.82,hip[2]+.22],[1,...R]]
  return {hip:p,yaw:0,feet:[[mix(near[0]-.10,-.34,smooth(.25,.7,u)),fy-ground+ground*(1-u)+sin(PI*smooth(.25,.7,u))*.05,mix(hip[2]-.06,-.05,smooth(.25,.7,u))],along(F,w)],pitch:-.42*sin(PI*smooth(0,1,u))-.10*u,roll:.20*sin(PI*smooth(.1,.8,u)),sit:smooth(.45,1,u)}
 }
 function coach(u){
  const fl=1.01,K=[[0,near[0],y0,near[2]],[.18,-H-.10,y0+.40,near[2]],[.40,-H+.30,fl+build.hip-.03,near[2]+.02],[.72,.18,fl+build.hip-.02,-3.02],[1,...hip]],p=along(K,u),lev=x=>x<-H-.05?fy:x<-H+.12?.62+build.foot:fl+build.foot,n=u*7,f=[0,1].map(q=>{const t=(n+q*.5)%1,l=max(0,sin(t*PI*2))*.16*(u<.8?1:0),x=p[0]+(q?.10:-.10)*(u>.7?1:.3),z=p[2]+(u<.7?(q?.1:-.1):0);return [x,mix(lev(x),lev(x+.2),.5)+l,z]}),e=smooth(.74,1,u);for(const q of [0,1])f[q]=f[q].map((v,j)=>mix(v,i.feet[q][j],e))
  return {hip:p,yaw:mix(PI/2,0,smooth(.62,.95,u)),feet:f,pitch:-.12*sin(PI*u),roll:0,sit:smooth(.78,1,u)}
 }
 const at=u=>bike?astride(u):bus?coach(u):car(u),pose={hip:null,yaw:0,pitch:0,roll:0,sit:0,feet:[null,null],hands:[null,null]},M={pose,side:s,k,total:T,t:0,angle:0,phase:'',near:{x:near[0],z:near[2],h:bike?0:bus?PI/2:-s*PI/2},far:{x:away[0],z:away[2]},hipAt:null,events:[]}
 const hold=(q,p,w)=>{pose.hands[q]=w>.01?{p,w}:null}
 M.update=dt=>{
  M.t=min(T,M.t+dt);const q=parts.find(p=>M.t<p.b)||parts[parts.length-1],t=clamp((M.t-q.a)/(q.b-q.a));if(q.n!==M.phase){M.phase=q.n;M.events.push(q.n)}pose.hands[0]=pose.hands[1]=null
  const gr=wheel(),stand=(e=0,b=0)=>{const x=mix(near[0],away[0],e),z=mix(near[2],away[2],e)+b,yaw=M.near.h+(door?s*.12*e:0);Object.assign(pose,{hip:[x,y0,z],yaw,pitch:-.05,roll:0,sit:0,feet:stance(x,z,yaw)})},main=far,wall=inn
  if(dragged&&bike){ // shoved off the far side
   const e=smooth(0,1,M.t/T),q2=e*e;Object.assign(pose,at(1));pose.hip=[pose.hip[0]+q2*.72,mix(pose.hip[1],y0-.30,q2),pose.hip[2]+.06*e];pose.feet=[[mix(i.feet[0][0],.42,q2),mix(i.feet[0][1],.42,sin(PI*e)),i.feet[0][2]],[mix(i.feet[1][0],.62,e),fy,i.feet[1][2]+.05]];pose.roll=.95*q2;pose.yaw=.35*e;for(const h of [0,1])hold(h,[pose.hip[0]+(h?.34:.02),pose.hip[1]+.42,pose.hip[2]-.34],smooth(0,.4,e))
  }else if(dragged){ // pulled out by the collar: hands up, dragged off the seat and dropped on the road
   const u=1-smooth(0,.94,M.t/T);Object.assign(pose,at(u));const g=smooth(.45,1,M.t/T);pose.hip=[pose.hip[0]+s*g*.62,mix(pose.hip[1],y0-.22,g),pose.hip[2]+g*.10];pose.feet=pose.feet.map(f=>[f[0]+s*g*.40,f[1],f[2]]);pose.roll=s*(.45*sin(PI*clamp(M.t/T*1.1))+.35*g);pose.yaw-=s*g*.5;for(const h of [0,1])hold(h,[pose.hip[0]+(h?.24:-.24)-s*.18,pose.hip[1]+.62,pose.hip[2]-.30],.9)
  }else if(q.n==='reach'){stand();hold(main,latch(0),smooth(0,.9,t))}
  else if(q.n==='open'){const e=smooth(0,1,t);M.angle=OPEN*e;stand(e);hold(main,latch(M.angle),1-smooth(.75,1,t)*.7)}
  else if(q.n==='pull'){const e=door?1:0,lean=sin(PI*t);if(door)M.angle=OPEN;stand(e,mix(0,.34,smooth(.2,.7,t)));pose.pitch=-.42*lean;pose.yaw+=s*.35*smooth(.3,.8,t);const grab=M.pullFrom?.hip;if(grab){const c=[grab[0]+s*.08,grab[1]+.42,grab[2]+.06];hold(0,[c[0],c[1],c[2]-.10],smooth(0,.18,t)*(1-smooth(.8,1,t)));hold(1,[c[0],c[1]+.03,c[2]+.12],smooth(0,.18,t)*(1-smooth(.8,1,t)))}}
  else if(q.n==='push'){const e=smooth(.2,1,t);M.angle=OPEN*e;Object.assign(pose,at(1));hold(main,inner(M.angle),smooth(0,.25,t));hold(wall,gr[wall],1-smooth(.4,1,t)*.5)}
  else if(q.n==='sit'){
   const u=out?1-t:t,v=out?1-smooth(0,1,t):smooth(0,1,t)*.35+u*.65;Object.assign(pose,at(v));if(door)M.angle=OPEN
   if(bike)for(const h of [0,1])hold(h,gr[h],out?smooth(.02,.25,u):smooth(0,.16,u));else if(bus)for(const h of [0,1])hold(h,gr[h],smooth(.86,1,u));else{hold(wall,gr[wall],smooth(.42,.78,u));if(door)hold(main,out&&u<.35?edge(OPEN):inner(OPEN),out?.9:smooth(.12,.4,u));else hold(main,gr[main],smooth(.6,.95,u))}
  }
  else if(q.n==='shut'){const e=t*t*(1.6-.6*t);M.angle=OPEN*(1-e);if(out){stand(1-e*.25);hold(main,edge(M.angle),1-smooth(.8,1,t))}else{Object.assign(pose,at(1));hold(main,inner(M.angle),1);hold(wall,gr[wall],1)}}
  else{M.angle=0;Object.assign(pose,at(1));hold(wall,gr[wall],1);hold(main,inner(0).map((v,j)=>mix(v,gr[main][j],smooth(0,1,t))),1)}
  if(door&&!dragged&&!pose.off)body.door(k,M.angle);M.hipAt=pose.hip;return M.t>=T
 }
 M.update(0);return M
}
// A door swung by somebody else: out and back again.
export function doors(body){const run=[];return {open(k,wait=.9){run.push({k,t:0,wait})},update(dt){for(let i=run.length-1;i>=0;i--){const r=run[i];r.t+=dt;const a=r.t<.32?smooth(0,.32,r.t):r.t<.32+r.wait?1:1-smooth(.32+r.wait,.66+r.wait,r.t);body.door(r.k,OPEN*a);if(r.t>.7+r.wait){body.door(r.k,0);run.splice(i,1)}}return run.length>0}}}
