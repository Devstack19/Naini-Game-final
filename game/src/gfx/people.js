// Skinned people. Clips are stored once, relative to a shared rest pose, and played on every figure by a small
// animator: speed-matched gaits, one-shot moves, layered aiming, two-bone reach for wheels, handlebars and uneven
// ground, and a jointed ragdoll that blends back into getting up.
import * as T from 'three'
import {createActs,GRIP} from './acts.js'
import {U,recipe} from './core.js'
const {sin,cos,abs,min,max,hypot,PI,atan2,floor,sqrt,exp,acos}=Math,clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),fly=new Set()
export const NAMED={dev:'dev',meera:'meera',kabir:'kabir',arjun:'arjun',arjun_tee:'arjun_tee',arjun_down:'arjun_down',arjun_rain:'arjun_rain',hero_coat:'hero_coat',hero_vest:'hero_vest',savitri:'aunt',leela:'leela',tara:'tara',guest:'visitor',hero:'hero',police:'police',policewoman:'policewoman',boatman:'boatman',singh:'singh',lhamo:'lhamo',ayaan:'hero',kamla:'aunt',bunty:'youth',govind:'porter',nandini:'nisha',imran:'boatman',priya:'didi',caller:'aunt'},WOMEN=new Set(['meera','leela','tara','aunt','lhamo','nisha','didi','policewoman'])
// Who fills the streets, and the winter wool, down and cotton they may be wearing: outer, second and leg colours.
const STREET=['nisha','elder','rohan','aunt','boatman','didi','visitor','singh','youth','leela','porter','tara','lhamo','rohan','didi','visitor','kabir','nisha','dev','aunt','youth','meera'],HOLD=new Set(['police','policewoman','hero','arjun','arjun_tee','arjun_down','arjun_rain','hero_coat','hero_vest'])
const COAT=[0x23303f,0x5a2326,0x2f4a40,0x6b5836,0x37394f,0x7a4a30,0x2c2c2e,0x6e2f48,0x2a5564,0x8c8474,0x3f4a2c,0x9a5a2a,0x4c2b4e,0x1f4f6e],SILK=[0x8a2434,0x1f5a66,0x6a3b86,0xb0702a,0x2f6b45,0xa83a62,0x2c3f86,0x93502e,0x5b6a2a,0x7c2050],WOOL=[0x5b2a2c,0x6b5a2e,0x3d3f5e,0x4b4a48,0x74304a,0xa89a80,0x2f4a44,0x8a6a4a,0x2b2f38],LEGS=[0x2c3e5a,0x3b4f6c,0x23262c,0x4a4a4c,0x55493a,0x2a3340,0x6a6252],PALE=[0xd8ccb0,0xe6e0d4,0xc9b48a,0xb9c0b4,0xd9b7a8]
const DRESS=new Set(['meera','leela','aunt','didi'])
function outfit(name,n){const p=l=>l[floor(((sin(n*12.9898+l.length*78.233+l[0]%97)*43758.5453)%1+1)%1*l.length)];return DRESS.has(name)?[p(SILK),p(WOOL),name==='aunt'?p(SILK):p(PALE)]:[p(COAT),p(WOOL),p(LEGS)]}
export async function loadCast(stage,renderer){
 const [info,raw]=await Promise.all([fetch('cast.json').then(r=>r.json()),fetch('cast.bin').then(r=>r.arrayBuffer())]),q=stage.q,small=q.name==='low'||q.name==='medium'
 const names=info.bones,N=names.length,parent=info.parents,ix=Object.fromEntries(names.map((n,i)=>[n,i])),view=new DataView(raw),figures={}
 const end=names.map((_,i)=>{let e=i+1;while(e<N){let p=parent[e];while(p>i)p=parent[p];if(p!==i)break;e++}return e}) // subtrees are contiguous
 const fingers=names.map(n=>/thumb|index|middle|ring|pinky/.test(n)),upper=names.map((n,i)=>/spine_02|spine_03|neck|head|clavicle|arm|hand/.test(n)||fingers[i])
 for(const [k,c] of Object.entries(info.clips))c.data=new Int16Array(raw,c.o,c.n*(3+N*3)),c.name=k
 function texture(url,srgb){
  const t=new T.Texture();t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=small?2:8;t.image={width:1,height:1,data:null}
  fetch(url).then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none',...(small?{resizeWidth:srgb?1024:512,resizeHeight:srgb?1024:512,resizeQuality:'high'}:{})})).then(i=>{t.image=i;t.needsUpdate=true;t.userData.ready=true},e=>{t.userData.ready=true;console.error('picture '+url,e)});return t
 }
 function mesh(l,bare){
  const [o,n]=l.v,g=new T.BufferGeometry(),p=new Float32Array(n*3),nn=new Int8Array(n*4),uv=new Uint16Array(n*2),j=new Uint8Array(n*4),w=new Uint8Array(n*4),part=new Float32Array(n)
  for(let i=0;i<n;i++){const a=o+i*24;for(let k=0;k<3;k++)p[i*3+k]=view.getInt16(a+k*2,true)/16000;part[i]=view.getInt16(a+6,true);for(let k=0;k<3;k++)nn[i*4+k]=view.getInt8(a+8+k);uv[i*2]=view.getUint16(a+12,true);uv[i*2+1]=view.getUint16(a+14,true);for(let k=0;k<4;k++){j[i*4+k]=view.getUint8(a+16+k);w[i*4+k]=view.getUint8(a+20+k)}}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(j,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4,true));g.setAttribute('part',new T.BufferAttribute(part,1))
  g.setIndex(new T.BufferAttribute(l.i[2]===2?new Uint16Array(raw,l.i[0],l.i[1]):new Uint32Array(raw,l.i[0],l.i[1]),1));if(bare){const a=g.index.array,b=[];for(let i=0;i<a.length;i+=3)if(part[a[i]]!==6)b.push(a[i],a[i+1],a[i+2]);g.setIndex(b)}g.boundingSphere=new T.Sphere(V(0,.9,0),1.7);return g
 }
 const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
 const name_=n=>1/(n.startsWith('meera')?.0105:n.startsWith('kabir')?.0190:.0148) // how light their own hair is
 function material(f,wear){
  const m=new T.MeshStandardMaterial({map:f.map,normalMap:f.nor,roughness:.8,side:T.DoubleSide,alphaTest:.4,envMapIntensity:1}),slot=k=>{const c=wear?.[k],t=f.c.tones?.[k];if(c==null||!t)return new T.Vector4(1,1,1,0);return new T.Vector4(...new T.Color(c).toArray(),1/max(.012,t))}
  return recipe(m,'person',s=>{
   s.uniforms.gProbe=U.gProbe;s.uniforms.hat=m.userData.hat={value:0};s.uniforms.soak=m.userData.soak={value:new T.Vector3()};s.uniforms.lips={value:new T.Vector4(f.c.eye[0],f.c.eye[1]-.069*f.c.eye[1]/1.752,f.c.eye[2]-.012,f.c.eye[1]/1.752)};s.uniforms.wear={value:[slot(0),slot(1),slot(2)]};s.uniforms.dye={value:wear?.[3]==null?new T.Vector4():new T.Vector4(...new T.Color(wear[3]).toArray(),name_(f.name))}
   s.vertexShader='attribute float part;varying float vPart;varying vec3 vRest;uniform vec4 lips;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vPart=part;vRest=(position-lips.xyz)/lips.w;
#ifdef USE_SKINNING
// The lower jaw hangs from a hinge by the ears: how far is kept in a spare corner of the head's matrix.
{float jaw=getBoneMatrix(${ix.head}.)[0][3];if(jaw>.0002){vec3 q=(position-lips.xyz)/lips.w;float k=smoothstep(.003,-.005,q.y)*smoothstep(-.090,-.052,q.y)*smoothstep(.095,.040,q.z)*smoothstep(.066,.036,abs(q.x));transformed.y-=k*jaw;transformed.z+=k*jaw*.22;}}
#endif`)
   s.fragmentShader='varying float vPart;varying vec3 vRest;uniform float hat;uniform vec3 soak;uniform vec4 wear[3],dye;float mired_;float isSkin,isCloth;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
 float code=floor(vPart+.5),slot=floor(code/8.),kind=code-slot*8.;isSkin=step(kind,.5);isCloth=step(.5,kind)*step(kind,2.5)+step(5.5,kind);
 if(slot>.5){vec4 w=slot<1.5?wear[0]:slot<2.5?wear[1]:wear[2];if(w.w>0.){float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))*w.w;diffuseColor.rgb=mix(diffuseColor.rgb,w.rgb*min(l,2.6),saturate(diffuseColor.a*2.-1.));}}
 // Dyed hair keeps the light and dark of its strands. The roots stay a little nearer to the colour they grow in.
 if(kind==3.&&dye.w>0.)diffuseColor.rgb=mix(diffuseColor.rgb,dye.rgb*(.30+.70*min(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))*dye.w,2.2)),.94);
 // Rain darkens cloth, most of all on the shoulders; mud climbs from the soles.
 diffuseColor.rgb*=1.-isCloth*soak.x*(.40+.16*smoothstep(-.9,-.2,vRest.y));float up_=vRest.y+1.683;mired_=soak.y>.01?soak.y*smoothstep(.05+.17*soak.y,.0,up_-.035*sin(vRest.x*61.+vRest.z*23.)*sin(vRest.z*47.+up_*39.)):0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.078,.047),mired_*.88);`)
    .replace('#include <alphatest_fragment>',`if(kind==3.&&hat>.5&&(hat>1.5?vRest.y>.118-.05*smoothstep(.04,.20,vRest.z)&&vRest.z>.0:vRest.y>.045||vRest.y>-.03&&vRest.z>.0))discard;if(kind==3.&&diffuseColor.a<${q.taa?'.12+.62*ign(gl_FragCoord.xy,gFrame)':'.42'})discard;diffuseColor.a=1.;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=kind<.5?.46:kind<1.5?.80:kind<2.5?.88:kind<3.5?.58:kind<4.5?.52:kind<5.5?.06:.92;roughnessFactor=mix(roughnessFactor,isSkin>.5?.27:.46,max(isSkin*max(soak.x,soak.z),isCloth*soak.x*.8));')
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {float rim=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),3.);reflectedLight.indirectDiffuse*=1.+isCloth*rim*1.1;reflectedLight.directDiffuse*=1.+isCloth*rim*.5;reflectedLight.indirectDiffuse+=isSkin*rim*irradiance*diffuseColor.rgb*vec3(.20,.06,.03);}`)
  },{SKIN:'isSkin',POROUS:'.8',SNOWPROOF:'.85'})
 }
 function figure(name){
  if(figures[name])return figures[name];const c=info.cast.find(c=>c.name===name),f={name,c,mats:new Map(),map:texture(`cast-${name}.webp`,true),nor:texture(`cast-${name}-normal.webp`,false),lods:c.lods.map(l=>mesh(l,name==='hero')),J:c.joints.map(j=>V(...j)),eye:V(...c.eye)}
  // Match this figure's rest pose to the clips' rest pose, so arms hang and hands close the same way on everyone.
  const S=info.rest.map(j=>V(...j)),J=f.J,dir=(P,a,b)=>P[ix[b]].clone().sub(P[ix[a]]).normalize();f.A=names.map(Q)
  for(const s of ['l','r']){
   for(const [a,b] of [['clavicle_','upperarm_'],['upperarm_','lowerarm_'],['lowerarm_','hand_'],['thigh_','calf_'],['calf_','foot_']])f.A[ix[a+s]].setFromUnitVectors(dir(J,a+s,b+s),dir(S,a+s,b+s))
   const frame=P=>{const d=dir(P,'hand_'+s,'middle_01_'+s),n=dir(P,'pinky_01_'+s,'index_01_'+s).cross(d).normalize(),m=new T.Matrix4().makeBasis(d.clone().cross(n).normalize(),d,n);return new T.Quaternion().setFromRotationMatrix(m)}
   const hand=f.A[ix['hand_'+s]].copy(frame(S)).multiply(frame(J).invert()),twist=hand.clone().multiply(f.A[ix['lowerarm_'+s]].clone().invert());f.A[ix['lowerarm_'+s]].premultiply(Q().slerp(twist,.45))
   for(const g of ['thumb','index','middle','ring','pinky'])for(let k=1;k<4;k++){const n=`${g}_0${k}_${s}`,nx=k<3?`${g}_0${k+1}_${s}`:null,A=f.A[ix[n]];if(nx)A.setFromUnitVectors(dir(J,n,nx).applyQuaternion(hand),dir(S,n,nx)).multiply(hand);else A.copy(f.A[ix[`${g}_02_${s}`]])}
  }
  f.B=names.map((_,i)=>parent[i]<0?Q():f.A[parent[i]].clone().invert());f.O=names.map((_,i)=>parent[i]<0?J[i].clone():J[i].clone().sub(J[parent[i]]));f.hip=J[0].y;f.foot=J[ix.foot_l].y
  f.len=s=>[J[ix['upperarm_'+s]].distanceTo(J[ix['lowerarm_'+s]]),J[ix['lowerarm_'+s]].distanceTo(J[ix['hand_'+s]]),J[ix['thigh_'+s]].distanceTo(J[ix['calf_'+s]]),J[ix['calf_'+s]].distanceTo(J[ix['foot_'+s]])]
  return figures[name]=f
 }
 // ---- pose buffers: hips offset plus one local rotation per bone
 const pose=()=>({p:V(),q:names.map(Q)}),qa=Q(),qb=Q()
 function sample(clip,t,f,out,skip=false){
  const d=clip.data,F=clip.n-1,k=clip.loop?((t/clip.t%1+1)%1)*F:clamp(t/clip.t,0,1)*F,i=min(floor(k),F-1),u=k-i,w=3+N*3,a=i*w,b=a+w,s=1/32767
  out.p.set(mix(d[a],d[b],u),mix(d[a+1],d[b+1],u),mix(d[a+2],d[b+2],u)).multiplyScalar(f.hip/8192);out.p.y-=f.hip
  for(let n=0;n<N;n++){if(skip&&fingers[n])continue;let o=3+n*3,x=d[a+o]*s,y=d[a+o+1]*s,z=d[a+o+2]*s,W=sqrt(max(0,1-x*x-y*y-z*z)),x2=d[b+o]*s,y2=d[b+o+1]*s,z2=d[b+o+2]*s,W2=sqrt(max(0,1-x2*x2-y2*y2-z2*z2));if(x*x2+y*y2+z*z2+W*W2<0){x2=-x2;y2=-y2;z2=-z2;W2=-W2}
   out.q[n].set(mix(x,x2,u),mix(y,y2,u),mix(z,z2,u),mix(W,W2,u)).normalize().premultiply(f.B[n]).multiply(f.A[n])}
  return out
 }
 function blend(a,b,k,mask=null){if(k<=0)return a;if(!mask)a.p.lerp(b.p,k);for(let n=0;n<N;n++)if(!mask||mask[n])a.q[n].slerp(b.q[n],k);return a}
 const copy=(a,b)=>{a.p.copy(b.p);for(let n=0;n<N;n++)a.q[n].copy(b.q[n]);return a}
 const PACE={walk:1.35,jog:3.9,sprint:6.7,back:1.35,left:1.25,right:1.25},tmp=pose(),tmp2=pose(),v1=V(),v2=V(),v3=V(),v4=V(),m4=new T.Matrix4(),one=V(1,1,1)
 // The telephone: a rounded case with buttons and a camera, and a glass face that can carry a picture. Its face looks along +z, its top along +y.
 const phoneParts=(()=>{const w=.036,h=.076,r=.010,sh=(w,h,r)=>{const s=new T.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s}
  const body=new T.ExtrudeGeometry(sh(w-.0012,h-.0012,r),{depth:.0056,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:3,curveSegments:8});body.translate(0,0,-.0028);const face=new T.ShapeGeometry(sh(w-.0022,h-.0022,r-.001),8),U=face.attributes.uv,P=face.attributes.position;for(let i=0;i<U.count;i++)U.setXY(i,P.getX(i)/(2*w-.0044)+.5,P.getY(i)/(2*h-.0044)+.5);face.translate(0,0,.0042)
  return {body,face,key:new T.BoxGeometry(.0014,.013,.0026),lens:new T.CylinderGeometry(.0058,.0062,.0022,18)}})()
 const CASE=new T.MeshStandardMaterial({color:0x20262b,roughness:.42,metalness:.35}),GLASS=new T.MeshStandardMaterial({color:0x0b0d10,roughness:.12}),DARK=new T.MeshStandardMaterial({color:0x07090b,roughness:.08,metalness:.2})
 function telephone(face=GLASS,look='ayaan',color=null){const g=new T.Group(),made=API.make?.('phone_'+look,{color});if(made){g.add(made);g.face=new T.Mesh(phoneParts.face,face);g.face.position.z=.0004;g.add(g.face);return g}const M=(q,m,x=0,y=0,z=0)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);g.add(o);return o};M(phoneParts.body,CASE).castShadow=true;g.face=M(phoneParts.face,face);M(phoneParts.key,CASE,.0365,.022);M(phoneParts.key,CASE,-.0365,.030);M(phoneParts.key,CASE,-.0365,.014);for(const y of [.060,.044])M(phoneParts.lens,DARK,.020,y,-.0050).rotation.x=PI/2;return g}
 let count=0
 const API={make:null}
 // floorAt gives ground height, hits tells the ragdoll what is solid.
 function actor(host,name,tint,{floorAt,hits,shove,serial=0}={}){
  const f=figure(name),wear=serial&&!HOLD.has(name)?outfit(name,serial):tint==null?null:Array.isArray(tint)?tint:[tint],key=wear?wear.join('/'):'own',lady=WOMEN.has(name),seed=(count++*.618)%1;if(!f.mats.has(key))f.mats.set(key,material(f,wear))
  const mat=f.mats.get(key),bones=names.map(()=>new T.Bone()),sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));sk.computeBoneTexture();const matrices=sk.boneMatrices;sk.update=()=>{}
  const root=new T.Group(),lods=f.lods.map(g=>{const m=new T.SkinnedMesh(g,mat);m.bindMode='detached';m.bind(sk,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.boundingSphere=g.boundingSphere;m.frustumCulled=true;m.visible=false;root.add(m);return m});host.add(root)
  const cur=pose(),from=pose(),W=names.map(Q),P=names.map(()=>V()),last=V(1e9,0,0),vel=V(),face=Q(),held=[]
  let phase=seed,fade=0,fadeT=1,shot=null,mode='ground',speed=0,aimW=0,talkW=0,lean=0,pitch=0,lookX=0,lookY=0,time=seed*50,rag=null,idle='idle',idleIn=4+seed*9,drop=0,liftL=0,liftR=0,grounded=true,airT=0,back=0,bodyYaw=0,handW=0,handKind=null,posed=null,turnRate=0,lastYaw=0,tilt=0
  const A={root,name,f,lods,mood:{air:0,vy:0,aim:false,aimPitch:0,swim:false,ride:null,talk:false,sit:false,hold:null,look:null,tired:0},speed:0,
   get rag(){return rag},get position(){return host.position},bone:n=>ix[n],
   play(clip,{rate=1,part=false,fade:fd=.14,from:st=0,hold=false}={}){if(!info.clips[clip])return;if(!part)snap(fd);shot={clip:info.clips[clip],t:st,rate,part,w:0,hold};return A},
   stop(fd=.2){if(shot){snap(fd);shot=null}},
   set face(m){face_=m;if(handset)handset.face.material=m||GLASS},get face(){return face_},
   attach(o,bone,off,rot){o.matrixAutoUpdate=false;root.add(o);held.push({o,b:ix[bone],m:new T.Matrix4().compose(off,rot||Q(),one)})},
   piece:o=>held.find(h=>h.o===o),loose(o){const i=held.findIndex(h=>h.o===o);if(i>=0)held.splice(i,1)},
   world(n,out=V()){return root.localToWorld(out.copy(P[ix[n]]))},
   lod(d,scale=1){const k=d<13*scale?0:d<38*scale?1:2;for(let i=0;i<3;i++)lods[i].visible=i===k;root.visible=!!f.map.userData.ready;A.level=k}, // nobody walks about unpainted while the picture loads,
   hide(){for(const m of lods)m.visible=false},
   update,fall,rise,joints:P
  }
  function snap(t){copy(from,cur);fade=0;fadeT=max(.01,t)}
  // Whoever is on a call holds a handset.
  let handset=null,face_=null,ringing=false
  // How a right hand holds it: the back of the case in the palm, the top along the fingers.
  const palm=(()=>{const h=f.J[ix.hand_r],F=f.J[ix.middle_01_r].clone().sub(h),n=F.clone().normalize(),a=f.J[ix.index_01_r].clone().sub(f.J[ix.pinky_01_r]);a.addScaledVector(n,-a.dot(n)).normalize();return {F:n,A:a,N:a.clone().cross(n),far:F.length(),q:Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,n,a.clone().cross(n)))}})()
  const grip={off:palm.F.clone().multiplyScalar(palm.far*.92).addScaledVector(palm.N,.030).addScaledVector(palm.A,-.004),rot:palm.q.clone().multiply(Q().setFromAxisAngle(new T.Vector3(0,0,1),.30))}
  // Turns the hand so that its palm looks along `n` with the fingers near `d`.
  const palmTo=(n,d)=>{const N_=n.clone().normalize(),F=d.clone().addScaledVector(N_,-d.dot(N_)).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(F.clone().cross(N_),F,N_)).multiply(palm.q.clone().invert())}
  const looks=['ayaan','meera','kabir','arjun'];function call(on){if(!on&&!handset)return;const l=A.phone_||(looks.includes(name.split('_')[0])?name.split('_')[0]:name.split('_')[0]==='hero'?'ayaan':looks[floor(seed*3.99)]),key=l+(A.case_||'')+!!API.make;if(!handset||handset.key!==key&&on){if(handset){root.remove(handset);held.splice(held.findIndex(h=>h.o===handset),1)}handset=telephone(A.face||GLASS,l,A.case_||null);handset.key=key;const g=gripAt('r','phone');A.attach(handset,'hand_r',g.off,g.rot)}handset.visible=on}
  // ---- what hands do (acts.js): places on the body, the arm that gets there, the fingers that close
  const size=f.J[ix.head].y/1.71,frames={};for(const [s,n] of [['r',1],['l',-1]]){const h=f.J[ix['hand_'+s]],F=f.J[ix['middle_01_'+s]].clone().sub(h).normalize(),A_=f.J[ix['index_01_'+s]].clone().sub(f.J[ix['pinky_01_'+s]]);A_.addScaledVector(F,-A_.dot(F)).normalize();const N_=n>0?A_.clone().cross(F):F.clone().cross(A_);frames[s]={F,A:A_,N:N_,q:Q().setFromRotationMatrix(new T.Matrix4().makeBasis(F.clone().cross(N_),F,N_)).invert(),k:size}}
  const headW=Q(),gripAt=(s,g)=>{const q=GRIP[g]||GRIP.bare,H=frames[s],ax=c=>{const v=(c[0]==='-'?H[c[1]].clone().negate():H[c].clone());return v},off=H.F.clone().multiplyScalar(q[0]*H.k).addScaledVector(H.N,q[1]).addScaledVector(H.A,q[2]),x=ax(q[3]||'F'),y=ax(q[4]||'N');return {off,rot:Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y))).multiply(Q().setFromAxisAngle(Z,q[5]||0))}},grips={r:{},l:{}}
  const spot=(a,p,s)=>{const o=V(p.x*size,p.y*size,p.z*size);if(a==='body')return p.clone();if(a==='h')return o.applyQuaternion(headW).add(P[ix.head]).add(v4.set(0,f.c.eye[1]-f.J[ix.head].y,0).applyQuaternion(headW));if(a==='m')return o.add(v4.set(0,f.c.eye[1]-f.J[ix.head].y-.068*size,f.c.eye[2]-f.J[ix.head].z-.010)).applyQuaternion(W[ix.head]).add(P[ix.head]);if(a==='p')return o.applyQuaternion(W[0]).add(P[0]);return o.add(v4.set(0,.034*size,0)).applyQuaternion(W[ix.spine_03]).add(P[ix.spine_03])}
  const heldIn={r:null,l:null}
  A.acts=createActs({spot},{event:(e,o,name,L)=>A.onAct?.(e,o,name,L)});A.holds=heldIn;A.frame=frames
  // Puts a thing into a hand, or takes it out. It sits the way the hand's pose says.
  A.take=(s,o,g=null)=>{const h=heldIn[s];if(h){root.remove(h.o);held.splice(held.indexOf(h),1);heldIn[s]=null}if(o){A.attach(o,'hand_'+s,V(),Q());heldIn[s]=held[held.length-1];heldIn[s].g=g;heldIn[s].was=null}}
  const bend=(n,s,a,w)=>{const i=ix[n+'_'+s];if(i==null)return;const q0=cur.q[i].clone();curl(n+'_'+s,s,a);cur.q[i].copy(q0.slerp(cur.q[i],w));fk(i,end[i])}
  function doing(dt,want){
   headW.copy(W[ix.spine_03]).slerp(W[ix.head],.5);A.acts.phone(want);const n=A.acts.update(dt);if(abs(n.head)>.004){v4.set(1,0,0).applyQuaternion(W[ix.spine_03]);twist(ix.neck_01,v4,-n.head*.45);twist(ix.head,v4,-n.head*.62)}
   for(const [s,k] of [['r',1],['l',-1]]){const h=n[s];if(h.w<=.004)continue;const H=frames[s],N_=h.n.clone().normalize(),F=h.d.clone().addScaledVector(N_,-h.d.dot(N_)).normalize(),chest=W[ix.spine_03],turn=Q().setFromRotationMatrix(m4.makeBasis(F.clone().cross(N_),F,N_)).multiply(H.q);turn.premultiply(qa.identity().slerp(chest,.8))
    const g=GRIP[h.g]||GRIP.bare,off=H.F.clone().multiplyScalar(g[0]*H.k).addScaledVector(H.N,g[1]).addScaledVector(H.A,g[2]).applyQuaternion(turn),t=spot(h.a,h.p,s).sub(off);reach(ix['upperarm_'+s],ix['lowerarm_'+s],ix['hand_'+s],t,v4.set(k*.62,-.85,.25).applyQuaternion(chest).clone(),h.w,turn)
    if(A.level<2)for(const b of ['index','middle','ring','pinky']){const e=b==='pinky'?1.06:b==='index'?.94:1;bend(b+'_01',s,h.c*1.15*e,h.w);bend(b+'_02',s,h.c*1.45*e,h.w);bend(b+'_03',s,h.c*.85*e,h.w)}
    if(A.level<2&&h.th){const i=ix['thumb_01_'+s];if(i!=null){const ax=H.F.clone().applyQuaternion(W[ix['hand_'+s]]);twist(i,ax,-k*h.th*.75*h.w)}bend('thumb_02',s,h.th*.35,h.w);bend('thumb_03',s,h.th*.45,h.w)}}
   for(const s of ['r','l']){const h=heldIn[s];if(!h)continue;const g=h.g||n[s].g;if(g!==h.was){h.was=g;h.to=grips[s][g]||=gripAt(s,g);if(!h.off){h.off=h.to.off.clone();h.rot=h.to.rot.clone()}}const r=1-exp(-dt*14);h.off.lerp(h.to.off,r);h.rot.slerp(h.to.rot,r);h.m.compose(h.off,h.rot,one)}
  }
  function fk(a=0,b=N){for(let n=a;n<b;n++){const p=parent[n];if(p<0){W[n].copy(cur.q[n]);P[n].copy(f.O[n]).add(cur.p)}else{W[n].copy(W[p]).multiply(cur.q[n]);P[n].copy(f.O[n]).applyQuaternion(W[p]).add(P[p])}}}
  function put(n,w){const p=parent[n];cur.q[n].copy(p<0?qa.identity():qa.copy(W[p]).invert()).multiply(w)}
  // Bend a limb so its tip lands on a target, keeping the joint on the side of the pole.
  function reach(a,b,c,target,pole,k=1,tip=null){
   const A_=P[a],la=f.O[b].length(),lb=f.O[c].length();v1.copy(target).sub(A_);let d=clamp(v1.length(),.05,la+lb-.002);v1.normalize();const h=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),off=sqrt(1-h*h)*la;v2.copy(pole).addScaledVector(v1,-pole.dot(v1)).normalize();v3.copy(A_).addScaledVector(v1,h*la).addScaledVector(v2,off)
   const e=v3.clone(),t=A_.clone().addScaledVector(v1,d),turn=(n,child,to)=>{const now=v1.copy(f.O[child]).applyQuaternion(W[n]).normalize(),want=v2.copy(to).sub(P[n]).normalize();qb.setFromUnitVectors(now,want);if(k<1)qb.slerp(qa.identity(),1-k);const w=qb.clone().multiply(W[n]);put(n,w)}
   turn(a,b,e);fk(a,end[a]);turn(b,c,t);fk(b,end[b]);if(tip){const w=W[c].clone().slerp(tip,k);put(c,w);fk(c,end[c])}
  }
  function twist(n,axis,a){qb.setFromAxisAngle(axis,a);const w=qb.clone().multiply(W[n]);put(n,w);fk(n,end[n])}
  function gait(dt,vx,vz){
   // vx, vz: metres per second to the right and forward of the way the body faces.
   const s=hypot(vx,vz),fwd=vz>=-.2||s<.25;let pick=[]
   if(A.mood.aim&&abs(vx)>abs(vz)*1.2)pick=[[vx<0?'left':'right',1]]
   else if(!fwd)pick=[['back',1]]
   else if(s<2.1)pick=[[A.style||(lady?'sway':seed<.5?'stroll':'walk'),1]]
   else if(s<4.4){const k=smooth(2.0,3.2,s);pick=[[lady?'sway':'stroll',1-k],['jog',k]]}
   else{const k=smooth(4.6,6.1,s);pick=[['jog',1-k],['sprint',k]]}
   let hz=0,sum=0;for(const [n,w] of pick){const c=info.clips[n],pace=(PACE[n]||(n==='sway'?1.2:n==='stroll'?1.25:n==='stride'?1.3:1.2))*f.hip/.93;hz+=w*clamp(s/pace,.55,1.75)/c.t;sum+=w}phase=(phase+dt*hz/sum)%1
   const k=smooth(.05,.55,s);let first=true;for(const [n,w] of pick){if(w<=.001)continue;const c=info.clips[n];if(first){sample(c,phase*c.t,f,tmp);first=false}else blend(tmp,sample(c,phase*c.t,f,tmp2),w/sum)}
   return k
  }
  // Stepping into or out of a vehicle changes the frame the body is drawn in: carry the pose across so nothing jumps.
  const seen=new T.Matrix4(),shift=new T.Matrix4(),sp=V(),sq=Q(),ss=V();let framed=false
  function carry(){shift.copy(root.matrixWorld).invert().multiply(seen).decompose(sp,sq,ss);v2.copy(f.O[0]).add(cur.p).applyQuaternion(sq).add(sp);cur.p.copy(v2).sub(f.O[0]);cur.q[0].premultiply(sq)}
  function update(dt,eye=null){
   time+=dt;const M=A.mood,g=host,inside=!!(M.ride||M.board&&!M.board.off);root.updateWorldMatrix(true,false);if(inside!==framed){framed=inside;carry();last.copy(g.position);vel.set(0,0,0)}seen.copy(root.matrixWorld);const d=v1.copy(g.position).sub(last);if(d.lengthSq()>16||dt<=0){d.set(0,0,0);speed=0;vel.set(0,0,0)}last.copy(g.position)
   if(rag){rag.step(dt);if(rag){rag.write();flush();return}}
   const yaw=g.rotation.y;turnRate=mix(turnRate,clamp(atan2(sin(yaw-lastYaw),cos(yaw-lastYaw))/max(dt,1e-3),-6,6),1-exp(-dt*9));lastYaw=yaw
   if(dt>0){d.divideScalar(dt);vel.x=mix(vel.x,d.x,1-exp(-dt*14));vel.z=mix(vel.z,d.z,1-exp(-dt*14))}const vx=vel.x*cos(yaw)-vel.z*sin(yaw),vz=-(vel.x*sin(yaw)+vel.z*cos(yaw));speed=hypot(vx,vz);A.speed=speed
   const want=M.board?'board':M.ride?(M.ride.bike?'bike':'drive'):M.sit?'sit':M.swim?'swim':M.air>.25||M.vy>.5?'air':'ground'
   if(want!==mode){snap(mode==='air'||want==='air'?.12:mode==='board'||want==='board'?.2:.3);if(mode==='air'&&want==='ground'){if(airT>.35)A.play('land',{rate:speed>2?2.2:1.5,from:.05,fade:.08});if(speed>2.5&&shot)shot.part=false,shot.cut=.22}if(want==='air')airT=0;mode=want}
   if(mode==='air')airT+=dt
   // ---- base pose
   if(mode==='ground'){
    const k=gait(dt,vx,vz);idleIn-=dt;if(idleIn<0){const cold=M.cold&&seed>.5;idle=idle==='idle'?(M.still?'stand':cold?'shiver':(M.own?['stand','listen']:['stand','fold','phone','listen'])[floor(Math.random()*(M.own?2:4))]):'idle';idleIn=idle==='idle'?6+Math.random()*9:5+Math.random()*5;if(k<.5)snap(.6)}
    const post=M.pose&&info.clips[M.pose]?M.pose:null;if(post!==posed){posed=post;if(k<.6)snap(.4)}const c=M.talk?info.clips.talk:info.clips[post||(M.still?'idle':idle)];ringing=(post||idle)==='phone'&&k<.5&&!M.talk&&A.level<2;sample(c,time,f,cur);if(k>0)blend(cur,tmp,k);poised=mix(poised,['cower','guard','shiver','stalk'].includes(post)||shot&&!shot.part?0:1-k,1-exp(-dt*12))
   }else if(mode==='air')sample(info.clips[M.vy>1.5?'leap':'air'],M.vy>1.5?.62+airT*1.1:time,f,cur)
   else if(mode==='swim'){sample(info.clips.tread,time,f,cur);const k=smooth(.3,1.4,speed);if(k>0)blend(cur,sample(info.clips.swim,time*mix(.8,1.25,k),f,tmp),k);cur.p.y=mix(-.42,.06,k)-f.hip+sin(time*2.2)*.025}
   else if(mode==='drive')sample(info.clips.drive,time,f,cur)
   else if(mode==='board'){const b=M.board;sample(info.clips.stand,time,f,cur);if(b.sit>0)blend(cur,sample(info.clips.drive,time,f,tmp),b.sit);cur.p.set(b.hip[0]-(b.off?.[0]||0),b.hip[1]-(b.off?.[1]||0),b.hip[2]-(b.off?.[2]||0)).sub(f.J[0]);turnE.set(b.pitch,-b.yaw,b.roll);cur.q[0].premultiply(qb.setFromEuler(turnE))}
   else if(mode==='sit')sample(info.clips.sit,time,f,cur)
   else sample(info.clips.sit,time,f,cur)
   // ---- one-shot moves
   if(shot){shot.t+=dt*shot.rate;const c=shot.clip,left=c.t-shot.t;if(left<=0&&!shot.hold||shot.cut&&shot.t>shot.cut){if(!shot.part)snap(.18);shot=null}else{shot.w=min(1,shot.w+dt*9);blend(cur,sample(c,shot.t,f,tmp),shot.part?min(shot.w,max(0,left)*6):1,shot.part?upper:null)}}
   aimW=mix(aimW,M.aim?1:0,1-exp(-dt*12));if(aimW>.01){sample(info.clips.aim,time,f,tmp);blend(cur,tmp,aimW,upper)}
   if(fade<1){fade=min(1,fade+dt/fadeT);const k=fade*fade*(3-2*fade);copy(tmp,cur);copy(cur,from);blend(cur,tmp,k)}
   // ---- body language on top
   if(mode==='ground'){lean=mix(lean,clamp(-turnRate*speed*.022,-.24,.24),1-exp(-dt*7));tilt=mix(tilt,clamp((speed-3.5)*.02,0,.09),1-exp(-dt*6));qb.setFromEuler(eul.set(-tilt,0,-lean));cur.q[0].premultiply(qb);cur.p.x+=sin(lean)*.5}
   if(mode==='board'){fk();climb(M.board)}else if(M.ride)seat(M.ride,dt);else{fk();if(mode==='ground'&&M.gait&&A.level<2)strain(M.gait,dt);if(mode==='ground'&&poised>.02&&A.level<2)poise(poised)}
   if(aimW>.02){const a=clamp(M.aimPitch,-.7,.7)*aimW;twist(ix.spine_02,X,a*.45);twist(ix.spine_03,X,a*.55);twist(ix.head,X,-a*.15)}
   if(M.swing!=null)club(M.swing)
   const tel={read:'read',ear:'ear',photo:'film',speak:'speak',selfie:'selfie',film:'film',lap:'lap'}[M.hands]||(ringing&&mode==='ground'?'ear':null),H_=tel?null:M.hands;if(H_)handKind=H_;handW=mix(handW,H_?1:0,1-exp(-dt*7));if(handW>.01)hands(handKind,handW)
   // Eyes and head follow what matters.
   let tx=0,ty=0;if(M.look&&!shot){v4.copy(M.look);root.worldToLocal(v4).sub(P[ix.head]);const a=atan2(v4.x,-v4.z),b=atan2(v4.y,hypot(v4.x,v4.z));if(abs(a)<1.9){tx=clamp(a,-1.05,1.05);ty=clamp(b,-.5,.5)}}
   lookX=mix(lookX,tx,1-exp(-dt*5));lookY=mix(lookY,ty,1-exp(-dt*5));if(abs(lookX)+abs(lookY)>.01){twist(ix.neck_01,Y,-lookX*.4);twist(ix.head,Y,-lookX*.5);v4.set(cos(lookX),0,sin(lookX));twist(ix.head,v4,lookY*.8)}
   if(mat.userData.hat){mat.userData.hat.value=A.hat||0;A.soak?mat.userData.soak.value.set(A.soak[0],A.soak[1],A.soak[2]):mat.userData.soak.value.set(0,0,0)}doing(dt,tel);call(A.acts.phoneOut);
   if(mode==='ground'&&floorAt&&A.level===0&&!M.level)plant(dt)
   flush()
  }
  const eul=new T.Euler(),sole=V(),turnE=new T.Euler(0,0,0,'YXZ')
  // Feet on their marks and hands on door, wheel or bars while climbing in or out.
  function climb(b){
   const o=b.off||[0,0,0],c=cos(b.yaw),q=sin(b.yaw),dir=(x,y,z)=>V(x*c-z*q,y,x*q+z*c),turn=Q().setFromAxisAngle(Y,-b.yaw)
   for(const [s,k] of [['l',0],['r',1]]){
    const side=k?1:-1,t=b.feet[k];if(t){const toe=turn.clone().multiply(qb.setFromEuler(eul.set(b.sit*.45,side*-.08,0)));reach(ix['thigh_'+s],ix['calf_'+s],ix['foot_'+s],V(t[0]-o[0],t[1]-o[1],t[2]-o[2]),dir(side*.25,.30,-1),1,toe.multiply(f.A[ix['foot_'+s]]))}
    const h=b.hands[k];if(h){reach(ix['upperarm_'+s],ix['lowerarm_'+s],ix['hand_'+s],V(h.p[0]-o[0],h.p[1]-o[1],h.p[2]-o[2]),dir(side*.7,-.7,.3),h.w);for(const g of ['index','middle','ring','pinky'])for(let i=1;i<4;i++)curl(`${g}_0${i}_${s}`,s,.7*h.w)}
   }
  }
  // People at ease stand with their feet under them, their knees nearly straight and their arms hanging.
  let poised=1;const wideness=lady?.15:.20+.05*seed
  function poise(w){
   const L=ix.foot_l,R=ix.foot_r,l=P[L].clone(),r=P[R].clone(),mx=(l.x+r.x)/2,mz=(l.z+r.z)/2,gap=abs(r.x-l.x),k=mix(1,min(1,wideness/max(gap,.01)),w),j=mix(1,.6,w);let rise=.2
   for(const [t,s] of [[l,'l'],[r,'r']]){t.x=mx+(t.x-mx)*k;t.z=mz+(t.z-mz)*j;const H=P[ix['thigh_'+s]],len=(f.O[ix['calf_'+s]].length()+f.O[ix['foot_'+s]].length())*.992,x=t.x-H.x,z=t.z-H.z;rise=min(rise,sqrt(max(.01,len*len-x*x-z*z))-(H.y-t.y))}
   const ql=W[L].clone(),qr=W[R].clone(),down=[P[ix.hand_l].y<P[0].y+.12,P[ix.hand_r].y<P[0].y+.12];cur.p.y+=clamp(rise,-.05,.12)*w;fk()
   for(const [n,s,t,q,d] of [[L,'l',l,ql,-1],[R,'r',r,qr,1]]){v4.set(0,0,-1).applyQuaternion(q);const out=atan2(v4.x,-v4.z);qa.setFromAxisAngle(Y,clamp(out-d*.22,-.9,.9)*w*.8);const turn=qa.clone().multiply(q);reach(ix['thigh_'+s],ix['calf_'+s],n,t,V(d*.16,0,-1),1,turn);if(down[d>0?1:0])twist(ix['upperarm_'+s],Z,-d*.13*w)}
  }
  // What the day has done to a walk: a weight on the back, no breath left, a bad leg, a hill, deep snow or mud.
  const felt={limp:0,load:0,tired:0,up:0,deep:0,shiver:0}
  function strain(g,dt){
   for(const k in felt)felt[k]=mix(felt[k],g[k]||0,1-exp(-dt*3));const go=min(1,speed/.9),side=g.side<0?'l':'r',low=min(P[ix.foot_l].y,P[ix.foot_r].y),swing=s=>clamp((P[ix['foot_'+s]].y-low)/.11,0,1)*go
   const l=swing('l'),r=swing('r'),hurt=(1-(side==='l'?l:r))*go*felt.limp,breath=sin(time*(3.4+felt.tired*2.2))
   if(felt.deep>.02)for(const [q,k] of [['l',l],['r',r]]){const a=felt.deep*k;twist(ix['thigh_'+q],X,.55*a);twist(ix['calf_'+q],X,-.95*a)}
   if(hurt>.01){cur.p.y-=.028*hurt;twist(ix.spine_01,Z,(side==='l'?1:-1)*.17*hurt);twist(ix.spine_01,X,-.09*hurt)}
   const bend=.04*felt.limp+.17*felt.load+.17*felt.tired+clamp(felt.up*.55,-.10,.24)*(.35+.65*go);if(abs(bend)>.004){twist(ix.spine_01,X,-bend*.55);twist(ix.spine_02,X,-bend*.45);twist(ix.neck_01,X,bend*.45)}
   if(felt.shiver>.03){const q=felt.shiver*(.6+.4*sin(time*2.1)),j=sin(time*58)*.010*q;twist(ix.spine_02,Z,j);twist(ix.spine_02,X,-.07*felt.shiver);twist(ix.neck_01,X,-.05*felt.shiver);for(const [s,k] of [['l',1],['r',-1]]){twist(ix['clavicle_'+s],Z,k*-.09*felt.shiver);twist(ix['upperarm_'+s],Z,k*(.10*felt.shiver+sin(time*53+k)*.014*q))}}
   if(felt.tired>.03){twist(ix.spine_03,X,breath*.045*felt.tired);for(const [q,k] of [['l',-1],['r',1]])twist(ix['clavicle_'+q],Z,k*breath*.05*felt.tired)}
  }
  // Set each foot on the ground beneath it and drop the hips to reach the lower one.
  function plant(dt){
   const g=host.position,L=ix.foot_l,R=ix.foot_r,at=n=>{sole.copy(P[n]);host.localToWorld(sole);return clamp(floorAt(sole.x,sole.z)-g.y,-.42,.42)},a=at(L),b=at(R),k=1-exp(-dt*14);liftL=mix(liftL,a,k);liftR=mix(liftR,b,k);const low=min(liftL,liftR,0);drop=mix(drop,low,k);if(abs(liftL)+abs(liftR)<.012&&abs(drop)<.01)return
   cur.p.y+=drop;fk();for(const [n,s,l] of [[L,'l',liftL],[R,'r',liftR]]){const t=P[n].clone();t.y+=l-drop;const w=W[n].clone(),pole=v4.copy(P[ix['calf_'+s]]).sub(P[ix['thigh_'+s]]).add(P[ix['calf_'+s]]).sub(P[n]).setY(0);pole.z-=.25;reach(ix['thigh_'+s],ix['calf_'+s],n,t,pole.clone(),1,w)}
  }
  // Riding and driving: hips on the seat, hands on the bars or wheel, feet on pegs or pedals.
  function seat(r,dt){
   const b=r.bike,wrist=[],hold=[];lookIn(dt,r);cur.p.copy(v4.set(r.hip[0],r.hip[1],r.hip[2])).sub(f.J[0])
   for(const [s,k] of [['l',0],['r',1]]){wrist[k]=V().fromArray(r.hands[k]);hold[k]=gripOf(s,b,wrist[k])}
   // Bend forward from the hips until both hands reach the bars or the wheel with the elbows still bent.
   const span=(f.O[ix.lowerarm_l].length()+f.O[ix.hand_l].length())*(b?.93:.90),base=r.stoop||0,face=cur.q[ix.head].clone();let more=r.more||0
   for(let i=0;i<4;i++){r.stoop=base+more;cur.q[ix.head].copy(face);posture(r,b);const d=max(P[ix.upperarm_l].distanceTo(wrist[0]),P[ix.upperarm_r].distanceTo(wrist[1]))-span;if(d<.004&&(d>-.03||more<=0))break;more=clamp(more+d*1.7,0,.75)}
   r.more=more;r.stoop=base
   for(const [s,k] of [['l',0],['r',1]]){
    const side=k?1:-1,foot=V().fromArray(r.feet[k]);if(b&&r.stand>0&&k===0)foot.lerp(V(-.34,f.foot-r.drop,-.05),r.stand)
    const toe=Q().setFromEuler(eul.set(b?-.12-(r.stand>0&&!k?0:.1):.55,side*(b?-.12:-.05),0));reach(ix['thigh_'+s],ix['calf_'+s],ix['foot_'+s],foot,V(side*(b?.55:.28),.35,-1),1,toe.multiply(f.A[ix['foot_'+s]]))
    reach(ix['upperarm_'+s],ix['lowerarm_'+s],ix['hand_'+s],wrist[k],V(side*(b?.8:.7),-.65,.35),1,hold[k]);for(const g of ['index','middle','ring','pinky'])for(let i=1;i<4;i++)curl(`${g}_0${i}_${s}`,s,i<2?.95:1.1);curl('thumb_02_'+s,s,.35)
   }
  }
  function posture(r,b){
   if(b){
    // A rider's back tips forward from the hips and counters the lean of the machine.
    qb.setFromEuler(eul.set(-r.stoop-r.brake*.10+r.gas*.05,0,r.lean*.25));cur.q[0].copy(qb);for(const n of ['spine_01','spine_02','spine_03'])cur.q[ix[n]].setFromAxisAngle(X,-r.stoop*.22);cur.q[ix.neck_01].setFromAxisAngle(X,r.stoop*.7);cur.q[ix.head].setFromAxisAngle(X,r.stoop*.75)
   }else{cur.q[0].setFromEuler(eul.set(.24-r.stoop*.7,0,0));for(const n of ['spine_01','spine_02','spine_03'])cur.q[ix[n]].setFromAxisAngle(X,-r.stoop*.2);cur.q[ix.head].multiply(qa.setFromAxisAngle(X,r.stoop*1.2-.05))}
   fk()
  }
  const palms={};function gripOf(s,b,wrist){ // hand frame: fingers over the bar, palm down
   const n=s==='l'?-1:1;if(!palms[s]){const J=f.J,d=J[ix['middle_01_'+s]].clone().sub(J[ix['hand_'+s]]).normalize(),p=J[ix['index_01_'+s]].clone().sub(J[ix['pinky_01_'+s]]).normalize(),u=p.clone().cross(d).multiplyScalar(-n).normalize();palms[s]=new T.Quaternion().setFromRotationMatrix(m4.makeBasis(d.clone().cross(u).normalize(),d,u).clone()).invert()}
   const d=b?V(-n*.18,-.10,-1).normalize():V(-n*.45,.25,-1).normalize(),u=(b?V(0,1,-.15):V(n*.55,.8,.35)).normalize();u.addScaledVector(d,-u.dot(d)).normalize();wrist?.addScaledVector(d,-.082).addScaledVector(u,.030);return new T.Quaternion().setFromRotationMatrix(m4.makeBasis(d.clone().cross(u).normalize(),d,u)).multiply(palms[s])
  }
  const axes={};function curl(n,s,a){const i=ix[n];if(!axes[s]){const J=f.J;axes[s]=J[ix['index_01_'+s]].clone().sub(J[ix['pinky_01_'+s]]).normalize().multiplyScalar(s==='l'?1:-1)}cur.q[i].setFromAxisAngle(axes[s],-a);fk(i,end[i])}
  function lookIn(dt,r){pitch=mix(pitch,r.brake,1-exp(-dt*6))}
  function club(a){ // golf address and swing
   twist(ix.spine_02,Y,a*.5);for(const [s,k] of [['l',-1],['r',1]])reach(ix['upperarm_'+s],ix['lowerarm_'+s],ix['hand_'+s],V(k*.03+sin(a)*.5,.86+(1-cos(a))*.55,-.42*cos(a*.7)),V(k,-.4,.3),1)
  }
  // Hands raised at gunpoint, over the head in fear, or holding a phone up for a picture.
  function hands(kind,w){
   const h=P[ix.head].clone(),q=W[0]
   if(kind==='read'||kind==='ear'){ // one hand: before the chest with the glass to the eyes, or at the right ear
    const near=kind==='read',R=near?q:W[ix.head],at=(near?V(.05,-.23,-.29):V(.110,-.165,-.055)).applyQuaternion(R).add(h),n=near?h.clone().add(V(0,.07,-.07).applyQuaternion(q)).sub(at):V(-1,.02,-.12).applyQuaternion(R),d=(near?V(-.30,.80,-.5):V(0,.90,.42)).applyQuaternion(R)
    reach(ix.upperarm_r,ix.lowerarm_r,ix.hand_r,at,V(.55,-.85,.25).applyQuaternion(q),w,palmTo(n,d))
    if(w>.02){const curl=(near?.18:.35)*w;for(const b of ['index','middle','ring','pinky'])for(const j of [1,2]){const i=ix[b+'_0'+j+'_r'];if(i==null)continue;const ax=palm.A.clone().applyQuaternion(W[ix.hand_r]);twist(i,ax,curl*(j===1?.35:.8))}}
    if(near)twist(ix.head,V(1,0,0).applyQuaternion(q),-.34*w);return}
   for(const [s,k] of [['l',-1],['r',1]]){if(kind==='brolly'&&s==='r')continue;const t=kind==='brolly'?V(-.13,-.40,-.24):kind==='fit'?V(k*.36,-.17,-.22):kind==='up'?V(k*.27,.17,-.10):kind==='cover'?V(k*.09,.12,.03):V(k*.05,-.05,-.36),pole=kind==='photo'||kind==='brolly'||kind==='fit'?V(k*.5,-.9,.2):V(k,kind==='up'?-.35:.15,-.25);reach(ix['upperarm_'+s],ix['lowerarm_'+s],ix['hand_'+s],t.applyQuaternion(kind==='photo'?q:W[ix.head]).add(h),pole.applyQuaternion(q),w)}
  }
  function flush(){
   for(let n=0;n<N;n++){v1.copy(f.J[n]).applyQuaternion(W[n]);v2.copy(P[n]).sub(v1);m4.compose(v2,W[n],one).toArray(matrices,n*16)}{const say=A.mood.talk&&A.level<2?max(0,sin(time*13.7)+.55*sin(time*23.1+1)+.35*sin(time*5.3))*.0040:0;matrices[ix.head*16+3]=max(A.jaw||0,say)}sk.boneTexture.needsUpdate=true
   for(const h of held){h.o.matrix.compose(P[h.b],W[h.b],one).multiply(h.m);h.o.matrixWorldNeedsUpdate=true}
  }
  // ---- ragdoll: point masses at the joints, tied by lengths and by limits on how far joints may fold
  function fall(vx=0,vy=0,vz=0,spin=0){
   if(rag)return rag;fk();const B=['pelvis','spine_03','neck_01','head','upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'],I=B.map(n=>ix[n]),mass=[3,3,1.2,1.4,1,.7,.45,1,.7,.45,1.6,1,.6,1.6,1,.6],rad=[.13,.13,.08,.11,.075,.055,.05,.075,.055,.05,.09,.065,.06,.09,.065,.06]
   root.updateWorldMatrix(true,false);const p=I.map(i=>root.localToWorld(P[i].clone())),top=root.localToWorld(v1.set(0,.17,-.02).applyQuaternion(W[ix.head]).add(P[ix.head])).clone();p.push(top);mass.push(1);rad.push(.09)
   const c=p[0],old=p.map((q,i)=>{const r=q.clone().sub(c),w=V(vx-r.y*vx*.25*spin*.2,vy+r.y*.6*spin,vz-r.y*vz*.25*spin*.2).addScaledVector(r.clone().cross(V(vz,0,-vx)).normalize(),spin);return q.clone().addScaledVector(w,-1/60)})
   const hard=[],lim=[],tie=(a,b)=>hard.push([a,b,p[a].distanceTo(p[b])]);for(const [a,b] of [[0,1],[1,2],[2,3],[3,16],[1,4],[1,7],[4,7],[2,4],[2,7],[4,5],[5,6],[7,8],[8,9],[0,10],[0,13],[10,13],[10,11],[11,12],[13,14],[14,15],[1,10],[1,13],[4,10],[7,13],[4,13],[7,10],[2,16]])tie(a,b)
   for(const [a,b,lo] of [[4,6,.35],[7,9,.35],[10,12,.42],[13,15,.42],[3,0,.8],[11,14,.3],[5,0,.45],[8,0,.45],[12,15,.2],[1,11,.62],[1,14,.62]]){const far=p[a].distanceTo(p[b]);lim.push([a,b,lo<.5&&b!==0&&a<15&&![11,12].includes(a)?(f.O[I[b]].length()+f.O[I[a+1]].length())*lo:far*lo])}
   const base=W.map(q=>q.clone()),rq=Q();root.getWorldQuaternion(rq);const wq=base.map(q=>rq.clone().multiply(q)),basis=(a,b,x,y)=>{const u=b.clone().sub(a).normalize(),r=y.clone().sub(x);r.addScaledVector(u,-r.dot(u)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(r,u,r.clone().cross(u)))}
   const hip0=basis(p[0],p[1],p[10],p[13]).invert().multiply(wq[0]),chest0=basis(p[1],p[2],p[4],p[7]).invert().multiply(wq[ix.spine_03]),links=[['upperarm_l',4,5],['lowerarm_l',5,6],['upperarm_r',7,8],['lowerarm_r',8,9],['thigh_l',10,11],['calf_l',11,12],['thigh_r',13,14],['calf_r',14,15],['head',3,16]].map(([n,a,b])=>({n:ix[n],a,b,d:p[b].clone().sub(p[a]).normalize(),q:wq[ix[n]].clone(),p:parent[ix[n]]}))
   let acc=0,age=0,calm=0;snap(.01);shot=null
   rag={age:0,calm:0,points:p,velocity(i=0){return p[i].clone().sub(old[i]).multiplyScalar(60)},
    wake(){calm=0},kick(vx,vy,vz){calm=0;for(let i=0;i<p.length;i++)old[i].sub(v1.set(vx,vy,vz).multiplyScalar(1/60))},
    step(dt){
     if(calm>2.5&&age>4){rag.calm=calm+=dt;return}
     acc=min(acc+dt,.1);age+=dt;rag.age=age;let move=0
     while(acc>=1/60){acc-=1/60;move=0
      for(let i=0;i<p.length;i++){const a=p[i],b=old[i],x=a.x,y=a.y,z=a.z;move=max(move,hypot(a.x-b.x,a.y-b.y,a.z-b.z));a.set(x+(x-b.x)*.994,y+(y-b.y)*.994-9.81/3600,z+(z-b.z)*.994);b.set(x,y,z)}
      for(let k=0;k<10;k++){
       for(const [a,b,l] of hard){v1.copy(p[b]).sub(p[a]);const d=v1.length()||1e-4,m=mass[a]+mass[b],e=(d-l)/d;p[a].addScaledVector(v1,e*mass[b]/m);p[b].addScaledVector(v1,-e*mass[a]/m)}
       for(const [a,b,l] of lim){v1.copy(p[b]).sub(p[a]);const d=v1.length()||1e-4;if(d<l){const e=(d-l)/d*.5;p[a].addScaledVector(v1,e);p[b].addScaledVector(v1,-e)}}
       for(let i=0;i<p.length;i++){const a=p[i],b=old[i],h=(floorAt?floorAt(a.x,a.z,a.y):0)+rad[i];if(a.y<h){const deep=h-a.y;a.y=h;const g=min(1,.28+deep*8);b.x=mix(b.x,a.x,g*.5);b.z=mix(b.z,a.z,g*.5);if(b.y>a.y)b.y=a.y+(b.y-a.y)*.2;else b.y=mix(b.y,a.y,.75)}
        if(k%3===0&&shove)shove(a,b,rad[i]);
        if(k%3===0&&hits?.(a.x,a.z,rad[i],a.y)){a.x=b.x;a.z=b.z;b.x+=(b.x-a.x)*.3}}
      }
     }
     calm=move<.0045?calm+dt:0;rag.calm=calm
    },
    write(){
     host.position.copy(p[0]).setY(floorAt?floorAt(p[0].x,p[0].z,p[0].y):0);host.updateWorldMatrix(true,true);root.getWorldQuaternion(rq).invert();const L=q=>rq.clone().multiply(q),hip=L(basis(p[0],p[1],p[10],p[13]).multiply(hip0)),chest=L(basis(p[1],p[2],p[4],p[7]).multiply(chest0))
     const goal=new Map([[0,hip],[ix.spine_01,hip.clone().slerp(chest,.33)],[ix.spine_02,hip.clone().slerp(chest,.67)],[ix.spine_03,chest]]);cur.p.copy(root.worldToLocal(v1.copy(p[0]))).sub(f.O[0])
     for(const l of links){v2.copy(p[l.b]).sub(p[l.a]).normalize();goal.set(l.n,L(new T.Quaternion().setFromUnitVectors(l.d,v2).multiply(l.q)))}
     for(let n=0;n<N;n++){const pr=parent[n];if(goal.has(n))cur.q[n].copy(pr<0?qa.identity():qa.copy(W[pr]).invert()).multiply(goal.get(n));if(pr<0){W[n].copy(cur.q[n]);P[n].copy(f.O[n]).add(cur.p)}else{W[n].copy(W[pr]).multiply(cur.q[n]);P[n].copy(f.O[n]).applyQuaternion(W[pr]).add(P[pr])}}
    },
    // Which way the body points on the ground, head to hips, and whether it lies on its back.
    lie(){const u=p[1].clone().sub(p[0]),r=p[7].clone().sub(p[4]),front=u.clone().cross(r);return {yaw:atan2(u.x,-u.z),back:front.y<0}}
   };last.set(1e9,0,0);return rag
  }
  function rise(){if(!rag)return;const l=rag.lie();rag=null;host.rotation.y=-l.yaw+PI;host.updateWorldMatrix(true,true);snap(.55);last.set(1e9,0,0);A.play('rise',{rate:1.05,fade:.55});return -host.rotation.y}
  sample(info.clips.idle,time,f,cur);fk();flush();return A
 }
 return {actor,figure,info,names,NAMED,STREET,WOMEN,set make(f){API.make=f},get make(){return API.make},telephone}
}
