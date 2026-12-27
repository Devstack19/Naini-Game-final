// The changing ground as it is seen and felt: sunken roads, stones, slides, barriers, repair crews, patches that stay, and tremors.
// The rules are in earth.js. One incident has one id, and everything that is affected by it asks here.
import * as E from './earth.js'
const {sin,cos,hypot,abs,min,max,PI,atan2,floor,ceil,round}=Math,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const UNTOUCHABLE=['willow','clinic','school'] // places a mission may need
// Another way round has to exist, and be short enough to be worth driving.
const roundFor=net=>e=>{const a=net.nodes[e.a],b=net.nodes[e.b],ux=(b.x-a.x)/e.d,uz=(b.z-a.z)/e.d,was=e.shut;e.shut=['foot','car'];const r=net.route({x:a.x-ux*5,z:a.z-uz*5},{x:b.x+ux*5,z:b.z+uz*5});e.shut=was||null;return !!r&&r.length<5200}
export function createGround(w){
 const {T,S,net,live,scene}=w,round=roundFor(net),SV=E.survey(w.survey,w.inLake,7),sites=E.choose(net,SV,{want:10,near:w.near,must:w.must(),avoid:w.avoid,seed:7,round})
 const byId=Object.fromEntries(sites.map(s=>[s.id,s]));let L=E.freshLand(7,1),rev=0,shown=new Map(),hourWas=null,pending=[],quake=null,quakeT=-1,active=[],patches=[]
 const at=(s,u,v)=>({x:s.x+s.ux*u+s.nx*v,z:s.z+s.uz*u+s.nz*v}),frame=(s,x,z)=>{const a=x-s.x,b=z-s.z;return [a*s.ux+b*s.uz,a*s.nx+b*s.nz]}
 for(const s of sites){ // v points uphill
  let nx=-s.uz,nz=s.ux;if(w.survey(s.x+nx*14,s.z+nz*14)<w.survey(s.x-nx*14,s.z-nz*14)){nx=-nx;nz=-nz}s.nx=nx;s.nz=nz}
 const open=()=>L.incidents.filter(i=>i.phase!=='done'),amount=I=>I.phase==='open'||I.phase==='reported'||I.phase==='checked'||I.phase==='supplied'?1:I.phase==='cleared'?.35:0
 // ---- the one height that feet, wheels and the drawn surface all use
 function delta(x,z){let d=0;for(const q of active){const a=x-q.s.x,b=z-q.s.z;if(a*a+b*b>1300)continue;const [u,v]=frame(q.s,x,z);d+=E.shape(q.I.kind,u,v,q.s.half,q.k)}return d}
 function refresh(){
  active=open().filter(i=>byId[i.site]&&amount(i)).map(I=>({I,s:byId[I.site],k:amount(I)}));patches=L.patches.filter(p=>byId[p.site]&&p.kind!=='stones')
  for(const s of sites)s.e.shut=null;for(const I of open())if(byId[I.site]&&I.shut.length)byId[I.site].e.shut=I.shut
  net.rev=(net.rev||0)+1;rev++;w.changed?.()
 }
 // ---- pictures
 const mats=live?{earth:new T.MeshStandardMaterial({vertexColors:true,roughness:.97}),rock:new T.MeshStandardMaterial({color:0x8a8378,roughness:.95,flatShading:true}),wood:new T.MeshStandardMaterial({color:0x5b4634,roughness:.95}),red:new T.MeshStandardMaterial({color:0xb93a26,roughness:.6}),white:new T.MeshStandardMaterial({color:0xdeddd4,roughness:.6}),grey:new T.MeshStandardMaterial({color:0x6d7072,roughness:.9}),cloth:new T.MeshStandardMaterial({color:0x2f6d8f,roughness:.9}),yellow:new T.MeshStandardMaterial({color:0xd8a21f,roughness:.6})}:null
 const cube=live&&new T.BoxGeometry(1,1,1),boulder=live&&(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.82+.22*sin(x*5.1+z*3.3)*cos(y*4.7)+.1*sin(z*9+x*7);p.setXYZ(i,x*k*1.1,y*k*.8,z*k)}g.computeVertexNormals();return g})()
 const lowered=new Map()
 // Vertices of the ordinary road and hillside go down where the ground has, so nothing old shows through the new surface.
 function lower(s,on){
  for(const m of w.skins()){
   const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere;if(hypot(c.center.x-s.x,c.center.z-s.z)>c.radius+36)continue
   const p=g.attributes.position;let touched=false;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(abs(x-s.x)>36||abs(z-s.z)>36)continue
    let key=lowered.get(p);if(!key)lowered.set(p,key=new Map());const y0=key.has(i)?key.get(i):p.getY(i),d=on?delta(x,z):0,near=on&&abs(d)>.015;if(near){key.set(i,y0);p.setY(i,y0+min(0,d)-.09);touched=true}else if(key.has(i)){p.setY(i,y0);key.delete(i);touched=true}}
   if(touched)p.needsUpdate=true
  }
 }
 function surface(s,color,test,lift,U=17,V0=-9,V1=26,step=1){
  const nu=ceil(2*U/step),nv=ceil((V1-V0)/step),pos=[],col=[],idx=[],keep=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=-U+i*step,v=V0+j*step,p=at(s,u,v),y=w.floorY(p.x,p.z)+lift;pos.push(p.x,y,p.z);const c=color(u,v,p);col.push(...c);keep.push(test(u,v,p))}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;if(keep[a]||keep[b]||keep[c]||keep[d])idx.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(floor((nu+1)*(nv+1)/2))<0){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}g.computeVertexNormals()}
  const m=new T.Mesh(g,mats.earth);m.receiveShadow=true;return m
 }
 const box=(G,m,x,y,z,a,sx,sy,sz,tilt=0)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.set(tilt,a,0,'YXZ');o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;G.add(o);return o}
 let sheet=null
 function notice(){if(sheet)return sheet;const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='#f1d64c';g.fillRect(0,0,512,160);g.fillStyle='#1b1b18';g.textAlign='center';g.font='700 54px sans-serif';g.fillText('ROAD WORK',256,66);g.font='600 44px sans-serif';g.fillText('आगे काम चालू है',256,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return sheet=new T.MeshStandardMaterial({map:t,roughness:.6,side:T.DoubleSide})}
 const guards=(s,I)=>I.shut.length?[-1,1].map(e=>({...at(s,e*(s.e.d/2-1.4),0),e})):[],facing=s=>atan2(s.ux,-s.uz)
 // ---- what stands in the way
 const walls=new Map()
 function bodies(I,s){
  const want=[];const a=facing(s);if(I.shut.includes('car'))for(const g of guards(s,I))want.push([g.x,g.z,s.half*2-.9,.3,-a,1])
  if(amount(I)===1&&['rockfall','slide','landslide'].includes(I.kind))for(const r of stones(I,s))if(r.r>.3){const p=at(s,r.u,r.v);want.push([p.x,p.z,r.r*1.5,r.r*1.5,0,r.r*1.6])}
  return want
 }
 function stones(I,s){if(I.kind==='settling')return [];if(!I.bodies_){const n={stones:9,rockfall:13,slide:9,landslide:18}[I.kind],R=E.rocks(I.day*31+s.tile,s,n);if(I.kind==='stones')for(const r of R)r.r=min(.24,r.r*.5);const f=(u,v)=>{const p=at(s,u,v);return w.floorY(p.x,p.z)-s.y};s.y??=w.floorY(s.x,s.z);Object.defineProperty(I,'bodies_',{value:R,enumerable:false,writable:true,configurable:true});Object.defineProperty(I,'floor_',{value:f,enumerable:false,configurable:true})}return I.bodies_}
 const restAll=(I,s)=>{const R=stones(I,s);for(let i=0;i<2600&&E.tumble(R,1/60,I.floor_).moving;i++);for(const r of R)r.rest=true}
 function solidify(I,s){for(const o of walls.get(I.id)||[])w.unsolid(o);walls.delete(I.id);if(I.phase!=='done')walls.set(I.id,bodies(I,s).map(b=>w.solid(...b)))}
 // ---- a site comes into view, or goes out of it
 function build(s){
  const I=open().find(i=>i.site===s.id),P=patches.filter(p=>p.site===s.id).pop(),G=new T.Group(),D={G,crew:[],rocks:null,I,rev};shown.set(s.id,D);lower(s,!!I&&amount(I)>0);scene.add(G);const a=facing(s),n=(u,v)=>.5+.5*sin(u*1.7+v*.9)*cos(v*1.3-u*.6)
  if(P)G.add(surface(s,(u,v)=>{const k=.052+.02*n(u*3,v*3);return [k,k,k*1.05]},(u,v)=>abs(u)<8.5+.8*n(1,v)&&abs(v)<s.half-.15,.052,11,-s.half,s.half,.5))
  if(!I)return D
  if(amount(I)>0){
   const mud=I.kind!=='settling',road=v=>abs(v)<s.half
   G.add(surface(s,(u,v)=>{const k=n(u,v),d=E.shape(I.kind,u,v,s.half,1);if(I.kind==='settling')return road(v)?[.12+.03*k,.118+.03*k,.115+.03*k]:[.17+.05*k,.13+.04*k,.085];return d<-.05?[.36+.08*k,.25+.05*k,.15+.03*k]:[.20+.08*k,.145+.05*k,.09+.03*k]},(u,v,p)=>abs(delta(p.x,p.z))>.02,.045,20,-10,32,mud?1:.8))
   if(I.kind==='settling'||I.phase==='open'&&I.kind!=='landslide'){const V=[.25,-.6,-1.1];V.forEach((v0,k)=>{let u=-9+k*3;while(u<9-k*2){const v=v0+.35*sin(u*.8+k*2)+.12*sin(u*3.1),p=at(s,u,v),q=at(s,u+.62,v0+.35*sin((u+.62)*.8+k*2)+.12*sin((u+.62)*3.1)),b=atan2(q.x-p.x,q.z-p.z),mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};box(G,mats.wood.crack||=new T.MeshBasicMaterial({color:0x0c0b0a}),mid.x,w.floorY(mid.x,mid.z)+.052,mid.z,b,.03+.05*n(u,k),.012,.7);u+=.6}})
    const m=at(s,3,-s.half-.35),o=box(G,mats.white,m.x,w.floorY(m.x,m.z)+.42,m.z,-a,.14,.95,.14);o.rotation.z=.3;const b=at(s,3,-s.half-.35);box(G,mats.red,b.x-.12,w.floorY(b.x,b.z)+.72,b.z,-a,.15,.16,.15).rotation.z=.3}
   if(I.kind==='landslide'||I.kind==='slide')for(let i=0;i<(I.kind==='landslide'?6:2);i++){const p=at(s,(E.luck(i,s.tile,41)-.5)*13,E.luck(i,s.tile,42)*7),l=2.4+E.luck(i,s.tile,43)*3;const o=new T.Mesh(w.trunk||=new T.CylinderGeometry(.13,.19,1,9),mats.wood);o.position.set(p.x,w.floorY(p.x,p.z)+.24,p.z);o.rotation.set(PI/2-.12,E.luck(i,s.tile,44)*6,0,'YXZ');o.scale.y=l;o.castShadow=true;G.add(o)}
   const R=stones(I,s);if(R.length){const im=new T.InstancedMesh(boulder,mats.rock,R.length);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;G.add(im);D.rocks=im}
  }
  for(const g of guards(s,I)){const y=w.floorY(g.x,g.z),W=s.half*2-.9;for(const h of [.95,.5]){box(G,mats.white,g.x,y+h,g.z,-a,W,.2,.05);for(let i=0;i<W/1.1;i++){const o=(-W/2+.5+i*1.1),x=g.x+cos(a)*o,z=g.z+sin(a)*o;box(G,mats.red,x,y+h,z,-a,.5,.202,.054)}}for(const o of [-W/2+.2,W/2-.2])box(G,mats.grey,g.x+cos(a)*o,y+.5,g.z+sin(a)*o,-a,.07,1.05,.5)
   const m=new T.Mesh(new T.PlaneGeometry(1.5,.47),notice());m.position.set(g.x+s.ux*g.e*.08,y+1.45,g.z+s.uz*g.e*.08);m.rotation.y=-a+(g.e<0?0:PI);G.add(m)}
  if(['supplied','cleared'].includes(I.phase)){const p=at(s,-6.5,-s.half+.5),y=w.floorY(p.x,p.z);for(let i=0;i<9;i++)box(G,mats.grey,p.x+(i%3)*.42-.4,y+.14+floor(i/3)*.2,p.z+(i%2)*.25,-a+i*.13,.4,.19,.28);box(G,mats.cloth,p.x+s.ux*1.8,y+.35,p.z+s.uz*1.8,-a,1.3,.7,1);box(G,mats.yellow,p.x+s.ux*3.4,y+.45,p.z+s.uz*3.4,-a,.9,.06,.6);D.site=p
   for(let i=0;i<2;i++){const g=w.human(false,i?0xc7641e:0x3b6a4c,null),q=at(s,-3+i*4.5,.4-i);g.userData.keep=true;g.position.set(q.x,w.floorY(q.x,q.z),q.z);g.rotation.y=i*2;scene.add(g);D.crew.push(g)}}
  if(D.rocks)place(D,s,I);return D
 }
 function place(D,s,I){const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),A=new T.Vector3(),B=new T.Vector3();stones(I,s).forEach((r,i)=>{const p=at(s,r.u,r.v);q.setFromEuler(e.set(r.turn,r.turn*.7+i,r.turn*.4));D.rocks.setMatrixAt(i,M.compose(A.set(p.x,s.y+r.y-r.r*.12,p.z),q,B.setScalar(r.wait>0?.001:r.r)))});D.rocks.instanceMatrix.needsUpdate=true}
 function clear(id){const D=shown.get(id);if(!D)return;shown.delete(id);lower(byId[id],false);scene.remove(D.G);D.G.traverse(o=>{if(o.geometry&&o.geometry!==cube&&o.geometry!==boulder&&o.geometry!==w.trunk)o.geometry.dispose()});for(const g of D.crew)w.gone(g)}
 // ---- days
 let falling=null
 function start(s,kind,day,seen){
  const I=E.begin(SV,L,s,kind,day);refresh();const near=live&&dist(w.avatar,s)<150;if(seen&&near){stones(I,s);falling={I,s};w.rumble?.(kind)}else restAll(I,s);solidify(I,s)
  if(seen){w.toast(near?E.HAPPEN[kind].name+' ahead!':'News: '+E.HAPPEN[kind].name.toLowerCase()+' on '+s.road,5)}
  w.news?.(I,s,'open');return I
 }
 function morning(d){ // the day d has ended
  const kinds=[];const news=[];for(const s of sites){const k=s.tile,u=E.unrest(SV,L,k)+(L.shake&&d-L.shake.day<3?.12:0),was=L.state[s.id]?.[0]||'calm',now=E.settleState(was,u);if(now!==was){L.state[s.id]=[now,d];if(now==='creeping'&&!L.incidents.some(i=>i.site===s.id&&i.phase!=='done'))news.push(s)}}
  const wet=[0,1,2].reduce((n,i)=>n+E.dayOfRain(L,d-i),0),first=!L.incidents.length&&d>=4&&wet>35
  for(const s of sites){if(open().length+pending.length>=2)break;if(L.incidents.some(i=>i.site===s.id&&(i.phase!=='done'||d-i.done<45))||pending.some(p=>p.site===s.id))continue;const u=E.unrest(SV,L,s.tile);if(first&&s===(sites.find(q=>w.must().includes(q.e))||sites[0])){pending.push({site:s.id,kind:'settling',day:d+1,hour:9+E.luck(d,L.seed,5)*3});break}
   if(L.state[s.id]?.[0]==='loose'&&E.luck(d,L.seed,s.tile+901)<.05*(u-.86)/.14)pending.push({site:s.id,kind:E.severity(SV.kind[s.tile],u),day:d+1,hour:7+E.luck(d,L.seed,s.tile)*13})}
  for(const [I,p] of E.works(L,d+1)){solidify(I,byId[I.site]);w.news?.(I,byId[I.site],p);kinds.push(p)}
  // Buildings carry the days too.
  for(const r of w.places()){const k=E.tileAt(r.x,r.z),b=L.built[r.id]||={};E.weigh(b,{damp:k<0?.2:L.t.damp[k],sunk:k<0?0:L.t.sunk[k],support:k<0?1:L.t.support[k]});if(b.shut&&b.shut<=d+1){E.mend(b,d+1);delete b.shut}
   else if(!b.shut&&b.word==='poor'&&!r.safe&&!Object.values(L.built).some(q=>q.shut))b.shut=d+4
   else if(b.word==='poor'&&r.safe||b.word==='needs work'&&d-(b.asked||0)>30){b.asked=d;if(E.luck(d,k,77)<.5)E.mend(b,d)}}
  quake=w.quakes()?E.tremor(d+1,L.seed):null
 }
 function hydrate(){L=E.unpack(S.land);L.day=max(L.day,1);L.sites=Object.fromEntries(sites.map(s=>[s.id,s.tile]));for(const id of [...shown.keys()])clear(id);for(const k of [...walls.keys()]){for(const o of walls.get(k))w.unsolid(o);walls.delete(k)}pending=(S.land?.pending||[]).slice();quake=w.quakes()?E.tremor(S.day,L.seed):null;refresh();for(const I of open())if(byId[I.site]){restAll(I,byId[I.site]);solidify(I,byId[I.site])}hourWas=null}
 function tick(dt,a){
  const now=S.day*24+S.hour;if(hourWas!=null&&now>hourWas&&now-hourWas<24){const mm=(E.HOURLY[S.weather]||0)*(now-hourWas);L.wet[S.day]=(L.wet[S.day]??0)+mm}hourWas=now
  if(L.day<S.day){let n=0;while(L.day<S.day&&n++<800){const d=L.day;E.step(SV,L);morning(d);if(d<S.day-1)fire(d+1,24)}refresh()}
  fire(S.day,S.hour)
  if(quake&&quakeT<0&&S.day===quake.day&&S.hour>=quake.hour&&L.shake?.day!==quake.day)tremble(quake)
  if(quakeT>=0){quakeT+=dt;const k=E.shaking(quake,a,quakeT);w.shaken?.(k,quakeT);if(quakeT>quake.long){quakeT=-1;w.toast('It has stopped. The works office will look at roads and walls',5);w.news?.(null,null,'tremor')}}
  if(falling){const {I,s}=falling,m=E.tumble(stones(I,s),min(dt,.034),I.floor_);const D=shown.get(s.id);if(D?.rocks)place(D,s,I);if(m.dust>.4)w.dust?.(at(s,0,s.half),m.dust);if(!m.moving){for(const r of stones(I,s))r.rest=true;solidify(I,s);falling=null}}
  if(live)for(const s of sites){const d=dist(a,s),D=shown.get(s.id),need=open().some(i=>i.site===s.id)||patches.some(p=>p.site===s.id);if(D&&(d>330||D.rev!==rev||!need)){clear(s.id)}if(need&&d<300&&!shown.has(s.id))build(s);const N=shown.get(s.id);if(N)N.crew.forEach((g,i)=>{const on=S.hour>8&&S.hour<18.5&&!['rain','storm'].includes(S.weather);g.visible=on&&d<120;if(g.visible){g.pose((g.t_=(g.t_||i)+dt*2.2),.05,false,false,false);if(g.actor)g.actor.mood.pose='use'}})}
 }
 // Never under somebody's wheels: it waits until the stretch is empty, for as long as they stay on it.
 const busy=s=>w.cars().some(v=>v.visible!==false&&dist(v.position,s)<s.e.d/2+7)||dist(w.avatar,s)<s.e.d/2+7
 function fire(day,hour){for(let i=pending.length-1;i>=0;i--){const p=pending[i],s=byId[p.site];if(!s||p.day<day||p.day===day&&p.hour<=hour){if(s&&(w.holding()||day===S.day&&busy(s)&&S.hour<23))continue;pending.splice(i,1);if(s)start(s,p.kind,day,day===S.day)}}}
 function tremble(q){quakeT=0;quake=q;L.shake={day:q.day,size:+q.size.toFixed(2)};for(const r of w.places()){const k=E.shaking(q,r,q.long*.2),b=L.built[r.id]||={};E.weigh(b,{damp:.3,sunk:0,support:1,shake:k},0)}for(const s of sites){const k=E.shaking(q,s,q.long*.2);L.t.support[s.tile]=max(.3,L.t.support[s.tile]-k*.12)}w.toast('The ground is trembling',3)}
 // ---- what the player can do at the place itself
 function near(a){
  for(const I of open()){const s=byId[I.site];if(!s||dist(a,s)>s.e.d/2+5)continue
   if(!I.photo&&I.phase==='open')return {label:'Photograph the damage',run(){I.photo=true;w.photo(E.HAPPEN[I.kind].name+', '+s.road);w.toast('Now report it: E again, or Works on the phone',4)}}
   if(I.phase==='open')return {label:'Report it to the works office',run:()=>tell(I)}
   if((I.phase==='supplied'||I.phase==='cleared')&&I.helped!==S.day)return {label:I.phase==='supplied'?'Lend a hand clearing':'Lend a hand with the surface',run:()=>help(I)}
   return {label:E.HAPPEN[I.kind].name,run:()=>w.say([['Works office',E.HAPPEN[I.kind].cue],['Works office',E.PHASE_TEXT[I.phase]+'. About '+max(1,I.left)+(I.left===1?' day':' days')+' of work left.']])}
  }
  for(const p of patches){const s=byId[p.site],k=s.tile;if(dist(a,at(s,0,s.half+.6))>2.6)continue;const left=Object.keys(E.CARE).filter(c=>!(L.care[k]||[]).includes(c));if(left.length)return {label:'Look after this bank',run:()=>w.say([['Works office','It holds for now. What we do before the next rains decides how long.']],null,[...left.map(c=>({label:E.CARE[c].name+'  ₹'+E.CARE[c].cost,run(){if(w.pay(E.CARE[c].cost,E.CARE[c].name+', '+s.road)){E.tend(L,k,c);w.toast(E.CARE[c].does+' from now on',4);w.save()}}})),{label:'Leave it'}])}}
  return null
 }
 function tell(I){if(!E.report(L,I.id,S.day))return false;w.thank(I,I.photo?2:1);refresh();w.toast('Reported. Reference '+I.id,4);w.news?.(I,byId[I.site],'reported');w.save();return true}
 function help(I){if(I.helped===S.day)return false;I.helped=S.day;w.shift(I.phase==='supplied'?'Clearing stones':'Laying the surface',()=>{E.labour(L,I,1,S.day);refresh();solidify(I,byId[I.site]);w.reward(350,'Road repair, '+byId[I.site].road,I.id+'.'+S.day);w.save()});return true}
 const words=I=>E.HAPPEN[I.kind].name+' on '+byId[I.site].road
 return {delta,tick,hydrate,near,tell,help,start,morning,refresh,sites,byId,at,get L(){return L},get rev(){return rev},open,words,survey:SV,
  pack:()=>E.pack({...L,pending,sites:undefined}),shut:(cls='car')=>open().filter(i=>byId[i.site]&&i.shut.includes(cls)),closed:id=>(L.built[id]?.shut||0)>S.day,tremble,get shaking(){return quakeT>=0},
  forecast(){const u=sites.map(s=>E.unrest(SV,L,s.tile));const m=max(...u);return m>1?'Slopes are loose in places':m>.82?'Slopes are creeping':m>.62?'Slopes are damp':'Slopes are quiet'},
  // A stop line for traffic just short of anything closed.
  things(){const o=[];for(const I of open())if(I.shut.includes('car')&&byId[I.site])for(const g of guards(byId[I.site],I))o.push({x:g.x,z:g.z,r:byId[I.site].half,vx:0,vz:0,kind:'still',g:null});return o},
  mendBuilding(id,day){const b=L.built[id];if(b){E.mend(b,day);delete b.shut}},shown,restAll}
}
