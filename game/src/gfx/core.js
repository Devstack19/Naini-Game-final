// Shared look of every surface: cascaded soft sun shadows, street and head lamps, aerial perspective with
// height fog, rain and snow on open surfaces. Installed once by patching three's shader chunks, so meshes
// built anywhere in the game pick it up without their own shader code.
import * as T from 'three'
const v3=(x=0,y=0,z=0)=>({value:new T.Vector3(x,y,z)}),n=x=>({value:x})
export const LAMPS=12
// One object per uniform, shared by all programs and written once per frame.
export const U={
 gTime:n(0),gFrame:n(0),gSun:v3(0,1,0),gSunColor:v3(1,1,1),gHaze:v3(.6,.7,.85),gGlow:v3(1,.8,.6),
 gAir:v3(6e-6,1.3e-5,3e-5),gFog:{value:new T.Vector4(.0002,.012,0,0)}, // density, falloff per metre, base height, uniform mist
 gWet:n(0),gPool:n(0),gSnow:n(0),gWind:v3(.8,.4,.3),gEnv:n(1),gCloud:n(0),gNight:n(0),
 gCover:{value:null},gCoverBox:{value:new T.Vector4(0,0,60,0)},gCoverTop:n(1e4),
 gMirror:{value:null},gMirrorMatrix:{value:new T.Matrix4()},gMirrorPlane:{value:new T.Vector4(0,1,0,0)},gMirrorOn:n(0),
 gLampPos:{value:Array.from({length:LAMPS},()=>new T.Vector4())},gLampColor:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,0,0,0))},gLampDir:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,-1,0,-2))},
 gLibColor:{value:null},gLibNormal:{value:null},gLibHeight:{value:null},gProbe:{value:null},gProbeOn:n(0),gJitter:{value:new T.Vector2()},
 // The furnished room around the player: where it is, its light grid and the pictures of the light on its walls (roomlight.js).
 gRoomOn:n(0),gRoomGlow:n(1),gRoomAt:{value:new T.Vector4()},gRoomTurn:{value:new T.Vector2(1,0)},gRoomSize:v3(1,1,1),gRoomN:v3(1,1,1),gRoomTop:n(0),gRoomDay:v3(),gRoomLamp:v3(),gRoomVol:{value:null},gRoomDay_:{value:null},gRoomLamp_:{value:null},
 gFeet:{value:Array.from({length:6},()=>new T.Vector4(0,-1e4,0,0))}
}
export const NOISE=/* glsl */`
float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float ign(vec2 p,float f){return fract(52.9829189*fract(dot(p+5.588238*mod(f,16.),vec2(.06711056,.00583715))));}
`
// Air between the eye and a point: blue scatter, mist and a warm glow towards the sun.
export const AIR=/* glsl */`
uniform vec3 gSun,gSunColor,gHaze,gGlow,gAir;uniform vec4 gFog;
float fogDepth(vec3 from,vec3 ray,float d){float k=gFog.y*ray.y*d,h=gFog.x*exp(-gFog.y*max(from.y-gFog.z,-40.));return h*d*(abs(k)>1e-3?(1.-exp(-k))/k:1.)+gFog.w*d;}
vec3 airLight(vec3 ray){float m=max(dot(ray,gSun),0.);return gHaze*(1.-.18*clamp(ray.y*2.,0.,1.))+gGlow*(.16*pow(m,4.)+.55*pow(m,40.));}
vec3 throughAir(vec3 c,vec3 from,vec3 to){vec3 r=to-from;float d=length(r);r/=max(d,1e-3);float f=fogDepth(from,r,d);vec3 e=exp(-gAir*d-f);return c*e+airLight(r)*(1.-e);}
`
const EXTRA=/* glsl */`
#ifndef CORE_PARS
#define CORE_PARS
uniform float gTime,gFrame,gWet,gPool,gSnow,gCloud,gNight,gMirrorOn,gCoverTop,gProbeOn;uniform vec3 gWind;uniform vec4 gCoverBox,gMirrorPlane;uniform sampler2D gCover;
uniform float gRoomOn,gRoomTop,gRoomGlow;uniform vec4 gRoomAt;uniform vec2 gRoomTurn;uniform vec3 gRoomSize,gRoomN;uniform highp sampler3D gRoomVol;
// Where a point lies in the room (0 to 1 along the front, up, and inwards) and how surely it is inside.
vec3 inRoom(vec3 p){vec3 d=p-gRoomAt.xyz;return vec3(dot(d.xz,vec2(gRoomTurn.x,-gRoomTurn.y))/gRoomSize.x+.5,d.y/gRoomSize.y,dot(d.xz,-gRoomTurn.yx)/gRoomSize.z);}
float roomed(vec3 q){vec3 e=min(q,1.-q)*gRoomSize;return gRoomOn*smoothstep(-.16,-.02,min(e.x,min(e.y,e.z)));}
vec3 volume_(vec3 q,float face){vec3 c=texture(gRoomVol,vec3(q.xy,(face+clamp(q.z,.5/gRoomN.z,1.-.5/gRoomN.z))/6.)).rgb;return c*c;}
// Read half a step out from the surface: a point of the grid just inside a mattress or a cupboard is dark and would show as a stain.
vec3 roomLight(vec3 q,vec3 w){vec3 a=vec3(dot(w.xz,vec2(gRoomTurn.x,-gRoomTurn.y)),w.y,dot(w.xz,-gRoomTurn.yx)),k=a*a;q+=a*.2/gRoomSize;return (volume_(q,a.x>0.?0.:1.)*k.x+volume_(q,a.y>0.?2.:3.)*k.y+volume_(q,a.z>0.?4.:5.)*k.z)*gRoomTop*3.14159;}
${NOISE}
// 1 under open sky, 0 beneath a roof, from a depth map drawn from straight above the player.
float dry_(vec2 uv,float y){return 1.-smoothstep(.25,.7,gCoverTop-texture2D(gCover,uv).r*400.-y);}
float openSky(vec3 p){vec2 q=(p.xz-gCoverBox.xy)/gCoverBox.z*.5+.5;if(gCoverBox.w<.5||any(lessThan(q,vec2(.004)))||any(greaterThan(q,vec2(.996))))return 1.;vec2 s=vec2(q.x,1.-q.y)*512.-.5,f=smoothstep(0.,1.,fract(s)),b=(floor(s)+.5)/512.,e=vec2(1./512.,0.);return mix(mix(dry_(b,p.y),dry_(b+e.xy,p.y),f.x),mix(dry_(b+e.yx,p.y),dry_(b+e.xx,p.y),f.x),f.y);}
#endif
`
const SHADOW=/* glsl */`
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
float shadowTap(sampler2D m,vec2 uv,float z){return step(z,unpackRGBAToDepth(texture2D(m,uv)));}
// Contact-hardening filter: the further the blocker, the wider the penumbra. range is the light depth in metres, span the map width.
float shadowSoft(sampler2D m,vec3 c,float texel,float range,float span,float turn){
 float sum=0.,hits=0.;vec2 rot=vec2(cos(turn),sin(turn));mat2 R=mat2(rot.x,rot.y,-rot.y,rot.x);
 #if SHADOW_TAPS>4
 for(int i=0;i<5;i++){float r=sqrt((float(i)+.5)/5.),a=float(i)*2.399963;float d=unpackRGBAToDepth(texture2D(m,c.xy+R*vec2(cos(a),sin(a))*r*texel*7.));if(d<c.z){sum+=d;hits++;}}
 if(hits<.5)return 1.;
 float gap=max(0.,c.z-sum/hits)*range,w=clamp(gap*.018/span,texel*.8,texel*9.);
 #else
 float w=texel*1.2;
 #endif
 sum=0.;for(int i=0;i<SHADOW_TAPS;i++){float r=sqrt((float(i)+.5)/float(SHADOW_TAPS)),a=float(i)*2.399963;sum+=shadowTap(m,c.xy+R*vec2(cos(a),sin(a))*r*w,c.z);}
 return sum/float(SHADOW_TAPS);
}
uniform vec4 gCascade[4]; // span in metres, depth range, blend width, unused
#define CASCADE(i) {vec3 c=vDirectionalShadowCoord[i].xyz;vec2 e=min(c.xy,1.-c.xy);float k=clamp(min(e.x,e.y)/.06,0.,1.);if(k>0.&&c.z<1.&&left>0.){c.z+=directionalLightShadows[i].shadowBias;float s=shadowSoft(directionalShadowMap[i],c,1./directionalLightShadows[i].shadowMapSize.x,gCascade[i].y,gCascade[i].x,turn);lit+=left*k*s;left*=1.-k;}}
float sunShadow(){
 float lit=0.,left=1.,turn=ign(gl_FragCoord.xy,gFrame)*6.2831853;
 CASCADE(0)
 #if NUM_DIR_LIGHT_SHADOWS>1
 CASCADE(1)
 #endif
 #if NUM_DIR_LIGHT_SHADOWS>2
 CASCADE(2)
 #endif
 #if NUM_DIR_LIGHT_SHADOWS>3
 CASCADE(3)
 #endif
 return lit+left;
}
#endif
`
export function install({taps=12,lights=9}={}){
 const C=T.ShaderChunk,swap=(k,a,b)=>{if(!C[k].includes(a))throw Error('shader chunk '+k+' changed');C[k]=C[k].replace(a,b)}
 C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vAir;\n#endif\n'
 C.fog_vertex='#ifdef USE_FOG\nvAir=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);\n#endif\n'
 C.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vAir;\n'+AIR+EXTRA+'#endif\n'
 C.fog_fragment=`#ifdef USE_FOG
 #ifdef ADDITIVE
 {vec3 r=vAir-cameraPosition;float d=length(r);gl_FragColor.rgb*=exp(-gAir*d-fogDepth(cameraPosition,r/d,d));}
 #else
 gl_FragColor.rgb=throughAir(gl_FragColor.rgb,cameraPosition,vAir);
 #endif
 #endif`
 C.shadowmap_pars_fragment=EXTRA+C.shadowmap_pars_fragment+`\n#define SHADOW_TAPS ${taps}\n`+SHADOW
 // Sun, moon and lamps. Directional lights after the first exist only to own a shadow cascade.
 const body=C.lights_fragment_begin,start=body.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),end=body.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )')
 if(start<0||end<0)throw Error('lights_fragment_begin changed')
 C.lights_fragment_begin=body.slice(0,start)+`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 {DirectionalLight sunLight=directionalLights[0];getDirectionalLightInfo(sunLight,directLight);float facing=dot(geometryNormal,directLight.direction);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
 if(receiveShadow&&(facing>0.||SOFT_BACK))directLight.color*=sunShadow();
 #endif
 #ifdef USE_FOG
 {vec2 q=(vAir.xz+gSun.xz/max(gSun.y,.12)*(900.-vAir.y))*.00055+gTime*.0016*gWind.xy;float c=fbm(q);directLight.color*=1.-.82*gCloud*smoothstep(.62-.34*gCloud,.80-.2*gCloud,c);}
 #endif
 #ifdef TRANSLUCENT
 {float back=max(dot(-geometryNormal,directLight.direction),0.)*.7+pow(max(dot(-geometryViewDir,directLight.direction),0.),6.)*1.2;reflectedLight.directDiffuse+=directLight.color*back*TRANSLUCENT*BRDF_Lambert(material.diffuseColor*vec3(1.25,1.35,.55));}
 #endif
 #ifdef SKIN
 {float w=saturate((facing+.35)/1.35);reflectedLight.directDiffuse+=directLight.color*(SKIN)*max(0.,w*w-max(facing,0.))*BRDF_Lambert(material.diffuseColor*vec3(1.1,.38,.24));}
 #endif
 RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );}
 #ifdef USE_FOG
 if(gNight>.004)for(int i=0;i<${lights};i++){
  vec4 p=gLampPos[i],q=gLampColor[i];if(q.w<=0.)continue;
  vec3 l=p.xyz-vAir;float d=length(l);if(d>q.w)continue;l/=d;
  float a=1.-pow(d/q.w,4.),cone=smoothstep(gLampDir[i].w,gLampDir[i].w+p.w,dot(-l,gLampDir[i].xyz));
  directLight.direction=normalize((viewMatrix*vec4(l,0.)).xyz);directLight.color=q.rgb*a*a*cone*gNight/(d*d+(gLampDir[i].w>.5?26.:.35));directLight.visible=true;
  // Light thrown back up by the lit ground, so nothing beside a lamp is ever quite black.
  reflectedLight.indirectDiffuse+=directLight.color*vec3(1.,.93,.82)*(.15-.09*dot(geometryNormal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz))*BRDF_Lambert(material.diffuseColor)*3.14159*.55;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
 }
 #endif
#endif
`+body.slice(end)
 C.lights_pars_begin+=`\nuniform vec4 gLampPos[${LAMPS}],gLampColor[${LAMPS}],gLampDir[${LAMPS}];
#ifdef THIN
#define SOFT_BACK true
#else
#define SOFT_BACK false
#endif
`
 for(const k of ['getIBLIrradiance','getIBLRadiance'])swap('envmap_physical_pars_fragment',k==='getIBLIrradiance'?'return PI * envMapColor.rgb * envMapIntensity;':'return envMapColor.rgb * envMapIntensity;',k==='getIBLIrradiance'?'return PI * envMapColor.rgb * envMapIntensity * gEnv;':'return envMapColor.rgb * envMapIntensity * gEnv * mix(1.,.45,smoothstep(.1,-.35,reflectVec.y)*(1.-roughness));')
 C.envmap_physical_pars_fragment='uniform float gEnv;\n'+C.envmap_physical_pars_fragment
 // Inside a furnished room the sky's light is replaced by the light worked out for that room.
 swap('lights_fragment_maps','iblIrradiance += getIBLIrradiance( geometryNormal );',`iblIrradiance+=getIBLIrradiance(geometryNormal);
 #ifdef USE_FOG
 vec3 roomQ=inRoom(vAir),roomW=inverseTransformDirection(geometryNormal,viewMatrix);float roomK=roomed(roomQ);
 if(roomK>0.){vec3 e=roomLight(roomQ+vec3(dot(roomW.xz,vec2(gRoomTurn.x,-gRoomTurn.y)),roomW.y,dot(roomW.xz,-gRoomTurn.yx))*.10/gRoomSize,roomW);
  #ifdef ROOMMAP
  ROOMMAP
  #endif
  iblIrradiance=mix(iblIrradiance,e,roomK);}
 #endif`)
 swap('lights_fragment_maps','radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',`radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
 #if defined(USE_FOG)&&defined(RE_IndirectDiffuse)
 if(roomK>0.){vec3 r=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),e=roomLight(roomQ,r)*.3183;
  #ifdef ROOMSHINE
  ROOMSHINE
  #endif
  radiance=mix(radiance,e,roomK);}
 #endif`)
 // Rain and snow on every lit surface that faces the sky.
 C.normal_fragment_maps+=`
#if defined(USE_FOG)&&defined(STANDARD)&&!defined(SHELTERED)
 if(gWet+gSnow>.003){
  vec3 up=inverseTransformDirection(normal,viewMatrix),flatUp=inverseTransformDirection(nonPerturbedNormal,viewMatrix);float open=openSky(vAir+flatUp*.05);
  #ifdef POROUS
  float soak=POROUS;
  #else
  float soak=.45;
  #endif
  float w=gWet*open*(.45+.55*smoothstep(-.2,.6,up.y));
  diffuseColor.rgb*=1.-.52*soak*w;
  #ifdef THIN
  roughnessFactor=mix(roughnessFactor,.52,w*.8); // a wet blade is too narrow and too bent to be a mirror
  #else
  roughnessFactor=mix(roughnessFactor,min(roughnessFactor,mix(.12,.70,soak*soak)),w*.85);
  #endif
  float patchy=vnoise(vAir.xz*.9)*.5+vnoise(vAir.xz*5.7)*.25+vnoise(vAir.xz*.13)*.25,lie=smoothstep(.62,.86,up.y*.75+flatUp.y*.25+(patchy-.5)*.35)*open*smoothstep(1.-gSnow,1.25-gSnow,patchy+.42)*smoothstep(0.,.10,gSnow);
  #ifdef SNOWPROOF
  lie*=1.-SNOWPROOF;
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.86+.14*patchy),lie);roughnessFactor=mix(roughnessFactor,.72,lie);metalnessFactor*=1.-lie;
  normal=normalize(mix(normal,nonPerturbedNormal,lie*.7));
 }
#endif
`
 // Materials with no shader of their own still need the shared uniforms.
 T.Material.prototype.onBeforeCompile=function(s){Object.assign(s.uniforms,U)}
 T.Material.prototype.customProgramCacheKey=function(){return this.userData.key||this.onBeforeCompile.toString()}
}
// Attach a surface recipe to a material. `patch` edits the shader after the shared uniforms are in place.
export function recipe(m,key,patch,defines){
 if(defines)m.defines={...(m.defines||{}),...defines}
 m.userData.key=key+JSON.stringify(m.defines||{})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);patch?.(s)}
 return m
}
// Sun shadow cascades: tight squares around the point of interest, snapped to texels so edges do not crawl.
export function cascades(scene,sun,q){
 const spans=q.cascades===1?[70]:q.cascades===2?[26,130]:q.cascades===3?[18,70,300]:[14,48,170,620],lights=[sun]
 for(let i=1;i<spans.length;i++){const l=new T.DirectionalLight(0xffffff,1e-6);scene.add(l,l.target);lights.push(l)}
 U.gCascade={value:Array.from({length:4},(_,i)=>new T.Vector4(spans[i]||1,1,0,0))}
 lights.forEach((l,i)=>{const d=spans[i],c=l.shadow.camera;l.castShadow=true;Object.assign(c,{left:-d/2,right:d/2,top:d/2,bottom:-d/2,near:1,far:i<2?420:1400});l.shadow.mapSize.set(q.shadow,q.shadow);l.shadow.bias=-.00004*(1+i);l.shadow.normalBias=.012+d/q.shadow*1.1;l.shadow.autoUpdate=false;U.gCascade.value[i].y=c.far-c.near;c.updateProjectionMatrix()})
 const right=new T.Vector3(),up=new T.Vector3(),centre=new T.Vector3(),dir=new T.Vector3();let frame=0
 return {lights,spans,
  update(focus,eye,look,force=false){
   frame++;dir.copy(U.gSun.value);right.set(0,1,0).cross(dir).normalize();up.copy(dir).cross(right)
   lights.forEach((l,i)=>{
    // Near cascades follow every frame. Wide ones take turns, which is invisible at their texel size.
    if(!force&&i>1&&(frame+i)%(i===2?3:7))return
    const d=spans[i],texel=d/q.shadow;centre.copy(i?eye:focus).addScaledVector(look,i?d*.30:d*.12)
    const a=Math.round(centre.dot(right)/texel)*texel,b=Math.round(centre.dot(up)/texel)*texel,c=centre.dot(dir)
    centre.set(0,0,0).addScaledVector(right,a).addScaledVector(up,b).addScaledVector(dir,c)
    l.target.position.copy(centre);l.position.copy(centre).addScaledVector(dir,i<2?230:760);l.target.updateMatrixWorld();l.updateMatrixWorld();l.shadow.needsUpdate=true
   })
  }}
}
