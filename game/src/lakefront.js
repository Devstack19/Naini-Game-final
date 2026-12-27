// Naina Devi temple court, Bhotia Market and the Thandi Sadak walk. Traders and prices are data in missions.json.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,hypot,PI,atan2,floor,max,min,abs}=Math
export const TEMPLE={x:-936.4,z:-1025.2},GATE={x:-955,z:-1036}
export const aartiAt=h=>h>=18&&h<19
export function lakefront(w){
 const w_=w // the modelled pieces, when there is a graphics card: w_.piece(name,x,y,z,a,options)
 const {T,stamp,block,solid,ground,floorY,roadAt,inside,obstacle,sign,scene,mat,cube,cyl,sphere,cone,rock,chance,lamp,traders,city}=w
 const uses=[],stalls=[],seats=[],pick=(a,k)=>a[floor(k)%a.length]
 const wool=[0x8e2f3c,0x2f5070,0xc08a3a,0x4d6b45,0x7b4a78,0xc9b79a],stock={wool,shawls:wool,shoes:[0x3a2a22,0x7a4a2c,0x22262b,0xb08a5c],copper:[0xb5673a,0xd08a4a,0xc9a04a],trinkets:[0x2f8f9a,0xd9534a,0xe8b84c,0x8a5aa0,0xf0e6cf],spices:[0xc93f1c,0xe0a92e,0x7a8a3a,0x8a4a24,0xe8d8a8],momos:[0xc9ccca,0xf2ece0],toys:[0xd23b2f,0x2f6fb0,0xe8c13c,0x3f9a5a],flowers:[0xf08a1c,0xf6b81e,0xc92f3a,0xf3e6d0],corn:[0xe8c24a,0x9ab04a],tea:[0xb98d57,0xe9dcc2],tickets:[0xf0e6cf,0xe6d2a0,0xcfe0cf],offerings:[0xf08a1c,0xd6a244,0xc92f3a]}
 // ---- one trader's stall. `a` points from the keeper to the customer.
 function stall(d,x,z,a){
  const y=max(...[[0,0],[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]].map(([u,v])=>floorY(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v))),dip=y-min(...[[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]].map(([u,v])=>floorY(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v))),c=d.canopy?+d.canopy:0xb23a32,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
  const put=(u,h,v,W,H,D,col,g,tilt)=>{const [X,Z]=at(u,v);stamp(X,y+h,Z,W,H,D,col,a,g,tilt)}
  const r={store:d,stall:true,keeper:at(0,-.35),front:at(0,1.6),door:at(0,1.6),face:a,lamp:[...at(0,.1)]};r.lamp.splice(1,0,y+2.1)
  const G=stock[d.kind]||stock.trinkets,made=w_.piece&&w_.model('stall_'+d.kind)
  if(dip>.12)put(0,-(dip+.2)/2-.01,0,3.4,dip+.2,2.4,0x8f8675) // level footing on a slope
  if(made){if(d.kind!=='offerings')w_.piece('stall_base',x,y,z,a,{color:c,near:70});w_.piece('stall_'+d.kind,x,y,z,a,{near:60})}
  if(d.kind==='offerings'){ // the priest's low table, no canopy
   solid(x,z,1.8,1.2,a,1);if(!made){put(0,.3,.35,1.7,.6,.7,0x8d2f28);put(0,.62,.35,1.8,.06,.8,0xd6a244)
   for(let i=0;i<9;i++)put(-.7+i*.17,.7,.35+(i%3-1)*.18,.07,.07,.07,G[i%3],rock);put(.6,.72,.3,.16,.05,.16,0xd6a244,cyl);}r.shutter={visible:false}
  }else{
   solid(x,z,3.1,2.1,a,1.6)
   if(!made){
   put(0,.46,.55,2.9,.92,.8,0x73513a);put(0,.94,.55,3.05,.05,.95,0xa98a62)
   for(const u of [-1.5,1.5])for(const v of [-1,1]){const h=v>0?2.27:2.42;put(u,h/2,v,.05,h,.05,0x5e6361)}
   put(0,2.42,.05,3.5,.05,2.6,c,cube,.12);for(let i=0;i<7;i++)put(-1.5+i*.5,2.2,1.32,.48,.24,.03,i%2?0xeee2c8:c)
   put(0,1.25,-1.03,3,2.3,.04,0x9c8f78);put(0,2.15,.1,.09,.12,.09,0xfff0c8,sphere)
   const flat=(n,W,H,D,g,rise=1)=>{for(let i=0;i<n;i++)for(let j=0;j<2;j++){const t=chance(x+i,z+j),hh=H*(1-.4*t*rise);put(-1.35+(i+.5)*2.7/n,.97+hh/2,.36+j*.4,W,hh,D,pick(G,t*9.7+i),g)}}
   if(d.kind==='wool'||d.kind==='shawls'){ // folded woollens in uneven piles, shawls with a woven border and fringe behind them
    for(let i=0;i<6;i++)for(let j=0;j<2;j++){const t=chance(x+i,z+j),n=4+floor(t*4);for(let k=0;k<n;k++){const q=chance(x+i*7+k,z+j*3);put(-1.13+i*.45+(q-.5)*.03,.99+k*.048,.36+j*.4+(chance(k,x+i)-.5)*.03,.38+q*.04,.044,.31+q*.04,pick(G,q*9.7+i+k))}}
    for(let i=0;i<5;i++){const c=wool[(i+floor(abs(x)))%6],X=-1.2+i*.6;put(X,1.62,-.95,.5,1.12,.022,c);for(const y of [1.12,1.2,2.1])put(X,y,-.937,.5,.03,.012,wool[(i+3)%6]);for(let k=0;k<12;k++)put(X-.235+k*.0427,1.03,-.95,.012,.07,.01,c)}}
   else if(d.kind==='shoes'){flat(8,.12,.12,.3);for(let j=0;j<3;j++){put(0,1.1+j*.42,-.9,2.8,.03,.25,0x6b4d35);for(let i=0;i<9;i++)put(-1.25+i*.31,1.18+j*.42,-.88,.11,.12,.24,G[(i+j)%4])}}
   else if(d.kind==='copper'){flat(6,.16,.3,.16,cyl);for(let i=0;i<6;i++)put(-1.2+i*.48,1.75,-.9,.17,.17,.05,G[i%3],sphere)}
   else if(d.kind==='spices'){for(let i=0;i<7;i++)for(let j=0;j<2;j++){put(-1.2+i*.4,1.02,.36+j*.4,.17,.1,.17,0xb9a27a,cyl);put(-1.2+i*.4,1.15,.36+j*.4,.15,.2,.15,G[(i+j*3)%5],cone)}}
   else if(d.kind==='momos'||d.kind==='tea'){for(const u of [-.8,.1])for(let i=0;i<(d.kind==='tea'?1:4);i++)put(u,1.05+i*.16,.6,.3,.14,.3,i%2?0xd9dcd8:0xb4b8b6,cyl);if(d.kind==='tea')put(-.8,1.3,.6,.2,.3,.2,0xc9ccca,cyl);for(let i=0;i<6;i++)put(.65+i%3*.22,1.02,.4+(i>2)*.3,.05,.1,.05,0xc98f5a,cyl)}
   else if(d.kind==='flowers'){flat(8,.17,.2,.17,rock);for(let i=0;i<7;i++)for(let j=0;j<7;j++)put(-1.3+i*.43,2.05-j*.13,-.7,.06,.07,.06,G[(i+(j>3))%3],rock)}
   else if(d.kind==='corn'){put(-.7,1.02,.55,.42,.14,.34,0x2b2b2b);put(-.7,1.1,.55,.36,.05,.28,0xe0521c);for(let i=0;i<9;i++)put(.1+i*.14,1.03,.55,.05,.07,.26,G[i%2],sphere)}
   else flat(8,.13,.22,.13,d.kind==='toys'||d.kind==='tickets'?undefined:rock)
   }
   const [X,Z]=at(0,1.36);sign(d.sign,X,Z,a,d.color,2.7,y+2.72).userData.reach=70
   const g=new T.Mesh(new T.BoxGeometry(3.02,1.5,.06),mat(0x4f6a7a));g.position.set(at(0,1.02)[0],y+1.62,at(0,1.02)[1]);g.rotation.y=a;g.visible=false;scene.add(g);r.shutter=g;lamp(...r.lamp,.3)
  }
  r.gate=open=>{r.open=open};r.gate(false);stalls.push(r)
 }
 const from=place=>traders.filter(d=>d.place===place)
 // ---- Bhotia Market: two facing rows with cloth strung over the aisle
 from('market').forEach((d,i)=>stall(d,-998+(i>>1)*4.4,i%2?-1074:-1081,i%2?PI:0))
 for(let i=0;i<4;i++){const x=-1000+i*4.6;for(let j=0;j<9;j++){const t=j/4-1;stamp(x+2,3.35-.45*(1-t*t),-1077.5+t*2.6,.26,.22,.012,[0x2f5c9a,0xf0ead8,0xc93f2c,0x3f7f4a,0xe6b23a][j%5],PI/2)}}
 for(let x=-1001;x<-982;x+=1.5)for(let z=-1079;z<-1075;z+=1.5)stamp(x,floorY(x,z)+.005,z,1.46,.05,1.46,pick([0x9c917f,0xa79c8a,0x8f8573],chance(x,z)*9))
 // ---- temple court
 const C=TEMPLE,G=GATE,red=0xa8322a,gold=0xd6a244,cream=0xeadfc9
 for(let x=-967;x<-919;x+=1.5)for(let z=-1041;z<-1010;z+=1.5){
  const way=x<-949&&abs(z+1036.5)<2.6
  if(!way&&(x<-950||z<-1036)||inside(x+1,z)||inside(x,z)||roadAt(x,z).gap<.6||abs(floorY(x,z))>.3)continue
  const o=obstacle(x,z,.5);if(o&&o.h!==7)continue
  stamp(x,floorY(x,z)+.004,z,1.47,.05,1.47,(Math.round((x+z)/1.5)&1)?0xe4dccb:0xb8aa94)
 }
 // Gate with a hanging bell
 for(const s of [-1,1]){
  const z=G.z+s*2.6;stamp(G.x,1.9,z,1,3.8,1,cream);stamp(G.x,.25,z,1.25,.5,1.25,0x9b8f7c);stamp(G.x,3.5,z,1.2,.18,1.2,gold);stamp(G.x,5.25,z,.62,1.1,.62,red,PI/8,cone);stamp(G.x,5.9,z,.1,.2,.1,gold,0,sphere);solid(G.x,z,1.1,1.1,0,4)
  for(const h of [1,1.9,2.8])stamp(G.x-.52,h,z,.04,.55,.6,red)
  const l=s<0?4.6:3,q=z+s*(l/2+.5);stamp(G.x,.6,q,.35,1.2,l,0xd8cab0);stamp(G.x,1.24,q,.5,.12,l,red);solid(G.x,q,.4,l,0,1.3)
 }
 stamp(G.x,4.2,G.z,1.1,.8,6.6,0xe6d3ae);stamp(G.x,4.68,G.z,1.4,.18,7,red);stamp(G.x,5.4,G.z,1.1,1.4,1.1,red,PI/8,cone);stamp(G.x,6.25,G.z,.16,.3,.16,gold,0,sphere)
 sign('नैना देवी मंदिर  ·  NAINA DEVI',G.x-.6,G.z,-PI/2,'#8d2f28',4.2,4.2);sign('NAINI LAKE GHAT',G.x+.6,G.z,PI/2,'#8d2f28',3.2,4.2)
 const bell=(x,y,z,k)=>{stamp(x,y+.32*k,z,.02,.3*k,.02,0x4a4038);stamp(x,y,z,.17*k,.34*k,.17*k,gold,0,cone);stamp(x,y-.17*k,z,.19*k,.06*k,.19*k,0xb98632,0,cyl)}
 bell(G.x,3.15,G.z,1.9)
 const garland=(a,b,sag)=>{const n=max(4,floor(hypot(b[0]-a[0],b[2]-a[2])/.24));for(let i=0;i<=n;i++){const t=i/n;stamp(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t,.09,.09,.09,i%3?0xf08a1c:0xf6c21e,0,rock)}}
 garland([G.x-.6,3.7,G.z-2.1],[G.x-.6,3.7,G.z+2.1],.45)
 for(const z of [-6,6])garland([C.x-6.6,3.7,C.z+z*.8],[C.x-2.6,3.7,C.z+z*.45],.5)
 // Bell rail, lamp column, fire pit, tree platform, small shrine
 {const x=C.x+2.4,z=C.z+11.2;for(const u of [-3.4,0,3.4]){stamp(x+u,1.25,z,.14,2.5,.14,red);solid(x+u,z,.2,.2,0,2.5)}stamp(x,2.5,z,7.2,.14,.16,red);for(let i=0;i<11;i++)bell(x-3+i*.6,2.05-.08*(i%2),z,.8+.3*(i%3===1))
  uses.push({x,z,r:2.6,label:'Ring the bells',run:g=>{g.tone(1046,1.1,1038);g.tone(784,1.5,778);g.toast('The bells carry across the lake')}})}
 uses.push({x:G.x,z:G.z,r:1.5,label:'Ring the gate bell',run:g=>{g.tone(660,1.7,652);g.toast('The bell answers from the hills')}})
 const glow=[]
 {const x=C.x+9.6,z=C.z+7;stamp(x,.35,z,1.1,.7,1.1,0x9b8f7c,PI/8,cyl);for(let i=0;i<6;i++){const r=.75-i*.09;stamp(x,.95+i*.62,z,r*.6,.62,r*.6,cream,0,cyl);stamp(x,1.2+i*.62,z,r,.07,r,gold,0,cyl);for(let k=0;k<8;k++)glow.push([x+cos(k*PI/4)*r*.88,1.31+i*.62,z+sin(k*PI/4)*r*.88])}stamp(x,4.85,z,.16,.4,.16,gold,0,cone);solid(x,z,1.6,1.6,0,4);lamp(x,3.4,z)}
 {const x=C.x+8,z=C.z+12.6;stamp(x,.2,z,1.5,.4,1.5,0x8a4a34);stamp(x,.42,z,1,.06,1,0x2a2320);for(let i=0;i<4;i++)stamp(x,.5+i*.05,z,.8,.07,.1,0x6b4a2c,i*.8);solid(x,z,1.5,1.5,0,.5)}
 {const x=C.x-9,z=C.z+1;stamp(x,.28,z,1.7,.56,1.7,0xcabda5,PI/8,cyl);stamp(x,.58,z,1.85,.08,1.85,red,PI/8,cyl);for(let i=0;i<9;i++)stamp(x,1+i*.13,z,.4,.03,.4,i%2?0xe0a92e:0xc92f3a,i,cyl);solid(x,z,3.2,3.2,0,.7)}
 {const x=C.x-8.4,z=C.z+10.2,o=0xe0661c;stamp(x,1.2,z,1.7,2.4,.9,cream);stamp(x,1.25,z+.42,1.2,1.8,.1,0x5a2a22);stamp(x,2.5,z,2,.2,1.2,red);stamp(x,3.1,z,.8,1.1,.8,red,PI/8,cone);stamp(x,1,z+.5,.26,.45,.16,o,0,sphere);stamp(x,1.6,z+.5,.16,.18,.15,o,0,sphere);stamp(x,1.83,z+.5,.14,.2,.14,gold,0,cone);stamp(x+.34,1.1,z+.52,.05,.8,.05,gold);solid(x,z,1.8,1.2,0,3)}
 // Lions guard the lakeside door; the priest stands between them.
 for(const s of [-1,1]){const x=C.x+5.3,z=C.z+s*2.7,c=0xe9c79a;stamp(x,.3,z,1.6,.6,.9,0xb8aa94);stamp(x-.1,.95,z,.62,.36,.32,c,0,sphere);stamp(x+.42,1.3,z,.36,.4,.36,0xb5682c,0,sphere);stamp(x+.56,1.34,z,.27,.28,.25,c,0,sphere);stamp(x+.8,1.27,z,.12,.11,.13,0x8a4a24,0,sphere);for(const q of [-.17,.17]){stamp(x+.4,.78,z+q,.13,.45,.13,c);stamp(x+.4,1.62,z+q*1.4,.09,.1,.05,0xb5682c,0,sphere)}stamp(x-.75,1.2,z,.05,.5,.05,c);solid(x,z,1.7,1,0,1.6)}
 from('temple').forEach(d=>d.kind==='offerings'?stall(d,C.x+5.2,C.z,PI/2):stall(d,-961,-1041.8,0))
 // Lamps along the water. Visitors light them one by one; all burn at evening aarti.
 const ledge=[];for(let z=-1030;z<=-1014;z+=.8){let x=-926;while(!inside(x+.3,z)&&x<-915)x+=.2;ledge.push([x-1.5,z])}
 for(const [x,z] of ledge){stamp(x,.17,z,.5,.34,.82,0xcabda5);stamp(x,.36,z,.09,.05,.09,0x9a5a34,0,cyl)}
 for(let i=0;i<ledge.length;i+=4)solid(ledge[i][0],ledge[i][1]+1.2,.5,3.2,0,.36)
 const flameAt=[...ledge.map(([x,z])=>[x,.45,z]),...glow],flames=new T.InstancedMesh(new T.ConeGeometry(.035,.14,5),new T.MeshBasicMaterial({color:0xffc04a}),flameAt.length),m=new T.Matrix4()
 flameAt.forEach((p,i)=>flames.setMatrixAt(i,m.makeTranslation(...p)));flames.count=0;flames.frustumCulled=false;scene.add(flames)
 // ---- Thandi Sadak
 const line=city.roads.find(r=>r[1]==='Thandi Sadak'),W=line[0],way=[];let run=0
 for(let j=1;j<line[2].length;j++){const [x,z]=line[2][j-1],[u,v]=line[2][j],l=hypot(u-x,v-z);way.push({x,z,dx:(u-x)/l,dz:(v-z)/l,from:run,l});run+=l}
 const along=d=>{const s=way.find(s=>d<=s.from+s.l)||way[way.length-1],t=d-s.from;return {x:s.x+s.dx*t,z:s.z+s.dz*t,dx:s.dx,dz:s.dz}}
 const side=(d,o)=>{const p=along(d);return {x:p.x+p.dz*o,z:p.z-p.dx*o,a:atan2(p.dz,-p.dx),lie:atan2(p.dx,p.dz)}} // positive is the lake side
 const shore=d=>{for(let o=2;o<20;o+=.5){const q=side(d,o);if(inside(q.x,q.z))return o}return 20}
 const START=112,END=run-12,free=(q,r)=>!obstacle(q.x,q.z,r)&&!inside(q.x,q.z)&&roadAt(q.x,q.z).gap>r
 for(let d=START;d<END;d+=1.3)for(const o of [-W-.14,W+.14]){const q=side(d,o);if(roadAt(q.x,q.z).gap<.08||inside(q.x,q.z))continue;const k=floor(d/1.3);stamp(q.x,floorY(q.x,q.z)+.04,q.z,.26,.16,1.26,[0x9b917f,0xa79c8a,0x8b8272][k%3],q.lie)}
 let benches=0
 for(let d=START+14;d<END;d+=42){
  const q=side(d,W+1.15);if(shore(d)<W+2.4||!free(q,.7))continue
  const y=floorY(q.x,q.z),a=q.a;benches++
  stamp(q.x,y+.03,q.z,2.3,.08,1.3,0xa79c8a,a);if(w_.piece)w_.piece('bench_park',q.x,y+.07,q.z,a);else{stamp(q.x,y+.46,q.z,1.8,.07,.46,0x7b5233,a);stamp(q.x-sin(a)*.24,y+.8,q.z-cos(a)*.24,1.8,.4,.06,0x7b5233,a);for(const e of [-1,1])stamp(q.x+cos(a)*e*.7,y+.4,q.z-sin(a)*e*.7,.08,.8,.5,0x2f4a42,a)}
  solid(q.x,q.z,1.8,.5,a,.9);for(const e of [-.45,.45])seats.push({x:q.x+cos(a)*e,z:q.z-sin(a)*e,a:PI-a,y})
  uses.push({x:q.x,z:q.z,r:1.7,seat:true,label:'Sit and watch the lake',run:g=>{if(g.busy)return g.toast('No time to sit just now');g.pass(.5);g.toast('Half an hour goes by')}})
  if(benches%3===1){const b=side(d+2,W+.9);if(free(b,.3)){w_.piece?w_.piece('bin_street',b.x,y,b.z,a):stamp(b.x,y+.42,b.z,.24,.8,.24,0x2f5d46,0,cyl);solid(b.x,b.z,.45,.45,0,.8)}}
 }
 for(let d=START+4;d<END;d+=36){const q=side(d,-W-.75);if(!free(q,.3))continue;const y=floorY(q.x,q.z);if(w_.piece)w_.piece('lamp_lake',q.x,y,q.z,q.a);else{stamp(q.x,y+1.75,q.z,.055,3.5,.055,0x1b332f,0,cyl);stamp(q.x,y+3.6,q.z,.2,.4,.2,0xffebbc);stamp(q.x,y+3.9,q.z,.3,.22,.3,0x183533,0,cone)}solid(q.x,q.z,.2,.2,0,3);lamp(q.x,y+3.6,q.z)}
 // Fern and hydrangea banks on the shaded side
 for(let d=START;d<END;d+=3.4){const t=chance(d,3),q=side(d,-W-1.5-t*2.2);if(!free(q,.5))continue;const y=ground(q.x,q.z),b=t>.72;for(let i=0;i<3;i++)stamp(q.x+cos(i*2.1+d)*.38,y+.22+.12*(i===1),q.z+sin(i*2.1+d)*.38,.42,.42,.42,[0x2f5a34,0x3f6a38,0x4c7440][(i+floor(d))%3],i,rock);if(b)for(let i=0;i<5;i++)stamp(q.x+cos(i*1.3)*.4,y+.58,q.z+sin(i*1.3)*.4,.11,.1,.11,[0x7a8ad0,0xc78ac0,0xe6e0f0][i%3],0,rock)}
 // Two open shelters where the bank is widest
 const wide=[];for(let d=START+150;d<END-100;d+=10)wide.push([shore(d),d]);wide.sort((a,b)=>b[0]-a[0])
 const shelters=[];for(const [o,d] of wide){if(shelters.length===2||o<9)break;if(shelters.some(s=>abs(s.d-d)<250))continue;const q=side(d,W+3.4);if(!free(q,2.4))continue
  const y=floorY(q.x,q.z);shelters.push({d,...q});stamp(q.x,y+.02,q.z,2.7,.14,2.7,0xb8aa94,PI/8,cyl)
  for(let i=0;i<6;i++){const X=q.x+cos(i*PI/3)*2.2,Z=q.z+sin(i*PI/3)*2.2;stamp(X,y+1.35,Z,.09,2.7,.09,0x7b3a2c,0,cyl);solid(X,Z,.2,.2,0,2.7)}
  stamp(q.x,y+2.75,q.z,2.75,.14,2.75,0x6b3a2c,PI/8,cyl);stamp(q.x,y+3.5,q.z,2.95,1.5,2.95,0x3f5f52,PI/8,cone);stamp(q.x,y+4.4,q.z,.12,.35,.12,gold,0,sphere);lamp(q.x,y+2.5,q.z)}
 for(const [d,o] of [[START+2,-1],[run*.52,-1],[END-2,-1]]){const q=side(d,o*(W+1.3)),y=floorY(q.x,q.z);sign('ठण्डी सड़क · THANDI SADAK',q.x,q.z,q.lie,'#23483f',2.8,y+2.1);for(const e of [-1,1])stamp(q.x+cos(q.lie)*e*1.2,y+.95,q.z-sin(q.lie)*e*1.2,.07,2,.07,0x3b4442,0,cyl)}
 // Bollards keep cars out. People and scooters fit between them.
 const bars=[START,END].map(d=>{for(let i=-1;i<=1;i++){const q=side(d,i*1.3),y=floorY(q.x,q.z);stamp(q.x,y+.45,q.z,.1,.9,.1,0x22302c,0,cyl);stamp(q.x,y+.78,q.z,.11,.1,.11,0xe9dcc0,0,cyl);solid(q.x,q.z,.2,.2,0,.9)}return along(d)})
 from('walk').forEach((d,i)=>{const D=START+(END-START)*(i?.72:.3);for(let k=0;k<30;k++){const q=side(D+k*4,-W-2.1);if(['a','b','c','d'].every((_,j)=>{const e=side(D+k*4+(j%2?1.5:-1.5),-W-(j>1?1.1:3.2));return free({...e},.35)})){stall(d,q.x,q.z,q.a);return}}})
 // Ducks
 const paint=(g,c)=>{const n=g.attributes.position.count,k=new T.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g},ball=(x,y,z,a,b,c,col)=>paint(new T.SphereGeometry(1,8,6).scale(a,b,c).translate(x,y,z),col)
 const birds=[0x2f5a44,0x7a5a3c].map(head=>mergeGeometries([ball(0,.08,0,.13,.11,.24,0x8d8478),ball(0,.1,.2,.06,.05,.09,0x3a3430),ball(0,.24,-.2,.065,.07,.075,head),ball(0,.225,-.29,.03,.015,.05,0xd9a02c)])),feather=new T.MeshLambertMaterial({vertexColors:true})
 const ducks=[];for(const f of [.22,.55,.83])for(let i=0;i<5;i++){const d=START+(END-START)*f,q=side(d,shore(d)+9),o=new T.Mesh(birds[i%2],feather);o.visible=false;scene.add(o);ducks.push({o,x:q.x,z:q.z,i})}
 let lit=0,time=0,ring=0
 return {uses,seats,stalls,stall,shelters,bars,benches,ducks,ledge,along,start:START,end:END,get lit(){return flames.count},
  light(){lit=min(ledge.length,lit+1)},
  update(dt,p,hour,tone){
   time+=dt;const d=hypot(p.x-C.x,p.z-C.z),aarti=aartiAt(hour);flames.visible=d<140;flames.count=aarti?flameAt.length:lit
   if(aarti&&d<48){ring-=dt;if(ring<=0){ring=1.3;tone(880,.9*(1-d/70),874)}}
   for(const q of ducks){q.o.visible=hypot(q.x-p.x,q.z-p.z)<95;if(!q.o.visible)continue;const a=time*(.12+q.i*.013)+q.i*1.3,r=2.2+q.i*.7;q.o.position.set(q.x+cos(a)*r,-.12+sin(time*2+q.i)*.015,q.z+sin(a)*r);q.o.rotation.y=PI-a}
  }}
}
