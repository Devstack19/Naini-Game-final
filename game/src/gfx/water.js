// Naini Lake: planar reflection, wind waves, a simulated ripple field around the player, shallow banks,
// foam at the edge, rain rings and the long glitter path of a low sun.
import * as T from 'three'
import {U,NOISE,AIR} from './core.js'
import {RINGS} from './skins.js'
export function shoreField(shore,size=512){
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const [x,z] of shore){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),X=x=>(x-x0+20)/(x1-x0+40)*size,Z=z=>(z-z0+20)/(z1-z0+40)*size
 g.fillStyle='#fff';g.fillRect(0,0,size,size);g.filter='blur(5px)';g.fillStyle='#000';g.beginPath();for(const p of shore)g.lineTo(X(p[0]),Z(p[1]));g.fill();g.filter='none'
 const t=new T.CanvasTexture(c);t.flipY=false;return {t,box:new T.Vector4(x0-20,z0-20,x1-x0+40,z1-z0+40)}
}
export function createWater(renderer,scene,shore,q){
 const N=256,SPAN=46,rt=[0,1,2].map(()=>new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false}))
 const tri=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),stage=new T.Scene()
 // Wave equation on a square that follows the player: height in r, previous height in g.
 const sim=new T.ShaderMaterial({uniforms:{tIn:{value:null},shift:{value:new T.Vector2()},drops:{value:Array.from({length:8},()=>new T.Vector4())}},vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUv;uniform sampler2D tIn;uniform vec2 shift;uniform vec4 drops[8];void main(){vec2 uv=vUv+shift,e=vec2(1./${N}.,0.);vec4 c=texture2D(tIn,uv);float n=texture2D(tIn,uv+e).r+texture2D(tIn,uv-e).r+texture2D(tIn,uv+e.yx).r+texture2D(tIn,uv-e.yx).r;float h=(n*.5-c.g)*.984;h=mix(h,n*.25,.06);for(int i=0;i<8;i++){vec2 d=(vUv-drops[i].xy)*${SPAN}.;h+=drops[i].w*exp(-dot(d,d)/max(drops[i].z,.01));}vec2 k=smoothstep(vec2(0.),vec2(.06),vUv)*smoothstep(vec2(0.),vec2(.06),1.-vUv);if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))h=0.;gl_FragColor=vec4(clamp(h,-1.2,1.2)*k.x*k.y,c.r,0.,1.);}`,depthTest:false,depthWrite:false})
 const quad=new T.Mesh(tri,sim);quad.frustumCulled=false;stage.add(quad)
 const field=shoreField(shore),u={tShore:{value:field.t},shoreBox:{value:field.box},tRipple:{value:rt[0].texture},rippleBox:{value:new T.Vector4(0,0,SPAN,0)},level:{value:-.095},envMap:{value:null}}
 const m=new T.ShaderMaterial({uniforms:Object.assign({},U,u),vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v;uniform sampler2D tShore,tRipple,gMirror,gCover,envMap;uniform vec4 shoreBox,rippleBox,gCoverBox,gLampPos[12],gLampColor[12];uniform mat4 gMirrorMatrix;uniform float gTime,gWet,gNight,gMirrorOn,gCloud,gSnow;uniform vec3 gWind;
${NOISE}${AIR}${RINGS}
vec2 slope(vec2 p,float t,float s){vec2 e=vec2(.35/s,0.);float h=vnoise(p*s+t),x=vnoise((p+e)*s+t),z=vnoise((p+e.yx)*s+t);return vec2(h-x,h-z);}
vec3 skyAt(vec3 r){return texture2D(envMap,vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(r.y,0.,1.))*.31830989+.5)).rgb;}
void main(){
 vec3 ray=v-cameraPosition;float d=length(ray);ray/=d;float bank=texture2D(tShore,(v.xz-shoreBox.xy)/shoreBox.zw).r;
 float w=gWind.z,near_=1./(1.+d*.02),gust=.35+.65*smoothstep(.3,.75,vnoise(v.xz*.008+gTime*.03*gWind.xy))*(.5+w);
 vec2 dir=normalize(gWind.xy+vec2(.01)),n=vec2(0.);
 n+=slope(v.xz-dir*gTime*.55,gTime*.10,.42)*.20;n+=slope(v.xz*mat2(.8,.6,-.6,.8)-dir*gTime*.9,0.,1.25)*.16*near_;n+=slope(v.xz-dir*gTime*1.3,gTime*.2,3.6)*.12*near_*near_;n+=slope(v.xz*mat2(.6,-.8,.8,.6)+gTime*.4,0.,9.)*.05*near_*near_*near_;n*=gust*(.35+1.1*w);
 vec2 q=(v.xz-rippleBox.xy)/rippleBox.z+.5;if(rippleBox.w>.5&&all(greaterThan(q,vec2(.02)))&&all(lessThan(q,vec2(.98)))){vec2 e=vec2(1./${N}.,0.);n+=vec2(texture2D(tRipple,q-e).r-texture2D(tRipple,q+e).r,texture2D(tRipple,q-e.yx).r-texture2D(tRipple,q+e.yx).r)*1.7;}
 if(gWet>.05&&d<60.)n+=rings(v.xz,gTime,gWet*.7)*.16*(1.-d/60.);
 vec3 N=normalize(vec3(n.x,1.,n.y));float nv=max(dot(-ray,N),.02),F=.02+.98*pow(1.-nv,5.);F*=1.-.25*clamp(length(n)*4.,0.,1.);
 vec3 r=reflect(ray,N);r.y=abs(r.y)+.004;vec3 ref=skyAt(normalize(r));
 if(gMirrorOn<.5)ref=mix(ref,(gSunColor*.016*max(gSun.y,0.)+gHaze*.055)*vec3(.80,1.,.70)*(.35+1.3*vnoise(r.xz/max(length(r.xz),.01)*14.+r.y*9.)),.90*smoothstep(.46,.14,r.y)); // wooded slopes, without the mirror pass
 if(gMirrorOn>.5&&gMirrorPlane_()){vec4 c=gMirrorMatrix*vec4(v,1.);vec2 uv=c.xy/c.w+n*vec2(.22,.42)*clamp(18./d,.22,1.);vec2 k=smoothstep(vec2(-.06),vec2(.0),uv)*smoothstep(vec2(-.06),vec2(.0),1.-uv);float rough=clamp(length(fwidth(v.xz))*.35+w*.6,0.,3.);ref=mix(ref,min(textureLod(gMirror,clamp(uv,.002,.998),rough).rgb,vec3(20.)),k.x*k.y);}
 // Green water: the lake is deep and full of algae, with paler shallows along the wall.
 float shallow=smoothstep(.02,.5,bank);vec3 light=gSunColor*max(gSun.y,0.)*.32+gHaze*.85;vec3 body=mix(vec3(.014,.030,.024),vec3(.080,.095,.055),shallow)*light*1.25;
 // Near the wall the bed shows through: stones and weed, bent by the ripples, fading with depth, with threads of sunlight on them.
 if(shallow>.02&&d<90.){float deep=mix(3.2,.42,shallow*shallow);vec2 b=v.xz+ray.xz/max(-ray.y,.25)*deep*.75+n*deep*1.2;float st=vnoise(b*2.3),pebble=vnoise(b*7.1)*.6+vnoise(b*17.)*.4;vec3 bed=mix(vec3(.070,.064,.044),vec3(.135,.125,.090),smoothstep(.25,.85,pebble))*(.7+.5*st);bed=mix(bed,vec3(.030,.046,.016),smoothstep(.40,.85,vnoise(b*.8+3.)));float ca=1.-abs(vnoise(b*2.6+gTime*.35)+vnoise(b*2.2-gTime*.29+7.)-1.)*2.6;bed*=1.+.75*pow(clamp(ca,0.,1.),3.)*max(gSun.y,0.)*step(.01,gSunColor.r);
  vec3 soak=exp(-deep*vec3(1.55,.82,1.15)*(1.+1./max(-ray.y,.25))*.7);body=mix(body,bed*light*1.15,soak*smoothstep(90.,40.,d));}
 float scatter=pow(max(dot(ray,-normalize(gSun+N*.4)),0.),4.);body+=vec3(.02,.09,.06)*gSunColor*scatter*.15;
 vec3 c=mix(body,ref,F);
 vec3 h=normalize(gSun-ray);float a2=.0016+.010*w+d*2.2e-6,nh=max(dot(N,h),0.),g=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));c+=gSunColor*min(g,900.)*F*.22*smoothstep(0.,.05,gSun.y);
 if(gNight>.02)for(int i=0;i<12;i++){vec4 l=gLampColor[i];if(l.w<=0.)continue;vec3 L=gLampPos[i].xyz-v;float D=length(L);L/=D;vec3 H=normalize(L-ray);float nh2=max(dot(N,H),0.),b=.004+.02*w;c+=l.rgb*gNight/(D*D+1.)*b/(3.14159*pow(nh2*nh2*(b-1.)+1.,2.))*F*.6;}
 float lap=smoothstep(.455,.52,bank+.05*sin(gTime*1.1+vnoise(v.xz*.6)*7.)+.06*(vnoise(v.xz*2.2+gTime*.2)-.5));float foam=lap*smoothstep(.45,.75,fbm(v.xz*9.+dir*gTime*.4))*.16*(.15+w);c=mix(c,light*.75,foam);
 gl_FragColor=vec4(throughAir(c,cameraPosition,v),1.);}`.replace('void main(){\n vec3 ray','uniform vec4 gMirrorPlane;bool gMirrorPlane_(){return gMirrorPlane.y>.9999&&abs(gMirrorPlane.w-.095)<.02;}\nvoid main(){\n vec3 ray')})
 m.userData.key='lake'
 // From the peaks, 3 km off, the depth buffer cannot tell the surface from the bed a metre below it. Six steps settle it, and are a hair up close.
 m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-6
 const o=new T.Mesh(new T.ShapeGeometry(new T.Shape(shore.map(([x,z])=>new T.Vector2(x,-z)))),m);o.rotation.x=-Math.PI/2;o.position.y=-.095;o.layers.set(0);scene.add(o)
 let which=0,drops=[],cx=0,cz=0,acc=0,idle=0
 return {mesh:o,uniforms:u,level:-.095,
  splash(x,z,power,size=.12){drops.push([x,z,size,power]);idle=0},
  update(dt,p,pano){
   u.envMap.value=pano;idle+=dt;const active=idle<12;u.rippleBox.value.w=active?1:0;if(!active)return
   acc=Math.min(acc+dt,.05);const old=renderer.getRenderTarget()
   while(acc>=1/60){acc-=1/60;const step=SPAN/N,x=Math.round(p.x/step)*step,z=Math.round(p.z/step)*step;sim.uniforms.shift.value.set((x-cx)/SPAN,(z-cz)/SPAN);cx=x;cz=z
    sim.uniforms.drops.value.forEach((v,i)=>{const d=drops[i];if(d)v.set((d[0]-x)/SPAN+.5,(d[1]-z)/SPAN+.5,d[2],d[3]);else v.w=0});drops.length=0
    sim.uniforms.tIn.value=rt[which].texture;which^=1;renderer.setRenderTarget(rt[which]);renderer.render(stage,cam)}
   renderer.setRenderTarget(old);u.tRipple.value=rt[which].texture;u.rippleBox.value.set(cx,cz,SPAN,1)
  }}
}
