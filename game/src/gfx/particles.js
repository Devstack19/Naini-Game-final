// Everything that flies: smoke, dust and breath as lit soft puffs; sparks and droplets as streaks; rain, snow and
// dead leaves wrapped round the camera; splashes where rain lands; and tyre marks. Motion is worked out on the GPU
// from each particle's birth, so the processor only writes new ones.
import * as T from 'three'
import {U,NOISE,LAMPS} from './core.js'
import {SMALL} from './views.js'
const {min,max,random,floor,hypot,cos,sin,PI}=Math
const LIT=/* glsl */`
uniform float gTime,gNight,gCoverTop,gCloud;uniform vec3 gWind,gSun,gSunColor,gHaze,gGlow;uniform vec4 gCoverBox;uniform sampler2D gCover;
uniform vec4 gLampPos[${LAMPS}],gLampColor[${LAMPS}],gLampDir[${LAMPS}];
${NOISE}
vec3 lampsAt(vec3 p){vec3 s=vec3(0.);if(gNight>.004)for(int i=0;i<LIGHTS;i++){vec4 l=gLampPos[i],q=gLampColor[i];if(q.w<=0.)continue;vec3 d=l.xyz-p;float r=length(d);if(r>q.w)continue;d/=r;float a=1.-pow(r/q.w,4.);s+=q.rgb*a*a*smoothstep(gLampDir[i].w,gLampDir[i].w+l.w,dot(-d,gLampDir[i].xyz))/(r*r+(gLampDir[i].w>.5?9.:.6));}return s*gNight;}
float roofAt(vec2 p){vec2 q=(p-gCoverBox.xy)/gCoverBox.z*.5+.5;if(gCoverBox.w<.5||any(lessThan(q,vec2(.01)))||any(greaterThan(q,vec2(.99))))return -1e4;return gCoverTop-texture2D(gCover,vec2(q.x,1.-q.y)).r*400.;}
`
const uni=(o={})=>Object.assign(o,U)
export function createParticles(scene,q,pipe){
 const quad=(n,attrs)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n;for(const [k,s] of Object.entries(attrs)){const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}return g}
 const add=(g,m,order=6,late=false)=>{m.defines={...m.defines,LIGHTS:min(q.lights,6)};m.userData.key=m.name;const o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.set(SMALL);o.renderOrder=order
  // Fast thin drops would be averaged away by the temporal pass, so they are drawn after it and test depth themselves.
  if(late&&q.taa){m.depthTest=false;Object.assign(m.uniforms,{tDepth:pipe.shared.tDepth,texel:pipe.shared.texel});m.fragmentShader='uniform sampler2D tDepth;uniform vec2 texel;\n'+m.fragmentShader.replace('void main(){','void main(){if(gl_FragCoord.z>texture2D(tDepth,gl_FragCoord.xy*texel).r)discard;');pipe.over.add(o)}else scene.add(o)
  return o}
 const shader=(name,vertexShader,fragmentShader,o={})=>{const m=new T.ShaderMaterial({name,vertexShader:LIT+vertexShader,fragmentShader,uniforms:uni(o.uniforms),transparent:true,depthWrite:false,fog:true,...o.more});m.uniforms={...m.uniforms,fogColor:{value:new T.Color()},fogDensity:{value:0},fogNear:{value:1},fogFar:{value:2}};return m}
 // ---- soft puffs
 const N=q.name==='low'?90:q.name==='medium'?200:620,puffs=quad(N,{aFrom:4,aVel:4,aShape:4,aTint:4,aMisc:4}),puffMesh=add(puffs,shader('puff',/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aFrom,aVel,aShape,aTint,aMisc;varying vec2 vUv;varying vec4 vTint;varying float vAge,vSeed,vFloor;varying vec3 vLight;
void main(){
 float age=gTime-aFrom.w,k=age/aVel.w;vAge=k;vSeed=aMisc.y;vUv=position.xy;
 if(k<0.||k>=1.||aVel.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float d=max(aShape.z,.01);vec3 p=aFrom.xyz+aVel.xyz*(1.-exp(-d*age))/d;p.y+=aShape.w*age;p.xz+=gWind.xy*age*aMisc.z*min(1.,age*.8);p+=(vec3(vnoise(vec2(vSeed*31.,age*1.3)),vnoise(vec2(vSeed*47.,age*1.1)),vnoise(vec2(vSeed*71.,age*1.2)))-.5)*age*.35*aMisc.z;
 float s=mix(aShape.x,aShape.y,sqrt(k)),a=vSeed*6.283+age*(vSeed-.5)*1.2;p.y=max(p.y,aMisc.x+s*.25);
 vec4 mvPosition=viewMatrix*vec4(p,1.);vec2 c=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*s;mvPosition.xy+=c;gl_Position=projectionMatrix*mvPosition;
 vFloor=(p.y+(inverse(mat3(viewMatrix))*vec3(c,0.)).y-aMisc.x);vec3 ray=normalize(p-cameraPosition);float m=max(dot(ray,gSun),0.);
 vLight=gSunColor*(.11+.40*pow(m,6.))*smoothstep(-.02,.1,gSun.y)+gHaze*1.5+lampsAt(p)*.55;vTint=aTint;
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;varying float vAge,vSeed,vFloor;varying vec3 vLight;
void main(){
 float r=length(vUv);if(r>1.)discard;float n=fbm(vUv*1.7+vSeed*37.+vec2(0.,-vAge*1.4)),body=smoothstep(1.,.15,r+(.5-n)*.9),thin=smoothstep(0.,.06,vAge)*pow(1.-vAge,1.5);
 float a=vTint.a*body*thin*smoothstep(0.,.35,vFloor+.12);if(a<.004)discard;
 float round_=sqrt(max(0.,1.-r*r)),shade=.62+.5*(vUv.y*.35+round_*.4)+.25*(n-.5);
 gl_FragColor=vec4(vTint.rgb*vLight*shade,a);
 #include <fog_fragment>
}`))
 let at=0,dirty=[N,0]
 const write=(g,name,i,...v)=>{const a=g.attributes[name];a.array.set(v,i*a.itemSize)}
 function puff(x,y,z,o={}){
  const i=at++%N,l=o.life||1.4,s=o.spread||.3;write(puffs,'aFrom',i,x,y,z,U.gTime.value);write(puffs,'aVel',i,(o.vx||0)+(random()-.5)*s,(o.vy||0)+(random()-.3)*s,(o.vz||0)+(random()-.5)*s,l*(.75+random()*.5));write(puffs,'aShape',i,o.from||.15,o.to||1.2,o.drag??1.6,o.rise??.25);write(puffs,'aTint',i,...(o.tint||[.7,.7,.7]),o.alpha??.35);write(puffs,'aMisc',i,o.floor??y-.2,random(),o.wind??.8,0);dirty=[min(dirty[0],i),max(dirty[1],i+1)]
 }
 // ---- streaks: hot sparks and thrown water
 const M=q.name==='low'?120:q.name==='medium'?260:700,streaks=quad(M,{aFrom:4,aVel:4,aTint:4,aMisc:4});add(streaks,shader('streak',/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aFrom,aVel,aTint,aMisc;varying vec2 vUv;varying vec4 vTint;varying float vK;
vec3 path(float t){vec3 p=aFrom.xyz+aVel.xyz*t;p.y-=.5*aMisc.x*t*t;float f=aMisc.z;if(p.y<f){float g=aMisc.x,b=(aVel.y+sqrt(max(0.,aVel.y*aVel.y+2.*g*(aFrom.y-f))))/max(g,.01),e=max(0.,t-b),up=aMisc.w*(g*b-aVel.y);p.y=f+max(0.,up*e-.5*g*e*e);p.xz=aFrom.xz+aVel.xz*(b+e*.55);}return p;}
void main(){
 float age=gTime-aFrom.w,k=age/aVel.w;vK=k;vUv=position.xy;vTint=aTint;if(k<0.||k>=1.||aVel.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 a=path(age),b=path(max(0.,age-.022));vec4 mvPosition=viewMatrix*vec4(a,1.),q=viewMatrix*vec4(b,1.);vec2 d=mvPosition.xy-q.xy;float l=length(d);d=l>1e-4?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float w=max(aMisc.y,-mvPosition.z*.0009);
 mvPosition=mix(q,mvPosition,position.y*.5+.5);mvPosition.xy+=n*position.x*w+d*position.y*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#define ADDITIVE
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;varying float vK;
void main(){float s=smoothstep(1.,.1,abs(vUv.x))*smoothstep(1.,.5,abs(vUv.y));gl_FragColor=vec4(vTint.rgb*s*mix(1.,.15,vK)*(1.-vK*vK*vK)*vTint.a,0.);
#include <fog_fragment>
}`,{more:{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation}}),7)
 let st=0,stale=[M,0]
 function streak(x,y,z,vx,vy,vz,o={}){const i=st++%M;write(streaks,'aFrom',i,x,y,z,U.gTime.value);write(streaks,'aVel',i,vx,vy,vz,(o.life||.6)*(.6+random()*.7));write(streaks,'aTint',i,...(o.tint||[14,6.5,1.6]),o.alpha??1);write(streaks,'aMisc',i,o.gravity??9.8,o.width||.006,o.floor??-1e4,o.bounce??.35);stale=[min(stale[0],i),max(stale[1],i+1)]}
 // ---- rain, snow, leaves: a box of particles that travels with the camera
 const D=q.drops,seeds=n=>{const g=quad(n,{aSeed:4}),a=g.attributes.aSeed.array;for(let i=0;i<a.length;i++)a[i]=random();g.attributes.aSeed.setUsage(T.StaticDrawUsage);return g}
 const WRAP=`vec3 wrapBox(vec3 seed,vec3 fall,vec3 box){return mod(seed*box+fall-cameraPosition+box*.5,box)-box*.5+cameraPosition;}\n`
 const rain=add(seeds(D),shader('rain',WRAP+/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aSeed;uniform float amount;varying vec2 vUv;varying vec4 vTint;
void main(){
 vUv=position.xy;vec3 box=vec3(24.,15.,24.),v=vec3(gWind.x*2.6,-9.4-aSeed.w*2.4,gWind.y*2.6),p=wrapBox(aSeed.xyz,v*gTime,box);if(aSeed.w>amount||p.y<roofAt(p.xz)-.05){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 dir=normalize(v),side=normalize(cross(dir,p-cameraPosition));float dist=length(p-cameraPosition),w=max(.0026,dist*.00080);
 p+=dir*position.y*(.22+.20*amount)+side*position.x*w;vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
 vec3 ray=normalize(p-cameraPosition);float m=max(dot(ray,gSun),0.);vTint=vec4(gHaze*2.7+gSunColor*(.04+.34*pow(m,10.))+lampsAt(p)*.55,smoothstep(.4,1.6,dist)*(1.-smoothstep(9.,12.,dist))*min(1.,.0030/w*2.6)*.36);
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;void main(){float a=vTint.a*(1.-vUv.x*vUv.x)*smoothstep(1.,.2,abs(vUv.y));if(a<.003)discard;gl_FragColor=vec4(vTint.rgb,a);
#include <fog_fragment>
}`,{uniforms:{amount:{value:0}},more:{side:T.DoubleSide}}),8,true)
 const splash=add(seeds(max(80,D/5|0)),shader('splash',/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aSeed;uniform float amount;varying vec2 vUv;varying vec4 vTint;varying float vK;
void main(){
 float beat=gTime*(2.6+aSeed.w)+aSeed.z*9.,n=floor(beat);vK=fract(beat);vUv=position.xy;vec2 h=hash22(aSeed.xy*97.+n*.713),box=vec2(22.);vec2 c=mod(h*box-cameraPosition.xz+box*.5,box)-box*.5+cameraPosition.xz;float y=roofAt(c);
 if(aSeed.w>amount||y<-999.||y>cameraPosition.y+3.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float s=.018+.045*vK*(.6+aSeed.x);vec4 mvPosition=viewMatrix*vec4(c.x,y+s*.55,c.y,1.);mvPosition.xy+=position.xy*vec2(s,s*.62);gl_Position=projectionMatrix*mvPosition;float d=length(mvPosition.xyz);
 vTint=vec4(gHaze*2.3+gSunColor*.05+lampsAt(vec3(c.x,y+.1,c.y))*.5,.62*(1.-vK)*(1.-smoothstep(7.,11.,d)));
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;varying float vK;
void main(){float r=length(vUv*vec2(1.,1.)+vec2(0.,1.)),crown=smoothstep(.16,.0,abs(r-(.35+vK*1.1)))*step(-1.,vUv.y)*(.6+.4*sin(atan(vUv.x,vUv.y+1.)*17.));float a=vTint.a*max(crown,smoothstep(.22,.0,length(vUv-vec2(0.,vK*1.6-.9)))*.8);if(a<.01)discard;gl_FragColor=vec4(vTint.rgb,a);
#include <fog_fragment>
}`,{uniforms:{amount:rain.material.uniforms.amount}}),7,true)
 const snow=add(seeds(D),shader('snow',WRAP+/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aSeed;uniform float amount;varying vec2 vUv;varying vec4 vTint;
void main(){
 vUv=position.xy;float t=gTime,s=aSeed.w;vec3 box=vec3(20.,13.,20.),v=vec3(gWind.x*1.5,-.95-s*.65,gWind.y*1.5),p=wrapBox(aSeed.xyz,v*t+vec3(sin(t*(.7+s)+s*40.),0.,cos(t*(.6+s*.8)+s*70.))*.35,box);if(fract(s*7.31)>amount||p.y<roofAt(p.xz)-.05){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dist=length(p-cameraPosition),r=max(.009+.013*fract(s*13.7),dist*.0015);vec4 mvPosition=viewMatrix*vec4(p,1.);mvPosition.xy+=position.xy*r;gl_Position=projectionMatrix*mvPosition;
 vTint=vec4(gHaze*2.0+gSunColor*.10+lampsAt(p)*.8,smoothstep(.35,1.2,dist)*(1.-smoothstep(8.,10.5,dist))*.95);
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;void main(){float a=vTint.a*smoothstep(1.,.35,length(vUv));if(a<.01)discard;gl_FragColor=vec4(vTint.rgb*.8,a);
#include <fog_fragment>
}`,{uniforms:{amount:{value:0}}}),8,true)
 const leaves=add(seeds(q.name==='low'?16:70),shader('leaf',WRAP+/* glsl */`
#include <fog_pars_vertex>
attribute vec4 aSeed;varying vec2 vUv;varying vec3 vTint;
void main(){
 vUv=position.xy;float t=gTime,s=aSeed.w;vec3 box=vec3(34.,16.,34.),v=vec3(gWind.x*1.8,-.55-s*.5,gWind.y*1.8),p=wrapBox(aSeed.xyz,v*t+vec3(sin(t*1.1+s*40.),0.,cos(t*.9+s*70.))*.7,box);if(p.y<roofAt(p.xz)+.02){gl_Position=vec4(2.,2.,2.,1.);return;}
 float a=t*(1.5+s*3.)+s*20.,b=t*(1.1+s*2.);vec3 x=vec3(cos(a),sin(a)*.4,sin(a)*.9),y=normalize(cross(x,vec3(sin(b),cos(b),.3)));p+=(normalize(x)*position.x*.6+y*position.y)*.032*(.7+s*.7);
 vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;vTint=mix(vec3(.34,.20,.07),vec3(.42,.33,.10),fract(s*9.7))*(gSunColor*.16+gHaze*1.6+lampsAt(p)*.3);
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec3 vTint;void main(){if(abs(vUv.x)>(1.-vUv.y*vUv.y)*.85)discard;gl_FragColor=vec4(vTint*(.8+.2*step(.06,abs(vUv.x))),1.);
#include <fog_fragment>
}`,{more:{side:T.DoubleSide,transparent:false,depthWrite:true}}),1)
 // ---- dust in the air of a room, seen only where the sun comes in through the front
 const motes=add(seeds(q.name==='low'?90:q.name==='medium'?200:420),shader('mote',WRAP+/* glsl */`
#include <fog_pars_vertex>
uniform vec4 gRoomAt;uniform vec2 gRoomTurn;uniform vec3 gRoomSize;
attribute vec4 aSeed;varying vec2 vUv;varying vec4 vTint;
void main(){
 vUv=position.xy;float t=gTime,s=aSeed.w;vec3 box=vec3(5.,3.,5.),p=wrapBox(aSeed.xyz,vec3(sin(t*.13+s*40.)*.5,sin(t*.21+s*70.)*.22-t*.012,cos(t*.11+s*90.)*.5),box);
 vec2 r=vec2(gRoomTurn.x,-gRoomTurn.y),d=-gRoomTurn.yx;vec3 o=p-gRoomAt.xyz;float u=dot(o.xz,r),v=dot(o.xz,d),k=-dot(gSun.xz,d),far=v/max(k,.02),h=o.y+gSun.y*far,w=u+dot(gSun.xz,r)*far;
 float beam=step(.05,k)*step(.02,v)*step(v,gRoomSize.z)*step(abs(u),gRoomSize.x*.5)*smoothstep(.42,.6,h)*smoothstep(2.4,2.2,h)*smoothstep(gRoomSize.x*.5-.2,gRoomSize.x*.5-.4,abs(w))*smoothstep(.0,.06,abs(fract(w/1.15)-.5)-.04);
 if(beam<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dist=length(p-cameraPosition),size=max(.0011+.0012*fract(s*13.7),dist*.0007);vec4 mvPosition=viewMatrix*vec4(p,1.);mvPosition.xy+=position.xy*size;gl_Position=projectionMatrix*mvPosition;
 float m=max(dot(normalize(p-cameraPosition),gSun),0.);vTint=vec4(gSunColor*(.10+.5*pow(m,3.)),beam*(.35+.65*sin(t*(.6+s)+s*50.)*sin(t*.37+s*20.))*smoothstep(.3,.9,dist)*(1.-smoothstep(2.0,2.5,dist))*(1.-gCloud*.9));
 #include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;varying vec4 vTint;void main(){float a=vTint.a*smoothstep(1.,.2,length(vUv));if(a<.01)discard;gl_FragColor=vec4(vTint.rgb,a);
#include <fog_fragment>
}`),8,true)
 // ---- tyre marks: a ring of quads laid on the road
 const R=q.name==='low'?160:900,mg=new T.BufferGeometry(),mp=new Float32Array(R*12),ma=new Float32Array(R*8),mi=[];for(let i=0;i<R;i++)mi.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3)
 mg.setAttribute('position',new T.BufferAttribute(mp,3).setUsage(T.DynamicDrawUsage));mg.setAttribute('mark',new T.BufferAttribute(ma,2).setUsage(T.DynamicDrawUsage));mg.setIndex(mi)
 const marks=new T.Mesh(mg,shader('mark',/* glsl */`
#include <fog_pars_vertex>
attribute vec2 mark;varying vec2 vMark;void main(){vMark=mark;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;gl_Position.z-=.00006*gl_Position.w;
#include <fog_vertex>
}`,/* glsl */`
#include <common>
#include <fog_pars_fragment>
varying vec2 vMark;void main(){float a=vMark.y*smoothstep(1.,.6,abs(vMark.x))*(.75+.25*vnoise(gl_FragCoord.xy*.5));if(a<.01)discard;gl_FragColor=vec4(vec3(.012),a);
#include <fog_fragment>
}`));marks.material.defines={LIGHTS:1};marks.material.userData.key='mark';marks.frustumCulled=false;marks.renderOrder=1;scene.add(marks)
 const trails=new Map();let mk=0,marked=false
 function skid(id,x,y,z,nx,nz,half,alpha){
  const t=trails.get(id);if(alpha<=.02){trails.delete(id);return}
  if(t&&hypot(x-t.x,z-t.z)<.12)return;const now={x,y:y+.012,z,nx,nz,a:alpha};trails.set(id,now);if(!t||hypot(x-t.x,z-t.z)>1.6)return
  const i=mk++%R;mp.set([t.x-t.nx*half,t.y,t.z-t.nz*half,t.x+t.nx*half,t.y,t.z+t.nz*half,x-nx*half,now.y,z-nz*half,x+nx*half,now.y,z+nz*half],i*12);ma.set([-1,t.a,1,t.a,-1,alpha,1,alpha],i*8);marked=true
 }
 // One wet print of a shoe, which dries again. The marks share the ring with the tyres.
 const damp=[]
 function print_(x,y,z,dx,dz,alpha){const i=mk++%R,w=.045,l=.13;y+=.006;mp.set([x-dx*l+dz*w,y,z-dz*l-dx*w,x-dx*l-dz*w,y,z-dz*l+dx*w,x+dx*l+dz*w,y,z+dz*l-dx*w,x+dx*l-dz*w,y,z+dz*l+dx*w],i*12);damp.push({i,n:mk,a:alpha,t:U.gTime.value});marked=true}
 function dry(){for(let j=damp.length-1;j>=0;j--){const d=damp[j];if(mk-d.n>=R){damp.splice(j,1);continue}const a=max(0,d.a*(1-(U.gTime.value-d.t)/45));ma.set([-1,a,1,a,-1,a,1,a],d.i*8);if(!a)damp.splice(j,1);marked=true}}
 const flush=(g,d)=>{for(const k in g.attributes)if(k!=='position'){const a=g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(d[0]*a.itemSize,(d[1]-d[0])*a.itemSize);a.needsUpdate=true}}
 const api={puff,streak,skid,print:print_,
  sparks(x,y,z,n,o={}){for(let i=0;i<n;i++){const a=random()*PI*2,s=(o.speed||3)*(.4+random());streak(x,y,z,(o.vx||0)+cos(a)*s*.7,.6+random()*(o.speed||3),(o.vz||0)+sin(a)*s*.7,{life:.55,floor:o.floor??y-.6,width:.0045,...o})}},
  spray(x,y,z,n,o={}){const l=.35+U.gHaze.value.y*1.6+U.gSunColor.value.y*.06;for(let i=0;i<n;i++){const a=random()*PI*2,s=(o.speed||1.8)*(.3+random());streak(x+cos(a)*.1,y,z+sin(a)*.1,(o.vx||0)+cos(a)*s,1.1+random()*(o.up||2.4),(o.vz||0)+sin(a)*s,{tint:[l*.8,l*.9,l],life:.7,width:.011,floor:o.floor??y-.05,bounce:0,alpha:.55})}},
  update(state){
   rain.material.uniforms.amount.value=min(1,state.rain*1.02);snow.material.uniforms.amount.value=min(1,state.snow);rain.visible=splash.visible=state.rain>.03;snow.visible=state.snow>.03;leaves.visible=state.rain<.3&&state.snow<.2;motes.visible=U.gRoomOn.value>.5&&U.gSun.value.y>.05;if(damp.length)dry()
   if(dirty[1]>dirty[0]){flush(puffs,dirty);dirty=[N,0]}if(stale[1]>stale[0]){flush(streaks,stale);stale=[M,0]}if(marked){mg.attributes.position.needsUpdate=mg.attributes.mark.needsUpdate=true;marked=false}
  }}
 return api
}
