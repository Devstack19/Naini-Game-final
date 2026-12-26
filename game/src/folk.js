// People who stroll back and forth along a path while it is open.
const {hypot,min,max,atan2,random}=Math
export function strollers(){
 const folk=[]
 return {folk,
  add({human,park},nodes,n,when,coat=null){
   const cum=[0];for(let i=1;i<nodes.length;i++)cum.push(cum[i-1]+hypot(nodes[i].x-nodes[i-1].x,nodes[i].z-nodes[i-1].z))
   for(let i=0;i<n;i++){const g=human(false,coat);g.visible=false;folk.push({g,nodes,cum,when,park,s:cum[cum.length-1]*(i+.5)/n,d:i%2?1:-1,t:i*1.3,rest:0,off:i%2?.55:-.55})}
  },
  update(dt,p,hour){
   for(const f of folk){
    const n=f.nodes.length,end=f.cum[n-1],near=f.nodes.some((q,i)=>i%4===0&&hypot(q.x-p.x,q.z-p.z)<110);if(!near||!f.when(hour)){f.g.visible=false;continue}
    f.t+=dt*5.7;if(f.rest>0)f.rest-=dt;else{f.s+=f.d*dt*1.05;if(f.s<.5||f.s>end-.5){f.d*=-1;f.s=max(.5,min(end-.5,f.s));f.rest=3}else if(random()<dt*.03)f.rest=4+random()*7}
    let i=1;while(i<n-1&&f.cum[i]<f.s)i++;const a=f.nodes[i-1],b=f.nodes[i],l=f.cum[i]-f.cum[i-1],k=(f.s-f.cum[i-1])/l,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,x=a.x+(b.x-a.x)*k-uz*f.off,z=a.z+(b.z-a.z)*k+ux*f.off
    f.x=x;f.z=z;f.g.visible=hypot(x-p.x,z-p.z)<76;if(!f.g.visible)continue
    const face=f.rest>0?atan2(-uz*f.off,-ux*f.off):atan2(ux*f.d,-uz*f.d);f.park(f.g,x,z,face);f.g.pose(f.t,f.rest>0?.02:.5,false,false,false)
   }
  }}
}
