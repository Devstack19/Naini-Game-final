// Surface recipes for the town: hillsides, roads, masonry, house fronts with real window depth, tin roofs,
// car paint with metal flakes, and signs. All of them read the same scanned material library.
import * as T from 'three'
import {U,recipe} from './core.js'
import {LIB,LAYER as L,surface} from './library.js'
const PARS='#include <lights_pars_begin>',ROUGH='#include <roughnessmap_fragment>',NORMAL='#include <normal_fragment_maps>',END='#include <lights_fragment_end>'
const f=x=>x.toFixed(1)
// Reflection from the mirrored camera, valid close to the reflecting plane.
export const MIRROR=/* glsl */`
uniform sampler2D gMirror;uniform mat4 gMirrorMatrix;
vec4 mirrorAt(vec3 p,vec2 shift,float rough){if(gMirrorOn<.5)return vec4(0.);float off=abs(dot(gMirrorPlane.xyz,p)+gMirrorPlane.w),k=1.-smoothstep(.12,.55,off);if(k<=0.)return vec4(0.);vec4 q=gMirrorMatrix*vec4(p-gMirrorPlane.xyz*(dot(gMirrorPlane.xyz,p)+gMirrorPlane.w),1.);if(q.w<=0.)return vec4(0.);vec2 uv=q.xy/q.w+shift;vec2 e=smoothstep(vec2(0.),vec2(.05),uv)*smoothstep(vec2(0.),vec2(.05),1.-uv);return vec4(min(textureLod(gMirror,uv,rough*9.).rgb,vec3(30.)),k*e.x*e.y);}
`
// Rings from raindrops on standing water.
export const RINGS=/* glsl */`
vec2 rings(vec2 p,float t,float amount){vec2 sum=vec2(0.);for(int l=0;l<2;l++){float s=l==0?2.6:4.3;vec2 q=p*s+float(l)*17.3,id=floor(q);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(float(i),float(j)),h=hash22(c);float age=fract(t*(.9+h.x*.5)+h.y),r=length(q-c-h),w=age*1.25;if(hash12(c+floor(t*(.9+h.x*.5)+h.y)*3.7)>amount)continue;float k=sin((r-w)*28.)*smoothstep(.16,0.,abs(r-w))*(1.-age);sum+=normalize(q-c-h+1e-4)*k;}}return sum;}
`
export function terrainSkin(cover,box,reach){
 // Rills washed out of the slopes by tools/erode.py: their tilt in red and green, running water in blue.
 const cut={value:new T.DataTexture(new Uint8Array([128,128,0,255]),1,1)};cut.value.needsUpdate=true
 new T.TextureLoader().load('erosion.webp',t=>{t.flipY=false;t.anisotropy=4;t.needsUpdate=true;cut.value=t},undefined,()=>{})
 const m=new T.MeshStandardMaterial({roughness:.95,vertexColors:false})
 return recipe(m,'terrain',s=>{
  Object.assign(s.uniforms,{tErode:cut,tCover:{value:cover},coverBox:{value:box},treeReach:{value:reach}})
  s.fragmentShader=s.fragmentShader.replace(PARS,PARS+'\n'+LIB+'uniform sampler2D tCover,tErode;uniform vec4 coverBox;uniform float treeReach;vec2 bump,where,gully;\n').replace(ROUGH,`${ROUGH}
 {vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix),gn=normalize(vNormal);vec2 p=vAir.xz;float dist=length(vViewPosition),steep=1.-wn.y;
 vec4 cov=texture2D(tCover,(p-coverBox.xy)/coverBox.zw);float n1=fbm(p*.013),n2=fbm(p*.11+4.),n3=vnoise(p*.9);
 float woods=smoothstep(.25,.7,cov.r+(n2-.5)*.5),town=smoothstep(.12,.6,cov.g+(n2-.5)*.35),turf=smoothstep(.4,.6,cov.b);
 float rocky=smoothstep(.25,.44,steep+(n2-.5)*.22)*(1.-turf),bare=smoothstep(.50,.68,n1*.55+n2*.45+town*.35)*(1.-turf);
 float near_=1.-smoothstep(9.,24.,dist);vec2 q=p;
 #ifdef RELIEF
 q=relief(woods>.5?${f(L.leaves)}:${f(L.ground)},p,-vViewPosition,gn,.035,near_);
 #endif
 Surf a=libFree(${f(L.leaves)},q),b=libFree(${f(L.dry)},q),g=lib(${f(L.ground)},q);
 Surf floor_=over(b,a,woods);floor_=over(floor_,g,clamp(bare*.42+town*.35,0.,1.));
 if(turf>.01){Surf t=libFree(${f(L.turf)},q);float l=dot(t.color,vec3(.3,.59,.11));t.color=mix(t.color,l*mix(vec3(1.25,1.12,.52),vec3(.92,1.18,.44),smoothstep(.35,.62,n2))*1.35,.8);floor_=blend(floor_,t,turf);}
 if(town>.05)floor_=over(floor_,lib(${f(L.gravel)},q),town*(.25+.5*n3));
 // Broad copies of the same scans hide repetition from far away.
 vec3 wide=blend(lib(${f(L.dry)},p*.085),lib(${f(L.leaves)},p*.07),woods).color;float away=smoothstep(18.,120.,dist);
 floor_.color=mix(floor_.color,wide,away*.65)*(.72+.5*n1+.16*(n2-.5));floor_.n*=1.-away*.8;
 // Winter scrub and dry grass hold these slopes: olive and straw, never bare pink earth.
 {float l=dot(floor_.color,vec3(.3,.59,.11)),wild=1.-turf;floor_.color=mix(floor_.color,l*mix(vec3(1.02,.96,.52),vec3(.66,.92,.40),smoothstep(.30,.60,n1))*(1.-.30*away),wild*(.34+.56*away));float scrub=smoothstep(.46,.60,fbm(p*.085+7.)*.7+vnoise(p*.31)*.3)*away*wild*(1.-town*.45);floor_.color=mix(floor_.color,vec3(.040,.055,.022)*(.7+.8*n3),scrub*.8);}
 where=p;
 if(rocky>.01){vec3 w=abs(wn);vec2 rp=w.x>w.z?vAir.zy:vAir.xy;Surf r=libFree(${f(L.rock)},rp);Surf far_=lib(${f(L.rock)},rp*.13);r.color=mix(r.color,far_.color,away*.6);r.n=mix(r.n,far_.n,away*.7);r.color=mix(r.color,dot(r.color,vec3(.33))*vec3(1.02,1.,.92),.6);if(rocky>.5)where=rp;floor_=over(floor_,r,rocky);}
 // Rain has cut rills down the slopes: washed stones and damp soil in the channels, paler ribs between them.
 {vec3 cut=texture2D(tErode,(p-vec2(-4050.,-4260.))/vec2(7205.,8885.)).rgb;float wild=(1.-turf)*(1.-town)*smoothstep(.05,.22,steep),run=cut.z*wild;gully=(cut.xy-.5)*1.25*wild;
 if(run>.02&&dist<160.)floor_=over(floor_,lib(${f(L.gravel)},p),run*.55*(1.-rocky*.6));
 floor_.color*=1.-.42*run+.16*wild*(1.-cut.z);floor_.rough=mix(floor_.rough,.72,run*.5);}
 // Beyond the drawn trees the slope itself takes the colour of the canopy.
 float crown=smoothstep(treeReach*.80,treeReach*1.02,dist)*smoothstep(.12,.45,cov.r+(n2-.5)*.4+.16)*(1.-turf)*(1.-town*.8)*(1.-smoothstep(.40,.56,steep));
 float leaf=fbm(p*.055)*.6+vnoise(p*.21)*.4;floor_.color=mix(floor_.color,mix(vec3(.018,.030,.014),vec3(.062,.082,.030),leaf*leaf*1.4),crown);
 diffuseColor.rgb=floor_.color*mix(1.,floor_.ao,.75);roughnessFactor=mix(floor_.rough,.95,crown);bump=floor_.n*(1.-crown)*1.1;}`)
   .replace(NORMAL,`normal=normalize(normal-(viewMatrix*vec4(gully.x,0.,gully.y,0.)).xyz*1.25);normal=bend(normal,-vViewPosition,where,bump);\n${NORMAL}`)
 },{POROUS:'.97'})
}
export function roadSkin(foot=false){
 const m=new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 return recipe(m,'road'+foot,s=>{
  s.vertexShader='attribute vec3 lane;varying vec3 vLane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLane=lane;')
  s.fragmentShader='varying vec3 vLane;\n'+s.fragmentShader.replace(PARS,PARS+'\n'+LIB+MIRROR+RINGS+'vec2 bump,wave;float puddle,film;\n').replace(ROUGH,`${ROUGH}
 {vec2 p=vAir.xz,q=p;vec3 gn=normalize(vNormal);float dist=length(vViewPosition),near_=1.-smoothstep(7.,20.,dist);
 #ifdef RELIEF
 q=relief(${f(foot?L.paving:L.asphalt)},p,-vViewPosition,gn,${foot?'.03':'.016'},near_);
 #endif
 float edge=vLane.z-abs(vLane.x),n1=fbm(p*.35),n2=vnoise(p*2.7),n3=fbm(p*.05+9.);
 Surf a=libFree(${f(foot?L.paving:L.asphalt)},q);float away=smoothstep(14.,70.,dist);
 ${foot?`a.color*=.72+.5*n1;a=over(a,lib(${f(L.ground)},q),smoothstep(.45,.05,edge-n2*.35)*.8);`:`
 Surf far_=lib(${f(L.asphalt)},p*.17);a.color=mix(a.color,far_.color,away*.6);
 // Old repairs are darker rectangles, wheels polish two tracks, dust gathers at the sides.
 vec2 cell=vec2(floor(vLane.y/6.5),floor((vLane.x+20.)/1.7));float h=hash12(cell+floor(vLane.z*7.)),patch_=0.*h*smoothstep(.0,.04,.5-abs(fract(vLane.y/6.5)-.5)-.12*h)*smoothstep(0.,.05,.5-abs(fract((vLane.x+20.)/1.7)-.5)-.07);
 a.color*=mix(1.,.62,patch_)*(.80+.42*n3+.14*(n1-.5));float track=exp(-pow((abs(vLane.x-sign(vLane.x)*vLane.z*.46)-.72)*2.6,2.));a.color*=1.-.13*track*(1.-patch_);a.rough=mix(a.rough,.62,track*.35);
 float crack=smoothstep(.022,.0,abs(vnoise(p*1.1+vec2(fbm(p*2.),0.))-.5))*smoothstep(.62,.80,n3+.18*(1.-smoothstep(.0,1.4,edge)));a.color*=1.-.45*crack*(1.-away);a.color*=vec3(1.26,1.20,1.10); // sun and dust pale an old road
 a=over(a,lib(${f(L.gravel)},q),smoothstep(.62,.02,edge+(n2-.5)*.45));a.color=mix(a.color,a.color*vec3(1.16,1.06,.9),smoothstep(1.3,.1,edge)*.6);
 if(vLane.z>2.8){float line=smoothstep(.075,.055,abs(edge-.42)),dash=vLane.z>4.2?smoothstep(.07,.05,abs(vLane.x))*step(fract(vLane.y/6.),.5):0.,wear=smoothstep(.26,.54,n2*.5+n1*.5+.13);a.color=mix(a.color,vec3(.66,.64,.57),max(line,dash)*wear*.85);a.rough=mix(a.rough,.6,max(line,dash)*wear);}`}
 float dip=fbm(p*.42+20.)*.6+vnoise(p*1.3)*.2+.2*smoothstep(1.2,.2,edge)-a.height*.10,open=openSky(vAir+vec3(0,.05,0));
 puddle=smoothstep(.60-.24*gPool,.64-.24*gPool,dip)*smoothstep(.02,.25,gPool)*open*smoothstep(.90,.985,inverseTransformDirection(gn,viewMatrix).y)*(1.-gSnow);film=gWet*open;
 diffuseColor.rgb=a.color*mix(1.,a.ao,.7)*mix(1.,.55,puddle);roughnessFactor=a.rough;bump=a.n*(1.-puddle)*(1.-away*.7)*.9;where_=q;
 float calm=1.-smoothstep(6.,22.,dist);wave=puddle*calm>.02?(rings(p,gTime,gWet*.55)*.10+vec2(vnoise(p*7.+gTime*1.4)-.5,vnoise(p*7.-gTime*1.2+9.)-.5)*.02)*calm:vec2(0.);}`).replace('vec2 bump,wave;','vec2 bump,wave,where_;')
   .replace(NORMAL,`normal=bend(normal,-vViewPosition,where_,bump);\n${NORMAL}\nif(puddle>.01){roughnessFactor=mix(roughnessFactor,.025,puddle);normal=normalize(mix(normal,normalize(nonPerturbedNormal+(viewMatrix*vec4(wave.x,0.,wave.y,0.)).xyz),puddle));}`)
   .replace(END,`${END}
 {float smooth_=max(puddle,film*.55*(1.-smoothstep(.1,.6,roughnessFactor)));if(smooth_>.01){vec2 d=(normal-nonPerturbedNormal).xy*.35;vec4 r=mirrorAt(vAir,d,roughnessFactor*.9);float F=.02+.98*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,r.rgb*F,r.a*smooth_);}}`)
 },{POROUS:'.8'})
}
// Holes, repairs, cracks, iron covers and speed breakers laid over the road. `lane` = metres to the right, metres along, heading;
// `wear` = half width, half length, depth or height, kind * 8 + seed (see wear.js, which has the same outline for the wheels).
export function wornSkin(){
 const m=new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})
 return recipe(m,'worn',s=>{
  s.vertexShader='attribute vec3 lane;attribute vec4 wear;varying vec3 vLane;varying vec4 vWear;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLane=lane;vWear=wear;')
  s.fragmentShader='varying vec3 vLane;varying vec4 vWear;\n'+s.fragmentShader.replace(PARS,PARS+'\n'+LIB+MIRROR+RINGS+/* glsl */`vec2 bump,where_,tilt_,wave;float puddle,film;
float rim(vec2 q,vec2 r,float s){vec2 e=q/r;float a=atan(e.y,e.x);return length(e)/(1.+.18*sin(2.*a+s)+.12*sin(3.*a+s*2.)+.07*sin(5.*a+s*3.))+(vnoise(q*9.+s*7.)-.5)*.20+(vnoise(q*27.+s)-.5)*.08;}
float hole(vec2 q,vec2 r,float s,float d){float e=rim(q,r,s);return -d*smoothstep(1.,.70,e)*(.72+.40*vnoise(q*7.+s*3.)+.16*vnoise(q*31.));}
vec2 cells_(vec2 p){vec2 id=floor(p),b=vec2(9.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(float(i),float(j)),o=c+.15+.7*hash22(id+c)-fract(p);float d=dot(o,o);if(d<b.x)b=vec2(d,b.x);else if(d<b.y)b.y=d;}return sqrt(b);}
`).replace(ROUGH,`${ROUGH}
 {vec2 q=vLane.xy,R=vWear.xy,ax=vec2(cos(vLane.z),sin(vLane.z)),al=vec2(ax.y,-ax.x),p=vAir.xz;float kind=floor(vWear.w/8.+.001),seed=vWear.w-kind*8.,deep=vWear.z,dist=length(vViewPosition),near_=1.-smoothstep(10.,34.,dist);
 vec3 E=inverseTransformDirection(normalize(vViewPosition),viewMatrix),gn=normalize(vNormal);vec2 way=-vec2(dot(E.xz,ax),dot(E.xz,al))/max(E.y,.16);tilt_=vec2(0.);float open=openSky(vAir+vec3(0,.05,0)),n1=fbm(p*.35),n3=fbm(p*.05+9.);film=gWet*open;puddle=0.;Surf a=libFree(${f(L.asphalt)},p);a.color*=.80+.42*n3+.14*(n1-.5);bump=a.n*.9;where_=p;
 if(kind<.5){ // a pothole: look down into it along the line of sight
  float e0=rim(q,R,seed);if(e0>1.24+.3*vnoise(q*14.))discard;float level=-deep*(1.02-.80*gPool)*step(.04,gPool)-9.*step(gPool,.04);
  if(near_>.02&&e0<1.05){float y=0.;vec2 o=q;float last=0.;for(int i=0;i<16;i++){float h=max(hole(o,R,seed,deep),level);if(h>=y-.0005){float a=last,b=y;for(int k=0;k<4;k++){float m_=(a+b)*.5;vec2 t=q-way*m_*near_;if(max(hole(t,R,seed,deep),level)>=m_)b=m_;else a=m_;}y=b;o=q-way*y*near_;break;}last=y;y-=deep/15.;o=q-way*y*near_;}q=o;}
  float h=hole(q,R,seed,deep),e=.012,hx=hole(q+vec2(e,0.),R,seed,deep),hy=hole(q+vec2(0.,e),R,seed,deep),in_=smoothstep(.0,.45,-h/deep);vec2 w=p+ax*(q.x-vLane.x)+al*(q.y-vLane.y);
  Surf g=libFree(${f(L.gravel)},w*1.6);float grey_=dot(g.color,vec3(.3,.59,.11));g.color=mix(mix(g.color,vec3(grey_),.72)*vec3(.80,.76,.70),vec3(.085,.072,.058)*(.7+.6*vnoise(w*5.)),.25+.35*vnoise(w*2.3+seed));float er=rim(q,R,seed);
  a.color*=1.-.35*smoothstep(1.25,1.0,er);a.color=mix(a.color,a.color*.35,smoothstep(.10,.0,abs(er-1.02))*.8); // the broken lip
  a=over(a,g,in_);a.color*=mix(1.,.42,smoothstep(.0,.5,-h/deep)*smoothstep(.55,1.,er));a.color*=1.-.25*in_;a.rough=mix(a.rough,.95,in_);bump=mix(bump,g.n*1.3,in_);where_=w;tilt_=vec2(hx-h,hy-h)/e*near_;
  puddle=smoothstep(.004,.012,level-h)*open*(1.-gSnow);a.color*=mix(1.,.5,smoothstep(-.004,.012,level-h));tilt_*=1.-puddle;
 }else if(kind<1.5){ // an old repair: fresher asphalt with a tarred seam
  vec2 k=abs(q)-R+(vnoise(q*3.+seed)-.5)*.16+(vnoise(q*13.)-.5)*.04;float d=max(k.x,k.y);if(d>0.)discard;float age=hash12(vec2(seed,R.x));Surf b=libFree(${f(L.asphalt)},p*1.35+seed);a.color=b.color*mix(.46,.86,age)*(.86+.3*vnoise(q*2.+seed));a.rough=mix(.80,b.rough,age);bump=b.n*1.1;where_=p*1.35;
  float seam=smoothstep(-.075,-.02,d);a.color=mix(a.color,vec3(.013),seam*mix(.9,.5,age));a.rough=mix(a.rough,.45,seam*.7);tilt_=vec2(k.x>k.y?sign(q.x):0.,k.x>k.y?0.:sign(q.y))*-.18*seam*near_;
 }else if(kind<2.5){ // crocodile cracks where the bed has given way
  float e=length(q/R)+(vnoise(q*2.+seed)-.5)*.5;if(e>1.)discard;vec2 c=cells_(q*6.2+seed*9.+vec2(vnoise(q*7.),vnoise(q*7.+31.))*.8+vnoise(q*31.)*.12);float line=c.y-c.x,w=(.052*(1.-e)+.012)*(.35+1.1*vnoise(q*4.+seed*3.)),k=smoothstep(w+.03,w,line);if(k<.4||vnoise(q*9.+seed*5.)<.16+.35*e)discard;a.color*=mix(.42,.16,k);a.rough=.95;tilt_=vec2(0.);if(dist>40.)discard;
 }else if(kind<3.5||kind>4.5){ // a speed breaker, painted once
  float w=abs(q.x)-R.x+(vnoise(q*4.)-.5)*.1;if(w>0.)discard;float stripe=kind>4.5?1.:step(.5,fract((q.x+abs(q.y)*.9*sign(q.y))/.9)),worn_=smoothstep(.30,.62,fbm(q*2.3+seed*5.)*.7+vnoise(q*11.)*.3+.10-.22*exp(-pow((abs(abs(q.x)-R.x*.46)-.74)*2.4,2.)));
  vec3 paint=mix(vec3(.55,.52,.44),vec3(.52,.33,.035),kind>4.5?0.:stripe);a.color*=.72;if(kind>4.5||stripe>.5)a.color=mix(a.color,paint,worn_*.88);else a.color=mix(a.color,vec3(.016),worn_*.7);a.rough=mix(a.rough,.62,worn_*.6);
 }else{ // an iron cover
  float r=length(q);if(r>R.x*1.12)discard;float ring=smoothstep(.0,.012,abs(r-R.x*.93)-.006);vec2 g=abs(fract(q*13.)-.5);float stud=smoothstep(.30,.24,max(g.x,g.y))*step(r,R.x*.84);vec3 iron=mix(vec3(.045,.040,.036),vec3(.10,.055,.030),vnoise(q*9.+seed)*.7);
  a.color=r>R.x?a.color*.55:iron*(.65+.7*stud)*ring;a.rough=r>R.x?.95:mix(.62,.42,stud);bump*=r>R.x?1.:.15;
 }
 diffuseColor.rgb=a.color*mix(1.,a.ao,.7)*mix(1.,.55,puddle);roughnessFactor=a.rough;bump*=1.-puddle;wave=puddle>.02?(rings(p,gTime,gWet*.55)*.10+vec2(vnoise(p*7.+gTime*1.4)-.5,vnoise(p*7.-gTime*1.2+9.)-.5)*.02):vec2(0.);tilt_=ax*tilt_.x+al*tilt_.y;}`)
   .replace(NORMAL,`normal=bend(normal,-vViewPosition,where_,bump);normal=normalize(normal-(viewMatrix*vec4(tilt_.x,0.,tilt_.y,0.)).xyz);\n${NORMAL}\nif(puddle>.01){roughnessFactor=mix(roughnessFactor,.025,puddle);normal=normalize(mix(normal,normalize(nonPerturbedNormal+(viewMatrix*vec4(wave.x,0.,wave.y,0.)).xyz),puddle));}`)
   .replace(END,`${END}
 {float smooth_=max(puddle,film*.55*(1.-smoothstep(.1,.6,roughnessFactor)));if(smooth_>.01){vec2 d=(normal-nonPerturbedNormal).xy*.35;vec4 r=mirrorAt(vAir,d,roughnessFactor*.9);float F=.02+.98*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,r.rgb*F,r.a*smooth_);}}`)
 },{POROUS:'.8'})
}
// Dressed stone retaining walls and parapets. Vertex colour marks the painted parapet blocks.
export function masonrySkin(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9})
 return recipe(m,'masonry',s=>{s.fragmentShader=s.fragmentShader.replace(PARS,PARS+'\n'+LIB+'vec2 bump,where_;\n').replace(ROUGH,`${ROUGH}
 {vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);float flat_=step(.7,abs(wn.y));vec2 t=normalize(vec2(-wn.z,wn.x)+1e-4),p=flat_>.5?vAir.xz:vec2(dot(vAir.xz,t),vAir.y);float paint=step(1.45,vColor.r)+step(vColor.r,.6);
 #ifdef RELIEF
 p=relief(${f(L.masonry)},p,-vViewPosition,normalize(vNormal),.06*(1.-paint*.8),1.-smoothstep(8.,22.,length(vViewPosition)));
 #endif
 Surf a=lib(${f(L.masonry)},p);float chip=smoothstep(.30,.44,fbm(p*3.1+1.7)*.8+a.height*.25),moss=smoothstep(.50,.72,fbm(vAir.xz*.8+vAir.y)*.7+.25*smoothstep(.4,1.,wn.y)+.12);
 vec3 tone=vColor.r>1.45?vec3(.62,.61,.56):vec3(.045);tone*=(.84+.22*a.height)*(.80+.34*fbm(p*.9+5.));diffuseColor.rgb=mix(a.color,tone,paint*.94*chip);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.52,.25),moss*.7)*mix(1.,a.ao,.8);roughnessFactor=a.rough;bump=a.n*(1.-paint*chip*.55);where_=p;}`)
  .replace(NORMAL,`normal=bend(normal,-vViewPosition,where_,bump);\n${NORMAL}`)},{POROUS:'.8'})
}
// House fronts. `house` = seed, ground line, bay width, part (0 wall, 1 pitched roof, 2 flat roof).
// `plot` = ground at the start of the wall, its rise for each bay, the bay with the door. gfx/facades.js hangs the joinery by the same rules.
export function houseSkin(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85})
 return recipe(m,'house',s=>{
  s.vertexShader='attribute vec4 house;attribute vec3 plot;varying vec4 vHouse;varying vec3 vPlot;varying vec2 vWall;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHouse=house;vPlot=plot;vWall=uv;')
  s.fragmentShader='varying vec4 vHouse;varying vec3 vPlot;varying vec2 vWall;\n'+s.fragmentShader.replace(PARS,PARS+'\n'+LIB+/* glsl */`vec2 bump,where_;float glassy;vec3 tilt;
vec3 room(vec3 p,vec3 d,float r,out float shade){ // p in metres from the pane centre, box 1.45 x 1.5 x 3.4
 vec3 lo=vec3(-1.45,-1.5,0.),hi=vec3(1.45,1.5,2.2+2.*r),t=max((lo-p)/d,(hi-p)/d);float k=min(t.x,min(t.y,t.z));vec3 h=p+d*k;vec3 wall=mix(vec3(.55,.50,.40),vec3(.36,.45,.48),step(.5,r));wall=mix(wall,vec3(.58,.42,.36),step(.8,r));
 vec3 c=wall;shade=1.;if(k==t.y)c=d.y>0.?vec3(.62):vec3(.22,.14,.09);else if(k==t.z){vec2 q=h.xy;float pic=step(abs(q.x-.5+r),.32)*step(abs(q.y-.25),.24);c=mix(c,vec3(.12,.16,.2)+.3*r,pic);float shelf=step(q.y,-.35)*step(abs(q.x+.4),.75);c=mix(c,vec3(.16,.09,.05)*(1.+step(fract(q.y*3.),.1)),shelf);}
 shade=1./(1.+h.z*.55);return c;}
`).replace(ROUGH,`${ROUGH}
 {vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix),V=normalize(vAir-cameraPosition);if(dot(wn,V)>0.)wn=-wn;float seed=floor(vHouse.x*4096.+.5)/4096.,dist=length(vViewPosition),away=smoothstep(25.,110.,dist);glassy=0.;tilt=vec3(0.);
 vec3 paint=diffuseColor.rgb;float grime=fbm(vAir.xz*.55+vAir.y*.37),h1=fract(seed*7.13),h2=fract(seed*31.7),h3=fract(seed*113.9);
 if(vHouse.w<.5){
  float up=vAir.y-vHouse.y;vec2 q=vWall,id=floor(q),c=fract(q);float bay=vHouse.z,r=hash12(id+seed*97.),r2=hash12(id*1.7+seed*31.+5.);vec2 m=vec2(q.x*bay,vAir.y);
  float layer=h1<.52?${f(L.plaster)}:h1<.80?${f(L.worn)}:h1<.92?${f(L.concrete)}:h1<.97?${f(L.brick)}:${f(L.masonry)};bool stone=up<.35+.5*h2||layer==${f(L.masonry)};
  float layerNow=stone?${f(L.masonry)}:layer;where_=m;
  #ifdef RELIEF
  if(stone||layer==${f(L.brick)})m=relief(layerNow,m,-vViewPosition,normalize(vNormal),stone?.05:.012,1.-smoothstep(8.,20.,dist));
  #endif
  Surf k=lib(layerNow,m);where_=m;bump=k.n*(1.-away);if(layerNow==${f(L.worn)})k.color=mix(vec3(.47),k.color,.30+.30*h3);
  vec3 wall=stone||layer==${f(L.brick)}?k.color*mix(vec3(1.),paint*1.5,.35*h3):paint*(k.color*2.)*mix(1.,.86,grime);
  // Rain streaks under slabs, green damp near the ground, sun-bleached upper storeys.
  float streak=vnoise(vec2(m.x*4.2,m.y*.22))*vnoise(vec2(m.x*13.,m.y*.5));wall*=1.-.42*smoothstep(.22,.6,streak)*(.35+.65*smoothstep(.2,1.,c.y));wall=mix(wall,wall*vec3(.50,.55,.38),smoothstep(1.3,.0,up+grime*1.2)*.65);
  wall*=mix(1.,k.ao,.6);float rough=mix(k.rough,.9,.4);
  float band=smoothstep(.052,.044,c.y)*step(.5,up);wall=mix(wall,mix(vec3(.62,.59,.53),paint*1.12,.4)*(.75+.35*grime),band);wall*=1.-.30*smoothstep(.12,.045,c.y)*(1.-band)*step(.5,up);
  float hw=mix(.24,.36,h2)*min(1.,2.7/bay),y0=h3<.35?.10:.31,y1=h3<.35?.80:.79;vec2 mid=vec2(.5,(y0+y1)*.5),hs=vec2(hw,(y1-y0)*.5);
  // The ground line runs along the wall: windows start clear of it. The door has a bay of its own.
  float base=vAir.y+(id.y+y0-q.y)*3.14-(vPlot.x+vPlot.y*(id.x+.5));bool blank=r>.90||base<(layer==${f(L.masonry)}?.5:.35)||bay<1.7||(abs(id.x-floor(vPlot.z+.5))<.5&&base<2.6);vec2 o=(c-mid)*vec2(bay,3.14),H=hs*vec2(bay,3.14);
  if(!blank&&abs(o.x)<H.x+.10&&abs(o.y)<H.y+.10){
   vec3 tx=normalize(cross(vec3(0.,1.,0.),wn));float sg=sign(dot(dFdx(vAir),tx)*dFdx(q.x)+dot(dFdy(vAir),tx)*dFdy(q.x));vec3 v=vec3(dot(V,tx)*sg,V.y,max(-dot(V,wn),.06));
   vec3 frame=h1<.35?vec3(.66,.64,.58):h1<.62?vec3(.17,.085,.04):h1<.8?vec3(.05,.15,.10):vec3(.06,.13,.22);
   if(abs(o.x)<H.x&&abs(o.y)<H.y){
    float D=.17,t=D/v.z;vec2 lim=(sign(v.xy)*H-o)/(v.xy+1e-5*sign(v.xy+1e-6));float ts=min(lim.x,lim.y);
    if(ts<t){wall*=mix(.80,.45,clamp(ts*v.z/D,0.,1.));tilt=lim.x<lim.y?tx*sg*-sign(v.x):vec3(0.,-sign(v.y),0.);}
    else{vec2 g=o+v.xy*t,e=H-abs(g);float bars=min(abs(g.x),min(e.x,e.y));if(H.x>.62)bars=min(bars,abs(abs(g.x)-H.x*.5));bars=min(bars,abs(g.y-H.y*.42));
     float shut=step(.80,r);
     if(bars<.034||shut>.5){Surf w_=lib(${f(L.planks)},vec2(g.y,g.x));wall=frame*mix(vec3(1.),w_.color*3.+.25,.75);if(shut>.5)wall*=.72+.5*smoothstep(.0,.35,abs(fract(g.y*9.)-.5))*(bars<.034?1.4:1.);rough=.6;wall*=1.-.5*smoothstep(.09,.0,min(e.x,e.y))*(1.-step(bars,.034));}
     else{float sh;vec3 in_=room(vec3(g,.0),v,r,sh);float lit=step(.44,r2)*smoothstep(.02,.35,gNight),cur=abs(g.x)/H.x;vec3 cloth=mix(vec3(.50,.40,.30),vec3(.30,.12,.10),step(.5,fract(r*9.)));cloth=mix(cloth,vec3(.62,.60,.54),step(.6,fract(r*5.)));
      float drape=step(1.-.55*fract(r*3.7),cur);vec3 fold=cloth*(.55+.45*sin(g.x*52.+sin(g.y*3.)));wall=mix(in_*sh*.16,fold*.32,drape);
      vec3 warm=mix(vec3(1.,.58,.24),vec3(.95,.86,.70),step(.7,fract(r2*17.)));totalEmissiveRadiance+=lit*gNight*warm*mix(in_*sh*1.5,cloth*(.55+.45*sin(g.x*52.))*.5,drape)*1.9;
      wall*=1.-.5*smoothstep(.10,.0,min(e.x,e.y));glassy=1.-away*.35;rough=.05+.10*grime;tilt=vec3(hash22(id+floor(g/ (H*.99)+1.)+seed)-.5,0.)*.035;}
     bump=vec2(0.);}
   }else{wall=mix(paint*1.2,vec3(.66,.63,.56),.55)*(.78+.3*grime);if(o.y<-H.y){wall*=1.1;}}
  }else if(!blank&&o.y<-H.y&&abs(o.x)<H.x)wall*=1.-.22*vnoise(vec2(m.x*6.,1.))*smoothstep(-H.y-.8,-H.y,o.y);
  diffuseColor.rgb=wall;roughnessFactor=rough;
 }else if(vHouse.w<1.5){
  // Corrugated sheet, laid in overlapping courses down the slope.
  vec2 d=normalize(wn.xz+1e-4);float x=dot(vAir.xz,vec2(-d.y,d.x)),y=dot(vAir.xz,d)/max(wn.y,.3);vec2 sheet=vec2(floor(x/.82),floor(y/2.4));float hs=hash12(sheet+seed*51.),wave=6.2831853*x/.078,seen=1.-smoothstep(9.,34.,dist);
  float rust=smoothstep(.42,.72,fbm(vec2(x*.9,y*.35)+seed*40.)*.75+.28*h1+.10*smoothstep(.12,.0,fract(y/2.4)));Surf t=lib(${f(L.tin)},vec2(x,y)),u=lib(${f(L.rust)},vec2(x,y));
  vec3 c=paint*(t.color*2.)*(.80+.30*hs);c=mix(c,u.color*1.05,rust*(.35+.65*h2));c*=1.-.45*smoothstep(.035,.0,fract(y/2.4)*2.4)*seen;c*=.80+.20*mix(1.,.5+.5*cos(wave),seen);
  diffuseColor.rgb=c;roughnessFactor=mix(.42,.86,rust);where_=vec2(x,y);bump=vec2(sin(wave)*.62*seen+t.n.x*.3,t.n.y*.3);
 }else{Surf k=lib(${f(L.concrete)},vAir.xz);float damp=fbm(vAir.xz*.3+seed*9.);diffuseColor.rgb=mix(vec3(.42,.40,.37),paint,.18)*k.color*2.*mix(1.05,.5,smoothstep(.38,.68,damp))*k.ao;roughnessFactor=.9;where_=vAir.xz;bump=k.n;}}`)
   .replace(NORMAL,`normal=bend(normal,-vViewPosition,where_,bump);if(dot(tilt,tilt)>0.)normal=normalize(dot(tilt,tilt)>.5?(viewMatrix*vec4(tilt,0.)).xyz:normal+(viewMatrix*vec4(tilt.x,tilt.y,tilt.x,0.)).xyz);\n${NORMAL}\nif(glassy>0.){roughnessFactor=min(roughnessFactor,.12);diffuseColor.rgb*=.9;}`)
 },{POROUS:'.6'})
}
// Automotive paint: base coat with metal flakes under a glossy clear coat, reflecting the live cube around the car.
export const REFLECT=/* glsl */`uniform samplerCube gProbe;vec3 probeAt(vec3 r,float rough){return min(textureLod(gProbe,vec3(-r.x,r.yz),rough*6.).rgb,vec3(40.));}\n`
export function paintSkin(color,{flake=1,dirt=.35,vertexColors=false}={}){
 const m=new T.MeshPhysicalMaterial({color,roughness:.38,metalness:.28,clearcoat:1,clearcoatRoughness:.035,vertexColors})
 return recipe(m,'paint'+flake,s=>{
  s.uniforms.dirt=typeof dirt==='object'?dirt:{value:dirt}
  s.vertexShader='varying vec3 vBody;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBody=position;')
  s.fragmentShader='varying vec3 vBody;uniform float dirt;\n'+s.fragmentShader.replace(PARS,PARS+'\n'+REFLECT).replace(ROUGH,`${ROUGH}
 float dust=smoothstep(.62,.18,vBody.y+fbm(vBody.zx*5.+vBody.y*3.)*.22)*dirt+fbm(vBody.zx*2.3+vBody.y)*.10*dirt;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.19,.14),clamp(dust,0.,.8));roughnessFactor=mix(roughnessFactor,.9,dust);`)
   .replace(NORMAL,`{vec3 cell=floor(vBody*980.);vec2 r=hash22(cell.xy+cell.z*17.1);float seen=1.-smoothstep(.8,3.2,length(vViewPosition));vec3 fl=normalize(normal+(vec3(r,hash12(cell.yz+cell.x))-.5)*.40*seen);normal=normalize(mix(normal,fl,${(.55*flake).toFixed(2)}));}\n${NORMAL}`)
   .replace(END,`${END}
 #ifdef USE_CLEARCOAT
 if(gProbeOn>.5){vec3 r=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);float dusty=clamp(dust*1.6,0.,1.);clearcoatSpecularIndirect=probeAt(r,.05+dusty*.7)*(.04+.96*pow(1.-saturate(dot(geometryClearcoatNormal,geometryViewDir)),5.))*(1.-dusty*.7);}
 #endif`)
 },{SNOWPROOF:'.55'})
}
export function glassSkin(tint=0x0b1114){
 const m=new T.MeshStandardMaterial({color:tint,roughness:.045,metalness:0,transparent:true,opacity:.62})
 return recipe(m,'glass',s=>{s.fragmentShader=s.fragmentShader.replace(PARS,PARS+'\n'+REFLECT).replace(END,`${END}
 if(gProbeOn>.5){float F=.04+.96*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);reflectedLight.indirectSpecular=probeAt(inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),.04)*F;}
//CABIN`).replace('#include <opaque_fragment>','diffuseColor.a=clamp(diffuseColor.a+max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))*.5,0.,1.);\n#include <opaque_fragment>')},{SNOWPROOF:'.9'})
}
export function signSkin(map,side){
 const m=new T.MeshStandardMaterial({map,side,roughness:.5,emissiveMap:map,emissive:0xffffff})
 return recipe(m,'sign',s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.55*gNight;diffuseColor.rgb*=.82+.25*fbm(vAir.xz*3.+vAir.y*5.);')},{SNOWPROOF:'1.'})
}
export function relieved(m,q){if(q.pom)m.defines={...m.defines,RELIEF:1},m.userData.key+='R';return m}
// Everything the modelling code built with simple materials, given scanned finishes.
const done=new WeakMap()
export function upgrade(m){
 if(!m||m.isShaderMaterial||m.userData.key||m.isLineBasicMaterial||m.isPointsMaterial)return m
 if(done.has(m))return done.get(m)
 let o=m
 if(m.isMeshLambertMaterial){o=surface(new T.MeshStandardMaterial({color:m.color,vertexColors:m.vertexColors,side:m.side,emissive:m.emissive,transparent:m.transparent,opacity:m.opacity}));if(m.emissive.getHex()===0x15130f)o.emissive.set(0)}
 else if(m.isMeshBasicMaterial&&m.map&&!m.transparent&&m.map.isCanvasTexture)o=signSkin(m.map,m.side)
 else if(m.isMeshBasicMaterial&&m.map&&!m.transparent)o=recipe(new T.MeshStandardMaterial({map:m.map,side:m.side,roughness:.6}),'photo')
 o.userData.from=m;done.set(m,o);return o
}
