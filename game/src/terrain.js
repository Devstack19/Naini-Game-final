import elevation from './elevation.json'
import geo from './geo.json'
const {min,max,floor,hypot}=Math
const mix=(a,b,t)=>a+t*(b-a)
const clamp=t=>min(1,max(0,t))
const edge=geo.lake.slice(0,-1).map(([x,z],i)=>{let [a,b]=geo.lake[(i+1)%geo.lake.length];return {x,z,u:a-x,v:b-z,d:(x-a)**2+(z-b)**2}})
export function inside(x,z){
 let hit=false
 for(let e of edge)if((e.z>z)!=(e.z+e.v>z)&&x<(z-e.z)*e.u/e.v+e.x)hit=!hit
 return hit
}
export function elevationAt(x,z){
 let a=clamp((x+2850)/4800)*159.999,b=clamp((z+3060)/4800)*159.999,i=floor(a),j=floor(b),r=elevation[j],s=elevation[j+1]
 let h=mix(mix(r[i],r[i+1],a-i),mix(s[i],s[i+1],a-i),b-j)
 if(inside(x,z))return -.22
 let m=1e12
 for(let e of edge){
 let dx=x-e.x,dz=z-e.z,t=clamp((dx*e.u+dz*e.v)/e.d);m=min(m,(dx-e.u*t)**2+(dz-e.v*t)**2)
 }
 let d=Math.sqrt(m),k=clamp((d-32)/65)
 k*=clamp((hypot(x+23,z+18)-94)/78)*clamp((hypot(x+930,z+1190)-156)/100)
 return mix(-.23,h<0?h*.93:max(.6,h*.93),k)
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
 let m=new T.MeshLambertMaterial({color:0xd6e2cb,map:texture})
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 land;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n land=position;')
 s.fragmentShader='varying vec3 land;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 cover=texture2D(map,vMapUv*.234).rgb;
 float patchTone=smoothstep(.06,.19,cover.g);
 float valley=1.-smoothstep(.1,12.,land.y);
 float hill=smoothstep(12.,42.,land.y);
 float urban=max(1.-smoothstep(74.,119.,length(land.xz-vec2(-35.,-29.))),1.-smoothstep(116.,184.,length(land.xz-vec2(-929.,-1222.))));
 vec3 pine=mix(vec3(.027,.059,.034),vec3(.102,.139,.059),patchTone)*(.7+1.94*diffuseColor.g);
 diffuseColor.rgb=mix(diffuseColor.rgb,pine,hill*.96);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.19,.166)*(.71+diffuseColor.g),urban*valley);`)
 }
 let o=new T.Mesh(geo,m);o.receiveShadow=true;scene.add(o)
}






