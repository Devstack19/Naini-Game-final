import {lake} from './lake.js'
import {heightField,elevationAt,inside,ground} from './terrain.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import geo from './geo.json'
const $=id=>document.getElementById(id),{sin,cos,hypot,PI,abs,min,max,sqrt,atan2}=Math,TAU=PI*2,clamp=(x,a,b)=>max(a,min(b,x))
let seed=2771
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=arr=>arr[Math.floor(rnd()*arr.length)],mix=(a,b,s)=>a+(b-a)*s,delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,2,.065,3200),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false})
document.body.prepend(renderer.domElement)
const vec=(...v)=>new T.Vector3(...v),point=(x,z)=>({x,z}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const resize=()=>{let k=min(devicePixelRatio,1600/innerWidth,900/innerHeight);renderer.setSize(innerWidth*k|0,innerHeight*k|0,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.onresize=resize;resize()
scene.background=new T.Color(0xb8d5df);scene.fog=new T.FogExp2(0xbbd0da,.00132)
const sun=new T.DirectionalLight(0xffe4ba,2.48);scene.add(new T.HemisphereLight(0xe6f3ff,0xb6aa99,1.72),sun,sun.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{near:2,far:149,left:-33,right:33,top:33,bottom:-33});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=.035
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
let asphalt=new T.MeshLambertMaterial({map:photo('asphalt',1),color:0xbab7b2,side:T.DoubleSide}),rock=new T.MeshLambertMaterial({map:photo('forest',1),color:0x8ca368,side:T.DoubleSide})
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
 let key=g.uuid+':'+Math.floor(x/95)+':'+Math.floor(z/95)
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
let wide=s=>forest(s)?4.3:s<50||s>3480?9.6:6.2
function mesh(pos,uv,faces,m){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
 let o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);return o
}
function strip(edges,m){
 let pos=[],uv=[],f=[]
 for(let i=0;i<=N;i++){let {s}=pts[i%N]
 edges.forEach(([d,h,u],j)=>{let p=at(s,typeof d==='function'?d(s):d);pos.push(p.x,typeof h==='function'?h(s):h,p.z);uv.push(u,i*.49);if(i&&j){let a=pos.length/3-1,b=a-edges.length;f.push(b-1,b,a,a,a-1,b-1)}})}
 return mesh(pos,uv,f,m)
}
strip([[s=>-wide(s)-2,0,0],[s=>wide(s)+3,0,2.7]],asphalt)
strip([[s=>-wide(s)-2,.01,0],[s=>-wide(s)-2,-2.5,.5],[s=>-wide(s)-24,-2.6,4]],rock)
heightField(T,scene,rock.map)
strip([[s=>wide(s)+1,-.035,0],[s=>wide(s)+7,-.072,1],[s=>wide(s)+19,-.15,3]],rock)
function pathStamp(s,d,y,w,h,l,c,g=cube){let p=at(s,d);stamp(p.x,y,p.z,w,h,l,c,-p.a,g)}
const pine=new T.ConeGeometry(1,1,8),oak=new T.IcosahedronGeometry(1,0),greens=[0x264735,0x466338,0x345035,0x617143,0x254c41]
function tree(x,y,z,k,far=false){
 let a=rnd()*PI,sz=k*(far?12:13)
 for(let j=0;j<(far?1:2);j++)stamp(x,y+sz*.418,z,sz,sz,1,pick([0xe7f4cc,0xc6e2ab,0xd5ddc1,0xffffff]),a+j*PI*.5,grove)
}
const obstacles=[]
const facades=[0xd8b58a,0xe2d7b9,0xf0d8ad,0xa8b9a6,0xb97656,0xf2e0c4,0xe2a877],roofs=[0x9f3928,0x495854,0x406658,0x943b2c]
function house(x,y,z,a,w,h,far=false){
 if(!far)obstacles.push({x,z,a,w:w*.5,d:4})
 let tone=pick(facades),roof=pick(roofs)
 function b(dx,dy,dz,W,H,D,c,tilt=0){stamp(x+dx*cos(a)+dz*sin(a),y+dy,z-dx*sin(a)+dz*cos(a),W,H,D,c,a,cube,tilt)}
 b(0,h/2-1,0,w,h+2,8,tone)
 if(far){
 b(0,h,0,w+1,.55,9,roof)
 for(let side of [-1,1]){
 b(0,h-2,side*4.07,w*.82,1.26,.13,0x354746)
 b(side*w/2,h-2,0,.14,1.3,5.48,0x37505b)
 b(0,h-3,side*4.03,w+.51,.19,.924,0xf7ebd5)
 }
 return
}
 for(let side of [-1,1]){
 b(0,h+.7,side*2.26,w+1,.22,4.98,roof,side*.316)
 b(side*(w/2-.17),h*.5,4.08,.19,h,.26,0xe5e1d1)
 }
 for(let j=1;j<h/3-1e-3;j++){
 let yy=1.62+j*3
 b(0,yy-1.54,4.31,w+.3,.19,1.43,0xf4e6d0)
 b(0,yy-.59,4.9,w,.079,.07,0x293836)
 for(let k=-w/2+1;k<w/2;k+=2.13){
 b(k,yy,4.07,1.48,1.86,.16,0x514035);b(k,yy,4.17,1.23,1.63,.09,0x253f4b);b(k,yy,4.23,.06,1.64,.06,tone)
 b(k,yy-1.02,4.88,.067,.98,.07,0x384243)
 }}
 b(0,1.246,4.07,w-.65,2.49,.18,0x292827)
 b(0,2.75,4.19,w-.19,.78,.39,pick([0x095554,0x882d24,0x204a69]))
 for(let k=0;k<10;k++)b((k-4.5)*w/10,2.35,4.77,w/10,.12,1.59,k%2?0xede4c2:roof,.28)
}
let skyMap=new T.TextureLoader().load('clouds.jpg')
skyMap.colorSpace=T.SRGBColorSpace
let skyDome=new T.Mesh(new T.SphereGeometry(2340,44,26),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));scene.add(skyDome)
const water=lake(renderer);scene.add(water)
function worldRoads(){
 const skip=new Set([geo.ring,geo.upper])
 for(let p of [...geo.roads,...geo.paths,geo.west,geo.upper]){
 if(p.length<2||p[0][0]===-792.64||p[0][0]===-977.33)continue
 let tt=new T.CatmullRomCurve3(p.map(([x,z])=>vec(x,0,z))),length=tt.getLength(),steps=Math.ceil(length/3.5),foot=geo.paths.includes(p)
 let pos=[],uv=[],faces=[]
 for(let i=0;i<=steps;i++){
 let v=tt.getPointAt(i/steps),u=tt.getTangentAt(i/steps),w=foot?1.66:p===geo.west?4.3:3.25
 let wet=inside(v.x,v.z)||hypot(v.x+28,v.z+44)<31
 if(!wet&&i%4===0&&hypot(v.x+465,v.z+640)>815){
 let side=rnd()>.5?1:-1,r=side*(w+4+11*rnd()),x=v.x+u.z*r,z=v.z-u.x*r,h=ground(x,z)
 if(h>0){
 if(!foot&&rnd()>.737&&abs(r)>10&&abs(near({x,z}).d)>52)house(x,h-4,z,atan2(-u.z*side,u.x*side),8+rnd()*5,10+rnd()*7,true)
 else tree(x,h-.51,z,1.06+rnd()*.81)
 }
 }
 for(let k of [-1,1]){
 let x=v.x+k*u.z*w,z=v.z-k*u.x*w
 pos.push(x,wet?-6:max(-.115,ground(x,z)+.28),z);uv.push(k*.6,i*.52)
 }
 if(i&&!wet&&pos[pos.length-11]>-4){let j=i*2;faces.push(j-2,j-1,j,j-1,j+1,j)}
 }
 mesh(pos,uv,faces,foot?rock:asphalt)
 }
 for(let outline of geo.blocks){
 let x=outline.reduce((a,v)=>a+v[0],0)/outline.length,z=outline.reduce((a,v)=>a+v[1],0)/outline.length
 if(abs(near({x,z}).d)<39||inside(x,z))continue
 let w=clamp(max(...outline.map(v=>v[0]))-min(...outline.map(v=>v[0])),6,24)
 house(x,ground(x,z)-3,z,0,w,12,true)
}
for(let j=0;j<4850;j++){
 let x=-2500+4160*rnd(),z=-2780+3980*rnd(),h=ground(x,z)
 if(h<19||hypot(x+460,z+675)<704)continue
 tree(x,h-1.13,z,1.21+1.3*rnd(),true)
}
for(let j=0;j<1700;j++){
 let v=at(rnd()*L,140+rnd()*455),h=elevationAt(v.x,v.z)
 if(h<=1)continue
 if(rnd()>.82)house(v.x,h-6,v.z,rnd()*PI,9+rnd()*8,9+rnd()*12,true)
 else tree(v.x,h-.7,v.z,1.1+rnd()*1.6,true)
 }
}
worldRoads()
function world(){
 for(let i=0;i<N;i++){
 let p=pts[i],q=pts[(i+1)%N],s=p.s,w=wide(s),a=p.a,wood=forest(s),l=L/N
 for(let d of [-w-1.51,w+1.31]){
 let v=at(s,d),b=at(s+l,d),len=dist(v,b)+.064,A=-atan2(b.x-v.x,v.z-b.z)
 function beam(y,width,h,c){stamp((v.x+b.x)/2,y,(v.z+b.z)/2,width,h,len,c,A)}
 if(d<0){
 beam(.117,.42,.24,0xd6cdb7);beam(1.19,.095,.083,wood?0x226087:0x16584f);beam(.51,.054,.057,0x28584b)
 stamp(v.x,.697,v.z,.097,1.338,.097,0x184b47)
 if(i%7===0){stamp(v.x,2.14,v.z,.068,4.28,.068,0x192f31,0,cyl);stamp(v.x,4.25,v.z,.197,.527,.197,0xffedba);stamp(v.x,4.64,v.z,.32,.31,.32,0x213837,0,pine)}
 }else if(s>55&&s<L-51)beam(.086,.245,.17,i%2?0x2e3231:0xede6d7)
 }
 if(!wood&&i%2===0)pathStamp(s,0,.014,.092,.014,2.65,0xf1ebd3)
 if(wood||i%8===0){let v=at(s,w+2.1+rnd()*2.2);if(s>62&&s<L-51)tree(v.x,0,v.z,.78+rnd()*.91)}
 if(!wood&&i%4===0&&s>72&&s<L-61&&!(s>1590&&s<1890)){
 let v=at(s,w+8.6+rnd()*1.6);house(v.x,0,v.z,-a-PI/2,9.4+rnd()*2.4,(2+Math.floor(rnd()*3))*3)
 }
 if(i%2===0){
 let dd=29+rnd()*73,v=at(s,dd),y=elevationAt(v.x,v.z)
 if(y<0&&inside(v.x,v.z))continue; if(wood||rnd()<.49)tree(v.x,y,v.z,1.5+rnd()*1.69,true)
 else house(v.x,y-4,v.z,-a-PI/2,8+rnd()*6,9+rnd()*11,true)
 }
 if(i%12===0){let d=at(s,-16-rnd()*34);boat(d.x,d.z,rnd()*PI)}
 }
 for(let j=0;j<430;j++){let s=rnd()*L,q=at(s,100+rnd()*24);tree(q.x,elevationAt(q.x,q.z),q.z,2.6+rnd()*1.4,true)}
}
function boat(x,z,a){
 stamp(x,-1.44,z,.86,.426,2.77,pick([0xc74025,0x145880,0xffbd29]),a,oak)
 stamp(x,-1.275,z,.584,.131,1.98,0xb97645,a,oak)
 for(let j=-1;j<2;j++)stamp(x+sin(a)*j*.827,-1.11,z+cos(a)*j*.827,1.128,.067,.199,0xefd9aa,a)
}
world()

// Grounded Tallital station and recognisable stops
const hub={x:-47.26,z:-47.4},stand=grp()
stand.position.set(-14.5,0,-44);stand.rotation.y=-.816
function stationBlock(x,z,margin){
 let sx=x-stand.position.x,sz=z-stand.position.z,a=-stand.rotation.y
 let xx=sx*cos(a)+sz*sin(a),zz=-sx*sin(a)+sz*cos(a)
 return xx>-29-margin&&xx<29+margin&&zz<((xx>-12&&xx<0)?5:xx<-12||xx>18?3:-3.4)+margin&&zz>-14-margin
}
function obstructed(x,z,r){
 if(stationBlock(x,z,r))return true
 for(let o of obstacles){
 let u=x-o.x,v=z-o.z
 if(abs(u)+abs(v)<24&&abs(u*cos(o.a)-v*sin(o.a))<o.w+r&&abs(u*sin(o.a)+v*cos(o.a))<o.d+r)return true
 }
 return false
}
let apron=box(scene,asphalt,-18,-.115,-37,50,.16,65,-.816);apron.geometry=cube.clone()
let uv=apron.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7,uv.getY(i)*10)
for(let j=0;j<14;j++)tree(-18+rnd()*42,0,-89+rnd()*19,1.27+rnd())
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
 for(let j=0;j<colors.length;j+=3)m.color.toArray(colors,j)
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
for(let i=0;i<pts.length;i+=8){let p=pts[i],s=p.s;if(s<75||s>L-65||forest(s)||s>1580&&s<1900)continue
 let q=at(s,wide(s)+3.98);sign(pick(['KUMAON TEA','HILL BOOKS','LAKE VIEW','NAINI SWEETS','WOOL HOUSE','MALL CAFE']),q.x,q.z,-p.a-PI/2,pick(['#973526','#086060','#213c60']),5.7,2.79)}
for(let [s,msg] of [[88,'MALL ROAD'],[1430,'MALLITAL'],[1600,'THE FLATS'],[1830,'NAINA DEVI'],[1960,'THANDI SADAK'],[2470,'PASHAN DEVI'],[3200,'TALLITAL']]){
 let q=at(s,wide(s)-.6);sign(msg,q.x,q.z,-q.a,'#145547',4.7,3.91);pathStamp(s,wide(s)-.6,1.77,.11,3.55,.11,0x39484e)
}
for(let s of [1843,2462]){
 let {x,z}=at(s,13);stamp(x,2,z,9,4,9,0xecd9b1);stamp(x,4,z,11,.53,11,0xaf3520)
 for(let i=-1;i<=1;i++){stamp(x+3*i,6,z,2.12,i?3.95:7,2.12,0xc64527,0,pine);stamp(x+3*i,i?8:9.55,z,.213,.6,.213,0xeeb244,0,cyl)}
}
for(let j=0;j<5;j++){let p=at(1640+j*22,29);house(p.x,-1,p.z,-p.a-PI/2,14,6)}
let flats=at(1710,44);stamp(flats.x,.031,flats.z,76,.05,196,0xbba87f,-flats.a)
commit()
const charcoal=0x1b2229, chrome=0xc0bfb5,glazing=0x203846,red=0x9f2921
function blob(g,w,d){
 let a=new T.Mesh(new T.CircleGeometry(1,21),new T.MeshBasicMaterial({color:0x0f141b,transparent:true,opacity:.31,depthWrite:false}));a.scale.set(w,d,1);a.rotation.x=-PI/2;a.position.y=.031;g.add(a)
}
function wheels(g,x,z,r,ty=.19){
 let tire=part(g,cyl,0x121718,x,r,z,r,ty,r);tire.rotation.z=PI/2
 let hub=part(g,cyl,0x909a99,x,r,z,r*.582,ty+.042,r*.582);hub.rotation.z=PI/2
}
function motor(bike,color){
 let g=grp()
 if(!bike){
 round(g,color,0,.726,0,1.886,.822,4.29);round(g,glazing,0,1.314,.15,1.692,.83,2.72)
 round(g,color,0,1.763,.17,1.725,.149,2.674)
 for(let s of [-1,1]){
 for(let j of [-1.32,1.32]){
 wheels(g,.886*s,j,.369,.241)
 box(g,color,.799*s,1.367,.157+j*.92,.084,.752,.149)
 }
 box(g,charcoal,.847*s,1.38,.154,.079,.76,.131)
 box(g,charcoal,.944*s,.624,0,.042,.139,3.92)
 box(g,chrome,.93*s,.993,.35,.049,.04,.267)
 round(g,color,.969*s,1.257,-.996,.279,.152,.205)
 box(g,0xfff5d6,.657*s,.856,-2.136,.429,.19,.06)
 box(g,0xc32118,.654*s,.871,2.145,.453,.262,.053)
 box(g,charcoal,.666*s,1.895,.18,.068,.071,2.34)
 }
 for(let j of [-1,1]){
 round(g,charcoal,0,.426,j*2.117,1.86,.226,.173)
 box(g,0xf9b342,0,.638,j*2.169,.548,.148,.034)
 }
 box(g,charcoal,0,.911,-2.153,.732,.249,.041)
 box(g,chrome,0,1.091,2.066,1.493,.04,.085)
 box(g,charcoal,0,1.617,1.53,.96,.073,.04)
 box(g,0xbb3325,0,1.664,1.532,.48,.034,.037)
 for(let j=0;j<6;j++)box(g,charcoal,-.179+.064*j,.639,2.191,.022,.071,.009)
 let wiper=box(g,charcoal,0,1.239,1.534,.659,.028,.048);wiper.rotation.z=.091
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
 return g
}
const skinColors=[0xb57754,0x895033,0xa46c48,0xd1976d]
function human(hero=false){
 let g=grp(),body=grp(g),arms=[],legs=[],skin=pick(skinColors),coat=hero?0xa73b25:pick([0x314758,0x867253,0x246059,0xaa442e,0xcfa145,0x515247,0x693d52,0xf4d6a8]),pants=pick([0x243544,0x332f32,0x233e53])
 part(body,cap,coat,0,1.176,0,.46,.35,.314)
 ball(body,skin,0,1.64,0,.124,.17,.132);ball(body,0x231e1d,0,1.723,.02,.134,.112,.136)
 part(body,cyl,skin,0,1.49,0,.075,.148,.077)
 if(hero){
 round(body,charcoal,0,1.212,.175,.334,.467,.184);round(body,0x365353,0,1.18,.256,.304,.243,.094)
 box(body,0xdab677,0,1.228,.309,.097,.047,.013)
 for(let s of [-1,1])box(body,0x40392e,s*.134,1.32,.124,.05,.307,.14)
 ball(body,0x253439,0,1.758,.017,.144,.111,.154);round(body,0x24393b,0,1.746,-.129,.239,.032,.162)
 }
 for(let j of [-1,1]){
 let arm=grp(body),leg=grp(body);arms.push(arm);legs.push(leg);arm.position.set(.233*j,1.369,0);leg.position.set(.118*j,.897,0)
 part(arm,cap,coat,0,-.282,0,.154,.342,.176);ball(arm,skin,0,-.637,-.024,.064,.092,.074)
 let knee=grp(leg);leg.knee=knee;knee.position.y=-.393
 part(leg,cap,pants,0,-.202,0,.192,.26,.215);part(knee,cap,pants,0,-.199,0,.155,.247,.183)
 round(knee,charcoal,0,-.438,-.05,.173,.128,.309);box(knee,chrome,0,-.483,-.051,.168,.027,.297)
 }
 blob(g,.356,.51)
 g.pose=(phase,run,bike,aim)=>{
 body.position.y=bike?.244:abs(sin(phase))*.038*run;body.rotation.x=bike?-.246:-.076*run
 legs.forEach((l,i)=>{let v=sin(phase+PI*i);l.rotation.x=bike?1.08:v*.732*run;l.knee.rotation.x=bike?-1.38:-max(0,cos(phase+PI*i))*.819*run;arms[i].rotation.x=aim?1.586:bike?1.21:-v*.61*run+.082})
 }
 return g
}
const player=human(true),gun=grp(player)
round(gun,charcoal,.232,1.412,-.868,.107,.126,.51);box(gun,charcoal,.232,1.324,-.711,.096,.199,.14)
const car=motor(false,0xf2e4cd),bike=motor(true,0xd23823),vehicles=[car,bike]
let mode=0,avatar={x:-44,z:-40,a:1.115},speed=0,phase=0,aiming=0,flash=0,look=0,pitch=.1,fireWait=0,ammo=12,reload=0,alert=0,pause=false,clock=0,quality=1,view=0,free=0
function setPose(o,p){o.position.set(p.x,0,p.z);o.rotation.y=-p.a}
function resetStart(){
 avatar={x:-44.9,z:-38.8,a:1.244};speed=0;mode=0;look=0;view=0;pitch=-.097;alert=0;ammo=12;reload=0;aiming=0
 setPose(car,at(6.2,-1.4));setPose(bike,at(3.6,3.7));setPose(player,avatar)
}
resetStart()
let crowd=Array.from({length:17},(_,i)=>({g:human(),s:i*7,d:i%2?-5:5,dir:i%3===0?1:-1,panic:0,phase:rnd()*6}))
const traffic=[motor(false,0x949d93),motor(false,0xa94727),motor(false,0x365a6a)]
traffic.forEach((g,i)=>{g.s=75+i*113;g.dir=i%2?1:-1})
const route=[105,411,826,1220,1542,1780,2070,2450,2820,3170,3430,L-6],stops=['Lake bend','Mall Road','Promenade','Boat landing','Mallital','The Flats','Thandi Sadak','Pashan Devi','Forest bend','Lake bridge','Tallital','Home stretch']
let stage=0,timer=0,race=0,hits=0,score=0,best=Number(localStorage.record||0),rounds=0
let beacon=new T.Mesh(new T.TorusGeometry(2.76,.154,8,44),new T.MeshBasicMaterial({color:0xffc349,transparent:true,opacity:.87}));scene.add(beacon)
const targets=Array.from({length:14},(_,i)=>{
 let s=[17,43,87,234,492,730,946,1320,1588,2010,2370,2680,3010,3270][i],p=at(s,-wide(s)+.134),g=grp()
 g.position.set(p.x,0,p.z);g.rotation.y=-p.a+.17
 box(g,0x574738,0,.94,0,.083,1.862,.08)
 for(let j=0;j<4;j++){let r=.72-j*.167,o=part(g,cyl,j%2?0xfff5d8:0xcf3124,0,1.751,0,r,.07+j*.014,r);o.rotation.x=PI/2}
 return {g,p,s,down:0}
})
let ac,engine,vol
function audio(){
 if(!ac){ac=new AudioContext();engine=ac.createOscillator();engine.type='triangle';vol=ac.createGain();vol.gain.value=0;engine.connect(vol);vol.connect(ac.destination);engine.start()}
 if(ac.state!=='running')ac.resume()
}
function tone(f,d,end=f,noise=false){
 if(!ac)return
 let src=ac.createOscillator(),v=ac.createGain()
 if(noise){src=ac.createBufferSource();let b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;src.buffer=b}
 else{src.frequency.value=f;src.frequency.exponentialRampToValueAtTime(end,ac.currentTime+d)}
 v.gain.value=noise?.47:.185;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d)
 src.connect(v);v.connect(ac.destination);src.start();src.stop(ac.currentTime+d)
}
function toast(s,t=2.25){$('toast').textContent=s;$('toast').style.opacity=1;notice=t}
let notice=0
function start(){
 free=0;resetStart();stage=0;timer=0;race=1;hits=0;score=0;ammo=12;reload=0;mode=1
 avatar={...at(6.2,-1.4)};speed=0
 toast('Go through all 12 gold gates • 4:30',3.4);tone(390,.29,880)
}
function ride(n){
 if(mode){
 let p=near(avatar);if(!free)avatar=at(p.s,clamp(p.d+1.92,-wide(p.s),wide(p.s)))
 else {avatar.x+=1.74*cos(avatar.a);avatar.z+=1.74*sin(avatar.a)}
 mode=0;cameraReset();speed=0;toast('On foot • drag to look • hold FIRE');return
 }
 let o=vehicles[n-1]
 if(free){setPose(o,avatar)}else if(dist(o.position,avatar)>13){let q=near(avatar);setPose(o,at(q.s,clamp(q.d,-2.3,2.3)))}
 avatar={x:o.position.x,z:o.position.z,a:-o.rotation.y};mode=n;speed=0;cameraReset()
 toast((mode===1?'Car':'Bike')+' • push up to go • left / right to steer')
 tone(85,.42,148)
}
function cameraReset(){look=0;pitch=.065;view=0;aiming=0}
const trace=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffd984}));scene.add(trace)
function shoot(){
 if(fireWait>0||reload>0||mode||pause)return
 if(!ammo){reload=1.3;return}
 aiming=1;fireWait=.235;ammo--;flash=.076;alert=5
 if(!ammo)reload=1.3
 tone(130,.25,38);tone(0,.25,0,true)
 let dir=cam.getWorldDirection(vec()),pos=cam.position,hit=null,range=76
 for(let t of targets){
 if(t.down>0)continue
 let v=t.g.position.clone();v.y+=1.75;v.sub(pos);let l=v.dot(dir)
 if(l>0&&l<range&&v.addScaledVector(dir,-l).length()<.99+l*.039){range=l;hit=t}
 }
 if(hit){hit.down=16;hits++;score+=100;tone(1170,.4,530);toast('Bullseye  +100    •    '+hits+' / 5',1.2)
 if(hits===5){rounds++;score+=500;toast('Marksman complete  +500',3);hits=0}}
 for(let n of crowd)if(dist(n.g.position,avatar)<54){n.panic=4.1+rnd()*2;n.dir=deltaDistance(near(avatar).s,n.s)>0?1:-1}
 trace.geometry.dispose();trace.geometry=new T.BufferGeometry().setFromPoints([gun.localToWorld(vec(.236,1.39,-1.09)),pos.clone().addScaledVector(dir,range)])
}
function deltaDistance(a,b){return wrap(b-a+L/2)-L/2}

let tap={},joy={x:0,y:0},keys={},stick=null,finger=null,fire=null,gas=false,brake=false,prev=0,mm=$('map').getContext('2d')
function clearInput(){joy.x=joy.y=0;stick=finger=fire=null;gas=brake=false;keys={};$('nub').style.transform='none'}
function toggle(on){pause=on??!pause;secs=performance.now();frames=0;clearInput();$('menu').hidden=!pause;if(vol)vol.gain.value=0;if(pause)drawMap(true)}
window.pauseGame=toggle
function action(a){
 audio()
 if(a==='scale'){overview=!overview;drawMap(true);return}
 if(a==='travel'){
 let r=$('full').getBoundingClientRect(),x=(tap.x-r.left)/r.width*352,z=(tap.y-r.top)/r.height*428
 if(!overview){overview=true;drawMap(true);return}
 let dest={x:(x-176)/.079-420,z:(z-214)/.079-720}
 let spot=at(near(dest).s),m=dist(spot,dest)
 for(let path of [...geo.roads,...geo.paths,geo.west]){
 for(let i=1;i<path.length;i++){
 let [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b,t=clamp(((dest.x-a)*dx+(dest.z-b)*dz)/(dx*dx+dz*dz||1),0,1),pt={x:a+dx*t,z:b+dz*t,a:atan2(dx,-dz)}
 if(dist(pt,dest)<m&&!inside(pt.x,pt.z)){spot=pt;m=dist(pt,dest)}
 }}
 avatar=spot;free=1;race=stage=0;mode=0;speed=0;cameraReset();toggle(false)
 toast('Free roam • call a car or bike here');return
 }
 if(a==='range'){
 toggle(false);free=0;resetStart();race=stage=timer=score=hits=0
 let t=targets[0],p=at(t.s-13,-3.4);avatar=p;avatar.a=atan2(t.p.x-p.x,p.z-t.p.z);pitch=.057
 for(let obj of targets)obj.down=0
 toast('Aim at the striped discs • hit 5 for a bonus');return
 }
 if(a==='pause'){toggle();return}
 if(a==='resume'){toggle(false);return}
 if(a==='race'){toggle(false);start();return}
 if(a==='reset'){toggle(false);free=1;resetStart();race=stage=timer=score=hits=0;toast('Free roam • manual steering • explore the hill roads');return}
 if(a==='quality'){quality=1-quality;renderer.shadowMap.enabled=!!quality;sun.castShadow=!!quality;$('quality').textContent=quality?'Shadows on':'Shadows off';return}
 if(pause)return
 if(a==='car')ride(1)
 if(a==='bike')ride(2)
 if(a==='view'){view=1-view;look=0;pitch=.05}
 if(a==='turn'){avatar.a+=PI;speed=0;cameraReset()}
 if(a==='reload'&&!mode&&ammo<12)reload=1.15
}
document.oncontextmenu=e=>e.preventDefault()
document.addEventListener('pointerdown',e=>{
 audio();tap={x:e.clientX,y:e.clientY};let a=e.target.closest('[data-a]')?.dataset.a
 if(a==='shoot'&&!pause){fire=e.pointerId;shoot();return}
 if(a==='gas'){gas=e.pointerId+1;return}
 if(a==='brake'){brake=e.pointerId+1;return}
 if(a){action(a);return}
 if(pause)return
 if(e.clientX<innerWidth*.36&&e.clientY>innerHeight*.37){
 stick=e.pointerId;move(e)
 }else finger={id:e.pointerId,x:e.clientX,y:e.clientY}
})
function move(e){
 if(e.pointerId===stick){
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,k=max(r.width*.384,hypot(x,y))
 joy.x=x/k;joy.y=-y/k;$('nub').style.transform='translate('+joy.x*r.width*.31+'px,'+(-joy.y*r.height*.31)+'px)'
 }else if(finger?.id===e.pointerId){
 let dx=e.clientX-finger.x,dy=e.clientY-finger.y
 if(mode)look+=dx/innerHeight*2;else avatar.a+=dx/innerHeight*2.7
 pitch=clamp(pitch+dy/innerHeight*1.73,-.53,.81)
 finger.x=e.clientX;finger.y=e.clientY
 }}
document.addEventListener('pointermove',move)
function up(e){
 if(e.pointerId===stick){stick=null;joy.x=joy.y=0;$('nub').style.transform='none'}
 if(e.pointerId===finger?.id)finger=null
 if(e.pointerId===fire)fire=null
 if(gas===e.pointerId+1)gas=false
 if(brake===e.pointerId+1)brake=false
}
document.onpointerup=document.onpointercancel=up
document.onkeydown=e=>{let k=e.key.toLowerCase();keys[k]=true;if(e.repeat)return;let a={e:'car',b:'bike',v:'view',p:'pause',r:'reload',t:'turn',g:'race',escape:'pause'}[k];if(a)action(a);else audio()}
document.onkeyup=e=>keys[e.key.toLowerCase()]=false
window.onblur=clearInput
let overview=false,mapScale=.29
const mapX=x=>mapScale<.2?(x+420)*mapScale+176:((x+1020)*.29+22),mapY=z=>mapScale<.2?(z+720)*mapScale+214:((z+1355)*.29+22)
function drawMap(big=false){
 mapScale=big&&overview?.079:.29
 let c=big?$('full').getContext('2d'):mm,W=c.canvas.width
 c.clearRect(0,0,W,c.canvas.height);c.save()
 if(!big){c.translate(110,110);c.scale(1.03,1.03);c.translate(-mapX(avatar.x),-mapY(avatar.z))}
 function path(ps,style,width,fill=false){
 c.beginPath();ps.forEach(([x,z])=>c.lineTo(mapX(x),mapY(z)))
 if(fill){c.closePath();c.fillStyle=style;c.fill()}else{c.strokeStyle=style;c.lineWidth=width;c.stroke()}}
 path(geo.lake,'#287e88',0,true)
 for(let r of geo.paths)path(r,'#517064',.74);for(let r of geo.roads)path(r,'#899b87',1.55);path(geo.west,'#8da08a',2)
 path([...geo.ring,geo.ring[0]],'#ffda87',4);path(geo.upper,'#f4eed7',1.25)
 function dot(v,r,col){c.fillStyle=col;c.beginPath();c.arc(mapX(v.x),mapY(v.z),r,0,TAU);c.fill()}
 if(big)route.forEach(s=>dot(at(s),4,'#ffbd55'))
 for(let t of targets)if(t.down<=0)dot(t.p,big?2.7:3.7,'#f86f56')
 dot(at(route[stage]),7,'#f5ab38')
 c.save();c.translate(mapX(avatar.x),mapY(avatar.z));c.rotate(avatar.a);c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,6);c.lineTo(-8,9);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#12343c';c.lineWidth=2;c.stroke();c.restore()
 if(big){
 c.font='bold 15px sans-serif';c.fillStyle='#fff'
 if(overview){for(let [s,x,y] of [['Snow View',182,144],['Mallital',78,157],['Tallital',185,276],['Naini Peak',22,68],['Zoo Road',228,225]])c.fillText(s,x,y)}else for(let [s,x,y] of [['Mallital',74,37],['Mall Road',222,168],['Tallital',217,389],['Thandi Sadak',28,286],['Naina Devi',15,99],['Naini Lake',142,231]])c.fillText(s,x,y)
 }
 c.restore()
}
function timefmt(sec){return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')}
function update(dt){
 clock+=dt;notice-=dt;if(notice<=0)$('toast').style.opacity=0
 aiming-=dt;fireWait-=dt;flash-=dt;alert=max(0,alert-dt)
 if(reload>0){reload-=dt;if(reload<=0){ammo=12;tone(410,.16,220)}}
 if(fire!==null||keys[' '])shoot()
 let old={...avatar};let x=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=joy.y+(keys.w||keys.arrowup||gas?1:0)-(keys.s||keys.arrowdown||brake?1:0)
 if(abs(x)<.12)x=0;if(abs(y)<.12)y=0
 let q=near(avatar)
 if(mode){
 let rev=cos(avatar.a-q.a)<0,dir=rev?-1:1
 let goal=at(q.s+dir*(6+abs(speed)*.51),clamp(q.d,-1.15,1.15)),heading=atan2(goal.x-avatar.x,avatar.z-goal.z)
 if(y<0&&speed>0)speed=max(0,speed-dt*19)
 else if(y)speed=clamp(speed+dt*y*(mode===2?12:9.7),-6,mode===2?34:29)
 else speed*=Math.exp(-dt*.98)
 if(abs(speed)<.075)speed=0
 if(!finger)look*=Math.exp(-dt*2.5)
 if(speed>0&&!free)avatar.a+=delta(avatar.a,heading)*dt*(x?1.34:5.65)
 avatar.a+=x*dt*(mode===2?2.42:1.73)*(speed<0?-1:1)
 avatar.x+=sin(avatar.a)*speed*dt;avatar.z-=cos(avatar.a)*speed*dt
 }else{
 avatar.a+=x*dt*2.46;speed=y*5.3
 avatar.x+=sin(avatar.a)*speed*dt;avatar.z-=cos(avatar.a)*speed*dt
 }
 q=near(avatar)
 let limit=wide(q.s)+(mode?-.99:.71)
 if(!free&&abs(q.d)>limit){
 let t=at(q.s,Math.sign(q.d)*limit);avatar.x=t.x;avatar.z=t.z
 if(mode){speed*=.927;avatar.a+=delta(avatar.a,q.a+(cos(q.a-avatar.a)<0?PI:0))*.19}
 }
 if(free){
 let blocked=inside(avatar.x,avatar.z)&&abs(q.d)>wide(q.s)||avatar.x>1650||avatar.x< -2490||avatar.z>1200||avatar.z< -2780
 for(let o of obstacles){
 let x=avatar.x-o.x,z=avatar.z-o.z,b=mode?.94:.29
 if(abs(x)+abs(z)<23&&abs(x*cos(o.a)-z*sin(o.a))<o.w+b&&abs(x*sin(o.a)+z*cos(o.a))<o.d+b){blocked=true;break}
 }
 let sx=avatar.x+20,sz=avatar.z+48,xx=sx*cos(.54)+sz*sin(.54),zz=-sx*sin(.54)+sz*cos(.54)
 if(xx>-27&&xx<29&&zz<((xx>-12&&xx<0)?5:1.8)&&zz>-14)blocked=true
 if(blocked){avatar.x=old.x;avatar.z=old.z;speed*=.15}
 }
 let alt=free?max(0,ground(avatar.x,avatar.z)+.304):0
 if(mode){setPose(vehicles[mode-1],avatar);vehicles[mode-1].position.y=alt}
 phase+=dt*abs(speed)*2.23
 setPose(player,avatar);player.position.y=alt;player.visible=mode!==1&&!view;gun.visible=aiming>0&&!mode
 player.pose(phase,mode?0:min(1,abs(speed)/5),mode===2,aiming>0)
 trace.visible=flash>0;$('reticle').style.color=flash>0?'#ffd377':'#fff'
 if(vol){vol.gain.value=mode?.064:0;engine.frequency.value=53+abs(speed)*4.49}
 for(let n of crowd){
 let sep=deltaDistance(q.s,n.s)
 if(abs(sep)>112){n.s=wrap(q.s+(sep<0?1:-1)*(48+rnd()*54));n.panic=0}
 let danger=mode&&abs(speed)>2&&abs(sep)<16&&abs(n.d-q.d)<3.8
 if(danger){n.panic=max(n.panic,1.7);n.dir=sep>=0?1:-1}
 n.panic-=dt;let fast=n.panic>0,w=wide(n.s)
 let side=Math.sign(n.d)||1
 n.d=mix(n.d,side*(w+(fast?.83:-.57)),min(1,dt*(fast?5.6:1.8)))
 n.s=wrap(n.s+n.dir*dt*(fast?5.42:1.17))
 n.phase+=dt*(fast?13:5.9)
 let p=at(n.s,n.d);p.a+=n.dir<0?PI:0
 setPose(n.g,p);n.g.visible=dist(n.g.position,avatar)<65
 n.g.pose(n.phase,fast?1:.46,false,false)
 }
 for(let g of traffic){
 if(abs(deltaDistance(q.s,g.s))>181)g.s=wrap(q.s+125+rnd()*49)
 let ahead=abs(deltaDistance(q.s,g.s)),lane=g.dir*(forest(g.s)?2.57:3.46)
 let v=at(g.s,lane),d=dist(v,avatar)
 if(alert<=0||d>35)g.s=wrap(g.s+g.dir*dt*(forest(g.s)?5.6:9.5))
 if(g.dir<0)v.a+=PI
 if(d<2.08&&mode&&abs(speed)>4&&!(g.cool>clock)){g.cool=clock+1.2;speed*=.36;tone(98,.21,37);toast('Collision • steer clear',1.1)}
 setPose(g,v);g.visible=d<95
 }
 for(let t of targets){t.down-=dt;t.g.visible=t.down<=0&&dist(t.p,avatar)<105}
 if(race===1){
 timer+=dt
 if(timer>270){race=2;toast('Out of time • retry from the map',4);tone(340,.68,77)}
 }
 let aim=at(route[stage]),gap=dist(aim,avatar)
 if(!free&&gap<6&&race!==2){
 if(!race){race=1;timer=0}
 score+=150;stage++;tone(571,.24,1020)
 if(stage===route.length){
 race=2;stage=0;score+=1000;best=best?min(best,timer):timer;localStorage.record=best;rounds++
 toast('Circuit complete • '+timefmt(timer)+'   +1000',6)
 }else toast('Gate '+stage+' / 12    +150',1.13)
 }
 beacon.position.set(aim.x,1.884,aim.z);beacon.rotation.y=-aim.a;beacon.visible=!free&&race!==2&&gap<260
 let ang=avatar.a+look,z=mode?7.25:4.19,head=(mode?1.43:1.456)+alt
 if(view)z=mode===1?-2.35:-.46
 let d=sin(ang),b=-cos(ang),side=mode||view?0:.49
 if(!view){
 for(let t=.8;t<z+.46;t+=.46){
 if(obstructed(avatar.x-d*t+cos(ang)*side,avatar.z-b*t+sin(ang)*side,.66)){z=max(.37,t-.68);break}
 }
 if(mode&&z<2.95)player.visible=false
 }
 cam.position.set(avatar.x-d*z+cos(ang)*side,head+(view?.2:mode?2.42:1.05)+pitch*max(0,z),avatar.z-b*z+sin(ang)*side)
 cam.lookAt(avatar.x+d*(view?6:8)+cos(ang)*side,head-(view?6:8)*pitch+.34,avatar.z+b*(view?6:8)+sin(ang)*side)
 if(free){
 cam.position.y=max(cam.position.y,ground(cam.position.x,cam.position.z)+1.1)
}
skyDome.position.copy(cam.position)
 sun.target.position.set(avatar.x,alt,avatar.z);sun.position.copy(sun.target.position).add(vec(-32,48,35))
 water.material.uniforms.tm.value=clock
 stand.visible=dist(avatar,hub)<205
 for(let o of batches){let c=o.boundingSphere.center;o.visible=hypot(c.x-avatar.x,c.z-avatar.z)<(o.geometry===grove?490:378)+o.boundingSphere.radius}
 if(clock>prev){
 prev=clock+.14;drawMap()
 $('place').textContent=free&&dist(avatar,q)>50?'Nainital Hills':zone(q.s)
 $('next').textContent=free?'Free roam  ·  manual':race===2?(timer>270?'TIME UP':'FINISHED')+'  ·  TAP MAP':stops[stage]+'   '+Math.round(gap)+' m'
 $('points').textContent=(race===1?timefmt(270-timer)+'   •   '+stage+'/12   ·   ':'')+score+' pts'
 $('status').textContent=mode?Math.round(abs(speed)*3.6)+' km/h':reload>0?'Reloading':ammo+' / 12   ·   '+hits+'/5'
 $('car').textContent=mode?'Exit':'Car'
 for(let k of ['bike','shoot','reload','reticle'])$(k).hidden=!!mode
 for(let k of ['brake','gas','turn'])$(k).hidden=!mode
 $('heat').textContent=alert>0?'ALERT  '+Math.ceil(alert)+'s':''
 $('best').textContent=best?'Best lap   '+timefmt(best):'12 gates   /   4 min 30 sec'
 $('arrow').style.transform='rotate('+delta(ang,atan2(aim.x-avatar.x,avatar.z-aim.z))+'rad)'
 }
}
let last=0,secs=0,frames=0
function frame(t){
 requestAnimationFrame(frame)
 let dt=min(.09,(t-last)/1000);last=t
 if(pause)return
 for(let rem=dt;rem>0;rem-=.022)update(min(.022,rem))
 renderer.render(scene,cam)
 frames++;if(t-secs>5000){console.log('fps '+(frames*1000/(t-secs)).toFixed(1)+' calls '+renderer.info.render.calls+' tris '+renderer.info.render.triangles+' mode '+mode+' s '+near(avatar).s.toFixed(0)+' stage '+stage+' hits '+hits+' alert '+alert.toFixed(1));secs=t;frames=0}
}
$('loading').hidden=true;toast('Drag to look  •  tap CAR to drive  •  map for missions',5)
requestAnimationFrame(frame)








