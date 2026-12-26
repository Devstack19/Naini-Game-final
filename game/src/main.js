import {lake} from './lake.js'
import {heightField,elevationAt,inside,ground,valid,tarns,graded,X0,Z0,WIDTH,DEPTH} from './terrain.js'
import {landmarks,SITES,DISTRICTS} from './landmarks.js'
import {lakefront} from './lakefront.js'
import {hill,ropeline,profile,running,ROPE} from './hill.js'
import {estate,SCHOOLS} from './estate.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import geo from './geo.json'
import {createGame,data} from './game.js'
import {fit,frame as frontage,solids,furnish,HEIGHT} from './shops.js'
import {welder} from './weld.js'
const $=id=>document.getElementById(id),{sin,cos,hypot,PI,abs,min,max,sqrt,atan2}=Math,TAU=PI*2,clamp=(x,a,b)=>max(a,min(b,x))
import city from './city.json'
import footprints from './buildings.json'
city.cable=ropeline(city.cable)
let hd=localStorage.hd!=='0'
let seed=2771
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=arr=>arr[Math.floor(rnd()*arr.length)],mix=(a,b,s)=>a+(b-a)*s,delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,2,.14,3200),renderer=new T.WebGLRenderer({antialias:hd,powerPreference:'high-performance',alpha:false})
document.body.prepend(renderer.domElement)
const vec=(...v)=>new T.Vector3(...v),point=(x,z)=>({x,z}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const resize=()=>{let k=min(devicePixelRatio,(hd?2048:1280)/innerWidth,(hd?1080:720)/innerHeight);renderer.setSize(innerWidth*k|0,innerHeight*k|0,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.onresize=resize;resize()
scene.background=new T.Color(0xb8d5df);scene.fog=new T.FogExp2(0xb8cbd3,.00094)
const sun=new T.DirectionalLight(0xffe6c7,3.12),hemi=new T.HemisphereLight(0xe0edff,0xb4aca6,1.62),night={value:0},lamps=[];scene.add(hemi,sun,sun.target)
renderer.shadowMap.enabled=hd;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{near:2,far:149,left:-33,right:33,top:33,bottom:-33});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00035;sun.shadow.normalBias=.035
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.95,1,1,10),sphere=new T.SphereGeometry(1,12,9),cap=new T.CapsuleGeometry(.5,1,4,10),rounded=new RoundedBoxGeometry(1,1,1,2,.12)
const grove=new T.PlaneGeometry(),oakTexture=new T.TextureLoader().load('oak.png')
oakTexture.colorSpace=T.SRGBColorSpace
const canopy=new T.MeshLambertMaterial({map:oakTexture,alphaTest:.39,side:T.DoubleSide,emissive:0x192314})
let mats=new Map(),batch=new Map(),batches=[]
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
const grp=(p=scene)=>{let g=new T.Group();p.add(g);return g}
function part(p,g,c,x,y,z,w,h,d,r=0){
 let a=new T.Mesh(g,mat(c));a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.y=r;a.castShadow=a.receiveShadow=true;p.add(a);return a
}
const box=(p,c,...a)=>part(p,cube,c,...a),ball=(p,c,...a)=>part(p,sphere,c,...a),round=(p,c,...a)=>part(p,rounded,c,...a)
function photo(n,rep){let t=new T.TextureLoader().load(n+'-Diffuse.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.repeat.set(rep,rep);t.anisotropy=4;return t}
function detail(s){let t=new T.TextureLoader().load('asphalt-'+s+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;return t}
let asphalt=new T.MeshStandardMaterial({map:photo('asphalt',1),color:0xc0c2c4,side:T.DoubleSide,normalMap:hd?detail('nor_gl'):null,normalScale:new T.Vector2(.44,.44),roughnessMap:hd?detail('Rough'):null,roughness:.93}),rock=new T.MeshLambertMaterial({map:photo('forest',1),color:0x8ca368,side:T.DoubleSide})
const plaster=photo('plaster',1)
const texturedWall=new T.MeshLambertMaterial()
function age(m){
 m.onBeforeCompile=sh=>{
 sh.uniforms.finishTex={value:plaster}
 sh.vertexShader='varying vec3 worldPt; varying vec3 surfNormal;\\n'.replace('\\n','\n')+sh.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 here=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 here=instanceMatrix*here;
 #endif
 worldPt=(modelMatrix*here).xyz;
 surfNormal=abs(normalize(objectNormal));`)
 sh.fragmentShader='uniform sampler2D finishTex; varying vec3 worldPt; varying vec3 surfNormal;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 samplePt=surfNormal.y>.6?worldPt.xz:vec2(surfNormal.z>.6?worldPt.x:worldPt.z,worldPt.y);
 vec3 grime=texture2D(finishTex,samplePt*.28).rgb;
 diffuseColor.rgb*=.77+.51*grime;`)
 }
 return m
}
age(texturedWall)
const temp=new T.Object3D()
function stamp(x,y,z,w,h,d,color,angle=0,g=cube,tilt=0){
 let key=g.uuid+':'+Math.floor(x/174)+':'+Math.floor(z/174)
 if(!batch.has(key))batch.set(key,{g,items:[]})
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(tilt,angle,0,'YXZ');temp.updateMatrix()
 batch.get(key).items.push([temp.matrix.clone(),new T.Color(color)])
}
function commit(){
 for(let {g,items} of batch.values()){
 let im=new T.InstancedMesh(g,g===grove?canopy:g===cube?texturedWall:mat(0xffffff),items.length)
 items.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c)})
 im.castShadow=im.receiveShadow=true;if(g===grove)im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:oakTexture,alphaTest:.48});im.computeBoundingSphere();scene.add(im);batches.push(im)
 }batch.clear()
}
const raw=geo.ring.map(p=>vec(p[0],0,p[1])),curve=new T.CatmullRomCurve3(raw,true,'centripetal')
curve.arcLengthDivisions=3000
const L=curve.getLength(),N=Math.ceil(L/3),wrap=s=>(s%L+L)%L,idx=s=>Math.floor(wrap(s)/L*N)%N
const pts=Array.from({length:N},(_,i)=>{let t=i/N,p=curve.getPointAt(t),v=curve.getTangentAt(t);return {x:p.x,z:p.z,a:atan2(v.x,-v.z),s:t*L}})
function at(s,d=0){let i=idx(s),p=pts[i],q=pts[(i+1)%N],t=wrap(s)/L*N-i,a=p.a+t*delta(p.a,q.a);return {x:mix(p.x,q.x,t)+cos(a)*d,z:mix(p.z,q.z,t)+sin(a)*d,a,s:wrap(s)}}
function near(p){
 let best=Infinity,id=0
 for(let i=0;i<N;i++){let q=pts[i],d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<best){best=d;id=i}}
 let q=pts[id],s=q.s+clamp((p.x-q.x)*sin(q.a)-(p.z-q.z)*cos(q.a),-1.6,1.6),r=at(s)
 r.d=(p.x-r.x)*cos(r.a)+(p.z-r.z)*sin(r.a);return r
}
let forest=s=>s>=1900&&s<=3070,zone=s=>s<170||s>3230?'Tallital':s<1450?'Mall Road':s<1900?'Mallital':s<3070?'Thandi Sadak':'Lake Bridge'
let wide=s=>forest(s)?1.85:s<55||s>L-86?6:3.1
function mesh(pos,uv,faces,m){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
 let o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);return o
}
function pathStamp(s,d,y,w,h,l,c,g=cube){let p=at(s,d);stamp(p.x,y,p.z,w,h,l,c,-p.a,g)}
const pine=new T.ConeGeometry(1,1,8),oak=new T.IcosahedronGeometry(1,0),greens=[0x264735,0x466338,0x345035,0x617143,0x254c41]
function tree(x,y,z,k,far=false){
 let a=rnd()*PI,sz=k*(far?12:13)
 for(let j=0;j<(far?1:2);j++)stamp(x,y+sz*.428,z,sz,sz,1,pick([0xe7f4cc,0xc6e2ab,0xd5ddc1,0xffffff]),a+j*PI*.5,grove)
}
let skyMap=new T.TextureLoader().load('clouds.jpg')
skyMap.colorSpace=T.SRGBColorSpace
let skyDome=new T.Mesh(new T.SphereGeometry(2340,44,26),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));scene.add(skyDome)
const water=lake(renderer,geo.lake);scene.add(water)

heightField(T,scene,rock.map)
for(let d of DISTRICTS)for(let t of tarns)if(hypot(d[1]-t.x,d[2]-t.z)<200)[d[1],d[2]]=t.shore[0]
const hub={x:-5,z:4},stand=grp()
stand.position.set(5,0,-11);stand.rotation.y=-.816
const stadium=city.sports.find(v=>v[0]==='Nainital Stadium')[1]
function within(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
 }return hit
}
const rope=profile(city.cable,ground)
const tiles=new Map(),cell=(x,z)=>Math.floor(x/32)*1000+Math.floor(z/32)
let lastEntry=null
function indexPoly(p,type='wall',h=9){
 let x=p.map(t=>t[0]),z=p.map(t=>t[1]),entry={p,type,h};lastEntry=entry
 for(let i=Math.floor((min(...x)-4)/32);i<=Math.floor((max(...x)+4)/32);i++)
 for(let j=Math.floor((min(...z)-4)/32);j<=Math.floor((max(...z)+4)/32);j++){
 let key=i*1000+j;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(entry)
 }
}
function block(x,z,w,d,a=0,type='wall',h=5){indexPoly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(u*w*cos(a)+v*d*sin(a))/2,z+(-u*w*sin(a)+v*d*cos(a))/2]),type,h)}
function edgeDist(x,z,a,b){
 let u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1],t=clamp((u*dx+v*dz)/(u*u+v*v||1),0,1)
 return (dx-t*u)**2+(dz-t*v)**2
}
function obstacle(x,z,r,vehicle=false,y=0){
 let group=tiles.get(cell(x,z))
 if(!group)return false
 for(let o of group){
 if(o.h<y||!vehicle&&o.type==='curb')continue
 let p=o.p
 for(let i=0,j=p.length-1;i<p.length;j=i++)if(edgeDist(x,z,p[i],p[j])<r*r)return o
 if(p.length>2&&within(x,z,p))return o
 }return false
}
const streets=new Map()
function roadAt(x,z){
 let best=Infinity,closest=null
 for(let e of streets.get(cell(x,z))||[]){
 let d=sqrt(edgeDist(x,z,e.a,e.b))-e.w;if(d<best){best=d;closest=e}
 }
 return {gap:best,name:closest?.name,segment:closest}
}
// Deck height comes from the graded profile. Near the lake it follows the ground exactly, as before.
function shelf(e,t){
 let y=mix(e.ya,e.yb,t),k=clamp((abs(y)-2.5)/4,0,1);return [k,y]
}
const settle=h=>h>=0?h+.16:h>-.25?0:h>-1?mix(0,-.84,(-.25-h)/.75):h+.16
// The shore band sits level with the lake. Ground beyond it may fall away below lake level.
const rooms=[],roomCells=new Set(),markRoom=(x,z)=>roomCells.add(cell(x,z))
function roomAt(x,z,step=0){ // the shop room at a point, optionally with its doorstep
 if(!roomCells.has(cell(x,z)))return null
 for(let r of rooms){let [u,v]=r.f.in(x,z);if(abs(u-r.u)<=r.W/2&&v>=-step*r.stoop&&v<=r.D)return r}
 return null
}
// Raised platforms, terraces and stepped paths: sloping rectangles that carry whoever is on them.
const decks=new Map()
function deck(x,z,a,w,d,y0,y1){
 let r=hypot(w,d)/2,e={x,z,s:sin(a),c:cos(a),w:w/2+.01,d:d/2+.01,y0,y1}
 for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++)for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){let k=i*1000+j;if(!decks.has(k))decks.set(k,[]);decks.get(k).push(e)}
}
function deckAt(x,z){
 for(let e of decks.get(cell(x,z))||[]){let u=(x-e.x)*e.c-(z-e.z)*e.s,v=(x-e.x)*e.s+(z-e.z)*e.c;if(abs(u)<=e.w&&abs(v)<=e.d)return mix(e.y0,e.y1,clamp(v/e.d/2+.5,0,1))}
 return null
}
function floorY(x,z){
 let r=roomAt(x,z,1)
 if(!r)return deckAt(x,z)??streetY(x,z)
 let v=r.f.in(x,z)[1];return v>=0?r.y:mix(r.y,streetY(x,z),-v/r.stoop)
}
function streetY(x,z){
 let h=settle(ground(x,z)),r=roadAt(x,z)
 if(r.gap>=1)return h
 let {a,b,w}=r.segment,u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1),[k,deck]=shelf(r.segment,t)
 return k?mix(h,settle(deck),k*(1-max(0,r.gap))):h
}
const far=[] // merged scenery with its own viewing distance
function chunks(m,reach){
 let all=new Map()
 return {
 at(x,z,size=384){let key=Math.floor(x/size)+':'+Math.floor(z/size);if(!all.has(key))all.set(key,{pos:[],uv:[],cols:[],faces:[]});return all.get(key)},
 done(shadow){for(let {pos,uv,cols,faces} of all.values()){let o=mesh(pos,uv,faces,m);if(cols.length)o.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));o.castShadow=!!shadow;o.geometry.computeBoundingSphere();far.push([o,reach])}}
 }
}
const lanes=[]
// Districts with stairs, drains and enterable shops: 1 Mallital, 2 Tallital above the stand, 3 the Mall Road shore.
function district(x,z){
 if(x>-1200&&x<-880&&z>-1500&&z<-1180)return 1
 if(x>-140&&x<130&&z>15&&z<240)return 2
 if(x<-790||x>90||z<-1330||z>-75)return 0
 let q=near({x,z});return q.s>60&&q.s<1560&&hypot(q.x-x,q.z-z)<75?3:0
}
function roads(){
 const meets=new Map(),mouths=[]
 for(let [w,,line] of city.roads)if(w>=2)line.forEach((p,i)=>{let k=p[0]+','+p[1];meets.set(k,(meets.get(k)||0)+(i&&i<line.length-1?2:1))})
 for(let [k,n] of meets)if(n>2)mouths.push(k.split(',').map(Number))
 for(let [w,name,line] of city.roads)for(let j=1;j<line.length;j++){
 let a=line[j-1],b=line[j],e={a,b,w,name,ya:graded.deck(a),yb:graded.deck(b)}
 for(let i=Math.floor((min(a[0],b[0])-13)/32);i<=Math.floor((max(a[0],b[0])+13)/32);i++)
 for(let k=Math.floor((min(a[1],b[1])-13)/32);k<=Math.floor((max(a[1],b[1])+13)/32);k++){
 let key=i*1000+k;if(!streets.has(key))streets.set(key,[]);streets.get(key).push(e)
 }
 }
 const masonry=chunks(new T.MeshLambertMaterial({map:plaster,vertexColors:true,side:T.DoubleSide,emissive:0x15130f}),900)
 for(let foot of [false,true]){
 const deckMesh=chunks(foot?new T.MeshLambertMaterial({map:asphalt.map,side:T.DoubleSide,color:0xe0d4be}):asphalt,foot?800:2600)
 for(let [w,name,line] of city.roads){
 if((w<2)!==foot)continue
 for(let j=1;j<line.length;j++){
 let a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),n=Math.ceil(len/3),{pos,uv,faces}=deckMesh.at((a[0]+b[0])/2,(a[1]+b[1])/2),first=pos.length/3
 let edges=[],deckLine={ya:graded.deck(a),yb:graded.deck(b)},stepped=foot&&!!district((a[0]+b[0])/2,(a[1]+b[1])/2)
 if(stepped)lanes.push([a,b,w,len])
 for(let k=0;k<=n;k++){
 let t=k/n,cx=a[0]+dx*t,cz=a[1]+dz*t,[hill,deck]=shelf(deckLine,t)
 for(let side of [-1,0,1]){
 let x=cx+side*w*dz/len,z=cz-side*w*dx/len
 let prev=k===0?line[j-2]:k===n?line[j+1]:null
 if(prev){
 let u=k===0?a[0]-prev[0]:prev[0]-b[0],v=k===0?a[1]-prev[1]:prev[1]-b[1]
 let m=clamp((u*dz-v*dx)/max(.01,hypot(u,v)*len+u*dx+v*dz),-1.45,1.45)
 x+=side*w*m*dx/len;z+=side*w*m*dz/len
 }
 let h=ground(x,z),y=h>-.25?max(foot?-.048:-.013,h+.18):settle(h)+.02
 y=mix(y,settle(deck)+.02,hill)
 pos.push(x,y,z);uv.push(x/6,z/6);if(side)edges.push([x,y,z,hill])
 if(k&&side>-1&&!stepped){let i=pos.length/3-1;faces.push(i-4,i-1,i,i-4,i,i-3)}
 }
 }
 // Retaining walls hold the downhill edge. Tall ones carry a parapet that stops vehicles.
 for(let side of [-1,1])for(let k=1;k<=n;k++){
 let p=edges[2*k-2+(side>0?1:0)],q=edges[2*k+(side>0?1:0)];if(!p[3]||!q[3])continue
 let ox=side*dz/len,oz=-side*dx/len,gp=ground(p[0]+ox*.4,p[2]+oz*.4),gq=ground(q[0]+ox*.4,q[2]+oz*.4),drop=(p[1]+q[1]-gp-gq)/2
 if(drop<.4)continue
 let mx=(p[0]+q[0])/2+ox,mz=(p[2]+q[2])/2+oz,open=!foot&&drop>1.25&&roadAt(mx,mz).gap>.75&&roadAt(p[0],p[2]).gap>-.2&&roadAt(q[0],q[2]).gap>-.2&&!mouths.some(m=>hypot(m[0]-mx,m[1]-mz)<10)&&!SCHOOLS.some(s=>hypot(s.road[0]-mx,s.road[1]-mz)<5.5),c=masonry.at(mx,mz)
 function quad(A,B,yA,yB,YA,YB,shade){
 let i=c.pos.length/3,l=hypot(A[0]-B[0],A[1]-B[1]);c.pos.push(A[0],yA,A[1],B[0],yB,B[1],B[0],YB,B[1],A[0],YA,A[1])
 c.uv.push(0,yA*.4,l*.4,yB*.4,l*.4,YB*.4,0,YA*.4);for(let j=0;j<4;j++)c.cols.push(...shade);c.faces.push(i,i+1,i+2,i,i+2,i+3)
 }
 let P=[p[0]+ox*.62,p[2]+oz*.62],Q=[q[0]+ox*.62,q[2]+oz*.62],I=[p[0]+ox*.34,p[2]+oz*.34],J=[q[0]+ox*.34,q[2]+oz*.34],rise=open?.72:0,stone=[1.25,1.17,1.03]
 quad(P,Q,gp-1.2,gq-1.2,p[1]+rise,q[1]+rise,stone)
 if(open){
 let paint=(j*7+k)%2?[1.7,1.64,1.45]:[.42,.42,.42]
 quad(I,J,p[1]-.1,q[1]-.1,p[1]+rise,q[1]+rise,paint)
 let i=c.pos.length/3;c.pos.push(I[0],p[1]+rise,I[1],J[0],q[1]+rise,J[1],Q[0],q[1]+rise,Q[1],P[0],p[1]+rise,P[1]);c.uv.push(0,0,1,0,1,.1,0,.1);for(let j=0;j<4;j++)c.cols.push(...paint);c.faces.push(i,i+1,i+2,i,i+2,i+3)
 indexPoly([[(I[0]+P[0])/2,(I[1]+P[1])/2],[(J[0]+Q[0])/2,(J[1]+Q[1])/2]],'curb',.72);lastEntry.parapet=true
 }else{let i=c.pos.length/3;c.pos.push(I[0],p[1],I[1],J[0],q[1],J[1],Q[0],q[1],Q[1],P[0],p[1],P[1]);c.uv.push(0,0,1,0,1,.1,0,.1);for(let j=0;j<4;j++)c.cols.push(...stone);c.faces.push(i,i+1,i+2,i,i+2,i+3)}
 }
 }
 }
 deckMesh.done()
 }
 masonry.done()
}
roads()
function paving(x,z,w,d,a=0,h=.003,m=asphalt){
 let g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);g.rotateY(a);g.translate(x,h,z)
 let p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)/6,p.getZ(i)/6)
 let o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o)
}
function shape(points,color,y){
 let g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
 g.rotateX(-PI/2);let o=new T.Mesh(g,mat(color));o.position.y=y;o.receiveShadow=true;scene.add(o)
}
shape(stadium,0xb39974,-.036)
paving(-10,-7,28,71,-.816,.006)
paving(-46,-42,26,29,.04,.012)
paving(-81,-38.4,69,12,.068,.015)
paving(-23,-31,42,29,-.36,.001)
paving(-61,-46.4,42,5.48,.092,.007)
let pavingStone=new T.MeshLambertMaterial({map:plaster,color:0xa39987})
paving(-81,-47,54,5,.068,-.018,pavingStone)
paving(-81,-29,58,9,.068,-.018,pavingStone)
for(let i=0;i<24;i++){
 let x=-105+i*2.37,z=-45-(x+81)*.068
 stamp(x,.037,z,2.36,.085,.245,i%2?0xeadfca:0x555352,.068)
 if(i%6===3){
 for(let j=0;j<4;j++)stamp(x,.46,z-.49-.141*j,2.05,.072,.124,0x865336,.068)
 for(let j=0;j<3;j++)stamp(x,.64+j*.13,z-.41,2.05,.109,.055,0x81553c,.068)
 for(let k of [-1,1]){stamp(x+k*.78,.48,z-.41,.058,.93,.072,0x24302e);stamp(x+k*.78,.23,z-.9,.069,.46,.075,0x24302e)}
 }
}
paving(-81,-30,51,8,.068,.011)
for(let [x,z,w,d,h] of [[-22,-6,19.6,13,13],[24,-6.8,18.4,13.8,12],[3,-13,25,13,15],[2,-18,39,11,14],[-6.45,-.78,9.87,9.84,3.8],[-15.8,3.93,4,1.68,1.48],[7,-3.97,4,1.8,1.48],[13,-4,1,1.9,1.48]]){
 let p=stand.localToWorld(vec(x,0,z))
 block(p.x,p.z,w,d,stand.rotation.y,'wall',h)
}

function station(){
 new GLTFLoader().load('stand.glb',({scene:root})=>{
 let materialMap=new Map(),merged=[]
 root.updateMatrixWorld(true)
 root.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material
 if(m.map){m.map.anisotropy=4;let decal=new T.Mesh(o.geometry,new T.MeshBasicMaterial({map:m.map,side:T.DoubleSide}));decal.applyMatrix4(o.matrixWorld);stand.add(decal);return}
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld)
 for(let a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a)
 if(!g.index){let ar=Array.from({length:g.attributes.position.count},(_,i)=>i);g.setIndex(ar)}
 let colors=new Float32Array(g.attributes.position.count*3)
 for(let j=0;j<colors.length;j+=3)m.color.clone().lerp(new T.Color(.18,.18,.18),.055).multiplyScalar(.9).toArray(colors,j)
 g.setAttribute('color',new T.BufferAttribute(colors,3));merged.push(g)
 })
 if(merged.length){
 let geometry=mergeGeometries(merged)
 if(geometry){let mo=new T.Mesh(geometry,age(new T.MeshLambertMaterial({vertexColors:true})));mo.castShadow=mo.receiveShadow=true;stand.add(mo)}
 else stand.add(root)
 }
 console.log('Station ready',stand.children.length)
 },undefined,e=>console.error('Station '+e))
}
station()
function sign(msg,x,z,ang,color='#105247',width=5,y=3.2){
 let can=document.createElement('canvas');can.width=512;can.height=96;let c=can.getContext('2d')
 c.fillStyle=color;c.fillRect(0,0,512,96);c.lineWidth=3;c.strokeStyle='#ebdbb5';c.strokeRect(5,5,502,86);c.font='bold 47px sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(msg,256,65,480)
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace
 let o=new T.Mesh(new T.PlaneGeometry(width,width*.1875),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=ang;scene.add(o);return o
}

// Some satellite footprints overlap a mapped road. Those would wall off the carriageway.
function overhang(p){for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/1.5);for(let k=0;k<n;k++){let r=roadAt(mix(a[0],b[0],k/n),mix(a[1],b[1],k/n));if(r.gap<.45&&r.segment.w>=2)return true}}return false}
function onRoad(p){
 for(let i=0;i<p.length;i++){
 let a=p[i],b=p[(i+1)%p.length],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/1.5)
 for(let k=0;k<n;k++){let r=roadAt(mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)),w=r.segment?.w;if(w>=2&&r.gap<-.7)return true}
 }
 return false
}
// Stable per-place variation that does not disturb the seeded sequence.
const chance=(x,z,k=0)=>{let v=sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)}
const BAZAARS=[[-1047,-1386,170],[-60,60,150],[-960,-1090,60],[-930,-1330,120]]
const fronts=[]
const built=new Map(),density=(x,z)=>built.get(Math.floor(x/96)+':'+Math.floor(z/96))||0
function architecture(){
 let groups=new Map()
 const walls=new T.MeshLambertMaterial({vertexColors:true,map:plaster,side:T.DoubleSide})
 walls.onBeforeCompile=sh=>{
 sh.uniforms.night=night;sh.fragmentShader='uniform float night;\n'+sh.fragmentShader
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`#include <color_fragment>
 vec2 q=vMapUv;
 vec3 grain=texture2D(map,q*.73).rgb;
 vec2 cell=fract(q);
 float seed=fract(sin(dot(floor(q),vec2(11.73,21.61)))*4733.51);
 vec2 r=abs(cell-vec2(.5,.54));
 float shade=.65+.52*grain.r;
 if(q.y>0.){
 float ao=smoothstep(0.,.19,1.-cell.y);
 shade*=.68+.32*ao;
 if(cell.y<.04)shade*=1.17;
 if(r.x<.309 && r.y<.322){
 vec3 windowColor=mix(vec3(.011,.021,.022),vec3(.09,.15,.17),cell.y*.71+seed*.27);
 if(seed>.75)windowColor=mix(windowColor,vec3(.37,.31,.21),.47+.08*sin(cell.x*128.));
 if(r.x>.268||r.y>.279||r.x<.013||abs(cell.y-.69)<.012)windowColor=vec3(.058,.046,.034);
 if(r.y>.301||r.x>.296)windowColor=diffuseColor.rgb*1.25;
 diffuseColor.rgb=windowColor;
 if(seed>.64&&r.x<.268&&r.y<.279)totalEmissiveRadiance+=mix(vec3(.95,.56,.24),vec3(.86,.76,.55),fract(seed*37.))*night*(.45+.5*cell.y);
 }else if(r.x<.34 && cell.y<.225 && cell.y>.19)shade*=1.45;
 }else{
 shade*=.87+.13*sin(q.x*148.);
 }
 diffuseColor.rgb*=shade;`)
 }
 let count=0
 for(let fp of footprints){
 let p=[],x=0,z=0
 for(let i=0;i<fp.length;i+=2){p.push([fp[i],fp[i+1]]);x+=fp[i];z+=fp[i+1]}
 x/=p.length;z/=p.length
 if(hypot(x+887,z+1139)<19||hypot(x+754,z+1244)<22||inside(x,z)||within(x,z,stadium)||hypot(x+937,z+1025)<16||hypot(x+81,z+22)<19||hypot(x+40,z+34)<17||hypot(x+51,z+46)<18||hypot(x+4,z+9)<34||hypot(x-18,z+18)<20||SITES.some(t=>t.clear&&hypot(x-t.x,z-t.z)<t.clear)||tarns.some(t=>within(x,z,t.shore)))continue
 let site=SITES.find(t=>hypot(x-t.x,z-t.z)<(t.hall||t.low||0))
 // Resolve obvious imagery offsets toward the pavement before making colliders.
 let clearance=roadAt(x,z).gap
 if(clearance<.4)continue
 for(let pt of p)for(let k=0;k<8&&roadAt(...pt).gap<.1;k++){pt[0]=mix(pt[0],x,.13);pt[1]=mix(pt[1],z,.13)}
 // A corner over the carriageway pulls the whole house back a little before it is dropped.
 for(let k=0;k<7&&overhang(p);k++)for(let pt of p){pt[0]=mix(pt[0],x,.05);pt[1]=mix(pt[1],z,.05)}
 // The same for corners that would close a stair or footway.
 let quarter=district(x,z)
 if(quarter)for(let k=0;k<9&&p.some((q,i)=>{let b=p[(i+1)%p.length],n=Math.ceil(hypot(q[0]-b[0],q[1]-b[1]));for(let j=0;j<n;j++){let X=mix(q[0],b[0],j/n),Z=mix(q[1],b[1],j/n);if(lanes.some(l=>edgeDist(X,Z,l[0],l[1])<.8))return true}});k++)for(let q of p){q[0]=mix(q[0],x,.05);q[1]=mix(q[1],z,.05)}
 if(onRoad(p))continue
 let floors=1+Math.floor(rnd()*2.9)+(hypot(x+470,z+640)<800?1:0),ys=p.map(v=>ground(...v)),bottom=min(...ys)-1,top=max(...ys)+floors*3.14
 let col=new T.Color(pick([0xebe1cf,0xc2b7a3,0xe4dcd3,0xd3cbb9,0xf1e4c9,0xb5997a,0xafbdb7,0xd9a28a,0xf3e5da,0xd6d7bf,0xdbba86]))
 if(site){floors=site.floors;top=max(...ys)+floors*3.14;col.set(site.wall)}
 // Houses under the ropeway stay low enough for the cabins to pass.
 let limit=rope.ceiling(p,within);if(top>limit){floors=max(1,min(floors,Math.floor((limit-max(...ys))/3.14)));top=max(...ys)+floors*3.14}
 let roof=new T.Color(pick([0x7d3631,0x6c342d,0xa34634,0x6a7371,0x45584d,0x52665a,0x905343,0x948477,0x4f5958]));if(site)roof.set(site.roof)
 if(top>limit+.5)continue // stands in the path of the cabins even at one storey
 let cell=Math.floor(x/96)+':'+Math.floor(z/96);built.set(cell,(built.get(cell)||0)+1)
 let key=Math.floor(x/256)*500+Math.floor(z/256)
 if(!groups.has(key))groups.set(key,{pos:[],uv:[],cols:[],faces:[]})
 let {pos,uv,cols,faces}=groups.get(key)
 function vertex(v,y,u,t,c,light=1){pos.push(v[0],y,v[1]);uv.push(u,t);cols.push(c.r*light,c.g*light,c.b*light)}
 let area=0
 for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}
 if(area>0)p.reverse()
 let shopEdge=-1,mine=[]
 if(p.length===4&&quarter)for(let i=0;i<4;i++){
 let f=frontage(p[i],p[(i+1)%4]);for(let s of data.stores)if(hypot(f.x-s.at[0],f.z-s.at[1])<2){let r=fit(p,f,s,within);if(r){mine.push(r);shopEdge=i}}
 }
 if(mine.length){
 // One level floor for every room of the house, clear of the ground beneath it.
 let f=mine[0].f,y=-9;for(let r of mine)for(let i=0;i<=6;i++)for(let j=0;j<=6;j++)y=max(y,streetY(...f.out(r.u+(i/6-.5)*r.W,j/6*r.D)))
 mine.sort((a,b)=>a.u-b.u).forEach((r,i)=>{let m=mine[i-1],n=mine[i+1];r.from=m?(m.u+m.W/2+r.u-r.W/2)/2:-r.f.len/2;r.to=n?(n.u-n.W/2+r.u+r.W/2)/2:r.f.len/2})
 for(let r of mine){r.y=y+.03;r.stoop=clamp((r.y-streetY(...f.out(r.u,-1.2)))*1.6,1,1.8);r.rise=r.y-streetY(...f.out(r.u,-r.stoop));rooms.push(r)
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)markRoom(...f.out(r.u+(i/8-.5)*r.W,-r.stoop+j/8*(r.D+r.stoop)))}
 top=max(top,y+HEIGHT+.9)
 }
 for(let i=0;i<p.length;i++){
 let a=p[i],b=p[(i+1)%p.length],len=hypot(a[0]-b[0],a[1]-b[1]),n=max(1,Math.round(len/2.93)),j=pos.length/3,o=8+Math.floor(rnd()*13),t=o+(top-bottom)/3.14
 if(i===shopEdge){
 // The street wall is built around the open shop fronts.
 let f=mine[0].f,at=-len/2,panel=(u0,u1,y0,y1)=>{let j=pos.length/3,q=v=>(v/len+.5)*n,r=y=>o+(y-bottom)/3.14;for(let [u,y] of [[u0,y0],[u1,y0],[u1,y1],[u0,y1]])vertex(f.out(u,0),y,q(u),r(y),col,y===bottom?.53:1);faces.push(j,j+1,j+2,j,j+2,j+3)}
 for(let r of mine.sort((a,b)=>a.u-b.u)){panel(at,r.u-r.W/2,bottom,top);panel(r.u-r.W/2,r.u+r.W/2,bottom,r.y);panel(r.u-r.W/2,r.u+r.W/2,r.y+HEIGHT-.1,top);at=r.u+r.W/2}
 panel(at,len/2,bottom,top)
 }else{
 vertex(a,bottom,0,o,col,.53);vertex(b,bottom,n,o,col,.53);vertex(b,top,n,t,col);vertex(a,top,0,t,col)
 faces.push(j,j+1,j+2,j,j+2,j+3)
 }
 let mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ang=atan2(a[1]-b[1],b[0]-a[0])
 let market=BAZAARS.some(([u,v,R])=>hypot(mx-u,mz-v)<R),base=ground(mx,mz)
 if(len>3&&roadAt(mx,mz).gap<10&&(market||hypot(mx+440,mz+610)<1450)){
 if(len>(market?3:5)&&roadAt(mx,mz).gap<6.5&&(market||base<1.2&&hypot(mx+465,mz+600)<798)){
 if(base<1.2)base=0
 if(i===shopEdge)base=mine[0].y
 else if(quarter)fronts.push({quarter,x:mx,z:mz,ang,len,base})
 let face=(d,y,w,h,D,c,tilt=0)=>stamp(mx+sin(ang)*d,base+y,mz+cos(ang)*d,w,h,D,c,ang,cube,tilt)
 if(i!==shopEdge)face(.04,1.25,len-.26,2.58,.14,0x223333)
 let burgundy=pick([0x3b584c,0x803a32,0x263b48,0xa3774e])
 face(.24,2.75,len-.08,.69,.43,burgundy)
 // No awning where a raised lane or stair passes at that height.
 let tip=[mx+sin(ang)*1.4,mz+cos(ang)*1.4];if(roadAt(...tip).gap>.2||floorY(...tip)<base+.3)face(.76,2.41,len,.084,1.5,burgundy,.19)
 if(i!==shopEdge)for(let i=.18;i<len;i+=1.7)stamp(a[0]+i*cos(ang)+.2*sin(ang),base+1.24,a[1]-i*sin(ang)+.2*cos(ang),.087,2.5,.078,0x99735b,ang)
 }
 for(let f=0;f<floors;f++){
 let y=top-f*3.14
 stamp(mx,y,mz,len+.24,.16,.91,f?0xcfc3ab:roof,ang)
 if(f){stamp(mx+sin(ang)*.45,y+.89,mz+cos(ang)*.45,len,.062,.057,0x27332e,ang)
 for(let k=.3;k<len;k+=1.3)stamp(a[0]+cos(ang)*k+sin(ang)*.45,y+.45,a[1]-sin(ang)*k+cos(ang)*.45,.05,.9,.05,0x2b3430,ang)}
 }
 }
 }
 // Four-sided houses get a pitched tin roof with eaves. The rest stay flat, some with a water tank.
 let l0=hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),l1=p.length>3?hypot(p[1][0]-p[2][0],p[1][1]-p[2][1]):0,small=min(l0,l1)
 if(p.length===4&&small>3.4&&small<19&&(site||chance(x,z)>.3)){
 let q=l0>=l1?p:[p[1],p[2],p[3],p[0]],out=q.map(([a,b])=>{let d=hypot(a-x,b-z);return [a+(a-x)/d*.62,b+(b-z)/d*.62]}),e=top-.12,rise=small*(site?.42:.24+.16*chance(x,z,1))
 let m1=[(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2],m2=[(q[3][0]+q[0][0])/2,(q[3][1]+q[0][1])/2],in1=small/max(l0,l1)*.42*(chance(x,z,2)>.5)
 let r1=[mix(m1[0],m2[0],in1),mix(m1[1],m2[1],in1)],r2=[mix(m2[0],m1[0],in1),mix(m2[1],m1[1],in1)]
 function slope(...v){let j=pos.length/3;v.forEach(([t,y],i)=>vertex(t,y,(l0>=l1?1:1)*(i===1||i===2?max(l0,l1):0)*.26,-1200,roof,i>1?1.06:.93));for(let i=2;i<v.length;i++)faces.push(j,j+i,j+i-1)}
 slope([out[0],e],[out[1],e],[r1,e+rise],[r2,e+rise]);slope([out[2],e],[out[3],e],[r2,e+rise],[r1,e+rise]);slope([out[1],e],[out[2],e],[r1,e+rise]);slope([out[3],e],[out[0],e],[r2,e+rise])
 }else{
 let j=pos.length/3
 for(let v of p)vertex(v,top,v[0]*.26,-1200+v[1]*.26,roof)
 for(let tri of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]))faces.push(j+tri[2],j+tri[1],j+tri[0])
 if(abs(area)>90&&within(x,z,p)&&chance(x,z,3)>.35){
 stamp(x,top+.85,z,.66,1.5,.66,chance(x,z,4)>.3?0x15181a:0xd8dbd6,0,cyl);stamp(x,top+1.66,z,.27,.16,.27,0x15181a,0,cyl)
 if(chance(x,z,5)>.5)stamp(x+1.7,top+.4,z,1,.8,.42,0xd9dad2)
 }
 }
 if(mine.length)for(let q of solids(p,mine[0].f,mine))indexPoly(q,'wall',top-ground(x,z));else indexPoly(p,'wall',top-ground(x,z))
 count++
 }
 for(let {pos,uv,faces,cols} of groups.values()){
 let o=mesh(pos,uv,faces,walls);o.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));o.castShadow=true;o.geometry.computeBoundingSphere();far.push([o,2100])
 }
 console.log('Mapped buildings '+count)
}
architecture()
function lakeside(){
 // Roadways guest house and six shop bays facing the lake.
 let cx=-83,cz=-21.5,a=.07
 function local(u,v){return [cx+u*cos(a)+v*sin(a),cz-u*sin(a)+v*cos(a)]}
 function piece(u,y,v,w,h,d,c,tilt=0){let [x,z]=local(u,v);stamp(x,y,z,w,h,d,c,a,cube,tilt)}
 block(cx,cz,26,8,a)
 piece(0,3.37,0,26,6.95,8,0xc9bdac)
 for(let side of [-1,1]){
 piece(0,7.47,side*2.32,27.35,.18,4.99,0x9e3736,side*.31)
 for(let i=-13.5;i<13.6;i+=.34)piece(i,7.57,side*2.32,.043,.046,4.97,0xb74642,side*.31)
 }
 for(let i=-3;i<=3;i++){
 let x=i*4.2;piece(x,1.94,-4.29,.67,3.88,.78,0x76675b)
 for(let row=0;row<19;row++)for(let k=0;k<2;k++)piece(x+.31*(k-.5)+rnd()*.032,row*.2+.11,-4.69,.3,.18,.038,pick([0x978d81,0x736963,0xaa9788,0x665f59]))
 for(let y of [.62,2.93,3.7])piece(x,y,-4.3,.83,.089,1,0x853835)
 if(i===3)continue
 x+=2.1
 piece(x,1.77,-4.06,3.55,3.48,.1,0x2c3f46)
 for(let k=-1;k<=1;k++){piece(x+k*1.1,1.48,-4.14,.069,2.95,.14,0x563d31);piece(x+k*1.13,5.19,-4.04,.977,1.57,.12,0x30444a)}
 for(let y of [.17,2.97,4.33,6.07])piece(x,y,-4.13,3.57,.13,.17,0x5a433a)
 let [mx,mz]=local(x,-4.38)
 sign(['SARAS MART','सरोवर क्राफ्ट','ORGANIC UTTARAKHAND','उत्तराखण्ड परिवहन निगम','TALLITAL','नैनीताल'][i+3],mx,mz,a+PI,'#70372b',3.48,3.22)
 for(let k=-5;k<=5;k++)piece(x+k*.36,4.73,-4.72,.041,.85,.046,0x2c3531)
 }
 piece(0,4.13,-4.4,26.8,.18,1.64,0xe2d9c9)
 piece(0,5.11,-4.73,26.35,.077,.077,0x30281f)
 piece(0,6.52,-4.48,26.91,.21,1.36,0x623c30)
 for(let [x,z,d] of [[-58.5,-36.4,9],[-88,-33.4,15]]){
 stamp(x,.13,z,d,.26,2.38,0xded7bf,.068,rounded)
 stamp(x,.275,z,d-1,.19,1.59,0x445837,.068,rounded)
 for(let i=-d/2+1;i<d/2-.7;i+=.65)stamp(x+i,.47,z-i*.068,.55,.27+rnd()*.22,.63,pick(greens),0,oak)
 block(x,z,d,2.4,.068,'curb',.54)
 }
 for(let [x,z] of [[-71,-39],[-103,-37.1]]){
 stamp(x,.023,z,3.2,.008,11.3,0x984a42,.068)
 for(let j=-6;j<=6;j++)stamp(x+j*.061,.031,z+j*.87,3.12,.01,.42,0xf4ecd9,.068)
 }
 for(let i=0;i<5;i++){
 let x=-50+i*4,z=-54-i*1.2
 if(!inside(x,z)&&!obstacle(x,z,1))tree(x,0,z,1.25+i*.08)
 }
}
lakeside()
// Surveyed outlines are used at the waterfront. Elevations and joinery are interpretations.
function mallital(){
 let slab=scene.children.find(o=>o.material===mats.get(0xb39974))
 if(slab){
 slab.material=new T.MeshLambertMaterial({map:plaster,color:0xd1b48f})
 let p=slab.geometry.attributes.position,uv=slab.geometry.attributes.uv
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/7,p.getZ(i)/7)
 }
 function venue(x,z,a,w,d,h,club){
 let at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
 function piece(u,y,v,W,H,D,c,tilt=0){
 let [X,Z]=at(u,v);stamp(X,y,Z,W,H,D,c,a,cube,tilt)
 }
 block(x,z,w,d,a,'wall',h+3)
 piece(0,h/2,0,w,h,d,club?0xe6d6b9:0xebe5dc)
 for(let side of [-1,1]){
 piece(0,h+1.19,side*(d/4+.43),w+1.9,.26,d/2+1.31,club?0xac3930:0x504943,side*.26)
 piece(0,h,side*d/2,w+1.2,.32,1.5,0xece4d6)
 for(let i=-w/2+1.5;i<w/2;i+=2.8){
 piece(i,2.48,side*(d/2+.05),1.95,3.24,.19,0x293837)
 for(let j=-1;j<2;j++)piece(i+j*.68,2.48,side*(d/2+.19),.079,3.28,.076,0xeee3cb)
 piece(i,3.42,side*(d/2+.18),2,.077,.1,0xf1ede2)
 if(!club)piece(i,6.77,side*(d/2+.09),1.58,2.04,.22,0x34434b)
 }
 piece(0,4.53,side*(d/2+.59),w+.83,.26,2.1,club?0x913530:0x9c9485,side*.067)
 for(let i=-w/2;i<=w/2;i+=3)piece(i,2.23,side*(d/2+1.42),.15,4.45,.15,0xe5decb)
 let [X,Z]=at(0,side*(d/2+.48))
 sign(club?'BOAT HOUSE CLUB LTD.  ·  NAINITAL':'CAPITOL CINEMA',X,Z,a+(side<0?PI:0),club?'#22534a':'#24436b',club?9.9:13,club?5.05:8.63)
 }
 if(club){
 piece(0,.14,d/2+2,w+3,.34,4.7,0xb8ac91)
 for(let i=-w/2;i<w/2;i+=.48)piece(i,.7,d/2+4.31,.072,.97,.067,0x24554a)
 piece(0,1.21,d/2+4.31,w,.08,.12,0xe0dcca)
 }else{
 piece(0,h+.4,-d/2,w*.68,2.3,.61,0xe3dcce)
 for(let i=-2;i<=2;i++)piece(i*5.7,4.1,-d/2-1.18,5.62,.72,.15,i%2?0x9b392b:0x244e4c)
 }
 }
 venue(-887,-1139,1.02,34,19,9.45,false)
 venue(-753.6,-1245,-.49,42,18,5.94,true)
 // Low pavilions and finials of the temple court
 let x=-936.4,z=-1025.2
 paving(x-3,z,21,27,.15,-.019,pavingStone)
 for(let [u,v,r] of [[0,0,4.25],[-7,-6,2.26],[-7,6,2.31]]){
 block(x+u,z+v,r*1.75,r*1.75,0,'wall',7)
 stamp(x+u,1.84,z+v,r,3.64,r,0xeadfc9,PI/8,new T.CylinderGeometry(1,1,1,8))
 for(let i=0;i<8;i++){
 let a=i*PI/4
 stamp(x+u+sin(a)*r*.94,1.83,z+v+cos(a)*r*.94,r*.56,2.83,.23,0x943822,a)
 stamp(x+u+sin(a)*r*.974,1.71,z+v+cos(a)*r*.974,r*.44,2.58,.25,0x493029,a)
 }
 stamp(x+u,3.66,z+v,r*1.22,.193,r*1.22,0xd6a244,PI/8,cyl)
 stamp(x+u,5.1,z+v,r*1.28,2.86,r*1.28,0xaf2f27,PI/8,pine)
 stamp(x+u,6.57,z+v,.28,.64,.28,0xe4ab44,0,sphere)
 stamp(x+u,7.49,z+v,.051,1.54,.05,0xdcae55)
 stamp(x+u+.54,8.03,z+v,1.06,.58,.04,0xe7562c)
 }
 tree(x-9,0,z+1,1.71)
 for(let j=0;j<14;j++){
 stamp(x-6+j*.85,.235,z-10,.27,.46,.27,0x98513d,0,cyl)
 stamp(x-6+j*.85,.692,z-10,.34,.4,.34,pick(greens),0,oak)
 }
 for(let i=0;i<6;i++){
 let x=-978+i*12,z=-1255+i*7
 stamp(x,.087,z,.018,.02,9,0xe6d9c0,-.5)
 }
 stamp(-940,2.8,-1213,.043,5.6,.043,0x45494a,0,cyl)
 stamp(-939.32,5.21,-1213,1.33,.76,.027,0xb4231e)
}
mallital()


// Stairs, drains, bunting, signs and goods for the lanes of every built-up district().
function streetLife(){
 const stone=[0xa79c8a,0x9b917f,0xb0a593,0x948b7c]
 for(let [a,b,w,len] of lanes){
 let dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len,ang=atan2(dx,dz),grade=abs(floorY(...b)-floorY(...a))/len,tread=clamp(.17/max(grade,.01),.34,.95),n=max(1,Math.round(len/tread))
 for(let i=0;i<n;i++){let t=(i+.5)/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);if((streets.get(cell(x,z))||[]).some(e=>e.w>=2&&sqrt(edgeDist(x,z,e.a,e.b))<e.w-.1))continue;stamp(x,floorY(x,z)-.21,z,w*2,.5,len/n+(grade<.1?-.02:.03),stone[Math.floor(chance(x,z,6)*4)],ang)}
 if(grade<.16)continue
 // A handrail climbs beside the steep flights.
 let m=max(1,Math.round(len/2.4)),o=w-.12,last=null
 for(let i=0;i<=m;i++){
 let x=mix(a[0],b[0],i/m)+dz*o,z=mix(a[1],b[1],i/m)-dx*o,y=floorY(x,z),clear=lanes.every(l=>l[0]===a&&l[1]===b||sqrt(edgeDist(x,z,l[0],l[1]))>l[2])&&(roadAt(x,z).segment?.w<2||roadAt(x,z).gap>0)
 if(clear){stamp(x,y+.5,z,.05,1.02,.05,0x2f5a4c);if(last){let l=hypot(x-last[0],z-last[2]);stamp((x+last[0])/2,(y+last[1])/2+1,(z+last[2])/2,.055,.055,hypot(l,y-last[1])+.02,0x2f5a4c,ang,cube,-atan2(y-last[1],l))}}
 last=clear?[x,y,z]:null
 }
 }
 const flags=[0xc93f2c,0xe6b23a,0x3f7f5a,0x2f5c9a,0xf0e6cf]
 for(let [w,,line] of city.roads){
 if(w<2)continue
 let run=0,string=9
 for(let j=1;j<line.length;j++){
 let [x,z]=line[j-1],[u,v]=line[j],len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;let quarter=district((x+u)/2,(z+v)/2);if(!quarter||len<.5)continue
 // Covered drain on the uphill side.
 let side=ground(x+dz*(w+2),z-dx*(w+2))>ground(x-dz*(w+2),z+dx*(w+2))?1:-1
 if(inside(x+dx*len/2+side*dz*(w+9),z+dz*len/2-side*dx*(w+9)))side=-side // never on the lake side
 for(let d=.6;d<len;d+=1.2){
 let px=x+dx*d+side*dz*(w+.24),pz=z+dz*d-side*dx*(w+.24),y=floorY(px,pz)
 if(roadAt(px,pz).gap<.14||obstacle(px,pz,.2)||roomAt(px,pz,1)||abs(y-floorY(x+dx*d,z+dz*d))>.4)continue
 let i=Math.floor((run+d)/1.2),tilt=-atan2((floorY(px+dx*.5,pz+dz*.5)-floorY(px-dx*.5,pz-dz*.5)),1)
 if(i%5===4)stamp(px,y+.03,pz,.4,.07,1.12,0x4b5152,atan2(dx,dz),cube,tilt);else stamp(px,y+.03,pz,.42,.07,1.16,stone[i%4],atan2(dx,dz),cube,tilt)
 }
 run+=len
 for(;string<run;string+=17){
 let d=len-(run-string),cx=x+dx*d,cz=z+dz*d;if(quarter===3||quarter===1&&hypot(cx+1047,cz+1386)>125)continue
 let top=floorY(cx,cz)+5.1,h=w+1.6
 for(let i=0;i<=12;i++){let t=i/6-1;stamp(cx+dz*t*h,top-.5*(1-t*t),cz-dx*t*h,.24,.3,.015,flags[i%5],atan2(-dz,-dx)+PI)}
 }
 }
 }
 // Trade signs on the mapped frontages. Every name is invented.
 const names=[['VERMA CLOTH HOUSE','#6b2f3a'],['SAH & SONS TAILORS','#2f4a6b'],['NEW HILL FOOTWEAR','#3b5a3a'],['BAZAAR WATCH CO.','#5a3a22'],['GAUR UTENSILS','#23405a'],['श्री फल भण्डार','#7a4a1c'],['PAHARI SPICES','#8a3a22'],['TOY CORNER','#2c5a5a'],['MODERN STATIONERS','#4a3a6b'],['उत्तराखण्ड हस्तशिल्प','#6b2f3a']]
 const mall=[['HIMALAYA HANDICRAFTS','#6b2f3a'],['LAKE VIEW TOURS','#23405a'],['CLASSIC SHAWLS','#4a3a6b'],['PINE CONE CURIOS','#3b5a3a'],['MALL PHOTO STUDIO','#2f4a6b'],['कुमाऊँ शॉल','#8a3a22'],['HILL QUEEN HOTEL','#5a3a22'],['BOAT & BITE','#2c5a5a']]
 let used=[],count=[0,0,0,0],most=[0,26,18,34]
 for(let f of fronts){
 let nx=sin(f.ang),nz=cos(f.ang),i=count[f.quarter],set=f.quarter===3?mall:names
 if(f.len>4&&i<most[f.quarter]&&!used.some(q=>hypot(q[0]-f.x,q[1]-f.z)<(f.quarter===3?16:7))){
 used.push([f.x,f.z]);count[f.quarter]++;let o=board(set[i%set.length][0],f.x+nx*.48,f.z+nz*.48,f.ang,set[i%set.length][1],min(f.len-.6,3.7),f.base+2.76);o.userData.reach=95;o.clear()
 }
 // Crates of produce where the pavement is deep enough to walk past.
 for(let e of [-1,1]){
 let u=e*(f.len/2-.9),x=f.x+cos(f.ang)*u+nx*.75,z=f.z-sin(f.ang)*u+nz*.75
 if(chance(x,z,8)<.35||roadAt(x,z).gap<1.1||obstacle(x,z,.5)||roomAt(x,z,1)||rooms.some(r=>hypot(r.door[0]-x,r.door[1]-z)<2.6))continue
 let y=floorY(x,z),c=pick([0xc9502c,0xe0a92e,0x5f8a3a,0xb03038,0xe8ddc0])
 stamp(x,y+.22,z,1,.44,.62,0x8a6844,f.ang);stamp(x,y+.45,z,.9,.03,.52,0x4b3726,f.ang)
 for(let a=0;a<5;a++)for(let b=0;b<3;b++)stamp(x+cos(f.ang)*(a-2)*.17+nx*(b-1)*.16,y+.5,z-sin(f.ang)*(a-2)*.17+nz*(b-1)*.16,.09,.085,.09,c,a+b,oak)
 block(x,z,1,.62,f.ang,'wall',.6)
 }
 }
}
const details=[] // signs and other single objects, hidden beyond a short distance
const board=(...a)=>{let o=sign(...a);o.material.side=T.FrontSide;let back=new T.Mesh(o.geometry,o.material);back.rotation.y=PI;back.position.z=-.03;o.add(back);details.push(o);return o}
for(let r of rooms)furnish(r,{stamp,cyl,sphere,pine,oak,chance,sign:board,bright:c=>new T.Color(c).multiplyScalar(1.45),lamp:(...p)=>lamps.push(p),
 solid(p,h,type='wall'){indexPoly(p,type,h);return lastEntry},
 shutter(x,y,z,w,h,a){
 let parts=[[0,0,0,w,h,.05],[0,-h/2+.1,.06,.5,.05,.05]];for(let i=0;i<14;i++)parts.push([0,(i/13-.5)*(h-.12),.035,w-.04,.06,.05])
 let o=new T.Mesh(mergeGeometries(parts.map(([X,Y,Z,W,H,D])=>new T.BoxGeometry(W,H,D).translate(X,Y,Z))),mat(0x7c868a));o.position.set(x,y,z);o.rotation.y=a;o.visible=false;scene.add(o);return o
 }})
streetLife()
const solid=(x,z,w,d,a,h)=>(block(x,z,w,d,a,'wall',h),lastEntry)
const front=lakefront({T,stamp,block,ground,floorY,roadAt,inside,obstacle,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,city,traders:data.stalls,lamp:(...p)=>lamps.push(p),
 solid})
const upland=hill({T,stamp,solid,ground,floorY,roadAt,obstacle,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,traders:data.stalls,stall:front.stall,deck,deckAt,rope,line:city.cable,lamp:(...p)=>lamps.push(p)})
const cableway=landmarks({rope,T,stamp,block,ground,roadAt,inside,obstacle,within,floorY,tree,sign:board,scene,mat,part,grp,cube,cyl,sphere,cone:pine,details,city,chance,BAZAARS})
const grounds=estate({T,stamp,solid,ground,floorY,roadAt,obstacle,within,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,traders:data.stalls,stall:front.stall,deck,deckAt,course:city.golf,$,lamp:(...p)=>lamps.push(p)})
for(let t of tarns){
 let g=new T.ShapeGeometry(new T.Shape(t.shore.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-PI/2)
 let o=new T.Mesh(g,new T.MeshStandardMaterial({color:0x1d4b4c,roughness:.12,metalness:.35}));o.position.y=t.y+.12;scene.add(o);indexPoly(t.shore,'water',2)
}
for(let r of rooms)r.settled()
// Mapped woodland is dense, open hillside is scattered and villages stay clear.
const woods=city.woods.map(p=>({p,x0:min(...p.map(v=>v[0])),x1:max(...p.map(v=>v[0])),z0:min(...p.map(v=>v[1])),z1:max(...p.map(v=>v[1]))}))
const wooded=(x,z)=>woods.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1&&within(x,z,w.p))
for(let i=0;i<(hd?118000:52000);i++){
 let x=-3920+rnd()*6940,z=-4130+rnd()*8600,h=ground(x,z)
 if(abs(h)<1||rnd()>.74&&!wooded(x,z)||roadAt(x,z).gap<2.6||obstacle(x,z,2)||SITES.some(t=>hypot(x-t.x,z-t.z)<(t.open||0))||upland.keep(x,z)||grounds.keep(x,z)||rnd()>.06&&within(x,z,city.golf))continue
 tree(x,h-.6,z,1.21+rnd()*1.53,true)
 block(x,z,.45,.45,0,'tree')
}
// Lamp posts carrying overhead wires, along the wider roads wherever people live.
{
 let wires=new Map()
 for(let [w,name,line] of city.roads){
 if(w<2)continue
 let left=20,last=null
 for(let j=1;j<line.length;j++){
 let [x,z]=line[j-1],[u,v]=line[j],l=hypot(u-x,v-z)
 while(left<l){
 let t=left/l,px=mix(x,u,t)-(v-z)/l*(w+.75),pz=mix(z,v,t)+(u-x)/l*(w+.75);left+=38
 if(!density(px,pz)||deckAt(px,pz)!=null||inside(px,pz)||obstacle(px,pz,.3)||roadAt(px,pz).gap<.4||hypot(px+40,pz+20)<120){last=null;continue}
 let y=max(0,ground(px,pz)),top=max(y,floorY(mix(x,u,t),mix(z,v,t)))+6.1
 stamp(px,(y+top)/2-.3,pz,.075,top-y+.6,.075,0x59605f,0,cyl);block(px,pz,.2,.2,0,'tree')
 if(w>3){stamp(px+(v-z)/l*.5,top-.35,pz-(u-x)/l*.5,.24,.1,.5,0xffe9bd,-atan2(u-x,z-v)+PI/2);lamps.push([px+(v-z)/l*.6,top-.5,pz-(u-x)/l*.6])}
 if(last&&hypot(last[0]-px,last[2]-pz)<60){
 let key=Math.floor(px/384)+':'+Math.floor(pz/384);if(!wires.has(key))wires.set(key,[])
 for(let d of [0,.32])for(let k=0;k<4;k++)for(let t of [k/4,(k+1)/4])wires.get(key).push(mix(last[0],px,t),mix(last[1],top,t)-.12-d-t*(1-t)*2.6,mix(last[2],pz,t))
 }
 last=[px,top,pz]
 }
 left-=l
 }
 }
 let wire=new T.LineBasicMaterial({color:0x1c2022,transparent:true,opacity:.6})
 for(let v of wires.values()){let o=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)),wire);o.geometry.computeBoundingSphere();scene.add(o);far.push([o,190])}
}
// Roads that carry on beyond the map end at a visible checkpost.
const links=new Map();for(let [w,,line] of city.roads)if(w>=2)line.forEach((p,i)=>{let k=p.join();links.set(k,(links.get(k)||0)+(i&&i<line.length-1?2:1))})
for(let [w,name,line] of city.roads)if(w>=2)for(let [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){
 if(links.get(p.join())>1)continue
 if(valid(...p)&&p[0]>-3880&&p[0]<2980&&p[1]>-4090&&p[1]<4440)continue
 let l=hypot(q[0]-p[0],q[1]-p[1]),a=-atan2(q[0]-p[0],p[1]-q[1]),k=1
 let x=p[0],z=p[1];for(let j=0;j<120&&!valid(x,z);j++){x+=(q[0]-p[0])/l;z+=(q[1]-p[1])/l}
 x+=(q[0]-p[0])/l*5;z+=(q[1]-p[1])/l*5
 let y=floorY(x,z);stamp(x,y+1,z,w*2,.16,.13,0xc93f2c,a);for(let i=-2;i<=2;i+=2)stamp(x+cos(a)*i*w*.4,y+1,z-sin(a)*i*w*.4,w*.32,.17,.14,0xf2ead8,a)
 stamp(x+cos(a)*w,y+.6,z-sin(a)*w,.2,1.2,.2,0x2c3233,a);block(x,z,w*2,.5,a,'wall',1.3)
}
for(let i=0;i<N;i++){
 let {s}=pts[i],w=wide(s)
 if(i%5===0&&s>50&&s<L-112){
 let v=at(s,w+2.3+rnd()*3)
 if(!inside(v.x,v.z)&&!obstacle(v.x,v.z,1)&&roadAt(v.x,v.z).gap>1.25){tree(v.x,ground(v.x,v.z),v.z,1.1+rnd()*.75);block(v.x,v.z,.43,.43,0,'tree')}
 }
 if(i%14===0&&s<1430)pathStamp(s,0,.012,.097,.01,3.3,0xe0d9c2)
 if(i%17===0){
 let b=at(s,-32-rnd()*84)
 if(inside(b.x,b.z))boat(b.x,b.z,rnd()*PI)
 }
}
// Follow the actual waterline. Pedestrians can vault into the lake, vehicles hit the parapet.
for(let i=0;i<geo.lake.length-1;i++){
 let [x,z]=geo.lake[i],[u,v]=geo.lake[i+1],l=hypot(u-x,v-z),n=Math.ceil(l/3),a=-atan2(u-x,z-v)
 for(let k=0;k<n;k++){
 let t=(k+.5)/n,X=mix(x,u,t),Z=mix(z,v,t)
 if(roadAt(X,Z).gap<-.3)continue
 let gap=(k===0&&i%3===0)||hypot(X+77,Z+53)<2.3
 stamp(X,-.04,Z,.37,.21,l/n+.04,0xb7ad97,a)
 if(gap)continue
 indexPoly([[mix(x,u,k/n),mix(z,v,k/n)],[mix(x,u,(k+1)/n),mix(z,v,(k+1)/n)]],'curb',1.12)
 for(let y of [.25,.94,1.06])stamp(X,y,Z,.065,.066,l/n+.02,0x225447,a)
 for(let j=-2;j<=2;j++)stamp(X+sin(a)*j*l/n/5,.53,Z+cos(a)*j*l/n/5,.04,1,.04,0x24554b,a)
 if(k%8===1){
 stamp(X,1.91,Z,.066,3.82,.066,0x1b332f,0,cyl);stamp(X,3.99,Z,.22,.46,.22,0xffebbc);lamps.push([X,3.99,Z]);stamp(X,4.32,Z,.31,.24,.31,0x183533,0,pine)
 }
 }
}
function boat(x,z,a){
 let color=pick([0xa12d23,0x1b597c,0xd89b35,0x3e5c45])
 for(let side of [-1,1])for(let j=-4;j<=4;j++){
 let d=.66-.027*j*j,v=j*.566,ang=a+atan2(-.054*j*side,.566)
 let X=x+cos(a)*d*side+sin(a)*v,Z=z-sin(a)*d*side+cos(a)*v
 stamp(X,.034+.006*j*j,Z,.095,.39,.63,color,ang)
 stamp(X,.23+.006*j*j,Z,.105,.047,.644,0xd8b078,ang)
 }
 stamp(x,.021,z,1.02,.05,3.67,0x87502c,a)
 for(let j=-1;j<2;j++)stamp(x+sin(a)*j*.827,.23,z+cos(a)*j*.827,1.128,.067,.199,0xefd9aa,a)
}
commit()

const charcoal=0x1b2229, chrome=0xc0bfb5,glazing=0x203846,red=0x9f2921
function blob(g,w,d){
 let a=new T.Mesh(new T.CircleGeometry(1,21),new T.MeshBasicMaterial({color:0x0f141b,transparent:true,opacity:.31,depthWrite:false}));a.scale.set(w,d,1);a.rotation.x=-PI/2;a.position.y=.031;g.add(a)
}
function wheels(g,x,z,r,ty=.19){
 let tire=part(g,cyl,0x121718,x,r,z,r,ty,r);tire.rotation.z=PI/2
 let hub=part(g,cyl,0x909a99,x,r,z,r*.582,ty+.042,r*.582);hub.rotation.z=PI/2
}
// Loft cross sections from the sole upward. Shared vertex normals round the contour.
function loft(parent,color,sections,n=20,exponent=1,fold=0){
 let g=new T.BufferGeometry(),vs=[],idx=[],uv=[]
 const pow=t=>Math.sign(t)*abs(t)**exponent
 sections.forEach(([y,rx,rz,z=0,x=0],i)=>{
 for(let j=0;j<n;j++){
 let a=j*TAU/n,r=1+fold*(.55*sin(a*5+i*.5)+.45*cos(a*9-i*1.4))
 vs.push(x+r*rx*pow(sin(a)),y,z+r*rz*pow(cos(a)));uv.push(j/n,i/sections.length)
 let p=i*n+j,q=i*n+(j+1)%n
 if(i)idx.push(p-n,q-n,p,q-n,q,p)
 }
 })
 for(let j=1;j<n-1;j++){let e=vs.length/3-n;idx.push(0,j+1,j,e,e+j,e+j+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return part(parent,g,color,0,0,0,1,1,1)
}
const weld=welder(T,weaveShader)
function motor(bike,color){
 let g=grp()
 if(!bike){
 let shell=new T.MeshStandardMaterial({color,roughness:.26,metalness:.22})
 loft(g,shell,[[.27,.79,1.97],[.37,.9,2.11],[.65,.955,2.16],[.89,.94,2.13],[1.02,.922,1.94,.1],[1.085,.84,1.51,.41]],32,.32)
 let glass=new T.MeshStandardMaterial({color:0x1c3137,roughness:.16,metalness:.36})
 loft(g,glass,[[1,.87,1.68,.31],[1.13,.85,1.59,.37],[1.61,.748,1.139,.52],[1.67,.728,1.085,.53]],32,.28)
 loft(g,shell,[[1.61,.762,1.164,.52],[1.68,.745,1.129,.52],[1.732,.659,1.036,.54]],32,.36)
 for(let s of [-1,1]){
 let pillar=box(g,color,.773*s,1.34,-.96,.108,.91,.106);pillar.rotation.x=.85
 let tail=box(g,color,.746*s,1.33,1.72,.131,.733,.22);tail.rotation.x=-.42
 box(g,chrome,s*.867,1.066,.33,.031,.028,2.91)
 box(g,charcoal,s*.926,.841,.171,.021,.014,2.45)
 for(let q of [-1,1])for(let j=0;j<6;j++){let a=j*PI/3;box(g,0xd4d5d2,s*1.033,.369+.105*sin(a),q*1.32+.105*cos(a),.018,.048,.19).rotation.x=-a}
 }
 for(let s of [-1,1]){
 for(let j of [-1.32,1.32]){
 wheels(g,.886*s,j,.369,.241)
 box(g,charcoal,.951*s,.6,j,.061,.083,.81)
 }
 box(g,charcoal,.847*s,1.38,.154,.079,.76,.131)
 box(g,charcoal,.944*s,.624,0,.042,.139,3.92)
 box(g,chrome,.93*s,.993,.35,.049,.04,.267)
 round(g,color,.969*s,1.257,-.996,.279,.152,.205)
 box(g,0xfff5d6,.657*s,.856,-2.136,.429,.19,.06)
 box(g,0xc32118,.654*s,.871,2.145,.453,.262,.053)
 box(g,charcoal,.666*s,1.749,.5,.068,.071,2.34)
 }
 for(let j of [-1,1]){
 round(g,charcoal,0,.426,j*2.117,1.86,.226,.173)
 box(g,0xf9b342,0,.638,j*2.169,.548,.148,.034)
 }
 box(g,charcoal,0,.911,-2.153,.732,.249,.041)
 box(g,chrome,0,1.091,2.066,1.493,.04,.085)
 box(g,charcoal,0,1.628,1.713,.96,.073,.04)
 box(g,0xbb3325,0,1.68,1.708,.48,.034,.037)
 for(let j=0;j<6;j++)box(g,charcoal,-.179+.064*j,.639,2.191,.022,.071,.009)
 let wiper=box(g,charcoal,0,1.239,1.856,.659,.028,.048);wiper.rotation.z=.091
 for(let s of [-1,1]){
 box(g,0xe58624,.654*s,.93,2.18,.45,.09,.023)
 box(g,0xe0ded6,.654*s,.768,2.181,.45,.041,.027)
 }
 for(let i=-3;i<4;i++)box(g,chrome,i*.093,.904,-2.185,.021,.223,.022)
 blob(g,1.24,2.47)
 }else{
 for(let j of [-1,1])wheels(g,0,j*.716,.331,.158)
 box(g,0xeddba3,0,.669,.823,.327,.123,.028)
 for(let s of [-1,1]){
 part(g,cyl,chrome,s*.343,1.271,-.484,.015,.229,.013)
 ball(g,charcoal,s*.343,1.397,-.491,.086,.057,.047)
 ball(g,0xd97925,s*.15,.838,.739,.059,.04,.061)
 }
 round(g,charcoal,0,.479,0,.45,.492,1.142);round(g,color,0,.858,-.217,.531,.441,.691);round(g,charcoal,0,.887,.32,.445,.178,.764)
 for(let s of [-1,1]){let post=part(g,cyl,chrome,s*.094,.734,-.593,.034,.938,.034);post.rotation.x=.29;box(g,charcoal,.177*s,.382,.38,.059,.064,.731)}
 box(g,charcoal,0,1.179,-.497,.879,.063,.08);ball(g,0xf7e5b6,0,1.067,-.628,.154,.147,.098);box(g,red,0,.828,.715,.281,.142,.086)
 blob(g,.49,1.21)
 }
 g.userData.bike=bike;g.userData.integrity=100
 return weld(g)
}

function dent(g,power,end){
 let state=g.userData
 if(state.integrity<=0)return
 state.integrity=max(0,state.integrity-power)
 g.updateWorldMatrix(true,true)
 const root=g.matrixWorld.clone().invert()
 for(let child of g.children){
 if(!child.isMesh||child.material.transparent)continue
 if(!child.userData.private){child.geometry=child.geometry.clone();child.userData.private=true}
 let attr=child.geometry.attributes.position,m=root.clone().multiply(child.matrixWorld),inv=m.clone().invert()
 for(let i=0;i<attr.count;i++){
 let p=vec().fromBufferAttribute(attr,i).applyMatrix4(m),k=max(0,p.z*end-(state.bike?.43:1.1))*min(.5,power*.009)
 p.z-=end*k*(.79+.18*cos(p.x*17));p.y+=k*(.13+.105*sin(p.x*9+p.y*5));p.x+=k*.18*sin(14*p.y)
 p.applyMatrix4(inv);attr.setXYZ(i,p.x,p.y,p.z)
 }
 attr.needsUpdate=true;child.geometry.computeVertexNormals()
 }
 console.log('Impact integrity '+Math.round(state.integrity))
}
const fabric=new Map()
function cloth(c){
 if(!fabric.has(c)){
 let m=new T.MeshStandardMaterial({color:c,roughness:.93});m.userData.cloth=true;fabric.set(c,m)
 }
 return fabric.get(c)
}
function weaveShader(s){
 s.vertexShader='varying vec3 weave;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n weave=position;')
 s.fragmentShader='varying vec3 weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float grain=fract(sin(dot(floor(weave*340.),vec3(1.39,7.7,2.53)))*167.9);
 diffuseColor.rgb*=.84+.21*grain+.07*sin(weave.y*127.+weave.x*27.+sin(weave.z*51.));`)
}
function human(hero=false,wear=null){
 let g=grp(),body=grp(g),torso=grp(body),head=grp(torso),arms=[],legs=[],skin=pick([0xae7351,0x986042,0xb8805e,0x8c5339])
 let coat=cloth(hero?0x233644:wear!=null?wear:pick([0x96624e,0x544945,0x4b6258,0xa78858,0x783838,0xbfb39b,0x43596b])),pants=cloth(hero?0x4b4b44:pick([0x263443,0x332f32,0x233e53])),hair=0x211917
 torso.position.y=.919;head.position.y=.574
 loft(torso,coat,[[-.074,.168,.123],[-.044,.196,.143],[.013,.2,.127],[.033,.186,.123],[.074,.181,.139],[.124,.167,.118],[.208,.181,.119],[.304,.21,.146,-.008],[.409,.236,.134],[.472,.222,.117],[.501,.149,.108],[.545,.093,.087]],22,.86,.052)
 loft(torso,skin,[[.48,.074,.07],[.66,.063,.066,-.02]],14)
 loft(head,skin,[[.027,.043,.058,-.075],[.061,.078,.094,-.043],[.111,.091,.103,-.033],[.155,.093,.102,-.025],[.21,.09,.1,-.024],[.252,.065,.086,-.014],[.271,.016,.025]],20,.81)
 loft(head,hair,[[.112,.089,.063,.023],[.154,.1,.09,.002],[.19,.105,.123,-.022],[.235,.106,.127,-.03],[.272,.086,.105,-.039],[.294,.048,.061,-.048],[.3,.013,.02,-.06]],24,.91,.082)
 ball(head,skin,0,.116,-.136,.019,.032,.022);box(head,0x6e3b2e,0,.077,-.137,.058,.006,.007)
 for(let j of [-1,1]){
 ball(head,skin,.094*j,.122,-.009,.017,.034,.023)
 ball(head,hair,.04*j,.143,-.123,.016,.006,.005)
 box(head,hair,.04*j,.16,-.121,.048,.008,.007).rotation.z=j*.088
 let arm=grp(torso),leg=grp(body),elbow=grp(arm),knee=grp(leg);arm.elbow=elbow;leg.knee=knee;arms.push(arm);legs.push(leg)
 arm.position.set(.218*j,.423,0);leg.position.set(.097*j,.9,0)
 elbow.position.y=-.308;knee.position.y=-.433
 loft(arm,coat,[[-.334,.058,.067],[-.28,.069,.076],[-.25,.062,.066],[-.21,.077,.082],[-.118,.082,.086],[-.04,.093,.101],[.034,.079,.088],[.075,.05,.067],[.084,.02,.018]],14,1,.061)
 loft(elbow,coat,[[-.267,.046,.046],[-.244,.051,.05],[-.23,.065,.064],[-.158,.059,.071],[-.131,.069,.079],[-.04,.071,.078],[.033,.064,.065]],14,1,.06)
 loft(elbow,skin,[[-.413,.027,.03,-.023],[-.374,.035,.052,-.018],[-.304,.034,.053],[ -.255,.038,.041]],12)
 loft(leg,pants,[[-.478,.069,.081],[-.416,.084,.084],[-.388,.072,.088],[-.355,.085,.087],[-.222,.094,.111],[-.141,.103,.123],[-.032,.109,.134],[.044,.09,.106]],16,.9,.047)
 loft(knee,pants,[[-.384,.083,.079],[-.35,.07,.072],[-.324,.077,.076],[-.246,.067,.068],[-.152,.078,.089,.017],[-.095,.082,.085,.018],[-.05,.077,.081],[.033,.075,.084]],16,.91,.047)
 loft(knee,0x242224,[[-.456,.083,.148,-.063],[-.416,.084,.149,-.062],[-.387,.08,.125,-.047],[-.354,.073,.079],[-.324,.062,.067]],16,.6)
 loft(knee,0x786652,[[-.465,.085,.149,-.064],[-.441,.085,.149,-.064]],16,.6)
 if(hero){
 let strap=box(torso,0x191e1e,j*.141,.298,.112,.047,.399,.034);strap.rotation.z=-j*.125
 round(leg,0x414138,.084*j,-.242,.007,.062,.152,.134)
 box(elbow,0x272622,0,-.242,0,.103,.026,.101)
 }
 }
 if(hero){
 loft(torso,cloth(0x19242a),[[.31,.106,.054,.128],[.35,.182,.076,.128],[.421,.196,.103,.097],[.488,.17,.118,.058],[.522,.117,.106,.04]],18,1,.08)
 loft(torso,0x3b4b51,[[.46,.118,.1],[.555,.117,.097],[.569,.104,.094]],17)
 round(torso,0x322e29,-.083,.174,.15,.253,.189,.103)
 round(torso,0x5b4b37,-.083,.169,.202,.221,.125,.028)
 box(torso,0x292623,-.083,.206,.22,.213,.014,.01)
 box(torso,0xb39265,-.019,.21,.226,.023,.041,.012)
 for(let i=0;i<9;i++)box(torso,0x3b342d,.174-i*.031,.477-i*.031,.114+.049*sin(i/8*PI),.046,.046,.034).rotation.z=.79
 }
 blob(g,.307,.37)
 for(let o of [body,torso,head,...arms,...legs,...arms.map(a=>a.elbow),...legs.map(l=>l.knee)])weld(o)
 g.rig={body,torso,head,arms,legs}
 g.pose=(phase,run,bike,aim,swim)=>{
 body.position.y=swim?-.529+.041*cos(phase):bike?.137:abs(sin(phase))*.052*run
 body.rotation.x=swim?-1.08:0;g.children[1].visible=!swim
 torso.rotation.x=bike?-.32:-.13*run;torso.rotation.y=aim?-.25:sin(phase)*run*.09
 head.rotation.x=swim?1.07:bike?.29:.075*run
 legs.forEach((l,i)=>{
 let a=phase+PI*i,v=sin(a),arm=arms[i]
 l.rotation.x=swim?.35*v:bike?1.29:v*.72*run+.12*run
 l.rotation.z=bike?(i?1:-1)*.39:(i?1:-1)*.032
 l.knee.rotation.x=bike?-1.58:-.073-max(0,cos(a))*1.09*run
 arm.rotation.x=swim?1.7+v*1.49:aim?1.54:bike?1.46:-v*.64*run-.08
 arm.rotation.z=swim?(i?1:-1)*(.51+.49*cos(a)):aim?(i?-.29:.29):(i?1:-1)*.113
 arm.elbow.rotation.x=swim?.32:aim?.24:bike?.33:.21+run*.66
 })
 }
 g.pose(0,0,false,false,false);return g
}


import heights from './elevation.json'
const base=document.createElement('canvas');base.width=3584;base.height=Math.round(3584*DEPTH/WIDTH)
const ctx=base.getContext('2d'),scale=base.width/WIDTH
function path(c,p){
 c.beginPath();for(let v of p)c.lineTo(...v)
}
function drawBase(){
 ctx.setTransform(scale,0,0,scale,-X0*scale,-Z0*scale)
 let R=heights.length-1,C=heights[0].length-1
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
 let h=heights[j][i],dx=heights[j][i+1]-h,dz=heights[j+1][i]-h
 let l=clamp(20+(dx+dz)*.37+h*.006,11,32)
 ctx.fillStyle='hsl('+Math.round(166-max(0,h)*.071)+',19%,'+l+'%)'
 ctx.fillRect(i*30+X0,j*30-4260,32,32)
 }
 let relief=document.createElement('canvas');relief.width=C;relief.height=R
 let rc=relief.getContext('2d');rc.drawImage(base,0,0,C,R)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 ctx.drawImage(relief,X0,Z0,WIDTH,DEPTH)
 for(let {p} of woods){path(ctx,p);ctx.fillStyle='#1d3f2e66';ctx.fill()}
 for(let t of tarns){path(ctx,t.shore);ctx.fillStyle='#2b7280';ctx.fill()}
 path(ctx,city.golf);ctx.fillStyle='#6f8a52';ctx.fill()
 ctx.lineJoin=ctx.lineCap='round'
 for(let p of footprints){ctx.beginPath();for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.fillStyle='#77817d';ctx.fill()}
 path(ctx,stadium);ctx.fillStyle='#8c8a64';ctx.fill()
 for(let pass of [0,1])for(let [w,name,p] of city.roads){
 path(ctx,p);ctx.strokeStyle=pass?w<2?'#adbaa7':w>3?'#ebd9b3':'#d9dcd5':'#253434';ctx.lineWidth=w*2+(pass?0:3);ctx.stroke()
 }
 path(ctx,geo.lake);ctx.closePath();ctx.lineWidth=5;ctx.strokeStyle='#8bb8b3';ctx.stroke()
 let gradient=ctx.createLinearGradient(-970,-1220,-20,-30);gradient.addColorStop(0,'#327e8d');gradient.addColorStop(1,'#205567');ctx.fillStyle=gradient;ctx.fill()
}
drawBase()
let mx=-460,mz=-690,zoom=1,selected=null,waypoint=null,drag=null
function drawMap(big=false){
 let cv=$(big?'map':'mini'),dpr=min(2,devicePixelRatio)
 if(big){cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}
 let c=cv.getContext('2d'),W=cv.width,H=cv.height,k=big?H*zoom/4350:1.85,cx=big?mx:avatar.x,cz=big?mz:avatar.z
 let X=x=>W/2+(x-cx)*k,Y=z=>H/2+(z-cz)*k
 c.fillStyle='#1b302f';c.fillRect(0,0,W,H)
 c.drawImage(base,X(X0),Y(Z0),WIDTH*k,DEPTH*k)
 if(big){
 let gradient=c.createLinearGradient(0,0,W,0),start=clamp(X(X0)/W,0,1),end=clamp(X(X0+WIDTH)/W,0,1)
 gradient.addColorStop(0,'#101f24');gradient.addColorStop(start,'#172b2e');gradient.addColorStop(min(1,start+.12),'#172b2e00')
 gradient.addColorStop(max(0,end-.12),'#172b2e00');gradient.addColorStop(end,'#172b2e');gradient.addColorStop(1,'#101f24')
 c.fillStyle=gradient;c.fillRect(0,0,W,H)
 }
 let dot=(x,z,r,color)=>{c.beginPath();c.arc(X(x),Y(z),r,0,TAU);c.fillStyle=color;c.fill()}
 function label(t,x,y,size,color,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.textAlign='center';c.textBaseline='middle';c.font='600 '+size+'px sans-serif';c.strokeStyle='#122128ca';c.lineWidth=size*.25;c.lineJoin='round';c.strokeText(t,0,0);c.fillStyle=color;c.fillText(t,0,0);c.restore()
 }
 if(big){
 let bounds=[]
 function word(t,x,z,size=2.65,color='#eff0dc',angle=0){
 let a=X(x),b=Y(z),r=size*H/100,w=t.length*r*.29,h=r*.72
 if(a<0||a>W||b<0||b>H||bounds.some(([u,v,i,j])=>abs(u-a)<w+i&&abs(v-b)<h+j))return
 bounds.push([a,b,w,h]);label(t,a,b,r,color,angle)
 }
 word('TALLITAL',-58,111,3.55,'#ffdfa3');word('MALLITAL',-995,-1432,3.55,'#ffdfa3')
 word('Naini Lake',-458,-786,2.95,'#d4f6ff',.84)
 label('Mall Road',X(-80),Y(-730),H*.027,'#fff4d9',.98);label('Thandi Sadak',X(-780),Y(-573),H*.027,'#fff4d9',.67)
 for(let [t,x,z] of DISTRICTS)if(!/llital/.test(t)&&(zoom>.9||/Khurpatal|Jeolikote|Naina Peak|Kailakhan/.test(t)))word(t.toUpperCase(),x,z,2.9,'#ffdfa3')
 for(let t of SITES)if(zoom>1.4||t.star)word(t.name,t.x,t.z,2.55)
 c.strokeStyle='#e8a08c';c.lineWidth=2;path(c,city.cable.map(p=>[X(p[0]),Y(p[1])]));c.stroke()
 for(let [t,x,z] of city.places){
 if(SITES.some(o=>o.name===t||hypot(o.x-x,o.z-z)<45))continue
 if(['Mallital','Tallital','Nainital'].includes(t))continue
 if(!/Naini Peak|Eco Cave|Zoo|Raj Bhavan$|Sherwood|Snow View$|Dorthy Seat|Sukha Tal|Land's End|Birla Vidya|Kumaun University|Bada Bazar|Naina Devi|New Bus Station|Boat House Club|Capitol Cinema|Stadium/.test(t)&&zoom<3)continue
 word(t==='Dorthy Seat'?'Tiffin Top':t,x,z,2.55)
 }
 if(zoom>=3)for(let [w,n,p] of city.roads)if(n)word(n,...p[p.length>>1],2.35,'#f9d8a1')
 let meters=zoom<2?500:zoom<6?200:50
 c.fillStyle='#fff';c.fillRect(W-16*H/100-meters*k,H*.965,meters*k,2*dpr)
 label(meters+' m',W-H*.16-meters*k*.5,H*.94,H*.025,'white')
 label('↑ N',W-H*.245,H*.09,H*.034,'white')
 }else label('N',W/2,28,26,'#fff')
 for(let v of vehicles)if(v!==ride)dot(v.position.x,v.position.z,big?H*.006:7,'#ffd287')
 let guide=game.lead()
 if(guide?.path){
 c.strokeStyle='#ffcb75';c.lineWidth=big?H*.006:7;c.lineJoin=c.lineCap='round';c.beginPath();for(let p of guide.path)c.lineTo(X(p[0]),Y(p[1]));c.stroke()
 }
 for(let m of game.markers()){dot(m.x,m.z,big?H*.013:9,m.color);if(m.text)label(m.text,X(m.x),Y(m.z),big?H*.024:17,'#1c2529');if(big&&m.label)label(m.label,X(m.x),Y(m.z)-H*.032,H*.024,'#ffe2a4')}
 let target=big?selected||waypoint:waypoint
 if(target){
 let x=X(target.x),z=Y(target.z),r=big?H*.013:9
 c.strokeStyle='#ffcb75';c.lineWidth=3;c.setLineDash([6,7]);if(!guide?.path||target!==waypoint){c.beginPath();c.moveTo(X(avatar.x),Y(avatar.z));c.lineTo(x,z);c.stroke()}c.setLineDash([])
 dot(target.x,target.z,r,'#ffbc5b')
 }
 let size=big?H*.019:22
 c.save();c.translate(X(avatar.x),Y(avatar.z));c.rotate(yaw);c.scale(size,size)
 path(c,[[0,-1.21],[.79,1],[0,.61],[-.79,1]]);c.closePath();c.lineWidth=.18;c.strokeStyle='#14232a';c.stroke();c.fillStyle='#fcfff8';c.fill();c.restore()
}
$('map').onpointerdown=e=>{drag={x:e.clientX,z:e.clientY,mx,mz};e.target.setPointerCapture(e.pointerId)}
$('map').onpointermove=e=>{if(drag){mx=clamp(drag.mx-(e.clientX-drag.x)*4350/innerHeight/zoom,-3900,3000);mz=clamp(drag.mz-(e.clientY-drag.z)*4350/innerHeight/zoom,-4110,4460);drawMap(true)}}
$('map').onpointerup=e=>{
 if(drag&&hypot(e.clientX-drag.x,e.clientY-drag.z)<6){
 let x=mx+(e.clientX-innerWidth/2)*4350/innerHeight/zoom,z=mz+(e.clientY-innerHeight/2)*4350/innerHeight/zoom
 if(valid(x,z)){selected={x,z};$('pin').hidden=false;drawMap(true)}
 }
 drag=null
}
$('map').onpointercancel=()=>drag=null
$('plus').onclick=()=>{zoom=min(24,zoom*1.9);drawMap(true)}
$('minus').onclick=()=>{zoom=max(.52,zoom/1.9);drawMap(true)}
$('center').onclick=()=>{mx=avatar.x;mz=avatar.z;zoom=6;drawMap(true)}
$('erase').onclick=()=>{selected=waypoint=null;$('pin').hidden=true;drawMap(true)}
$('guide').onclick=()=>{waypoint=selected;screenMode('hud')}
$('travel').onclick=()=>{if(game.locked){toast('Finish or set aside your mission first');return screenMode('hud')};travel(selected.x,selected.z);screenMode('hud')}

let ac,engine,vol,master,rainGain
const prefs={volume:+(localStorage.volume||.8),look:+(localStorage.look||1),invert:localStorage.invert==='1'}
function audio(){
 if(!ac){ac=new AudioContext();engine=ac.createOscillator();engine.type='triangle';vol=ac.createGain();vol.gain.value=0;master=ac.createGain();master.gain.value=prefs.volume;master.connect(ac.destination);engine.connect(vol);vol.connect(master);engine.start()
 let b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=b.getChannelData(0),src=ac.createBufferSource(),low=ac.createBiquadFilter();for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 low.type='lowpass';low.frequency.value=2100;rainGain=ac.createGain();rainGain.gain.value=0;src.buffer=b;src.loop=true;src.connect(low);low.connect(rainGain);rainGain.connect(master);src.start()}
 if(ac.state!=='running')ac.resume()
}
function tone(f,d,end=f,noise=false){
 if(!ac)return
 let src=ac.createOscillator(),v=ac.createGain()
 if(noise){src=ac.createBufferSource();let b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;src.buffer=b}
 else{src.frequency.value=f;src.frequency.exponentialRampToValueAtTime(end,ac.currentTime+d)}
 v.gain.value=noise?.47:.185;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d)
 src.connect(v);v.connect(master);src.start();src.stop(ac.currentTime+d)
}
function toast(s,t=2.25){$('toast').textContent=s;$('toast').style.opacity=1;notice=t}
let notice=0

const svg=paths=>'<svg viewBox="0 0 24 24">'+paths+'</svg>'
const icons={
 pistol:svg('<path fill="currentColor" d="M2 6h20v5h-9l-2 4H8l-1 4H3l2-8H2z"/><path stroke="#283036" d="M9 11h3l-1 2H9"/>'),
 bullet:svg('<g transform="rotate(38 12 12)"><path d="M8 18V9Q8 5 12 2Q16 5 16 9V18ZM8 11H16M8 21H16"/></g>'),
 car:svg('<path d="M3 16V11L6 5H18L21 11V16ZM3 11H21M5 16V19M19 16V19M6 13.5h2m8 0h2"/>'),
 bike:svg('<circle cx="5" cy="16" r="3.5"/><circle cx="19" cy="16" r="3.5"/><path d="M5 16l5-7h6l-5 7H5m6 0L7 7H4M19 16l-4-11h-3"/>'),
 cable:svg('<path d="M2 7L22 3M12 5V9M5 9H19V19H5ZM5 14H19M12 9V14"/>'),
 exit:svg('<path d="M13 6V3H4V21H13V18M10 12H22L17 7M22 12L17 17"/>'),
 drive:svg('<path d="M6 9L12 3L18 9M6 15L12 21L18 15"/>')
}
const player=human(true),gun=grp(player)
round(gun,charcoal,.155,1.403,-.825,.055,.078,.297);box(gun,charcoal,.155,1.327,-.749,.053,.134,.085)
let muzzle=ball(gun,new T.MeshBasicMaterial({color:0xffcc66}),.155,1.4,-1.04,.09,.08,.18)
const car=motor(false,0xe3dfce),bike=motor(true,0x993021),vehicles=[car,bike]
let avatar={x:-71.6,z:-44.3},yaw=-2.09,pitch=.052,phase=0,clock=0,ride=null,speed=0,heading=0,health=100,wet=false,air=0,vy=0,aim=0,ammo=12,reload=0,cool=0,immunity=0,stun=0,flash=0,screen='hud',fps=0
let joy={x:0,y:0},fire={x:0,y:0},keys={},touch={},lookTimer=0
function park(g,x,z,a){g.position.set(x,floorY(x,z),z);g.rotation.y=-a}
function depot(){park(car,-74.7,-42.15,-1.5);park(bike,-68.1,-42.26,1.62)}
depot()
for(let [i,s] of [146,390,730,1060,1320,1512,1655,1912,2270,2670,3130,3340].entries()){
 let isBike=i%2===0||forest(s),p=null
 // Park on the verge, clear of the traffic lane. Try nearby bays when a wall is in the way.
 for(let k=0;k<30&&!p;k++){let q=at(s+k*2,wide(s)+(isBike?.1:.4)),r=isBike?.5:.98;if(![-1.8,0,1.8].some(t=>{let x=q.x+sin(q.a)*t,z=q.z-cos(q.a)*t;return inside(x,z)||obstacle(x,z,r,true)}))p=q}
 if(!p)continue
 let v=motor(isBike,pick([0xeae9dc,0x395268,0x8a3e31,0xadaba4]))
 park(v,p.x,p.z,p.a);vehicles.push(v)
}
// Parked vehicles in the outer districts, on flat verge clear of the carriageway.
for(let [i,s] of SITES.filter(s=>s.star&&s.id!=='ropeA').entries()){
 let done=false
 for(let r=6;r<130&&!done;r+=5)for(let j=0;j<14&&!done;j++){
 let x=s.x+cos(j*.449)*r,z=s.z+sin(j*.449)*r,q=roadAt(x,z),bike=i%3===0,e=q.segment
 if(!e||q.gap<(bike?.5:1.05)||q.gap>2.6||e.w<2||abs(ground(x,z)-floorY(e.a[0],e.a[1]))>4)continue
 let a=atan2(e.b[0]-e.a[0],e.a[1]-e.b[1]);if([-1.8,0,1.8].some(t=>{let u=x+sin(a)*t,v=z-cos(a)*t;return inside(u,v)||obstacle(u,v,bike?.5:1,true)||roadAt(u,v).gap<(bike?.4:1)}))continue
 let v=motor(bike,[0xeae9dc,0x395268,0x8a3e31,0xadaba4,0x3f5b47][i%5]);park(v,x,z,a);vehicles.push(v);done=true
 }
}
const crowd=Array.from({length:13},(_,i)=>({g:human(),s:wrap(L-30-i*5),d:i%2?1:-1,dir:i%3===0?1:-1,panic:0,t:rnd()*TAU,hp:100,rag:null,x:0,z:0,s2:i%2}))
let traffic=[motor(false,0xa9b4b2),motor(false,0x7b3028),motor(false,0x656c7d)]
traffic.forEach((g,i)=>{g.s=85+i*75;g.dir=i===1?-1:1;g.v=6.5})
// Beyond the lake circuit, vehicles roam the road network around the player.
function busBody(){
 let g=grp(),c=0xd9d4c4;for(let [k,...a] of [[c,0,1.65,0,2.3,2.2,7.6],[0x2f6b52,0,.95,0,2.34,.62,7.64],[0x22323a,0,2.05,0,2.36,.78,6.7],[0x22323a,0,2,-3.79,2.05,1.05,.1],[0xf3e6be,0,2.72,-3.8,1.6,.26,.12],[charcoal,0,.5,0,2.2,.3,7.3],[0xfff5d6,-.8,.95,-3.83,.4,.24,.08],[0xfff5d6,.8,.95,-3.83,.4,.24,.08],[0xc32118,-.85,1,3.83,.35,.3,.08],[0xc32118,.85,1,3.83,.35,.3,.08],[0x9aa09b,0,2.85,.8,1.9,.2,4.6]])box(g,k,...a)
 for(let s of [-1,1])for(let z of [-2.4,2.3])wheels(g,s*.98,z,.48,.3)
 blob(g,1.5,4.1);g.userData.integrity=100;g.userData.half=[1.2,3.85];return weld(g)
}
const rovers=[motor(false,0xeae4d2),motor(false,0x8c2f2a),motor(false,0x33566f),motor(false,0xd8b13c),busBody()]
rovers.forEach((g,i)=>{g.roams=true;g.need=i===4?3:2.2;g.v=5;g.visible=false;g.wait=0;traffic.push(g)})
let openRoads=null,lastSpawn=-9
function rove(g,dt){
 let net=game.net
 openRoads??=net.edges.filter(e=>{let a=net.nodes[e.a],b=net.nodes[e.b],m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};return e.w>=2.2&&net.main.car.has(e.a)&&dist(m,near(m))>45&&valid(a.x,a.z)&&valid(b.x,b.z)})
 g.open??=new Set(openRoads.filter(e=>e.w>=g.need))
 if(!g.edge||dist(g.position,avatar)>250||g.wait>7&&dist(g.position,avatar)>45){
 g.edge=null;g.visible=false;if(clock-lastSpawn<.7)return false
 lastSpawn=clock;let c=[...g.open].filter(e=>{let a=net.nodes[e.a],d=dist(a,avatar);return d>95&&d<220})
 if(!c.length)return false
 g.edge=c[Math.random()*c.length|0];g.from=Math.random()<.5?g.edge.a:g.edge.b;g.along=0;g.wait=0;g.v=4;g.fresh=true
 }
 let other=(e,n)=>e.a===n?e.b:e.a
 // Face to face with the player on a narrow lane, the other driver turns back.
 if(g.wait>2.5&&dist(g.position,avatar)<15&&clock-(g.turned||-9)>8){g.from=other(g.edge,g.from);g.along=g.edge.d-g.along;g.turned=clock;g.wait=0;g.v=2.5}
 g.along+=g.v*dt
 for(let k=0;k<8&&g.along>=g.edge.d;k++){
 g.along-=g.edge.d;let n=other(g.edge,g.from),next=net.nodes[n].out.filter(e=>e!==g.edge&&g.open.has(e))
 g.from=n;if(next.length)g.edge=next[Math.random()*next.length|0]
 }
 g.along=min(g.along,g.edge.d)
 let a=net.nodes[g.from],b=net.nodes[other(g.edge,g.from)],t=g.along/g.edge.d,ang=atan2(b.x-a.x,a.z-b.z),lane=min(1.34,g.edge.w-.98)
 let p={x:mix(a.x,b.x,t)-cos(ang)*lane,z:mix(a.z,b.z,t)-sin(ang)*lane}
 if(g.fresh){if(vehicleAt(p.x,p.z,3,g)){g.edge=null;return false}g.face=ang;g.position.set(p.x,0,p.z);g.fresh=false}
 let turn=delta(g.face,ang),k=min(1,dt*7);g.face+=turn*min(1,dt*4)
 let x=mix(g.position.x,p.x,k),z=mix(g.position.z,p.z,k),blocked=clock-(g.turned||-9)>2&&laneBlocked(g,{x,z},g.face,0,5+g.v*1.1+(g.need>3?2:0))
 g.v=clamp(g.v+(blocked?-11:2.4)*dt,0,(g.edge.w>4?9:6.8)*(1-min(.6,abs(turn)))*(.6+.4*game.grip));g.wait=g.v<.2?g.wait+dt:0
 park(g,x,z,g.face);let l=g.need>=3?2.4:1.2,dy=floorY(x+sin(g.face)*l,z-cos(g.face)*l)-floorY(x-sin(g.face)*l,z+cos(g.face)*l)
 g.rotation.order='YXZ';g.rotation.x=clamp(atan2(dy,2*l),-.5,.5);g.visible=true
 return true
}
const pool=Array.from({length:52},()=>{let m=new T.MeshBasicMaterial(),obj=part(scene,oak,m,0,0,0,1,1,1);obj.visible=false;obj.castShadow=false;return {obj,life:0}})
let cursor=0
function burst(x,y,z,c,n,r=.03,gravity=8){
 for(let i=0;i<n;i++){
 let e=pool[cursor++%pool.length];e.obj.material.color.set(c);e.obj.position.set(x,y,z);e.obj.scale.setScalar(r*(.55+rnd()));e.obj.visible=true
 e.v=vec((rnd()-.5)*4,1+rnd()*2.5,(rnd()-.5)*4);e.life=.28+rnd()*.43;e.gravity=gravity
 }
}
// Joint positions use a fixed Verlet step and distance constraints. Articulated
// meshes are temporarily detached from the animation skeleton during impacts.
const down=vec(0,-1,0),up=vec(0,1,0)
function fall(g,vx,vz){
 let {torso,head,arms,legs}=g.rig
 let points=[],old=[],links=[],parts=[]
 g.updateMatrixWorld(true)
 function add(o,dy=0){
 let p=o.localToWorld(vec(0,dy,0));points.push(p);old.push(p.clone().sub(vec(vx+rnd()-.5,1+rnd(),vz+rnd()-.5).multiplyScalar(1/60)));return points.length-1
 }
 function link(i,j){links.push([i,j,points[i].distanceTo(points[j])])}
 function bone(o,i,j,axis=down){link(i,j);parts.push({o,i,j,axis,parent:o.parent,p:o.position.clone(),q:o.quaternion.clone()})}
 let hip=add(torso),neck=add(head)
 bone(torso,hip,neck,up);bone(head,neck,add(head,.238),up)
 let shoulders=[],hips=[]
 for(let i=0;i<2;i++){
 let a=arms[i],l=legs[i],s=add(a),e=add(a.elbow),h=add(l),k=add(l.knee)
 shoulders.push(s);hips.push(h);link(s,neck);link(s,hip);link(h,hip);link(h,neck);link(h,s)
 bone(a,s,e);bone(a.elbow,e,add(a.elbow,-.35));bone(l,h,k);bone(l.knee,k,add(l.knee,-.43))
 }
 link(...shoulders);link(...hips);link(shoulders[0],hips[1]);link(shoulders[1],hips[0])
 for(let b of parts)scene.attach(b.o)
 g.visible=false
 console.log('Ragdoll '+points.length+' joints')
 return {
 step(){
 for(let i=0;i<points.length;i++){
 let p=points[i],q=old[i],v=p.clone().sub(q).multiplyScalar(.993);q.copy(p);p.add(v);p.y-=9.81/3600
 }
 for(let n=0;n<6;n++){
 for(let [i,j,len] of links){
 let a=points[i],b=points[j],v=b.clone().sub(a);v.multiplyScalar(.5*(1-len/max(.001,v.length())));a.add(v);b.sub(v)
 }
 for(let i=0;i<points.length;i++){
 let p=points[i],q=old[i],h=floorY(p.x,p.z)+(i<3?.128:.075)
 if(p.y<h){p.y=h;q.x=mix(q.x,p.x,.33);q.z=mix(q.z,p.z,.33)}
 if(obstacle(p.x,p.z,.07,false,p.y-h)){p.x=q.x;p.z=q.z}
 }
 }
 for(let b of parts){b.o.position.copy(points[b.i]);b.o.quaternion.setFromUnitVectors(b.axis,points[b.j].clone().sub(points[b.i]).normalize())}
 },
 release(){for(let b of parts){b.parent.add(b.o);b.o.position.copy(b.p);b.o.quaternion.copy(b.q)}g.visible=true}
 }
}
function nearby(){
 let best=4.75,found=null
 for(let v of vehicles){let d=dist(avatar,v.position);if(d<best){found=v;best=d}}
 return found
}
function safe(x,z,allowWater=true){
 for(let r=0;r<320;r+=r<48?.75:6)for(let i=0;i<18;i++){
 let a=x+r*cos(i*TAU/18),b=z+r*sin(i*TAU/18)
 if(valid(a,b)&&!roomAt(a,b)&&!obstacle(a,b,.45)&&!vehicleAt(a,b,.39)&& (allowWater||!inside(a,b)))return {x:a,z:b}
 }
 return {x:-71,z:-43}
}
function travel(x,z){
 ride=null;cable=cableway.ride=null;scope=0;gondola.visible=false;speed=vy=air=0;avatar=safe(x,z);waypoint=null;wet=inside(avatar.x,avatar.z);pitch=.125
 if(dist(avatar,hub)>160)yaw=atan2(-460-avatar.x,avatar.z+620)
 heading=yaw;for(let npc of crowd)npc.s=near(avatar).s+(rnd()-.5)*115
}
const paint=[0xe3dfce,0x993021]
function repair(i){
 let g=vehicles[i];if(g.userData.integrity>=100)return g
 let v=motor(g.userData.bike,paint[i]??0x8b989c);v.position.copy(g.position);v.rotation.copy(g.rotation);v.userData.idle=g.userData.idle
 scene.remove(g);g.traverse(o=>{if(o.userData.private)o.geometry.dispose()})
 return vehicles[i]=v
}
function restore(){
 repair(0);repair(1)
 park(vehicles[0],-74.7,-42.15,-1.5);park(vehicles[1],-68.1,-42.26,1.62)
 travel(-71.6,-44.3);yaw=heading=-2.09;pitch=.052;health=100;stun=0;ammo=12;reload=0
}
// Ropeway: board either station on foot and ride to the other.
let cable=null
// Telescope at Snow View: the view narrows on the peaks for a few seconds.
let scope=0,bearing=0,tilt=0
const station_=()=>!ride&&!wet&&!cable?upland.ends.findIndex(p=>dist(p.gate,avatar)<3.2):-1
function board_(i){
 if(game.locked)return toast('Finish or set aside your mission first')
 if(!running(game.S.hour))return toast('Cabins run from 08:00 to 18:00')
 if(!game.pay(ROPE.fare,'Ropeway ticket'))return
 cable={t:0,from:i};air=vy=0;yaw=atan2(cableway.ends[1-i].x-avatar.x,avatar.z-cableway.ends[1-i].z);pitch=.1
}
function changeRide(){
 if(cable)return
 if(!ride&&!nearby()){let i=station_();if(i>=0)return board_(i)}
 if(ride){
 if(abs(speed)>3)return toast('Slow down to exit')
 let v=ride;ride=null;speed=0;avatar=safe(avatar.x+cos(heading)*1.77,avatar.z+sin(heading)*1.77,false)
 }else{
 let v=nearby();if(!v||wet)return
 if(!v.userData.integrity)return toast('Vehicle disabled. Find Kabir at the garage')
 ride=v;heading=yaw=-v.rotation.y;pitch=.159;avatar=point(v.position.x,v.position.z);air=vy=speed=0
 }
 clearInput()
}
function vehicleAt(x,z,r,ignore=null){
 for(let v of [...vehicles,...traffic]){
 if(v===ignore||!v.visible)continue
 let a=v.rotation.y,u=x-v.position.x,b=z-v.position.z
 let h=v.userData.half||(v.userData.bike?[.35,1]:[.96,2.14]);if(abs(u*cos(a)-b*sin(a))<h[0]+r&&abs(u*sin(a)+b*cos(a))<h[1]+r)return v
 }
}
// Touching another vehicle only blocks movement towards it, so nobody stays wedged.
function rams(u,v,r,x,z){
 let o=vehicleAt(u,v,r,ride);return o&&hypot(x-o.position.x,z-o.position.z)<=dist(avatar,o.position)
}
// Anything in the lane ahead: the player, their vehicle, a parked car or other traffic.
function laneBlocked(g,p,a,back=0,reach=5.2+g.v*1.1,only=null){
 for(let o of only||[avatar,...vehicles.map(v=>v.position),...traffic.filter(t=>t!==g&&t.visible).map(t=>t.position)]){
 let dx=o.x-p.x,dz=o.z-p.z,f=dx*sin(a)-dz*cos(a);if(f>back&&f<reach&&abs(dx*cos(a)+dz*sin(a))<1.95)return true
 }
 return false
}
function hurt(h){
 if(immunity>0)return
 game.hit(h/.48);health=max(0,health-h);immunity=.64;flash=.6
 if(!health)stun=2
}
function loadAmmo(){if(!reload&&!ride&&!wet&&ammo<12){reload=1.18;tone(431,.144,132)}}
function shoot(){
 if(wet||ride||cool>0||reload>0||stun)return
 if(!ammo){loadAmmo();return}
 ammo--;cool=.196;aim=1.7;tone(110,.19,34,true);tone(110,.23,26);pitch-=.006
 let dir=cam.getWorldDirection(vec()),origin=cam.position,best=95,target=null,hitVehicle=null
 for(let n of crowd){
 if(n.rag||!n.g.visible)continue
 let v=n.g.position.clone().add(vec(0,1.12,0)).sub(origin),d=v.dot(dir)
 if(d<.7||d>best)continue
 v.addScaledVector(dir,-d)
 if(hypot(v.x,v.z)<.4+d*.014&&abs(v.y)<.85){target=n;best=d}
 }
 for(let t=.4;t<best-.2;t+=.18){
 let x=origin.x+dir.x*t,z=origin.z+dir.z*t,y=origin.y+dir.y*t-floorY(x,z)
 let v=vehicleAt(x,z,0)
 if(v&&y<(v.userData.bike?1.18:1.69)||y<0||obstacle(x,z,.03,false,y)){target=null;best=t;hitVehicle=v;break}
 }
 if(target){
 target.hp-=54;burst(target.x,target.g.position.y+1.16,target.z,0x912526,10,.031)
 $('aim').style.color='#ff9c79'
 if(target.hp<=0){target.rag=fall(target.g,dir.x*3,dir.z*3);target.rest=5}
 }else if(best<95){
 let p=origin.clone().addScaledVector(dir,best);burst(p.x,p.y,p.z,hitVehicle?0xffb849:0xb8aa99,6,.023)
 if(hitVehicle&&vehicles.includes(hitVehicle))dent(hitVehicle,5,cos(heading-yaw)<0?-1:1)
 }
 for(let n of crowd)if(dist(n,avatar)<50){n.panic=5;n.dir=deltaDistance(near(avatar).s,n.s)<0?-1:1}
 if(!ammo)loadAmmo()
}
function deltaDistance(a,b){return wrap(b-a+L/2)-L/2}
function clearInput(){
 touch={};keys={};joy.x=joy.y=fire.x=fire.y=0
 $('knob').style.transform=$('trigger').style.transform='';$('right').classList.remove('active')
}
function screenMode(id){
 screen=id;clearInput()
 for(let name of ['hud','atlas','pause','journal','start'])$(name).hidden=id!==name
 if(id!=='hud'){document.exitPointerLock?.();game.save()}
 if(id==='journal')game.journal()
 if(id==='atlas'){mx=-460;mz=-690;zoom=1.75;selected=waypoint;$('pin').hidden=!selected;drawMap(true)}
 if(vol)vol.gain.value=rainGain.gain.value=0
}
window.pauseGame=(force=false)=>{if(screen!=='start')screenMode(force||screen==='hud'?'pause':'hud')}
$('menu').onclick=()=>screenMode('pause')
$('continue').onclick=$('close').onclick=$('resume').onclick=$('shut').onclick=()=>screenMode('hud')
$('openJournal').onclick=()=>screenMode('journal')
$('volume').value=prefs.volume;$('look').value=prefs.look;$('invert').checked=prefs.invert
$('volume').oninput=e=>{prefs.volume=localStorage.volume=+e.target.value;if(master)master.gain.value=prefs.volume}
$('look').oninput=e=>{prefs.look=localStorage.look=+e.target.value}
$('invert').onchange=e=>{prefs.invert=e.target.checked;localStorage.invert=prefs.invert?'1':'0'}
$('mini').onclick=$('openMap').onclick=()=>screenMode('atlas')
$('quality').textContent=hd?'Graphics · HD':'Graphics · Lite'
$('quality').onclick=()=>{game.save();localStorage.hd=hd?'0':'1';location.reload()}
$('reset').onclick=()=>{restore();screenMode('hud');game.down()}
$('enter').onclick=changeRide;$('info').onclick=loadAmmo
function jump(){if(!wet&&!ride&&!air)vy=5.3}
$('jump').onpointerdown=jump
function stick(e,t){
 let a=t.kind==='left'?joy:fire
 let r=innerHeight*.083,dx=e.clientX-t.x,dy=t.y-e.clientY,k=max(r,hypot(dx,dy))
 a.x=dx/k;a.y=dy/k
 $(a===joy?'knob':'trigger').style.transform='translate('+a.x*r+'px,'+(-a.y*r)+'px)'
}
$('hud').onpointerdown=e=>{
 audio();if(e.pointerType==='touch')desk(false)
 if(e.target.closest('button,#mini,#talk'))return
 if(game.talking)return game.act()
 let el=e.target.closest('.pad'),kind=el?.id||'view'
 if(Object.values(touch).some(t=>t.kind===kind))return
 let b=el?.getBoundingClientRect(),t=touch[e.pointerId]={kind,x:b?b.left+b.width/2:e.clientX,y:b?b.top+b.height/2:e.clientY}
 $('hud').setPointerCapture(e.pointerId)
 if(el)stick(e,t)
 if(kind==='right'){$('right').classList.add('active');shoot()}
}
$('hud').onpointermove=e=>{
 let t=touch[e.pointerId];if(!t)return
 if(t.kind==='view'){
 yaw+=(e.clientX-t.x)*3.1/innerHeight*prefs.look;pitch=clamp(pitch+(e.clientY-t.y)*1.7/innerHeight*prefs.look*(prefs.invert?-1:1),-.54,.68);t.x=e.clientX;t.y=e.clientY;lookTimer=1.6
 }else stick(e,t)
}
$('hud').onpointerup=$('hud').onpointercancel=e=>{
 let t=touch[e.pointerId];if(!t)return
 if(t.kind==='left'){joy.x=joy.y=0;$('knob').style.transform=''}
 if(t.kind==='right'){fire.x=fire.y=0;$('trigger').style.transform='';$('right').classList.remove('active')}
 delete touch[e.pointerId]
}
// Keyboard play hides the touch pads and lets the mouse steer the camera.
function desk(on){document.body.className=on?'desk':''}
document.onmousemove=e=>{
 if(!document.pointerLockElement||game.talking||screen!=='hud')return
 yaw+=e.movementX*.0023*prefs.look;pitch=clamp(pitch+e.movementY*.0015*prefs.look*(prefs.invert?-1:1),-.54,.68);lookTimer=1.6
}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&screen==='hud'&&!game.talking)screenMode('pause')}
onkeydown=e=>{
 if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault?.()
 if(screen==='hud'&&e.code!=='Escape'){desk(true);audio()}
 if(!e.repeat){
 if(screen==='hud'&&game.key(e.code))return
 if(e.code==='Escape')window.pauseGame()
 if(screen==='start')return
 if(e.code==='KeyM')screenMode(screen==='atlas'?'hud':'atlas')
 if(e.code==='KeyJ')screenMode(screen==='journal'?'hud':'journal')
 if(screen!=='hud')return
 if(e.code==='KeyE'&&!game.act())changeRide()
 if(e.code==='KeyC'){if(document.pointerLockElement){let s=screen;screen='';document.exitPointerLock();setTimeout(()=>screen=s,60)}else document.body.requestPointerLock?.()}
 if(e.code==='Space')jump()
 if(e.code==='KeyR')loadAmmo()
 }
 keys[e.code]=1
}
onkeyup=e=>keys[e.code]=0
window.onblur=clearInput


const gondola=grp();for(let [c,...a] of [[0x2f6f8c,0,-2.95,0,1.9,.4,2.5],[0x2f6f8c,0,-.9,0,1.95,.16,2.55],[0x4d5553,0,-.4,0,.12,1,.12]])box(gondola,c,...a);for(let u of [-1,1])for(let v of [-1,1])box(gondola,0x4d5553,u*.9,-1.9,v*1.2,.07,2,.07)
gondola.rotation.y=atan2(cableway.ends[1].x-cableway.ends[0].x,cableway.ends[1].z-cableway.ends[0].z);gondola.visible=false
function step(dt){
 clock+=dt;aim-=dt;immunity-=dt;flash-=dt;notice-=dt;lookTimer-=dt;cool-=dt
 if(cool<.079)$('aim').style.color=''
 if(reload>0){reload-=dt;if(reload<=0)ammo=12}
 if(stun>0){stun-=dt;if(stun<=0){restore();game.down()}}
 let dx=clamp(joy.x+(keys.KeyD||0)-(keys.KeyA||0),-1,1),dz=clamp(joy.y+(keys.KeyW||0)-(keys.KeyS||0),-1,1)
 let trigger=Object.values(touch).some(t=>t.kind==='right')||keys.KeyF
 if(stun>0||game.talking){dx=dz=0;trigger=false}
 let grip=game.grip
 if(cable){
 cable.t+=dt*9/cableway.length;let q=cableway.along(cable.from?1-min(1,cable.t):min(1,cable.t)),lane=cable.from?1.7:-1.7;q.x+=cos(gondola.rotation.y)*lane;q.z-=sin(gondola.rotation.y)*lane;cableway.ride=cable;avatar.x=q.x;avatar.z=q.z;air=max(0,q.y-3-floorY(q.x,q.z));vy=0;wet=false
 gondola.position.set(q.x,q.y,q.z);gondola.visible=true
 if(cable.t>=1){let e=upland.ends[1-cable.from];cable=cableway.ride=null;air=0;gondola.visible=false;avatar=safe(e.gate.x,e.gate.z,false);yaw=heading=e.yaw;toast('Arrived')}
 }else if(ride){
 let bike=ride.userData.bike,throttle=game.talking?0:fire.y||dz
 if(ride.userData.integrity===0)throttle=0
 let target=throttle*(throttle<0?7:bike?24:21)*(.49+ride.userData.integrity*.0051),k=(throttle&&speed*target>=0?8:13)*grip
 speed+=clamp(target-speed,-dt*k,dt*k)
 // Hills: gravity helps downhill and drags uphill, brakes still hold the vehicle.
 if(throttle)speed-=sin(ride.rotation.x)*9.81*.32*dt
 let old=heading
 heading+=dx*clamp(speed/3,-1,1)*dt*(bike?2.16:1.74)*mix(.55,1,grip)/(1+.038*abs(speed))
 if(lookTimer<=0)yaw+=delta(yaw,heading)*min(1,dt*5.8)
 let x,z,away=roadAt(avatar.x,avatar.z).gap>-.3||[-1,0,1].some(s=>obstacle(avatar.x+sin(heading)*s*(bike?.67:1.27),avatar.z-cos(heading)*s*(bike?.67:1.27),bike?.38:.93,true)?.parapet)
 let blockedAt=a=>{
 x=avatar.x+sin(a)*speed*dt;z=avatar.z-cos(a)*speed*dt
 return [-1,0,1].some(s=>{
 let t=s*(bike?.67:1.27),u=x+sin(a)*t,v=z-cos(a)*t,r=bike?.38:.93,o=obstacle(u,v,r,true)
 // From outside, a parapet lets a stray vehicle climb back onto the road.
 return !valid(u,v)||inside(u,v)||o&&!(away&&o.parapet)||rams(u,v,r,x,z)
 })
 }
 let hit=blockedAt(heading)
 if(hit&&abs(speed)>.4){
 // A glancing touch scrapes along instead of stopping dead.
 for(let off of [.07,-.07,.15,-.15,.26,-.26,.4,-.4])if(!blockedAt(heading+off)){
 heading+=off;speed*=1-abs(off)*.55;hit=false
 if(abs(speed)>9&&rnd()<.25)burst(x+cos(heading)*(dx<0?-1:1)*.9,ride.position.y+.5,z+sin(heading)*(dx<0?-1:1)*.9,0xffad43,2,.03)
 break
 }
 }
 if(hit){
 heading=old
 if(abs(speed)>2.55){
 let power=min(68,speed**2*.26+3)
 dent(ride,power,-Math.sign(speed));hurt(power*.48)
 let k=Math.sign(speed)*(bike?1:2.04)
 burst(avatar.x+sin(heading)*k,ride.position.y+.63,avatar.z-cos(heading)*k,0xffad43,16,.049)
 tone(90,.28,18,true)
 }
 speed*=abs(speed)>2?-.31:0
 }else{avatar.x=x;avatar.z=z}
 park(ride,avatar.x,avatar.z,heading)
 ride.rotation.z=bike?dx*min(.25,abs(speed)*.02):-.014*dx
 let dy=floorY(avatar.x+sin(heading),avatar.z-cos(heading))-floorY(avatar.x-sin(heading),avatar.z+cos(heading))
 ride.rotation.order='YXZ';ride.rotation.x=clamp(atan2(dy,2),-.62,.62)
 if(ride.userData.integrity<38&&rnd()<.15)burst(avatar.x+sin(heading)*1.56,ride.position.y+1.04,avatar.z-cos(heading)*1.56,0x646463,1,.13,-1)
 }else{
 yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*2.1
 if(trigger){
 yaw+=dt*fire.x*1.89;pitch=clamp(pitch-dt*fire.y*1.08,-.56,.6);shoot()
 }
 let length=hypot(dx,dz),run=min(1,length),v=(wet?2.95:aim>0?3.2:5.78)*dt/max(1,length)
 let mx=(cos(yaw)*dx+sin(yaw)*dz)*v,mz=(sin(yaw)*dx-cos(yaw)*dz)*v
 function allowed(x,z){return valid(x,z)&&!obstacle(x,z,.29,false,air)&&!rams(x,z,.28,x,z)}
 if(allowed(avatar.x+mx,avatar.z))avatar.x+=mx
 if(allowed(avatar.x,avatar.z+mz))avatar.z+=mz
 let water=inside(avatar.x,avatar.z)
 if(water!==wet){
 wet=water
 burst(avatar.x,.1,avatar.z,0xb1e2e2,14,.043)
 console.log(wet?'Swimming':'On shore')
 }
 if(wet){
 vy=air=0
 if(run&&rnd()<.22)burst(avatar.x,.01,avatar.z,0xa6cdd3,1,.032)
 }else{vy-=dt*12;air=max(0,air+dt*vy);if(!air)vy=0}
 phase+=dt*(wet?3.6:10.6)*max(run,.15)
 if(run>.1||aim>0)heading+=delta(heading,aim>0?yaw:yaw+atan2(dx,dz))*dt*14
 }
 game.tick(dt)
 let y=wet?-.12:floorY(avatar.x,avatar.z)+air
 player.position.set(avatar.x,y,avatar.z);player.rotation.y=-heading;player.visible=!ride||ride.userData.bike
 player.pose(phase,ride?0:min(1,hypot(dx,dz)),!!ride,aim>0,wet)
 gun.visible=aim>0&&!ride&&!wet;muzzle.visible=cool>.145
 let q=near(avatar),homes=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)homes+=density(avatar.x+i*96,avatar.z+j*96)
 let people=dist(q,avatar)<60?13:min(13,2+Math.floor(homes*.55))+(SITES.some(s=>s.star&&dist(s,avatar)<90)?5:0)+(!game.quiet&&BAZAARS.some(([x,z,R])=>hypot(avatar.x-x,avatar.z-z)<R)?4:0)
 for(let g of traffic){
 if(g.roams){
 if(rove(g,dt)&&!ride&&!cable&&dist(avatar,g.position)<(g.need>=3?2.3:1.63)&&g.v>1&&immunity<=0){hurt(19);avatar=safe(avatar.x+cos(g.face)*2.4,avatar.z+sin(g.face)*2.4)}
 continue
 }
 if(abs(deltaDistance(q.s,g.s))>355&&q.s>85&&q.s<1410)g.s=q.s+g.dir*-(130+rnd()*150)
 let turn=g.s<45?1:g.s>1450?-1:g.dir
 if(turn!==g.dir){if(dist(at(g.s),avatar)<14)continue;g.dir=turn} // never swing round on top of the player
 // Pull out towards the centre line to pass a parked vehicle, then return to the left lane.
 let own=at(g.s,-g.dir*1.34),face=own.a+(g.dir<0?PI:0),passing=laneBlocked(g,own,face,-5,17,vehicles.filter(v=>v!==ride).map(v=>v.position))
 g.lane=(g.lane??1.34)+clamp((passing?.05:1.34)-(g.lane??1.34),-dt*1.1,dt*.8)
 let p=at(g.s,-g.dir*g.lane),blocked=laneBlocked(g,p,face)
 g.wait=g.v<.2?(g.wait||0)+dt:0
 if(g.wait>9&&dist(p,avatar)>30){g.s+=g.dir*26;g.wait=0;continue}
 g.v=clamp((g.v??6.5)+(blocked?-11:2.6)*dt,0,6.5*(.6+.4*game.grip));g.s+=dt*g.dir*g.v
 g.visible=dist(p,avatar)<185
 if(!g.visible)continue
 park(g,p.x,p.z,p.a+(g.dir<0?PI:0))
 if(!ride&&dist(avatar,p)<1.63&&immunity<=0){
 hurt(19);burst(avatar.x,y+.91,avatar.z,0x992a27,7)
 let h=safe(avatar.x+cos(p.a)*g.dir*2.16,avatar.z+sin(p.a)*g.dir*2.16);avatar=h
 }
 }
 for(let n of crowd){
 if(n.rag){
 n.rest-=dt;if(n.rest>2)n.rag.step()
 if(n.rest<=0){n.rag.release();n.rag=null;n.hp=100;n.s=wrap(q.s+48)}
 continue
 }
 if(abs(deltaDistance(q.s,n.s))>96)n.s=wrap(q.s+(rnd()<.5?-1:1)*(48+39*rnd()))
 let p=at(n.s,n.d*(wide(n.s)-.51))
 if(dist(q,avatar)>70){
 let lane=roadAt(avatar.x,avatar.z).segment
 if(lane){
 let ang=atan2(lane.b[0]-lane.a[0],lane.a[1]-lane.b[1]),mid=(lane.a[0]+lane.b[0])/2,center=(lane.a[1]+lane.b[1])/2
 let travel=deltaDistance(q.s,n.s),shift=n.d*lane.w*.8
 p={x:mid+sin(ang)*travel+cos(ang)*shift,z:center-cos(ang)*travel+sin(ang)*shift,a:ang}
 }
 }
 if(ride&&dist(p,avatar)<10&&abs(speed)>1.4){n.panic=max(n.panic,2);n.dir=deltaDistance(q.s,n.s)<0?-1:1}
 if(!ride&&dist(p,avatar)<1.2&&n.panic<=0){n.d*=-1;n.panic=1}
 n.panic-=dt
 let pace=n.panic>0?4.9:1.26
 n.s=wrap(n.s+dt*pace*n.dir);n.t+=dt*(pace>3?10.4:5.7)
 n.g.visible=crowd.indexOf(n)<people&&dist(avatar,p)<76&&!(game.quiet&&n.s2)&&!inside(p.x,p.z)&&!obstacle(p.x,p.z,.18)&&!roomAt(p.x,p.z)
 if(!n.g.visible)continue
 n.x=p.x;n.z=p.z
 park(n.g,p.x,p.z,p.a+(n.dir<0?PI:0));n.g.pose(n.t,pace>3?1:.51,false,false,false)
 if(ride&&abs(speed)>3&&vehicleAt(p.x,p.z,.22)===ride){
 n.rag=fall(n.g,sin(heading)*speed*.58,-cos(heading)*speed*.58);n.rest=4.2;speed*=.79
 }
 }
 cableway.update(dt,avatar,sun.intensity)
 front.update(dt,avatar,game.on?game.S.hour:12,tone)
 upland.update(dt,avatar,game.on?game.S.hour:12,game.on?game.S.weather:'clear',sun.intensity,toast,game.on)
 grounds.update(dt,avatar,{hour:game.on?game.S.hour:12,yaw,busy:game.locked,ride,moving:hypot(dx,dz)>.1,playing:game.on,toast,tone,player})
 if(scope>0){scope-=dt;if(abs(dx)+abs(dz)>.1||ride)scope=0;yaw+=delta(yaw,bearing)*min(1,dt*5)}
 for(let e of pool)if(e.life>0){
 e.life-=dt;e.obj.position.addScaledVector(e.v,dt);e.v.y-=e.gravity*dt
 e.obj.visible=e.life>0&&e.obj.position.y>floorY(e.obj.position.x,e.obj.position.z)-.1
 }
 if(vol){rainGain.gain.value=game.rain*.2;vol.gain.value=ride?.035:0;engine.frequency.value=(ride?.userData.bike?68:42)+abs(speed)*5}
}
let next=0,oldIcon=''
function render(){
 let a=avatar,alt=wet?-.11:floorY(a.x,a.z)+air,d=ride?6.9:aim>0?2.26:wet?3.2:3.87
 let h=alt+(wet?.91:ride?1.65:1.47),side=ride?0:aim>0?.51:.46
 for(let t=.35;t<d;t+=.25){
 let x=a.x-sin(yaw)*t+cos(yaw)*side,z=a.z+cos(yaw)*t+sin(yaw)*side
 if(obstacle(x,z,.23,false,h+t*pitch-floorY(x,z))){d=max(.22,t-.24);break}
 }
 let x=a.x-sin(yaw)*d+cos(yaw)*side,z=a.z+cos(yaw)*d+sin(yaw)*side
 let level=h+d*Math.tan(pitch)+(ride?1.28:aim>0?.1:.37),room=!ride&&roomAt(a.x,a.z,.3)
 if(room)level=min(level,room.y+2.12) // stay below the lintel and the ceiling
 cam.position.set(x,max(floorY(x,z)+.45,level),z)
 cam.rotation.order='YXZ';cam.rotation.set(-pitch-(ride?.095:aim>0?.018:.042),-yaw,0)
 if(d<.65)player.visible=false
 let fov=mix(cam.fov,scope>0?9:55,scope>0?.12:.3)
 if(abs(fov-cam.fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}
 if(scope>0){player.visible=false;cam.position.set(a.x+sin(bearing)*.5,alt+1.72,a.z-cos(bearing)*.5);cam.rotation.set(tilt,-yaw,0)}
 skyDome.position.copy(cam.position)
 sun.target.position.set(a.x,alt,a.z)
 water.material.uniforms.tm.value=clock
 stand.visible=dist(a,hub)<290
 if(clock>next){
 next=clock+.097;game.hud()
 for(let v of vehicles)v.visible=dist(a,v.position)<167
 for(let o of details)o.visible=dist(a,o.position)<(o.userData.reach||240)
 for(let [o,reach] of far){let c=o.geometry.boundingSphere;o.visible=hypot(c.center.x-a.x,c.center.z-a.z)<reach*(hd?1:.7)+c.radius}
 for(let o of batches){let c=o.boundingSphere.center;o.visible=hypot(c.x-a.x,c.z-a.z)<(o.geometry===grove?(hd?1220:770):305)+o.boundingSphere.radius}
 drawMap()
 let q=near(a),street=roadAt(a.x,a.z)
 let here=SITES.find(t=>hypot(t.x-a.x,t.z-a.z)<(t.near||45));$('place').textContent=wet?'Naini Lake':here?here.name:dist(a,hub)<140?'Tallital':dist(a,{x:-941,z:-1210})<239?'Mallital':street.gap<16&&street.name?street.name:dist(a,q)<70?zone(q.s):DISTRICTS.reduce((m,d)=>hypot(d[1]-a.x,d[2]-a.z)<hypot(m[1]-a.x,m[2]-a.z)?d:m)[0]
 $('toast').style.opacity=notice>0?1:0
 $('hp').style.width=health+'%';$('hp').style.background=health<32?'#ff7965':'#81deb1'
 $('hit').style.opacity=max(0,flash*1.66)
 let lead=game.lead();$('marker').hidden=!lead&&!stun
 if(lead){
 let angle=delta(yaw,atan2(lead.next.x-a.x,a.z-lead.next.z))
 $('marker').innerHTML='<span style="display:inline-block;transform:rotate('+angle+'rad)">↑</span>  '+Math.round(lead.left)+' m'
 if(waypoint&&dist(a,waypoint)<5){waypoint=null;toast('Arrived')}
 }
 if(stun)$('marker').textContent='Returning to Tallital'
 let close=nearby(),lift=!close&&station_()>=0,icon=ride?'exit':lift?'cable':close?.userData.bike?'bike':'car'
 if(oldIcon!==icon){$('enter').innerHTML=icons[icon];$('trigger').innerHTML=icons[ride?'drive':'bullet'];oldIcon=icon}
 $('enter').hidden=wet||!!cable||(!ride&&!close&&!lift)
 $('aim').hidden=$('jump').hidden=!!ride||wet||game.talking
 $('right').hidden=$('info').hidden=wet
 let status=ride?icons[ride.userData.bike?'bike':'car']+'<span>'+Math.round(abs(speed)*3.6)+' <small>km/h · '+Math.ceil(ride.userData.integrity)+'%</small></span>':icons.pistol+'<span>'+(reload>0?'•••':ammo)+' <small>/ 12</small></span>'
 if($('info').dataset.value!==status){$('info').innerHTML=status;$('info').dataset.value=status}
 }
 renderer.render(scene,cam)
}
let last=0,elapsed=0,count=0,acc=0
function frame(t){
 requestAnimationFrame(frame)
 let dt=min(.12,(t-last)/1000);last=t
 if(screen!=='hud'){if(screen==='start'){yaw+=dt*.035;render()}return}
 acc+=dt
 while(acc>=1/60){step(1/60);acc-=1/60}
 render();elapsed+=dt;count++
 if(elapsed>5){
 console.log('fps '+(count/elapsed).toFixed(1)+' draw '+renderer.info.render.calls+' tris '+renderer.info.render.triangles+' '+[avatar.x,avatar.z,yaw].map(x=>x.toFixed(2))+' '+(ride?ride.userData.bike?'bike':'car':wet?'swim':'foot')+' hp '+health+' ammo '+ammo)
 elapsed=count=0
 }
}
heading=yaw
const game=createGame({
 T,scene,cam,sun,hemi,dome:skyDome,water,canopy,asphalt,night,lamps,hd,$,storage:localStorage,roads:city.roads,places:[...city.places.filter(p=>!SITES.some(s=>hypot(s.x-p[1],s.z-p[2])<45)),...SITES.map(s=>[s.name,s.x,s.z])],
 blocked:(x,z)=>!!obstacle(x,z,.95,true)||inside(x,z),
 prop(parts){let g=grp();for(let [c,...p] of parts)box(g,c,...p);weld(g);g.visible=false;return g},
 rooms,roomAt,stalls:front.stalls,uses:[...grounds.uses,...front.uses,...upland.uses],light:front.light,admit:what=>what==='golf'?grounds.links.start():upland.admit(),round:grounds.links.card,board:board_,scope(a,t){scope=8;bearing=a;tilt=t},human,park,safe,floorY,toast,tone,travel,screenMode,clearInput,restore,player,
 kind:()=>ride?ride.userData.bike?'bike':'car':null,slot:()=>vehicles.indexOf(ride),
 closest(kind){let best=null,d=1e9;for(let v of vehicles)if(!!v.userData.bike===(kind==='bike')&&v.userData.integrity>0&&dist(v.position,avatar)<d){best=v;d=dist(v.position,avatar)}return best},
 supply(i){repair(i);if(i)park(vehicles[1],-68.1,-42.26,1.62);else park(vehicles[0],-74.7,-42.15,-1.5)},
 remount(i,kind,p){if(!vehicles[i])i=kind==='bike'?1:0;ride=repair(i);avatar=point(p.x,p.z);air=vy=speed=0;if(p.yaw!=null)heading=yaw=p.yaw;else{let r=game.net.snap(p.x,p.z).e,n=game.net.nodes;heading=yaw=atan2(n[r.b].x-n[r.a].x,n[r.a].z-n[r.b].z)}park(ride,p.x,p.z,heading)},
 wreck(){let best=null;for(let v of vehicles)if(v.userData.integrity<100&&dist(v.position,avatar)<30&&(!best||v.userData.integrity<best.userData.integrity))best=v;return best},
 fix:v=>repair(vehicles.indexOf(v)),
 garage:()=>[0,1].map(i=>({x:vehicles[i].position.x,z:vehicles[i].position.z,a:-vehicles[i].rotation.y,ok:vehicles[i].userData.integrity})),
 setGarage(list){list.forEach((v,i)=>{park(vehicles[i],v.x,v.z,v.a);vehicles[i].userData.integrity=v.ok})},
 heal(n){health=min(100,health+n)},setHealth(n){health=n},look(a){heading=yaw=a},
 get avatar(){return avatar},get ride(){return ride},get wet(){return wet},get speed(){return speed},get heading(){return heading},get yaw(){return yaw},get health(){return health},get waypoint(){return waypoint}
})
upland.populate({human,park})
grounds.populate({human,park})
$('loading').hidden=true
requestAnimationFrame(frame)
game.menu()
