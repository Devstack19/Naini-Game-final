import {createPortrait} from './gfx/portrait.js'
import {createMeals} from './gfx/meal.js'
import {createGear} from './gfx/gear.js'
import {createHabits} from './gfx/habits.js'
import {createHud} from './hud.js'
import {cockpit,mind,signal,leave as unbelt,spare,harm,beams,nextLamps} from './cockpit.js'
import {mostLoad} from './body.js'
import {createHands} from './hands.js'
import {ICON} from './kitbag.js'
import {TWO,HALF,specOf} from './models.js'
import {createSalon} from './gfx/salon.js'
import {ARMS,condition as soundness,wearOut,has} from './bag.js'
import {thing,load as burden} from './bag.js'
import {PICS,COLS as COLS_} from './gram.js'
import SHEET_ from './faces.json'
import {lake} from './lake.js'
import {heightField,elevationAt,inside,ground,valid,tarns,graded,away,X0,Z0,WIDTH,DEPTH} from './terrain.js'
import {landmarks,SITES,DISTRICTS} from './landmarks.js'
import {OPENING,along,lens as lensOf,lengthOf} from './film.js'
import {createSessions,MODES} from './sessions.js'
import {createSettings,CAPTION,keyName} from './settings.js'
import {hint} from './hints.js'
import {createAtlas} from './atlas.js'
import {createRadio} from './radio.js'
import {createCoop} from './coop.js'
import {createVR} from './vr.js'
import GUIDE from './guide.json'
import {lakefront} from './lakefront.js'
import {hill,ropeline,profile,running,ROPE} from './hill.js'
import {estate,SCHOOLS} from './estate.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import geo from './geo.json'
import {createGame,data} from './game.js'
import {fit,frame as frontage,solids,furnish,HEIGHT,heightOf,openAt} from './shops.js'
import {forecourt,PUMP} from './forecourt.js'
import {condition,burn,effect,service,tank} from './motoring.js'
import {welder} from './weld.js'
import {WEATHER} from './sky.js'
import {createStage} from './gfx/stage.js'
import {surface,finish} from './gfx/library.js'
import {createWheel} from './wheel.js'
import {face,faceStyle,figureOf} from './faces.js'
import {createWear,KINDS} from './wear.js'
import {terrainSkin,roadSkin,wornSkin,masonrySkin,houseSkin,relieved,upgrade} from './gfx/skins.js'
import {createWater} from './gfx/water.js'
import {createForest,planted} from './gfx/forest.js'
import {loadCast} from './gfx/people.js'
import {loadRides} from './gfx/rides.js'
import {createParticles} from './gfx/particles.js'
import {createSound} from './gfx/sound.js'
import {createControls} from './controls.js'
import {pistol,lathi,SEAT} from './gfx/pistol.js'
import {createVoices} from './gfx/voices.js'
import {createLife,LINES} from './life.js'
import {createTraffic} from './traffic.js'
import {createPolice,FINES} from './police.js'
import {createOutings} from './outings.js'
import {createGround} from './ground.js'
import {nearest as nearestRoad} from './journeys.js'
import {createHomes,WARDROBE} from './homes.js'
import {wearOf,sameWear} from './looks.js'
import {createFront} from './front.js'
import {createProps,hasProp} from './gfx/props.js'
import {createFacades} from './gfx/facades.js'
import {createSwing} from './residence.js'
import {createTelly} from './gfx/telly.js'
import {createDeskview,typing} from './gfx/deskview.js'
import {createRoomLight} from './gfx/roomlight.js'
import {createCivic,BEDS} from './civic.js'
import {createCinema} from './cinema.js'
import {createEvents} from './events.js'
import {createRescue} from './rescue.js'
import {bustle} from './calendar.js'
import {boarding as climbing,doors as swingers} from './boarding.js'
import {drive,place,newState,stance,slide,SPECS} from './drive.js'
const $=id=>document.getElementById(id),{sin,cos,hypot,PI,abs,min,max,sqrt,atan2}=Math,TAU=PI*2,clamp=(x,a=0,b=1)=>max(a,min(b,x))
import city from './city.json'
import footprints from './buildings.json'
import {createSites,frame as frameAt} from './site.js'
import {createPlanner} from './planner.js'
import {createMachines} from './machines.js'
import {MACHINES} from './plots.js'
import {inr} from './wallet.js'
import {digital,CASES} from './cell.js'
import {MOVES,session,work} from './gym.js'
city.cable=ropeline(city.cable)
// The page starts over without the film that plays when the game is opened.
// Going straight back into a game: the mark is read here, before the game takes it away.
const coming=!!localStorage['naini.resume']
const reload_=()=>{if(globalThis.sessionStorage)sessionStorage['naini.again']='1';location.reload()}
let hd=localStorage.hd!=='0'
let seed=2771
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=arr=>arr[Math.floor(rnd()*arr.length)],mix=(a,b,s)=>a+(b-a)*s,delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,2,.14,3200),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false})
document.body.prepend(renderer.domElement)
const live=!!renderer.capabilities // false in the headless checks, which run the same world without a graphics card
const vec=(...v)=>new T.Vector3(...v),point=(x,z)=>({x,z}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const resize=()=>{if(stage)return stage.resize();let k=min(devicePixelRatio,(hd?2048:1280)/innerWidth,(hd?1080:720)/innerHeight);renderer.setSize(innerWidth*k|0,innerHeight*k|0,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
let stage=null;window.onresize=resize;resize()
scene.background=new T.Color(0xb8d5df);scene.fog=new T.FogExp2(0xb8cbd3,.00094)
const sun=new T.DirectionalLight(0xffe6c7,3.12),hemi=new T.HemisphereLight(0xe0edff,0xb4aca6,1.62),night={value:0},lamps=[];scene.add(hemi,sun,sun.target)
if(live){stage=createStage(renderer,scene,cam,sun,hemi,WEATHER);hd=stage.q.name!=='low'}else{
renderer.shadowMap.enabled=hd;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{near:2,far:149,left:-33,right:33,top:33,bottom:-33});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00035;sun.shadow.normalBias=.035}
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.95,1,1,10),sphere=new T.SphereGeometry(1,12,9),cap=new T.CapsuleGeometry(.5,1,4,10),rounded=new RoundedBoxGeometry(1,1,1,2,.12)
const grove=new T.PlaneGeometry(),oakTexture=live?new T.Texture():new T.TextureLoader().load('oak.png')
oakTexture.colorSpace=T.SRGBColorSpace
const canopy=new T.MeshLambertMaterial({map:oakTexture,alphaTest:.39,side:T.DoubleSide,emissive:0x192314})
let mats=new Map(),batch=new Map(),batches=[]
const fine=[] // the contents of each shop, drawn only from nearby
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,live?surface(new T.MeshStandardMaterial({color:c})):new T.MeshLambertMaterial({color:c}));return mats.get(c)}
const grp=(p=scene)=>{let g=new T.Group();p.add(g);return g}
function part(p,g,c,x,y,z,w,h,d,r=0){
 let a=new T.Mesh(g,mat(c));a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.y=r;a.castShadow=a.receiveShadow=true;p.add(a);return a
}
const box=(p,c,...a)=>part(p,cube,c,...a),ball=(p,c,...a)=>part(p,sphere,c,...a),round=(p,c,...a)=>part(p,rounded,c,...a)
function photo(n,rep){if(live)return new T.Texture();let t=new T.TextureLoader().load(n+'-Diffuse.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.repeat.set(rep,rep);t.anisotropy=4;return t}
function detail(s){if(live)return null;let t=new T.TextureLoader().load('asphalt-'+s+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;return t}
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
const stuff=live?surface(new T.MeshStandardMaterial(),{instanced:true}):null
const leafy=[],stones=[] // hedges and boulders that a scanned plant or rock stands in for
function wild([m,c]){
 let s=vec().setFromMatrixScale(m);if(min(s.x,s.z)<.17)return true
 if(c.g>c.r*1.05&&c.g>c.b*1.08){leafy.push(m);return false}
 if(c.r<.5&&abs(c.r-c.b)<.12&&c.r>c.b*.95&&s.x>.24){stones.push(m);return false}return true
}
function commit(into){
 for(let {g,items} of batch.values()){
 if(live){
  if(g===oak){items=items.filter(wild);if(!items.length)continue}
  let own=new T.BufferGeometry();for(let k of ['position','normal','uv'])own.setAttribute(k,g.attributes[k]);own.setIndex(g.index);let skin=new Float32Array(items.length*3),im=new T.InstancedMesh(own,stuff,items.length)
  items.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c);let f=finish(c);skin.set([f.layer,f.rough,f.amount],i*3)})
  own.setAttribute('skin',new T.InstancedBufferAttribute(skin,3));im.castShadow=!into;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);(into||batches).push(im);continue
 }
 let im=new T.InstancedMesh(g,g===grove?canopy:g===cube?texturedWall:mat(0xffffff),items.length)
 items.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c)})
 im.castShadow=im.receiveShadow=true;if(g===grove)im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:oakTexture,alphaTest:.48});im.computeBoundingSphere();scene.add(im);(into||batches).push(im)
 }batch.clear()
}
// Everything stamped while `run` works goes into meshes of its own, hidden beyond `reach`.
function aside_(x,z,reach,run){const held=batch,list=[];batch=new Map();run();commit(list);batch=held;fine.push({x,z,reach,list})}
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
const pine=new T.ConeGeometry(1,1,8),oak=new T.IcosahedronGeometry(1,0),bead=new T.SphereGeometry(1,7,5),greens=[0x264735,0x466338,0x345035,0x617143,0x254c41]
// Species follow the hill: oak and rhododendron low down, deodar and fir higher and on the shaded side.
const grownTrees=[]
function plantTree(x,y,z,k,a){
 let c=t=>{let v=sin(x*12.9898+z*78.233+t*37.719)*43758.5453;return v-Math.floor(v)},conifer=.22+clamp((y-60)/420,0,.5)+(sin(x*.006+z*.004)*.22),s=c(1)<conifer?(c(2)<.42?0:c(2)<.72?1:c(2)<.82?2:3):c(3)<.72?4:5
 grownTrees.push({x,y:y-.1,z,k:[.95,1.05,1,1,.92,.95][s]*(.72+.42*(k-.9))*(.85+.3*c(4)),a:a*2,s,tone:.62+.38*c(5),dry:s>3?c(6)*c(7):c(6)*.35})
}
function tree(x,y,z,k,far=false){
 let a=rnd()*PI,sz=k*(far?12:13)
 if(live){for(let j=0;j<(far?1:2);j++)rnd();return plantTree(x,y,z,k,a)}
 for(let j=0;j<(far?1:2);j++)stamp(x,y+sz*.428,z,sz,sz,1,pick([0xe7f4cc,0xc6e2ab,0xd5ddc1,0xffffff]),a+j*PI*.5,grove)
}
let skyMap=live?new T.Texture():new T.TextureLoader().load('clouds.jpg')
skyMap.colorSpace=T.SRGBColorSpace
let skyDome=new T.Mesh(new T.SphereGeometry(2340,44,26),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));if(!live)scene.add(skyDome)
const lakeWater=live?createWater(renderer,scene,geo.lake,stage.q):null,water=live?lakeWater.mesh:lake(renderer,geo.lake);if(!live)scene.add(water)

const landTiles=heightField(T,scene,rock.map)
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
let lastEntry=null,earth_=null,wear_=null
const unsolid=o=>{o.h=-1;for(const l of [...tiles.values()].filter(l=>l.includes(o)))l.splice(l.indexOf(o),1)},gone_=g=>{const i=crew.indexOf(g);if(i>=0)crew.splice(i,1);scene.remove(g);g.traverse(o=>{if(o.userData.private)o.geometry.dispose()})}
// The low wall along the road in front of a building plot is drawn by src/site.js, which leaves a gap at the gate.
const kerbs=[],plotFront=(x,z)=>data.plots.find(P=>{const dx=x-P.at[0],dz=z-P.at[1];if(dx*dx+dz*dz>400)return false;const [u,v]=frameAt(P.at,P.a).in(x,z);return u>P.u0&&u<P.u1&&v>-4&&v<1.6})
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
// Trunks of the dense woodland, kept as bare numbers: there are hundreds of thousands.
const trunks=new Map(),TRUNK={type:'tree',h:9,p:[]}
function plantTrunk(x,z){for(let i=Math.floor((x-.8)/32);i<=Math.floor((x+.8)/32);i++)for(let j=Math.floor((z-.8)/32);j<=Math.floor((z+.8)/32);j++){let k=i*1000+j;if(!trunks.has(k))trunks.set(k,[]);trunks.get(k).push(x,z)}}
function obstacle(x,z,r,vehicle=false,y=0){
 let wood=trunks.get(cell(x,z))
 if(wood&&y<9)for(let i=0;i<wood.length;i+=2)if((wood[i]-x)**2+(wood[i+1]-z)**2<(r+.24)**2)return TRUNK
 let group=tiles.get(cell(x,z))
 if(!group)return false
 for(let o of group){
 if(o.h<y||!vehicle&&o.type==='curb')continue
 let p=o.p
 for(let i=0,j=p.length-1;i<p.length;j=i++)if(edgeDist(x,z,p[i],p[j])<r*r)return o
 if(p.length>2&&within(x,z,p))return o
 }return false
}
// Deepest overlap of a circle with anything solid, with the direction that leads out of it.
function touching(x,z,r,skip){
 let best=null,depth=0
 const wood=trunks.get(cell(x,z));if(wood)for(let i=0;i<wood.length;i+=2){let dx=x-wood[i],dz=z-wood[i+1],d=hypot(dx,dz)||1e-3;if(r+.24-d>depth){depth=r+.24-d;best={nx:dx/d,nz:dz/d,type:'tree'}}}
 for(let o of tiles.get(cell(x,z))||[]){
 if(o.h<0||skip?.(o))continue
 let p=o.p,d=1e9,px=0,pz=0
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let a=p[i],b=p[j],u=b[0]-a[0],v=b[1]-a[1],t=clamp((u*(x-a[0])+v*(z-a[1]))/(u*u+v*v||1),0,1),ex=a[0]+u*t,ez=a[1]+v*t,e=hypot(x-ex,z-ez);if(e<d){d=e;px=ex;pz=ez}
 }
 let into=p.length>2&&within(x,z,p);if(!into&&d>=r)continue
 let deep=into?r+d:r-d,s_=(into?-1:1)/(d||1e-3);if(deep>depth){depth=deep;best={nx:(x-px)*s_,nz:(z-pz)*s_,type:o.type,o}}
 }
 if(best)best.depth=min(depth,.6);return best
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
 let y=mix(e.ya,e.yb,t),k=clamp((abs(y)-2.5)/4,0,1);return [k<1?max(k,mix(e.oa,e.ob,t)):1,y]
}
// Walking height over the ground, without a step where the shore band meets the slope.
const settle=h=>h>-.25?max(0,h+.16):h>-1?mix(0,-.84,(-.25-h)/.75):h+.16
// The shore band sits level with the lake. Ground beyond it may fall away below lake level.
// Everything with a room of its own: the shops, and the homes of the three people one can play.
const shown_=[] // vehicles that stand in a showroom, made once the vehicle builder is ready
const houses_=[],PREMISES=[...data.stores,...data.homes]
const rooms=[],roomCells=new Set(),markRoom=(x,z)=>roomCells.add(cell(x,z))
function roomAt(x,z,step=0){ // the shop room at a point, optionally with its doorstep
 if(!roomCells.has(cell(x,z)))return null
 for(let r of rooms){let [u,v]=r.f.in(x,z);if(r.holds){if(r.holds(u,v))return r;continue}if(abs(u-r.u)<=r.W/2&&v>=-step*r.stoop&&v<=r.D)return r}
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
 let [u,v]=r.f.in(x,z);if(r.holds)return r.y+r.level(u,v);return v>=0?r.y+(r.level?r.level(u,v):0):mix(r.y,streetY(x,z),-v/r.stoop)
}
function streetY(x,z){const d=(earth_?earth_.delta(x,z):0)+(wear_?wear_.delta(x,z):0);return d?bareY(x,z)+d:bareY(x,z)}
// What a tyre stands on: a patch as long as a hand, on a surface that is never quite even.
function treadY(x,z){const y=floorY(x,z);if(!wear_)return y;const r=roadAt(x,z);if(r.gap>0||!r.segment)return y;return y+wear_.ripple(x,z,r.segment.w)}
function bareY(x,z){
 let h=settle(ground(x,z)),r=roadAt(x,z)
 if(r.gap>=1)return h
 let {a,b,w}=r.segment,u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1),[k,deck]=shelf(r.segment,t)
 return k?mix(h,settle(deck),k*(1-max(0,r.gap))):h
}
const far=[] // merged scenery with its own viewing distance
function chunks(m,reach){
 let all=new Map()
 return {
 at(x,z,size=384){let key=Math.floor(x/size)+':'+Math.floor(z/size);if(!all.has(key))all.set(key,{pos:[],uv:[],cols:[],faces:[],lane:[],wear:[]});return all.get(key)},
 done(shadow){for(let {pos,uv,cols,faces,lane,wear} of all.values()){let o=mesh(pos,uv,faces,m);if(lane.length)o.geometry.setAttribute('lane',new T.Float32BufferAttribute(lane,3));if(wear.length)o.geometry.setAttribute('wear',new T.Float32BufferAttribute(wear,4));if(cols.length)o.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));o.castShadow=!!shadow;o.geometry.computeBoundingSphere();far.push([o,reach])}}
 }
}
const skins=[],lanes=[],treads=new Map() // treads: the flat top of every stair, for feet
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
 let a=line[j-1],b=line[j],e={a,b,w,name,ya:graded.deck(a),yb:graded.deck(b),oa:away(...a),ob:away(...b)}
 for(let i=Math.floor((min(a[0],b[0])-13)/32);i<=Math.floor((max(a[0],b[0])+13)/32);i++)
 for(let k=Math.floor((min(a[1],b[1])-13)/32);k<=Math.floor((max(a[1],b[1])+13)/32);k++){
 let key=i*1000+k;if(!streets.has(key))streets.set(key,[]);streets.get(key).push(e)
 }
 }
 const masonry=chunks(live?relieved(masonrySkin(),stage.q):new T.MeshLambertMaterial({map:plaster,vertexColors:true,side:T.DoubleSide,emissive:0x15130f}),900)
 for(let foot of [false,true]){
 const deckMesh=chunks(live?relieved(roadSkin(foot),stage.q):foot?new T.MeshLambertMaterial({map:asphalt.map,side:T.DoubleSide,color:0xe0d4be}):asphalt,foot?800:2600)
 for(let [w,name,line] of city.roads){
 if((w<2)!==foot)continue
 let run=0
 for(let j=1;j<line.length;j++){
 let a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),n=Math.ceil(len/3),{pos,uv,faces,lane}=deckMesh.at((a[0]+b[0])/2,(a[1]+b[1])/2),first=pos.length/3
 let edges=[],deckLine={ya:graded.deck(a),yb:graded.deck(b),oa:away(...a),ob:away(...b)},stepped=foot&&!!district((a[0]+b[0])/2,(a[1]+b[1])/2)
 if(stepped)lanes.push([a,b,w,len])
 for(let k=0;k<=n;k++){
 let t=k/n,cx=a[0]+dx*t,cz=a[1]+dz*t,[hill,deck]=shelf(deckLine,t)
 for(let side of [-1,0,1]){
 let x=cx+side*w*dz/len,z=cz-side*w*dx/len
 let prev=k===0?line[j-2]:k===n?line[j+1]:null
 if(prev){
 let u=k===0?a[0]-prev[0]:prev[0]-b[0],v=k===0?a[1]-prev[1]:prev[1]-b[1]
 // The two strips share the line that halves the bend, so their edges meet.
 let m=clamp((v*dx-u*dz)/max(.01,hypot(u,v)*len+u*dx+v*dz),-1.45,1.45)
 x+=side*w*m*dx/len;z+=side*w*m*dz/len
 }
 let h=ground(x,z),y=h>-.25?max(foot?-.048:-.013,h+.18):settle(h)+.02
 y=mix(y,settle(deck)+.02,hill)
 pos.push(x,y,z);uv.push(x/6,z/6);lane.push(side*w,run+len*t,w);if(side)edges.push([x,y,z,hill])
 if(k&&side>-1&&!stepped){let i=pos.length/3-1;faces.push(i-4,i-1,i,i-4,i,i-3)}
 }
 }
 // Round off both ends, a little lower, so strips that meet at an angle leave no wedge of bare ground.
 for(const [p,q,end] of [[a,b,j===1],[b,a,j===line.length-1]]){
 if(!end||stepped)continue
 const [hill,deck]=shelf(p===a?deckLine:{ya:deckLine.yb,yb:deckLine.ya,oa:deckLine.ob,ob:deckLine.oa},0),turn=atan2(p[1]-q[1],p[0]-q[0]),o=pos.length/3
 for(let i=-1;i<=8;i++){const c=turn+PI*(i/8-.5),r=i<0?0:w*.985,x=p[0]+cos(c)*r,z=p[1]+sin(c)*r,h=ground(x,z),y=mix(h>-.25?max(foot?-.048:-.013,h+.18):settle(h)+.02,settle(deck)+.02,hill)-.014
 pos.push(x,y,z);uv.push(x/6,z/6);lane.push(w*.5,0,w);if(i>0)faces.push(o,o+i+1,o+i)}
 }
 run+=len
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
 let P=[p[0]+ox*.62,p[2]+oz*.62],Q=[q[0]+ox*.62,q[2]+oz*.62],I=[p[0]+ox*.34,p[2]+oz*.34],J=[q[0]+ox*.34,q[2]+oz*.34],own=open&&plotFront(mx-ox*.5,mz-oz*.5),rise=open&&!own?.72:0,stone=[1.25,1.17,1.03]
 quad(P,Q,gp-1.2,gq-1.2,p[1]+rise,q[1]+rise,stone)
 if(own)kerbs.push({id:own.id,a:[(I[0]+P[0])/2,(I[1]+P[1])/2,p[1]],b:[(J[0]+Q[0])/2,(J[1]+Q[1])/2,q[1]],dark:!((j*7+k)%2)})
 if(open){
 let paint=(j*7+k)%2?[1.7,1.64,1.45]:[.42,.42,.42]
 if(!own)quad(I,J,p[1]-.1,q[1]-.1,p[1]+rise,q[1]+rise,paint)
 let i=c.pos.length/3;c.pos.push(I[0],p[1]+rise,I[1],J[0],q[1]+rise,J[1],Q[0],q[1]+rise,Q[1],P[0],p[1]+rise,P[1]);c.uv.push(0,0,1,0,1,.1,0,.1);for(let j=0;j<4;j++)c.cols.push(...paint);c.faces.push(i,i+1,i+2,i,i+2,i+3)
 indexPoly([[(I[0]+P[0])/2,(I[1]+P[1])/2],[(J[0]+Q[0])/2,(J[1]+Q[1])/2]],'curb',.72);lastEntry.parapet=true
 }else{let i=c.pos.length/3;c.pos.push(I[0],p[1],I[1],J[0],q[1],J[1],Q[0],q[1],Q[1],P[0],p[1],P[1]);c.uv.push(0,0,1,0,1,.1,0,.1);for(let j=0;j<4;j++)c.cols.push(...stone);c.faces.push(i,i+1,i+2,i,i+2,i+3)}
 }
 }
 }
 {const k=far.length;deckMesh.done();skins.push(...far.slice(k).map(q=>q[0]))}
 }
 masonry.done()
}
roads()
function weather_roads(sites,clear){
 const W=createWear({roads:city.roads,sites,clear,inLake:inside});if(live){
 const m=chunks(relieved(wornSkin(),stage.q),330)
 for(const o of W.list){const c=m.at(o.x,o.z,192),k=c.pos.length/3,[nu,nv]=o.h?[o.kind==='hump'?6:4,o.kind==='hump'?10:3]:o.kind==='pit'||o.kind==='cover'?[2,2]:[max(1,Math.round(o.rx)),max(1,Math.round(o.rz))],R=o.kind==='pit'?1.45:o.kind==='cover'?1.15:1
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=(i/nu*2-1)*o.rx*R,v=(j/nv*2-1)*o.rz*R,x=o.x+u*o.c+v*o.s,z=o.z+u*o.s-v*o.c;c.pos.push(x,bareY(x,z)+.026+(o.h?W.delta(x,z):0),z);c.uv.push(u,v);c.lane.push(u,v,o.a);c.wear.push(o.rx,o.rz,o.h||o.depth,KINDS[o.kind]*8+o.seed)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=k+j*(nu+1)+i;c.faces.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}}
 m.done()}
 wear_=W
}
const yard=live?relieved(roadSkin(),stage.q):null
function paving(x,z,w,d,a=0,h=.003,m=live?yard:asphalt){
 let g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);g.rotateY(a);g.translate(x,h,z)
 let p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)/6,p.getZ(i)/6)
 if(live)g.setAttribute('lane',new T.Float32BufferAttribute([0,1,2,3].flatMap(i=>[0,p.getX(i),2.7]),3))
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
 if(live)dress(stand)
 console.log('Station ready',stand.children.length)
 },undefined,e=>console.error('Station '+e))
}
station()
// Lamps over the shopfronts and bus bays of the stand.
if(live){stand.updateMatrixWorld(true);for(const [x,y,z,k] of [[-24,3.9,2.6,.5],[-19.3,3.9,1.2,.4],[-14.6,3.9,.3,.4],[25,3.9,1.4,.5],[20.8,3.9,0,.4],[4,4.7,-4.8,.7],[10,4.7,-4.8,.7],[-9.4,6.9,1,1.2],[-2.6,5.4,1.2,1.2]]){const p=stand.localToWorld(vec(x,y,z));lamps.push([p.x,p.y,p.z,k])}}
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
// A house mapped across a footway stands beside it instead: it moves square to the path, the shorter way, by as little as clears it.
// One too large to move is cut back to the bigger side of the path.
// DRAWS lists the random draws each of them, and the house with Arjun's flat, took before it was changed, so every other house stays as it was.
// The rest stand by hill roads that were levelled later, where a shop front came or went with the height of the road.
const DRAWS={172:18,201:14,226:21,293:38,316:31,460:18,558:24,564:10,606:12,651:9,688:18,720:16,792:20,1109:13,1353:12,1462:13,1464:29,1601:9,1920:10,2066:16,2210:11,2425:12,3338:9,5617:7,5620:9,5801:7,5984:11}
let owed=null
function beside(p){
 const shut=q=>{for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.7);for(let k=0;k<n;k++){const r=roadAt(mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)),e=r.segment;if(r.gap<-.6&&e.w<2&&hypot(e.a[0]-e.b[0],e.a[1]-e.b[1])>.5)return e}}return null}
 const first=shut(p);if(!first)return false
 const square=e=>{const L=hypot(e.b[0]-e.a[0],e.b[1]-e.a[1]);return [(e.b[1]-e.a[1])/L,-(e.b[0]-e.a[0])/L]},[nx,nz]=square(first)
 for(let d=.4;d<7;d+=.4)for(const s of [1,-1]){const q=p.map(v=>[v[0]+nx*d*s,v[1]+nz*d*s]);if(!shut(q)&&!overhang(q)){p.splice(0,p.length,...q);return true}}
 for(let e=first,k=0;e&&k<6;k++,e=shut(p)){
  const n=square(e),side=v=>(v[0]-e.a[0])*n[0]+(v[1]-e.a[1])*n[1],part=s=>{const out=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],u=side(a)*s-1.7,w=side(b)*s-1.7;if(u>=0)out.push(a);if(u*w<0){const t=u/(u-w);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});return out}
  const size=q=>abs(q.reduce((t,a,i)=>{const b=q[(i+1)%q.length];return t+a[0]*b[1]-b[0]*a[1]},0)/2),A=part(1),B=part(-1),keep=size(A)>size(B)?A:B
  if(keep.length<3||size(keep)<12)break;p.splice(0,p.length,...keep)
 }
 return true
}
// Stable per-place variation that does not disturb the seeded sequence.
const chance=(x,z,k=0)=>{let v=sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)}
const BAZAARS=[[-1047,-1386,170],[-60,60,150],[-960,-1090,60],[-930,-1330,120]]
const fronts=[]
// A house on a slope is built as a flight of terraces. Cuts the outline into strips across the fall line,
// each with its own ground, so floors and roofs step down the hill. `cut` marks edges shared with a neighbour.
function terraces(p,x,z){
 let gx=(ground(x+7,z)-ground(x-7,z))/14,gz=(ground(x,z+7)-ground(x,z-7))/14,l=hypot(gx,gz);if(l<.16)return null
 gx/=-l;gz/=-l // downhill
 let t=p.map(v=>v[0]*gx+v[1]*gz),t0=min(...t),t1=max(...t),ys=p.map(v=>ground(...v)),drop=max(...ys)-min(...ys),n=min(9,Math.round(drop/3.1),Math.floor((t1-t0)/3.6));if(n<2)return null
 const clip=(q,lim,side)=>{let out=[];for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],u=(a[0]*gx+a[1]*gz-lim)*side,v=(b[0]*gx+b[1]*gz-lim)*side;if(u>=0)out.push(a);if(u*v<0){let k=u/(u-v);out.push([mix(a[0],b[0],k),mix(a[1],b[1],k)])}}return out}
 let list=[]
 for(let i=0;i<n;i++){
 let lo=t0+(t1-t0)*i/n,hi=t0+(t1-t0)*(i+1)/n,q=p;if(i)q=clip(q,lo,1);if(i<n-1)q=clip(q,hi,-1)
 q=q.filter((v,j)=>{let w=q[(j+1)%q.length];return hypot(v[0]-w[0],v[1]-w[1])>.25});if(q.length<3)continue
 let edge=(a,b,m)=>abs(a[0]*gx+a[1]*gz-m)<.02&&abs(b[0]*gx+b[1]*gz-m)<.02
 list.push({p:q,cut:q.map((a,j)=>{let b=q[(j+1)%q.length];return i&&edge(a,b,lo)?1:i<n-1&&edge(a,b,hi)?2:0})})
 }
 return list
}
const joinery={walls:[],shops:[],tanks:[],more:[]} // for gfx/facades.js: where the modelled windows, doors and shop fronts go
const built=new Map(),density=(x,z)=>built.get(Math.floor(x/96)+':'+Math.floor(z/96))||0
function architecture(){
 let groups=new Map()
 let walls=new T.MeshLambertMaterial({vertexColors:true,map:plaster,side:T.DoubleSide})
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
 if(live)walls=relieved(houseSkin(),stage.q)
 // Streets keep together: cream with red roofs, ochre and rose, or sage and lake blue with green roofs. Every street has some cream in it.
 const LIMEWASH=[[0xf0e4c8,0xeadbb8,0xe8dcc6,0xf3ead6,0xe6d2a4,0xdcc08a,0xc98f62,0xeadbb8,0xf0e4c8,0xd9a987],[0xe5bd78,0xdfa96a,0xd99574,0xe8c79a,0xf0e4c8,0xc9775a,0xeadbb8,0xdca08a,0xe6d2a4,0xf3ead6],[0xa9c2a8,0xb9cbaa,0xf0e4c8,0x93b7b4,0xeadbb8,0xf3ead6,0x9bb8c6,0xe6d2a4,0xc2cfae,0xe8dcc6]]
 const TIN=[[0x8f3326,0x9c3a2a,0x7f2c24,0xa4452e,0x8c2f26,0x94442f,0x2f5a48],[0x8f3326,0x9a4a35,0x7f2c24,0x86392e,0xa4452e,0x5d6f7c,0x35664f],[0x2f5a48,0x35664f,0x28503f,0x3b6b58,0x8c2f26,0x34566f,0x2f5a48]]
 const scheme=(x,z)=>{const h=Math.sin(Math.floor(x/130)*127.1+Math.floor(z/130)*311.7)*43758.5453,f=h-Math.floor(h);return f<.48?0:f<.76?1:2}
 let count=0
 for(let fp of footprints){
 if(owed!=null){seed=owed;owed=null}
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
 const draws=DRAWS[footprints.indexOf(fp)];if(draws!=null){const s0=seed;beside(p);for(let k=0;k<draws;k++)rnd();owed=seed;seed=s0}
 let floors=1+Math.floor(rnd()*2.9)+(hypot(x+470,z+640)<800?1:0),ys=p.map(v=>ground(...v)),bottom=min(...ys)-1,top=max(...ys)+floors*3.14
 const street=scheme(x,z)
 let col=new T.Color(pick(live?LIMEWASH[street]:[0xebe1cf,0xc2b7a3,0xe4dcd3,0xd3cbb9,0xf1e4c9,0xb5997a,0xafbdb7,0xd9a28a,0xf3e5da,0xd6d7bf,0xdbba86]));if(live){const H={};col.getHSL(H);col.setHSL(H.h,H.s*.80,H.l*.97)} // limewash fades in the hill sun
 if(site){floors=site.floors;top=max(...ys)+floors*3.14;col.set(site.wall)}
 // Houses under the ropeway stay low enough for the cabins to pass.
 let limit=rope.ceiling(p,within);if(top>limit){floors=max(1,min(floors,Math.floor((limit-max(...ys))/3.14)));top=max(...ys)+floors*3.14}
 let roof=new T.Color(pick(live?TIN[street]:[0x7d3631,0x6c342d,0xa34634,0x6a7371,0x45584d,0x52665a,0x905343,0x948477,0x4f5958]));if(site)roof.set(site.roof)
 if(top>limit+.5)continue // stands in the path of the cabins even at one storey
 let cell=Math.floor(x/96)+':'+Math.floor(z/96);built.set(cell,(built.get(cell)||0)+1)
 houses_.push([footprints.indexOf(fp),x,z,floors,site?.id||'']) // for the register
 let key=Math.floor(x/256)*500+Math.floor(z/256)
 if(!groups.has(key))groups.set(key,{pos:[],uv:[],cols:[],faces:[],house:[],plot:[]})
 let {pos,uv,cols,faces,house,plot}=groups.get(key),bay=2.93,part=0,ident=chance(x,z,9),foot=max(...ys),line=foot,rise_=0,door=-9
 function vertex(v,y,u,t,c,light=1){pos.push(v[0],y,v[1]);uv.push(u,t);if(live)light=1;cols.push(c.r*light,c.g*light,c.b*light);house.push(ident,line+(part?0:rise_*u),bay,part);plot.push(line,rise_,door)}
 const whole=p,middle=[x,z],shopHere=(quarter||PREMISES.some(s=>hypot(x-s.at[0],z-s.at[1])<40))&&p.some((_,i)=>{let f=frontage(p[i],p[(i+1)%p.length]);return PREMISES.some(s=>hypot(f.x-s.at[0],f.z-s.at[1])<3)})
 const steps=!site&&!shopHere&&terraces(p,x,z)
 let shopEdge=-1,mine=[],tallest=top,entry=-1
 for(const strip of steps||[{p,cut:null}]){
 let p=strip.p,cut=strip.cut,x=middle[0],z=middle[1],area=0
 part=0
 if(cut){x=z=0;for(let v of p){x+=v[0]/p.length;z+=v[1]/p.length}let ys=p.map(v=>ground(...v));foot=max(...ys);bottom=min(...ys)-1;top=min(foot+floors*3.14,limit)}
 for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}
 if(area>0){p.reverse();if(cut){cut.reverse();cut.push(cut.shift())}}
 if(quarter||shopHere)for(let i=0;i<p.length;i++){
 let f=frontage(p[i],p[(i+1)%p.length]);for(let s of PREMISES)if(hypot(f.x-s.at[0],f.z-s.at[1])<2){let r=fit(p,f,s,within);if(r){mine.push(r);shopEdge=i}}
 }
 if(mine.length){
 // One level floor for every room of the house, clear of the ground beneath it.
 let f=mine[0].f,y=-9;for(let r of mine)for(let i=0;i<=6;i++)for(let j=0;j<=6;j++)y=max(y,streetY(...f.out(r.u+(i/6-.5)*r.W,j/6*r.D)))
 mine.sort((a,b)=>a.u-b.u).forEach((r,i)=>{let m=mine[i-1],n=mine[i+1];r.from=m?(m.u+m.W/2+r.u-r.W/2)/2:-r.f.len/2;r.to=n?(n.u-n.W/2+r.u+r.W/2)/2:r.f.len/2})
 for(let r of mine){r.y=y+.03;r.stoop=clamp((r.y-streetY(...f.out(r.u,-1.2)))*1.6,1,1.8);r.rise=r.y-streetY(...f.out(r.u,-r.stoop));rooms.push(r)
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)markRoom(...f.out(r.u+(i/8-.5)*r.W,-r.stoop+j/8*(r.D+r.stoop)))}
 top=max(top,y+max(...mine.map(r=>heightOf(r.store)))+.9)
 }
 // The front door is on the side nearest a road or footway.
 if(live&&entry<0&&!mine.length){let best=Infinity;for(let i=0;i<p.length;i++){if(cut&&cut[i]===1)continue;const a=p[i],b=p[(i+1)%p.length];if(hypot(a[0]-b[0],a[1]-b[1])<3)continue;const g=roadAt((a[0]+b[0])/2,(a[1]+b[1])/2).gap;if(g<best||entry<0){best=g;entry=i}}}else entry=-2
 for(let i=0;i<p.length;i++){
 if(cut&&cut[i]===1)continue // hidden inside the terrace above
 let a=p[i],b=p[(i+1)%p.length],len=hypot(a[0]-b[0],a[1]-b[1]),n=max(1,Math.round(len/2.93)),j=pos.length/3,lift=8+Math.floor(rnd()*13),o=live?lift+1-((foot-bottom)/3.14)%1:lift,t=o+(top-bottom)/3.14;bay=len/n
 if(live){const ux=(a[1]-b[1])/len*.5,uz=(b[0]-a[0])/len*.5,g=t=>ground(mix(a[0],b[0],t)+ux,mix(a[1],b[1],t)+uz),g0=g(0),g1=g(1),up=max(0,g(.5)-(g0+g1)/2);line=g0+up;rise_=(g1-g0)/n;door=i===entry?Math.floor(chance(x,z,11)*n):-9}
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
 const note=live?{a,b,len,n,o,bottom,top,seed:ident,ga:line,gk:rise_,door,free:roadAt(mx+sin(ang)*1.3,mz+cos(ang)*1.3).gap>.4,pipe:i===(entry<0?0:(entry+1)%p.length)&&len>2}:null
 if(note){if(door>=0){const t=(door+.5)/n,X=mix(a[0],b[0],t)+sin(ang)*.7,Z=mix(a[1],b[1],t)+cos(ang)*.7;note.sill=max(ground(X,Z),floorY(X,Z))+.30}
  if(i===shopEdge)note.holes=mine.map(r=>[len/2+r.u-r.W/2,len/2+r.u+r.W/2,r.y+HEIGHT+.6]);joinery.walls.push(note)}
 if(len>3&&roadAt(mx,mz).gap<10&&(market||hypot(mx+440,mz+610)<1450)){
 if(len>(market?3:5)&&roadAt(mx,mz).gap<6.5&&(market||base<1.2&&hypot(mx+465,mz+600)<798)){
 if(base<1.2)base=0
 if(i===shopEdge)base=mine[0].y
 else if(quarter)fronts.push({quarter,x:mx,z:mz,ang,len,base})
 let face=(d,y,w,h,D,c,tilt=0)=>stamp(mx+sin(ang)*d,base+y,mz+cos(ang)*d,w,h,D,c,ang,cube,tilt)
 if(i!==shopEdge)face(.04,1.25,len-.26,2.58,.14,0x223333)
 if(note&&i!==shopEdge)note.shut=true
 let burgundy=pick([0x3b584c,0x803a32,0x263b48,0xa3774e])
 face(.24,2.75,len-.08,.69,.43,burgundy)
 // No awning where a raised lane or stair passes at that height.
 let tip=[mx+sin(ang)*1.4,mz+cos(ang)*1.4];const awning=roadAt(...tip).gap>.2||floorY(...tip)<base+.3;if(awning)face(.76,2.41,len,.084,1.5,burgundy,.19)
 if(live)joinery.shops.push({x:mx,z:mz,ang,len,base,shut:i!==shopEdge,awning,color:burgundy})
 if(i!==shopEdge)for(let i=.18,step=live?len/max(1,Math.round(len/2.6)):1.7;i<len+.2;i+=step)stamp(a[0]+i*cos(ang)+.2*sin(ang),base+1.24,a[1]-i*sin(ang)+.2*cos(ang),.087,2.5,.078,0x99735b,ang)
 }
 if(note)note.gallery=true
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
 if(p.length===4&&small>3.4&&small<19&&(site||chance(x,z)>(live?.1:.3))){
 let q=l0>=l1?p:[p[1],p[2],p[3],p[0]],out=q.map(([a,b])=>{let d=hypot(a-x,b-z);return [a+(a-x)/d*.62,b+(b-z)/d*.62]}),e=top-.12,rise=small*(site?.42:.24+.16*chance(x,z,1))
 let m1=[(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2],m2=[(q[3][0]+q[0][0])/2,(q[3][1]+q[0][1])/2],in1=small/max(l0,l1)*.42*(chance(x,z,2)>.5)
 let r1=[mix(m1[0],m2[0],in1),mix(m1[1],m2[1],in1)],r2=[mix(m2[0],m1[0],in1),mix(m2[1],m1[1],in1)]
 part=1;line=foot;rise_=0
 function slope(...v){let j=pos.length/3;v.forEach(([t,y],i)=>vertex(t,y,(l0>=l1?1:1)*(i===1||i===2?max(l0,l1):0)*.26,-1200,roof,i>1?1.06:.93));for(let i=2;i<v.length;i++)faces.push(j,j+i,j+i-1)}
 slope([out[0],e],[out[1],e],[r1,e+rise],[r2,e+rise]);slope([out[2],e],[out[3],e],[r2,e+rise],[r1,e+rise]);slope([out[1],e],[out[2],e],[r1,e+rise]);slope([out[3],e],[out[0],e],[r2,e+rise])
 }else if(live&&p.length>4&&p.length<13&&abs(area)>70&&abs(area)<1500&&top+3.2<limit&&chance(x,z,6)>.22&&p.every((a,i)=>{let b=p[(i+1)%p.length];return (a[0]-x)*(b[1]-z)-(b[0]-x)*(a[1]-z)<-.5})){
 // Any other outline that can be seen whole from its middle gets hipped tin sheets round a short ridge.
 part=1;line=foot;rise_=0;const e=top-.12,span=Math.sqrt(abs(area)/2),rise=min(3.1,span*(.20+.12*chance(x,z,1))),keep=.16+.2*chance(x,z,2),eave=p.map(([a,b])=>{let d=hypot(a-x,b-z);return [a+(a-x)/d*.6,b+(b-z)/d*.6]}),peak=p.map(([a,b])=>[mix(x,a,keep),mix(z,b,keep)])
 for(let i=0;i<p.length;i++){const k=(i+1)%p.length,j=pos.length/3,w=hypot(eave[i][0]-eave[k][0],eave[i][1]-eave[k][1]);vertex(eave[i],e,0,-1200,roof);vertex(eave[k],e,w*.26,-1200,roof);vertex(peak[k],e+rise,w*.2,-1199,roof);vertex(peak[i],e+rise,w*.06,-1199,roof);faces.push(j,j+2,j+1,j,j+3,j+2)}
 const j=pos.length/3;for(const v of peak)vertex(v,e+rise,v[0]*.26,-1200,roof);for(const tri of T.ShapeUtils.triangulateShape(peak.map(a=>new T.Vector2(...a)),[]))faces.push(j+tri[2],j+tri[1],j+tri[0])
 }else{
 part=2;line=foot;rise_=0;let j=pos.length/3
 for(let v of p)vertex(v,top,v[0]*.26,-1200+v[1]*.26,roof)
 for(let tri of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]))faces.push(j+tri[2],j+tri[1],j+tri[0])
 if(abs(area)>90&&within(x,z,p)&&chance(x,z,3)>.35){
 joinery.tanks.push([x,top,z,chance(x,z,4)*6]);stamp(x,top+.85,z,.66,1.5,.66,chance(x,z,4)>.3?0x15181a:0xd8dbd6,0,cyl);stamp(x,top+1.66,z,.27,.16,.27,0x15181a,0,cyl)
 if(chance(x,z,5)>.5)stamp(x+1.7,top+.4,z,1,.8,.42,0xd9dad2)
 }
 }
 }
 top=steps?max(tallest-(max(...ys)-ground(...middle)),floors*3.14):top
 if(mine.length)for(let q of solids(whole,mine[0].f,mine))indexPoly(q,'wall',top-ground(x,z));else indexPoly(whole,'wall',steps?top:top-ground(x,z))
 count++
 }
 for(let {pos,uv,faces,cols,house,plot} of groups.values()){
 let o=mesh(pos,uv,faces,walls);if(live){o.geometry.setAttribute('house',new T.Float32BufferAttribute(house,4));o.geometry.setAttribute('plot',new T.Float32BufferAttribute(plot,3))}o.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));o.castShadow=true;o.geometry.computeBoundingSphere();far.push([o,2100])
 }
 console.log('Mapped buildings '+count)
}
architecture()
function lakeside(){
 // Roadways guest house and six shop bays facing the lake.
 let cx=-83,cz=-21.5,a=.07
 function local(u,v){return [cx+u*cos(a)+v*sin(a),cz-u*sin(a)+v*cos(a)]}
 function piece(u,y,v,w,h,d,c,tilt=0){let [x,z]=local(u,v);stamp(x,y,z,w,h,d,c,a,cube,tilt)}
 block(cx,cz,26.4,9.36,a)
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
 if(live){
 // Stocked fronts by day, shutters by night, and shuttered windows on the balcony above.
 const [X,Z]=local(x,-4.02);joinery.shops.push({x:X,z:Z,ang:a+PI,len:3.42,base:.13,shut:true});piece(x,3.16,-4.14,3.5,.36,.1,0x5a433a)
 for(let k=-1;k<=1;k++){const [wx,wz]=local(x+k*1.13,-4.0);joinery.more.push(['win_bns',wx,4.42,wz,a+PI,{k:.78,color:0x4a5f52,near:60,reach:200}]);piece(x+k*1.13,5.0,-4.012,.92,1.12,.03,0x1d2a30);for(const e of [-1,1])piece(x+k*1.13+e*.36,5.0,-4.03,.18,1.10,.02,[0xc9b48a,0x9a5a4a,0x8fa3a0][k+1]);piece(x+k*1.13,5.0,-4.04,.03,1.12,.03,0x4a5f52);piece(x+k*1.13,5.18,-4.04,.92,.03,.03,0x4a5f52)}
 }else for(let k=-1;k<=1;k++){piece(x+k*1.1,1.48,-4.14,.069,2.95,.14,0x563d31);piece(x+k*1.13,5.19,-4.04,.977,1.57,.12,0x30444a)}
 for(let y of live?[4.33,6.07]:[.17,2.97,4.33,6.07])piece(x,y,-4.13,3.57,.13,.17,0x5a433a)
 let [mx,mz]=local(x,-4.38)
 sign(['SARAS MART','सरोवर क्राफ्ट','ORGANIC UTTARAKHAND','उत्तराखण्ड परिवहन निगम','TALLITAL','नैनीताल'][i+3],mx,mz,a+PI,'#70372b',3.48,3.22);if(live){const u=-sin(a)*.85,v=-cos(a)*.85;stamp(mx+u,3.62,mz+v,.5,.07,.16,0xffebbc,a);lamps.push([mx+u*1.6,3.5,mz+v*1.6,.22])}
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
 // A house with a room of its own keeps its walls and roof and is hollow behind the open front.
 const store=PREMISES.find(s=>s.venue===(club?'club':'capitol')),ring_=store&&[[w/2,-d/2],[-w/2,-d/2],[-w/2,d/2],[w/2,d/2]].map(q=>at(...q)),skin=club?0xe6d6b9:0xebe5dc
 const along=r=>{const [X,Z]=r.f.out(r.u,0);return (X-x)*cos(a)-(Z-z)*sin(a)},hall=store&&(()=>{let e=store.back?[ring_[2],ring_[3]]:[ring_[0],ring_[1]],f=frontage(...e),r=fit(ring_,f,store,within);if(!r)throw new Error('no room at '+store.id);r.y=max(...ring_.map(q=>streetY(...q)),...[0,1,2,3,4].flatMap(i=>[0,1,2,3,4].map(j=>streetY(...f.out(r.u+(i/4-.5)*r.W,j/4*r.D)))))+.06;r.stoop=1.3;r.rise=r.y-streetY(...f.out(r.u,-r.stoop));r.from=r.u-r.W/2;r.to=r.u+r.W/2;rooms.push(r);for(let i=0;i<=20;i++)for(let j=0;j<=20;j++)markRoom(...f.out(r.u+(i/20-.5)*r.W,-r.stoop+j/20*(r.D+r.stoop)));return r})()
 if(!hall){block(x,z,w,d,a,'wall',h+3);piece(0,h/2,0,w,h,d,skin)}else{
  for(const q of solids(ring_,hall.f,[hall]))indexPoly(q,'wall',h+3)
  const o=store.back?1:-1,lo=-w/2,hi=w/2,L=along(hall)
  piece((lo+L-hall.W/2)/2,h/2,0,L-hall.W/2-lo,h,d,skin);piece((hi+L+hall.W/2)/2,h/2,0,hi-L-hall.W/2,h,d,skin);piece(L,(h+hall.y+heightOf(store)+.1)/2,0,hall.W,h-hall.y-heightOf(store)-.1,d,skin)
  piece(L,h/2,-o*(d/2-(d-hall.D)/2),hall.W,h,d-hall.D-.02,skin);piece(L,(hall.y+HEIGHT+h)/2-.05,o*(d/2-.1),hall.W,h-hall.y-HEIGHT+.1,.2,skin)
 }
 for(let side of [-1,1]){
 piece(0,h+1.19,side*(d/4+.43),w+1.9,.26,d/2+1.31,club?0xac3930:0x504943,side*.26)
 piece(0,h,side*d/2,w+1.2,.32,1.5,0xece4d6)
 for(let i=-w/2+1.5;i<w/2;i+=2.8){
 if(hall&&side===(hall.store.back?1:-1)&&abs(i-along(hall))<hall.W/2+.9)continue
 if(live){
 const [X,Z]=at(i,side*(d/2+.01)),f=a+(side<0?PI:0);joinery.more.push(['win_awt',X,.95,Z,f,{k:1.32,sx:.88,color:club?0x24554a:0x5a3a2c,near:70,reach:240}])
 if(!club){const [x1,z1]=at(i,side*(d/2+.01));joinery.more.push(['win_ant',x1,5.7,z1,f,{k:.95,sx:1.3,color:0x5a3a2c,near:70,reach:240}])}
 // Panes, drawn curtains and glazing bars inside the modelled frames.
 const pane=(y,W,H,cloth)=>{piece(i,y,side*(d/2+.01),W,H,.03,0x1d2a30);for(const e of [-1,1])for(let j=0;j<3;j++)piece(i+e*(W/2-.07-j*.10),y,side*(d/2+.022+(j%2)*.006),.10,H-.06,.02,j%2?cloth:cloth-0x0c0c0c);for(const q of [-1,1])piece(i+q*W/6,y,side*(d/2+.035),.035,H,.03,club?0x24554a:0x5a3a2c);for(const q of [-.18,.2])piece(i,y+q*H,side*(d/2+.035),W,.035,.03,club?0x24554a:0x5a3a2c)}
 pane(2.40,1.86,2.86,club?0xc9b48a:0x8f3a38);if(!club)pane(6.74,1.52,2.04,0xb9a888)
 continue}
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


function tread(x,z){ // the stair a foot comes down on, if any
 let y=null;for(let [a,b,u,v,w,d,top] of treads.get(cell(x,z))||[]){let f=abs((x-a)*u+(z-b)*v);if(f<=d+.02&&abs((x-a)*v-(z-b)*u)<=w)y=max(y??-1e9,top)}
 return y
}
// Stairs, drains, bunting, signs and goods for the lanes of every built-up district().
function streetLife(){
 const stone=[0xa79c8a,0x9b917f,0xb0a593,0x948b7c]
 for(let [a,b,w,len] of lanes){
 let dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len,ang=atan2(dx,dz),grade=abs(floorY(...b)-floorY(...a))/len,tread=clamp(.17/max(grade,.01),.34,.95),n=max(1,Math.round(len/tread))
 for(let i=0;i<n;i++){let t=(i+.5)/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);if((streets.get(cell(x,z))||[]).some(e=>e.w>=2&&sqrt(edgeDist(x,z,e.a,e.b))<e.w-.1))continue;let y=floorY(x,z);stamp(x,y-.245,z,w*2,.5,len/n+(grade<.1?-.02:.03),stone[Math.floor(chance(x,z,6)*4)],ang);if(grade>.012)for(let k of new Set([-1.5,1.5].flatMap(u=>[-1.5,1.5].map(v=>cell(x+u,z+v))))){if(!treads.has(k))treads.set(k,[]);treads.get(k).push([x,z,dx,dz,w,len/n/2,y+.005])}}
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
 used.push([f.x,f.z]);count[f.quarter]++;let o=board(set[i%set.length][0],f.x+nx*.48,f.z+nz*.48,f.ang,set[i%set.length][1],min(f.len-.6,3.7),f.base+2.98);o.userData.reach=95;o.clear()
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
// Shop glass: clear in the middle, dusty along the sill and in the corners.
const pane=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');let G=g.createLinearGradient(0,0,0,128);G.addColorStop(0,'rgba(214,220,214,.10)');G.addColorStop(.55,'rgba(214,220,214,.05)');G.addColorStop(1,'rgba(196,190,172,.42)');g.fillStyle=G;g.fillRect(0,0,256,128)
 g.lineWidth=5;for(let i=0;i<16;i++){g.strokeStyle='rgba(226,228,220,'+(.03+chance(i,3,1)*.05)+')';g.beginPath();g.arc(chance(i,1,2)*256,90+chance(i,2,3)*70,24+chance(i,5,4)*50,3.6,5.4);g.stroke()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map,transparent:true,opacity:.75,roughness:.12,metalness:0,depthWrite:false,side:T.DoubleSide})})()
const glass=(x,y,z,w,h,ang)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),pane);m.position.set(x,y,z);m.rotation.y=ang;m.renderOrder=3;scene.add(m);m.name='shop glass'}
const props=live?createProps({renderer,scene,q:stage.q}):null,roomLight=live?createRoomLight(stage.q):null,telly=live?createTelly(scene):null,screens=live?createDeskview({scene,human:(...a)=>human(...a),style:()=>[...document.styleSheets].flatMap(s=>[...s.cssRules]).filter(r=>/#desk/.test(r.cssText)||r.type===5).map(r=>r.cssText.replace(/&/g,'&amp;').replace(/</g,'&lt;')).join('')}):null,town_=live?createFacades({scene,props,q:stage.q,...joinery}):null,piece_=town_&&((n,x,y,z,a,o)=>town_.add(n,x,y,z,a,o))
// Things in rooms that move by themselves: ceiling fans, the hands of clocks, the swing.
const HOT={cup:.09,glass_tea:.11,pan_tea:.12,kettle:.22},steamers=[];let wisp=0
const moving=[],hung=[],moves=(name,x,y,z,a)=>{const g=grp();g.position.set(x,y,z);g.rotation.order='YXZ';g.rotation.y=a;g.visible=false;if(name)props?.piece(g,name);const m={g,x,z,a,name};moving.push(m);return m}
const fit_=(name,x,y,z,a=0,o)=>{const d={fan:['fan_head','fan_blades',.345],fan_lux:['fan_lux_head','fan_lux_blades',.26]}[name];if(d){props.place(d[0],x,y,z,a,o);moves(d[1],x,y-d[2],z,a).spin=2.6+chance(x,z,5)*1.6;return}
 props.place(name,x,y,z,a,o);if(HOT[name])steamers.push([x,y+HOT[name],z]);if(name==='clock'){moves('clock_hour',x,y,z,a).hand=12;moves('clock_minute',x,y,z,a).hand=1}}
function moveAbout(dt,hour){for(const m of moving){const near=(m.x-avatar.x)**2+(m.z-avatar.z)**2<784;m.g.visible=near;if(!near)continue;if(m.spin)m.g.rotation.y+=m.spin*dt*2;else if(m.hand)m.g.rotation.z=-hour%m.hand/m.hand*PI*2}
 for(const s of hung){const on=seated?.swing&&hypot(seated.x-s.at[0],seated.z-s.at[1])<1.2;if(on&&!s.on)s.shove(-.42);s.on=on;if(hypot(s.at[0]-avatar.x,s.at[1]-avatar.z)<40)s.step(dt,on?clamp((keys.KeyW||0)-(keys.KeyS||0)+(joy.y||0),-1,1):0,on?1:0)}}
for(const m of piece_?joinery.more:[])piece_(...m)
for(const [x,y,z,a] of piece_?joinery.tanks:[])piece_('tank_black',x,y,z,a,{near:70,reach:70})
for(let r of rooms){const fit=()=>furnish(r,{prop:props&&fit_,fronted:town_&&((x,z,y,ang,len)=>town_.front({x,z,ang,len,base:y,shut:true})),swing:o=>{const m=moves('swing_lux',o.at[0],o.y,o.at[1],o.a),v=createSwing({...o,group:m.g});hung.push(v);return v},display:(...q)=>{if(live)shown_.push(q)},slab:props&&((...p)=>props.slab(...p)),glass,stamp(...a){(r.boxes||=[]).push(a);stamp(...a)},cyl,sphere,pine,oak,bead,chance,fine:(r,run)=>aside_(...r.f.out(r.u,r.D/2),34,run),sign:board,bright:c=>new T.Color(c).multiplyScalar(1.45),lamp:(x,y,z,k=1)=>{lamps.push([x,y,z,k,r.store.id]);(r.lights||=[]).push([x,y,z,k])},beam:o=>(r.beams||=[]).push(o),
 solid(p,h,type='wall'){indexPoly(p,type,h);return lastEntry},
 shutter(x,y,z,w,h,a){
 let parts=[[0,0,0,w,h,.05],[0,-h/2+.1,.06,.5,.05,.05]];for(let i=0;i<14;i++)parts.push([0,(i/13-.5)*(h-.12),.035,w-.04,.06,.05])
 let o=new T.Mesh(mergeGeometries(parts.map(([X,Y,Z,W,H,D])=>new T.BoxGeometry(W,H,D).translate(X,Y,Z))),mat(0x7c868a));o.position.set(x,y,z);o.rotation.y=a;o.visible=false;scene.add(o);return o
 }});props?props.room(...r.f.out(r.u,r.D/2),40,fit,{id:r.store.id,f:r.f,u:r.u,W:r.W,D:r.D,y:r.y}):fit()}
if(live)stage.ready.then(()=>props.load()).catch(e=>console.error(e))
streetLife()
const solid=(x,z,w,d,a,h)=>(block(x,z,w,d,a,'wall',h),lastEntry)
const pumps=forecourt({stamp,solid,sign:board,lamp:(...p)=>lamps.push(p),roadAt,floorY,cyl})
const front=lakefront({piece:piece_,model:n=>hasProp(n),T,stamp,block,ground,floorY,roadAt,inside,obstacle,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,city,traders:data.stalls,lamp:(...p)=>lamps.push(p),
 solid})
const upland=hill({T,stamp,solid,ground,floorY,roadAt,obstacle,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,traders:data.stalls,stall:front.stall,deck,deckAt,rope,line:city.cable,lamp:(...p)=>lamps.push(p)})
const cableway=landmarks({rope,piece:piece_,model:n=>hasProp(n),T,stamp,block,ground,roadAt,inside,obstacle,within,floorY,tree,sign:board,scene,mat,part,grp,cube,cyl,sphere,cone:pine,details,city,chance,BAZAARS})
const grounds=estate({piece:piece_,model:n=>hasProp(n),T,stamp,solid,ground,floorY,roadAt,obstacle,within,sign:board,scene,mat,cube,cyl,sphere,cone:pine,rock:oak,chance,traders:data.stalls,stall:front.stall,deck,deckAt,course:city.golf,$,lamp:(...p)=>lamps.push(p)})
// Land one can buy and build on.
const sites_=createSites({T,scene,live,plots:data.plots,kerbs,cube,sphere,cyl,stuff,sign:(...p)=>{const o=board(...p);details.push(o);return o},streetY,floorY,solid,unsolid,rooms,markRoom,roomOf:(x,z)=>roomAt(x,z),lamps,props,roomLight,modelled:(...p)=>modelled(...p),human:(...p)=>human(...p),gone:g=>gone_(g),holding:id=>game?.on?game.S.plots.find(h=>h.plot===id):null,get avatar(){return avatar},get eye(){return cam.position}})
// Service bus and hire boats. The world they need is only read once the game is running.
const outings=createOutings({T,data,post:piece_,piece:props&&((...p)=>props.piece(...p)),lamp:(...p)=>lamps.push(p),day:()=>game?.S.day??1,hour:()=>game?.S.hour??9,free:()=>game.on&&!ride&&!wet&&!game.S.active&&!law.stars,stamp,cyl,sphere,solid,deck,floorY,inside,shore:geo.lake,scene,mat,box,weld:g=>weld(g),human,live,sign:board,verge,hidden,
 oneWay:e=>roads_.oneWay(e),net:()=>game.net,get roads(){return roads_},get service(){return service_},get crowd(){return stage?.q.name==='low'?2:4},
 avatar:()=>avatar,input:()=>oar_,clock:()=>clock,weather:()=>game.on?game.S.weather:'clear',stamina:()=>winded?0:stamina,tire(d){stamina=clamp(stamina+d,0,100);if(!stamina)winded=true;else if(stamina>30)winded=false},
 look(d){yaw+=d},settle(h){yaw=heading=h;pitch=.1;pushX=pushZ=air=vy=aim=0;wet=false;clearInput()},
 land(p,h){avatar=point(p.x,p.z);yaw=heading=h;pitch=.125;pushX=pushZ=air=vy=0;wet=afloat(p.x,p.z);if(player.actor)player.actor.mood.board=null},
 // Somebody gets down: off the step, clear of the door, and away along the pavement like anybody else.
 getOff(G){const n=town.folk.find(n=>!n.on&&!n.post&&!n.role&&!n.ward);if(!n)return null;const h=G.face,c=cos(h),s=sin(h),out=(u,v)=>({x:G.position.x+c*u-s*v,z:G.position.z+s*u+c*v}),q=out(-1.75,-3.12);if(!valid(q.x,q.z)||obstacle(q.x,q.z,.3))return null;const a=verge(...Object.values(out(-3.4,-4.6)));Object.assign(n,{hp:100,plan:[],lead:null,mates:0,panic:0,sit:null,errand:12});town.put(n,q.x,q.z,h-PI/2);n.lift=live?.55:0;if(a&&dist(a,q)<9)n.plan=[{x:a.x,z:a.z}];return n},
 toast,refund:(n,why)=>game.refund(n,why),door(){sound?.door?.(1)},sound(k){sound?.splash(k)},thud(k){sound?.crash(.12*k);shake=max(shake,.25*k);controls?.rumble(.2*k)},splash(x,z,k){if(live)lakeWater.splash(x,z,-.5*k,.02)},
 curtain(name,run){$('curtain').textContent=name;$('curtain').className='on';later.push({t:.85,run},{t:1.6,run(){$('curtain').className=''}})}})
const oar_={x:0,z:0,sprint:false},aboard=()=>!!cable||outings.aboard,afloat=(x,z)=>inside(x,z)&&deckAt(x,z)==null
// The exercise ground on the edge of the Flats: a frame, two mats, and whoever has the breath for it.
const gymYard=(()=>{
 const free=(x,z,r)=>!inside(x,z)&&!roomAt(x,z)&&roadAt(x,z).gap>r+.6&&!obstacle(x,z,r)&&!afloat(x,z);let at=null
 for(let d=0;d<70&&!at;d+=2)for(let i=0;i<max(1,d*2)&&!at;i++){const t=i/max(1,d*2)*TAU,x=-934+cos(t)*d,z=-1196+sin(t)*d;if(free(x,z,3))at={x,z}}
 if(!at)return {uses:[],at:null}
 const {x,z}=at,y=floorY(x,z),put=(n,X,Z,a)=>{props?.place(n,X,floorY(X,Z)+.002,Z,a)};put('gym_frame',x,z,0);put('gym_mat',x-1.9,z+.2,.06);put('gym_mat',x+1.9,z-.1,-.04);solid(x-.78,z,.12,.9,0,2);solid(x+.78,z,.12,.9,0,2)
 const set=(id,q)=>({label:MOVES[id].name,run(){const e=session(game.S,id);if(game.S.body.hurts?.arm&&id!=='squat'||game.S.body.hurts?.leg&&id==='squat')return toast('Not until that has healed');if(stamina<20)return toast('Get your breath back first');e.air=stamina;e.k=0;sit({...q,gym:true});effort=e}})
 const bar={x,z,a:0},mat=k=>({x:x+k*1.9,z:z+(k<0?.2:-.1),a:0})
 return {at,uses:[{x,z:z+.5,r:1.05,label:()=>effort?null:'Pull-up bar',run:()=>set('pull',bar).run()},...[-1,1].map(k=>({...mat(k),r:1.0,label:()=>effort?null:'Exercise mat',run:g=>g.say([['','A mat, a view of the lake, and nobody counting but you.']],null,[set('push',mat(k)),set('squat',mat(k)),{label:'Leave it',run(){}}])}))]}
})()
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
 if(abs(h)<1||rnd()>.74&&!wooded(x,z)||roadAt(x,z).gap<2.6||obstacle(x,z,2)||SITES.some(t=>hypot(x-t.x,z-t.z)<(t.open||0))||upland.keep(x,z)||grounds.keep(x,z)||sites_.keep(x,z)||rnd()>.06&&within(x,z,city.golf))continue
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
 if(inside(b.x,b.z)){const a=rnd()*PI;if(!outings.piers.some(p=>hypot(p.out.x-b.x,p.out.z-b.z)<11)){boat(b.x,b.z,a);outings.moored.push({x:b.x,z:b.z,a})}}
 }
}
// Follow the actual waterline. Pedestrians can vault into the lake, vehicles hit the parapet.
for(let i=0;i<geo.lake.length-1;i++){
 let [x,z]=geo.lake[i],[u,v]=geo.lake[i+1],l=hypot(u-x,v-z),n=Math.ceil(l/3),a=-atan2(u-x,z-v)
 for(let k=0;k<n;k++){
 let t=(k+.5)/n,X=mix(x,u,t),Z=mix(z,v,t)
 if(roadAt(X,Z).gap<-.3)continue
 let gap=(k===0&&i%3===0)||hypot(X+77,Z+53)<2.3||outings.piers.some(p=>hypot(X-p.b.x,Z-p.b.z)<2.2)
 stamp(X,-.04,Z,.37,.21,l/n+.04,0xb7ad97,a)
 if(gap)continue
 indexPoly([[mix(x,u,k/n),mix(z,v,k/n)],[mix(x,u,(k+1)/n),mix(z,v,(k+1)/n)]],'curb',1.12)
 if(town_)town_.add('rail_lake',X,0,Z,a+PI/2,{sx:l/n/3,near:30,reach:420})
 if(!live)for(let y of [.25,.94,1.06])stamp(X,y,Z,.065,.066,l/n+.02,0x225447,a)
 if(!live)for(let j=-2;j<=2;j++)stamp(X+sin(a)*j*l/n/5,.53,Z+cos(a)*j*l/n/5,.04,1,.04,0x24554b,a)
 if(k%8===1){
 lamps.push([X,3.99,Z]);if(town_)town_.add('lamp_lake',X,.02,Z,a,{near:40,reach:900});else{stamp(X,1.91,Z,.066,3.82,.066,0x1b332f,0,cyl);stamp(X,3.99,Z,.22,.46,.22,0xffebbc);stamp(X,4.32,Z,.31,.24,.31,0x183533,0,pine)}
 }
 }
}
for(const m of outings.moored.slice(0,outings.piers.length*3))boat(m.x,m.z,m.a)
function boat(x,z,a){
 let color=pick([0xa12d23,0x1b597c,0xd89b35,0x3e5c45])
 if(town_)return town_.add('boat_row',x,-.03,z,a,{color,near:40,reach:900,bob:true})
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
// ---- Scanned materials, ground cover map and woodland for the live renderer.
let plants=null,earthy=(x,z)=>roadAt(x,z).gap>.1 // true where the ground is soil or grass, not tarmac or paving
const dress=root=>root.traverse(o=>{if(!o.isMesh)return;if(o.material.isMeshBasicMaterial&&o.material.color.getHex()===0x0f141b){o.visible=false;return}o.material=upgrade(o.material)})
if(live){
 // One picture of the whole district: red woods, green town, blue lawns. Terrain colour and planting both read it.
 const c=document.createElement('canvas');c.width=2048;c.height=Math.round(2048*DEPTH/WIDTH);const g=c.getContext('2d',{willReadFrequently:true}),k=c.width/WIDTH
 g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.setTransform(k,0,0,k,-X0*k,-Z0*k);g.globalCompositeOperation='lighter'
 const area=(p,color)=>{g.beginPath();for(const v of p)g.lineTo(v[0],v[1]);g.fillStyle=color;g.fill()}
 g.filter='blur(3px)';for(const w of woods)area(w.p,'#f00');g.filter='blur(2px)';area(city.golf,'#00f')
 g.filter='blur(4px)';g.beginPath();for(const p of footprints){g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}g.lineWidth=9;g.strokeStyle=g.fillStyle='#0d0';g.fill();g.stroke()
 g.filter='blur(1px)';for(const [w,,line] of city.roads){g.beginPath();for(const v of line)g.lineTo(...v);g.lineWidth=w*2+3;g.strokeStyle='#070';g.stroke()}
 const image=g.getImageData(0,0,c.width,c.height).data,map=new T.CanvasTexture(c);map.flipY=false;map.anisotropy=4
 const cover=(x,z,n)=>image[(min(c.height-1,max(0,(z-Z0)*k|0))*c.width+min(c.width-1,max(0,(x-X0)*k|0)))*4+n]/255
 earthy=(x,z)=>roadAt(x,z).gap>.4&&cover(x,z,1)<.3&&hypot(x-hub.x,z-hub.z)>52&&hypot(x+80,z+36)>34&&deckAt(x,z)==null
 const land=relieved(terrainSkin(map,new T.Vector4(X0,Z0,WIDTH,DEPTH),stage.q.treeReach),stage.q)
 for(const o of landTiles)o.material=land
 dress(scene)
 const scatter=(x,z,kind,v)=>{
  if(!valid(x,z)||inside(x,z)||hypot(x-hub.x,z-hub.z)<52||hypot(x+80,z+36)<34||within(x,z,stadium)||x>-1003&&x<-980&&z>-1080&&z<-1074)return null
  const gap=roadAt(x,z).gap,wood=cover(x,z,0),town=cover(x,z,1),lawn=cover(x,z,2),big=kind==='shrub'||kind==='rock'
  if(gap<(big?1.1:.12)||obstacle(x,z,big?.7:.12)||deckAt(x,z)!=null||roomAt(x,z,1)||upland.keep(x,z)||grounds.keep(x,z)||sites_.keep(x,z))return null
  const y=ground(x,z);if(abs(y)<1&&gap>14)return null
  const nx=(ground(x-.6,z)-ground(x+.6,z))/1.2,nz=(ground(x,z-.6)-ground(x,z+.6))/1.2,steep=hypot(nx,nz)
  if(kind==='grass'){if(v<.25+wood*.42+town*.45||steep>1.3)return null;return {y:y-.02,nx:nx*.5,nz:nz*.5,k:lawn>.4?.42:1}}
  if(lawn>.3)return null
  if(kind==='rock')return v<.35+steep*.7&&town<.5?{y,nx,nz,k:steep>.8?1.5:1}:null
  if(kind==='fern')return v<wood*.9+.08&&town<.6?{y:y-.02,nx:nx*.5,nz:nz*.5}:null
  if(kind==='shrub')return town<.5&&v<.7?{y:y-.05,nx:nx*.3,nz:nz*.3}:null
  return town<.6&&v<.75-wood*.4?{y:y-.02,nx:nx*.5,nz:nz*.5}:null
 }
// The real basin is almost entirely wooded. Fill in the mapped woods and gather trees on open slopes, thinner in town.
 async function woodland(){
  const share=stage.q.trees,centre={x:-470,z:-640};let since=performance.now()
  for(let gx=-3900;gx<3000;gx+=10)for(let gz=-4110;gz<4450;gz+=10){
   if(performance.now()-since>14){await new Promise(r=>setTimeout(r));since=performance.now()}
   const x=gx+chance(gx,gz,20)*9,z=gz+chance(gx,gz,21)*9,far_=hypot(x-centre.x,z-centre.z),r=chance(gx,gz,22)
   if(r>share*(far_<1700?1:far_<2600?.62:.4))continue
   const wood=cover(x,z,0),town=cover(x,z,1),grove_=.5+.5*sin(x*.013+sin(z*.009)*2)*sin(z*.011+sin(x*.008)*2)
   if(chance(gx,gz,23)>(wood>.35?.97:.58+.42*grove_)*(1-town*.6)||cover(x,z,2)>.25)continue
   const h=ground(x,z);if(abs(h)<1.2||!valid(x,z)||roadAt(x,z).gap<2.9||obstacle(x,z,2.1)||deckAt(x,z)!=null||SITES.some(t=>hypot(x-t.x,z-t.z)<(t.open||0)+4)||upland.keep(x,z)||grounds.keep(x,z)||sites_.keep(x,z)||roomAt(x,z,2))continue
   if(hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))>6.5)continue
   plantTree(x,h-.4,z,1.05+chance(gx,gz,24)*1.35,chance(gx,gz,25)*PI);plantTrunk(x,z)
  }
  console.log('Woodland '+grownTrees.length+' trees')
 }
 stage.ready.then(woodland).then(()=>createForest({renderer,scene,q:stage.q,trees:grownTrees,ground,scatter})).then(f=>{plants=f;return planted({scene,leafy,stones,...f})},e=>console.error('Forest '+e.stack)).then(l=>l&&batches.push(...l))
 stage.hooks.push((dt,cam)=>{plants?.update(player.position,cam.position);lakeWater.update(dt,player.position,stage.sky.panorama)})
}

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
const homes=createHomes({piece:props&&((...p)=>props.piece(...p)),rooms,roomAt,part,cube,cyl,pine,sphere,group:()=>grp(),weld,obstacle:(...a)=>obstacle(...a),area(p,h){indexPoly(p,'wall',h);return lastEntry},door:()=>sound?.door?.(1)})
// What the public buildings and the events need from the world. The crowd, the roads and the game come later, so they are asked for when used.
const public_={T,rooms,lamps,roomAt,part,cube,cyl,pine,sphere,scene,live,group:()=>{const g=grp();return g},weld,obstacle:(...a)=>obstacle(...a),area(p,h){indexPoly(p,'wall',h);return lastEntry},door:()=>sound?.door?.(1),tone:(...a)=>tone(...a),toast:(...a)=>toast(...a),
 human:(...a)=>human(...a),folk:()=>crowd,leave:p=>town.rest(p),rest:p=>town.rest(p),revive:(p,hp)=>{p.hp=hp;p.rest=.3},floorY,safe:(...a)=>safe(...a),verge:(...a)=>verge(...a),hidden:(...a)=>hidden(...a),clock:()=>clock,day:()=>game?.S.day??1,get few(){return stage?.q.name==='low'},glow:c=>new T.MeshBasicMaterial({color:c})}
const civic=createCivic(public_),pictures=createCinema(public_),events=createEvents(public_)
// With a graphics context a modelled vehicle fills the group once it has loaded; the simple one below is for the bots.
const HALVES=HALF,garage_=[];let rides=null,made_=0
const twoWheels=m=>TWO.has(m)
function modelled(model,color){let g=grp();Object.assign(g.userData,{bike:twoWheels(model),integrity:100,model,color,half:HALVES[model]});garage_.push(g);return g}
for(const [m,c,x,y,z,a] of shown_){const g=modelled(m,c);g.position.set(x,y,z);g.rotation.y=a;g.userData.shown=true}
function motor(bike,color,model){
 model??=bike?made_%2?'scooter':'bike':['suv','sedan','taxi','suv','sedan'][made_%5];made_++
 if(live)return modelled(model,model==='taxi'&&color===0xe3dfce?0xd2d0c8:color)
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

function dent(g,power,end,at=null,nx=0,nz=0){
 let state=g.userData
 if(state.integrity<=0)return
 state.integrity=max(0,state.integrity-power)
 g.updateWorldMatrix(true,true)
 if(live){
 let h=state.half,p=at?g.worldToLocal(vec(at[0],at[1],at[2])):vec((rnd()-.5)*h[0],.6,h[1]*end*.96),q=vec(nx,0,nz).applyQuaternion(g.quaternion.clone().invert());if(!at)q.set(0,0,-end)
 state.body?.dent(p,q,power);state.body?.wear(1-state.integrity/100);console.log('Impact integrity '+Math.round(state.integrity));return
 }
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
 if(stage)Object.assign(s.uniforms,stage.U)
 s.vertexShader='varying vec3 weave;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n weave=position;')
 s.fragmentShader='varying vec3 weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float grain=fract(sin(dot(floor(weave*340.),vec3(1.39,7.7,2.53)))*167.9);
 diffuseColor.rgb*=.84+.21*grain+.07*sin(weave.y*127.+weave.x*27.+sin(weave.z*51.));`)
}
// Everyone in town. With a graphics context a skinned figure takes over from the simple jointed one below.
const crew=[];let extras=0
function human(hero=false,wear=null,who=null){
 if(live&&!hero){const g=grp(),body=grp(g),torso=grp(body);g.rig={body,torso,head:grp(torso),arms:[0,1].map(()=>{const a=grp(torso);a.elbow=grp(a);return a}),legs:[0,1].map(()=>{const a=grp(body);a.knee=grp(a);return a})};g.pose=()=>{};g.who=who;g.hero=false;g.tint=wear;g.serial=extras++;crew.push(g);return g}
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
 g.pose(0,0,false,false,false)
 if(live){g.who=who;g.hero=hero;g.tint=wear;g.serial=hero?0:extras++;crew.push(g)}
 return g
}


import heights from './elevation.json'
const base=document.createElement('canvas');base.width=3584;base.height=Math.round(3584*DEPTH/WIDTH)
const ctx=base.getContext('2d'),scale=base.width/WIDTH
function path(c,p){
 c.beginPath();for(let v of p)c.lineTo(...v)
}
// The sheet every map in the game is cut from: ground tinted by height and lit from the north-west, height lines every
// 40 m, the town, the lake and its roads by class. Drawn whole once, and again in close-up around whoever looks.
const INK={deep:'#17302b',lake:'#2c8493',shore:'#d9ecea',geru:'#9c2f24',gold:'#f0a52b',rice:'#f7f5ee'}
let relief_=null
function hills(){
 const R=heights.length-1,C=heights[0].length-1,cv=document.createElement('canvas');cv.width=C;cv.height=R;const c=cv.getContext('2d')
 const tones=[[-700,150,188,146],[-250,176,205,164],[0,203,219,184],[260,190,207,160],[480,203,205,163],[760,224,217,190]]
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
 const h=heights[j][i],dx=heights[j][i+1]-h,dz=heights[j+1][i]-h;let n=1;while(n<tones.length-1&&tones[n][0]<h)n++
 const a=tones[n-1],b=tones[n],t=clamp((h-a[0])/(b[0]-a[0]),0,1),light=clamp(1.02+(dx+dz)*.0135,.58,1.2)
 c.fillStyle='rgb('+[1,2,3].map(q=>Math.round(min(255,(a[q]+(b[q]-a[q])*t)*light))).join()+')';c.fillRect(i,j,1,1)
 }
 return cv
}
// Height lines through the cells between two corners of the ground.
function contours(c,x0,z0,x1,z1,step,px){
 const R=heights.length-1,C=heights[0].length-1,i0=max(0,Math.floor((x0-X0)/30)),i1=min(C,Math.ceil((x1-X0)/30)),j0=max(0,Math.floor((z0+4260)/30)),j1=min(R,Math.ceil((z1+4260)/30))
 for(const heavy of [0,1]){c.beginPath()
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const a=heights[j][i],b=heights[j][i+1],d=heights[j+1][i],e=heights[j+1][i+1],lo=min(a,b,d,e),hi=max(a,b,d,e)
 for(let l=Math.ceil(lo/step);l*step<hi;l++){if((l%5===0)!==!!heavy)continue;const v=l*step,q=[],x=X0+i*30,z=j*30-4260,cut=(m,n)=>(v-m)/(n-m)
 if(a<v!==b<v)q.push([x+30*cut(a,b),z]);if(b<v!==e<v)q.push([x+30,z+30*cut(b,e)]);if(d<v!==e<v)q.push([x+30*cut(d,e),z+30]);if(a<v!==d<v)q.push([x,z+30*cut(a,d)])
 for(let k=0;k+1<q.length;k+=2){c.moveTo(q[k][0],q[k][1]);c.lineTo(q[k+1][0],q[k+1][1])}}}
 c.strokeStyle=heavy?'#7a5a3870':'#7a5a383d';c.lineWidth=(heavy?1.5:1)*px;c.stroke()}
}
const bounds_=new Map(),boundsOf=p=>{let b=bounds_.get(p);if(!b){b=[1e9,1e9,-1e9,-1e9];const flat=typeof p[0]==='number';for(let i=0;i<p.length;i+=flat?2:1){const x=flat?p[i]:p[i][0],z=flat?p[i+1]:p[i][1];b[0]=min(b[0],x);b[1]=min(b[1],z);b[2]=max(b[2],x);b[3]=max(b[3],z)}bounds_.set(p,b)}return b}
// c is already set to metres; px is how many metres one pixel covers.
function sheet(c,x0,z0,x1,z1,px){
 relief_??=hills();const seen=p=>{const b=boundsOf(p);return b[2]>x0-20&&b[0]<x1+20&&b[3]>z0-20&&b[1]<z1+20},close=px<1.2
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(relief_,X0,-4260,relief_.width*30,relief_.height*30)
 for(let {p} of woods)if(seen(p)){path(c,p);c.fillStyle='#5f936452';c.fill()}
 if(live)contours(c,x0,z0,x1,z1,close?20:40,px)
 for(let t of tarns){path(c,t.shore);c.fillStyle=INK.lake;c.fill()}
 path(c,city.golf);c.fillStyle='#8fc07a';c.fill()
 c.lineJoin=c.lineCap='round'
 path(c,geo.lake);c.closePath();const g=c.createLinearGradient(-970,-1220,-20,-30);g.addColorStop(0,'#3c98a3');g.addColorStop(1,'#246f82');c.fillStyle=g;c.fill()
 c.save();c.clip();for(const [w,a] of [[70,'14'],[40,'1c'],[16,'2e']]){c.lineWidth=w;c.strokeStyle='#e6f6f3'+a;c.stroke()}c.restore();c.lineWidth=max(2.4,1.6*px);c.strokeStyle='#f1f7f0';c.stroke()
 for(let p of footprints)if(seen(p)){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle='#c08a74';c.fill();if(close){c.lineWidth=px;c.strokeStyle='#8d5744';c.stroke()}}
 path(c,stadium);c.fillStyle='#d3c691';c.fill()
 const kinds=w=>w<2?['#6f5b40','#6f5b40',0]:w<3?['#ffffff','#7b857a',1]:w<4?['#ffe39a','#9a7430',1]:[INK.gold,'#7c430d',1]
 for(let pass of [0,1])for(let [w,name,p] of city.roads){if(!seen(p))continue;const [top,edge,cased]=kinds(w);if(!pass&&!cased)continue
 path(c,p);const wide=max(w*2,(w<2?1.3:w<3?2:w<4?3:4.2)*px);if(!cased){c.setLineDash?.([5,4]);c.lineWidth=max(1.3,1.2*px)}else c.lineWidth=wide+(pass?0:max(1.6,2*px));c.strokeStyle=pass?top:edge;c.stroke();c.setLineDash?.([])}
}
function drawBase(){ctx.setTransform(scale,0,0,scale,-X0*scale,-Z0*scale);sheet(ctx,X0,Z0,X0+WIDTH,Z0+DEPTH,1/scale)}
drawBase()
let mx=-460,mz=-690,zoom=1,selected=null,waypoint=null,drag=null
// The same map on the glass of the telephone: any middle, any scale, the way that was chosen and who is where.
function chart(cv,o){
 if(!live)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height,k=o.k,X=x=>W/2+(x-o.x)*k,Y=z=>H/2+(z-o.z)*k,dot=(p,r,color,t)=>{c.beginPath();c.arc(X(p.x),Y(p.z),r,0,TAU);c.fillStyle=color;c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();if(t){c.font='700 19px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#12262bd9';c.strokeText(t,X(p.x),Y(p.z)-r-8);c.fillStyle='#fff';c.fillText(t,X(p.x),Y(p.z)-r-8)}}
 c.fillStyle='#9fbb98';c.fillRect(0,0,W,H);c.imageSmoothingEnabled=true;c.drawImage(base,X(X0),Y(Z0),WIDTH*k,DEPTH*k)
 const way=o.path||game.lead()?.path;if(way){c.lineJoin=c.lineCap='round';for(const [w,col] of [[13,'#ffffffcc'],[8,'#2f7fd6']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();for(const p of way)c.lineTo(X(p[0]),Y(p[1]));c.stroke()}}
 if(earth_&&game.on)for(const I of earth_.open())if(I.shut.length&&earth_.byId[I.site])dot(earth_.byId[I.site],9,'#e0523a','Shut')
 const taken=[];for(const t of SITES){const x=X(t.x),y=Y(t.z);if(x<20||x>W-20||y<30||y>H-10||k<.12&&!t.star||taken.some(q=>hypot(q[0]-x,(q[1]-y)*2.5)<120))continue;taken.push([x,y]);dot(t,5,'#8c2f39',t.name)}
 for(const v of o.cars||[])dot(v,8,'#d99a2b',k>.4?v.name:'');for(const p of o.folk||[])dot(p,8,'#2f9467',k>.7?p.name.split(' ')[0]:'');if(waypoint)dot(waypoint,11,'#ffbc5b');if(o.at)dot(o.at,12,'#c13b36',o.at.name)
 c.save();c.translate(X(avatar.x),Y(avatar.z));c.rotate(yaw);c.scale(17,17);path(c,[[0,-1.21],[.79,1],[0,.61],[-.79,1]]);c.closePath();c.lineWidth=.3;c.strokeStyle='#fff';c.stroke();c.fillStyle='#1f6fd0';c.fill();c.restore()
}
// Places worth knowing on the small map: shops, pumps, the hospital, homes and friends. Sorted once a second.
let mini_=1.85,poi_=[],poiAt=-9
function poiNear(){
 if(clock-poiAt<1)return poi_;poiAt=clock;const R=170,out=[],on=(x,z)=>hypot(x-avatar.x,z-avatar.z)<R
 for(const r of rooms){const D=r.door;if(!D)continue;const x=D[0]??D.x,z=D[1]??D.z;if(!on(x,z))continue;const st=r.store,k=st.home?'home':st.layout==='hospital'||st.kind==='hospital'||/hospital/i.test(st.name||'')?'cross':'shop';out.push({x,z,k})}
 if(on(PUMP.x,PUMP.z))out.push({x:PUMP.x,z:PUMP.z,k:'fuel'})
 for(const o of SITES)if(/hospital/i.test(o.name)&&on(o.x,o.z))out.push({x:o.x,z:o.z,k:'cross'})
 if(game.on)for(const f of game.S.fleet)for(const v of vehicles)if(v.userData.vid===f.vid&&v!==ride&&on(v.position.x,v.position.z))out.push({x:v.position.x,z:v.position.z,k:'own'})
 return poi_=out
}
let tile_=null
const TILE=620
function closeUp(){
 if(!tile_){const cv=document.createElement('canvas');cv.width=cv.height=1240;tile_={cv,x:1e9,z:1e9}}
 if(hypot(tile_.x-avatar.x,tile_.z-avatar.z)>110){const c=tile_.cv.getContext('2d'),q=1240/TILE;tile_.x=avatar.x;tile_.z=avatar.z;const x=avatar.x-TILE/2,z=avatar.z-TILE/2;c.setTransform(q,0,0,q,-x*q,-z*q);sheet(c,x,z,x+TILE,z+TILE,1/q)}
 return tile_
}
function drawMini(){
 if(!live)return;const cv=$('mini'),c=cv.getContext('2d'),W=cv.width,H=cv.height,CX=W/2,CY=H/2,A=W*.462,B=A,k=mini_+=((ride?1.45:2.35)-mini_)*.12
 const ring=()=>{c.beginPath();c.arc(CX,CY,A,0,TAU)}
 const oy=B*.2,cs=cos(yaw),sn=sin(yaw),at=(x,z)=>{const u=(x-avatar.x)*k,v=(z-avatar.z)*k;return [u*cs+v*sn,v*cs-u*sn+oy]},within=(u,v,m=0)=>hypot(u,v)<A-m
 const rim=(u,v,m)=>{if(within(u,v,m))return [u,v,false];let lo=0,hi=1;for(let i=0;i<9;i++){const t=(lo+hi)/2;if(within(u*t,oy+(v-oy)*t,m))lo=t;else hi=t}return [u*lo,oy+(v-oy)*lo,true]}
 const dot=(u,v,r,col,edge='#fff')=>{c.beginPath();c.arc(CX+u,CY+v,r,0,TAU);c.fillStyle=col;c.fill();if(edge){c.lineWidth=2.4;c.strokeStyle=edge;c.stroke()}},mark=(t,u,v,size,col)=>{c.font='600 '+size+'px Khand,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,CX+u,CY+v+size*.06)}
 c.clearRect(0,0,W,H);c.save();ring();c.fillStyle='#8fb08a';c.fill();c.clip()
 c.save();c.translate(CX,CY+oy);c.rotate(-yaw);c.scale(k,k);c.translate(-avatar.x,-avatar.z);const t=closeUp();c.drawImage(t.cv,t.x-TILE/2,t.z-TILE/2,TILE,TILE)
 if(game.on)for(const o of game.holdings.outlines()){const s=sites_.byId[o.plot];if(hypot(s.x-avatar.x,s.z-avatar.z)>260)continue;c.fillStyle=o.mine?'#f0a52b':'#8d8f86';c.beginPath();for(const r of o.rooms){[[r.u,r.v],[r.u+r.w,r.v],[r.u+r.w,r.v+r.d],[r.u,r.v+r.d]].forEach(([u,v],i)=>{const [x,z]=s.f.out(u,v);c[i?'lineTo':'moveTo'](x,z)});c.closePath()}c.fill()}
 if(night.value>.02){c.fillStyle='rgba(10,26,48,'+(.62*night.value).toFixed(2)+')';c.fillRect(avatar.x-400,avatar.z-400,800,800)}
 if(law.stars){c.beginPath();c.arc(law.state.last.x,law.state.last.z,26+law.state.hide*1.6,0,TAU);c.fillStyle='#d2342a3a';c.fill()}
 const guide=game.lead();c.lineJoin=c.lineCap='round'
 if(guide?.path)for(const [w,col] of [[11,'#ffffffe0'],[7,INK.geru]]){c.strokeStyle=col;c.lineWidth=w/k;c.beginPath();for(const p of guide.path)c.lineTo(p[0],p[1]);c.stroke()}
 if(earth_&&game.on)for(const I of earth_.open())if(I.shut.length&&earth_.byId[I.site]){const s=earth_.byId[I.site],a=game.net.nodes[s.e.a],b=game.net.nodes[s.e.b];c.strokeStyle='#d2342a';c.lineWidth=6/k;c.setLineDash?.([6/k,5/k]);c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z);c.stroke();c.setLineDash?.([])}
 c.restore()
 const G={shop:[INK.deep,'S'],home:['#2f7d4f','H'],cross:['#d2342a','+'],fuel:['#b5640c','F'],own:[INK.deep,'V']};for(const p of poiNear()){const [u,v]=at(p.x,p.z);if(!within(u,v,8))continue;dot(u,v,12,G[p.k][0]);mark(G[p.k][1],u,v,17,'#fff')}
 for(const f of game.friends()){const [u,v]=at(f.x,f.z);dot(u,v,8,settings.opt.safe?'#7a4fd0':'#2fa35f')}
 for(const p of law.blips()){const [u,v]=at(p.x,p.z);dot(u,v,p.car?10:7,law.stars&&(clock*3+p.x)%1<.5?'#ff3b30':'#2f6fe0')}
 for(const v of vehicles)if(v!==ride){const [u,w]=at(v.position.x,v.position.z);if(within(u,w))dot(u,w,6,INK.gold,INK.deep)}
 for(const m of game.markers()){const [u,v,out]=rim(...at(m.x,m.z),17);dot(u,v,out?11:13,m.color);if(m.text)mark(m.text,u,v,20,'#17211f')}
 if(waypoint){const [u,v]=rim(...at(waypoint.x,waypoint.z),17);dot(u,v,12,INK.geru)}
 // Which way you look, and you.
 const beam=c.createRadialGradient(CX,CY+oy,8,CX,CY+oy,B*.9);beam.addColorStop(0,'#ffffff70');beam.addColorStop(1,'#ffffff00');c.beginPath();c.moveTo(CX,CY+oy);c.arc(CX,CY+oy,B*.9,-PI/2-.42,-PI/2+.42);c.fillStyle=beam;c.fill()
 c.save();c.translate(CX,CY+oy);if(ride)c.rotate(delta(yaw,heading));c.scale(19,19);path(c,[[0,-1.25],[.86,1],[0,.55],[-.86,1]]);c.closePath();c.lineJoin='round';c.lineWidth=.34;c.strokeStyle='#fff';c.stroke();c.fillStyle=INK.deep;c.fill();c.restore()
 c.restore()
 for(const [w,col] of [[14,INK.deep],[6,INK.rice]]){ring();c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 // North slides round the rim.
 {const [u,v]=rim(sn*-A*3,oy-cs*A*3,2);dot(u,v,14,INK.rice,INK.deep);mark('N',u,v,20,INK.geru)}
}
function drawMap(big=false){
 if(!big)return drawMini()
 let cv=$('map'),dpr=min(2,devicePixelRatio);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr
 let c=cv.getContext('2d'),W=cv.width,H=cv.height,k=H*zoom/4350,cx=mx,cz=mz
 let X=x=>W/2+(x-cx)*k,Y=z=>H/2+(z-cz)*k
 c.fillStyle='#9fbb98';c.fillRect(0,0,W,H)
 if(k>.55&&live){c.save();c.setTransform(k,0,0,k,W/2-cx*k,H/2-cz*k);sheet(c,cx-W/2/k,cz-H/2/k,cx+W/2/k,cz+H/2/k,1/k);c.restore()}else c.drawImage(base,X(X0),Y(Z0),WIDTH*k,DEPTH*k)
 if(night.value>.02){c.fillStyle='rgba(10,26,48,'+(.5*night.value).toFixed(2)+')';c.fillRect(0,0,W,H)}
 if(game.on&&k>.5)for(const o of game.holdings.outlines()){const s=sites_.byId[o.plot];c.fillStyle=o.mine?'#d9a441':'#8d8f86';c.beginPath();for(const r of o.rooms){[[r.u,r.v],[r.u+r.w,r.v],[r.u+r.w,r.v+r.d],[r.u,r.v+r.d]].forEach(([u,v],i)=>{const [x,z]=s.f.out(u,v);c[i?'lineTo':'moveTo'](X(x),Y(z))});c.closePath()}c.fill()}
 let dot=(x,z,r,color)=>{c.beginPath();c.arc(X(x),Y(z),r,0,TAU);c.fillStyle=color;c.fill()}
 function label(t,x,y,size,color,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.textAlign='center';c.textBaseline='middle';c.font='600 '+size*1.12+'px Khand,sans-serif';c.strokeStyle='#f7f9f1e8';c.lineWidth=size*.26;c.lineJoin='round';c.strokeText(t,0,0);c.fillStyle=color;c.fillText(t,0,0);c.restore()
 }
 if(big){
 let bounds=[]
 function word(t,x,z,size=2.65,color='#1d3330',angle=0){
 let a=X(x),b=Y(z),r=size*H/100,w=t.length*r*.29,h=r*.72
 if(a<0||a>W||b<0||b>H||bounds.some(([u,v,i,j])=>abs(u-a)<w+i&&abs(v-b)<h+j))return
 bounds.push([a,b,w,h]);label(t,a,b,r,color,angle)
 }
 word('Tallital',-58,111,4.2,INK.geru);word('Mallital',-995,-1432,4.2,INK.geru)
 word('Naini Lake',-458,-786,3.3,'#0f4f5d',.84)
 label('Mall Road',X(-80),Y(-730),H*.027,'#5b3a10',.98);label('Thandi Sadak',X(-780),Y(-573),H*.027,'#5b3a10',.67)
 for(let [t,x,z] of DISTRICTS)if(!/llital/.test(t)&&(zoom>.9||/Khurpatal|Jeolikote|Naina Peak|Kailakhan/.test(t)))word(t.replace(/\b[a-z]/g,m=>m.toUpperCase()),x,z,3.4,INK.geru)
 for(let t of SITES)if(zoom>1.4||t.star)word(t.name,t.x,t.z,2.55)
 for(const [list,letter,color] of [[outings.stops.map(s=>s.pole),'B','#2f6f9a'],[outings.piers.map(p=>p.end),'⛵','#a12d23'],[homes.homes.map(h=>({x:h.r.door[0],z:h.r.door[1]})),'H','#6b5a2a']])for(const p of list){const r=H*.011;c.fillStyle=color;c.fillRect(X(p.x)-r,Y(p.z)-r,r*2,r*2);c.font='600 '+r*1.7+'px Khand,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(letter,X(p.x),Y(p.z)+r*.1)}
 c.strokeStyle=INK.geru;c.lineWidth=2.5;path(c,city.cable.map(p=>[X(p[0]),Y(p[1])]));c.stroke()
 for(let [t,x,z] of city.places){
 if(SITES.some(o=>o.name===t||hypot(o.x-x,o.z-z)<45))continue
 if(['Mallital','Tallital','Nainital'].includes(t))continue
 if(!/Naini Peak|Eco Cave|Zoo|Raj Bhavan$|Sherwood|Snow View$|Dorthy Seat|Sukha Tal|Land's End|Birla Vidya|Kumaun University|Bada Bazar|Naina Devi|New Bus Station|Boat House Club|Capitol Cinema|Stadium/.test(t)&&zoom<3)continue
 word(t==='Dorthy Seat'?'Tiffin Top':t,x,z,2.55)
 }
 if(zoom>=3)for(let [w,n,p] of city.roads)if(n)word(n,...p[p.length>>1],2.35,'#6b430f')
 let meters=zoom<2?500:zoom<6?200:50
 c.fillStyle=INK.deep;c.fillRect(W-16*H/100-meters*k,H*.965,meters*k,2*dpr)
 label(meters+' m',W-H*.16-meters*k*.5,H*.94,H*.027,INK.deep)
 label('↑ N',W-H*.245,H*.09,H*.036,INK.deep)
 }
 for(const p of law.blips()){const hot=law.stars&&(clock*3+p.x)%1<.5;dot(p.x,p.z,p.car?H*.007:H*.005,hot?'#ff3b30':'#2f6fe0')}
 for(let v of vehicles)if(v!==ride)dot(v.position.x,v.position.z,H*.006,'#b5640c')
 let guide=game.lead()
 if(earth_&&game.on)for(const I of earth_.open())if(I.shut.length&&earth_.byId[I.site]){const s=earth_.byId[I.site],a=game.net.nodes[s.e.a],b=game.net.nodes[s.e.b];c.strokeStyle='#e0523a';c.lineWidth=big?H*.006:6;c.setLineDash?.([6,5]);c.beginPath();c.moveTo(X(a.x),Y(a.z));c.lineTo(X(b.x),Y(b.z));c.stroke();c.setLineDash?.([]);dot(s.x,s.z,big?H*.012:8,'#e0523a');label('!',X(s.x),Y(s.z),big?H*.02:14,'#fff')}
 if(guide?.path){
 c.lineJoin=c.lineCap='round';for(const [w,col] of [[.0095,'#fff'],[.006,INK.geru]]){c.lineWidth=H*w;c.strokeStyle=col;c.beginPath();for(let p of guide.path)c.lineTo(X(p[0]),Y(p[1]));c.stroke()}
 }
 if(big)for(const m of game.S.marks||[]){dot(m.x,m.z,H*.008,'#f2d497');label('★ '+m.name,X(m.x),Y(m.z)-H*.024,H*.023,'#5b3a10')}
 for(let m of game.markers()){dot(m.x,m.z,big?H*.013:9,m.color);if(m.text)label(m.text,X(m.x),Y(m.z),big?H*.024:17,'#1c2529');if(big&&m.label)label(m.label,X(m.x),Y(m.z)-H*.032,H*.026,'#5b3a10')}
 let target=big?selected||waypoint:waypoint
 if(target){
 let x=X(target.x),z=Y(target.z),r=big?H*.013:9
 c.strokeStyle=INK.geru;c.lineWidth=3;c.setLineDash([6,7]);if(!guide?.path||target!==waypoint){c.beginPath();c.moveTo(X(avatar.x),Y(avatar.z));c.lineTo(x,z);c.stroke()}c.setLineDash([])
 dot(target.x,target.z,r,INK.geru)
 }
 let size=big?H*.019:22
 c.save();c.translate(X(avatar.x),Y(avatar.z));c.rotate(yaw);c.scale(size,size)
 path(c,[[0,-1.21],[.79,1],[0,.61],[-.79,1]]);c.closePath();c.lineWidth=.34;c.strokeStyle='#fff';c.stroke();c.fillStyle=INK.deep;c.fill();c.restore()
}
$('map').onpointerdown=e=>{drag={x:e.clientX,z:e.clientY,mx,mz};try{e.target.setPointerCapture(e.pointerId)}catch{}}
$('map').onpointermove=e=>{if(drag){mx=clamp(drag.mx-(e.clientX-drag.x)*4350/innerHeight/zoom,-3900,3000);mz=clamp(drag.mz-(e.clientY-drag.z)*4350/innerHeight/zoom,-4110,4460);drawMap(true)}}
$('map').onpointerup=e=>{
 if(drag&&hypot(e.clientX-drag.x,e.clientY-drag.z)<6){
 let x=mx+(e.clientX-innerWidth/2)*4350/innerHeight/zoom,z=mz+(e.clientY-innerHeight/2)*4350/innerHeight/zoom
 if(valid(x,z)){selected={x,z};$('pin').hidden=false;pinned();drawMap(true)}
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

const buses={},settings=createSettings({$,storage:localStorage,needs:v=>{if(typeof game==='undefined'||!game.on)return false;if(v!=null)game.S.needs.on=v;return game.S.needs.on},onchange(opt,vol){for(const k in buses)if(buses[k])buses[k].gain.value=vol[k];if(stage)stage.noflash=!!opt.noflash}})
let told_=0;function caption(k){if(!settings.opt.captions||!CAPTION[k])return;$('captions').textContent='['+CAPTION[k]+']';$('captions').hidden=false;told_=2.4}
// A short figure of our own: four notes rising, one falling back, like a bell heard over water.
function motif(){[[294,0],[370,.42],[440,.84],[587,1.4],[494,2.2]].forEach(([f,t])=>{for(const [m,g] of [[1,.09],[2,.028],[2.99,.012]]){const o=ac.createOscillator(),v=ac.createGain(),at=ac.currentTime+.15+t;o.frequency.value=f*m;v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(g,at+.02);v.gain.exponentialRampToValueAtTime(.0001,at+2.6/m);o.connect(v);v.connect(master);o.start(at);o.stop(at+2.8)}})}
let ac,engine,vol,master,rainGain,sound=null,air_=null
const prefs={volume:+(localStorage.volume||.8),look:+(localStorage.look||1),invert:localStorage.invert==='1'}
function audio(){
 if(!ac){ac=new AudioContext();engine=ac.createOscillator();engine.type='triangle';vol=ac.createGain();vol.gain.value=0;master=ac.createGain();master.gain.value=prefs.volume;master.connect(ac.destination);engine.connect(vol);vol.connect(master);engine.start()
 let b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=b.getChannelData(0),src=ac.createBufferSource(),low=ac.createBiquadFilter();for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 low.type='lowpass';low.frequency.value=2100;rainGain=ac.createGain();rainGain.gain.value=0;src.buffer=b;src.loop=true;src.connect(low);low.connect(rainGain);rainGain.connect(master);src.start()
 if(live){air_=ac.createBiquadFilter();air_.type='lowpass';air_.frequency.value=18000;const g=ac.createGain();air_.connect(g);buses.around=ac.createGain();buses.vehicles=ac.createGain();buses.radio=ac.createGain();for(const k in buses){buses[k].gain.value=settings.vol[k];buses[k].connect(master)}g.connect(buses.around);air_.level=g.gain;sound=createSound(ac,master,air_,buses.vehicles);for(const k of ['horn','crash','gun','thunder','door','splash']){const f=sound[k];if(f)sound[k]=(...a)=>{if(!(a.find(v=>typeof v==='number')<.05))caption(k);return f.apply(sound,a)}}if(screen==='start')motif();stage.climate.thunder=k=>{if(game.on&&!game.locked)sound.thunder(k)}}}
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
// Help with the controls, given when it is of use and in the words of the screen or keyboard in hand.
const TOUCH={KeyB:'The backpack button',KeyF:'The yellow door button',Space:'The brake button',KeyL:'The word Lamps under the dial',KeyM:'a tap on the round map',KeyP:'The phone button'}
let begunAt=null,helped=0
function help(){
 begunAt??=clock;const S=game.S,desk_=document.body.classList.contains('desk'),k=c=>desk_?keyName(settings.keys.at(c)):TOUCH[c]
 if(notice>0)return;const h=hint(S,{fresh:clock-begunAt,near:!ride&&!!nearby(),riding:!!ride,v:abs(speed),hour:S.hour,rain:S.weather==='rain'||S.weather==='storm',food:S.needs.on?S.needs.food:100,rest:S.needs.on?S.needs.rest:100,stars:law.stars,
  unread:game.unread(),busy:wet||game.talking||game.phone.open||game.calls.busy||wheel.on||!!flight||aboard()||filming()},clock,helped||-Infinity)
 if(h){helped=clock;toast(h[2](k),6)}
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
let sidearm=null
const player=human(true,null,'hero'),gun=grp(player)
round(gun,charcoal,.155,1.403,-.825,.055,.078,.297);box(gun,charcoal,.155,1.327,-.749,.053,.134,.085)
let muzzle=ball(gun,new T.MeshBasicMaterial({color:0xffcc66}),.155,1.4,-1.04,.09,.08,.18)
const car=motor(false,0xe3dfce,'taxi'),bike=motor(true,0x993021,'scooter'),vehicles=[car,bike]
let avatar={x:-71.6,z:-44.3},yaw=-2.09,pitch=.052,phase=0,clock=0,ride=null,speed=0,heading=0,health=100,wet=false,air=0,vy=0,stamina=100,winded=false,sprint=false,pushX=0,pushZ=0,aim=0,cool=0,immunity=0,stun=0,flash=0,screen='hud',fps=0
let joy={x:0,y:0},fire={x:0,y:0},keys={},touch={},lookTimer=0
const kindOf=g=>specOf(g.userData.model,g.userData.bike) // how it drives; a bus has figures of its own
function park(g,x,z,a){
 if(g.userData.integrity==null||!live){g.position.set(x,floorY(x,z),z);g.rotation.y=-a;return}
 // All wheels on the ground, whatever the slope. A motorcycle rests on its side stand.
 let q=stance(kindOf(g),x,z,a,floorY),d=g.userData.down;g.position.set(x,q.y+(d?abs(sin(d.roll))*.16:0),z);g.rotation.order='YXZ';g.rotation.set(q.pitch,-a,d?d.roll:q.roll+(g.userData.bike&&!g.userData.ridden?.15:0))
}
// Clear ground beside the road, as near as possible, for a car that has to be put somewhere.
// Level enough to leave a car on comes first; on a hillside with none of that near, the least that will take one.
function bay(x,z){
 for(const tilt of [.09,.2,9])for(let r=4;r<(tilt>1?46:64);r+=2)for(let i=0;i<16;i++){const px=x+cos(i*TAU/16)*r,pz=z+sin(i*TAU/16)*r;for(let k=0;k<4;k++){const a=k*PI/4,s=sin(a),c=cos(a);if(tilt<1&&(abs(floorY(px+s*2,pz-c*2)-floorY(px-s*2,pz+c*2))>tilt*4||abs(floorY(px+c,pz+s)-floorY(px-c,pz-s))>tilt*2))continue
  if([-2,0,2].every(t=>{const u=px+s*t,v=pz-c*t;return !obstacle(u,v,1.05,true)&&!inside(u,v)&&roadAt(u,v).gap>1.2&&!vehicleAt(u,v,1.2)}))return [px,pz,a]}}
 return null
}
function depot(){park(car,-74.7,-42.15,-1.5);park(bike,-68.1,-42.26,1.62)}
depot()
// The cockpit of a vehicle keeps its warmth while the engine cools with nobody in it.
const cab=v=>{const D=v.userData.cab??=cockpit();if(D.away!=null&&clock-D.away>1){D.heat=14+(D.heat-14)*Math.exp(-(clock-D.away)*.008);D.was=undefined;unbelt(D)}return D}
const lamps_=()=>{const k=nextLamps(cab(ride));toast('Lamps: '+(k==='auto'?'by themselves':k),1.6)},signal_=k=>{signal(cab(ride),k);tone(520,.03,480)}
const cond=v=>v.userData.c??=condition(v.userData.vid??='s'+(++street),v.userData.model||(v.userData.bike?'scooter':'taxi'));let street=0
for(let [i,s] of [146,390,730,1060,1320,1512,1655,1912,2270,2670,3130,3340].entries()){
 let isBike=i%2===0||forest(s),p=null
 // Park on the verge, clear of the traffic lane. Try nearby bays when a wall is in the way.
 for(let k=0;k<30&&!p;k++){let q=at(s+k*2,wide(s)+(isBike?.62:.4)),r=isBike?.5:.98;if(![-1.8,0,1.8].some(t=>{let x=q.x+sin(q.a)*t,z=q.z-cos(q.a)*t;return inside(x,z)||obstacle(x,z,r,true)}))p=q}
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
vehicles.forEach((v,i)=>v.userData.vid='v'+i)
// ---- the people of the town
const SIZE=stage?stage.q.people:16,seats=[...grounds.seats,...front.seats],swift=[]
const town=createLife({driveway:(x,z)=>hypot(x-PUMP.x,z-PUMP.z)<9,floorY,roadAt,obstacle,inside,roomAt,valid,near,at,wide,human:()=>human(),park,fall,vehicleAt,density,hidden,seats,fronts,
 net:()=>game.net,avatar:()=>avatar,ride:()=>ride,hour:()=>game.on?game.S.hour:10,weather:()=>game.on?game.S.weather:'clear',
 market:(x,z)=>events.crowd(x,z)||BAZAARS.some(([u,v,R])=>hypot(x-u,z-v)<R),sight:p=>SITES.some(s=>s.star&&dist(s,p)<90),moving:()=>swift,shops:()=>counters??=openShops(),act,
 bustle:(p,lake)=>bustle(lake?'lake':BAZAARS.some(([u,v,R])=>hypot(p.x-u,p.z-v)<R)?'market':'street',game.on?game.S.hour:10,game.on?game.S.day:1),draw:p=>events.draw(p),
 say:(p,...a)=>voices?.say(p,...a)},SIZE),crowd=town.folk
let rescue_=null
const rescue=()=>rescue_??=createRescue({...public_,G:ambulance,roads:roads_,net:()=>game.net,base:()=>({x:civic.hospital.door[0],z:civic.hospital.door[1]}),saved:t=>game.saved(t)})
let counters=null;const drivers_=new Map()
// Shops and stalls people can walk up to, with the way in for the ones behind a door.
function openShops(){return game.shops.map(p=>{const r=p.room;return {get open(){return r.open},x:r.front[0],z:r.front[1],face:atan2(r.keeper[0]-r.front[0],r.front[1]-r.keeper[1]),keeper:{x:p.x,z:p.z},path:r.stall?null:[r.door,r.threshold,r.inside],by:0,shop:p}})}
// Whether a place is out of the player's sight: outside the picture, behind a wall or over the brow of a hill.
function hidden(x,z){
 const c=cam.position,dx=x-c.x,dz=z-c.z,d=hypot(dx,dz);if(abs(delta(yaw,atan2(dx,-dz)))>Math.atan(Math.tan(cam.fov*PI/360)*cam.aspect)+.2)return true
 if(d<10)return false;const top=floorY(x,z)+1.7
 for(const e of [-.45,.45]){let shut=false;for(let t=3;t<d-.7&&!shut;t+=1.1){const u=c.x+dx*t/d-dz/d*e,v=c.z+dz*t/d+dx/d*e,y=mix(c.y,top,t/d)-floorY(u,v);shut=y<0||y<14&&!!obstacle(u,v,.02,false,y)}if(!shut)return false}
 return true
}
// What the body does for what the person is doing.
function act(p){
 const a=p.g.actor;if(!a)return;const m=a.mood,cower=p.panic>0&&p.cower>0
 m.sit=!!p.sit;m.person=p;m.still=!!p.plan.length;m.pose=p.hold>0?'stand':cower?'cower':p.clip==='photo'||p.clip==='buy'?'listen':p.clip;m.hands=p.hands||(p.hold>0?'up':cower?'cover':p.clip==='photo'?'photo':null)
 if(p.role==='police'){ // pistol or lathi, whichever the moment calls for
  const k=p.arms??=(()=>{const s=pistol(),c=lathi();for(const o of [s.g,c])a.attach(o,'hand_r',SEAT.off,SEAT.rot);s.flash.visible=false;return {s,c}})();m.aim=!!p.gun&&!p.climb;m.aimPitch=0;k.s.g.visible=m.aim;k.c.visible=!m.aim&&(p.duty==='chase'||p.duty==='beat'&&p.i%2===0)&&!p.climb;k.s.flash.visible=(p.flash=max(0,(p.flash||0)-1/60))>0
 }
 if(p.nudge){p.nudge=false;a.play('hit',{part:true,rate:1.3})}if(p.wave){p.wave=false;a.play('greet',{part:true})}if(p.clip==='use'){p.clip=null;a.play('use',{part:true})}
}
function busBody(){
 let g=grp(),c=0xd9d4c4;for(let [k,...a] of [[c,0,1.65,0,2.3,2.2,7.6],[0x2f6b52,0,.95,0,2.34,.62,7.64],[0x22323a,0,2.05,0,2.36,.78,6.7],[0x22323a,0,2,-3.79,2.05,1.05,.1],[0xf3e6be,0,2.72,-3.8,1.6,.26,.12],[charcoal,0,.5,0,2.2,.3,7.3],[0xfff5d6,-.8,.95,-3.83,.4,.24,.08],[0xfff5d6,.8,.95,-3.83,.4,.24,.08],[0xc32118,-.85,1,3.83,.35,.3,.08],[0xc32118,.85,1,3.83,.35,.3,.08],[0x9aa09b,0,2.85,.8,1.9,.2,4.6]])box(g,k,...a)
 for(let s of [-1,1])for(let z of [-2.4,2.3])wheels(g,s*.98,z,.48,.3)
 blob(g,1.5,4.1);g.userData.integrity=100;g.userData.half=[1.2,3.85];return weld(g)
}
// ---- traffic: hill taxis, family cars, two-wheelers and the state bus
const FLEET=[['taxi',0xe3dfce],['suv',0xeae4d2],['scooter',0x8a2f28],['erick',0x1f5a3a],['taxi',0xe3dfce],['bike',0x20242c],['bus',0xe2ddcc],['pickup',0xd8c48c],['suv',0x33566f],['sedan',0xd9dad6],['scooter',0x2f5f86],['taxi',0xe3dfce],['erick',0x8a2f28],['bike',0x1d3a2c],['sedan',0x656c7d],['suv',0xf0efe9],['scooter',0xe8e4da],['bus',0xe2ddcc],['sedan',0x7b3028],['taxi',0xe3dfce],['bike',0x7a1f1c],['suv',0x2b2e33],['sedan',0xa9b4b2],['scooter',0x3a3d44],['suv',0x8f9b8c]]
function recruit(spec){
 const [model,color]=spec
 const two=twoWheels(model),g=model==='bus'?live?modelled('bus',color):busBody():motor(two,color,model);g.roams=true;g.need=model==='bus'?3:two?2.1:2.2;g.v=0;g.face=0;g.wait=0;g.visible=false;g.stops=['taxi','bus','erick'].includes(model);g.spec=spec;return g
}
// The newer models drive about too; the bots keep the town they know.
const NEWER={5:['cruiser',0x4a0f14],8:['himadri',0x1d2c40],9:['naina',0xa3231c],14:['ridge',0x4c5a34],20:['racer',0xa8161a],21:['kingfisher',0x12627e],22:['naina',0xd9dad6]}
const traffic=(live?FLEET.map((f,i)=>NEWER[i]||f):FLEET.filter(f=>!['bike','erick','pickup'].includes(f[0]))).slice(0,stage?stage.q.cars:9).map(recruit),halfOf=g=>g.userData.half||(g.userData.bike?[.35,1]:[.96,2.14])
const service_=recruit(['bus',0x2f6f9a]);service_.service=true;traffic.push(service_)
const ambulance=recruit([live?'suv':'suv',0xf6f6f2]);ambulance.service=true;traffic.push(ambulance)
{const b=(...a)=>{const m=box(ambulance,...a);m.userData.keep=true;return m};b(0xf6f6f2,0,1.98,.35,1.36,.30,1.9);b(0xc9302a,0,2.0,.35,1.38,.09,1.92);b(0xc9302a,0,1.02,.2,1.86,.07,2.9);ambulance.lights=[-1,1].map(e=>{const m=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x401010}));m.position.set(e*.34,1.9,-.62);m.scale.set(.34,.12,.2);m.userData.keep=true;ambulance.add(m);return m})}
weather_roads([...SCHOOLS.map(s=>s.road),[-1005,-1262],[-60,60],[-330,-930]],[])
// What the road does to the vehicle, its tyres and whoever sits in it.
let knockIn=0
function knocks(dt){
 knockIn-=dt;const k=body.knock||0;if(k<1.5||knockIn>0||abs(speed)<2.2||body.air>.2)return
 knockIn=.11;const q=clamp((k-1)/3.2,0,1)*clamp(abs(speed)/9,.35,1.25);sound?.thump(q);if(!settings.opt.calm)shake=max(shake,q*.16);controls?.rumble(q*.35)
 if(q>.55){const C=cond(ride);C.tyres=max(0,(C.tyres??1)-.0012*q)}
 if(fx&&live&&(game.S.weather==='rain'||game.S.weather==='storm'))for(let i=0;i<5;i++)fx.puff(body.x+(rnd()-.5)*1.6,body.y+.1,body.z+(rnd()-.5)*1.6,{vx:body.vx*.4,vz:body.vz*.4,tint:[.42,.40,.36],from:.05,to:.5,life:.5,rise:1.1,alpha:.35})
}
const roads_=createTraffic({pace:(x,z)=>wear_?.pace(x,z)??null,barriers:()=>earth_?earth_.things():[],park,floorY,inside,valid,hidden,vehicleAt,halfOf,live,net:()=>game.net,avatar:()=>avatar,ride:()=>ride,speed:()=>speed,wet:()=>wet||aboard(),parked:()=>vehicles,folk:()=>crowd,grip:()=>game.grip,aside:(p,g)=>town.aside(p,g),hour:()=>game.on?game.S.hour:10,weather:()=>game.on?game.S.weather:'clear',
 horn(g,k=1){const d=dist(g.position,avatar);if(d<80)sound?.horn(g.userData.model,k*clamp(1.1-d/75),d)},shout(g){const w=drivers_.get(g);if(w)voices?.say({g:w},LINES.road[rnd()*LINES.road.length|0])}},traffic,stage?stage.q.cars:9)
// ---- the police
const cruisers=Array.from({length:stage?{low:2,medium:3,high:4,ultra:5,cinematic:5}[stage.q.name]:2},()=>{const g=motor(false,0xf1efe8,live?'police':'suv');g.visible=false;g.userData.police=true;return g}),fleets=[vehicles,traffic,cruisers]
// The nearest place to stand beside the carriageway, so nobody on duty holds up the road.
function verge(x,z){
 const h=floorY(x,z);for(let r=0;r<11;r+=.5)for(let i=0;i<(r?20:1);i++){const a=x+r*cos(i*TAU/20),b=z+r*sin(i*TAU/20),q=roadAt(a,b);if((q.segment?.w<2||q.gap>.55)&&valid(a,b)&&!inside(a,b)&&!roomAt(a,b)&&!obstacle(a,b,.42)&&abs(floorY(a,b)-h)<1.2)return {x:a,z:b}}
 return safe(x,z,false)
}
const law=createPolice({town,floorY,obstacle,roomAt,safe,hidden,vehicleAt,human:who=>human(false,0xb09a63,who),cruiser:()=>cruisers.find(g=>!g.given&&(g.given=true)),posts:data.beats,verge,step(p,c,side){const b=c.g.userData.body,k=side>0?0:1;if(!b||!p.g.actor)return;let q=swings.get(c.g);if(!q)swings.set(c.g,q=swingers(b));q.open(k,.85);const y=floorY(p.x,p.z)-c.g.position.y,m=climbing(b,side,{build:buildOf(p.g.actor),ground:0,out:true,quick:1.15});m.pose.off=[m.far.x,0,m.far.z];p.climb={m,t:0};void y},
 env:{floorY,contact},
 net:()=>game.net,avatar:()=>avatar,ride:()=>ride,speed:()=>speed,heading:()=>ride?heading:yaw,vel:()=>ride?rideV:{x:pushX,z:pushZ},pace:()=>hypot(pushX,pushZ),wet:()=>wet,aiming:()=>aim>0&&!ride,alive:()=>health>0&&!stun&&!tumble,indoors:()=>aboard(),grip:()=>game.grip,pardon:()=>sandbox||!game.on||game.talking,
 vehicles:()=>fleets.flat(),say:(p,...a)=>voices?.say(p,...a),notice:k=>toast({police:'The police are after you',lost:'You lost the police'}[k],3),alert:n=>{tone(620,.12,880);controls?.rumble(.3)},
 // An officer fires: flash, report, and a hit or a puff of dust beside the player.
 fired(p,hit,harm){p.flash=.05;const d=dist(p,avatar);sound?.gun(clamp(1-d/90,.15,.8));if(fx){const y=floorY(p.x,p.z)+1.42,a=atan2(avatar.x-p.x,p.z-avatar.z),x=p.x+sin(a)*.9,z=p.z-cos(a)*.9;fx.puff(x,y,z,{tint:[.75,.75,.78],from:.03,to:.3,life:.4,alpha:.2,floor:y-1.4});const u=hit?avatar.x:avatar.x+(rnd()-.5)*3,v=hit?avatar.z:avatar.z+(rnd()-.5)*3;if(!hit){const f=floorY(u,v);burst(u,f+.1,v,0xb8aa99,3,.02)}}
  if(hit){if(ride&&!ride.userData.bike){dent(ride,3,rnd()<.5?1:-1);if(rnd()<.4)hurt(harm*.6)}else{hurt(harm);burst(avatar.x,floorY(avatar.x,avatar.z)+1.2,avatar.z,0x912526,5,.02);player.actor?.play('hit',{part:true})}}},
 baton(p){p.g.actor?.play('cross',{rate:1.2});const at=clock;later.push({t:.32,run(){if(dist(p,avatar)<1.9&&!p.rag&&health>0){hurt(7,'blow');pushX+=sin(p.h)*2.4;pushZ-=cos(p.h)*2.4;player.actor?.play('hit',{part:true});tone(120,.08,70,true)}}});void at},
 crunch(c,h){if(dist(c.s,avatar)<60){burst(h.x,c.g.position.y+.5,h.z,0xffad43,8,.04);sound?.crash(clamp(h.power*.06,.1,.8)*clamp(1.2-dist(c.s,avatar)/60));dent(c.g,h.power*1.2,-Math.sign(h.along||1),[h.x,c.g.position.y+.5,h.z],h.nx,h.nz)}
  if(h.other?.v===ride&&ride&&h.power>2.5){dent(ride,h.power*1.5,1,[h.x,ride.position.y+.5,h.z],-h.nx,-h.nz);hurt(min(20,h.power*1.1));shake=max(shake,min(1,h.power/10))}},
 busted:n=>arrest(n)},{officers:stage?{low:4,medium:6,high:8,ultra:10,cinematic:10}[stage.q.name]:4,cars:cruisers.length})
// Things that happen a moment from now.
const later=[]
function arrest(n){
 if(!game.on)return;const fine=min(game.S.money,FINES[n]);later.push({t:1.6,run(){$('curtain').textContent='GIRAFTAAR';$('curtain').className='on'}},{t:4.2,run(){
  const car=ride;if(ride){ride.userData.ridden=false;ride=null;speed=0}game.arrest(n,fine);law.reset();const k=data.beats.filter(b=>b[3]).sort((a,b)=>hypot(a[0]-avatar.x,a[1]-avatar.z)-hypot(b[0]-avatar.x,b[1]-avatar.z))[0];travel(k[0],k[1]);{// The car is towed out of the lane and waits near the station.
   const b=vehicles.includes(car)&&bay(k[0],k[1]);if(b)park(car,...b)}yaw=heading=k[2];health=max(health,60);$('curtain').className='';toast('Released with a warning. Fine '+fine.toLocaleString('en-IN')+' rupees',5)}})
}
const pool=Array.from({length:52},()=>{let m=new T.MeshBasicMaterial(),obj=part(scene,oak,m,0,0,0,1,1,1);obj.visible=false;obj.castShadow=false;return {obj,life:0}})
let cursor=0
// Effects by the colour the rules ask for: sparks, smoke, water, blood or grit.
function burst(x,y,z,c,n,r=.03,gravity=8){
 if(fx){
 let floor=floorY(x,z)
 if(c===0xffad43||c===0xffb849){fx.sparks(x,y,z,n*2,{speed:3.4,floor,vx:rideV.x*.6,vz:rideV.z*.6});if(n>8)for(let i=0;i<5;i++)fx.puff(x,y,z,{tint:[.32,.30,.28],to:1.5,alpha:.35,floor})}
 else if(c===0x646463)fx.puff(x,y,z,{tint:[.20,.20,.21],from:.22,to:1.9,life:2.4,rise:1.1,alpha:.5,floor})
 else if(c===0xb1e2e2||c===0xa6cdd3)fx.spray(x,max(y,-.05),z,n*3,{speed:n>6?2.4:1.1,up:n>6?3.6:1.5,floor:-.1})
 else if(c===0x912526||c===0x992a27)for(let i=0;i<n;i++)fx.puff(x,y,z,{tint:[.34,.03,.03],from:.02,to:.16,life:.45,rise:-1.6,alpha:.7,spread:2.2,floor})
 else{for(let i=0;i<3;i++)fx.puff(x,y,z,{tint:[.5,.45,.38],to:.7,life:.8,alpha:.4,floor});fx.sparks(x,y,z,n,{speed:2,floor})}
 return
 }
 for(let i=0;i<n;i++){
 let e=pool[cursor++%pool.length];e.obj.material.color.set(c);e.obj.position.set(x,y,z);e.obj.scale.setScalar(r*(.55+rnd()));e.obj.visible=true
 e.v=vec((rnd()-.5)*4,1+rnd()*2.5,(rnd()-.5)*4);e.life=.28+rnd()*.43;e.gravity=gravity
 }
}
// Joint positions use a fixed Verlet step and distance constraints. Articulated
// meshes are temporarily detached from the animation skeleton during impacts.
const down=vec(0,-1,0),up=vec(0,1,0)
function fall(g,vx,vz,lift=1.2,spin=0){
 if(g.actor){g.actor.fall(vx,lift,vz,spin);return {step(){},release(){g.actor.rise()}}}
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
 for(let v of live?[...vehicles,...cruisers.filter(g=>g.visible&&law.empty(g)),...traffic.filter(g=>g.visible&&g.v<4.5&&!g.userData.push&&!(g.service&&g.keep))]:vehicles){let d=dist(avatar,v.position);if(d<best){found=v;best=d}}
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
 law.reset()
 stopBoard();sit(null);getUp(true);rising=0;if(ride)ride.userData.ridden=false;ride=null;cable=cableway.ride=null;outings.reset();if(player.actor)player.actor.mood.board=null;scope=0;gondola.visible=false;speed=vy=air=0;avatar=safe(x,z);waypoint=null;{const r=roomAt(x,z);if(r?.store.layout&&(r.plot||openAt(r.store,game.S.hour))&&!obstacle(x,z,.3)){avatar={x,z};r.gate?.(true)}};wet=afloat(avatar.x,avatar.z);pitch=.125
 if(dist(avatar,hub)>160)yaw=atan2(-460-avatar.x,avatar.z+620)
 heading=yaw;town.reset();roads_.reset()
}
const paint=[0xe3dfce,0x993021]
function repair(i){
 let g=vehicles[i];if(g.userData.integrity>=100)return g
 let v=motor(g.userData.bike,paint[i]??g.userData.color??0x8b989c,g.userData.model);v.position.copy(g.position);v.rotation.copy(g.rotation);v.userData.idle=g.userData.idle
 v.userData.c=g.userData.c;v.userData.vid=g.userData.vid;v.userData.touched=g.userData.touched;v.userData.kept=g.userData.kept;v.userData.model??=g.userData.model;v.userData.color??=g.userData.color;if(g===ride)v.userData.ridden=true;g.userData.body?.dispose();let slot=garage_.indexOf(g);if(slot>=0)garage_.splice(slot,1)
 scene.remove(g);g.traverse(o=>{if(o.userData.private)o.geometry.dispose()})
 return vehicles[i]=v
}
function restore(){
 getUp(true)
 repair(0);repair(1)
 park(vehicles[0],-74.7,-42.15,-1.5);park(vehicles[1],-68.1,-42.26,1.62)
 travel(-71.6,-44.3);yaw=heading=-2.09;pitch=.052;health=100;stun=0
}
// Ropeway: board either station on foot and ride to the other.
let cable=null
// Telescope at Snow View: the view narrows on the peaks for a few seconds.
let scope=0,bearing=0,tilt=0,spy=false
const station_=()=>!ride&&!wet&&!aboard()?upland.ends.findIndex(p=>dist(p.gate,avatar)<3.2):-1
function board_(i){
 if(game.locked)return toast('Finish or set aside your mission first')
 if(!running(game.S.hour))return toast('Cabins run from 08:00 to 18:00')
 if(!game.pay(ROPE.fare,'Ropeway ticket'))return
 cable={t:0,from:i};air=vy=0;yaw=atan2(cableway.ends[1-i].x-avatar.x,avatar.z-cableway.ends[1-i].z);pitch=.1
}
// The body thrown from a bike, knocked down by a car or dropped by a last hit rolls under its own weight,
// then the player gets back up where it came to rest.
let tumble=0,rising=0,shake=0,fx=null
const body=newState(),rideV={x:0,z:0},input={}
function throwPlayer(vx,vy,vz,spin=2){
 if(!player.actor||tumble)return false
 if(ride){let v=ride;v.userData.ridden=false;ride=null;speed=0
 if(v.userData.bike)v.userData.down={roll:v.rotation.z||.01,side:(body.lean||rnd()-.5)>0?-1:1,t:0}
 v.userData.push={x:v.position.x,z:v.position.z,h:-v.rotation.y,vx:rideV.x*.8,vz:rideV.z*.8,w:body.w*.7+(rnd()-.5)*2}}
 player.actor.mood.ride=null;player.actor.stop();player.actor.fall(vx,vy,vz,spin);tumble=.01;pushX=pushZ=vy_=0;air=vy=0;return true
}
let vy_=0
function getUp(quiet=false){
 if(!tumble)return
 tumble=0;let p=player.position;if(player.actor?.rag){heading=player.actor.rise();if(quiet)player.actor.stop(.01)}
 if(!quiet){avatar=valid(p.x,p.z)&&!obstacle(p.x,p.z,.3)?point(p.x,p.z):safe(p.x,p.z);rising=inside(avatar.x,avatar.z)?0:1.7}
}
// What a circle of the vehicle touches: walls, trees, the lake's edge or another vehicle.
let strays=null,wedged=0
function contact(x,z,r,me=body){
 const own=me===body?ride:me.of
 if(!valid(x,z)||inside(x,z)){
 let nx=0,nz=0;for(let i=0;i<12;i++){let a=i*TAU/12,u=x+cos(a)*1.4,v=z+sin(a)*1.4;if(valid(u,v)&&!inside(u,v)){nx+=cos(a);nz+=sin(a)}}
 let d=hypot(nx,nz);if(!d){let q=near({x,z});nx=q.x-x;nz=q.z-z;d=hypot(nx,nz)||1}return {nx:nx/d,nz:nz/d,depth:.10}
 }
 let v=vehicleAt(x,z,r,own)
 if(v){
 let a=v.rotation.y,c=cos(a),s=sin(a),dx=x-v.position.x,dz=z-v.position.z,u=dx*c-dz*s,b=dx*s+dz*c,h=v.userData.half||(v.userData.bike?[.35,1]:[.96,2.14]),pu=h[0]+r-abs(u),pb=h[1]+r-abs(b),nu=0,nb=0,depth
 if(pu<pb){nu=u<0?-1:1;depth=pu}else{nb=b<0?-1:1;depth=pb}
 let q=v.userData.push,moving=v.v||0,face=v.face??-v.rotation.y,live_=v===ride?body:v.state&&v.visible?v.state:null
 if(live_)return {nx:nu*c+nb*s,nz:-nu*s+nb*c,depth:min(depth,.5),other:{x:live_.x,z:live_.z,vx:live_.vx,vz:live_.vz,push:live_,mass:v.userData.bike?265:1100,v}}
 if(!q&&clock-(v.freed??-9)<6&&hypot(me.vx,me.vz)<3)return {nx:nu*c+nb*s,nz:-nu*s+nb*c,depth:min(depth,.5),other:{x:v.position.x,z:v.position.z,vx:sin(face)*moving,vz:-cos(face)*moving,v}}
 if(!q)q=v.userData.push={x:v.position.x,z:v.position.z,h:-v.rotation.y,vx:v.roams||v.s!=null?sin(face)*moving:0,vz:v.roams||v.s!=null?-cos(face)*moving:0,w:0,fresh:true}
 return {nx:nu*c+nb*s,nz:-nu*s+nb*c,depth:min(depth,.5),other:{x:q.x,z:q.z,vx:q.vx,vz:q.vz,push:q,mass:v.userData.bike?210:kindOf(v)==='bus'||v.need===3?7400:SPECS[kindOf(v)].m,v}}
 }
 return touching(x,z,r,me===body?strays:null)
}
// Vehicles that were hit slide, spin and settle; a bike goes down on its side.
function shunt(dt){
 for(let list of [vehicles,traffic])for(let v of list){
 let p=v.userData.push,d=v.userData.down;if(d){d.t+=dt;let goal=d.side*1.36;d.v=(d.v||0)+(goal-d.roll)*dt*38;d.v*=1-min(1,dt*(abs(goal-d.roll)<.12?9:1.5));d.roll+=d.v*dt;if(d.side*d.roll>1.36){d.roll=goal;d.v*=-.25}}
 if(!p){if(d&&d.t<2.5)park(v,v.position.x,v.position.z,-v.rotation.y);continue}
 if(v===ride){v.userData.push=null;continue}
 let on=slide(p,dt,(v.userData.bike&&d?.5:.62)*(.4+.6*game.grip),(x,z)=>!valid(x,z)||inside(x,z)||[-1.1,0,1.1].some(t=>obstacle(x+sin(p.h)*t*(v.userData.bike?.5:1),z-cos(p.h)*t*(v.userData.bike?.5:1),v.userData.bike?.3:.85,true)))
 if(d&&fx&&hypot(p.vx,p.vz)>1.5&&rnd()<.6)fx.sparks(p.x,v.position.y+.1,p.z,2,{speed:1.6,vx:p.vx*.6,vz:p.vz*.6,floor:v.position.y})
 park(v,p.x,p.z,p.h);p.t=(p.t||0)+dt
 if(vehicles.includes(v)?!on:p.t>1.6&&hypot(p.vx,p.vz)<.4&&abs(p.w)<.4){v.userData.push=null;if(traffic.includes(v)){v.v=0;v.face=p.h;v.freed=clock}} // the driver recovers and backs away, even with someone still leaning on the bumper
 }
}
// ---- getting in and out, with the whole movement shown
let boarding=null,crewUp_=null;const swings=new Map()
const groundUnder=(g,x,z)=>{const h=-g.rotation.y,X=g.position.x+cos(h)*x-sin(h)*z,Z=g.position.z+sin(h)*x+cos(h)*z;return {x:X,z:Z,y:floorY(X,Z)-g.position.y}}
const buildOf=a=>({hip:a.f.J[0].y,foot:a.f.foot})
function startBoard(g,out=false){
 const b=g.userData.body,bike=g.userData.bike,H=g.userData.half,spot=s=>{const p=groundUnder(g,s*(H[0]+.5),b.info.kind==='bus'?-3.1:b.info.hip[2]+.25);return valid(p.x,p.z)&&!obstacle(p.x,p.z,.24)&&!inside(p.x,p.z)&&abs(p.y)<1.1&&!vehicleAt(p.x,p.z,.18,g)?p:null}
 // The driver sits on the right; the other side will do when a wall is in the way.
 let side=b.info.kind==='bus'||bike?-1:1,p=spot(side);if(!p&&b.info.kind!=='bus'){side=-side;p=spot(side)}if(!p)return false
 const d=drivers_.get(g),victim=!out&&d?.actor?d:null,taken=traffic.includes(g)||cruisers.includes(g),m=climbing(b,side,{build:buildOf(player.actor),ground:p.y,out,quick:law.stars?1.3:1.1,pull:victim?{hip:null}:null})
 boarding={g,m,side,out,phase:out?'do':'walk',t:0,victim,at:null};if(taken&&!out)claim(g);air=vy=0;aim=0;sprint=false
 if(out)g.userData.ridden=false
 return true
}
// A car taken from the road is no longer traffic. Somebody else sets out in its place.
function claim(g){
 const i=traffic.indexOf(g);if(cruisers.includes(g)){law.take(g);law.crime('steal car',2.2);return}if(i<0)return
 roads_.leave(g);g.visible=true;g.v=0;g.halt=0;g.brake=1;g.signal=0;g.roams=false;g.userData.last_=null;traffic.splice(i,1);vehicles.push(g);const n=recruit(g.spec);traffic.push(n);crewUp_?.(n)
 const old=vehicles.slice(2).find(v=>v!==g&&v!==ride&&dist(v.position,avatar)>150);if(old&&vehicles.length>7){vehicles.splice(vehicles.indexOf(old),1);scene.remove(old);old.userData.body?.dispose();const k=garage_.indexOf(old);if(k>=0)garage_.splice(k,1)}
}
// The driver comes out by the collar, lands on the road, and has something to say about it.
function dragOut(o){
 const g=o.g,d=o.victim,b=g.userData.body,s=b.info.kind==='bike'?1:o.side;d.visible=true;o.victim=null;o.drag={d,m:climbing(b,s,{build:buildOf(d.actor),ground:groundUnder(g,s*(g.userData.half[0]+.5),0).y,out:true,quick:1.25,dragged:true})};drivers_.delete(g);d.actor.mood.ride=null;d.actor.mood.board=o.m.pullFrom=o.drag.m.pose
 voices?.say({g:d},pickLine(LINES.jacked))
}
const pickLine=l=>l[rnd()*l.length|0]
function letGo(o){
 const {d,m}=o.drag,g=o.g,h=-g.rotation.y,s=g.userData.bike?1:o.side,q=groundUnder(g,m.pose.hip[0],m.pose.hip[2]);o.drag=null
 const n=town.enlist(d,null);n.post=false;n.hp=100;town.put(n,q.x,q.z,h);n.owner=true;scene.add(d);d.position.copy(g.position);d.quaternion.copy(g.quaternion);d.updateWorldMatrix(true,true);d.driver=null;d.userData.keep=false;town.strike(n,cos(h)*s*1.5,sin(h)*s*1.5,8,1.4,.4);n.told=true;d.actor.mood.board=d.actor.mood.ride=null;town.alarm(q.x,q.z,'steal',avatar);law.crime('carjack',1.7);later.push({t:4.6,run(){if(n.on&&n.hp>0){voices?.say(n,pickLine(LINES.stolen),3);if(rnd()<.6)town.scare(n,avatar,6)}}})
}
function boardStep(dt){
 const o=boarding,{g,m}=o,h=-g.rotation.y;o.t+=dt
 if(o.phase==='walk'){
  // In the vehicle's frame: straight to the door, or round the nearer end when the body is in the way.
  const u=avatar.x-g.position.x,w=avatar.z-g.position.z,a=u*cos(h)+w*sin(h),b=w*cos(h)-u*sin(h),H=g.userData.half,X=H[0]+.36,Z=H[1]+.36,n=m.near
  let tx=n.x,tz=n.z;const across=a*n.x<0||abs(a)<H[0];if(across&&abs(b)<Z-.12&&abs(n.z)<H[1]){tx=(a<0?-1:1)*max(X,abs(a));tz=(o.end??=(n.z+b>0?1:-1))*Z}else if(across&&abs(n.z)<H[1]){tx=Math.sign(n.x)*X;tz=Math.sign(b)*Z}
  const x=(tx-a)*cos(h)-(tz-b)*sin(h),z=(tx-a)*sin(h)+(tz-b)*cos(h),d=hypot(n.x-a,n.z-b),l=hypot(x,z)||1,v=min(4.6,1.4+d*2.4),face=d>.45?atan2(x,-z):h+n.h;pushX+=((d>.05?x/l*v:0)-pushX)*min(1,dt*10);pushZ+=((d>.05?z/l*v:0)-pushZ)*min(1,dt*10)
  if(!obstacle(avatar.x+pushX*dt,avatar.z,.18))avatar.x+=pushX*dt;if(!obstacle(avatar.x,avatar.z+pushZ*dt,.18))avatar.z+=pushZ*dt
  heading+=delta(heading,face)*min(1,dt*11);if(d<.10&&abs(delta(heading,h+m.near.h))<.35||o.t>4.5){o.phase='do';o.t=0;pushX=pushZ=0;player.actor.mood.board=m.pose}
  if(o.t>1&&(joy.x||joy.y||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)){boarding=null}
  return
 }
 if(o.out)player.actor.mood.board=m.pose
 const done=m.update(dt);for(const e of m.events.splice(0)){if(e==='pull'&&o.victim){dragOut(o)}else if(e==='open'||e==='push')sound?.door?.(.7);else if(e==='shut')later.push({t:.30/1.2,run:()=>sound?.door?.(1)})}
 if(o.drag?.m.update(dt))letGo(o)
 const p=m.pose.hip,w=groundUnder(g,p[0],p[2]);avatar.x=w.x;avatar.z=w.z;yaw+=o.out?0:delta(yaw,h)*min(1,dt*1.6)
 if(done){
  if(o.drag)letGo(o);player.actor.mood.board=null;boarding=null
  if(o.out){const f=groundUnder(g,m.far.x,m.far.z);avatar=valid(f.x,f.z)&&!obstacle(f.x,f.z,.2)?{x:f.x,z:f.z}:safe(f.x,f.z,false);heading=h+m.near.h}
  else mountUp(g)
 }
}
function mountUp(v){ride=v;game.mounted(v);v.userData.touched=true;shutBonnet(v);v.userData.down=v.userData.push=null;v.userData.ridden=true;heading=-v.rotation.y;avatar=point(v.position.x,v.position.z);air=vy=speed=0;clearInput()}
function stopBoard(){if(!boarding)return;const o=boarding;if(o.drag)letGo(o);boarding=null;if(player.actor)player.actor.mood.board=null;o.g.userData.body?.door(0,0);o.g.userData.body?.door(1,0)}
// A chair, a bench or a bed: the player stays put until they stand up or walk off.
let atDesk=null,custom=null // sitting at a computer, and the cafe whose customers are about
function glassAt(a){if(a.sit){const r=rooms.find(r=>r.store.id==='cyber'),t=r?.terminals.find(t=>t.n===a.sit.seat);if(!t)return null;const [x,z]=r.f.out(r.u+t.screen.u,t.screen.v),q=r.f.ang+t.screen.t;return {p:[x-cos(q)*.02,r.y+t.screen.y,z+sin(q)*.02],turn:q,w:t.screen.w,h:t.screen.h}}
 const L=a.role==='home'&&rooms.find(r=>r.store.home===game.S.who)?.laptop;if(!L)return null;const q=L.turn;return {p:[L.at[0]-sin(q)*.1475,L.at[1]+.1395,L.at[2]-cos(q)*.1475],turn:q,tilt:-.30,w:.306,h:.18}}
// On one's back on the bed, the head on the pillow, both arms free for the telephone.
const LYING={hip:[0,.65,.02],yaw:0,pitch:1.42,roll:0,sit:0,feet:[[-.10,.62,-.88],[.10,.62,-.88]],hands:[{p:[-.24,.72,-.10],w:1},{p:[.24,.72,-.10],w:1}]}
let seated=null,inRoom_=0 // how far the eye has got used to a room
function sit(q){
 if(seated&&player.actor)player.actor.mood.sit=false
 // Up again: where one came from, when the seat stands in a row or against a table.
 if(!q){const f=seated?.from;seated=null;if(f&&obstacle(avatar.x,avatar.z,.24))avatar=f;return}
 seated={...q,from:seated?.from||{...avatar}};avatar={x:q.x,z:q.z};heading=q.a;yaw=q.a;pitch=.05;air=vy=pushX=pushZ=0;if(player.actor)player.actor.mood.sit=true
}
// Swap the figure the player moves. The pistol is attached again when the new body is ready.
function figure(id,suit=game?.S.worn||0){const look=WARDROBE[id]?.[suit]?.[3]||(id==='ayaan'?'hero':id),wear=wearOf(id,suit,game?.looks?.raw(id));if(player.who===look&&sameWear(player.suit,wear))return;player.suit=wear;const a=player.actor;if(a){a.stop();a.hide();a.root.removeFromParent();player.actor=null;gun.removeFromParent();gun.matrixAutoUpdate=true;player.add(gun)}player.who=look}
const seatOf=key=>{const m=/^(cafe|hotel|home)_(\w+)$/.exec(key),r=m&&rooms.find(r=>m[1]==='home'?r.store.home===m[2]:r.store.layout===m[1]);if(r&&m[1]==='home')return {x:r.rest[0],z:r.rest[1],a:r.rest[2],y:r.y,stay:true};if(!r||!r[m[2]])return null;const [x,z]=r[m[2]],s=r.seats?.find(s=>hypot(s.x-x,s.z-z)<.1);return {x,z,...(s?{a:s.a,y:s.y,sit:true}:null)}}
const nearest=p=>SITES.find(t=>hypot(t.x-p.x,t.z-p.z)<(t.near||45))?.name||(dist(p,hub)<140?'Tallital':DISTRICTS.reduce((m,d)=>hypot(d[1]-p.x,d[2]-p.z)<hypot(m[1]-p.x,m[2]-p.z)?d:m)[0])
// What the phone's camera sees, named, with a small copy of the picture.
function snap(W=256){
 const off=q=>abs(delta(yaw,atan2(q.x-avatar.x,avatar.z-q.z))),who=crowd.filter(n=>n.on&&dist(n,avatar)<10&&off(n)<.3).length
 let subject=SITES.filter(t=>dist(t,avatar)<420&&off(t)<.34&&dist(t,avatar)>4).sort((a,b)=>dist(a,avatar)-dist(b,avatar))[0]?.name
 if(!subject)for(let t=6;t<160&&!subject;t+=6)if(inside(avatar.x+sin(yaw)*t,avatar.z-cos(yaw)*t))subject='The lake from '+nearest(avatar);else if(obstacle(avatar.x+sin(yaw)*t,avatar.z-cos(yaw)*t,.3))break
 subject??=nearest(avatar);if(who)subject=(who>1?'People near ':'Somebody near ')+subject.replace(/^The lake from /,'')
 let img=null;if(live)try{render();const c=document.createElement('canvas');const H=Math.round(W*9/16);c.width=W;c.height=H;c.getContext('2d').drawImage(renderer.domElement,0,0,W,H);img=c.toDataURL('image/jpeg',.72)}catch(e){console.log('Photo '+e.message)}
 return {subject,img}
}
// The bonnet of a car standing still: where to stand, and the lid itself.
let lifted=null
const noseOf=v=>{const a=-v.rotation.y,h=(v.userData.half?.[1]||2.14)+.42;return {x:v.position.x+sin(a)*h,z:v.position.z-cos(a)*h}}
function bonnetAt(){
 if(ride||wet||boarding)return null
 let best=null,d=1.15;for(const v of vehicles){if(!v.visible||v.userData.bike||['bus','erick','pickup','police'].includes(v.userData.model)||abs(v.v||0)>.1)continue;const q=dist(noseOf(v),avatar);if(q<d){d=q;best=v}}
 return best
}
function shutBonnet(v=lifted){if(!v)return;if(v===lifted)lifted=null;if(v.userData.lid>0||v.userData.lidTo){v.userData.lidTo=0;sound?.door?.(1)}}
function openBonnet(v){shutBonnet();lifted=v;v.userData.lidTo=1;v.userData.touched=true;heading=atan2(v.position.x-avatar.x,avatar.z-v.position.z);yaw=heading;sound?.door?.(.7);player.actor?.play('use',{part:true})}
function changeRide(){
 if(carried)return coop.press(/Get out/)
 if(aboard()||tumble||rising>0||boarding)return
 if(!ride&&!nearby()){let i=station_();if(i>=0)return board_(i)}
 if(ride){
 if(abs(speed)>3)return toast('Slow down to exit')
 let v=ride;v.userData.ridden=false;if(live)park(v,v.position.x,v.position.z,heading);ride=null;speed=0;game.left(v);if(live&&player.actor&&v.userData.body&&startBoard(v,true))return clearInput();avatar=safe(avatar.x+cos(heading)*1.77,avatar.z+sin(heading)*1.77,false)
 }else{
 let v=nearby();if(!v||wet)return;if(!game.enter(v))return
 if(!v.userData.integrity)return toast('Vehicle disabled. Find Kabir at the garage')
 if(live&&player.actor&&v.userData.body){if(!startBoard(v))toast('No room to open the door');return clearInput()}
 if(traffic.includes(v))return
 ride=v;v.userData.touched=true;shutBonnet(v);v.userData.down=v.userData.push=null;v.userData.ridden=true;game.mounted(v);heading=yaw=-v.rotation.y;pitch=.159;avatar=point(v.position.x,v.position.z);air=vy=speed=0
 }
 clearInput()
}
function vehicleAt(x,z,r,ignore=null){
 for(let list of fleets)for(let v of list){
 if(v===ignore||!v.visible)continue
 let a=v.rotation.y,u=x-v.position.x,b=z-v.position.z
 let h=v.userData.half||(v.userData.bike?[.35,1]:[.96,2.14]);if(abs(u*cos(a)-b*sin(a))<h[0]+r&&abs(u*sin(a)+b*cos(a))<h[1]+r)return v
 }
}
// Touching another vehicle only blocks movement towards it, so nobody stays wedged.
function rams(u,v,r,x,z){
 let o=vehicleAt(u,v,r,ride);return o&&hypot(x-o.position.x,z-o.position.z)<=dist(avatar,o.position)
}
let rise_=0
const rowed_={x:0,z:0},strain={walk:0,run:0,climb:0,swim:0,row:0,drive:0}
function hurt(h,how='crash'){
 if(immunity>0||sandbox)return;h=game.struck(h,how)
 game.hit(h/.48);health=max(0,health-h);immunity=.64;flash=.6;shake=max(shake,min(1,h/30))
 if(!health){stun=live?3.2:2;if(!ride||ride.userData.bike)throwPlayer(ride?rideV.x*.8:pushX,1.2,ride?rideV.z*.8:pushZ,1.5)}
}
// Knocked over by a vehicle. Without a skinned body the player is simply moved clear.
function bowled(vx,vz,h,clear){let v=hypot(vx,vz);hurt(h);if(health&&(!live||!throwPlayer(vx*.9,1.1+v*.16,vz*.9,min(5,v*.5))))avatar=clear()}
// What is in the hands, and whatever they are doing. The rules are in hands.js and kitbag.js.
let run_=0,gunOn=false,lens_=false,wielded=null,zip_=0
let basket_=false,holder_=null
const hands_=createHands({live:()=>live,actor:()=>player.actor,meals:()=>meals,make:(id,raw)=>props?.make?.(raw?id:thing(id).m)||null,gun:on=>{gunOn=on}})
const armed=()=>hands_.ready&&ARMS[hands_.held]?hands_.held:null
const mag=()=>game.bag.kit.mag[hands_.held]||0
// Nothing goes off that is not already in the hand. The first press fetches it.
function fetch_(){if(hands_.busy||hands_.held!=='none')return;const id=[game.S.kit.arm,'pistol','rifle','spray','lathi'].find(i=>i&&has(game.S,i));if(id)game.bag.take(id)}
function loadAmmo(){return game.bag.reload()}
// Whoever looks down the barrel puts their hands up, and it is a crime in its own right.
let gunIn=0,flashed=0
function gunpoint(){
 const dx=sin(yaw),dz=-cos(yaw);let best=null,at=13;for(const n of crowd){if(!n.on||n.rag||n.hp<=0)continue;const x=n.x-avatar.x,z=n.z-avatar.z,f=x*dx+z*dz;if(f<.5||f>at||abs(x*dz-z*dx)>.35+f*.05)continue;at=f;best=n}
 if(best&&!best.role){town.threatened(best);if(!(best.warned>clock)){best.warned=clock+12;law.crime('threat',.7)}}
}
function shoot(){
 if(sandbox||wet||ride||aboard()||cool>0||stun)return
 const held=armed();if(!held)return fetch_()
 const arm=ARMS[held],kit_=game.bag.kit;if(held==='lathi')return strike_(arm);if(arm.mag&&!mag()){cool=.4;if(!loadAmmo())tone(1200,.02,900);return}
 kit_.mag[held]--;cool=arm.gap;aim=1.7;wearOut(game.S,held,.0006);if(held==='spray')return puff_(arm)
 const worn_=soundness(game.S,held);if(worn_<.35&&rnd()<.35-worn_){tone(700,.03,500);toast('It jammed. A gunsmith would know why',2);return}
 if(sound)sound.gun();else{tone(110,.19,34,true);tone(110,.23,26)}
 if(sidearm&&fx){const p=held==='pistol'?vec().copy(sidearm.tip).applyMatrix4(gun.matrixWorld):vec(0,.04,-.52).applyMatrix4(player.actor.holds.r?.o.matrixWorld||gun.matrixWorld),f=[sin(yaw),-cos(yaw)];fx.puff(p.x,p.y,p.z,{vx:f[0]*1.4,vz:f[1]*1.4,tint:[.75,.75,.78],from:.02,to:.28,life:.5,alpha:.16,spread:.2,floor:p.y-1.4});fx.sparks(p.x,p.y,p.z,3,{speed:2.4,vx:f[0]*5,vz:f[1]*5,floor:p.y-1.4,life:.12});fx.streak(p.x-f[0]*.12,p.y,p.z-f[1]*.12,cos(yaw)*1.7,1.6,sin(yaw)*1.7,{tint:[1.6,1.1,.4],width:.006,life:1.1,floor:p.y-1.4,bounce:.4})}
 pitch-=held==='rifle'?.022:.006
 // The shot starts level with the player, so nothing between the camera and their back can stop it.
 let dir=cam.getWorldDirection(vec()),origin=cam.position.clone(),best=arm.range,target=null,hitVehicle=null
 origin.addScaledVector(dir,max(0,(avatar.x-origin.x)*sin(yaw)-(avatar.z-origin.z)*cos(yaw))/max(.2,hypot(dir.x,dir.z)))
 for(let n of crowd){
 if(n.rag||!n.g.visible||n.hp<=0)continue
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
 burst(target.x,target.g.position.y+1.16,target.z,0x912526,10,.031)
 $('aim').style.color='#ff9c79'
 const harm=54*arm.harm;if(target.hp>harm){target.hp-=harm;target.nudge=true;town.scare(target,avatar,14)}else town.strike(target,dir.x*3,dir.z*3,harm,1.4)
 law.crime('wounded',target.role?2.4:target.hp>0?1.2:1.8)
 }else if(best<arm.range){
 let p=origin.clone().addScaledVector(dir,best);burst(p.x,p.y,p.z,hitVehicle?0xffb849:0xb8aa99,6,.023)
 if(hitVehicle&&vehicles.includes(hitVehicle))dent(hitVehicle,5,cos(heading-yaw)<0?-1:1)
 }
 town.alarm(avatar.x,avatar.z,'shot');law.crime('shots',1)
 if(!mag())later.push({t:.35,run:loadAmmo})
}
const ahead_=(r,wide)=>crowd.filter(n=>{if(!n.on||n.rag||n.hp<=0)return false;const x=n.x-avatar.x,z=n.z-avatar.z,f=x*sin(yaw)-z*cos(yaw);return f>0&&f<r&&abs(x*cos(yaw)+z*sin(yaw))<wide+f*.18})
// A cloud that stings and passes. Nobody is hurt by it, and nobody forgets it either.
function puff_(arm){
 tone(5200,.28,3000,true);const f=[sin(yaw),-cos(yaw)],y=floorY(avatar.x,avatar.z)+1.42;if(fx)for(let i=0;i<9;i++)fx.puff(avatar.x+f[0]*(.6+i*.14),y,avatar.z+f[1]*(.6+i*.14),{vx:f[0]*(3+i*.3),vz:f[1]*(3+i*.3),tint:[.86,.52,.30],from:.03,to:.55,life:1.1,alpha:.10,spread:.3,floor:y-1.5})
 for(const n of ahead_(arm.range,.35)){n.nudge=true;town.scare(n,avatar,9);if(!n.role)law.crime('threat',.8);else law.crime('blow',1.1)}
}
function strike_(arm){
 cool=arm.gap;hands_.play('swing',e=>{if(e!=='hit')return;tone(240,.10,90,true);wearOut(game.S,'lathi',.002);const n=ahead_(arm.range,.45).sort((a,b)=>dist(a,avatar)-dist(b,avatar))[0];if(!n)return;const harm=54*arm.harm;if(n.hp>harm){n.hp-=harm;n.nudge=true;town.scare(n,avatar,12)}else town.strike(n,sin(yaw)*2.4,-cos(yaw)*2.4,harm,.8);law.crime('wounded',n.role?1.8:.9)})
}
function clearInput(){
 if(controls)controls.mouse.fire=controls.mouse.aim=0;edge=0;touch={};keys={};joy.x=joy.y=fire.x=fire.y=0
 $('knob').style.transform=$('trigger').style.transform='';$('right').classList.remove('active')
}
function screenMode(id){
 screen=id;clearInput()
 for(let name of ['hud','atlas','pause','journal','start'])$(name).hidden=id!==name
 if(id!=='hud'){document.exitPointerLock?.();game.save()}
 if(id==='journal')game.journal();if(id==='pause')game.slots();if(id!=='atlas')atlas?.clear()
 if(id==='atlas'){mx=-460;mz=-690;zoom=1.75;selected=waypoint;$('pin').hidden=!selected;pinned();drawMap(true)}
 if(vol)vol.gain.value=rainGain.gain.value=0;sound?.update(.016,{quiet:true});porch.shown(id)
}
window.pauseGame=(force=false)=>{if(!force&&screen==='hud'&&game.phone.open)return game.phone.back();if(!force&&screen==='hud'&&game.showroom.open)return game.showroom.hide();if(!force&&screen==='hud'&&game.bag.open)return game.bag.hide();if(!force&&screen==='hud'&&game.self.open)return game.self.hide();if(!force&&screen==='hud'&&game.lens)return game.lens=false;if(screen!=='start')screenMode(force||screen==='hud'?'pause':'hud')}
$('menu').onclick=()=>screenMode('pause')
$('continue').onclick=$('close').onclick=$('resume').onclick=$('shut').onclick=()=>screenMode('hud')
$('openJournal').onclick=()=>screenMode('journal')
$('volume').value=prefs.volume;$('look').value=prefs.look;$('invert').checked=prefs.invert
$('volume').oninput=e=>{prefs.volume=localStorage.volume=+e.target.value;if(master)master.gain.value=prefs.volume}
$('look').oninput=e=>{prefs.look=localStorage.look=+e.target.value}
$('invert').onchange=e=>{prefs.invert=e.target.checked;localStorage.invert=prefs.invert?'1':'0'}
$('mini').onclick=$('openMap').onclick=()=>screenMode('atlas')
const porch=createFront({$,live,data,settings,esc:s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),tone:(...a)=>tone(...a),audio:()=>audio(),toast:(...a)=>toast(...a),looks:{of:id=>game.looks.of(id),has:(...a)=>game.looks.has(...a),set:(...a)=>game.looks.set(...a),extras:id=>game.looks.extras(id),toggle:(...a)=>game.looks.toggle(...a)},
 saved:()=>game.savedGame(),about:()=>game.about(),kept:()=>game.keeps(),keep:()=>game.spare(),who:()=>game.S.who,slots:()=>game.slots(),newGame:()=>game.newGame(),freeRoam:o=>game.freeRoam(o),resume:()=>game.resume(),resumeGame:()=>screenMode('hud'),face:(id,suit)=>faceStyle(id,suit),
 figure(id,get){panes.delete('castview');if(id)panes.set(id,k=>{const {who,turn,near}=get(),q=game.looks.of(who);return {...looksOf(who,q.suit),turn,near:!!near,away:!near,gap:33,...(near?{}:{frame:{fov:24,from:[0,1.02,-5.05],at:[0,.90,0]}}),mood:near?{}:{pose:'stand'},rig(a){a.gear||=gearFor?.(a);const on={};for(const x of game.looks.extras(who))on[x.k]=x.on;a.gear?.set({pack:null,shades:!!on.shades,watch:!!on.watch,vest:false,helmet:0,cap:on.cap?1:0,gloves:on.gloves?1:0})}}})}})
$('toTitle')&&($('toTitle').onclick=()=>{game.save();delete localStorage['naini.resume'];sessionStorage['naini.quick']='1';reload_()})
const wheel=createWheel({$,tone:(...a)=>tone(...a)})
const controls=live?createControls({$,keys:new Proxy({},{get:(_,k)=>keys[k],set:(_,k,v)=>{keys[k]=v;return true}}),joy,fire,prefs,stage,desk:on=>desk(on),wheel,ring:k=>{if(k==='people')people_();else kit_();return wheel.on},playing:()=>screen==='hud',riding:()=>!!ride,talking:()=>game.talking,act:()=>game.act(),phone:game_=>game.phone,front:()=>porch,pack:()=>game.bag,jump,hoot,reload:loadAmmo,enter:()=>changeRide(),mode:id=>screenMode(id),save:()=>game.save(),look(dx,dy){yaw+=dx*prefs.look;pitch=clamp(pitch+dy*prefs.look*(prefs.invert?-1:1),-.54,.68);lookTimer=1.6}}):null
$('whoBtn').onclick=()=>people_(true);$('kitBtn').onclick=()=>kit_(true);$('packBtn').onclick=()=>game.bag.show()
$('reset').onclick=()=>{restore();screenMode('hud');game.down()}
$('enter').onclick=changeRide;$('sigL').onclick=()=>ride&&signal_(-1);$('sigR').onclick=()=>ride&&signal_(1);$('lampBtn').onclick=()=>ride&&lamps_();$('info').onclick=loadAmmo
function jump(){if(!wet&&!ride&&!air&&!stun&&!aboard()&&!tumble&&!(rising>0)){vy=5.1*game.able(0).jump;stamina=max(0,stamina-6)}}
$('jump').onpointerdown=jump
// The horn: anyone standing in the way steps aside. A police car keeps its siren on this key.
let hooted=-9
function hoot(){
 if(!ride||screen!=='hud'||game.talking||clock-hooted<.35)return
 hooted=clock;sound?.horn(ride.userData.model||(ride.userData.bike?'scooter':'taxi'),1)
 for(const n of crowd){if(!n.on||n.rag||n.indoor||n.hp<=0)continue;const x=n.x-avatar.x,z=n.z-avatar.z,f=x*sin(heading)-z*cos(heading),o=x*cos(heading)+z*sin(heading);if(f>0&&f<13&&abs(o)<2)town.aside(n,{face:heading,position:avatar})}
}
$('horn').onpointerdown=hoot
function stick(e,t){
 let a=t.kind==='left'?joy:fire
 let r=innerHeight*.083,dx=e.clientX-t.x,dy=t.y-e.clientY,k=max(r,hypot(dx,dy))
 a.x=dx/k;a.y=dy/k
 $(a===joy?'knob':'trigger').style.transform='translate('+a.x*r+'px,'+(-a.y*r)+'px)'
}
$('hud').onpointerdown=e=>{
 audio();if(e.pointerType==='touch')desk(false)
 if(e.target.closest('button,#mini,#talk,#desk'))return
 if(game.talking){game.act();return} // a handler that hands back false would cancel the click
 if(controls&&e.pointerType==='mouse'){desk(true);if(!document.pointerLockElement)controls.lock();return}
 let el=e.target.closest('.pad'),kind=el?.id||'view'
 if(Object.values(touch).some(t=>t.kind===kind))return
 let b=el?.getBoundingClientRect(),t=touch[e.pointerId]={kind,x:b?b.left+b.width/2:e.clientX,y:b?b.top+b.height/2:e.clientY}
 try{$('hud').setPointerCapture(e.pointerId)}catch{} // refused while the mouse is being captured
 if(el)stick(e,t)
 if(kind==='right'){$('right').classList.add('active');shoot()}
}
$('hud').onpointermove=e=>{
 if(document.pointerLockElement)return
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
function desk(on){if(document.body.classList)document.body.classList.toggle('desk',!!on)}
let edge=0 // the uncaptured cursor rests against a side of the window
document.onmousemove=e=>{
 const free=controls?.mouse.free&&/\bdesk\b/.test(document.body.className)&&e.target.closest?.('#hud')
 if(!document.pointerLockElement&&!free||game.talking||screen!=='hud')return
 if(wheel.on)return wheel.push(e.movementX,e.movementY)
 if(filming()){filmLook.x+=e.movementX*.0021*prefs.look;filmLook.y+=e.movementY*.0017*prefs.look*(prefs.invert?-1:1);return}
 edge=free?(e.clientX>innerWidth*.97?1:e.clientX<innerWidth*.03?-1:0):0
 yaw+=e.movementX*.0023*prefs.look;pitch=clamp(pitch+e.movementY*.0015*prefs.look*(prefs.invert?-1:1),-.54,.68);lookTimer=1.6
}
document.onpointerlockchange=()=>{touch={};if(controls)controls.mouse.fire=controls.mouse.aim=0;if(!document.pointerLockElement&&screen==='hud'&&!game.talking)screenMode('pause')}
onkeydown=ev=>{
 if(settings.catch(ev.code))return ev.preventDefault?.()
 if(porch.key(ev))return
 const e={code:settings.keys.read(ev.code),repeat:ev.repeat,preventDefault:()=>ev.preventDefault?.()};if(!e.code)return
 if(coop?.on&&screen==='hud'&&!e.repeat&&/^Digit[1-9]$/.test(e.code)&&!game.talking&&!game.phone.open)return coop.key(+e.code[5]-1)
 if(sessions?.mode&&screen==='hud'&&!e.repeat){if(/^Digit[1-9]$/.test(e.code)&&!game.talking&&!game.phone.open){const r=sessions.rows[+e.code[5]-1];if(r?.run){r.run();sessions.draw()}return}if(e.code==='KeyH'&&sessions.mode==='film')return sessions.hide()}
 if(wheel.on){e.preventDefault();if(e.code==='Escape')wheel.close(false);else if(e.code==='KeyG'&&!e.repeat)wheel.quick();else if(!e.repeat&&/^Digit[1-9]$/.test(e.code))wheel.number(+e.code[5]-1);else if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(e.code))wheel.step(1);else if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code))wheel.step(-1);return}
 if(flight&&screen==='hud'){e.preventDefault();if(!e.repeat&&['Space','KeyE','Enter'].includes(e.code))flight.rate=3;return}
 if(filming()&&!['Escape','Backquote'].includes(e.code)){filmKeys[e.code]=1;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();return}
 if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault?.()
 if(screen==='hud'&&e.code!=='Escape'){desk(true);audio()}
 if(!e.repeat){
 if(screen==='hud'&&game.key(e.code))return
 if(e.code==='AltLeft')return people_()
 if(e.code==='Tab'){e.preventDefault();return kit_()}
 if(e.code==='Escape')window.pauseGame()
 if(screen==='start')return
 if(e.code==='KeyM')screenMode(screen==='atlas'?'hud':'atlas')
 if(e.code==='KeyJ')screenMode(screen==='journal'?'hud':'journal')
 if(screen!=='hud')return
 if(e.code==='KeyE'&&!game.act())changeRide()
 if(e.code==='KeyF')changeRide()
 if(e.code==='KeyC'&&!outings.boating)controls?.cycle()
 if(e.code==='KeyL')ride?lamps_():game.lock()
 if((e.code==='Comma'||e.code==='Period')&&ride)signal_(e.code==='Comma'?-1:1)
 if(e.code==='Backquote'){if(document.pointerLockElement){let s=screen;screen='';document.exitPointerLock();setTimeout(()=>screen=s,60)}else if(controls)controls.lock();else document.body.requestPointerLock?.()}
 if(e.code==='KeyN')radio.cycle()
 if(e.code==='ShiftLeft'&&settings.opt.holdrun&&!ride){keys.ShiftLeft=keys.ShiftLeft?0:1;return}
 if(e.code==='KeyV'&&!outings.toggle())prefs.eyes=!prefs.eyes
 if(e.code==='KeyH'&&ride?.userData.model!=='police')hoot()
 if(e.code==='Space')jump()
 if(e.code==='KeyR')loadAmmo()
 }
 keys[e.code]=1
}
// ---- the ring of the four people
function people_(sticky){
 if(screen!=='hud'||wheel.on||flight||!game.on||game.talking||aboard()||filming())return;if(game.phone.open)game.phone.hide();clearInput();const L=game.phone_.leads()
 wheel.open({kind:'people',here:L.findIndex(l=>l.here),hint:sticky?'Tap a face':'Point and let go of '+keyName(settings.keys.at('AltLeft'))+' · 1 to 4 · Esc leaves it',
  items:L.map(l=>({...l,icon:face(l.id,l.suit),off:!!l.why,name:l.name.split(' ')[0]})),pick:l=>{if(!l.here)game.phone_.swap(l.id)},
  detail:l=>'<h2>'+l.name+'</h2><p>'+l.place+'</p><p>'+l.doing+'</p>'+[['Health',l.health,'#81deb1'],['Stamina',l.stamina,'#f3d38a'],['Strength',l.strength,'#e79a6a']].map(([n,v,c])=>'<div class="bar"><span>'+n+'</span><i style="--v:'+v+'%;--c:'+c+'"></i><b>'+v+'</b></div>').join('')+'<p>'+inr(l.money)+' · '+l.outfit+'</p><p>'+(l.here?'You are here':l.why||'Ready')+'</p>'},sticky)
}
// What the driver and the rower read off the corner of the screen.
let place_='Tallital',keysLeft=26
const hud_=createHud({$})
function dash_(){const D=cab(ride),C=cond(ride),m=ride.userData.model||(ride.userData.bike?'scooter':'taxi'),k=tank(m),e=k.fuel==='battery';return {kmh:abs(speed)*3.6,top:ride.userData.bike?120:140,rpm:e?null:C.fuel>0?body.rpm:0,gear:speed<-.3?'R':abs(speed)<.4&&!(body.gas>.05)?'N':e?'D':String(body.gear),fuel:C.fuel/k.cap,electric:e,heat:D.heat,body:ride.userData.integrity,signal:D.signal,blink:(clock*1.5)%1<.55,lamps:D.lamps,beam:beams(D,dark_()),belt:D.belt,bike:!!ride.userData.bike,helmet:!!game.bag.look().helmet}}
function dark_(){return clamp((night.value-.05)*5,0,1)}
function afloat_(){const b=outings.state.boat,q=near(avatar),W=outings.wind;return {kmh:hypot(b.vx||0,b.vz||0)*3.6,h:b.h??heading,shore:hypot(q.x-avatar.x,q.z-avatar.z),windTo:W.to,wind:W.says}}
// What is in the hand, for the corner of the screen: a loaded weapon counts, food shows how much is left.
function inHand_(){const id=hands_.meal?game.bag.meal:hands_.held;if(!id||id==='none')return '';const t=thing(id,game.data.items),a=ARMS[id];return (ICON[id]||ICON[t.kind]||'')+'<span>'+(hands_.name==='reload'?'•••':a?.mag?mag()+' <small>/ '+(a.ammo?game.S.items[a.ammo]||0:a.mag)+'</small>':'<small>'+t.name+(t.eat||t.drink?' '+max(0,(t.bites||4)-(game.S.bag.part?.[id]||0))+'/'+(t.bites||4):'')+'</small>')+'</span>'}
function kit_(sticky){
 if(screen!=='hud'||wheel.on||flight||!game.on||game.talking||aboard()||ride||wet||filming())return;clearInput();const R=game.bag.ring();wheel.open({...R,hint:(sticky?'Tap what you want':'Point and let go of '+keyName(settings.keys.at('Tab')))+' · G puts it on the quick key · Esc leaves it'},sticky)
}
onkeyup=e=>{const c=settings.keys.read(e.code);if(c==='AltLeft'&&wheel.kind==='people'||c==='Tab'&&wheel.kind==='kit'){e.preventDefault?.();wheel.close(true)}filmKeys[c]=0;if(c==='ShiftLeft'&&settings.opt.holdrun&&!ride)return;keys[c]=0}
window.onblur=clearInput


const gondola=grp();for(let [c,...a] of [[0x2f6f8c,0,-2.95,0,1.9,.4,2.5],[0x2f6f8c,0,-.9,0,1.95,.16,2.55],[0x4d5553,0,-.4,0,.12,1,.12]])box(gondola,c,...a);for(let u of [-1,1])for(let v of [-1,1])box(gondola,0x4d5553,u*.9,-1.9,v*1.2,.07,2,.07)
gondola.rotation.y=atan2(cableway.ends[1].x-cableway.ends[0].x,cableway.ends[1].z-cableway.ends[0].z);gondola.visible=false
function step(dt){
 clock+=dt;aim-=dt;immunity-=dt;if(ride)strain.drive+=abs(speed)*dt;if(outings.boating){const m=hypot(avatar.x-rowed_.x,avatar.z-rowed_.z);if(m<1)strain.row+=m;rowed_.x=avatar.x;rowed_.z=avatar.z}flash-=dt;notice-=dt;lookTimer-=dt;cool-=dt
 if(cool<.079)$('aim').style.color=''
 hands_.update(dt,{aim:aim>0,away:!!ride||wet||aboard()||!!tumble||game.phone.open||game.calls.busy||(!!game.lens&&hands_.held!=='camera_')})
 if(stun>0){stun-=dt;if(stun<=0){law.reset();restore();game.down(true)}}
 let dx=clamp(joy.x+(keys.KeyD||0)-(keys.KeyA||0),-1,1),dz=clamp(joy.y+(keys.KeyW||0)-(keys.KeyS||0),-1,1)
 let trigger=Object.values(touch).some(t=>t.kind==='right')||controls?.mouse.fire
 const raise=controls?.mouse.aim&&!ride&&!wet&&!aboard()&&!game.talking
 if(raise){if(armed()&&hands_.held!=='lathi')aim=max(aim,.16);else if(hands_.ready&&hands_.held==='camera_'){if(!game.lens){game.lens=true;lens_=true}}else if(!(hands_.ready&&hands_.held==='binoculars'))fetch_()}
 else if(lens_){lens_=false;if(game.lens===true)game.lens=false}
 spy=!!raise&&hands_.ready&&hands_.held==='binoculars'
 if(game.lens||aboard())trigger=false
 sweat_(dt)
 if(seated&&!game.talking&&abs(dx)+(seated.swing?0:abs(dz))>.3)sit(null) // on a swing, forward and back push it
 if(stun>0||game.talking||tumble||boarding||seated){dx=dz=0;trigger=false}
 if(boarding&&(stun>0||tumble))stopBoard()
 rising-=dt;shake=max(0,shake-dt*2.6);shunt(dt)
 let grip=game.grip
 if(cable){
 cable.t+=dt*9/cableway.length;let q=cableway.along(cable.from?1-min(1,cable.t):min(1,cable.t)),lane=cable.from?1.7:-1.7;q.x+=cos(gondola.rotation.y)*lane;q.z-=sin(gondola.rotation.y)*lane;cableway.ride=cable;avatar.x=q.x;avatar.z=q.z;air=max(0,q.y-3-floorY(q.x,q.z));vy=0;wet=false
 gondola.position.set(q.x,q.y,q.z);gondola.visible=true
 if(cable.t>=1){let e=upland.ends[1-cable.from];cable=cableway.ride=null;air=0;gondola.visible=false;avatar=safe(e.gate.x,e.gate.z,false);yaw=heading=e.yaw;toast('Arrived')}
 }else if(outings.aboard){oar_.x=dx;oar_.z=dz;oar_.sprint=!!(keys.ShiftLeft||keys.ShiftRight||keys.sprint);yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0)+edge)*dt*2.1;aim=0
 }else if(boarding){boardStep(dt)
 }else if(ride){
 let bike=ride.userData.bike,kind=specOf(ride.userData.model,bike)
 // Anything that moved the vehicle outside the simulation (a mission, a save, a bot) starts it afresh.
 if(ride!==body.of||body.kind!==kind||hypot(avatar.x-body.x,avatar.z-body.z)>.05||abs(speed-(body.u||0))>.02||abs(delta(heading,body.h))>1e-3){place(body,kind,avatar.x,avatar.z,heading,speed,floorY);body.of=ride;body.u=speed}
 let throttle=game.talking?0:fire.y||dz;input.gas=throttle;input.steer=dx;input.hand=!!(keys.Space||keys.hand)&&!game.talking;input.grip=grip;input.health=ride.userData.integrity/100;input.dead=ride.userData.integrity===0
 const C=cond(ride),E=effect(C);{const D=cab(ride);D.away=clock;for(const k of mind(D,{rpm:body.rpm,gas:max(0,throttle),speed,steer:dx,turn:delta(D.was??heading,heading),coolant:C.coolant,electric:tank(ride.userData.model).fuel==='battery',bike,running:C.fuel>0},dt)){if(k==='belt')tone(1500,.05,900);if(k==='hot'){toast('The engine is too hot. Stop, let it cool and top up the coolant',5);tone(620,.3,620)}if(k==='off')tone(420,.03,400)}D.was=heading;E.pull*=spare(D);if(D.heat>112&&(D.puff=(D.puff||0)-dt)<0){D.puff=.12;fx?.puff(avatar.x+sin(heading)*(bike?.2:1.7),ride.position.y+(bike?.6:.95),avatar.z-cos(heading)*(bike?.2:1.7),{tint:[.92,.94,.96],from:.1,to:1.1,life:1.5,rise:1.3,alpha:.28,floor:ride.position.y})}}
 input.gas=throttle>0||speed<0?throttle*E.pull:throttle;input.grip=grip*E.grip*(bike?game.comfort.ride:1);input.bite=E.stop;if(ride.userData.body?.grime)ride.userData.body.grime(C.dirt||0);input.dead||=E.dead
 let r=bike?.38:.93,away=roadAt(avatar.x,avatar.z).gap>-.3||[-1,0,1].some(s=>obstacle(avatar.x+sin(heading)*s*(bike?.67:1.27),avatar.z-cos(heading)*s*(bike?.67:1.27),r,true)?.parapet)
 strays=away?o=>o.parapet:null // from outside, a parapet lets a stray vehicle climb back onto the road
 let fast=speed;drive(body,dt,input,{floorY:treadY,contact});knocks(dt)
 {const M=SPECS[kind],force=body.gas>.02&&!input.dead?body.gas*min(M.pull*M.m,M.power/max(abs(body.u),2)):0;if(burn(C,ride.userData.model||(bike?'scooter':'taxi'),{force,speed:body.u,on:true,brake:body.brake>.02?body.brake*M.brake*M.m*.5:throttle===0?M.m*.35:0},dt)){toast('Out of '+tank(ride.userData.model).fuel+'. Phone Kabir for a can, or walk to Pahaad Fuels',5);tone(150,.4,60)}else if(C.fuel/tank(ride.userData.model).cap<.12&&!(C.warned>clock)){C.warned=clock+90;toast('Fuel is low',3);tone(880,.12,880)}}
 // Hung up on a wall or a ledge: after two seconds of trying, back onto the nearest carriageway.
 wedged=abs(throttle)>.3&&hypot(body.vx,body.vz)<.8&&(abs(body.pitch)>.42||roadAt(body.x,body.z).gap>-.3)?wedged+dt:max(0,wedged-dt*2)
 if(wedged>2&&game.net){
 wedged=0;const q=game.net.snap(body.x,body.z),n=game.net.nodes
 if(q&&q.gap<26){let a=n[q.e.a],b=n[q.e.b],h=atan2(b.x-a.x,a.z-b.z);if(abs(delta(body.h,h))>PI/2)h+=PI
 const free=[0,2,-2,4,-4,7,-7].map(k=>({x:q.x+sin(h)*k,z:q.z-cos(h)*k})).find(p=>[-1.3,0,1.3].every(k=>!obstacle(p.x+sin(h)*k,p.z-cos(h)*k,r,true)&&!vehicleAt(p.x+sin(h)*k,p.z-cos(h)*k,r,ride)))
 if(free){place(body,kind,free.x,free.z,h,0,floorY);body.of=ride;body.u=0;fast=0;toast('Back on the road')}}
 }
 avatar.x=body.x;avatar.z=body.z;heading=body.h;speed=body.u;rideV.x=body.vx;rideV.z=body.vz
 if(lookTimer<=0)yaw+=delta(yaw,heading+(abs(speed)>4?clamp(body.v/max(4,abs(speed)),-.5,.5)*.6:0))*min(1,dt*5.2)
 let worst=null;for(let h of body.hits)if(!worst||h.power>worst.power)worst=h
 if(worst){
 let y=ride.position.y+.5,solid=worst.other?.v
 if(worst.power>2.55){
 let power=min(68,worst.power**2*.26+3);dent(ride,power,worst.landing?0:-Math.sign(worst.along||fast||1),worst.landing?null:[worst.x,y,worst.z],worst.nx,worst.nz);hurt(power*harm(cab(ride),bike,game.bag.look().helmet));shake=max(shake,min(1,worst.power/11));controls?.rumble(worst.power/12)
 if(solid){dent(solid,power*.8,1,[worst.x,y,worst.z],-worst.nx,-worst.nz);if(worst.power>4&&(traffic.includes(solid)||cruisers.includes(solid))){law.crime('crash',cruisers.includes(solid)?1.2:.5);game.heard('crash')};if(solid.userData.bike&&!solid.userData.down)solid.userData.down={roll:solid.rotation.z,side:rnd()<.5?-1:1,t:0}}
 if(!worst.landing)burst(worst.x,y,worst.z,0xffad43,16,.049);sound?sound.crash(clamp(worst.power*.09,.25,1)):tone(90,.28,18,true)
 if(bike&&ride&&worst.power>(worst.landing?9:5.6)&&!stun)throwPlayer(body.vx*.6-worst.nx*-1.2+sin(heading)*worst.power*.35,1.3+min(2.2,worst.power*.12),body.vz*.6+worst.nz*1.2-cos(heading)*worst.power*.35,2.5+worst.power*.2)
 }else if(worst.scrape>3&&rnd()<.4){burst(worst.x,y,worst.z,0xffad43,2,.03);if(rnd()<.2)tone(180,.08,60,true)}
 }
 // Too much lean for the grip there is: the tyres let go and the bike goes down.
 if(ride&&bike&&live&&body.slip>5.2&&abs(speed)>6)throwPlayer(body.vx*.85,1,body.vz*.85,1.2)
 if(ride){
 ride.position.set(body.x,body.y,body.z);ride.rotation.order='YXZ';ride.rotation.set(body.pitch,-heading,bike?-body.lean:body.roll)
 if(ride.userData.integrity<38&&rnd()<.15)burst(avatar.x+sin(heading)*1.56,ride.position.y+1.04,avatar.z-cos(heading)*1.56,0x646463,1,.13,-1)
 }
 }else{
 yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0)+edge)*dt*2.1
 if(aim>0&&!ride){const q=game.able(0).shaky*.8+min(1,(game.S.body.hurts?.arm||0)/60)*.6+(winded?.5:0);if(q>.02&&!settings.opt.calm){yaw+=(sin(clock*2.9)+.6*sin(clock*5.3+1))*q*.0011;pitch+=(sin(clock*2.3+2)+.5*sin(clock*6.1))*q*.0008}}
 if(aim>0&&(gunIn-=dt)<0){gunIn=.14;gunpoint()}
 if(trigger){
 yaw+=dt*fire.x*1.89;pitch=clamp(pitch-dt*fire.y*1.08,-.56,.6);shoot()
 }
 if(tumble||rising>0)dx=dz=0
 if(filming()||carried||flight)dx=dz=0
 if(flight&&!live)soar(dt)
 let length=hypot(dx,dz),run=min(1,length);run_=run
 // Walk, jog or sprint. Sprinting spends stamina, and an empty bar needs a breather before the next one.
 sprint=!!(keys.ShiftLeft||keys.ShiftRight||keys.sprint)&&run>.5&&!wet&&aim<=0&&!winded&&!hands_.meal
 const A=game.able(run>.05?rise_:0);stamina=clamp(stamina+(sprint?-9*game.comfort.tire*A.tire:wet&&run>.1?-2.2*A.swim:run>.1?(rise_>.18?-1.6*A.tire*rise_:9*A.rest):17*A.rest)*dt,0,100);if(!stamina)winded=true;else if(stamina>30)winded=false
 let slow=keys.ControlLeft||keys.CapsLock,top=(sprint?A.sprint:A.walk)*(wet?2.95*(stamina<4?.6:1):aim>0?2.4:hands_.meal?1.3:sprint?7.4:slow?1.6:mix(1.5,5.2,clamp((run-.3)/.6,0,1))),v=run>.05?top/max(1,length)*(length<1&&wet?length:1/(length||1)*max(1,length)):0
 let wx=(cos(yaw)*dx+sin(yaw)*dz)*v,wz=(sin(yaw)*dx-cos(yaw)*dz)*v,ease=1-Math.exp(-dt*(air?2.2:run>.05?9:13))
 pushX+=(wx-pushX)*ease;pushZ+=(wz-pushZ)*ease
 let mx=pushX*dt,mz=pushZ*dt
 function allowed(x,z){return valid(x,z)&&!obstacle(x,z,.33,false,air)&&!rams(x,z,.3,x,z)}
 let stood=wet?null:floorY(avatar.x,avatar.z);const from_={x:avatar.x,z:avatar.z}
 if(!tumble){if(allowed(avatar.x+mx,avatar.z))avatar.x+=mx;else pushX=0
 if(allowed(avatar.x,avatar.z+mz))avatar.z+=mz;else pushZ=0}
 // Stepping off a ledge is a fall, and a long one hurts.
 if(stood!=null&&(mx||mz)&&!tumble){let drop=stood-floorY(avatar.x,avatar.z);if(drop>.4)air+=drop}
 // How steep it is, and what the body has been put through since it was last asked.
 {const m=hypot(avatar.x-from_.x,avatar.z-from_.z);if(m>.0005&&m<1&&stood!=null){const up=floorY(avatar.x,avatar.z)-stood;rise_+=(clamp(up/m,-.9,.9)-rise_)*min(1,dt*3);strain[sprint?'run':'walk']+=m;if(up>0)strain.climb+=min(up,.4)}else{rise_*=1-min(1,dt*3);if(wet)strain.swim+=m}}
 let water=afloat(avatar.x,avatar.z)
 if(water!==wet){
 wet=water
 burst(avatar.x,.1,avatar.z,0xb1e2e2,14,.043)
 if(live){if(wet)for(let i=0;i<4;i++)lakeWater.splash(avatar.x+rnd()-.5,avatar.z+rnd()-.5,-.5,.02);sound?.splash(wet?1:.5)}
 console.log(wet?'Swimming':'On shore')
 }
 if(wet){
 vy=air=0
 if(run&&rnd()<.22)burst(avatar.x,.01,avatar.z,0xa6cdd3,1,.032)
 }else{vy-=dt*12;air=max(0,air+dt*vy);if(!air){if(vy<-11){let v=-vy;hurt((v-9)*7,'fall');if(health&&v>12.5)throwPlayer(pushX,.5,pushZ,1)}vy=0}}
 phase+=dt*(wet?3.6:10.6)*max(run,.15)
 {const p=game.talk?.with;if(p&&run<.1&&aim<=0&&!seated&&dist(p,avatar)>.3)heading+=delta(heading,atan2(p.x-avatar.x,avatar.z-p.z))*min(1,dt*7)}
 if(run>.1||aim>0)heading+=delta(heading,aim>0?yaw:yaw+atan2(dx,dz))*dt*14
 }
 game.tick(dt)
 let y=wet?-.12:floorY(avatar.x,avatar.z)+air
 player.rotation.order='YXZ'
 if(tumble){
 // The camera follows the falling body; control returns once it lies still.
 let r=player.actor.rag;tumble+=dt;avatar.x=player.position.x;avatar.z=player.position.z;if(!stun&&(!r||r.calm>.45&&tumble>1.1||tumble>6.5))getUp()
 }else if(ride&&player.actor){player.position.copy(ride.position);player.quaternion.copy(ride.quaternion)}
 else if(boarding?.phase==='do'){player.position.copy(boarding.g.position);player.quaternion.copy(boarding.g.quaternion)}
 else{player.position.set(avatar.x,y,avatar.z);player.rotation.set(0,-heading,0)}
 if(seated?.swing){const w=hung.find(w=>w.on)?.carry();if(w){player.position.x+=w.x;player.position.y+=w.y;player.position.z+=w.z;player.rotation.x=w.tilt}}
 player.visible=!ride||ride.userData.bike||!!player.actor&&!!ride.userData.seat
 for(const [g,q] of swings)if(!q.update(dt))swings.delete(g)
 player.pose(phase,ride?0:min(1,hypot(dx,dz)),!!ride,aim>0&&hands_.held==='pistol',wet)
 gun.visible=gunOn&&!ride&&!wet;muzzle.visible=gunOn&&cool>ARMS.pistol.gap-.05
 roads_.update(dt);outings.update(dt);homes.update(dt,avatar,yaw);moveAbout(dt,game.S?.hour||12);if(game.on){const S=game.S;civic.update(dt,avatar,S);pictures.update(dt,avatar,S);events.update(dt,avatar,S);rescue().update(dt,avatar,S);const f=clock*3%1;ambulance.lights.forEach((m,i)=>m.material.color.setHex(rescue_.siren&&(f<.5)===!i?0xff3020:0x401010));if(rescue_.siren)wailing=max(wailing,clamp(1-dist(ambulance.position,avatar)/160))}if(outings.place(player))player.visible=true
 // Knocked down by traffic that could not stop in time.
 for(const g of [...traffic,...cruisers]){if(!g.visible||!(g.v>1.4)||g.userData.push||dist(g.position,avatar)>90)continue
  const hx=halfOf(g)[0],hz=halfOf(g)[1],c=cos(g.face),q=sin(g.face),hits=(p,r)=>{const x=p.x-g.position.x,z=p.z-g.position.z;return abs(x*c+z*q)<hx+r&&abs(x*q-z*c)<hz+r}
  if(!ride&&!aboard()&&!tumble&&immunity<=0&&hits(avatar,.12)){bowled(q*g.v,-c*g.v,min(40,6+g.v*3.2),()=>safe(avatar.x+c*2.4,avatar.z+q*2.4));g.v*=.4}
  if(g.v>3)for(const n of crowd)if(n.on&&!n.rag&&!n.indoor&&n.hp>0&&hits(n,.05)){town.strike(n,q*g.v*.7,-c*g.v*.7,g.v*6,2,1+g.v*.1);g.v*=.5}
 }
 swift.length=0
 if(ride&&abs(speed)>.5)swift.push({x:avatar.x,z:avatar.z,ux:sin(heading)*Math.sign(speed),uz:-cos(heading)*Math.sign(speed),speed:abs(speed)})
 for(const g of [...traffic,...cruisers])if(g.visible&&g.v>2.6&&dist(g.position,avatar)<70)swift.push({x:g.position.x,z:g.position.z,ux:sin(-g.rotation.y),uz:-cos(-g.rotation.y),speed:g.v})
 for(let i=later.length-1;i>=0;i--)if((later[i].t-=dt)<=0)later.splice(i,1)[0].run()
 law.update(dt)
 town.update(dt)
 // Hit by a vehicle: thrown clear with its speed.
 if(ride&&abs(speed)>2.4)for(const n of crowd){if(!n.on||n.rag||n.indoor||n.hp<=0||vehicleAt(n.x,n.z,.22)!==ride)continue
  town.strike(n,sin(heading)*speed*.72,-cos(heading)*speed*.72,abs(speed)*7,min(6,abs(speed)*.35),1+abs(speed)*.16);law.crime('struck',n.role?2.2:n.hp>0?1:1.6);game.heard('struck');if(abs(speed)>5)speed*=.9}
 cableway.update(dt,avatar,sun.intensity)
 front.update(dt,avatar,game.on?game.S.hour:12,tone)
 upland.update(dt,avatar,game.on?game.S.hour:12,game.on?game.S.weather:'clear',sun.intensity,toast,game.on)
 grounds.update(dt,avatar,{hour:game.on?game.S.hour:12,yaw,busy:game.locked,ride,moving:hypot(dx,dz)>.1,playing:game.on,toast,tone,player})
 if(game.on)sites_.tick(dt,{day:game.S.day,hour:game.S.hour,weather:game.S.weather,night:night.value})
 if(scope>0){scope-=dt;if(abs(dx)+abs(dz)>.1||ride)scope=0;yaw+=delta(yaw,bearing)*min(1,dt*5)}
 for(let e of pool)if(e.life>0){
 e.life-=dt;e.obj.position.addScaledVector(e.v,dt);e.v.y-=e.gravity*dt
 e.obj.visible=e.life>0&&e.obj.position.y>floorY(e.obj.position.x,e.obj.position.z)-.1
 }
 if(sound&&(aroundIn-=dt)<0){aroundIn=.1;let best=1e9,g=null;for(const q of [...traffic,...cruisers])if(q.visible&&q!==ride){const d=dist(q.position,avatar);if(d<best){best=d;g=q}}let near_=0;for(const n of crowd)if(n.on&&!n.rag){const d=dist(n,avatar);if(d<26)near_+=1-d/26}
  const h=game.on?game.S.hour:12,wild=clamp((ground(avatar.x,avatar.z)>2?.6:.35)+(density(avatar.x,avatar.z)<.35?.4:0))*(h>5.2&&h<19?1:.12)*(game.rain>.2?.15:1),shrine=min(...SITES.filter(s=>/temple|mandir|devi/i.test(s.name)).map(s=>hypot(s.x-avatar.x,s.z-avatar.z)));Object.assign(about,{car:g&&best<55?(1-best/55)**2:0,rate:g?clamp((g.v||0)/12):0,big:['bus','pickup'].includes(g?.userData.model),crowd:clamp(near_/7),birds:wild,bell:clamp(1.1-shrine/90),siren:wailing})}
 if(air_){const r=!ride&&roomAt(avatar.x,avatar.z),deep=outings.riding&&!outings.state.out?.6:r?clamp(r.f.in(avatar.x,avatar.z)[1]/3.5,0,1):ride&&!ride.userData.bike?.45:0;air_.frequency.setTargetAtTime(18000*Math.pow(.05,deep),ac.currentTime,.18);air_.level.setTargetAtTime(1-.45*deep,ac.currentTime,.18)}
 if(sound)sound.around(dt,about)
 if(sound)sound.update(dt,{ride:ride&&!tumble?{model:ride.userData.model,speed,gas:body?.gas||0,slip:body&&!body.air?max(abs(body.skid[0]),abs(body.skid[1])):0}:null,rain:game.rain,gale:stage.climate.state.wind,wet:stage.climate.state.wet,shore:game.on?clamp(1-abs(ground(avatar.x,avatar.z))/3)*(inside(avatar.x-9,avatar.z)||inside(avatar.x+9,avatar.z)||inside(avatar.x,avatar.z-9)||inside(avatar.x,avatar.z+9)?1:.25):0})
 else if(vol){rainGain.gain.value=game.rain*.2;vol.gain.value=ride?.035:0;engine.frequency.value=(ride?.userData.bike?68:42)+abs(speed)*5}
}
const seatEye=vec(),eyes_=vec();let next=0,oldIcon='',eyeY=0;const rig={in:0,two:0,aim:0,d:3.4,side:.42,at:0}
function render(){
 let a=avatar,two=ride?.userData.bike,ground_=wet?-.11:outings.boating?.02:outings.riding?outings.state.bus.G.position.y:floorY(a.x,a.z)+air
 // Height follows smoothly, so kerbs and springs do not shake the picture.
 let goal=ride&&live?body.y:ground_;eyeY=abs(goal-eyeY)>3?goal:mix(eyeY,goal,ride?.12:.28)
 let alt=live?eyeY:ground_,rush=ride?min(1,abs(speed)/24):sprint?.22:0,d=ride?live?two?3.7+rush*.9:5.1+rush*1.2:6.9:aim>0?2.26:wet?3.2:tumble?4.4:3.4+rush
 // The camera eases between walking, aiming and driving instead of jumping.
 const ease=(k,to,s)=>rig[k]=!live||clock-rig.at>.5?to:mix(rig[k],to,1-Math.exp(-frameTime*s));ease('in',ride?1:0,4);if(ride)ease('two',two?1:0,4);ease('aim',aim>0&&!ride?1:0,11);d=ease('d',d,aim>0?11:4.5);const gap=ease('side',ride?0:aim>0?.51:.42,6);rig.at=clock
 if(outings.boating)d+=2.2;else if(outings.riding)d+=6
 if(live&&aim<=0&&!tumble&&!(scope>0))d*=prefs.zoom||1
 let h=alt+mix(wet?.91:tumble?.7:1.47,mix(1.42,1.35,rig.two),rig.in),side=gap
 for(let t=.35;t<d;t+=.25){
 let x=a.x-sin(yaw)*t+cos(yaw)*side,z=a.z+cos(yaw)*t+sin(yaw)*side
 if(obstacle(x,z,.23,false,h+t*pitch-floorY(x,z))){d=max(.22,t-.24);break}
 }
 let x=a.x-sin(yaw)*d+cos(yaw)*side,z=a.z+cos(yaw)*d+sin(yaw)*side
 let level=h+d*Math.tan(pitch)+mix(mix(.30,.1,rig.aim),live?mix(.55,.35,rig.two):1.28,rig.in),room=!ride&&roomAt(a.x,a.z,.3)
 if(room)level=min(level,room.y+(room.ceil?.(...room.f.in(x,z))||0)+2.12) // stay below the lintel and the ceiling
 cam.position.set(x,max(floorY(x,z)+.45,level),z)
 cam.rotation.order='YXZ';cam.rotation.set(-pitch-mix(mix(.042,.018,rig.aim),.095,rig.in),-yaw,ride&&two?-body.lean*.16:0)
 if((shake>0||rush>.45&&ride)&&!settings.opt.calm){let k=shake*shake*.07+max(0,rush-.45)*.0035;cam.rotation.x+=sin(clock*61)*k;cam.rotation.y+=sin(clock*47+2)*k;cam.rotation.z+=sin(clock*53+4)*k*.7;cam.position.y+=sin(clock*71)*k*.4}
 if(d<.65)player.visible=false
 {const e=outings.eye(seatEye);if(e){player.visible=false;cam.position.copy(e);cam.rotation.set(-pitch,-yaw,0)}}
 let fov=mix(cam.fov,scope>0?9:spy?8:game.lens?(game.lens==='selfie'?62:lens_?24:44):aim>0&&!ride?47:55+rush*(ride?13:9),scope>0||spy?.12:.10)
 if(abs(fov-cam.fov)>.002){cam.fov=fov;cam.updateProjectionMatrix()}
 if(scope>0){player.visible=false;cam.position.set(a.x+sin(bearing)*.5,alt+1.72,a.z-cos(bearing)*.5);cam.rotation.set(tilt,-yaw,0)}
 if(prefs.eyes&&player.actor&&!spy&&!(scope>0)&&!game.lens&&!tumble&&!outings.boating&&!aboard()&&!game.bag.open){const A=player.actor;A.world('head',eyes_);const f=ride?.02:.13;player.visible=true;cam.position.set(eyes_.x+sin(yaw)*f,eyes_.y+.085,eyes_.z-cos(yaw)*f);cam.rotation.set(-pitch,-yaw,0)}
 if(spy){player.visible=false;cam.position.set(a.x+sin(yaw)*.3,alt+1.6,a.z-cos(yaw)*.3);cam.rotation.set(-pitch,-yaw,0)}document.body.classList?.toggle('spy',!!spy)
 if(game.lens==='selfie'&&!ride){player.visible=true;const d=.62,q=yaw+.12;cam.position.set(a.x+sin(q)*d,alt+1.63,a.z-cos(q)*d);cam.lookAt(a.x-sin(yaw)*.3,alt+1.56+pitch*.3,a.z+cos(yaw)*.3)}
 else if(game.lens&&!ride){player.visible=false;cam.position.set(a.x+sin(yaw)*.22,alt+1.56,a.z-cos(yaw)*.22);cam.rotation.set(-pitch,-yaw,0)}
 {const now=flight&&{p:cam.position.toArray(),yaw:-cam.rotation.y,pitch:cam.rotation.x,fov:55},s=flight&&screen==='hud'?aloft(now):screen==='start'?opening():glass_&&screen==='hud'?reflected():screen==='hud'&&packed_()?packed_():screen==='hud'&&staged()?staged():carried&&screen==='hud'?chase():orbit_&&screen==='hud'?circle():sessions?.shot(screen==='hud'?frameTime:0,filmInput());shot=s;if(s){cam.position.set(...s.p);cam.rotation.set(s.pitch,-s.yaw,0);if(abs(cam.fov-s.fov)>.01){cam.fov=s.fov;cam.updateProjectionMatrix()}}if(stage){stage.iris=s?.iris||0;stage.focus=s?.focus||10;inRoom_+=((roomLight?.on&&!ride&&roomAt(cam.position.x,cam.position.z)?1:0)-inRoom_)*min(1,frameTime*3);stage.exposure=(s?.ev||1)*(1+.5*inRoom_)}}
 if(told_>0&&(told_-=frameTime)<=0)$('captions').hidden=true
 if(flashed>0)flashed-=frameTime
 skyDome.position.copy(cam.position)
 sun.target.position.set(a.x,alt,a.z)
 if(!live)water.material.uniforms.tm.value=clock
 stand.visible=dist(a,hub)<290
 if(clock>next){
 next=clock+.097;game.hud();controls?.refresh()
 if(live&&game.on&&screen==='hud')help()
 for(let v of vehicles)v.visible=dist(a,v.position)<167
 for(let o of details)o.visible=dist(a,o.position)<(o.userData.reach||240)
 for(let [o,reach] of far){let c=o.geometry.boundingSphere;o.visible=hypot(c.center.x-a.x,c.center.z-a.z)<reach*(hd?1:.7)+c.radius}
 props?.update(a);if(game.on)lay_();hooks_.perch?.();for(const q of fine){const on=hypot(q.x-a.x,q.z-a.z)<q.reach;for(const o of q.list)o.visible=on}
 for(let o of batches){let c=o.boundingSphere.center;o.visible=hypot(c.x-a.x,c.z-a.z)<(o.geometry===grove?(hd?1220:770):live?420:305)+o.boundingSphere.radius}
 drawMap()
 let q=near(a),street=roadAt(a.x,a.z)
 let here=SITES.find(t=>hypot(t.x-a.x,t.z-a.z)<(t.near||45));place_=wet||outings.boating?'Naini Lake':here?here.name:dist(a,hub)<140?'Tallital':dist(a,{x:-941,z:-1210})<239?'Mallital':street.gap<16&&street.name?street.name:dist(a,q)<70?zone(q.s):DISTRICTS.reduce((m,d)=>hypot(d[1]-a.x,d[2]-a.z)<hypot(m[1]-a.x,m[2]-a.z)?d:m)[0]
 $('toast').style.opacity=notice>0?1:0;{const n=law.stars,W=$('wanted');W.hidden=!n;if(n&&W.dataset.n!=n){W.dataset.n=n;for(let i=0;i<5;i++)W.children[i].classList.toggle('lit',i<n)}W.classList.toggle('search',law.searching)}
 hud_.update({S:game.S,dt:.1,on:game.on,health,stamina,winded,place:place_,safe:!!settings.opt.safe,digital:game.on?digital(game.S):0,busy:wet||game.talking||game.phone.open,driving:ride?dash_():null,boating:outings.boating?afloat_():null});if(document.body.dataset)document.body.dataset.riding=ride||outings.boating?'1':'';if(keysLeft>0)keysLeft-=.1;$('keys').classList?.toggle('gone',keysLeft<=0||!!ride||outings.boating)
 $('hit').style.opacity=max(0,flash*1.66);document.body.dataset&&(document.body.dataset.lens=game.lens?'1':'')
 let lead=game.lead();$('marker').hidden=!lead&&!stun
 if(lead){
 let angle=delta(yaw,atan2(lead.next.x-a.x,a.z-lead.next.z))
 $('marker').innerHTML='<span style="display:inline-block;transform:rotate('+angle+'rad)">↑</span>  '+Math.round(lead.left)+' m'
 if(waypoint&&dist(a,waypoint)<5){waypoint=null;toast('Arrived')}
 }
 if(stun)$('marker').textContent='Help is coming'
 let close=nearby(),lift=!close&&station_()>=0,icon=ride?'exit':lift?'cable':close?.userData.bike?'bike':'car'
 if(oldIcon!==icon){$('enter').innerHTML=icons[icon];$('trigger').innerHTML=icons[ride?'drive':'bullet'];oldIcon=icon}
 $('enter').hidden=wet||aboard()||(!ride&&!close&&!lift)
 $('aim').hidden=$('jump').hidden=!!ride||wet||aboard()||game.talking;$('horn').hidden=!ride||game.talking
 $('right').hidden=$('info').hidden=wet||aboard()
 let status=ride?(live?'':icons[ride.userData.bike?'bike':'car']+'<span>'+Math.round(abs(speed)*3.6)+' <small>km/h · '+Math.ceil(ride.userData.integrity)+'% · '+(tank(ride.userData.model).fuel==='battery'?'charge ':'fuel ')+Math.ceil(cond(ride).fuel/tank(ride.userData.model).cap*100)+'%</small></span>'):inHand_()
 $('info').hidden||=!status
 if($('info').dataset.value!==status){$('info').innerHTML=status;$('info').dataset.value=status}
 }
 if(!stage)return renderer.render(scene,cam)
 if(salon_&&rides){salonRoom||=createSalon(renderer,rides,stage.q.name==='low');return salonRoom.draw(salon_(frameTime),frameTime)}
 const shore=near(a),lakeNear=hypot(shore.x-x,shore.z-z)<420||wet,damp=stage.U.gPool.value>.03&&stage.q.mirror
 stage.mirrorPlane=damp&&!wet&&hypot(shore.x-x,shore.z-z)>9?{normal:slopeAt(a.x+sin(yaw)*3,a.z-cos(yaw)*3),point:vec(a.x,floorY(a.x,a.z)+.02,a.z)}:lakeNear?{normal:up,point:vec(0,-.095,0)}:null
 // Indoors the floor is the mirror, and the room itself is what polished things reflect.
 town_.update(player.position,game?.S.hour??9,clock);if(game?.S)telly.update(rooms,player.position,game.S,clock);screens.update(frameTime);if(custom)screens.people(custom);roomLight.update(props.rooms,cam.position,{lit:id=>lampsOn(id),dt:frameTime});const indoors=roomLight.on&&!ride?roomAt(cam.position.x,cam.position.z):null;stage.climate.room=roomLight.on?roomLight.room.box.id:null
 if(indoors&&stage.q.mirror)stage.mirrorPlane={normal:up,point:vec(cam.position.x,floorY(a.x,a.z)+.012,cam.position.z)}
 {const F=stage.U.gFeet.value;let i=0;if(indoors){for(const g of [player,...crew.filter(g=>g!==player&&!g.driver&&g.visible&&g.parent?.visible&&dist(g.position,a)<9)]){if(i>5)break;F[i++].set(g.position.x,floorY(g.position.x,g.position.z),g.position.z,1)}}for(;i<6;i++)F[i].w=0}
 stage.probeAt=ride?vec(a.x,alt+1.1,a.z):indoors?vec(...(([x,z])=>[x,indoors.y+(floorY(a.x,a.z)-indoors.y)+1.35,z])(indoors.f.out(indoors.u,indoors.D/2))):shiny;stage.hidden=ride?[ride,player]:[near_ride,player]
 stage.moving=[ride&&{group:ride,half:ride.userData.bike?[.5,.95,1.0]:[1.02,1,2.25],lift:ride.userData.bike?1.32:1.12},!ride&&{group:player,half:[.5,1,.5],lift:1.08},...traffic.filter(g=>g.visible&&dist(g.position,a)<140).map(group=>({group,half:[1.3,1.6,group.userData.model==='bus'?4.4:2.3],lift:1.66})),...crew.filter(g=>g!==player&&!g.driver&&g.visible&&g.parent?.visible&&dist(g.position,a)<80).map(group=>({group,half:[.5,1,.5],lift:1.04}))].filter(Boolean)
 stage.blur=ride?.6:.16;stage.draw(frameTime,player.position);pages()
 voices?.update(frameTime,screen==='hud'&&!game.talking)
}
let frameTime=1/60
// Pictures on the page that are drawn by the game: the other end of a video call, and whatever a panel asks for by its canvas.
let salon_=null,salonRoom=null,portrait=null,meals=null,gearFor=null
const thumbs=new Map(),wants_=[],thumb_=live?Object.assign(document.createElement('canvas'),{width:128,height:112}):null,panes=new Map(),SCENES=live?Object.assign(new Image(),{src:'gram.webp'}):null,HEADS=live?Object.assign(new Image(),{src:'faces.webp'}):null,soft_=live?Object.assign(document.createElement('canvas'),{width:27,height:36}):null
const behind=n=>(g,W,H)=>{if(!SCENES.complete||!SCENES.width)return;const s=SCENES.width/COLS_,b=soft_.getContext('2d');b.drawImage(SCENES,n%COLS_*s+s*.125,Math.floor(n/COLS_)*s,s*.75,s,0,0,27,36);g.imageSmoothingQuality='high';g.drawImage(soft_,0,0,W,H)}
const looksOf=(id,suit)=>({name:figureOf(id,suit),tint:WARDROBE[id]?wearOf(id,suit,game.looks.raw(id)):null})
function pages(){
 if(!portrait)return;const c=game.calls.call
 if(c?.video&&c.state==='connected'&&game.phone.open){const S=game.S,rain=['rain','storm'].includes(S.weather),dark=S.hour<6||S.hour>18.6,home=S.hour>20.5||S.hour<7,at={kabir:'garage',meera:'mallital',savitri:'cafe-window',arjun:'mountains',leela:'temple',tara:'shop-sweets',ayaan:'cafe-window'}[c.who]||'bazaar',n=PICS.indexOf(home?'cafe-window':dark?'night':rain&&at!=='garage'&&at!=='cafe-window'?'tallital-rain':at),suit=S.people?.[c.who]?.worn||0
  portrait.draw($('facecam'),{...looksOf(c.who,suit),near:true,sway:sin(clock*.9)*.006,turn:sin(clock*.31)*.07,away:clock%9<1.1,gap:c.weak?700:80,mood:{talk:clock%7<4.4,cold:S.weather==='snow'},back:behind(n),front(g,W,H){
   if(dark){g.fillStyle='#0a122244';g.fillRect(0,0,W,H)}if(c.weak){const b=soft_.getContext('2d');b.drawImage(g.canvas,0,0,27,36);g.imageSmoothingEnabled=false;g.drawImage(soft_,0,0,W,H);g.imageSmoothingEnabled=true;return}
   const i=SHEET_.names.indexOf(figureOf(S.who,S.worn));if(i>=0&&HEADS.complete&&HEADS.width){const q=HEADS.width/SHEET_.cols;g.save();g.beginPath();g.roundRect?g.roundRect(W-74,H-96,64,86,9):g.rect(W-74,H-96,64,86);g.clip();g.drawImage(HEADS,i%SHEET_.cols*q+q*.13,Math.floor(i/SHEET_.cols)*q,q*.74,q,W-74,H-96,64,86);g.restore()}}})}
 if(wants_.length&&!$('pack')?.hidden){const m=wants_[0],o=turned_(m),c=thumb_;if(!o){wants_.shift();thumbs.set(m,'')}else{portrait.forget();if(portrait.draw(c,{thing:o,size:o.userData.size*1.04,turn:-.6,gap:0})){wants_.shift();const u=c.toDataURL();thumbs.set(m,u);for(const e of $('pack').querySelectorAll('[data-m="'+m+'"]')){e.style.backgroundImage='url('+u+')';e.innerHTML=''}}portrait.forget()}}
 for(const [id,of] of panes){const cv=$(id);if(cv&&cv.offsetParent)portrait.draw(cv,of(clock))}
}
// Lamps burn while a shop is open and in a home from dusk, or whenever somebody has switched them on.
const lampsOn=id=>{const r=rooms.find(r=>r.store.id===id);return !r?1:r.dark?0:r.store.home||r.open!==false?1:.06}
// ---- cameras that are nobody's eyes
let shot=null,openT=0,orbit_=null,sandbox=false,filmKeys={},filmLook={x:0,y:0}
const filming=()=>sessions?.mode==='film'
function opening(){openT+=frameTime;const L=lengthOf(OPENING),t=settings.opt.calm?L:openT,q=along(OPENING,min(L,t)),d=settings.opt.calm?0:max(0,openT-L);return {...q,yaw:q.yaw+sin(d*.05)*.16,fov:lensOf(q.mm)}}
let carried=null
// A thing turned over on its own: centred on its middle and no bigger than the picture.
function turned_(m){const o=props.make(m);if(!o)return null;const g=new T.Group(),b=new T.Box3();for(const c of o.children){c.geometry.computeBoundingBox();b.union(c.geometry.boundingBox)}const c=b.getCenter(vec()),d=b.getSize(vec());o.position.set(-c.x,-c.y,-c.z);o.updateMatrix();g.add(o);g.userData.size=max(hypot(d.x,d.z),d.y)*1.18;return g}
// Cash machines, and things put down in the town close by.
const laid=new Map(),booths=[],hooks_={}
// One set at the exercise ground. Moving off, or getting up, ends it.
let effort=null
// The pack stands beside the mat while its owner exercises, and beside the bed while they lie on it.
let laid_=null
function setDown(){const on=!!(effort||seated?.lie)&&!!props?.make;if(on===!!laid_)return;if(!on){laid_.removeFromParent();laid_=null;return}const o=props.make('pack_'+(game.bag.look().pack||'day'),{color:null});if(!o)return;const a=heading,f=seated.lie&&seated.from,x=f?f.x:seated.x+cos(a)*1.02-sin(a)*.25,z=f?f.z:seated.z+sin(a)*1.02+cos(a)*.25;laid_=new T.Group();laid_.add(o);laid_.position.set(x,floorY(x,z),z);const b=new T.Box3().setFromObject(o);o.position.y-=b.min.y-laid_.position.y;laid_.rotation.y=.6-a;scene.add(laid_)}
function sweat_(dt){if(!effort)return;if(!seated?.gym){const e=effort;effort=null;if(player.actor)player.actor.mood.board=null;game.trained(e);return}effort.k=work(game.S,effort,dt);if(effort.reps!==effort.said){effort.said=effort.reps;if(effort.reps)toast(effort.reps+' of '+effort.most,1.4)}stamina=max(0,effort.air);if(effort.done)sit(null)}
function lay_(){for(const b of booths){if(!b.o&&props?.make&&dist(b.q,avatar)<90){const k=props.make('atm');if(k){b.o=new T.Group();b.o.add(k);k.position.z=-.24;k.updateMatrix();b.o.position.set(b.q.x,floorY(b.q.x,b.q.z),b.q.z);b.o.rotation.y=b.q.a;scene.add(b.o)}}if(b.o)b.o.visible=dist(b.q,avatar)<90}
 const L=game.S.dropped||[];for(const [q,o] of laid)if(!L.includes(q)){scene.remove(o);laid.delete(q)}for(const q of L){let o=laid.get(q);if(!o){if(!props?.make||dist(q,avatar)>60)continue;const m=thing(q.id).m,k=m&&props.make(m);if(!k)continue;o=new T.Group();o.add(k);const b=new T.Box3();for(const c of k.children){c.geometry.computeBoundingBox();b.union(c.geometry.boundingBox)}const s=b.getSize(vec()),flat=s.y>1.2*max(s.x,s.z)&&s.y>.12;if(flat){k.rotation.x=PI/2;k.position.y=-b.min.z+.002}else k.position.y=-b.min.y+.002;k.updateMatrix();o.position.set(q.x,floorY(q.x,q.z),q.z);o.rotation.y=(q.x*7+q.z*3)%6;scene.add(o);laid.set(q,o)}o.visible=dist(q,avatar)<60}}
// ---- from one person to another: straight up, over the town in a shallow arc, and down to the view that play goes on with.
let flight=null
const ridge=(a,b)=>{let y=0;for(let i=0;i<=24;i++){const t=i/24;y=max(y,floorY(mix(a.x,b.x,t),mix(a.z,b.z,t)))}return y}
function lift_(run,to){
 const from={x:cam.position.x,y:cam.position.y,z:cam.position.z,yaw:-cam.rotation.y,pitch:cam.rotation.x},far=hypot(to.x-from.x,to.z-from.z),in0=!!roomAt(avatar.x,avatar.z),up=clamp(70+far*.06,80,190),top=max(ridge(from,to)+45,from.y+up)
 const way=far>12?atan2(to.x-from.x,from.z-to.z):from.yaw;flight={t:0,from,to,run,way,top,far,in0,up:1.7,across:clamp(.9+far/900,1,2.9),down:2.1,done:false,rate:1};clearInput();if(ride)ride.userData.ridden=false
 flag('fly','1');if(in0)veil(true)
}
const flag=(k,v)=>{const d=document.body.dataset;if(d){if(v)d[k]=v;else delete d[k]}}
const veil=on=>{$('curtain').textContent='';$('curtain').className=on?'quick on':'quick'}
function soar(dt){
 const f=flight;f.t+=dt*f.rate;immunity=max(immunity,1)
 if(f.in0&&f.t>.35&&!f.out){f.out=true;veil(false)}
 if(!f.done&&f.t>=f.up+f.across*.35){f.done=true;f.run();f.home=!!roomAt(avatar.x,avatar.z)}
 const end=f.up+f.across+f.down;if(f.home&&f.t>end-.45&&!f.dark){f.dark=true;veil(true)}
 if(f.t>=end){flight=null;flag('fly');if(f.home)later.push({t:.12,run:()=>veil(false)})}
}
function aloft(now){
 const f=flight,S=t=>{t=clamp(t,0,1);return t*t*t*(t*(6*t-15)+10)},turn=(a,b,t)=>a+delta(a,b)*t,t=f.t
 if(f.in0&&t<.35)return now
 if(t<f.up){const k=S(t/f.up),y=mix(max(f.from.y,f.in0?floorY(f.from.x,f.from.z)+9:0),f.top,k);return {p:[f.from.x,y,f.from.z],yaw:turn(f.from.yaw,f.way,S((t-.5)/(f.up-.5))),pitch:mix(f.from.pitch,-.46,S(t/f.up*1.3)),fov:mix(55,62,k)}}
 // The last stretch leads into the ordinary view, wherever that is by now.
 const e=now.p,back=min(60,f.far*.2),over=[e[0]-sin(f.way)*back,f.top,e[2]+cos(f.way)*back]
 if(t<f.up+f.across){const k=S((t-f.up)/f.across);return {p:[mix(f.from.x,over[0],k),f.top+sin(k*PI)*min(40,f.far*.03),mix(f.from.z,over[2],k)],yaw:f.way,pitch:mix(-.46,-.50,k),fov:62}}
 const q=(t-f.up-f.across)/f.down,k=S(q),roof=f.home?floorY(e[0],e[2])+14:e[1];return {p:[mix(over[0],e[0],S(q*1.15)),mix(over[1],roof,k),mix(over[2],e[2],S(q*1.15))],yaw:turn(f.way,now.yaw,S((q-.35)/.65)),pitch:mix(-.50,f.home?-.9:now.pitch,S((q-.3)/.7)),fov:mix(62,now.fov,k)}
}
function chase(){const v=carried,a=-v.rotation.y+(yaw-heading)*.6,x=v.position.x-sin(a)*6.4,z=v.position.z+cos(a)*6.4;return {p:[x,max(floorY(x,z)+.6,v.position.y+2.5),z],yaw:a,pitch:-.2,fov:58}}
// High enough that no roof stands between the camera and the place, all the way round.
function above(o){for(;o.h<48;o.h+=3){let ok=true;for(let i=0;i<20&&ok;i++){const a=i/20*TAU;for(let k=1;k>.45&&ok;k-=.13){const x=o.x+sin(a)*o.r*k,z=o.z-cos(a)*o.r*k,top=max(floorY(o.x+sin(a)*o.r,o.z-cos(a)*o.r)+7,o.y+o.h),y=o.y+4+(top-o.y-4)*k;ok=!obstacle(x,z,1.5,false,y-floorY(x,z)-1)&&y>floorY(x,z)+1.5}}if(ok)break}return o}
// Two people talking: over a shoulder, on the one who speaks, a different size with every line. The old view stays when walls leave no room.
let scene_=null
function staged(){
 const t=game.talk,p=t?.with;if(!p||settings.opt.calm||ride||wet||aboard()||seated||t.call){scene_=null;return null}
 const line=t.lines[t.i],mine=line[0]==='you',key=t.i;if(scene_?.t!==t)scene_={t,key:-1,at:0,q:null};if(scene_.key!==key){scene_.key=key;scene_.at=clock;scene_.q=null
  const A=mine?p:avatar,B=mine?avatar:p,a=atan2(B.x-A.x,A.z-B.z),d=hypot(B.x-A.x,B.z-A.z),wide=t.i===0||t.choices&&t.i===t.lines.length-1&&t.lines.length>2,y0=floorY(A.x,A.z),y1=floorY(B.x,B.z)
  if(d>.5)for(const s of mine?[-1,1]:[1,-1]){const back=wide?1.25:.80,side=wide?.80:.52,x=A.x-sin(a)*back+cos(a)*side*s,z=A.z+cos(a)*back+sin(a)*side*s,r=roomAt(x,z,.2);if(obstacle(x,z,.22)||!!r!==!!roomAt(avatar.x,avatar.z))continue;const y=max(y0,floorY(x,z))+1.62,ty=y1+(wide?1.0:1.22),tx=B.x-sin(a)*0,h=hypot(tx-x,B.z-z);scene_.q={p:[x,y,z],yaw:atan2(tx-x,z-B.z)-s*(wide?.10:.06),pitch:Math.atan2(ty-y,h),fov:wide?46:34,side:s};break}}
 if(!scene_.q)return null;const k=min(1,(clock-scene_.at)/7);return {...scene_.q,fov:scene_.q.fov*(1-.05*k)}
}
// Out of the mirror, looking back at whoever stands before it.
let glass_=null,cuff_=null,caller_=null,brolly_=null
function reflected(){const a=atan2(avatar.x-glass_.eye[0],glass_.eye[1]-avatar.z);return {p:[glass_.eye[0]-sin(a)*.0,glass_.y-.12,glass_.eye[1]],yaw:a,pitch:-.13,fov:64}}
// The pack lies open: the view comes round to the front, with its owner on the free side of the screen.
let packed__=null
function packed_(){
 if(!game.bag?.open||game.bag.other||ride||wet||settings.opt.calm){packed__=null;return null}
 if(!packed__){packed__={q:null};const a=player.actor?-player.rotation.y:heading,y=floorY(avatar.x,avatar.z);for(const o of [.35,-.35,.9,-.9,1.5,-1.5]){const b=a+o,x=avatar.x+sin(b)*2.35,z=avatar.z-cos(b)*2.35,h=max(floorY(x,z)+.5,y+1.45);let ok=!obstacle(x,z,.2)&&!!roomAt(x,z,.2)===!!roomAt(avatar.x,avatar.z)&&h<y+2.2;for(let t=.5;t<2.2&&ok;t+=.4)ok=!obstacle(avatar.x+sin(b)*t,avatar.z-cos(b)*t,.12);if(ok){packed__.q={p:[x,h,z],yaw:b+PI+.44,pitch:-atan2(h-y-1.02,2.35),fov:44};break}}}
 return packed__.q
}
function circle(){orbit_.t+=settings.opt.calm?0:frameTime;const a=orbit_.a+orbit_.t*.06,r=orbit_.r,x=orbit_.x+sin(a)*r,z=orbit_.z-cos(a)*r,y=max(floorY(x,z)+7,orbit_.y+orbit_.h);return {p:[x,y,z],yaw:a+PI,pitch:-atan2(y-orbit_.y-4,r),fov:46}}
function filmInput(){const k=filmKeys,o={x:(k.KeyD||0)-(k.KeyA||0)+joy.x,y:(k.KeyW||0)-(k.KeyS||0)+joy.y,up:(k.Space||0)-(k.ControlLeft||0),fast:k.ShiftLeft,yaw:filmLook.x,pitch:filmLook.y};if(filming())joy.x=joy.y=0;filmLook.x=filmLook.y=0;return o}
const slopeAt=(x,z)=>vec((floorY(x-1,z)-floorY(x+1,z))/2,1,(floorY(x,z-1)-floorY(x,z+1))/2).normalize()
let last=0,elapsed=0,count=0,acc=0
// The world moves in steps of a sixtieth of a second. Faster screens see the moments in between.
const before={at:{x:0,z:0},yaw:0,eye:0},held=[];let turned=0
function movers(f){f(player);for(const g of vehicles)if(g.visible)f(g);for(const g of traffic)if(g.visible)f(g);if(outings.hull?.visible)f(outings.hull);for(const g of cruisers)if(g.visible&&g!==ride)f(g);for(const n of crowd)if(n.on&&!n.rag)f(n.g)}
function remember(){before.at.x=avatar.x;before.at.z=avatar.z;before.yaw=yaw;before.set=true;movers(o=>{const w=o.userData.last_??={p:new T.Vector3(),q:new T.Quaternion()};w.p.copy(o.position);w.q.copy(o.quaternion);w.at=clock})}
function between(k){
 const jump_=dist(before.at,avatar);if(!before.set||tumble||jump_>1.6||k>=1)return render()
 held.length=0;movers(o=>{const w=o.userData.last_;if(!w||clock-w.at>.05||w.p.distanceToSquared(o.position)>2.6)return;held.push([o,o.position.x,o.position.y,o.position.z,o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w]);o.position.lerpVectors(w.p,o.position,k);o.quaternion.slerpQuaternions(w.q,o.quaternion,k)})
 const x=avatar.x,z=avatar.z,y=yaw;avatar.x=mix(before.at.x,x,k);avatar.z=mix(before.at.z,z,k);yaw-=turned*(1-k)
 render()
 avatar.x=x;avatar.z=z;yaw=y;for(const [o,a,b,c,...q] of held){o.position.set(a,b,c);o.quaternion.set(...q)}
}
let tempo=1,booting=live&&!coming?1:0
if(booting)setTimeout(()=>porch.ready(),30000) // the menu comes up even if a picture never arrives
function frame(t){
 requestAnimationFrame(frame)
 let dt=min(.12,(t-last)/1000);last=t;frameTime=dt;if(stage&&screen==='hud')stage.pace(dt*1000)
 controls?.poll(dt)
 if(booting&&rides&&portrait&&++booting>4){booting=0;porch.ready()}
 if(vr.on)return
 sessions?.update(dt);if(coop.on&&screen!=='start')coop.update(dt);if(screen==='hud')radio.update(dt,{ac,out:buses.radio,can:game.on&&!game.talking&&!game.calls.busy})
 if(filming()&&sessions.film.still&&screen==='hud'){render();return}
 if(screen!=='hud'){if(screen==='pause')pages();if(screen==='start'){if(!game.on)game.tick(dt);acc=min(acc+dt,.05);while(acc>=1/60){clock+=1/60;roads_.update(1/60);town.update(1/60);acc-=1/60}render()}return}
 // Time runs thin while somebody is being chosen and while the view is in the air.
 const want=wheel.on?.18:flight?(flight.t<flight.up?.35:1):1;tempo+=(want-tempo)*min(1,dt*9);if(flight){soar(dt)}
 acc+=dt*tempo
 while(acc>=1/60){if(live&&acc<2/60)remember();step(1/60);acc-=1/60;if(live)turned=yaw-before.yaw}
 if(live)between(acc*60);else render()
 controls?.tick();elapsed+=dt;count++
 if(elapsed>5){
 console.log('fps '+(count/elapsed).toFixed(1)+' draw '+renderer.info.render.calls+' tris '+renderer.info.render.triangles+' '+[avatar.x,avatar.z,yaw].map(x=>x.toFixed(2))+' '+(ride?ride.userData.bike?'bike':'car':wet?'swim':'foot')+' hp '+health)
 elapsed=count=0
 }
}
heading=yaw
const planner_=createPlanner({$,live,esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),inr,opened(on){if(on)document.exitPointerLock?.()}}),machines_=createMachines({$,live,machines:MACHINES,tone:(...a)=>tone(...a)})
const game=createGame({
 T,scene,cam,sun,hemi,stage,dome:skyDome,water,canopy,asphalt,night,lamps,hd,$,storage:localStorage,roads:city.roads,places:[...city.places.filter(p=>!SITES.some(s=>hypot(s.x-p[1],s.z-p[2])<45)),...SITES.map(s=>[s.name,s.x,s.z])],
 blocked:(x,z)=>!!obstacle(x,z,.95,true)||inside(x,z),
 prop(parts){let g=grp();for(let [c,...p] of parts)box(g,c,...p);weld(g);g.visible=false;return g},
 rooms,roomAt,stalls:[...front.stalls,...outings.stalls],BEDS,uses:[...rooms.flatMap(r=>(r.store.layout==='cinema'?[]:r.seats||[]).map(q=>({...q,r:.8,label:'Sit down',run:g=>g.sit(q)}))),...grounds.uses,...front.uses,...upland.uses,...gymYard.uses,...outings.uses,...civic.uses],light:front.light,admit:what=>what==='golf'?grounds.links.start():upland.admit(),round:grounds.links.card,board:board_,scope(a,t){scope=8;bearing=a;tilt=t}, earth:()=>earth_,sites:()=>sites_,planner:o=>planner_.open(o),machine:(k,f)=>machines_.play(k,f),drafting:()=>planner_.on||machines_.on,guide:q=>{waypoint=q;toast('Marked on the map')},human,park,safe,verge,floorY,toast,tone,travel,screenMode,clearInput,restore,player,
 kind:()=>ride?ride.userData.bike?'bike':'car':null,slot:()=>vehicles.indexOf(ride),vid:()=>ride?.userData.vid,
 closest(kind){let best=null,d=1e9;for(let v of vehicles)if(!!v.userData.bike===(kind==='bike')&&v.userData.integrity>0&&dist(v.position,avatar)<d){best=v;d=dist(v.position,avatar)}return best},
 supply(i){repair(i);{const v=vehicles[i],c=cond(v),t=tank(v.userData.model);c.fuel=max(c.fuel,t.cap*.3)}if(i)park(vehicles[1],-68.1,-42.26,1.62);else park(vehicles[0],-74.7,-42.15,-1.5)},
 // A second try that needs a vehicle finds one that runs close by.
 fetch(kind){const near=this.closest(kind);if(near&&dist(near.position,avatar)<45)return;const b=bay(avatar.x,avatar.z);if(!b)return;const v=repair(kind==='bike'?1:0),c=cond(v);c.fuel=max(c.fuel,tank(v.userData.model).cap*.3);park(v,...b)},
 remount(i,kind,p){if(p.vid)i=vehicles.findIndex(v=>v.userData.vid===p.vid);if(!vehicles[i])i=kind==='bike'?1:0;ride=p.vid?vehicles[i]:repair(i);ride.userData.touched=ride.userData.ridden=true;avatar=point(p.x,p.z);air=vy=speed=0;if(p.yaw!=null)heading=yaw=p.yaw;else{let r=game.net.snap(p.x,p.z).e,n=game.net.nodes;heading=yaw=atan2(n[r.b].x-n[r.a].x,n[r.a].z-n[r.b].z)}park(ride,p.x,p.z,heading)},
 // Vehicles that belong to somebody or are out on hire. A new one gets the next number, so no two are ever the same.
 spawn(model,color,at,kept=true){const b=bay(at.x,at.z);if(!b)return null;const v=motor(twoWheels(model),color,model);v.userData.model=model;v.userData.color=color;cond(v);v.userData.touched=true;v.userData.kept=kept;vehicles.push(v);park(v,...b);return v},
 // The showroom studio takes the place of the town on the screen while it is asked for.
 get salonReady(){return !!rides},calm:()=>!!settings.opt.calm,salon:live?f=>{salon_=f;if(!f)salonRoom?.leave()}:null,
 retire(v){const i=vehicles.indexOf(v);if(i<2||v===ride)return false;if(lifted===v)lifted=null;vehicles.splice(i,1);v.userData.body?.dispose();const k=garage_.indexOf(v);if(k>=0)garage_.splice(k,1);scene.remove(v);v.traverse(o=>{if(o.userData.private)o.geometry.dispose()});return true},
 sweep(){for(const v of vehicles.filter(v=>v.userData.kept))this.retire(v)},
 respray(v,color){const i=vehicles.indexOf(v);if(i<2||v.userData.integrity<100)return null;v.userData.color=color;v.userData.integrity=99;const n=repair(i);n.userData.kept=v.userData.kept;return n},
 byId:id=>vehicles.find(v=>v.userData.vid===id)||null,
 bring(v,at){const b=bay(at.x,at.z);if(!b||v===ride)return false;park(v,...b);return true},
 tail:v=>{const h=-v.rotation.y,l=(v.userData.half||HALVES.suv)[1]+.45;return {x:v.position.x-sin(h)*l,z:v.position.z+cos(h)*l}},
 // A place beside the driver, behind the rider or in the stern, for somebody who comes along.
 vessel:()=>outings.boating?outings.hull:outings.riding?service_:null,
 seat(g,v,place=1){const boat=v===outings.hull,bus=v===service_,two=v.userData.bike,i=v.userData.body?.info,crew=boat&&outings.state.boat?.crew
  g.board=boat?{hip:[0,.40,crew?-1.2:1.14],yaw:crew?PI:0,pitch:.05,roll:0,sit:1,feet:[[-.13,.0,crew?-.75:.7],[.13,.0,crew?-.75:.7]],hands:[null,null]}:bus?{hip:[.42,1.42,-.42],yaw:0,pitch:.05,roll:0,sit:1,feet:[[.3,1.02,-.92],[.54,1.02,-.92]],hands:[null,null]}:!i?{hip:[-.4,.6,0],yaw:0,pitch:0,roll:0,sit:1,feet:[[-.5,.2,-.4],[-.3,.2,-.4]],hands:[null,null]}:two?{hip:[0,i.hip[1]+.03,i.hip[2]+.36],yaw:0,pitch:.08,roll:0,sit:1,feet:i.feet.map(([x,y,z])=>[x*1.08,y,z+.30]),hands:[null,null]}:{hip:[-abs(i.hip[0]),i.hip[1],i.hip[2]],yaw:0,pitch:0,roll:0,sit:1,feet:i.feet.map(([x,y,z])=>[x-i.hip[0]-abs(i.hip[0]),y,z]),hands:[null,null]}
  if(!place&&i&&!boat&&!bus)g.board={hip:i.hip,yaw:0,pitch:0,roll:0,sit:1,feet:i.feet,hands:[null,null]}
  g.userData.keep=true;v.add(g);g.position.set(place===3&&i?abs(i.hip[0])*2:0,0,place>1&&i&&!two?.92:0);g.rotation.set(0,0,0);g.driver=v;return true},
 unseat(g){scene.add(g);g.driver=null;g.board=null;if(g.actor){g.actor.mood.board=null;g.actor.mood.sit=false}},
 wreck(){let best=null;for(let v of vehicles)if(v.userData.integrity<100&&dist(v.position,avatar)<30&&(!best||v.userData.integrity<best.userData.integrity))best=v;return best},
 fix:v=>repair(vehicles.indexOf(v)),
 garage:()=>vehicles.filter((v,i)=>i<2||v.userData.touched).map((v,i)=>[v,i<2||v.userData.kept?0:1,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,18).map(([v])=>({...(v.userData.kept?{kept:1}:null),id:v.userData.vid,x:v.position.x,z:v.position.z,a:-v.rotation.y,ok:v.userData.integrity,c:cond(v),...(v.userData.vid[0]==='s'?{made:[!!v.userData.bike,v.userData.color??0x8b989c,v.userData.model]}:null)})),
 homes,civic,pictures,events,rescue,counter:(g,p)=>outings.counter(g,p),outing:g=>outings.reach(g),anchor:()=>outings.anchor(),sit,recline(){const r=homes.of(game.S.who)?.r;if(r?.lie)sit(r.lie)},get seated(){return seated},spot:seatOf,figure,snap,district:nearest,nose:noseOf,mark:q=>{waypoint=q},touch:()=>live&&document.body.className!=='desk',buzz:()=>{controls?.rumble(.25);try{live&&navigator.vibrate?.(180)}catch{}},
 finder:()=>atlas.all(),pin:(q,n)=>atlas.pin(q,n),chart,
 flash(){$('hit').style.opacity=0;flashed=.16},wanted:()=>law.stars>0,unwell:()=>stun>0||tumble||rising>0||aboard()||!!boarding||wet,owned:()=>vehicles.filter((v,i)=>i<2||v.userData.touched),
 // The computers: what the glass in the room shows, who sits at the others, and where printed sheets hang.
 desk:(p,back)=>game.cyber.counter(p,back),desktone(k){const q={click:[1250,.03,1100],key:[1700+400*Math.random(),.018,1500],print:[180,.5,210],scan:[320,.7,520],won:[660,.3,990]}[k];if(q)tone(...q)},
 monitor:a=>screens?.mirror(a,a&&glassAt(a)),typing(on,low){if(player.actor)player.actor.mood.board=on?typing(true,low):null;atDesk=on?{low}:null},
 posters:l=>screens?.posters(l,id=>{const r=rooms.find(r=>r.store.id===id);if(!r)return null;const q=r.bill||{u:r.u+r.W/2-.42,v:-.06},[x,z]=r.f.out(q.u,q.v);return {p:[x,r.y+1.62,z],turn:r.f.ang}}),
 // The tailor: how far the sleeves reach, the view out of her glass, and whoever has come in to ask.
 // A quiet place at the side of the way, turned to the road, and always the same one.
 live,cashbox(q){booths.push({q,o:null});solid(q.x,q.z,.66,.5,q.a,1.6)},murmur(sec,id){sound?.murmur(min(sec,9),Object.keys(data.contacts).indexOf(id)+1)},big(b,p){const s=b.querySelector('.shots');if(s&&p.img)s.onclick=()=>{const f=$('full');f.innerHTML='';const i=new Image();i.src=p.img;i.alt=p.subject;i.className='f-'+(p.edit||'none');f.append(i);f.hidden=false;f.onclick=()=>{f.hidden=true}}},marks:SITES,wall:(...q)=>solid(...q),nook(x0,z0,r){for(let d=0;d<40;d+=1)for(let i=0;i<max(1,d*3);i++){const t=i/max(1,d*3)*TAU,x=x0+cos(t)*d,z=z0+sin(t)*d,R=roadAt(x,z);if(R.gap<.5+r||inside(x,z)||roomAt(x,z)||obstacle(x,z,r+.35))continue;let a=0,best=1e9;for(let k=0;k<24;k++){const b=k/24*TAU,g=roadAt(x+sin(b)*3,z+cos(b)*3).gap;if(g<best&&!obstacle(x+sin(b)*1.2,z+cos(b)*1.2,.3)){best=g;a=b}}return {x,z,a}}return {x:x0,z:z0,a:0}},
 cuff(cm){cuff_=cm??null},glass(G){glass_=G||null;if(live)renderer.domElement.style.transform=G?'scaleX(-1)':'';if(G){avatar={x:G.at[0],z:G.at[1]};heading=yaw=atan2(G.eye[0]-avatar.x,avatar.z-G.eye[1]);pushX=pushZ=0}},
 caller(store,id){const r=store&&rooms.find(r=>r.store.id===store),b=r&&(r.bill||{u:r.u+r.W/2-.42});if(!r||!r.open){if(caller_)caller_.visible=false;return null}
  if(!caller_){caller_=human(false,0x7b3f52,'caller');caller_.userData.keep=true;scene.add(caller_)}
  const u=max(r.u-r.W/2+.9,min(r.u+r.W/2-.9,b.u+(b.u>r.u?-.5:.5)));let at=null;for(const v of [1.05,1.35,1.7,2.1]){const [x,z]=r.f.out(u,v);if(!obstacle(x,z,.26)){at=[x,z];break}}if(!at)at=r.f.out(r.u,1.3);caller_.visible=true;caller_.position.set(at[0],r.y,at[1]);caller_.rotation.y=-atan2(r.door[0]-at[0],at[1]-r.door[1]);caller_.pose(0,.03,false,false,false);return {x:at[0],z:at[1]}},
 customers(l,r){if(screens&&r&&(l||custom)){screens.customers(l,r);custom=l?r:null}},
 phoning(o){if(o)document.exitPointerLock?.()},reload:()=>reload_(),
 // Where the torch points: the one in the hand, or the small light on the back of the telephone.
 beam(){if(ride||!game.on)return null;const f=vec(sin(yaw),-.16-pitch*.7,-cos(yaw)).normalize(),y=floorY(avatar.x,avatar.z);if(hands_.ready&&hands_.held==='torch'){const o=player.actor?.holds?.r?.o,p=o?vec().setFromMatrixPosition(o.matrixWorld):vec(avatar.x+cos(yaw)*.2,y+1.1,avatar.z+sin(yaw)*.2);return {p:p.addScaledVector(f,.14),d:f,k:90}}
  if(game.S.os?.torch&&!wet)return {p:vec(avatar.x+sin(yaw)*.35,y+1.25,avatar.z-cos(yaw)*.35),d:f,k:30};return null},
 hands:hands_,get dark(){return night.value>.5},packOff(on){player.actor?.gear?.carried(on)},wash(e){if(e==='brush')return hands_.prop('life_brush','spoon');if(e==='away')return hands_.prop(null);if(e==='scrub')return tone(3400,.05,2900,true);if(e==='shower')for(let i=0;i<9;i++)later.push({t:.1+i*.16,run:()=>sound?.splash(.35)});else sound?.splash(e==='splash'?.6:.3);if(e==='splash'&&fx)fx.spray(avatar.x+sin(heading)*.25,floorY(avatar.x,avatar.z)+1.35,avatar.z-cos(heading)*.25,7,{speed:.5,up:.5,floor:floorY(avatar.x,avatar.z)})},
 key(on){hands_.prop(on?'life_keys':null,'pinch')},basket(on){basket_=on},covered:()=>!!brolly_?.up,soft:(x,z)=>earthy(x,z)&&!roomAt(x,z),damp:()=>stage?.U.gWet.value||0,speed_:()=>ride||wet||aboard()?0:hypot(pushX,pushZ),
 sneeze(){tone(900,.10,300,true);later.push({t:.09,run:()=>tone(2600,.16,700,true)});const f=[sin(heading),-cos(heading)],y=floorY(avatar.x,avatar.z)+1.52;if(fx)for(let i=0;i<4;i++)fx.puff(avatar.x+f[0]*(.18+i*.05),y,avatar.z+f[1]*(.18+i*.05),{vx:f[0]*1.6,vz:f[1]*1.6,tint:[.86,.88,.92],from:.03,to:.22,life:.6,alpha:.10,floor:y-1})},
 // Two flashes and two notes from a car, one dull click from a scooter.
 chirp(v,shut,far){v.userData.flash=clock+(shut?.9:.45);if(far){tone(shut?1320:990,.06,shut?1320:990);later.push({t:.13,run:()=>tone(shut?1320:1480,.06,shut?1320:1480)})}else tone(240,.05,180,true)},zip(){sound?.zip?sound.zip():tone(2600,.32,4200,true)},feed(p,t){const a=p.g?.actor;if(a&&meals&&!meals.of(a))meals.serve(a,t)},lay:lay_,
 // The person on their own page: the figure as it is dressed now, with what it wears and carries.
 preview:()=>porch.preview,redress(id){for(const g of crew)if(g.who===id&&g!==player&&g.actor){g.actor.stop();g.actor.hide();g.actor.root.removeFromParent();g.actor=null}},
 person(id,turn){panes.delete('selfview');if(id)panes.set(id,k=>({...looksOf(game.S.who,game.S.worn),turn:turn(),gap:45,mood:{pose:'stand',cold:game.S.weather==='snow'},rig(a){a.gear||=gearFor?.(a);a.gear?.set(game.bag.look())}}))},people:()=>people_(true),
 picture(m){if(!live)return '';const u=thumbs.get(m);if(u===undefined&&!wants_.includes(m))wants_.push(m);return u||''},
 pane(m,id='packview'){panes.delete('packview');panes.delete('kitview');portrait?.forget();if(!m||!props?.make)return;const o=turned_(m);if(o)panes.set(id,k=>({thing:o,size:o.userData.size,turn:k*.7,gap:45}))},
 fallen:()=>crowd.find(n=>n.on&&n.hp<=0&&n.rag&&!n.role&&dist(n,avatar)<2.4),revive(p,hp){p.hp=hp;p.rest=.3},
 curtain(name,run){$('curtain').textContent=name;$('curtain').className='on';later.push({t:.85,run},{t:1.6,run(){$('curtain').className=''}})},
 // Up over the roofs, across the lake and down beside somebody else. `run` changes hands on the way, when nobody can see it.
 flight(name,run,to){if(!live&&!globalThis.FLY||settings.opt.fastswap||settings.opt.calm||live&&vr.on||filming())return this.curtain(name,run);lift_(run,to)},get flying(){return !!flight},
 // Somebody who was upstairs in a house of their own comes back upstairs.
 upstairs(p){avatar=point(p.x,p.z);sites_.tick(0,{day:game.S.day,hour:game.S.hour,weather:game.S.weather,night:0});const s=sites_.at||sites_.own.find(s=>s.room&&hypot(s.P.at[0]-p.x,s.P.at[1]-p.z)<20);if(s)sites_.enter(s.id,p.up||0)},
 arrive(at,p,id,hp){figure(id);if(p)this.upstairs(p);travel(at.x,at.z);health=hp||100;stamina=game.S.body.stamina??100;winded=false;if(p?.kind)this.remount(p.slot,p.kind,p);else if(p)heading=yaw=p.yaw||0},
 cond,bonnetAt,openBonnet,shutBonnet,service,get lifted(){return lifted},pumps,PUMP,near:(p,r,ok=()=>true)=>vehicles.filter(v=>v.visible&&ok(v)&&dist(v.position,p)<r).sort((a,b)=>dist(a.position,p)-dist(b.position,p))[0]||null,
 setGarage(list){list.forEach((v,i)=>{
  let g=vehicles.find(g=>g.userData.vid===(v.id??'v'+i));if(!g&&v.made){g=motor(...v.made);g.userData.model??=v.made[2];g.userData.color??=v.made[1];g.userData.vid=v.id;street=max(street,+v.id.slice(1));vehicles.push(g)}if(!g)return
  g.userData.touched=true;if(v.kept)g.userData.kept=true;if(v.c)g.userData.c=v.c;g.userData.integrity=v.ok;park(g,v.x,v.z,v.a)})},
 folk:()=>town.dump(),setFolk(l){town.load(l)},
 heal(n){health=min(100,health+n)},setHealth(n){health=n},look(a){heading=yaw=a},
 get avatar(){return avatar},get ride(){return ride},get wet(){return wet},get speed(){return speed},get stamina(){return stamina},strain(){const o={...strain};for(const k in strain)strain[k]=0;return o},get heading(){return heading},get yaw(){return yaw},get health(){return health},get waypoint(){return waypoint}
})
// ---- other ways to spend time, the map's search and the radio
const flat_=(e,n=game.net.nodes)=>{const a=n[e.a],b=n[e.b];return (floorY(b.x,b.z)-floorY(a.x,a.z))/e.d}
const stretch=(e,up)=>{const n=game.net.nodes,a=n[up?e.a:e.b],b=n[up?e.b:e.a],dx=(b.x-a.x)/e.d,dz=(b.z-a.z)/e.d;return {x:a.x+dx*4,z:a.z+dz*4,yaw:atan2(dx,-dz),dx,dz}}
const nearRoads=ok=>{const n=game.net.nodes;return game.net.edges.filter(e=>e.w>2.1&&!e.foot&&game.net.main.car.has(e.a)&&ok(e)).map(e=>({e,d:hypot(n[e.a].x-hub.x,n[e.a].z-hub.z)})).sort((a,b)=>a.d-b.d).map(q=>q.e)}
const free_=q=>!vehicleAt(q.x,q.z,3)&&!obstacle(q.x,q.z,1.2,true)
const save_=(name,url)=>{const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4e3)}
const sessions=createSessions({$,esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),S:game.S,sky:game.sky,storage:localStorage,toast,floorY,clock:h=>{const m=Math.floor(h*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},
 guide:GUIDE.map(g=>{const s=SITES.find(s=>s.id===g.id)||{};return {name:s.name,x:s.x,z:s.z,...g,reach:max(26,s.near||0)}}),cars:[['taxi','Hill taxi',0xd9a32b],['sedan','Saloon',0x6d7f8c],['suv','Hill wagon',0x35543f],['ev','Electric saloon',0x2f5f86],['scooter','Scooter',0x9d2f2b]],
 net:()=>game.net,get avatar(){return avatar},get ride(){return ride},get speed(){return speed},integrity:()=>ride?.userData.integrity??100,travel,mark:q=>{waypoint=q?{x:q.x,z:q.z}:null},beep:()=>tone(880,.3,880),
 orbit(g){orbit_=g?above({x:g.x,z:g.z,y:floorY(g.x,g.z),a:0,t:0,r:38,h:15}):null},sandbox(v){sandbox=v},aside(){game.visit()},done(){reload_()},real(){game.real()},
 slope:()=>{for(const e of nearRoads(e=>e.d>24&&abs(flat_(e))>.09&&abs(flat_(e))<.2)){const q=stretch(e,flat_(e)>0);if(free_(q))return q}},straight:()=>{for(const e of nearRoads(e=>e.d>62&&abs(flat_(e))<.05)){const q=stretch(e,true);if(free_(q))return q}},start:()=>{for(const e of nearRoads(e=>e.d>12)){const q=stretch(e,true);if(free_(q))return q}},
 drive(model,color,q){if(ride){const r=ride;ride=null;speed=0;r.userData.ridden=false}for(const v of vehicles.slice(2))if(v.userData.visit)game.world.retire(v);travel(q.x,q.z);const v=game.world.spawn(model,color,q)||vehicles[0];v.userData.visit=true;const c=cond(v);c.fuel=tank(model).cap;for(const k of ['oil','coolant','belt','battery','tyres','washer'])if(c[k]!=null)c[k]=1;ride=v;v.userData.ridden=v.userData.touched=true;avatar=point(q.x,q.z);air=vy=speed=0;heading=yaw=q.yaw;park(v,q.x,q.z,q.yaw)},
 place(x,z){avatar=safe(x,z)},frame(i){document.body.dataset.frame=i||''},ahead(){const d=cam.getWorldDirection(vec());for(let t=1;t<120;t+=.5){const x=cam.position.x+d.x*t,y=cam.position.y+d.y*t,z=cam.position.z+d.z*t;if(y<floorY(x,z)||hypot(x-avatar.x,z-avatar.z)<.5&&y<floorY(x,z)+1.9||vehicleAt(x,z,.1)&&y<floorY(x,z)+1.6||obstacle(x,z,.1,false,y-floorY(x,z)))return t}return 120},
 still(){try{render();renderer.domElement.toBlob(b=>{if(b){save_('nainital-'+Date.now()+'.png',URL.createObjectURL(b));toast('The picture was saved with your downloads',3)}})}catch(e){toast('This device cannot save the picture')}},
 record(){try{const bits=[],r=new MediaRecorder(renderer.domElement.captureStream(30),{videoBitsPerSecond:12e6});r.ondataavailable=e=>bits.push(e.data);r.onstop=()=>save_('nainital-'+Date.now()+'.webm',URL.createObjectURL(new Blob(bits,{type:'video/webm'})));r.start();return r}catch(e){toast('This device cannot record film');return null}}})
const radio=createRadio({time:()=>clock,say:toast,news:()=>[game.sky.now.label+' over the lake at '+game.radioClock()+'.',...game.radioNews()]})
const atlas=createAtlas({$,places:SITES.map(s=>[s.name,s.x,s.z]).concat(city.places),shops:()=>game.shops,S:game.S,from:()=>avatar,net:()=>game.net,clock:h=>game.radioClock(h),esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
 extra:()=>[...game.holdings.marks(),...outings.stops.map(s=>({name:s.name+' bus stop',kind:'Bus stop',tags:'bus transit',x:s.pole.x,z:s.pole.z})),...outings.piers.map(p=>({name:p.name+' boats',kind:'Boat stand',x:p.end.x,z:p.end.z})),...homes.homes.filter(h=>h.who===game.S.who).map(h=>({name:'Home',kind:'Your home',x:h.r.door[0],z:h.r.door[1]})),...game.dealings.fleet().map(f=>[f,game.world.byId(f.vid)]).filter(q=>q[1]).map(([f,v])=>({name:f.name,kind:'Your vehicle',x:v.position.x,z:v.position.z})),...game.people.filter(p=>p.here).map(p=>({name:p.name,kind:'Person',x:p.x,z:p.z}))],
 go(o){selected={x:o.x,z:o.z,name:o.name};mx=o.x;mz=o.z;zoom=max(zoom,5);$('pin').hidden=false;pinned();drawMap(true)}})
let soles=0,left_=1 // how wet the shoes still are
// On a wet road every wheel presses the water away: two darker bands behind whatever passes close by, and behind the bus.
const bands=new Set()
function wetWays(w,snow){
 const on=w>.3&&snow<.3,near=on?[...traffic.filter(g=>g.visible&&!g.userData.push&&g.v>.4),...(ride&&!ride.userData.bike&&abs(speed)>.4?[ride]:[])].map(g=>[hypot(g.position.x-cam.position.x,g.position.z-cam.position.z),g]).filter(q=>q[0]<32).sort((a,b)=>a[0]-b[0]).slice(0,4):[],now=new Set()
 for(const [,g] of near){const i=g.userData.body?.info;if(!i||i.kind==='bike')continue;const a=-g.rotation.y,c=cos(a),s=sin(a);for(const [k,W] of i.wheels.entries()){if(W.at[2]<0)continue;const x=g.position.x+c*W.at[0]-s*W.at[2],z=g.position.z+s*W.at[0]+c*W.at[2],id='w'+g.id+k;now.add(id);fx.skid(id,x,floorY(x,z),z,c,s,i.kind==='bus'?.13:.09,.24*min(1,w))}}
 for(const id of bands)if(!now.has(id))fx.skid(id,0,0,0,0,0,0,0);bands.clear();for(const id of now)bands.add(id)
}
// Rain is carried in on shoes. The boards inside the door stay dark and shining until it dries.
let mat_=null,brought=0
function doorstep(dt,w){
 const r=roomAt(avatar.x,avatar.z)||rooms.filter(r=>r.inside&&!r.y).map(r=>[hypot(r.inside[0]-cam.position.x,r.inside[1]-cam.position.z),r]).sort((a,b)=>a[0]-b[0]).find(q=>q[0]<14)?.[1];brought+=clamp(w-brought,-dt/90,dt/12)
 if(!mat_){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),blot=(x,y,q)=>{const G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,'rgba(255,255,255,.95)');G.addColorStop(.72,'rgba(255,255,255,.8)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,128,128)};blot(64,70,36);for(let i=0;i<16;i++){const a=i*2.4,q=26+i%5*5;blot(64+cos(a)*q,62+sin(a)*q*.8,5+i%4*3)}const map=new T.CanvasTexture(c);mat_=new T.Mesh(new T.PlaneGeometry(1.7,1.7).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x0b0a09,map,transparent:true,roughness:.06,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));mat_.userData.keep=true;mat_.renderOrder=1;scene.add(mat_)}
 mat_.visible=!!r?.inside&&brought>.05;if(!mat_.visible)return;const d=r.door||r.inside;mat_.position.set(r.inside[0]*.75+d[0]*.25,floorY(r.inside[0],r.inside[1])+.008,r.inside[1]*.75+d[1]*.25);mat_.material.opacity=.62*brought
}
const chilly_=()=>game.on&&!roomAt(avatar.x,avatar.z)&&(game.S.weather==='snow'||game.S.hour<8.6||game.S.hour>19.5||floorY(avatar.x,avatar.z)>330)
function footfall(wetness){
 const inside=roomAt(avatar.x,avatar.z);if(!inside){soles=min(1,wetness*1.3);return}
 if(soles<.12)return;left_=-left_;const c=cos(heading),s=sin(heading);fx.print(avatar.x+c*.1*left_,floorY(avatar.x,avatar.z),avatar.z+s*.1*left_,s,-c,soles*.34);soles*=.86
}
function pinned(){if(!selected)return;$('star').textContent=atlas.pinned(selected)>=0?'Forget':'Save';$('trip').textContent=(selected.name?selected.name+' · ':'')+atlas.trip(selected)}
$('star').onclick=()=>{if(!selected)return;const t=roadAt(selected.x,selected.z).name||'Marked place';toast(atlas.pin(selected,selected.name||t)?'Saved on the map':'Forgotten');pinned();drawMap(true)}
// ---- together, and through a headset
const others=[],coop=createCoop({$,esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),storage:localStorage,toast,floorY,get avatar(){return avatar},get heading(){return ride?heading:yaw},get speed(){return ride?speed:hypot(pushX,pushZ)},
 begin(){sandbox=true;game.visit();for(const v of vehicles.slice(0,2))v.position.y-=0;travel(-71,-43)},sky(k){const s=game.S;s.hour=k.hour;s.day=k.day;if(s.weather!==k.weather){s.weather=k.weather;game.sky.set(k.weather)}},put(x,z){avatar=point(x,z);if(ride)park(ride,x,z,heading)},
 car(model,c){const v=game.world.spawn(model,model==='taxi'?0xd9a32b:0x35543f,c);if(v)park(v,c.x,c.z,c.a);return v},park,sit(k,i,v){if(!v)return;if(i){carried=v;player.visible=false;clearInput()}else if(!ride){ride=v;v.userData.ridden=v.userData.touched=true;heading=yaw=-v.rotation.y;avatar=point(v.position.x,v.position.z);speed=0}},walk(){if(ride){speed=0;changeRide()}if(carried){const v=carried;carried=null;avatar=safe(v.position.x-cos(-v.rotation.y)*1.8,v.position.z-sin(-v.rotation.y)*1.8,false)}},carry(q,v){carried=v;avatar=point(v.position.x,v.position.z)},get ride(){return ride},get carried(){return carried},
 figure(face){const g=human(false,null,face==='ayaan'?'hero':face==='guest'?null:face),f={g,x:0,z:0};g.userData.keep=true;others.push(f);return f},stride(f){f.g.userData.pace=f.pace;const m=f.g.actor?.mood;if(m){m.speed=f.pace;m.still=f.pace<.2;m.sit=false}},seat:(g,v,i)=>game.world.seat(g,v,i),unseat:g=>game.world.unseat(g),gone(g){game.world.unseat(g);scene.remove(g);const i=others.findIndex(f=>f.g===g);if(i>=0)others.splice(i,1)},
 mark:q=>{waypoint=q},ahead(){const d=60;return {x:avatar.x+sin(yaw)*d,z:avatar.z-cos(yaw)*d}},write(then){const i=$('line');document.exitPointerLock?.();i.hidden=false;i.value='';i.focus?.();i.onkeydown=e=>{e.stopPropagation?.();if(e.key==='Enter'||e.key==='Escape'){const t=e.key==='Enter'?i.value.trim():'';i.hidden=true;i.blur?.();then(t)}};i.onkeyup=e=>e.stopPropagation?.()},done(text){if(text)localStorage['naini.note']=text;setTimeout(()=>location.reload(),text?2500:0)}})
const vr=createVR({T,renderer,scene,cam,floorY,get avatar(){return avatar},get yaw(){return yaw},free:(x,z)=>valid(x,z)&&!obstacle(x,z,.35)&&!inside(x,z),move(x,z){avatar=point(x,z)},step(dt){frameTime=dt;player.visible=false;acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}},next(){sessions.press(/Next place/)},begin(){if(!sessions.mode)sessions.start('tour');player.visible=false},end(){location.reload()}})
if(live){
 if(localStorage['naini.note']){delete localStorage['naini.note']}
 $('joinForm').onsubmit=e=>{e.preventDefault();audio();const o={url:$('where').value.trim(),name:$('who').value.trim()||'Guest',face:$('face').value,code:$('code').value.trim()};localStorage['naini.name']=o.name;o.code?coop.join(o):coop.open(o)};$('who').value=localStorage['naini.name']||''
 for(const id of ['where','who','code','face'])$(id).onkeydown=$(id).onkeyup=e=>e.stopPropagation();vr.able().then(ok=>{if(!ok)return;const b=document.createElement('button');b.innerHTML='<b>Look round in VR</b><span>For a headset. Not yet tried on a real one.</span>';b.onclick=()=>{audio();sessions.start('tour');vr.start().catch(e=>toast('The headset did not start: '+e.message,5))};$('modes').append(b)})
}
if(live)for(const m of MODES){const b=document.createElement('button');b.innerHTML='<b>'+m.name+'</b><span>'+m.text+'</span>';b.onclick=()=>{audio();sessions.start(m.id)};$('modes').append(b)}
$('start').onpointerdown=()=>audio();settings.apply();settings.draw()
if(live)stage.ready.then(()=>{porch.step(.62);return loadCast(stage,renderer)}).then(cast=>{porch.step(.84)
 const eye=vec(),head=vec(),aimAt=vec(),near_=vec(),off=vec(),turn=new T.Quaternion();window.dev&&Object.assign(dev,{wear:wear_,floorY,gymYard,props,cast,planner:planner_,machines:machines_})
 const solid=(x,z,r,y)=>{const h=y-floorY(x,z);return !!obstacle(x,z,r,false,h)},level=(x,z)=>afloat(x,z)?-.25:tread(x,z)??floorY(x,z)
 // Keep a falling body out of the cars around it: over the bonnet, against the doors or across the roof.
 const metal=garage_
 function shove(a,b,r){
  for(const g of metal){
   const i=g.userData.body?.info;if(!i||!g.visible||g.userData.bike)continue;const dx=a.x-g.position.x,dz=a.z-g.position.z,hx=i.half[0]+r,hz=i.half[1]+r;if(dx*dx+dz*dz>hz*hz+hx*hx)continue
   const h=-g.rotation.y,c=cos(h),s=sin(h),u=dx*c+dz*s,w=dx*s-dz*c,y=a.y-g.position.y,top=(w>i.half[1]*.42&&g.userData.model!=='bus'?.58:.97)*i.height+r;if(abs(u)>=hx||abs(w)>=hz||y>=top||y<-.3)continue
   const p=hx-abs(u),q=hz-abs(w),t=(top-y)*.8,own=g===ride,vx=own?body.vx:0,vz=own?body.vz:0
   if(t<p&&t<q){a.y+=min(top-y,.09);b.y=a.y;b.x+=(a.x-vx/60-b.x)*.12;b.z+=(a.z-vz/60-b.z)*.12}
   else{const k=min(p<q?p:q,.12),nx=p<q?Math.sign(u)*c:Math.sign(w)*s,nz=p<q?Math.sign(u)*s:-Math.sign(w)*c,into=(a.x-b.x-vx/60)*nx+(a.z-b.z-vz/60)*nz;a.x+=nx*k;a.z+=nz*k;b.x+=nx*k;b.z+=nz*k;if(into<0){b.x+=nx*into*1.25;b.z+=nz*into*1.25}}
  }
 }
 cast.make=props.make;portrait=createPortrait(renderer,cast);meals=createMeals({make:props.make,scene});gearFor=createGear({make:props.make,names:cast.names});if(window.dev)Object.assign(dev,{portrait,meals,thing,gearFor})
 function join(g){
  const who=cast.NAMED[g.who]||cast.STREET[g.serial%cast.STREET.length],a=cast.actor(g,who,g===player?player.suit??null:WARDROBE[g.who]?wearOf(g.who,0,game.looks.raw(g.who)):null,{floorAt:level,hits:solid,shove,serial:g.who?0:g.serial+1})
  if(!g.who&&g!==player)a.root.scale.setScalar((g.child?.80:.95)+.10*chance(g.serial,7,3))
  for(const o of [...g.children])if(o!==a.root&&o!==gun)o.visible=false
  g.actor=a;g.pose=(phase,run,bike,aiming,swim)=>{a.mood.aim=aiming;a.mood.swim=swim}
  if(g===player){a.mood.own=true;sidearm=pistol();gun.clear();gun.add(sidearm.g);muzzle=sidearm.flash;a.attach(gun,'hand_r',SEAT.off,SEAT.rot);sleeves(a);a.gear=gearFor(a);a.style={arjun:'stride',kabir:'walk',ayaan:'stroll'}[game.S?.who];hands_.join()}
 }
 const habits=createHabits(),q_low=stage.q.lights<=5&&hd===false
 // What the day has done to this walk. The numbers are the same ones that decide how fast it is.
 // Before stepping off the kerb: a look one way, then the other.
 const kerb={t:0,rest:0,in:0};function glance(dt){
  if(ride||wet||aim>0||!game.on||aboard())return null;const h=-player.rotation.y;kerb.rest-=dt;if(kerb.t<=0&&kerb.rest<0&&(kerb.in-=dt)<0){kerb.in=.2;const v=hypot(pushX,pushZ);if(v>.4&&v<6&&!roomAt(avatar.x,avatar.z)&&roadAt(avatar.x,avatar.z).gap>.05){const q=roadAt(avatar.x+sin(h)*1.7,avatar.z-cos(h)*1.7);if(q.gap<-.4&&q.segment?.w>=2){kerb.t=1.5;kerb.rest=9}}}
  if(kerb.t<=0)return null;kerb.t-=dt;const a=h+(kerb.t>.75?-1:1)*1.0;return near_.set(avatar.x+sin(a)*15,player.position.y+1.5,avatar.z-cos(a)*15)
 }
 function strained(m){const S=game.S,A=game.able(0),leg=S.body.hurts?.leg||0,G=m.gait||={};G.limp=A.limp||0;G.side=(S.body.hurts?.side||1);G.load=clamp(burden(S)/mostLoad(S),0,1);G.shiver=game.daily.chill>.12&&!ride?game.daily.chill:0;G.tired=winded?1:A.breathless?.8:clamp((26-stamina)/26,0,1);G.up=abs(speed)<.01&&run_>.3?clamp(rise_,-.6,.6):0;G.deep=stage.U.gSnow.value>.45&&!roomAt(avatar.x,avatar.z)&&roadAt(avatar.x,avatar.z).gap>.5?.8:stage.U.gWet.value>.6&&roadAt(avatar.x,avatar.z).gap>1.5?.35:0;return leg}
 // The ends of the sleeves of the jacket that was cut to fit: a band of the same cloth that reaches as far as it was sewn.
 const CLOTH=new T.MeshStandardMaterial({color:0x2c3262,roughness:.95,side:T.DoubleSide})
 function sleeves(a){a.cuffs=['l','r'].map(s=>{const J=a.f.J,e=J[a.bone('lowerarm_'+s)],h=J[a.bone('hand_'+s)],d=h.clone().sub(e).normalize(),L=e.distanceTo(h),g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.047,.044,1,14,1,true),CLOTH),hem=new T.Mesh(new T.TorusGeometry(.0455,.0045,6,16),CLOTH);hem.rotation.x=PI/2;m.castShadow=true;g.add(m,hem);a.attach(g,'lowerarm_'+s,d.clone().multiplyScalar(L),new T.Quaternion().setFromUnitVectors(up,d));return {g,m,hem}})}
 // The glass of the telephone in the hand shows what the large one on the screen shows, in small.
 const glass_2=(()=>{const c=document.createElement('canvas');c.width=144;c.height=304;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.MeshStandardMaterial({color:0x050607,roughness:.12,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.0});return {c,g:c.getContext('2d'),map,m,was:''}})(),WALL={ayaan:'#27504f',kabir:'#6a3a2c',meera:'#4a3f6b',arjun:'#35513a'}
 function lit(a){
  a.phone_=game.S.who;a.case_=CASES[game.S.os?.shell||0]?.[1]||null;if(a.face!==glass_2.m)a.face=glass_2.m;const way_=holder_&&!game.phone.open&&!game.calls.busy?game.handset.route():null,on=game.phone.open||game.calls.busy||!!way_;glass_2.m.emissiveIntensity=on?(night.value>.5?.55:1.1):0;if(!on)return
  if(way_)return ahead_(way_)
  const V_=game.phone.view,R=(game.phone.rows||[]).slice(0,12).map(r=>r.label),who=game.calls.busy?game.phone.rows&&game.calls.call?.who:'',key=[V_,who,game.S.who,Math.floor(game.S.hour*60),R.join()].join('|');if(key===glass_2.was)return;glass_2.was=key
  const g=glass_2.g,W=144,H=304,ink='#f4efe5';g.fillStyle=WALL[game.S.who]||WALL.ayaan;g.fillRect(0,0,W,H);g.fillStyle=ink;g.font='600 11px Lato,sans-serif';g.textAlign='left';const h=game.S.hour;g.fillText(String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0'),10,18);for(let i=0;i<4;i++)g.fillRect(108+i*6,18-i*2-3,4,i*2+3)
  if(who){g.textAlign='center';g.beginPath();g.arc(W/2,110,34,0,7);g.fillStyle='#c98b3b';g.fill();g.fillStyle=ink;g.font='600 30px Lato,sans-serif';g.fillText(String(who)[0].toUpperCase(),W/2,121);g.beginPath();g.arc(W/2,250,18,0,7);g.fillStyle='#b23a3a';g.fill()}
  else if(V_==='home')R.forEach((t,i)=>{const x=12+i%3*42,y=36+Math.floor(i/3)*60;g.fillStyle=['#2f6f73','#9a3340','#55763d','#b67b2c'][i%4];g.beginPath();g.rect(x,y,36,36);g.fill();g.fillStyle=ink;g.font='8px Lato,sans-serif';g.fillText(t.slice(0,9),x,y+47)})
  else R.forEach((t,i)=>{g.fillStyle='rgba(244,239,229,.16)';g.fillRect(8,32+i*24,W-16,20);g.fillStyle=ink;g.font='10px Lato,sans-serif';g.fillText(t.slice(0,22),13,46+i*24)})
  glass_2.map.needsUpdate=true
 }
 hooks_.perch=()=>{perch();resting();cord()}
 // A helmet left with the machine sits on its saddle until the rider is back.
 const lids=new Map();function resting(){for(const [v,o] of lids)if(!game.S.fleet.some(f=>f.hung&&f.vid===v.userData.vid)||ride===v){v.remove(o);lids.delete(v)}for(const f of game.S.fleet){if(!f.hung||!props?.make)continue;const v=vehicles.find(v=>v.userData.vid===f.vid),b=v?.userData.body;if(!b||v===ride||lids.has(v))continue;const m=props.make('life_helmet',{color:0xc4c0b6});if(!m)continue;const g=new T.Group();g.add(m);g.position.set(.01,b.info.hip[1]+.045,b.info.hip[2]+.04);g.rotation.set(-.10,.35,.03);v.add(g);lids.set(v,g)}}
 // On the dashboard: a clip, the telephone in it, and the way ahead on its glass.
 // The charger by the bed: plugged in by hand if the trunk is within reach, and a telephone lying on the lid at the end of its lead.
 let cord_=null,fresh_=false,plugged_=null
 function cord(){
  const S=game.S,h=S.os?.plug==='home'?homes.of(S.who):null,on=!!h&&homes.at(avatar)===h
  if((on?h.id:null)!==plugged_){plugged_=on?h.id:null;fresh_=on}
  if(!on||!props?.make){if(cord_){scene.remove(cord_.g);cord_.line.geometry.dispose();cord_=null}return}
  if(fresh_&&game.phone.open)return
  if(fresh_&&!hands_.busy){fresh_=false;const [x,z]=h.r.cord.phone;if(hypot(x-avatar.x,z-avatar.z)<1.5&&!seated){const [qx,qz]=h.r.cord.plug;heading=yaw=atan2(qx-avatar.x,avatar.z-qz);hands_.play('plug',()=>{})}}
  if(!cord_&&!hands_.busy){
   const r=h.r,g=new T.Group(),p=props.make('phone_'+S.who),q=props.make('plug_wall');if(!p||!q)return;const [px,pz]=r.cord.phone,[qx,qz]=r.cord.plug,y=r.y+.492,d=new T.Vector3(sin(r.cord.ang),0,cos(r.cord.ang))
   q.position.set(qx,r.y+.78,qz);q.rotation.y=r.cord.ang;p.position.set(px,y+.006,pz);p.rotation.set(-PI/2,0,r.cord.ang+.35,'YXZ');p.rotation.order='YXZ';p.rotation.set(-PI/2,r.cord.ang+.35,0)
   const foot=new T.Vector3(px,y+.006,pz).add(new T.Vector3(sin(r.cord.ang+.35),0,cos(r.cord.ang+.35)).multiplyScalar(.078)),from=new T.Vector3(qx,r.y+.76,qz).addScaledVector(d,.02)
   const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([from,from.clone().add(new T.Vector3(0,-.10,0)).addScaledVector(d,.015),new T.Vector3(qx,y+.05,qz).addScaledVector(d,.05),new T.Vector3(qx,y+.006,qz).addScaledVector(d,.10),new T.Vector3((qx*2+foot.x)/3,y+.004,(qz*2+foot.z)/3).addScaledVector(d,.19),new T.Vector3((qx+foot.x*2)/3,y+.004,(qz+foot.z*2)/3).addScaledVector(d,.13),foot.clone().addScaledVector(d,.045),foot]),36,.0019,6),new T.MeshStandardMaterial({color:0xe6e4de,roughness:.5}))
   g.add(p,q,line);scene.add(g);cord_={g,p,line}
  }
  if(cord_)cord_.p.visible=!game.phone.open
 }
 function perch(){const v=ride&&!ride.userData.bike&&ride.userData.body?.info.steer?ride:null;if(holder_&&holder_.v!==v){holder_.v.remove(holder_.g);holder_=null}if(!v||!props?.make)return;if(!holder_){const s=v.userData.body.info.steer.at,g=new T.Group(),c=props.make('holder_phone'),p=props.make('phone_'+game.S.who);if(!c||!p)return;const f=new T.Mesh(new T.PlaneGeometry(.066,.142),glass_2.m);f.position.z=.0062;g.add(c,p,f);g.position.set(s[0]-.23,s[1]+.185,s[2]-.10);g.rotation.set(-.12,.32,0);v.add(g);holder_={v,g,f,p}}holder_.p.visible=holder_.f.visible=!game.phone.open;lit(player.actor)}
 function ahead_(r){const t=r.next?.t?.turn||'on',key='way|'+t+'|'+r.words;if(key===glass_2.was)return;glass_2.was=key;const g=glass_2.g,W=144,H=304;g.fillStyle='#12322f';g.fillRect(0,0,W,H);g.strokeStyle='#f4c14f';g.fillStyle='#f4c14f';g.lineWidth=15;g.lineJoin='round';const s=/left/.test(t)?-1:/right/.test(t)?1:0;g.beginPath();g.moveTo(W/2-s*18,190);g.lineTo(W/2-s*18,s?110:74);if(s)g.lineTo(W/2+s*20,110);g.stroke();g.beginPath();if(s){g.moveTo(W/2+s*18,84);g.lineTo(W/2+s*48,110);g.lineTo(W/2+s*18,136)}else{g.moveTo(W/2-26,82);g.lineTo(W/2,46);g.lineTo(W/2+26,82)}g.fill();g.fillStyle='#f4efe5';g.textAlign='center';g.font='700 19px Lato,sans-serif';g.fillText(r.words.replace(' to go',''),W/2,232);g.font='13px Lato,sans-serif';g.fillText(r.name.slice(0,18),W/2,256);glass_2.map.needsUpdate=true}
 function trim(a){const reach=cuff_??game.S.net?.people[game.S.who]?.fit,on=reach!=null&&WARDROBE[game.S.who]?.[game.S.worn]?.[2]==='jacket';for(const c of a.cuffs||[]){c.g.visible=on&&a.level!==2;if(!on||c.cm===reach)continue;c.cm=reach;const end=reach/100,len=.07+end;c.m.scale.y=len;c.m.position.y=end-len/2;c.hem.position.y=end}}
 // An umbrella: up in the rain, shaken and folded at the door.
 const brolly=(()=>{const g=new T.Group(),black=new T.MeshStandardMaterial({color:0x15181d,roughness:.7,side:T.DoubleSide,flatShading:true}),rod=new T.MeshStandardMaterial({color:0x6b6f73,roughness:.35,metalness:.8}),wood=new T.MeshStandardMaterial({color:0x5b3a22,roughness:.5}),open=new T.Group(),shut=new T.Mesh(new T.ConeGeometry(.045,.62,10,1,true),black),R=.56,cap=new T.SphereGeometry(1,8,5,0,PI*2,0,1.02)
  const P=cap.attributes.position,top=Math.cos(1.02),wide=sin(1.02);for(let i=0;i<P.count;i++){const x=P.getX(i)/wide,z=P.getZ(i)/wide,y=(P.getY(i)-top)/(1-top),r=hypot(x,z);P.setXYZ(i,x*R,y*.20-(r>.98?.0:0),z*R)}cap.computeVertexNormals();const c=new T.Mesh(cap,black);c.castShadow=true;open.add(c)
  for(let i=0;i<8;i++){const a=i/8*PI*2+PI/2,r=new T.Mesh(new T.CylinderGeometry(.0022,.0022,.40,4),rod);r.position.set(sin(a)*.18,.045,cos(a)*.18);r.rotation.set(0,a,0);r.rotateX(PI/2-.42);open.add(r)}
  open.position.y=.74;const s=new T.Mesh(new T.CylinderGeometry(.005,.005,1.04,6),rod);s.position.y=.44;const tip=new T.Mesh(new T.ConeGeometry(.007,.06,6),rod);tip.position.y=.98;const hook=new T.Mesh(new T.TorusGeometry(.035,.010,8,14,PI),wood);hook.position.set(.035,-.13,0);hook.rotation.z=PI;const grip=new T.Mesh(new T.CylinderGeometry(.011,.011,.15,8),wood);grip.position.y=-.06
  shut.position.y=.42;shut.rotation.x=PI;g.add(open,shut,s,tip,hook,grip);g.visible=false;scene.add(g);return {g,open,shut,up:false,k:0,was:false}})();brolly_=brolly
 function shade(dt,a){
  const wet_=['rain','storm'].includes(game.S.weather),out=!roomAt(avatar.x,avatar.z)&&!aboard(),want=game.on&&game.S.items?.umbrella>0&&wet_&&out&&!ride&&!wet&&!tumble&&!game.lens&&!game.phone.open&&!game.calls.busy&&aim<=0&&screen==='hud'
  if(brolly.was&&!want&&wet_&&!out&&!ride){brolly.fold=1.4;toast('Umbrella shaken and folded',2)}brolly.was=want;brolly.up=want;brolly.fold=max(0,(brolly.fold||0)-dt);brolly.k+=((want?1:0)-brolly.k)*min(1,dt*7)
  const g=brolly.g;g.visible=player.visible&&(brolly.k>.05||brolly.fold>0);if(!g.visible)return
  a.world('hand_l',g.position);const lean_=want?.10:0;g.rotation.set(want?-lean_*cos(yaw):0,-yaw,want?lean_*sin(yaw)*.3:PI*.96,'YXZ');if(want)g.rotation.set(-.06,-yaw,-.18,'YXZ');brolly.open.visible=want;brolly.shut.visible=!want;brolly.open.scale.set(mix(.25,1,brolly.k),1,mix(.25,1,brolly.k))
 }
 stage.hooks.push(dt=>{
  meals.update(dt);let made=0;cam.getWorldPosition(eye);cam.getWorldDirection(aimAt);if(player.actor)player.actor.world('head',head)
  let speaker=null,close=3.4;if(game.talk&&!game.talk.call)for(const g of crew)if(g!==player&&g.visible&&dist(g.position,avatar)<close){close=dist(g.position,avatar);speaker=g}
  for(const g of crew){
   if(!g.visible&&g!==player||g!==player&&!g.parent.visible){if(g.actor?.rag&&!g.visible)g.actor.rise();continue}
   const d=eye.distanceTo(g.driver?g.driver.position:g.position);if(d>(g.driver?75:150)){g.actor?.hide();continue}
   if(g.driver&&!g.driver.userData.body)continue
   if(!g.actor){if(made>1)continue;made++;join(g)}
   const a=g.actor,m=a.mood;a.lod(g===player?d*.4:d,q_)
   if(g===player){m.air=air;m.vy=vy;if(atDesk&&!m.board)m.board=typing(true,atDesk.low);if(effort)m.board=MOVES[effort.id].pose(effort.k);if(seated?.lie)m.board=LYING;else if(m.board===LYING)m.board=null;m.aimPitch=-pitch;m.talk=false;m.pose=game.calls.busy||game.phone.open?'stand':null;m.hands=game.lens?(game.lens==='selfie'?'selfie':hands_.held==='camera_'?null:game.lens===true?'photo':'film'):game.calls.busy&&game.calls.call?.state==='connected'&&game.calls.call.speaker?'speak':['connected','dialling'].includes(game.calls.call?.state)&&game.calls.busy?'ear':game.calls.busy||game.phone.open?(seated&&!seated.lie||aboard()?'lap':'read'):glass_?'fit':brolly_?.up&&!hands_.busy?'brolly':null;m.look=ride||stun||game.phone.open?null:glance(dt)||near_.copy(eye).addScaledVector(aimAt,30);m.still=false;strained(m);habits.update(a,dt,{free:game.on&&!hands_.busy&&hands_.held==='none'&&!m.hands&&!ride&&!wet&&!seated&&!aboard()&&!tumble&&!game.talking&&!(aim>0)&&!stun,watch:game.bag.look().watch,pack:true,load:m.gait.load,tired:m.gait.tired>.3,cold:game.S.body.temp<35.9||game.S.weather==='snow',wet:game.rain>.15&&!roomAt(avatar.x,avatar.z)&&!brolly_?.up})}
   else if(g.driver){m.still=true;m.look=null;if(g.board)m.board=g.board}else{const p=m.person;m.talk=g===speaker||!!p?.talking;m.look=p?.look?p.look===avatar?head:off.set(p.look.x,g.position.y+1.55,p.look.z).clone():d<9&&dist(g.position,avatar)<3.4&&player.visible?head:null;m.cold=game.S.weather==='snow';if(d<16&&!q_low)habits.update(a,dt,{free:!m.talk&&!m.hands&&!m.sit&&!m.pose&&!meals.of(a)&&!g.rag,watch:g.serial%3===0,cold:m.cold||(game.S.hour<8&&game.S.weather!=='clear'),wet:game.rain>.2})
    // Heads turn after what goes past close by.
    if(!m.look&&d<26&&(g.glance=(g.glance||0)-dt)<0){g.glance=.4;g.seen=null;for(const t of [...traffic,ride])if(t&&t.visible&&(t===ride?abs(speed):t.v||0)>3&&dist(t.position,g.position)<8){g.seen=t.position;break}}if(!m.look&&g.seen)m.look=off.copy(g.seen).setY(g.seen.y+1).clone()}
   g.wait=(g.wait||0)+dt;const every=d<30?0:d<70?1/30:1/15;if(g.wait>=every){a.update(min(.1,g.wait));g.wait=0}
   if(g===player){trim(a);lit(a);shade(dt,a);a.soak=game.on?[game.daily.wet*.95,game.daily.mud,game.daily.sweat*.8]:null;hands_.bag=game.on&&!ride&&!wet&&!aboard()&&!seated?basket_?'shop_basket':game.daily.carrying?'shop_bag':null:null;a.gear.set(game.on?{...game.bag.look(),color:null,...(effort||seated?.lie?{pack:0}:null)}:{});setDown();a.gear.sway(dt,burden(game.S))}
  }
 })
}).catch(e=>console.error('Cast '+e.message))
const voices=live?createVoices(cam,$('hud')):null
// Vehicles: fit each model when it is first near, then drive its wheels, lamps and passengers from the simulation.
let shiny=null,near_ride=null,wailing=0,aroundIn=0;const about={}
if(live){fx=createParticles(scene,stage.q,stage.pipe);}
if(live)stage.ready.then(()=>loadRides(stage)).then(kit=>{
 rides=kit;const eye=vec(),fwd=vec(),p=vec(),lit=[];const hot=[];let dripIn=0,puffAt=0,stepAt=0,wasAir=0,wakeAt=0
 // Traffic has people at the wheel and on the saddle.
 const drivers=drivers_,crewUp=g=>{const d=human(false,null,null);d.userData.keep=true;g.add(d);d.position.set(0,0,0);d.driver=g;drivers.set(g,d)};crewUp_=crewUp;for(const g of traffic)crewUp(g)
 const lampOn=()=>clamp((stage.U.gNight.value-.05)*5,0,1)||(['fog','mist','storm','rain','snow'].includes(game.on?game.S.weather:'')?.55:0)
 stage.hooks.push(dt=>{
  cam.getWorldPosition(eye);const on=lampOn(),time=clock,sirens=[];wailing=0;lit.length=0;shiny=null;near_ride=null;let best=9
  for(const g of garage_){
   const ud=g.userData,d=eye.distanceTo(g.position);if(ud.shown)g.visible=d<40;if(!ud.body){if(d<210&&g.visible)kit.fit(g);else continue}
   if(!g.visible)continue;const b=ud.body,own=g===ride;if(ud.lidTo!=null){ud.lid=clamp((ud.lid||0)+(ud.lidTo?1:-1)*dt*1.5,0,1);b.bonnet(ud.lid);if(!ud.lid&&!ud.lidTo)ud.lidTo=null}const beat_=!own&&cruisers.includes(g)?law.car(g):null,driven=own||traffic.includes(g)||!!beat_?.crew;b.lod(d,q_);if(d<60&&!ud.bike)b.wipe(driven&&game.rain>.04?time*(game.rain>.5?5.4:3.1)+(ud.phase_??=rnd()*6):null,dt)
   if(d<best&&!ud.bike&&!ride){best=d;near_ride=g;shiny=p.copy(g.position).setY(g.position.y+1.1).clone()}
   const beam=own?beams(cab(g),on):on;if(own){const D=cab(g);b.pose(body,dt);b.lights(beam,body.brake>.08||speed<-.3?1:0,D.signal<0,D.signal>0,time)}
   else if(driven){ud.roll=(ud.roll||0)+(g.v||0)*dt;const t=clamp((g.turning||0)*.9,-.5,.5);b.pose({steer:t,spin:[ud.roll,ud.roll]},dt);b.lights(on,(g.brake||g.v<.3)&&!ud.push?1:0,g.signal<0||g.halt>0,g.signal>0||g.daze>0,time+ud.integrity)}
   else{b.pose({steer:ud.bike?-.35:.08},0);const f=ud.flash>time;b.lights(0,0,f,f,f?.2:time)}
   if(driven&&beam>.1&&d<85)lit.push([own?-1:d,g,b,beam])
   if(ud.police){ // beacon, siren and the crew in their seats
    const run=beat_&&beat_.on&&law.stars>0||own&&(keys.KeyH||ud.wail),f=(time*2.6)%1;b.siren(run?(f<.5&&f%.16<.09?1:.04):0,run?(f>=.5&&f%.16<.09?1:.04):0);if(run&&d<60)sirens.push([d,g,f<.5]);if(run)wailing=max(wailing,clamp(1.15-d/150))
    if(beat_)for(const k of [0,1]){let q=(ud.men??=[])[k];if(beat_.crew>k&&!q&&d<70){q=ud.men[k]=human(false,null,'police');q.userData.keep=true;g.add(q);q.position.set(0,0,0);q.driver=g}if(q){q.visible=beat_.crew>k&&d<70;if(q.actor&&q.visible){if(k===0)q.actor.mood.ride=b.seatFor(q.pose_??={stoop:.06,brake:0,gas:0,lean:0,stand:0});else{const i=b.info,X=-abs(i.hip[0]);q.actor.mood.board??={hip:[X,i.hip[1],i.hip[2]],yaw:0,pitch:0,roll:0,sit:1,feet:i.feet.map(([x,y,z])=>[x-i.hip[0]+X,y,z]),hands:[null,null]}}}}}
    else for(const q of ud.men||[])if(q)q.visible=false
   }
   const w=drivers.get(g);if(w){w.visible=d<75&&!ud.push;if(ud.push&&ud.bike&&!ud.spilt&&w.actor){ud.spilt=true;spill(g,w)}else if(!ud.push&&!ud.down)ud.spilt=false;if(w.actor&&!w.actor.mood.board)w.actor.mood.ride=b.seatFor(w.pose_??={stoop:ud.model==='bike'?.20:.06,brake:0,gas:0,lean:0,stand:0})}
  }
  // Headlamps light the road; the nearest vehicles come first.
  lit.sort((a,b)=>a[0]-b[0]);stage.climate.carried=lit.slice(0,stage.q.lights>5?4:1).map(([,g,b,on])=>{const l=b.info.lamps[0],x=g.userData.bike?0:l[0]*.0;p.set(x,l[1],l[2]-.15).applyQuaternion(g.quaternion).add(g.position);fwd.set(0,-.13,-1).normalize().applyQuaternion(g.quaternion);return {p:[p.x,p.y,p.z],d:[fwd.x,fwd.y,fwd.z],color:[1,.92,.78],power:(g.userData.bike?95:165)*on,range:g.userData.bike?34:46,cone:.80,soft:.17}})
  // The beacon sweeps the street around it.
  if(sirens.length&&stage.q.lights>5){const [,g,red]=sirens.sort((a,b)=>a[0]-b[0])[0];p.set(0,2.3,0).applyQuaternion(g.quaternion).add(g.position);const a=clock*9;stage.climate.carried=[{p:[p.x,p.y,p.z],d:[cos(a)*.8,-.5,sin(a)*.8],color:red?[1,.06,.04]:[.08,.2,1],power:90+240*on,range:26,cone:.25,soft:.5},...stage.climate.extra.slice(0,3)]}
  {const t=game.beam();if(t)stage.climate.carried=[{p:t.p.toArray(),d:t.d.toArray(),color:t.k>50?[1,.95,.84]:[.92,.96,1],power:t.k*(t.k>50?1.5:1),range:t.k>50?34:14,cone:t.k>50?.90:.74,soft:.12},...(stage.climate.carried||[]).slice(0,3)]}
  if(player.actor){
   const m=player.actor.mood;if(ride?.userData.body&&!tumble){const b=ride.userData.body;m.ride=b.seatFor(m.own_??={});m.ride.stoop={bike:.20,trail:.20,racer:.46,cruiser:.02}[ride.userData.model]!=null?{bike:.20,trail:.20,racer:.46,cruiser:.02}[ride.userData.model]+min(.18,abs(speed)*(ride.userData.model==='cruiser'?.003:.008)):.06;m.ride.brake=body.brake;m.ride.gas=body.gas;m.ride.lean=body.lean;m.ride.stand=ride.userData.bike?clamp(1.4-abs(speed)*.8,0,1):0}else m.ride=null
  }
  effects(dt)
 })
 // A rider knocked off in traffic tumbles away and rejoins the crowd.
 function spill(g,w){const u=g.userData.push,n=town.folk.find(n=>!n.on)||town.folk.filter(n=>!n.rag&&!n.role&&hidden(n.x,n.z))[0];if(!n)return;Object.assign(n,{hp:100,plan:[],lead:null,mates:0,panic:0,role:null,sit:null});town.put(n,g.position.x,g.position.z,-g.rotation.y);if(n.g.actor)n.g.actor.stop();town.strike(n,u.vx*.8,u.vz*.8,40,2,2)}
 // Tyre marks and smoke, exhaust, dust, spray and breath.
 function effects(dt){
  if((wisp+=dt)>.4){wisp=0;for(const [x,y,z] of steamers)if(abs(x-eye.x)<5&&abs(z-eye.z)<5&&abs(y-eye.y)<3)fx.puff(x,y,z,{tint:[.8,.82,.85],from:.012,to:.07,life:1.5,rise:.11,alpha:.10,spread:.02,wind:.05,floor:y-1})}
  wetWays(stage.U.gWet.value,stage.U.gSnow.value);doorstep(dt,stage.U.gWet.value);puffAt+=dt;stepAt+=dt;const cold=game.on?(game.S.hour<10||game.S.hour>17):true,wetness=stage.U.gWet.value,snowy=stage.U.gSnow.value>.4
  if(ride?.userData.body){
   const b=ride.userData.body,i=b.info,c=cos(heading),s=sin(heading),two=ride.userData.bike;let k=0
   for(const w of i.wheels){
    const front=w.at[2]<0,slip=body.air?0:body.skid[front?0:1],x=body.x+c*w.at[0]-s*w.at[2],z=body.z+s*w.at[0]+c*w.at[2],y=floorY(x,z),v=hypot(body.vx,body.vz),nx=v>1?-body.vz/v:c,nz=v>1?body.vx/v:s,dry=1-wetness*.8
    fx.skid('p'+k,x,y,z,nx,nz,two?.045:.085,slip>1.1&&!snowy?min(.62,slip*.10)*dry:snowy&&v>1?.16:0);k++
    if(puffAt>.03&&v>2){
     const soft=earthy(x,z)
     if(wetness>.35&&v>5)fx.spray(x,y+.05,z,1,{vx:body.vx*.35,vz:body.vz*.35,speed:.7,up:1+v*.09,floor:y});if(wetness>.35&&v>9&&!front)fx.puff(x,y+.2,z,{vx:body.vx*.4,vz:body.vz*.4,tint:[.8,.84,.9],from:.2,to:1.1,life:.7,alpha:.12,floor:y})
     else if(slip>2.4&&dry>.5&&!snowy)fx.puff(x,y+.1,z,{vx:body.vx*.25,vz:body.vz*.25,vy:.4,tint:[.78,.78,.80],from:.2,to:1.3+slip*.05,life:1.3,rise:.4,alpha:min(.15,slip*.018),floor:y})
     else if(soft&&v>4&&wetness<.3)fx.puff(x,y+.1,z,{vx:body.vx*.3,vz:body.vz*.3,tint:snowy?[.9,.93,1]:[.50,.40,.29],from:.2,to:1.6,life:1.4,alpha:min(.2,v*.014),floor:y})
    }
   }
   if(i.exhaust&&puffAt>.03&&(abs(speed)<7||body.gas>.7)&&rnd()<.5){p.set(...i.exhaust).applyQuaternion(ride.quaternion).add(ride.position);fx.puff(p.x,p.y,p.z,{vx:body.vx*.6-s*.8,vz:body.vz*.6+c*.8,tint:cold?[.62,.64,.68]:[.34,.34,.36],from:.04,to:cold?.5:.35,life:cold?.9:.6,rise:.35,alpha:(cold?.075:.045)/(1+abs(speed)*.12),floor:p.y-.4,spread:.15})}
  }else for(let k=0;k<4;k++)fx.skid('p'+k,0,0,0,0,0,0,0)
  if(puffAt>.03){
   puffAt=0;for(const g of traffic)if(g.visible&&g.userData.body?.info.exhaust&&eye.distanceTo(g.position)<34&&rnd()<.28){const i=g.userData.body.info;p.set(...i.exhaust).applyQuaternion(g.quaternion).add(g.position);fx.puff(p.x,p.y,p.z,{tint:g.userData.model==='bus'?[.16,.16,.17]:cold?[.8,.82,.88]:[.4,.4,.42],from:.06,to:g.userData.model==='bus'?1.4:.6,life:g.userData.model==='bus'?1.8:1,rise:.4,alpha:g.userData.model==='bus'?.28:.14,floor:p.y-.4,spread:.2})}
  }
  // Water runs off the awnings while it rains and drips from them for a while after.
  if(wetness>.12&&!snowy&&(dripIn-=dt)<0){dripIn=.03+.10*(1-min(1,wetness+game.rain));const near=fronts.filter(f=>hypot(f.x-eye.x,f.z-eye.z)<22);for(let n=0;n<min(3,near.length);n++){const f=near[rnd()*near.length|0],u=(rnd()-.5)*(f.len-.3),x=f.x+cos(f.ang)*u+sin(f.ang)*1.47,z=f.z-sin(f.ang)*u+cos(f.ang)*1.47,y=floorY(x,z);if(roadAt(x,z).gap<.2)continue;const l=.35+stage.U.gHaze.value.y*1.6+stage.U.gSunColor.value.y*.06;fx.streak(x,f.base+2.24,z,0,-.15,0,{tint:[l,l*1.05,l*1.1],life:1.1,width:.008,gravity:9.8,floor:y});if(rnd()<.5)later.push({t:.62,run:()=>fx.spray(x,y+.02,z,2,{speed:.5,up:.5,floor:y})})}}
  // Feet: dust or splashes when running, and a puff on landing.
  if(!ride&&!wet&&!aboard()&&!tumble){
   const v=hypot(pushX,pushZ);if(wasAir>.5&&!air){const y=floorY(avatar.x,avatar.z);for(let i=0;i<4;i++)fx.puff(avatar.x,y+.05,avatar.z,{tint:snowy?[.9,.93,1]:[.5,.42,.33],from:.08,to:.7,life:.7,alpha:.22,floor:y,spread:1.2})}
   if(v>.7&&!air&&stepAt>(v>3.4?1.25/v:.78/max(1,v))){stepAt=0;footfall(wetness);sound?.step(clamp(v/7),snowy?'snow':wetness>.5?'water':earthy(avatar.x,avatar.z)?'soil':'road');if(v>3.4){const y=floorY(avatar.x,avatar.z);if(wetness>.4)fx.spray(avatar.x,y+.03,avatar.z,4,{speed:.8,up:1.1,floor:y});else if(earthy(avatar.x,avatar.z)||snowy)fx.puff(avatar.x,y+.04,avatar.z,{tint:snowy?[.9,.93,1]:[.5,.41,.31],from:.06,to:.45,life:.6,alpha:.18,floor:y,spread:.5})}}
  }
  // Breath shows in cold air: from the player, faster after a run, and from whoever stands close by.
  if(chilly_()&&!wet)for(const g of [player,...crew.filter(g=>g!==player&&!g.driver&&g.visible&&g.actor&&dist(g.position,eye)<11).slice(0,4)]){
   const A=g.actor;if(!A?.world||g===player&&(ride||tumble||aboard()||!player.visible)||g!==player&&roomAt(g.position.x,g.position.z))continue
   A.puffIn=(A.puffIn??rnd()*3)-dt;if(A.puffIn>0)continue;const quick=g===player&&(winded||hypot(pushX,pushZ)>3);A.puffIn=quick?.85:2.7+rnd()*.5;const a=g===player?heading:-g.rotation.y,s=sin(a),c=-cos(a);A.world('head',p)
   for(let i=0;i<3;i++)fx.puff(p.x+s*(.14+i*.03),p.y+.045,p.z+c*(.14+i*.03),{vx:s*(.45+i*.12),vz:c*(.45+i*.12),vy:.05,tint:[.86,.89,.94],from:.022,to:.17+i*.03,life:quick?.8:1.25,rise:.12,alpha:quick?.13:.09,floor:p.y-1.6,spread:.05})}
  wasAir=air
  // Swimming strokes, boats and wading stir the lake.
  if(wet&&hypot(pushX,pushZ)>.3&&(wakeAt-=dt)<0){wakeAt=.16;lakeWater.splash(avatar.x+(rnd()-.5)*.9,avatar.z+(rnd()-.5)*.9,-.22-.05*hypot(pushX,pushZ),.012);if(rnd()<.3)sound?.splash(.25)}
  // Hot air: exhausts, the bonnet of a damaged car and the cooks' stoves bend the light behind them.
  hot.length=0;const warm=(x,y,z,k,w,h)=>{const d=hypot(x-eye.x,y-eye.y,z-eye.z);if(d<13&&d>.8)hot.push([d,x,y,z,k*(1-d/13),w,h])}
  if(ride?.userData.body?.info.exhaust&&!tumble){p.set(...ride.userData.body.info.exhaust).applyQuaternion(ride.quaternion).add(ride.position);warm(p.x,p.y+.16,p.z,.55,.16,.22)}
  for(const g of garage_)if(g.visible&&g.userData.integrity<45&&!g.userData.bike){const a=-g.rotation.y;warm(g.position.x+sin(a)*1.5,g.position.y+1.35,g.position.z-cos(a)*1.5,1,.6,.5)}
  for(const s of front.stalls)if(s.open&&['momos','tea','corn'].includes(s.store.kind)){warm(s.lamp[0],s.lamp[1]-.75,s.lamp[2],.8,.42,.42)
   // Steam from the pots, smoke from the coals. A cold day shows more of it.
   const d=hypot(s.lamp[0]-eye.x,s.lamp[2]-eye.z);if(d<16&&rnd()<dt*(cold?9:6)){const e=s.store.kind==='momos'?(rnd()<.5?-.85:.05):-.75,a=s.face,corn=s.store.kind==='corn';fx.puff(s.lamp[0]+cos(a)*e,s.lamp[1]-(corn?1.0:.55),s.lamp[2]-sin(a)*e,{tint:corn?[.5,.5,.52]:[.92,.94,1],from:.05,to:.42,life:1.7,drag:1.2,rise:.34,alpha:corn?.10:.2,spread:.12,floor:s.lamp[1]-1.4,wind:.5})}}
  hot.sort((a,b)=>a[0]-b[0]);const H=stage.pipe.uniforms;for(let i=0;i<4;i++){const h=hot[i],v=H.heat.value[i];v.w=0;if(!h)continue;p.set(h[1],h[2],h[3]).project(cam);if(p.z>1||abs(p.x)>1.3||abs(p.y)>1.3)continue;const f=cam.projectionMatrix.elements;v.set(p.x*.5+.5,p.y*.5+.5,0,h[4]);H.heatSize.value[i].set(h[5]*f[0]/h[0]*.5,h[6]*f[5]/h[0]*.5)}
  if(cold&&player.actor&&!ride&&!wet){const every=sprint?.9:winded?1.1:3.2;if(clock%every<dt){player.actor.world('head',p);const f=heading;fx.puff(p.x+sin(f)*.14,p.y+.02,p.z-cos(f)*.14,{vx:pushX+sin(f)*.55,vz:pushZ-cos(f)*.55,vy:.05,tint:[.9,.93,1],from:.03,to:.34,life:1.1,drag:2.4,rise:.12,alpha:.16,spread:.08,floor:p.y-2})}}
  fx.update(stage.climate.state)
 }
}).catch(e=>console.error('Vehicles '+e.message+' '+(e.stack||'').split('\n')[1]))
const q_=stage?{low:.45,medium:.7,high:1.1,ultra:1.6,cinematic:2}[stage.q.name]:1
upland.populate({human,park})
grounds.populate({human,park})
if(live)dress(scene)
if(live)porch.step(.4);else $('loading').hidden=true
{ // the ground that changes, once the town is standing
 const lines_=data.bus.stops.map(s=>nearestRoad(game.net,{x:s.at[0],z:s.at[1]},3)?.e).filter(Boolean),legs_=[...new Set(outings.lines.flatMap(L=>outings.way(L)?.legs.map(l=>l.e)||[]))].filter(e=>!lines_.includes(e)),told=JSON.stringify(data.missions),spots=Object.values(data.places||{}).filter(p=>Array.isArray(p))
 earth_=createGround({T,S:game.S,net:game.net,live,scene,floorY,survey:(x,z)=>ground(x,z),inLake:inside,near:[hub,{x:-941,z:-1090}],must:()=>legs_,
  avoid:q=>lines_.includes(q.e)||data.plots.some(p=>hypot(p.at[0]-q.x,p.at[1]-q.z)<30)||PREMISES.some(s=>hypot(s.at[0]-q.x,s.at[1]-q.z)<34)||hypot(q.x-hub.x,q.z-hub.z)<120||decks.has(cell(q.x,q.z)),
  skins:()=>[...landTiles,...skins],solid:(...p)=>solid(...p),unsolid,
  cars:()=>[...traffic,...vehicles,...cruisers],get avatar(){return avatar},human:(...p)=>human(...p),gone:g=>gone_(g),toast,
  rumble(){sound?.crash(.5);shake=max(shake,.35)},dust:(p,n)=>{if(fx&&!settings.opt.noflash)for(let i=0;i<4;i++)fx.puff(p.x+(rnd()-.5)*5,floorY(p.x,p.z)+.4,p.z+(rnd()-.5)*5,{tint:[.42,.36,.28],from:.5,to:3.2,life:2.6,rise:.6,alpha:.35})},
  shaken(k){if(!settings.opt.calm)shake=max(shake,k*1.1);if(k>.12&&rnd()<.05){sound?.door?.(.4);controls?.rumble(k*.4)}},quakes:()=>!!game.S.tremors,
  places:()=>rooms.map(r=>({id:r.store.id,x:r.door[0],z:r.door[1],safe:!!r.store.home||told.includes('"'+r.store.id+'"')||['clinic','hospital','willow','school'].includes(r.store.id)||r.store.kind==='bus'})),
  holding:()=>!!game.S.active||!!outings.state.bus||game.S.incident,photo:t=>game.photo(t),say:(...p)=>game.say(...p),pay:(n,why)=>game.pay(n,why),save:()=>game.save(),news:(...p)=>game.notify(...p),
  thank(I,n){game.S.rep.town+=n},reward(n,why,key){if(!game.S.seen.includes(key)){game.S.seen.push(key);game.commit(game.S,{paise:n*100,why})}},shift(name,run){$('curtain').textContent=name.toUpperCase();$('curtain').className='on';later.push({t:.85,run(){game.pass(2);run()}},{t:1.6,run(){$('curtain').className=''}})}})
 if(game.on)earth_.hydrate()
}
requestAnimationFrame(frame)
game.menu()
if(live&&coming)queueMicrotask(()=>porch.ready())
