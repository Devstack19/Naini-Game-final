// What people wear on top of their clothes: a pack with straps cut to the wearer, sunglasses, a watch, a helmet, a cap, gloves, a padded vest.
// The pieces come from Blender (props-life). The straps and the gloves are laid over the wearer's own body here, so they fit everybody.
import * as T from 'three'
const {min,max,sin,cos,PI,abs,exp,hypot}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const SIZE={sling:[.30,.20,.10],day:[.285,.43,.14],travel:[.32,.52,.185],trek:[.31,.60,.19]}
// Rays from inside the body to the outermost cloth, arms left out.
function hull(f,ix){
 const g=f.lods[0],P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,part=g.attributes.part,arms=new Set(Object.keys(ix).filter(n=>/^(upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_/.test(n)).map(n=>ix[n])),pts=[]
 for(let i=0;i<P.count;i+=1){if(P.getY(i)<f.J[0].y-.12||P.getY(i)>f.J[ix.neck_01].y+.02)continue;let a=0;for(let k=0;k<4;k++)if(arms.has(I.array[i*4+k]))a+=W.array[i*4+k]/255;if(a>.45)continue;if(f.name==='hero'&&part.getX(i)===6)continue;pts.push(i)}
 const reach=(C,d,wide=.030)=>{let r=0,at=-1,near=1e9,nearAt=-1;for(const i of pts){const x=P.getX(i)-C.x,y=P.getY(i)-C.y,z=P.getZ(i)-C.z,t=x*d.x+y*d.y+z*d.z;if(t<=0)continue;const q=hypot(x-d.x*t,y-d.y*t,z-d.z*t);if(q<wide&&t>r){r=t;at=i}if(q<near){near=q;nearAt=i;}}if(at<0){at=nearAt;r=V(P.getX(at)-C.x,P.getY(at)-C.y,P.getZ(at)-C.z).dot(d)}return {r,at}},face=(i,d)=>{const N=g.attributes.normal,n=V(N.getX(i),N.getY(i),N.getZ(i)).normalize();return n.dot(d)<.1?d.clone():n.lerp(d,.35).normalize()}
 return {reach,face,skin:i=>[[0,1,2,3].map(k=>I.array[i*4+k]),[0,1,2,3].map(k=>W.array[i*4+k])]}
}
// A band laid along points on the body, each moving with the skin beneath it.
function belt(list,width,thick,like,shade){
 const n=list.length,pos=[],si=[],sw=[],col=[],uv=[],sk=[],idx=[],E=like?.geometry.attributes,S0=E?[E.skin.getX(0),200/255,0,1]:null
 for(let i=0;i<n;i++){const a=list[max(0,i-1)].p,b=list[min(n-1,i+1)].p,t=b.clone().sub(a).normalize(),o=list[i].o.clone();o.addScaledVector(t,-o.dot(t)).normalize();const s=t.clone().cross(o),w=width(i/(n-1))/2
  for(const [u,v] of [[-1,0],[-1,1],[1,1],[1,0]]){const q=list[i].p.clone().addScaledVector(s,u*w).addScaledVector(o,v*thick);pos.push(q.x,q.y,q.z);si.push(...list[i].skin[0]);sw.push(...list[i].skin[1]);const e=v?1:.6;col.push(shade[0]*e,shade[1]*e,shade[2]*e,1);uv.push(u*w*9,i*.16);if(S0)sk.push(...S0)}
  if(i<n-1)for(let k=0;k<4;k++){const A=i*4+k,B=i*4+(k+1)%4;idx.push(A,B,B+4,A,B+4,A+4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('skinIndex',new T.Uint8BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(sw),4,true));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setAttribute('kit',new T.Float32BufferAttribute(uv,2));if(S0){g.setAttribute('skin',new T.Float32BufferAttribute(sk,4));g.setAttribute('lm',new T.Float32BufferAttribute(new Float32Array(n*8),2))}g.setIndex(idx);g.computeVertexNormals();g.boundingSphere=new T.Sphere(V(0,1,0),2);return g
}
const smooth=(L,k=3)=>{for(let r=0;r<k;r++){const q=L.map(l=>l.p.clone()),o=L.map(l=>l.o.clone());for(let i=1;i<L.length-1;i++){L[i].p.copy(q[i]).multiplyScalar(2).add(q[i-1]).add(q[i+1]).multiplyScalar(.25);L[i].o.copy(o[i]).multiplyScalar(2).add(o[i-1]).add(o[i+1]).normalize()}}return L}
export function createGear({make,names}){
 const ix=Object.fromEntries(names.map((n,i)=>[n,i])),hulls=new Map()
 function dress(A){
  const f=A.f,J=f.J,sk=A.lods[0].skeleton,parts={},eye=f.eye,size=J[ix.head].y/1.71;let state='',room=null,sway=V(),last=V(),was=V(),packO=null
  const skinned=(g,m)=>{const o=new T.SkinnedMesh(g,m);o.bindMode='detached';o.bind(sk,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;A.root.add(o);return o}
  const off=k=>{for(const o of parts[k]||[]){A.loose(o);A.root.remove(o)}delete parts[k]}
  function pack(kind,color){
   off('pack');packO=null;if(!kind||!make)return;const o=make('pack_'+kind,{color});if(!o)return;let H=hulls.get(f.name);if(!H)hulls.set(f.name,H=hull(f,ix))
   const [w,h,d]=SIZE[kind],sho=J[ix.clavicle_l].y,cloth=o.children[0],list=[o],mid=(J[ix.spine_03].z+J[ix.clavicle_l].z)/2
   if(kind==='sling'){
    const C=V(0,J[0].y+.27*size,mid),back=H.reach(V(-.02,J[0].y+.16*size,mid),V(0,0,1),.06);A.attach(o,'spine_01',V(-.03,J[0].y+.17*size,mid+back.r+.004).sub(J[ix.spine_01]),new T.Quaternion().setFromEuler(new T.Euler(0,0,-.34)))
    const e=V(.50*size,1,0).normalize(),L=[];for(let i=0;i<=46;i++){const t=PI/2+.42+(PI*2-.80)*i/46,q=e.clone().multiplyScalar(-cos(t+PI)).addScaledVector(V(0,0,1),sin(t)).normalize(),r=H.reach(C,q);L.push({p:C.clone().addScaledVector(q,r.r+.006),o:H.face(r.at,q),skin:H.skin(r.at)})}
    list.push(skinned(belt(smooth(L,4),()=>.034,.0035,cloth,[.035,.032,.04]),cloth.material))
   }else{
    const y=sho+(kind==='trek'?.10:.035)*size-h/2*size,back=H.reach(V(0,y+h*.18,mid),V(0,0,1),.07);A.attach(o,'spine_03',V(0,y,mid+back.r-.004).sub(J[ix.spine_03]))
    for(const k of [-1,1]){const x=k*.098*size,C=V(x,sho-.20*size,mid),L=[];for(let i=0;i<=40;i++){const u=i/40,t=-.62+u*(3.95),side=t>1.75?min(1,(t-1.75)/1.0):0,q=V(k*side*(t>2.9?1.0-.55*(t-2.9):1)*1.05,cos(t)*(cos(t)<0?.72:1),-sin(t)).normalize(),r=H.reach(C,q);L.push({p:C.clone().addScaledVector(q,r.r+.004),o:H.face(r.at,q),skin:H.skin(r.at)})}
     // Both ends run into the pack itself.
     const top=V(k*w*.27*size,y+h*.42*size,mid+back.r+.012),low=V(k*w*.44*size,y-h*.36*size,mid+back.r+.020);L[0].p.copy(top);L[1].p.lerp(top,.35);L[40].p.copy(low);L[39].p.lerp(low,.45);L[38].p.lerp(low,.15)
     list.push(skinned(belt(smooth(L,4),u=>u<.48?.052*size:mixw(u),.007,cloth,[.03,.034,.038]),cloth.material))}
   }
   parts.pack=list;packO=A.piece(o);packO.home=packO.m.clone()
  }
  const mixw=u=>max(.022,.052-(u-.48)*.16)*size
  const rigid=(k,name,bone,at,rot,scale=1,color)=>{off(k);const o=make?.(name,{color});if(!o)return;A.attach(o,bone,at.clone().sub(J[ix[bone]]),rot);if(scale!==1){const p=A.piece(o);p.m.scale(V(scale,scale,scale))}parts[k]=[o]}
  function hands(){
   off('gloves');const g=f.lods[0],P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,part=g.attributes.part,idx=g.index.array,set=new Set(names.map((n,i)=>/^(hand|index|middle|ring|pinky|thumb)_/.test(n)?i:-1)),map=new Map(),pos=[],nor=[],si=[],sw=[],out=[]
   const ok=i=>part.getX(i)===0&&[0,1,2,3].reduce((s,k)=>s+(set.has(I.array[i*4+k])?W.array[i*4+k]:0),0)>120,put=i=>{if(!map.has(i)){map.set(i,pos.length/3);const e=.0022+.0006*sin(P.getX(i)*1900)*sin(P.getY(i)*1900);pos.push(P.getX(i)+N.getX(i)*e,P.getY(i)+N.getY(i)*e,P.getZ(i)+N.getZ(i)*e);nor.push(N.getX(i),N.getY(i),N.getZ(i));for(let k=0;k<4;k++){si.push(I.array[i*4+k]);sw.push(W.array[i*4+k])}}return map.get(i)}
   for(let t=0;t<idx.length;t+=3)if(ok(idx[t])&&ok(idx[t+1])&&ok(idx[t+2]))out.push(put(idx[t]),put(idx[t+1]),put(idx[t+2]))
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('normal',new T.Float32BufferAttribute(nor,3));q.setAttribute('skinIndex',new T.Uint8BufferAttribute(si,4));q.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(sw),4,true));q.setIndex(out);q.boundingSphere=new T.Sphere(V(0,1,0),2);parts.gloves=[skinned(q,WOOL)]
  }
  // o: {pack, color, shades, watch, helmet, cap, gloves, vest}
  function set(o){
   const key=JSON.stringify(o);if(key===state)return;const old=state?JSON.parse(state):{};state=key
   if(o.pack!==old.pack||o.color!==old.color)pack(o.pack,o.color??null)
   if(o.shades!==old.shades)o.shades?rigid('shades','life_shades','head',V(0,eye.y-.002,eye.z-.024*size),null,size):off('shades')
   if(o.helmet!==old.helmet)o.helmet?rigid('helmet','life_helmet','head',V(0,eye.y+.018*size,J[ix.head].z-.006),null,1.02*size,o.helmet===true?null:o.helmet):off('helmet')
   if(o.cap!==old.cap)o.cap?rigid('cap','life_cap','head',V(0,eye.y+.010*size,J[ix.head].z-.004),new T.Quaternion().setFromEuler(new T.Euler(-.10,0,0)),.98*size):off('cap')
   if(o.vest!==old.vest)o.vest?rigid('vest','life_vest','spine_03',V(0,J[ix.spine_03].y+.06*size,J[ix.spine_03].z-.02),null,size*.98):off('vest')
   if(o.gloves!==old.gloves)o.gloves?hands():off('gloves')
   if(o.watch!==old.watch){if(o.watch){const h=J[ix.hand_l],e=J[ix.lowerarm_l],d=h.clone().sub(e).normalize(),n=A.frame.l.N.clone().negate();n.addScaledVector(d,-n.dot(d)).normalize();const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(d.clone().cross(n),d,n));rigid('watch','life_watch','lowerarm_l',h.clone().addScaledVector(d,.022),q,.98*size)}else off('watch')}
   A.hat=o.helmet?1:o.cap?2:0
  }
  return {set,parts,
   // The pack lags a little behind the back it hangs on, more when it is full.
   sway(dt,load=0){if(!packO)return;const p=A.root.getWorldPosition(room||=V()),v=p.clone().sub(last).divideScalar(max(dt,1e-3));last.copy(p);if(v.lengthSq()>400)v.set(0,0,0);const a=v.clone().sub(was).divideScalar(max(dt,1e-3)).clampLength(0,14);was.copy(v);const q=A.root.getWorldQuaternion(new T.Quaternion()).invert();a.applyQuaternion(q);sway.x+=(max(-.05,min(.05,-a.z*.0022))-sway.x)*(1-exp(-dt*7));sway.z+=(max(-.05,min(.05,a.x*.0020))-sway.z)*(1-exp(-dt*7));
    const drop=min(.02,load*.0008);packO.m.copy(packO.home).multiply(M.makeRotationFromEuler(E.set(sway.x+min(.05,load*.0018),0,sway.z)));packO.m.elements[13]-=drop},
   // Taken off the shoulders: it hangs from the left hand while something is looked for.
   carried(on){if(!packO)return;const L=parts.pack;for(const o of L)o.visible=!on;if(on&&!packO.twin){const o=L[0].clone();o.visible=true;packO.twin=o;A.take('l',o,'pack')}else if(!on&&packO.twin){A.take('l',null);packO.twin=null}},
   get off(){return !!packO?.twin}}
 }
 const E=new T.Euler(),M=new T.Matrix4(),WOOL=new T.MeshStandardMaterial({color:0x33424e,roughness:.95})
 return dress
}
