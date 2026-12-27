// The sky: scattered sunlight, volumetric clouds, sun, moon and stars, painted into an HDR panorama a strip
// at a time. The same panorama becomes the image-based light, so shade and reflections always match the hour.
import * as T from 'three'
import {U,NOISE,AIR} from './core.js'
// Air, dust, and the ozone high up. Without ozone a low sun leaves the horizon yellow-green instead of orange.
const BR=[5.8e-6,13.5e-6,33.1e-6],BO=[.65e-6,1.881e-6,.085e-6],BM=4e-6,HR=8000,HM=1200,R0=6371e3,RA=6431e3,ALT=1950
export const SUN=4.2
const {exp,sqrt,max,min,abs,PI,cos,sin}=Math
// The scattering integral on the CPU, for the colour of the sun and of distant haze.
const reach=(y,mu)=>{const r=R0+y;return -r*mu+sqrt(max(0,r*r*(mu*mu-1)+RA*RA))}
const ozone=h=>max(0,1-abs(h-25000)/15000)
function depthTo(y,mu,n=6){const r=R0+y;if(mu<0&&r*r*(1-mu*mu)<R0*R0)return [1e9,1e9,1e9];const L=reach(y,mu)/n;let a=0,b=0,o=0;for(let i=0;i<n;i++){const t=(i+.5)*L,h=max(0,sqrt(r*r+t*t+2*r*mu*t)-R0);a+=exp(-h/HR)*L;b+=exp(-h/HM)*L;o+=ozone(h)*L}return [a,b,o]}
export function sunlight(e){const [a,b,o]=depthTo(ALT,e,24);return BR.map((k,i)=>exp(-k*a-BO[i]*o-BM*1.1*b))}
export function skylight(dir,sun){
 const n=14,mu=max(dir[1],.012),L=min(reach(ALT,mu),1.2e5)/n,c=dir[0]*sun[0]+dir[1]*sun[1]+dir[2]*sun[2],pr=3/(16*PI)*(1+c*c),g=.76,pm=(1-g*g)/(4*PI*(1+g*g-2*g*c)**1.5)
 let a=0,b=0,q=0;const out=[0,0,0]
 for(let i=0;i<n;i++){const t=(i+.5)*L,r=R0+ALT,h=sqrt(r*r+t*t+2*r*mu*t)-R0,x=exp(-h/HR)*L,y=exp(-h/HM)*L;a+=x;b+=y;q+=ozone(h)*L;const [u,v,w]=depthTo(h,sun[1]);for(let k=0;k<3;k++)out[k]+=exp(-BR[k]*(a+u)-BO[k]*(q+w)-BM*1.1*(b+v))*(x*BR[k]*pr+y*BM*pm)*SUN*PI*1.6}
 return out
}
function cloudNoise(size=48){
 const d=new Uint8Array(size**3),grid=n=>{const p=new Float32Array(n**3*3);let s=n*9871;for(let i=0;i<p.length;i++){s=Math.imul(s,1664525)+1013904223>>>0;p[i]=s/4294967296}return p}
 const worley=(x,y,z,n,p)=>{x*=n;y*=n;z*=n;const X=x|0,Y=y|0,Z=z|0;let m=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const a=(X+i+n)%n,b=(Y+j+n)%n,c=(Z+k+n)%n,o=(a+b*n+c*n*n)*3,u=X+i+p[o]-x,v=Y+j+p[o+1]-y,w=Z+k+p[o+2]-z,q=u*u+v*v+w*w;if(q<m)m=q}return 1-min(1,sqrt(m))}
 const value=(x,y,z,n,p)=>{x*=n;y*=n;z*=n;const X=x|0,Y=y|0,Z=z|0,s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z),q=(i,j,k)=>p[((X+i)%n+(Y+j)%n*n+(Z+k)%n*n*n)*3],l=(a,b,t)=>a+(b-a)*t;return l(l(l(q(0,0,0),q(1,0,0),u),l(q(0,1,0),q(1,1,0),u),v),l(l(q(0,0,1),q(1,0,1),u),l(q(0,1,1),q(1,1,1),u),v),w)}
 const a=grid(4),b=grid(8),c=grid(16),e=grid(12)
 for(let k=0;k<size;k++)for(let j=0;j<size;j++)for(let i=0;i<size;i++){const x=i/size,y=j/size,z=k/size,p=value(x,y,z,4,a)*.5+value(x,y,z,8,b)*.3+value(x,y,z,16,c)*.2,w=worley(x,y,z,4,a)*.6+worley(x,y,z,12,e)*.4;d[i+j*size+k*size*size]=255*min(1,max(0,(p*.55+w*.75)-.12))}
 const t=new T.Data3DTexture(d,size,size,size);t.format=T.RedFormat;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t
}
const PANORAMA=steps=>/* glsl */`
precision highp float;precision highp sampler3D;varying vec2 vUv;uniform sampler3D noise3;uniform vec3 sun,moon,sunTint,ground;uniform float cover,dark,drift,storm,night,flash;uniform vec2 flow;
${NOISE}
const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6),bO=vec3(.65e-6,1.881e-6,.085e-6);vec3 parts(float h){return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.));}const float bM=${BM};
float edge(float y,float mu,float R){float r=6371e3+y;return -r*mu+sqrt(max(0.,r*r*(mu*mu-1.)+R*R));}
vec3 toSun(float y,float mu){float r=6371e3+y;if(mu<0.&&r*r*(1.-mu*mu)<4.0589e13)return vec3(1e9);float L=edge(y,mu,6431e3)/5.;vec3 s=vec3(0);for(int i=0;i<5;i++){float t=(float(i)+.5)*L,h=max(0.,sqrt(r*r+t*t+2.*r*mu*t)-6371e3);s+=parts(h)*L;}return s;}
vec3 air(vec3 d,float far,out vec3 T_){
 float mu=max(d.y,.006),L=min(edge(1950.,mu,6431e3),far)/12.,c=dot(d,sun),pr=3./50.265*(1.+c*c),g=.76,pm=(1.-g*g)/(12.566*pow(1.+g*g-2.*g*c,1.5));vec3 o=vec3(0),s=vec3(0);
 for(int i=0;i<12;i++){float t=(float(i)+.5)*L,r=6372950.,h=sqrt(r*r+t*t+2.*r*mu*t)-6371e3;vec3 k=parts(h)*L;o+=k;vec3 u=toSun(h,sun.y);s+=exp(-bR*(o.x+u.x)-bO*(o.z+u.z)-bM*1.1*(o.y+u.y))*(k.x*bR*pr+k.y*bM*pm);}
 T_=exp(-bR*o.x-bO*o.z-bM*1.1*o.y);return s*${(SUN*PI*1.6).toFixed(2)};
}
float shape(vec3 p,float detail){
 float h=clamp((p.y-1250.)/1700.,0.,1.),body=smoothstep(0.,.12,h)*(1.-smoothstep(.35+.5*cover,1.,h));vec3 q=p+vec3(flow.x,0.,flow.y);
 float wide=texture(noise3,q*vec3(.000019,.00002,.000019)).r,big=texture(noise3,q*vec3(.000062,.00010,.000062)+.37).r*.74+texture(noise3,q*vec3(.00019,.00026,.00019)).r*.26;
 float n=big-mix(.585,.15,cover)+(wide-.50)*.55*(1.-cover); // gathered into groups with open sky between
 float d=clamp(n*4.2,0.,1.)*body;if(d>0.&&detail>0.)d=max(0.,d-(1.-texture(noise3,q*.0013).r)*.62*(1.-d*.72)-(1.-texture(noise3,q*.0041).r)*.22*(1.-d*.8));return d;
}
void main(){
 float a=(vUv.x-.5)*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a)),t;
 // By day the haze ends the view after 120 km, above the horizon as below it, or the sky would turn yellow along a hard line. A low sun may redden all of it.
 float low=mix(9e5,1.2e5,smoothstep(.0,.22,sun.y));
 if(d.y<-.02){vec3 q=normalize(vec3(d.x,.03,d.z)),s=air(q,low,t);gl_FragColor=vec4(mix(s*(1.-cover*.4*smoothstep(-.02,-.10,d.y)),ground,smoothstep(-.02,-.22,d.y)),0.);return;}
 vec3 sky=air(normalize(vec3(d.x,max(d.y,.03),d.z)),mix(low,9e5,smoothstep(.03,.20,d.y)),t);float dusk=smoothstep(-.24,-.02,sun.y)*(1.-smoothstep(-.01,.09,sun.y));sky+=vec3(.0036,.0056,.0112)*night*(1.6-d.y)+vec3(.019,.040,.060)*dusk*(1.5-d.y);
 // High ice cloud: long combed streaks, thicker as the weather closes in.
 if(d.y>.03){vec2 q=d.xz/(d.y+.045)*(1.)+flow*.00002;vec2 g=mat2(.86,.5,-.5,.86)*q;float warp=fbm(g*.55+2.),st=fbm(vec2(g.x*.55+warp*1.6,g.y*2.6+warp*2.2)),fine=fbm(vec2(g.x*2.2+warp*3.,g.y*11.));float ci=smoothstep(.46-.10*cover,.86,st*.8+.28*fine)*smoothstep(.35,.62,fbm(g*.22+9.)+.18*cover)*smoothstep(.03,.22,d.y)*.62;
  float mu=dot(d,sun);vec3 icy=sunTint*(.30+.85*pow(max(mu,0.),6.)+.25*pow(max(mu,0.),60.))*smoothstep(-.10,.10,sun.y)+vec3(.20,.27,.38)*smoothstep(-.1,.3,sun.y)+vec3(.006,.008,.013)*night;sky=mix(sky,sky*.55+icy*.9,ci*(1.-dark*.6));}
 float r=6372950.,s0=-r*d.y+sqrt(r*r*(d.y*d.y-1.)+(r+1250.)*(r+1250.)),s1=-r*d.y+sqrt(r*r*(d.y*d.y-1.)+(r+2950.)*(r+2950.)),clear_=1.;vec3 lit=vec3(0);
 if(cover>.02&&s0<60000.){
  float N=${steps}.,dt=(s1-s0)/N,c=dot(d,sun),far=0.;dt=min(dt,520.);float t0=s0+dt*ign(gl_FragCoord.xy,0.);
  float ph=mix(.0796*(1.-.64)/pow(1.64-1.6*c,1.5)*1.,.0796*(1.-.09)/pow(1.09+.6*c,1.5),.45);vec3 sunC=sunTint*${SUN.toFixed(1)},amb=mix(vec3(.30,.42,.62),vec3(.4,.43,.48),cover)*(.12+.88*(1.-night))*(1.-dark*.45)*max(.05,smoothstep(-.12,.3,sun.y))+vec3(.006,.0075,.0115)*night+vec3(.034,.042,.062)*smoothstep(-.24,-.02,sun.y)*(1.-smoothstep(-.01,.09,sun.y));
  vec3 moonC=vec3(.035,.045,.07)*night;float mc=pow(max(dot(d,moon),0.),8.);
  for(int i=0;i<${steps};i++){
   vec3 p=d*(t0+dt*float(i));p.y+=dot(p.xz,p.xz)/(2.*6372950.);float k=shape(p,1.);if(k<.003)continue;
   float o=0.;for(int j=1;j<5;j++)o+=shape(p+sun*(70.*float(j)*float(j)),0.)*(70.*(2.*float(j)-1.));
   float dens=k*.0085*(1.+storm),h=clamp((p.y-1250.)/1700.,0.,1.),beer=exp(-o*.0075*(1.+storm))*.8+.2*exp(-o*.0018);
   vec3 e=(sunC*beer*(min(ph,.34)*6.4+.10)*(1.-exp(-k*7.)*.6)+amb*(.35+.75*h)+moonC*(.4+3.*mc))+vec3(.75,.8,1.)*flash*(.4+texture(noise3,p*.0002).r);
   float w=exp(-dens*dt);lit+=clear_*(1.-w)*e;far+=clear_*(1.-w)*(t0+dt*float(i));clear_*=w;if(clear_<.015)break;
  }
  if(clear_<.995){float m=far/(1.-clear_);vec3 q;vec3 hz=air(d,m*1.6,q);lit=lit*q+hz*(1.-clear_);}
  clear_=mix(1.,clear_,1.-smoothstep(26000.,60000.,s0));lit*=1.-smoothstep(26000.,60000.,s0);
 }
 gl_FragColor=vec4(min(sky*clear_+lit,vec3(60.)),clear_);
}`
const VERT='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}'
export function createSky(renderer,scene,q){
 const W=q.sky,H=W/2,SLICES=q.sky>1500?32:q.taa?16:q.sky>600?48:32,rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false})
 rt.texture.wrapS=T.RepeatWrapping;rt.texture.mapping=T.EquirectangularReflectionMapping
 const solar={value:new T.Vector3(0,1,0)},u={noise3:{value:cloudNoise()},sun:solar,moon:{value:new T.Vector3(-.5,.75,-.43).normalize()},sunTint:{value:new T.Vector3(1,1,1)},ground:{value:new T.Vector3()},cover:{value:.3},dark:{value:0},drift:{value:0},storm:{value:0},night:{value:0},flash:{value:0},flow:{value:new T.Vector2()}}
 const tri=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const painter=new T.Mesh(tri,new T.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:PANORAMA(q.clouds),depthTest:false,depthWrite:false,blending:T.NoBlending}));painter.frustumCulled=false
 const stage=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);stage.add(painter)
 const pmrem=new T.PMREMGenerator(renderer);let env=null,slice=0,age=1e9
 const dome=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms:{pano:{value:rt.texture},sun:solar,moon:u.moon,sunTint:u.sunTint,night:u.night,gTime:U.gTime,mist:{value:0},hazeNow:U.gHaze,dim:{value:1},gFog:U.gFog,gAir:U.gAir,gGlow:U.gGlow,gHaze:U.gHaze,gSun:U.gSun,gSunColor:U.gSunColor},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform sampler2D pano;uniform vec3 sun,moon,sunTint;uniform float night,gTime,mist;${NOISE}${AIR}
  void main(){vec3 v=normalize(d);vec2 uv=vec2(atan(v.z,v.x)*.15915494+.5,asin(clamp(v.y,-1.,1.))*.31830989+.5);vec4 s=texture2D(pano,uv);vec3 c=s.rgb;
  float clear_=s.a*s.a,m=dot(v,sun);c+=sunTint*clear_*(smoothstep(.99994,.99997,m)*55.+pow(max(m,0.),1800.)*3.5);
  if(night>.02){vec3 g=v*190.;vec3 id=floor(g);float h=hash12(id.xy+id.z*37.7),st=step(.9965,h)*smoothstep(.5,.05,length(fract(g)-.5));c+=st*vec3(.7,.8,1.)*(h-.9965)*260.*night*clear_*smoothstep(.0,.22,v.y)*(.75+.25*sin(gTime*3.+h*900.));
   float q=dot(v,moon);vec3 a=v-moon*q;float disc=smoothstep(.99989,.99992,q);c+=night*clear_*(disc*vec3(1.6,1.62,1.55)*(.72+.28*vnoise(a.xy*420.+4.))+vec3(.12,.15,.22)*pow(max(q,0.),260.));}
  float f=fogDepth(cameraPosition,v,min(5200.,900./max(v.y,.12)))*step(-.3,v.y);c=mix(c,airLight(v),1.-exp(-f));
  // The last ridges have taken on the colour of the air. By day the foot of the sky takes it on too, or they would stand out white against it.
  c=mix(c,airLight(v),.92*exp(-max(v.y,0.)*13.)*step(-.3,v.y)*smoothstep(-.05,.16,sun.y));gl_FragColor=vec4(c,1.);}`}))
 dome.frustumCulled=false;dome.renderOrder=-5;scene.add(dome)
 function strip(i){const lo=Math.round(i*H/SLICES),h=Math.round((i+1)*H/SLICES)-lo;rt.scissor.set(0,lo,W,h);rt.scissorTest=true;const old=renderer.getRenderTarget(),auto=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(rt);renderer.render(stage,flat);renderer.setRenderTarget(old);renderer.autoClear=auto}
 return {dome,u,panorama:rt.texture,
  update(dt,force){
   age+=dt
   if(force){for(let i=0;i<SLICES;i++)strip(i);slice=0}else{strip(slice);slice=(slice+1)%SLICES}
   if(force||slice===0&&age>1.2){age=0;env=pmrem.fromEquirectangular(rt.texture,env);scene.environment=env.texture}
  }}
}
