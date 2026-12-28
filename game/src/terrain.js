import elevation from './elevation.json'
import geo from './geo.json'
import city from './city.json'
import erosion from './erosion.json'
import {gradeRoads,earthworks} from './grade.js'
// World frame in metres. PITCH keeps the original 4800/260 grid, so old ground heights are unchanged.
export const PITCH=4800/260,COLS=390,ROWS=480,X0=-4050,Z0=-3060-65*PITCH,WIDTH=COLS*PITCH,DEPTH=ROWS*PITCH
export const valid=(x,z)=>x>-3940&&x<3040&&z>-4150&&z<4500
const {min,max,floor,hypot}=Math
const mix=(a,b,t)=>a+t*(b-a)
const clamp=t=>min(1,max(0,t))
const edge=geo.lake.slice(0,-1).map(([x,z],i)=>{let [a,b]=geo.lake[(i+1)%geo.lake.length];return {x,z,u:a-x,v:b-z,d:(x-a)**2+(z-b)**2}})
const inPoly=(x,z,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit}return hit}
const raw=(x,z)=>{let a=clamp((x-X0)/30/240)*239.999,b=clamp((z+4260)/30/296)*295.999,i=floor(a),j=floor(b),r=elevation[j],s=elevation[j+1];return mix(mix(r[i],r[i+1],a-i),mix(s[i],s[i+1],a-i),b-j)}
// Small lakes sit level at their lowest mapped bank.
export const tarns=city.tarns.map(([name,shore])=>({name,shore,y:min(...shore.map(p=>raw(...p)))*.93,x:shore.reduce((n,p)=>n+p[0],0)/shore.length,z:shore.reduce((n,p)=>n+p[1],0)/shore.length}))
export function inside(x,z){
 let hit=false
 for(let e of edge)if((e.z>z)!=(e.z+e.v>z)&&x<(z-e.z)*e.u/e.v+e.x)hit=!hit
 return hit
}
export function elevationAt(x,z){
 let h=raw(x,z)
 for(let t of tarns)if(hypot(x-t.x,z-t.z)<420&&inPoly(x,z,t.shore))return t.y-2.5
 if(x<-1700||x>900||z<-2200||z>900)return h<0?h*.93:max(.6,h*.93) // far from the lake shore
 if(inside(x,z))return -.22
 let m=1e12
 for(let e of edge){
 let dx=x-e.x,dz=z-e.z,t=clamp((dx*e.u+dz*e.v)/e.d);m=min(m,(dx-e.u*t)**2+(dz-e.v*t)**2)
 }
 let d=Math.sqrt(m),k=clamp((d-32)/65)
 k*=clamp((hypot(x+23,z+18)-94)/78)*clamp((hypot(x+930,z+1190)-156)/100)
 return mix(-.23,h<0?h*.93:max(.6,h*.93),k)
}
// 0 in the town round the lake, where the streets lie on the level shore; 1 away from it, where a road
// that happens to cross lake level is a hill road like any other and keeps its graded height.
export const away=(x,z)=>clamp(max(-1300-x,x-350,-1650-z,z-350)/110)
let samples
export let graded
export function ground(x,z){
 let u=clamp((x-X0)/WIDTH)*(COLS-.001),v=clamp((z-Z0)/DEPTH)*(ROWS-.001)
 let a=floor(u),b=floor(v),i=b*(COLS+1)+a
 u-=a;v-=b
 let A=samples[i],B=samples[i+1],C=samples[i+COLS+1],D=samples[i+COLS+2]
 return u+v<1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)
}
export function heightField(T,scene,texture){
 samples=new Float32Array((COLS+1)*(ROWS+1))
 for(let j=0;j<=ROWS;j++)for(let i=0;i<=COLS;i++)samples[j*(COLS+1)+i]=elevationAt(X0+i*PITCH,Z0+j*PITCH)
 // Ravines and spurs cut by tools/erode.py, in decimetres. Zero near roads, buildings and the lake.
 const cut=atob(erosion);for(let i=0;i<samples.length;i++){const d=(cut.charCodeAt(i)<<24>>24)*.1;if(d)samples[i]=samples[i]>.6?max(.6,samples[i]+d):samples[i]+d}
 graded=gradeRoads(city.roads,ground,away);earthworks(graded.edges,samples,{X0,Z0,PITCH,COLS,ROWS},away)
 // The Flats are a playing field: level from touchline to touchline, whatever the roads around them needed.
 const field=city.sports.find(v=>v[0]==='Nainital Stadium')[1]
 for(let j=0;j<=ROWS;j++)for(let i=0;i<=COLS;i++){const x=X0+i*PITCH,z=Z0+j*PITCH;if(hypot(x+930,z+1190)<260&&[[0,0],[9,0],[-9,0],[0,9],[0,-9]].some(([a,b])=>inPoly(x+a,z+b,field)))samples[j*(COLS+1)+i]=-.23}
 let m=new T.MeshLambertMaterial({color:0xd6e2cb,map:texture,vertexColors:true})
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 land;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n land=position;')
 // Distant ridges keep some relief through the haze instead of fading to one flat colour.
 s.fragmentShader='varying vec3 land;\n'+s.fragmentShader.replace('#include <fog_fragment>','float haze=min(.86,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.86,.93,1.),haze);').replace('#include <map_fragment>',`#include <map_fragment>
 vec3 cover=texture2D(map,vMapUv*.234).rgb;
 float patchTone=smoothstep(.06,.19,cover.g);
 float valley=1.-smoothstep(.1,12.,land.y);
 float hill=smoothstep(12.,42.,land.y);
 float urban=max(1.-smoothstep(74.,119.,length(land.xz-vec2(-35.,-29.))),1.-smoothstep(116.,184.,length(land.xz-vec2(-929.,-1222.))));
 vec3 pine=mix(vec3(.027,.059,.034),vec3(.102,.139,.059),patchTone)*(.7+1.94*diffuseColor.g);
 diffuseColor.rgb=mix(diffuseColor.rgb,pine,hill*.96);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.19,.166)*(.71+diffuseColor.g),urban*valley);`)
 }
 // Tiles let the renderer skip ground outside the view. Slopes use neighbours across tile edges.
 const at=(i,j)=>samples[min(ROWS,max(0,j))*(COLS+1)+min(COLS,max(0,i))],N=30,tiles=[]
 for(let b=0;b<ROWS;b+=N)for(let a=0;a<COLS;a+=N){
 let pos=[],nor=[],uv=[],col=[],idx=[]
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
 let I=a+i,J=b+j,x=X0+I*PITCH,z=Z0+J*PITCH,u=at(I-1,J)-at(I+1,J),v=at(I,J-1)-at(I,J+1),l=hypot(u,2*PITCH,v)
 pos.push(x,at(I,J),z);nor.push(u/l,2*PITCH/l,v/l);uv.push(x*131/4800,-z*131/4800)
 let steep=clamp((hypot(u,v)/(2*PITCH)-.75)*2),c=city.golf&&inPoly(x,z,city.golf)?[2.1,2.5,1.3]:[1+steep*1.1,1+steep*.85,1+steep*.9]
 col.push(...c)
 if(i<N&&j<N){let k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
 }
 let g=new T.BufferGeometry()
 for(let [k,d,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
 g.setIndex(idx);let o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);tiles.push(o)
 }
 return tiles
}
