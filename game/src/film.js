// Camera moves: the opening shot over the lake, and the creator's camera with key frames. Pure sums first, the panel after.
const {sin,cos,min,max,hypot,PI,tan,atan}=Math,clamp=(v,a,b)=>max(a,min(b,v))
export const lens=mm=>2*atan(12/clamp(mm,12,200))*180/PI // vertical angle of a 24 mm high frame
const turn=(a,b)=>((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI
const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
// A smooth path through every key. A key is {at,p:[x,y,z],yaw,pitch,mm,focus}; `at` is in seconds.
export function along(keys,t){
 if(!keys.length)return null;const K=keys,n=K.length;if(t<=K[0].at||n===1)return {...K[0],p:[...K[0].p]};if(t>=K[n-1].at)return {...K[n-1],p:[...K[n-1].p]}
 let i=0;while(K[i+1].at<t)i++;const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(n-1,i+2)],k=(t-b.at)/max(1e-6,c.at-b.at),s=k*k*(3-2*k),mix=(u,v)=>u+(v-u)*s
 return {at:t,p:[0,1,2].map(j=>cat(a.p[j],b.p[j],c.p[j],d.p[j],n>2?k:s)),yaw:b.yaw+turn(b.yaw,c.yaw)*s,pitch:mix(b.pitch,c.pitch),mm:mix(b.mm??35,c.mm??35),focus:mix(b.focus??12,c.focus??12)}
}
export const lengthOf=keys=>keys.length?keys[keys.length-1].at:0
// Where a flown camera goes next: it keeps its momentum, stays above ground and within reach of its subject.
export function fly(c,input,dt,{floor=()=>0,home={x:0,z:0},reach=150,top=90}={}){
 const s=(input.fast?22:7)*(input.slow?.25:1),wx=(sin(c.yaw)*input.y+cos(c.yaw)*input.x)*s,wz=(-cos(c.yaw)*input.y+sin(c.yaw)*input.x)*s,wy=(input.up||0)*s*.7,k=1-Math.exp(-dt*3.2)
 c.v[0]+=(wx-c.v[0])*k;c.v[1]+=(wy-c.v[1])*k;c.v[2]+=(wz-c.v[2])*k;for(let i=0;i<3;i++)c.p[i]+=c.v[i]*dt
 const d=hypot(c.p[0]-home.x,c.p[2]-home.z);if(d>reach){c.p[0]=home.x+(c.p[0]-home.x)*reach/d;c.p[2]=home.z+(c.p[2]-home.z)*reach/d;c.v[0]=c.v[2]=0}
 const f=floor(c.p[0],c.p[2]);if(c.p[1]<f+.35){c.p[1]=f+.35;c.v[1]=max(0,c.v[1])}if(c.p[1]>f+top){c.p[1]=f+top;c.v[1]=min(0,c.v[1])}return c
}
// The opening: from the water past the railing of the shore walk, up to the shops where the player begins.
export const OPENING=[
 {at:0,p:[-116,1.15,-92],yaw:-.55,pitch:.03,mm:30,focus:30},
 {at:6,p:[-104,1.5,-80],yaw:-.15,pitch:.03,mm:30,focus:30},
 {at:13,p:[-92,3.1,-62],yaw:1.0,pitch:-.03,mm:32,focus:24},
 {at:22,p:[-80,2.7,-50],yaw:2.0,pitch:-.02,mm:32,focus:18}]
