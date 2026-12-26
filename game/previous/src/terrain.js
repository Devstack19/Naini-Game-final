import elevation from './elevation.json'
import geo from './geo.json'
const {min,max,floor,hypot}=Math
const mix=(a,b,t)=>a+t*(b-a)
const clamp=t=>min(1,max(0,t))
const edge=geo.ring.map(([x,z],i)=>{let [a,b]=geo.ring[(i+1)%geo.ring.length];return {x,z,u:a-x,v:b-z,d:(x-a)**2+(z-b)**2}})
export function inside(x,z){
 let hit=false
 for(let e of edge)if((e.z>z)!=(e.z+e.v>z)&&x<(z-e.z)*e.u/e.v+e.x)hit=!hit
 return hit
}
export function elevationAt(x,z){
 let a=clamp((x+2850)/4800)*159.999,b=clamp((z+3060)/4800)*159.999,i=floor(a),j=floor(b),r=elevation[j],s=elevation[j+1]
 let h=mix(mix(r[i],r[i+1],a-i),mix(s[i],s[i+1],a-i),b-j)
 if(inside(x,z))return -5
 let m=1e12
 for(let e of edge){
 let dx=x-e.x,dz=z-e.z,t=clamp((dx*e.u+dz*e.v)/e.d);m=min(m,(dx-e.u*t)**2+(dz-e.v*t)**2)
 }
 let d=Math.sqrt(m),k=clamp((d-32)/65)
 if(hypot(x+27,z+48)<52||hypot(x+896,z+1160)<117)return -.19
 return mix(-.23,max(.6,h*.93),k)
}
let samples
export function ground(x,z){
 let u=clamp((x+2850)/4800)*259.999,v=clamp((z+3060)/4800)*259.999
 let a=floor(u),b=floor(v),i=b*261+a
 u-=a;v-=b
 let A=samples.getY(i),B=samples.getY(i+1),C=samples.getY(i+261),D=samples.getY(i+262)
 return u+v<1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)
}
export function heightField(T,scene,texture){
 let geo=new T.PlaneGeometry(4800,4800,260,260)
 geo.rotateX(-Math.PI/2);geo.translate(-450,0,-660)
 let attr=geo.attributes.position
 for(let i=0;i<attr.count;i++)attr.setY(i,elevationAt(attr.getX(i),attr.getZ(i)))
 samples=attr;geo.computeVertexNormals()
 let uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*131,uv.getY(i)*131)
 let o=new T.Mesh(geo,new T.MeshLambertMaterial({color:0x759453,map:texture}));o.receiveShadow=true;scene.add(o)
}

