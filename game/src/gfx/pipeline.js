// The frame after the scene is drawn: ambient occlusion with bounced light, light shafts and lamp halos,
// temporal anti-aliasing, per-object motion blur, bloom, heat haze, automatic exposure, ACES and the colour grade.
import * as T from 'three'
import {U,NOISE,AIR,LAMPS} from './core.js'
export const BOXES=128
const VERT='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const tri=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
const DEPTH=/* glsl */`
uniform highp sampler2D tDepth;uniform mat4 invProj,camWorld;uniform vec2 texel;uniform float near,far;
float raw(vec2 uv){return texture2D(tDepth,uv).r;}
float metres(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 viewAt(vec2 uv){float d=raw(uv);vec4 p=invProj*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
vec3 worldAt(vec2 uv,float d){vec4 p=invProj*vec4(vec3(uv,d)*2.-1.,1.);return (camWorld*vec4(p.xyz/p.w,1.)).xyz;}
`
export function createPipeline(renderer,q){
 const half=T.HalfFloatType,target=(o={})=>new T.WebGLRenderTarget(4,4,{type:half,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o})
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),stage=new T.Scene(),quad=new T.Mesh(tri);quad.frustumCulled=false;stage.add(quad)
 const main=target({depthBuffer:true,samples:q.msaa});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
 const shared={tDepth:{value:main.depthTexture},invProj:{value:new T.Matrix4()},camWorld:{value:new T.Matrix4()},texel:{value:new T.Vector2()},near:{value:.1},far:{value:9000},gFrame:U.gFrame,gTime:U.gTime}
 const pass=(frag,uniforms={},defines={})=>{const m=new T.ShaderMaterial({uniforms:{...shared,...uniforms},defines,vertexShader:VERT,fragmentShader:frag,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false});return m}
 const draw=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(stage,flat)}
 const V=()=>({value:null}),v2=()=>({value:new T.Vector2()})
 // Screen motion of every pixel: the camera's own movement first, then one box per moving thing painted over it.
 const wasVP={value:new T.Matrix4()},jitter=v2(),velocity=pass(`${DEPTH}varying vec2 vUv;uniform mat4 wasVP;uniform vec2 jitter;
 void main(){float d=raw(vUv);vec4 c=wasVP*vec4(worldAt(vUv,d),1.);gl_FragColor=vec4(vUv-jitter-(c.xy/c.w*.5+.5),0.,metres(d));}`,{wasVP,jitter})
 const rows=[0,1,2].flatMap(k=>['now'+k,'was'+k]),crate=new T.InstancedBufferGeometry(),unit=new T.BoxGeometry(2,2,2),lot={};crate.index=unit.index;crate.setAttribute('position',unit.attributes.position)
 for(const n of rows)crate.setAttribute(n,lot[n]=new T.InstancedBufferAttribute(new Float32Array(BOXES*4),4).setUsage(T.DynamicDrawUsage));crate.setAttribute('extent',lot.extent=new T.InstancedBufferAttribute(new Float32Array(BOXES*3),3).setUsage(T.DynamicDrawUsage));crate.instanceCount=0
 const rigid=new T.Mesh(crate,new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,uniforms:{...shared,wasVP,jitter,nowVP:{value:new T.Matrix4()}},
  vertexShader:`attribute vec4 now0,now1,now2,was0,was1,was2;attribute vec3 extent;uniform mat4 nowVP;varying vec4 a0,a1,a2,b0,b1,b2;varying vec3 h;void main(){a0=now0;a1=now1;a2=now2;b0=was0;b1=was1;b2=was2;h=extent;vec4 p=vec4(position*extent,1.);gl_Position=nowVP*vec4(dot(now0,p),dot(now1,p),dot(now2,p),1.);}`,
  fragmentShader:`${DEPTH}uniform mat4 wasVP;uniform vec2 jitter;varying vec4 a0,a1,a2,b0,b1,b2;varying vec3 h;void main(){vec2 uv=gl_FragCoord.xy*texel;float d=raw(uv);vec3 q=worldAt(uv,d)-vec3(a0.w,a1.w,a2.w),l=a0.xyz*q.x+a1.xyz*q.y+a2.xyz*q.z;if(any(greaterThan(abs(l),h)))discard;vec4 p=vec4(l,1.),c=wasVP*vec4(dot(b0,p),dot(b1,p),dot(b2,p),1.);gl_FragColor=vec4(uv-jitter-(c.xy/c.w*.5+.5),1.,metres(d));}`})),crates=new T.Scene();rigid.frustumCulled=false;crates.add(rigid)
 const occlusion=pass(`${DEPTH}${NOISE}varying vec2 vUv;uniform sampler2D tPast;uniform float reach_,aspect,gFrame;uniform vec2 lens;
 vec3 normalAt(vec2 uv,vec3 p){vec3 l=viewAt(uv-vec2(texel.x,0.)),r=viewAt(uv+vec2(texel.x,0.)),b=viewAt(uv-vec2(0.,texel.y)),t=viewAt(uv+vec2(0.,texel.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;return normalize(cross(dx,dy));}
 // Depth is read at pixel centres only: anywhere else the place and its depth disagree, which stripes a flat road.
 vec2 grid(vec2 u){return (floor(u/texel)+.5)*texel;}
 void main(){vec2 me=grid(vUv+texel*.25);float d=raw(me);if(d>=.99999){gl_FragColor=vec4(0,0,0,1);return;}vec3 p=viewAt(me),n=normalAt(me,p),v=normalize(-p);
 float R=reach_*clamp(-p.z*.06,.55,5.),turn=ign(gl_FragCoord.xy,gFrame),off=hash12(gl_FragCoord.yx+mod(gFrame,16.)*3.1);vec2 px=lens*R/max(-p.z,.2)*.5;px=min(px,vec2(.16));float ao=0.;vec3 gi=vec3(0);
 for(int s=0;s<SLICES;s++){float a=(float(s)+turn)*3.14159265/float(SLICES);vec2 dir=vec2(cos(a),sin(a));vec3 axis=normalize(cross(vec3(dir,0.),v)),pn=n-axis*dot(n,axis);float len=length(pn),cn=clamp(dot(pn,v)/max(len,1e-4),-1.,1.);vec3 tan_=cross(v,axis);float g=sign(dot(pn,tan_))*acos(cn);vec2 h=vec2(-1.);
  for(int side=0;side<2;side++){float sgn=side==0?-1.:1.,hc=-1.;for(int j=0;j<STEPS;j++){float t=(float(j)+off)/float(STEPS);t=t*t+.012;vec2 uv=grid(me+dir*sgn*px*t);if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)break;vec3 q=viewAt(uv)-p;float l=length(q);if(l<1e-4)continue;vec3 qd=q/max(l,1e-4);float c=dot(qd,v),w=clamp(1.-l*l/(R*R),0.,1.);
    if(c>hc){\n#ifdef BOUNCE\nfloat f=max(0.,dot(n,qd))*w;if(f>0.)gi+=min(texture2D(tPast,uv).rgb,vec3(6.))*f*(c-hc);\n#endif\nhc=mix(hc,c,w);}else hc=mix(hc,c,.04);}h[side]=hc;}
  float h0=-acos(h.x),h1=acos(h.y);h0=g+max(h0-g,-1.5708);h1=g+min(h1-g,1.5708);ao+=len*.25*(-cos(2.*h0-g)+cn+2.*h0*sin(g)-cos(2.*h1-g)+cn+2.*h1*sin(g));}
 // Seen almost along its surface, a wall next to the eye cannot be judged: it would come out black.
 float fade=smoothstep(160.,60.,-p.z)*smoothstep(.02,.22,dot(n,v));gl_FragColor=vec4(gi/float(SLICES)*fade,mix(1.,clamp(ao/float(SLICES),0.,1.),fade));}`,{tPast:V(),reach_:{value:1.25},aspect:{value:1},lens:v2()},{SLICES:q.name==='ultra'?3:2,STEPS:q.name==='ultra'?6:5,...(q.gi?{BOUNCE:1}:{})})
 const smoothAO=pass(`${DEPTH}varying vec2 vUv;uniform sampler2D tIn;uniform vec2 dir;void main(){float z=metres(raw(vUv));vec4 s=texture2D(tIn,vUv);float w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 uv=vUv+dir*float(i);float k=exp(-float(i*i)*.14)*max(0.,1.-abs(metres(raw(uv))-z)/(z*.03+.05));s+=texture2D(tIn,uv)*k;w+=k;}gl_FragColor=s/w;}`,{tIn:V(),dir:v2()})
 // Light shafts: walk each view ray and ask the shadow cascades whether the sun reaches that patch of mist.
 const C=q.cascades,shafts=pass(`#include <packing>\n${DEPTH}${NOISE}${AIR}varying vec2 vUv;uniform sampler2D tShadow[${C}];uniform mat4 mShadow[${C}];uniform float gNight,beam,gCloud,gFrame,gTime;uniform vec4 gLampPos[${LAMPS}],gLampColor[${LAMPS}],gLampDir[${LAMPS}];
 float sunAt(vec3 p){vec3 c;${Array.from({length:C},(_,i)=>`c=(mShadow[${i}]*vec4(p,1.)).xyz;if(all(greaterThan(c,vec3(.01)))&&all(lessThan(c,vec3(.99))))return step(c.z-.0008,unpackRGBAToDepth(texture2D(tShadow[${i}],c.xy)));`).join('')}return 1.;}
 void main(){float d=raw(vUv);vec3 w=worldAt(vUv,d),o=camWorld[3].xyz,r=w-o;float L=length(r);r/=L;float end=min(L,220.),dt=end/float(RAYS),t=dt*ign(gl_FragCoord.xy,gFrame),g=.72,c=dot(r,gSun),ph=(1.-g*g)/(12.566*pow(1.+g*g-2.*g*c,1.5))+.03;vec3 sum=vec3(0);float od=0.;
 for(int i=0;i<RAYS;i++){vec3 p=o+r*t;float rho=gFog.x*exp(-gFog.y*max(p.y-gFog.z,-40.))+gFog.w;rho*=.65+.7*vnoise(p.xz*.035+vec2(gTime*.12,p.y*.05));od+=rho*dt;sum+=sunAt(p)*rho*exp(-od)*dt;t+=dt;}
 vec3 col=gSunColor*ph*sum*beam;
 if(gNight>.01){float rho=gFog.x+gFog.w+.0011;for(int i=0;i<${LAMPS};i++){vec4 q=gLampColor[i];if(q.w<=0.)continue;vec3 l=gLampPos[i].xyz-o;float b=dot(l,r),h=sqrt(max(dot(l,l)-b*b,.012));float s=(atan((L-b)/h)+atan(b/h))/h;float cone=1.;if(gLampDir[i].w>-1.){vec3 near_=o+r*clamp(b,0.,L)-gLampPos[i].xyz;cone=smoothstep(gLampDir[i].w-.12,gLampDir[i].w+.25,dot(normalize(near_+gLampDir[i].xyz*1.5),gLampDir[i].xyz))*.35;}col+=q.rgb*s*rho*gNight*.10*cone;}}
 gl_FragColor=vec4(min(col,vec3(30.)),1.);}`,{tShadow:{value:Array(C).fill(null)},mShadow:{value:Array.from({length:C},()=>new T.Matrix4())},gNight:U.gNight,gCloud:U.gCloud,beam:{value:1},gLampPos:U.gLampPos,gLampColor:U.gLampColor,gLampDir:U.gLampDir,gSun:U.gSun,gSunColor:U.gSunColor,gHaze:U.gHaze,gGlow:U.gGlow,gAir:U.gAir,gFog:U.gFog},{RAYS:Math.max(1,q.rays)})
 const join=pass(`${DEPTH}varying vec2 vUv;uniform sampler2D tColor,tAO,tRays;uniform float aoOn,raysOn;uniform vec2 halfTexel;
 vec4 wide(sampler2D t,float z){vec4 s=vec4(0);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5,uv=(floor(vUv/halfTexel-.5)+.5+vec2(float(i&1),float(i>>1)))*halfTexel;vec2 f=1.-abs(vUv/halfTexel-(uv/halfTexel));float k=max(f.x*f.y,.002)/(.02*z+abs(metres(raw(uv))-z)*4.+.01);s+=texture2D(t,uv)*k;w+=k;}return s/w;}
 // One pixel that is not a number would be spread over the whole screen by the bloom.
 vec3 sane(vec3 c){return c.r+c.g+c.b<900.?max(c,0.):c.r+c.g+c.b>=900.?c*(900./min(c.r+c.g+c.b,6e4)):vec3(0);}
 void main(){vec3 c=sane(texture2D(tColor,vUv).rgb);float d=raw(vUv),z=metres(d);
 if(aoOn>.5&&d<.99999){vec4 a=wide(tAO,z);float lum=dot(c,vec3(.2126,.7152,.0722)),k=pow(clamp(a.a,0.,1.),1.35);vec3 tint=c/max(lum,.02);vec3 mb=max(vec3(k),((vec3(k)*(2.04*c*.5-.3324)+(-4.795*c*.5+.6417))*k+(2.755*c*.5+.69))*k);c*=mix(mb,vec3(1.),smoothstep(1.2,5.,lum)*.6);c+=a.rgb*tint*.22*(1.-exp(-lum*2.5));}
 if(raysOn>.5)c+=wide(tRays,z).rgb;gl_FragColor=vec4(max(c,0.),1.);}`,{tColor:V(),tAO:V(),tRays:V(),aoOn:{value:0},raysOn:{value:0},halfTexel:v2()})
 const resolve=pass(`varying vec2 vUv;uniform sampler2D tNow,tPast,tVel;uniform vec2 texel;uniform float keep;
 vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rgb(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
 vec3 t_(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 u_(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}
 vec3 past(vec2 uv){vec2 s=1./texel,p=uv*s,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f,w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3,w12=w1+w2,a=(c-1.)*texel,b=(c+w2/w12)*texel,d=(c+2.)*texel;
  vec4 r=vec4(texture2D(tPast,vec2(b.x,a.y)).rgb,1.)*w12.x*w0.y+vec4(texture2D(tPast,vec2(a.x,b.y)).rgb,1.)*w0.x*w12.y+vec4(texture2D(tPast,b).rgb,1.)*w12.x*w12.y+vec4(texture2D(tPast,vec2(d.x,b.y)).rgb,1.)*w3.x*w12.y+vec4(texture2D(tPast,vec2(b.x,d.y)).rgb,1.)*w12.x*w3.y;return max(r.rgb/r.a,0.);}
 void main(){vec4 best=texture2D(tVel,vUv);vec3 m=vec3(0),s=vec3(0),now=vec3(0);float W=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j))*texel;vec3 c=yc(t_(texture2D(tNow,vUv+o).rgb));m+=c;s+=c*c;vec4 v=texture2D(tVel,vUv+o);if(v.w<best.w)best=v;float k=exp(-1.6*float(i*i+j*j));now+=c*k;W+=k;}
 now/=W;m/=9.;s=sqrt(max(s/9.-m*m,0.));vec2 uv=vUv-best.xy;vec3 h=yc(t_(past(uv)));float speed=length(best.xy/texel);vec3 e=s*mix(1.35,.8,clamp(speed*.05,0.,1.))+.002,d=h-m,a=abs(d/e);float x=max(a.x,max(a.y,a.z));if(x>1.)h=m+d/x;
 float k=keep*step(0.,uv.x)*step(0.,uv.y)*step(uv.x,1.)*step(uv.y,1.);k=mix(k,k*.88,clamp(speed*.04,0.,1.));gl_FragColor=vec4(u_(rgb(mix(now,h,k))),1.);}`,{tNow:V(),tPast:V(),tVel:V(),keep:{value:.93}})
 const smear=pass(`${NOISE}varying vec2 vUv;uniform sampler2D tIn,tVel;uniform float amount,gFrame;uniform vec2 texel;void main(){vec4 v=texture2D(tVel,vUv);vec2 m=v.xy*amount;float l=length(m/texel);m*=min(1.,56./max(l,1e-3));vec3 c=texture2D(tIn,vUv).rgb;if(l<1.2){gl_FragColor=vec4(c,1.);return;}float w=1.,j=ign(gl_FragCoord.xy,gFrame)-.5;
 for(int i=0;i<10;i++){float t=(float(i)+.5+j)/10.-.5;vec2 uv=vUv+m*t;vec4 s=texture2D(tVel,uv);float k=s.w>v.w-.6||length(s.xy*amount/texel)>l*.4?1.:0.;if(s.z>.5&&v.z<.5&&s.w<v.w)k=0.;c+=texture2D(tIn,uv).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`,{tIn:V(),tVel:V(),amount:{value:.5}})
 const down=pass(`varying vec2 vUv;uniform sampler2D tIn;uniform vec2 texel;uniform float first,expo;vec3 g(vec2 o){vec3 c=texture2D(tIn,vUv+o*texel).rgb;if(first>.5){if(!(c.r+c.g+c.b<1e4))c=vec3(0);float l=max(c.r,max(c.g,c.b))*expo;c*=smoothstep(1.,2.4,l);c=min(c,vec3(40./expo));c/=1.+dot(c,vec3(.3333))*expo*.15;}return c;}
 void main(){vec3 s=g(vec2(0))*.125+(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.125+(g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2)))*.03125+(g(vec2(0,-2))+g(vec2(0,2))+g(vec2(-2,0))+g(vec2(2,0)))*.0625;gl_FragColor=vec4(s,1.);}`,{tIn:V(),texel:v2(),first:{value:0},expo:{value:1}})
 const up=pass(`varying vec2 vUv;uniform sampler2D tIn;uniform vec2 texel;uniform float gain;void main(){vec3 s=texture2D(tIn,vUv).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a),sin(a));s+=texture2D(tIn,vUv+o*texel).rgb*2.+texture2D(tIn,vUv+(o+vec2(-o.y,o.x))*texel).rgb;}gl_FragColor=vec4(s/16.*gain,1.);}`,{tIn:V(),texel:v2(),gain:{value:1}});up.blending=T.AdditiveBlending;up.transparent=true
 const meter=pass(`varying vec2 vUv;uniform sampler2D tIn,tWas;uniform float ease,fresh;uniform vec2 span;void main(){float s=0.,w=0.;for(int j=0;j<9;j++)for(int i=0;i<16;i++){vec2 uv=(vec2(float(i),float(j))+.5)/vec2(16.,9.);float k=1.-.65*length(uv-.5),l=dot(texture2D(tIn,uv).rgb,vec3(.2126,.7152,.0722));s+=log2(clamp(l,.002,12.))*k;w+=k;}float e=.235/pow(exp2(s/w),.80);e=clamp(e,span.x,span.y);float was=texture2D(tWas,vec2(.5)).r;gl_FragColor=vec4(fresh>.5?e:mix(was,e,ease),0.,0.,1.);}`,{tIn:V(),tWas:V(),ease:{value:.05},fresh:{value:1},span:{value:new T.Vector2(.35,7)}})
 const HEAT=4
 // A lens with its iris open: what lies off the focus spreads over a disc. Nearer sharp things are not smeared outwards.
 const iris=pass(`${DEPTH}${NOISE}varying vec2 vUv;uniform sampler2D tIn;uniform float open_,focus,gFrame;float coc(float z){return clamp(abs(z-focus)/max(z,.1)*open_*26.,0.,22.);}
 void main(){float z=metres(raw(vUv)),r=coc(z);vec3 c=texture2D(tIn,vUv).rgb;float w=1.,a0=ign(gl_FragCoord.xy,gFrame)*6.2832;for(int i=0;i<22;i++){float k=sqrt((float(i)+.5)/22.),a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*k*max(r,3.);vec2 uv=vUv+o*texel;float q=metres(raw(uv)),s=coc(q);float m=q>z?min(r,s):s;float u=smoothstep(length(o)-1.5,length(o)+.5,q>z-.4?min(max(m,r*step(z,q)),r+.01):s);c+=texture2D(tIn,uv).rgb*u;w+=u;}gl_FragColor=vec4(c/w,1.);}`,{tIn:V(),open_:{value:0},focus:{value:10}})
 const finish=pass(`${NOISE}varying vec2 vUv;uniform sampler2D tIn,tBloom,tExpo;uniform vec2 texel;uniform float ev,gFrame,gTime,bloom,sharp,sat,contrast,vignette,grain,flash,fade,wetLens;uniform vec3 lift,gamma_,gain;uniform vec4 heat[${HEAT}];uniform vec2 heatSize[${HEAT}];
 vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
 vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
 void main(){vec2 uv=vUv;for(int i=0;i<${HEAT};i++){if(heat[i].w<=0.)continue;vec2 d=(vUv-heat[i].xy)/heatSize[i];float k=heat[i].w*exp(-dot(d,d)*2.);if(k>.01){vec2 n=vec2(vnoise(vUv*vec2(190.,90.)/max(heatSize[i].x*9.,.4)-vec2(0.,gTime*6.)),vnoise(vUv*vec2(150.,110.)/max(heatSize[i].x*9.,.4)+vec2(9.,-gTime*7.)))-.5;uv+=n*k*.010;}}
 float ex=texture2D(tExpo,vec2(.5)).r;vec3 c=texture2D(tIn,uv).rgb;
 if(sharp>0.){vec3 a=texture2D(tIn,uv+vec2(texel.x,0.)).rgb,b=texture2D(tIn,uv-vec2(texel.x,0.)).rgb,e=texture2D(tIn,uv+vec2(0.,texel.y)).rgb,f=texture2D(tIn,uv-vec2(0.,texel.y)).rgb;vec3 lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f)));c=clamp(c+(c*4.-a-b-e-f)*sharp,lo*.86,hi*1.14);}
 c+=texture2D(tBloom,uv).rgb*bloom;c*=ex*1.65*ev;c+=flash*vec3(.5,.56,.7);
 vec2 q=vUv-.5;c*=1.-vignette*smoothstep(.12,.78,dot(q,q)*1.9);
 c=aces(c);c=pow(max(c*gain+lift*(1.-c),0.),1./gamma_);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),contrast);
 c=srgb(clamp(c,0.,1.));float g=hash12(gl_FragCoord.xy+mod(gFrame,64.)*7.13)-.5;c+=g*(grain*(1.-l*.6)+1./255.);gl_FragColor=vec4(c*fade,1.);}`,
 {ev:{value:1},tIn:V(),tBloom:V(),tExpo:V(),bloom:{value:.55},sharp:{value:q.taa?.17:.06},sat:{value:1.07},contrast:{value:.08},vignette:{value:.20},grain:{value:.012},flash:{value:0},fade:{value:1},wetLens:{value:0},lift:{value:new T.Vector3(.014,.009,.002)},gamma_:{value:new T.Vector3(1,1,1)},gain:{value:new T.Vector3(1.03,1.002,.955)},heat:{value:Array.from({length:HEAT},()=>new T.Vector4(0,0,0,0))},heatSize:{value:Array.from({length:HEAT},()=>new T.Vector2(1,1))}})
 const motion=q.taa||q.blur,R={velocity:motion&&target({minFilter:T.NearestFilter,magFilter:T.NearestFilter}),ao:target(),ao2:target(),rays:target(),joined:target(),a:target(),b:target(),smear:target(),iris:target()},chain=Array.from({length:q.bloom},()=>target()),meters=[target({minFilter:T.NearestFilter,magFilter:T.NearestFilter}),target({minFilter:T.NearestFilter,magFilter:T.NearestFilter})];for(const m of meters)m.setSize(1,1)
 let W=0,H=0,flip=0,frame=0,fresh=2;const vp=new T.Matrix4(),jit=new T.Vector2(),clean=new T.Matrix4(),tmp=new T.Matrix4()
 const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}
 const P={
  main,uniforms:finish.uniforms,shared,shaftsUniforms:shafts.uniforms,over:new T.Scene(),frame:0,aoOn:true,
  setSize(w,h){if(w===W&&h===H)return;W=w;H=h;main.setSize(w,h);for(const k of ['velocity','joined','a','b','smear','iris'])R[k]&&R[k].setSize(w,h);const x=Math.ceil(w/2),y=Math.ceil(h/2);for(const k of ['ao','ao2','rays'])R[k].setSize(x,y);chain.forEach((c,i)=>c.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));shared.texel.value.set(1/w,1/h);join.uniforms.halfTexel.value.set(1/x,1/y);fresh=2},
  // Rigid motion of a moving object between frames, used by the blur and the anti-aliasing.
  moving(list){let n=0;for(const o of list){if(n>=BOXES)break;const g=o.group,k=g.userData;tmp.copy(g.matrixWorld);if(o.lift)tmp.multiply(clean.makeTranslation(0,o.lift,0))
   if(!k.wasMatrix||k.wasFrame!==frame){k.wasMatrix=(k.wasMatrix||new T.Matrix4()).copy(k.nowMatrix&&k.nowFrame===frame-1?k.nowMatrix:tmp);k.wasFrame=frame}k.nowMatrix=(k.nowMatrix||new T.Matrix4()).copy(tmp);k.nowFrame=frame
   const a=tmp.elements,b=k.wasMatrix.elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++){lot['now'+r].array[n*4+c]=a[c*4+r];lot['was'+r].array[n*4+c]=b[c*4+r]}lot.extent.array.set(o.half,n*3);n++}
   crate.instanceCount=n;for(const q of Object.values(lot))q.needsUpdate=true},
  begin(cam){
   frame++;P.frame=frame;U.gFrame.value=q.taa?frame:0;cam.updateProjectionMatrix();cam.updateMatrixWorld();clean.copy(cam.projectionMatrix)
   if(q.taa){const i=frame%8+1;jit.set((halton(i,2)-.5)/W,(halton(i,3)-.5)/H);cam.projectionMatrix.elements[8]-=jit.x*2;cam.projectionMatrix.elements[9]-=jit.y*2;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}else jit.set(0,0)
  },
  // The scene has been drawn into `main`. Everything after that happens here.
  end(cam,cascade,dt,o={}){
   shared.invProj.value.copy(cam.projectionMatrixInverse);shared.camWorld.value.copy(cam.matrixWorld);shared.near.value=cam.near;shared.far.value=cam.far
   vp.copy(cam.projectionMatrix);if(q.taa){vp.elements[8]+=jit.x*2;vp.elements[9]+=jit.y*2}vp.multiply(cam.matrixWorldInverse)
   if(fresh||o.cut){wasVP.value.copy(vp)}
   let color=main.texture
   if(motion){jitter.value.copy(jit);draw(velocity,R.velocity);if(crate.instanceCount){const auto=renderer.autoClear;renderer.autoClear=false;rigid.material.uniforms.nowVP.value.copy(vp);renderer.render(crates,cam);renderer.autoClear=auto}}
   const ao=q.ao&&P.aoOn
   if(ao){const e=cam.projectionMatrix.elements;occlusion.uniforms.lens.value.set(e[0],e[5]);occlusion.uniforms.tPast.value=(flip?R.a:R.b).texture;draw(occlusion,R.ao);smoothAO.uniforms.tIn.value=R.ao.texture;smoothAO.uniforms.dir.value.set(2/W,0);draw(smoothAO,R.ao2);smoothAO.uniforms.tIn.value=R.ao2.texture;smoothAO.uniforms.dir.value.set(0,2/H);draw(smoothAO,R.ao)}
   const rays=q.rays>0&&cascade.lights.every(l=>l.shadow.map)
   if(rays){cascade.lights.forEach((l,i)=>{shafts.uniforms.tShadow.value[i]=l.shadow.map.texture;shafts.uniforms.mShadow.value[i].copy(l.shadow.matrix)});draw(shafts,R.rays)}
   if(ao||rays){const u=join.uniforms;u.tColor.value=color;u.tAO.value=R.ao.texture;u.tRays.value=R.rays.texture;u.aoOn.value=ao?1:0;u.raysOn.value=rays?1:0;draw(join,R.joined);color=R.joined.texture}
   if(q.taa){const to=flip?R.b:R.a,from=flip?R.a:R.b,u=resolve.uniforms;u.tNow.value=color;u.tPast.value=from.texture;u.tVel.value=R.velocity.texture;u.keep.value=fresh||o.cut?0:.93;draw(resolve,to);color=to.texture;flip^=1}
   const drops=q.taa&&P.over.children.some(c=>c.visible)
   if(q.blur&&o.blur>0||drops){const u=smear.uniforms;u.tIn.value=color;u.tVel.value=R.velocity.texture;u.amount.value=q.blur?o.blur||0:0;draw(smear,R.smear);color=R.smear.texture}
   if(drops){const auto=renderer.autoClear,shade=renderer.shadowMap.autoUpdate;renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;P.over.fog=o.fog||null;renderer.setRenderTarget(R.smear);renderer.render(P.over,cam);renderer.setRenderTarget(null);renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shade}
   if(o.iris>0){const u=iris.uniforms;u.tIn.value=color;u.open_.value=o.iris;u.focus.value=o.focus;draw(iris,R.iris);color=R.iris.texture}
   meter.uniforms.tIn.value=color;meter.uniforms.tWas.value=meters[frame&1].texture;meter.uniforms.ease.value=1-Math.exp(-dt*1.6);meter.uniforms.fresh.value=fresh?1:0;draw(meter,meters[frame&1^1])
   const d=down.uniforms;let from=color,fw=W,fh=H;d.expo.value=o.exposure||1
   chain.forEach((c,i)=>{d.tIn.value=from;d.texel.value.set(1/fw,1/fh);d.first.value=i?0:1;draw(down,c);from=c.texture;fw=c.width;fh=c.height})
   const auto=renderer.autoClear;renderer.autoClear=false;for(let i=chain.length-1;i>0;i--){up.uniforms.tIn.value=chain[i].texture;up.uniforms.texel.value.set(1/chain[i].width,1/chain[i].height);up.uniforms.gain.value=.85;draw(up,chain[i-1])}renderer.autoClear=auto
   const f=finish.uniforms;f.tIn.value=color;f.tBloom.value=chain[0].texture;f.tExpo.value=meters[frame&1^1].texture;draw(finish,o.to||null)
   wasVP.value.copy(vp);if(fresh)fresh--
   cam.projectionMatrix.copy(clean);cam.projectionMatrixInverse.copy(clean).invert()
  },
  reset(){fresh=2},targets:R,chain
 }
 return P
}
