// Clock, sun, weather and their effect on light, fog, water, windows and grip.
export const WEATHER={
 clear:{label:'Sunny',cloud:0,fog:.00094,rain:0,grip:1},
 cloudy:{label:'Cloudy',cloud:.55,fog:.0014,rain:0,grip:1},
 mist:{label:'Mist',cloud:.5,fog:.0125,rain:0,grip:.94},
 rain:{label:'Rain',cloud:.8,fog:.0032,rain:.6,grip:.76},
 storm:{label:'Thunderstorm',cloud:1,fog:.0062,rain:1,grip:.64},
 fog:{label:'Fog',cloud:.7,fog:.022,rain:0,grip:.92},
 snow:{label:'Snow',cloud:.85,fog:.0048,rain:0,grip:.58}
}
const next={clear:['clear','clear','cloudy','mist'],cloudy:['clear','clear','rain','mist','snow'],mist:['clear','cloudy','fog'],fog:['mist','cloudy'],rain:['cloudy','clear','storm'],storm:['rain'],snow:['cloudy','snow','clear']}
// Snow belongs to winter and long wet spells to the rains. Without a season the old order holds.
const monsoon={clear:['clear','cloudy','cloudy','mist'],cloudy:['rain','rain','mist','clear','cloudy'],mist:['cloudy','fog','rain'],fog:['mist','cloudy'],rain:['cloudy','rain','storm','mist'],storm:['rain','rain','cloudy'],snow:['cloudy']}
const dry={...next,cloudy:['clear','clear','rain','mist','cloudy'],snow:['cloudy','clear']}
export const follow=(w,random=Math.random,season)=>{const n=season==='monsoon'?monsoon:season&&season!=='winter'?dry:next;return n[w][Math.floor(random()*n[w].length)]}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
export const sunHeight=h=>Math.sin((h-6)/12*Math.PI)
export function daylight({T,scene,cam,sun,hemi,dome,water,canopy,asphalt,night,lamps,hd,stage}){
 if(stage){stage.climate.lamps=lamps;stage.climate.night=night;return stage.climate}
 const now={...WEATHER.clear},C=h=>new T.Color(h),mixed=new T.Color(),grey=C(0x9aa5ab),tint=C(0)
 const tones={night:C(0x0b1524),dusk:C(0xc89a86),day:C(0xb8cbd3),low:C(0xffa768),high:C(0xffe6c7),moon:C(0x8fa9dc)}
 dome.material.transparent=true;dome.renderOrder=-1
 const dry={rough:asphalt.roughness,color:asphalt.color.clone()},leaf=canopy.emissive.clone(),direction=new T.Vector3()
 // Round glow sprite made in memory, so headless checks need no canvas.
 const size=32,px=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++){const r=Math.hypot(i%size-15.5,Math.floor(i/size)-15.5)/15.5;px.set([255,226,168,255*Math.max(0,1-r)**2.2],i*4)}
 const glow=new T.DataTexture(px,size,size);glow.needsUpdate=true
 const lights=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lamps.flatMap(l=>l.slice(0,3)),3)),new T.PointsMaterial({map:glow,size:4.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}))
 scene.add(lights)
 const lamp=new T.PointLight(0xffd596,0,23,1.4),head=new T.SpotLight(0xfff0cf,0,62,.52,.65,1.15)
 scene.add(lamp,head,head.target)
 const COUNT=hd?900:420,BOX=[24,15,24],drops=Array.from({length:COUNT},()=>[Math.random(),Math.random(),Math.random(),.8+Math.random()*.5])
 const rainGeo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(COUNT*6),3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc4d4dc,transparent:true,opacity:.36,depthWrite:false}))
 rain.frustumCulled=false;rain.visible=false;scene.add(rain)
 let clock=0
 return {
  now,
  set(kind){Object.assign(now,WEATHER[kind])},
  update(hour,kind,dt,focus,ride,heading,indoors=null,torch=null){
   const goal=WEATHER[kind],k=Math.min(1,dt*.35)
   for(const p of ['cloud','fog','rain','grip'])now[p]+=(goal[p]-now[p])*k
   const e=sunHeight(hour),day=smooth(-.1,.24,e),dusk=smooth(-.2,.02,e)*(1-smooth(.1,.5,e)),dark=1-day,clear=1-now.cloud*.72
   // East to west across the southern sky; the moon holds a fixed high position.
   const a=(hour-6)/12*Math.PI
   if(e>-.03)direction.set(Math.cos(a)*44,Math.max(9,e*47),24);else direction.set(-26,44,-22)
   sun.position.copy(sun.target.position).add(direction)
   sun.color.copy(e>-.03?mixed.copy(tones.low).lerp(tones.high,smooth(.04,.5,e)):tones.moon)
   sun.intensity=e>-.03?3.12*smooth(-.03,.28,e)*clear:.42*clear*smooth(.03,.2,-e)
   hemi.intensity=(.34+1.28*day)*(1-now.cloud*.08)
   mixed.copy(tones.night).lerp(tones.day,day).lerp(tones.dusk,dusk*.55*(1-now.cloud*.7))
   mixed.lerp(tint.copy(grey).multiplyScalar(.12+.7*day),now.cloud*.7)
   scene.fog.color.copy(mixed);scene.background.copy(mixed);scene.fog.density=now.fog*(1+dark*.25)
   dome.material.color.setRGB(1,1,1).lerp(tones.low,dusk*.45).multiplyScalar((.07+.93*day)*(1-now.cloud*.35))
   dome.material.opacity=1-Math.min(.97,now.cloud*.45+now.fog*52)
   canopy.emissive.copy(leaf).multiplyScalar(.1+.9*day)
   night.value=smooth(.14,-.12,e)+(now.cloud>.7?.25*day:0)
   lights.material.opacity=night.value*.9;lights.visible=night.value>.02
   const u=water.material.uniforms;u.day.value=.13+.87*day;u.haze.value.copy(mixed);u.murk.value=now.fog;u.glint.value.copy(direction).normalize();u.shine.value=clear*(.25+.75*day)
   asphalt.roughness=dry.rough-.5*now.rain;asphalt.color.copy(dry.color).multiplyScalar(1-.18*now.rain)
   // One lamp light follows the closest post. Headlights belong to the current vehicle.
   let best=1e9,post=null
   if(night.value>.1)for(const l of lamps){const d=(l[0]-focus.x)**2+(l[2]-focus.z)**2;if(d<best){best=d;post=l}}
   lamp.intensity=post&&best<1600?26*night.value:0;if(post)lamp.position.set(...post.slice(0,3))
   if(indoors){lamp.intensity=9;lamp.position.set(...indoors)}
   head.intensity=ride?120*night.value:0
   if(ride){const s=Math.sin(heading),c=Math.cos(heading);head.position.set(focus.x+s*1.9,focus.y+1.05,focus.z-c*1.9);head.target.position.set(focus.x+s*22,focus.y-.6,focus.z-c*22)}
   else if(torch){const f=torch.p,d=torch.d;head.intensity=torch.k*(.22+.78*Math.max(night.value,indoors?.5:0));head.position.set(f.x,f.y,f.z);head.target.position.set(f.x+d.x*12,f.y+d.y*12,f.z+d.z*12)}
   head.angle=ride?.52:.34;clock+=dt;rain.visible=now.rain>.04&&!indoors
   if(rain.visible){
    const p=rainGeo.attributes.position,count=Math.floor(COUNT*now.rain),wrap=(v,n)=>((v%n)+n)%n
    for(let i=0;i<count;i++){
     const [x,y,z,v]=drops[i],X=cam.position.x-12+wrap(x*24-cam.position.x,24),Z=cam.position.z-12+wrap(z*24-cam.position.z,24),Y=cam.position.y-6+wrap(y*BOX[1]-clock*15*v,BOX[1])
     p.setXYZ(i*2,X,Y,Z);p.setXYZ(i*2+1,X+.04,Y+.5*v,Z+.02)
    }
    rainGeo.setDrawRange(0,count*2);p.needsUpdate=true
   }
  }
 }
}
