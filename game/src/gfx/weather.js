// The live climate: the real December sun over Nainital, weather that blends from one state to the next,
// and every light, fog, cloud, wetness and snow value that follows from them.
import * as T from 'three'
import {U,LAMPS} from './core.js'
import {SUN,sunlight,skylight} from './atmosphere.js'
import {SMALL} from './views.js'
const {sin,cos,PI,min,max,exp,abs,hypot,sqrt}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k
const LAT=29.38*PI/180,DEC=-23.3*PI/180,NOON=12.2
// East is +x and north is -z.
export function solar(hour){const H=(hour-NOON)*PI/12;return [-cos(DEC)*sin(H),sin(LAT)*sin(DEC)+cos(LAT)*cos(DEC)*cos(H),cos(H)*cos(DEC)*sin(LAT)-sin(DEC)*cos(LAT)]}
export const SKIES={
 clear:{cover:.28,dark:0,storm:0,fog:.00012,mist:0,rain:0,snow:0,wind:.35},
 cloudy:{cover:.66,dark:.25,storm:0,fog:.00025,mist:.00002,rain:0,snow:0,wind:.55},
 mist:{cover:.58,dark:.1,storm:0,fog:.0055,mist:.0011,rain:0,snow:0,wind:.18},
 fog:{cover:.85,dark:.25,storm:0,fog:.021,mist:.010,rain:0,snow:0,wind:.12},
 rain:{cover:.93,dark:.55,storm:.35,fog:.0016,mist:.0007,rain:.6,snow:0,wind:.8},
 storm:{cover:1,dark:.95,storm:1,fog:.0022,mist:.0012,rain:1,snow:0,wind:1.6},
 snow:{cover:.95,dark:.15,storm:.05,fog:.0020,mist:.0016,rain:0,snow:1,wind:.45}
}
export function createClimate({scene,sun,hemi,sky,cam,q},WEATHER){
 const n={...SKIES.clear,wet:0,pool:0,lie:0},now={cloud:0,fog:.001,rain:0,snow:0,grip:1,kind:'clear',flash:0,elevation:.3,night:0}
 let shared=null,lamps=[],near=[],pick=0,strike=6,flash=0,bolt=0,drift=0,clock=0,last=-9,wasHour=-9,sheltered=0,skyNow=[.5,.6,.8],thunder=null,extra=[]
 hemi.intensity=0;hemi.visible=false
 // Glow around every lamp, bright enough to bloom.
 const size=64,px=new Uint8Array(size*size*4);for(let i=0;i<size*size;i++){const r=hypot(i%size-31.5,(i/size|0)-31.5)/31.5;px.set([255,255,255,255*max(0,1-r)**2.6],i*4)}
 const disc=new T.DataTexture(px,size,size);disc.magFilter=T.LinearFilter;disc.needsUpdate=true
 const glowMat=new T.PointsMaterial({map:disc,size:1.5,color:0xffd9a0,transparent:true,depthWrite:false,blending:T.AdditiveBlending});let glow=null
 // Lightning: a branching bolt drawn for a few frames.
 const boltGeo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(3*2*220),3)),boltMesh=new T.LineSegments(boltGeo,new T.LineBasicMaterial({color:new T.Color(60,68,95),fog:false,transparent:true}));boltMesh.frustumCulled=false;boltMesh.visible=false;boltMesh.layers.set(SMALL);scene.add(boltMesh)
 const dir=new T.Vector3()
 function crack(){
  cam.getWorldDirection(dir);const a=Math.random()<.6?Math.atan2(dir.z,dir.x)+(Math.random()-.5)*1.1:Math.random()*PI*2,d=900+Math.random()*1700,p=[];let count=0
  const fork=(x,y,z,k)=>{while(y>-40&&count<218){const s=26+Math.random()*30,X=x+(Math.random()-.5)*s*1.3,Y=y-s*(k?.7:1),Z=z+(Math.random()-.5)*s*1.3;p.push(x,y,z,X,Y,Z);count++;if(!k&&Math.random()<.16)fork(X,Y,Z,1);x=X;y=Y;z=Z;if(k&&Math.random()<.12)return}}
  fork(cam.position.x+cos(a)*d,cam.position.y+820,cam.position.z+sin(a)*d,0);boltGeo.attributes.position.array.set(p);boltGeo.setDrawRange(0,p.length/3);boltGeo.attributes.position.needsUpdate=true;bolt=.22;flash=1;if(thunder)setTimeout(()=>thunder(clamp(1.3-d/2600,.25,1)),d/.34)
 }
 const api={
  now,state:n,room:null,
  set night(v){shared=v},
  set lamps(l){lamps=l;if(glow){scene.remove(glow);glow.geometry.dispose()}glow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(l.filter(v=>!v[4]).flatMap(v=>v.slice(0,3)),3)),glowMat);glow.layers.set(SMALL);glow.frustumCulled=false;scene.add(glow)},
  set thunder(f){thunder=f},
  // Lights carried by vehicles, replaced each frame: {p:[x,y,z],d:[x,y,z],color,power,range,cone}
  set carried(l){extra=l},get extra(){return extra},
  set(kind){Object.assign(n,SKIES[kind]);n.wet=n.rain?1:0;n.pool=n.rain?.9:0;n.lie=n.snow?.85:0;now.kind=kind;const w=WEATHER[kind];now.grip=w.grip;now.rain=w.rain;now.cloud=w.cloud;now.fog=w.fog;last=-9},
  update(hour,kind,dt,focus,ride,heading,indoors=null){
   clock+=dt;const g=SKIES[kind],w=WEATHER[kind],k=1-exp(-dt*.12);now.kind=kind
   for(const p in g)n[p]=mix(n[p],g[p],k);for(const p of ['cloud','fog','rain','grip'])now[p]=mix(now[p],w[p],1-exp(-dt*.35));now.snow=n.snow
   n.wet=clamp(n.wet+dt*(n.rain>.08?.05*n.rain+.02:-.006));n.pool=clamp(n.pool+dt*(n.rain>.3?.016*n.rain:-.004));n.lie=clamp(n.lie+dt*(n.snow>.2?.010*n.snow:-.0022-(n.rain>.2?.02:0)))
   const s=solar(hour),e=s[1],night=smooth(.03,-.18,e),dusk=smooth(-.24,-.02,e)*(1-smooth(-.01,.09,e)),day=1-night,shade=1-smooth(.35,.95,n.cover)*.94
   sky.u.sun.value.set(...s);sky.u.night.value=night;if(shared)shared.value=smooth(.14,-.12,e)+(n.cover>.8?.25*day:0);sky.u.cover.value=n.cover;sky.u.dark.value=n.dark;sky.u.storm.value=n.storm
   drift+=dt*(6+26*n.wind);sky.u.flow.value.set(drift,drift*.45)
   const tint=sunlight(max(e,-.03)),up=smooth(-.045,.02,e),moon=night*smooth(-.1,-.2,e)
   sky.u.sunTint.value.set(...tint.map(c=>c*up))
   if(up>0||moon===0){dir.set(s[0],max(s[1],.035),s[2]).normalize();sun.color.setRGB(tint[0]*1.05,tint[1],tint[2]*.90);sun.intensity=SUN*up*shade}
   else{dir.copy(sky.u.moon.value);sun.color.setRGB(.55,.68,1);sun.intensity=.17*moon*(.25+.75*shade)}
   U.gSun.value.copy(dir);U.gSunColor.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(sun.intensity)
   U.gCloud.value=smooth(.25,.62,n.cover)*(1-smooth(.8,1,n.cover));U.gNight.value=clamp(night+smooth(.75,1,n.cover)*.16*day*(n.dark))
   // Haze takes its colour from the scattered light near the horizon.
   if(abs(hour-wasHour)>.02||clock-last>1){last=clock;wasHour=hour;const l=hypot(s[0],s[2])||1,a=skylight([-s[0]/l,.05,-s[2]/l],s),b=skylight([s[2]/l,.05,-s[0]/l],s),c=skylight([s[0]/l,.05,s[2]/l],s);skyNow=a.map((x,i)=>[x*.5+b[i]*.5,max(0,c[i]-b[i])])}
   const grey=(.2126*skyNow[0][0]+.7152*skyNow[1][0]+.0722*skyNow[2][0]),over=smooth(.45,.95,n.cover),lum=mix(1,.62-.34*n.dark,over),clear=day*(1-over*.7)
   U.gHaze.value.set(...[0,1,2].map(i=>mix(skyNow[i][0],grey*[.95,1,1.07][i],over*.9)*lum*[1+.07*clear,1+.01*clear,1-.09*clear][i]+[.0062,.0084,.0138][i]*night*(1+.5*over)+[.050,.082,.112][i]*dusk+flash*flash*[.5,.55,.7][i]*n.storm))
   U.gGlow.value.set(...[0,1,2].map(i=>skyNow[i][1]*shade*(1-over)))
   sky.u.ground.value.set(...[.115,.105,.08].map((c,i)=>c*(U.gSunColor.value.getComponent(i)*max(dir.y,0)*.32+U.gHaze.value.getComponent(i)*.8)))
   if(n.lie>.2)sky.u.ground.value.lerp(new T.Vector3(.55,.6,.68).multiplyScalar(U.gSunColor.value.y*max(dir.y,0)*.32+U.gHaze.value.y*.8),n.lie*.6)
   // Morning mist pools above the lake on clear winter days.
   const dawn=smooth(5.5,7,hour)*(1-smooth(8.2,10.6,hour))*(1-n.wind*.5)
   U.gFog.value.set(n.fog+dawn*.0009,mix(.016,.006,clamp(n.mist*120)),0,n.mist)
   U.gWet.value=n.wet;U.gPool.value=n.pool;U.gSnow.value=n.lie;U.gTime.value=clock
   const gust=.75+.25*sin(clock*.31)+.18*sin(clock*.83+1);U.gWind.value.set(cos(.6)*n.wind*gust,sin(.6)*n.wind*gust,n.wind*gust)
   // Storm lightning.
   if(n.storm>.75){strike-=dt;if(strike<0){strike=5+Math.random()*13;crack()}}
   flash=max(0,flash-dt*(flash>.6?2.2:3.6));if(bolt>0)bolt-=dt;boltMesh.visible=bolt>0&&(bolt*31|0)%3!==1;now.flash=flash;sky.u.flash.value=flash*flash*6
   // The brightest nearby lamps are the ones the shaders light with.
   pick-=dt;if(pick<=0){pick=.2;near=U.gNight.value>.01?lamps.filter(l=>!(l[4]&&U.gRoomOn.value>.5&&l[4]===api.room)).map(l=>[(l[0]-focus.x)**2+(l[2]-focus.z)**2,l]).filter(v=>v[0]<4900).sort((a,b)=>a[0]-b[0]):[]}
   let i=0;const P=U.gLampPos.value,C=U.gLampColor.value,D=U.gLampDir.value,N=q.lights
   if(indoors&&U.gRoomOn.value<.5&&i<N){P[i].set(...indoors,1);C[i].set(5.6,4.5,3.1,9).multiplyScalar(1/max(U.gNight.value,.35));C[i].w=9;D[i].set(0,-1,0,-2);i++}
   for(const l of extra){if(i>=N)break;P[i].set(...l.p,l.soft||.2);C[i].set(...l.color.map(c=>c*l.power),l.range);D[i].set(...l.d,l.cone);i++}
   for(const [,l] of near){if(i>=N)break;const fade=1-smooth(3000,4900,(l[0]-focus.x)**2+(l[2]-focus.z)**2);P[i].set(l[0],l[1]-.1,l[2],.7);{const k=fade*(l[3]||1);C[i].set(26*k,18*k,9.6*k,24)};D[i].set(0,-1,0,-.35);i++}
   for(;i<LAMPS;i++)C[i].w=0
   if(indoors&&U.gRoomOn.value<.5&&U.gNight.value<.35)U.gNight.value=.35
   if(glow){glow.visible=U.gNight.value>.03;glowMat.opacity=1;glowMat.color.setRGB(9,6.2,3.1).multiplyScalar(U.gNight.value)}
   now.elevation=e;now.night=night;scene.fog.density=.001
  }}
 return api
}
