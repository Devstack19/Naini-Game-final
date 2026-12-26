// Named places across the town. Positions come from OpenStreetMap unless `approx` is set.
// Shapes are original and interpretive, not surveys of the real buildings.
import footprints from './buildings.json'
const {sin,cos,hypot,PI,min,max,atan2,abs,round}=Math
// hall: restyle mapped footprints inside this radius. clear: remove them. open: keep trees out. near: HUD name radius.
export const SITES=[
 {id:'tiffin',name:'Tiffin Top',x:-1295,z:-382,open:26,near:55,star:1},
 {id:'peak',name:'Naina Peak',x:-2359,z:-2967,low:45,floors:1,wall:0xd9d2bd,roof:0x4a6152,open:30,near:70,star:1},
 {id:'nainiview',name:'Naini Peak viewpoint',x:-2202,z:-2658,open:18},
 {id:'himalaya',name:'Himalaya viewpoint',x:-1334,z:-2566,open:20},
 {id:'lands',name:"Land's End",x:-2457,z:-98,open:24,near:50,star:1},
 {id:'snow',name:'Snow View',x:-201,z:-1703,open:26,near:55,star:1},
 {id:'zoo',name:'Nainital Zoo',x:469,z:-77,low:75,floors:1,wall:0xc9b893,roof:0x5b6b4c,open:58,near:85,star:1},
 {id:'eco',name:'Eco Cave Gardens',x:-1818,z:-1362,open:30,near:50,star:1},
 {id:'botanic',name:'Botanic Garden',x:-2726,z:-481,open:34,near:55,star:1},
 {id:'raj',name:'Raj Bhavan',x:-685,z:639,hall:34,floors:3,wall:0xa9a79b,roof:0x4d5553,open:62,near:75,star:1,towers:4},
 {id:'court',name:'High Court',x:-1383,z:-1561,hall:16,floors:3,wall:0xb9a88c,roof:0x8c3a30,open:44,near:55,star:1,towers:2,approx:1},
 {id:'hanuman',name:'Hanuman Garhi',x:119,z:849,clear:32,open:34,near:55,star:1,approx:1},
 {id:'aries',name:'ARIES observatory',x:-587,z:2268,open:48,near:85,star:1,hall:20,floors:2,wall:0xe9e6dc,roof:0x8d9692},
 {id:'bhotia',name:'Bhotia Market',x:-985,z:-1085,near:42,star:1,approx:1},
 {id:'bada',name:'Bara Bazaar',x:-1047,z:-1386,near:75,star:1},
 {id:'francis',name:'Church of St. Francis',x:-50,z:-418,hall:7,floors:2,wall:0xb5ad9d,roof:0x7a3a30,near:30},
 {id:'mosque',name:'Jama Masjid',x:-1033,z:-1231,hall:9,floors:2,wall:0xf1efe4,roof:0x3f7a5e,near:28},
 {id:'gurudwara',name:'Gurudwara Sahib',x:-917,z:-1053,hall:8,floors:2,wall:0xf6f3ea,roof:0xe5dfcc,near:24},
 {id:'joseph',name:"Saint Joseph's College",x:-386,z:550,hall:26,floors:3,wall:0xc7bda6,roof:0x8a3b2f,open:40,near:55,towers:2},
 {id:'sherwood',name:'Sherwood College',x:-971,z:-313,hall:30,floors:3,wall:0xd8cbae,roof:0x7c332b,open:55,near:60,towers:2},
 {id:'mary',name:"Saint Mary's Convent",x:-252,z:394,hall:26,floors:3,wall:0xd9d0c0,roof:0x84392f,near:45,towers:1},
 {id:'saints',name:"All Saints' College",x:-547,z:177,hall:26,floors:2,wall:0xcfc4ab,roof:0x7c3a30,near:45,towers:1},
 {id:'univ',name:'Kumaun University',x:-1753,z:-1245,hall:24,floors:3,wall:0xd3bfa1,roof:0x8b4334,near:45},
 {id:'campus',name:'DSB Campus',x:-535,z:-372,hall:30,floors:3,wall:0xcdbb9d,roof:0x7f4136,near:85},
 {id:'hospital',name:'BD Pandey Hospital',x:-1031,z:-1410,hall:18,floors:3,wall:0xe9e7de,roof:0x9b4a3d,near:30},
 {id:'ramsay',name:'Ramsay Hospital',x:200,z:-249,hall:24,floors:2,wall:0xe6e0d2,roof:0x8c3a30,near:40},
 {id:'police',name:'Mallital Police Station',x:-1045,z:-1266,hall:8,floors:2,wall:0xd9c7a0,roof:0x9a3b32,near:22},
 {id:'grand',name:'The Grand Hotel',x:-586,z:-1191,hall:20,floors:3,wall:0xefe6d0,roof:0x3f6b58,near:35},
 {id:'sukha',name:'Sukha Tal',x:-1916,z:-1397,open:40,near:60},
 {id:'khurpa',name:'Khurpatal',x:-3474,z:809,near:190,star:1},
 {id:'sariya',name:'Sariyatal',x:-3208,z:41,near:110,star:1},
 {id:'ropeA',name:'Ropeway, Mallital',x:-869,z:-1417,near:24,star:1},
 {id:'ropeB',name:'Ropeway, Snow View',x:-297,z:-1686,near:24},
 {id:'golf',name:'Raj Bhavan Golf Course',x:-973,z:439,near:120,star:1}
]
export const DISTRICTS=[['Tallital',-60,60],['Mallital',-960,-1290],['Mall Road',-300,-790],['Ayarpatta',-900,-250],['Sukha Tal',-1880,-1330],['Snow View',-260,-1740],['Stoneleigh',-640,-1560],['Raj Bhavan',-690,560],['Zoo hill',420,-120],['Durgapur',250,1300],['Hanuman Garhi',119,849],['Manora',-587,2200],['Khurpatal',-3400,850],['Sariyatal',-3200,60],['Narayan Nagar',-3000,-800],['Kailakhan',1406,451],['Pines',1597,-950],['Bhumiadhar',2950,-300],['Jeolikote',1750,3700],['Gethia',2300,2350],['Takula',-1354,1584],['Naina Peak',-2280,-2800],['Kilbury road',-1740,-3500],['Barapathar',-2350,-700]]
export function landmarks(w){
 const {T,stamp,block,ground,roadAt,inside,obstacle,floorY,tree,sign,scene,part,grp,cube,cyl,sphere,cone,city,chance,mat}=w
 const S=Object.fromEntries(SITES.map(s=>[s.id,s])),rail=0x2c4a42,stone=0x8a8173
 const rock=new T.IcosahedronGeometry(1,0)
 function nearRoad(x,z,wide=0){
  let best=null,gap=Infinity
  for(const [width,name,line] of city.roads)if(width>=wide)for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),px=a+u*t,pz=b+v*t,d=hypot(px-x,pz-z)
   if(d<gap){gap=d;const l=hypot(u,v)||1;best={x:px,z:pz,u:u/l,v:v/l,w:width,gap:d}}
  }
  return best
 }
 const free=(x,z,r)=>{for(let i=0;i<8;i++){const a=i*PI/4,u=x+cos(a)*r,v=z+sin(a)*r;if(roadAt(u,v).gap<.7||obstacle(u,v,.6)||inside(u,v))return false}return roadAt(x,z).gap>.7&&!obstacle(x,z,r*.7)}
 // Closest spot that keeps roads, houses and water clear.
 function spot(x,z,r,reach=70){for(let d=0;d<reach;d+=2.5)for(let i=0;i<max(1,d*1.5);i++){const a=i/max(1,d*1.5)*2*PI,u=x+cos(a)*d,v=z+sin(a)*d;if(free(u,v,r))return {x:u,z:v}}return null}
 // A solid building standing on a stone plinth that follows the slope.
 function house(x,z,a,width,depth,height){
  const at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v],hs=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].map(([u,v])=>ground(...at(u*width/2,v*depth/2))),y=max(...hs)+.12,low=min(...hs)-.6
  const piece=(u,h,v,W,H,D,c,tilt=0,g)=>{const [X,Z]=at(u,v);stamp(X,y+h,Z,W,H,D,c,a,g,tilt)}
  stamp(x,(y+low)/2,z,width+.5,y-low,depth+.5,stone,a);block(x,z,width,depth,a,'wall',height)
  return {piece,at,y,a}
 }
 function gable(h,width,depth,y,c){for(const s of [-1,1])h.piece(0,y+depth*.13,s*depth*.27,width+1,.2,depth*.62,c,s*.46)}
 function front(h,n,width,depth,y=1.3,H=1.6){for(let i=0;i<n;i++)for(const s of [-1,1])h.piece((i-(n-1)/2)*width/n,y,s*(depth/2+.03),width/n*.55,H,.12,0x26353a)}
 function post(name,x,z,color='#23483f',width=4.4,facing=null){
  const r=nearRoad(x,z);let side=(x-r.x)*r.v-(z-r.z)*r.u>=0?1:-1
  for(let k=0;k<24;k++){
   const s=k%2?-side:side,along=(k>>1)*3.2*(k%4<2?1:-1),px=r.x+r.u*along+s*r.v*(r.w+1.5),pz=r.z+r.v*along-s*r.u*(r.w+1.5)
   if(roadAt(px,pz).gap<.7||obstacle(px,pz,.5)||inside(px,pz))continue
   const y=max(ground(px,pz),floorY(px-s*r.v*2,pz+s*r.u*2)-.6),a=facing??atan2(r.u,r.v)
   sign(name,px,pz,a,color,width,y+2.75);for(const e of [-1,1])stamp(px+cos(a)*e*width*.42,y+1.1,pz-sin(a)*e*width*.42,.09,3.2,.09,0x3b4442,0,cyl)
   return true
  }
 }
 const bench=(x,z,a)=>{const y=ground(x,z);stamp(x,y+.46,z,1.7,.08,.45,0x7b5233,a);stamp(x-sin(a)*.22,y+.78,z-cos(a)*.22,1.7,.42,.07,0x7b5233,a);for(const e of [-1,1])stamp(x+cos(a)*e*.65,y+.2,z-sin(a)*e*.65,.09,.5,.4,0x333b3a,a)}
 const boulders=(x,z,r,n,k=1)=>{for(let i=0;i<n;i++){const a=i*2.4,d=r*(.45+.6*chance(x+i,z)),X=x+cos(a)*d,Z=z+sin(a)*d,s=k*(.6+chance(z,x+i));if(roadAt(X,Z).gap<s+.5)continue;stamp(X,ground(X,Z)+s*.35,Z,s*1.25,s,s,[0x8d8a80,0x77756d,0x9c9587][i%3],i,rock);if(s>.75)block(X,Z,s*1.5,s*1.5,0,'wall',s)}}
 function railing(x,z,r,from=0,to=2*PI){
  const n=round((to-from)*r/1.5);for(let i=0;i<n;i++){
   const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,X=x+cos(a)*r,Z=z+sin(a)*r,U=x+cos(b)*r,V=z+sin(b)*r;if(roadAt(X,Z).gap<.6||roadAt(U,V).gap<.6)continue
   const y=ground(X,Z),q=ground(U,V),l=hypot(U-X,V-Z);stamp(X,y+.5,Z,.09,1.1,.09,rail)
   for(const h of [.55,1.02])stamp((X+U)/2,(y+q)/2+h,(Z+V)/2,.06,.06,hypot(l,q-y),rail,atan2(U-X,V-Z),cube,-atan2(q-y,l))
  }
 }
 const lookout=(s,view,r=11)=>{ // railing on the open side, benches and telescopes facing the view
  railing(s.x,s.z,r,view-1.35,view+1.35);boulders(s.x-cos(view)*r,s.z-sin(view)*r,5,5)
  for(const k of [-.7,0,.7]){const X=s.x+cos(view+k)*(r-3),Z=s.z+sin(view+k)*(r-3);if(roadAt(X,Z).gap>.8)bench(X,Z,PI/2-(view+k)+PI)}
  for(const k of [-.35,.35]){const X=s.x+cos(view+k)*(r-1),Z=s.z+sin(view+k)*(r-1),y=ground(X,Z);if(roadAt(X,Z).gap<.6)continue;stamp(X,y+.6,Z,.07,1.2,.07,0x33403d,0,cyl);stamp(X,y+1.32,Z,.13,.13,.75,0x24516a,PI/2-(view+k))}
  post(s.name,s.x,s.z,'#6b3b22',4)
 }
 function shrine(x,z,r,h,color=0xe07a2c){
  const y=ground(x,z);block(x,z,r*1.8,r*1.8,0,'wall',h+3);const low=min(...[0,1,2,3,4,5,6,7].map(i=>ground(x+cos(i*PI/4)*r*1.4,z+sin(i*PI/4)*r*1.4)))-.5;stamp(x,(y+.3+low)/2,z,r*1.35,y+.3-low,r*1.35,0xcbbfa8,PI/8,cyl);stamp(x,y+h/2+.2,z,r,h,r,0xf3e8d2,PI/8,cyl)
  for(let i=0;i<4;i++)stamp(x+sin(i*PI/2)*r*.92,y+h*.42,z+cos(i*PI/2)*r*.92,r*.6,h*.62,.3,0x6d2d22,i*PI/2)
  stamp(x,y+h+.2,z,r*1.25,.25,r*1.25,0xd8a548,0,cyl);stamp(x,y+h+r*.95,z,r*1.05,r*1.8,r*1.05,color,PI/8,cone);stamp(x,y+h+r*1.95,z,.22,.4,.22,0xe9b550,0,sphere)
  stamp(x+.5,y+h+r*2.2,z,1,.5,.04,0xe7562c);stamp(x,y+h+r*2.1,z,.05,1.2,.05,0xb98b3c)
 }
 function stall(x,z,a,k){
  const h=ground(x,z),c=[0xb23a32,0x2f6d8c,0xd59b36,0x3f7a4c,0x7c4a86][k%5],at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
  block(x,z,2.5,1.5,a,'wall',1.4);stamp(x,h+.5,z,2.4,1,1.1,0x73513a,a);stamp(x,h+2.35,z,2.9,.07,2.2,c,a,cube,.16)
  for(const u of [-1.3,1.3])for(const v of [-.9,.9]){const [X,Z]=at(u,v);stamp(X,h+1.2,Z,.06,2.4,.06,0x5e6361)}
  for(let i=0;i<5;i++){const [X,Z]=at(-1+i*.5,.1);stamp(X,h+1.13,Z,.36,.28,.6,[0xd8433b,0xe6c34a,0x4c86a8,0xe9e2d1,0x74a05a][(i+k)%5],a)}
  for(let i=0;i<4;i++){const [X,Z]=at(-1.05+i*.7,-.95);stamp(X,h+1.75,Z,.5,.75,.07,[0x9b2f45,0x355a86,0xc77f2f,0x5d7a45][(i+k)%4],a)}
 }
 function beast(x,z,a,c,k=1,stripe){
  const y=ground(x,z);stamp(x,y+.72*k,z,.34*k,.36*k,.82*k,c,a,sphere);stamp(x+sin(a)*.95*k,y+.98*k,z+cos(a)*.95*k,.23*k,.24*k,.3*k,c,a,sphere)
  for(const u of [-1,1])for(const v of [-.5,.5])stamp(x+cos(a)*u*.2*k+sin(a)*v*k,y+.28*k,z-sin(a)*u*.2*k+cos(a)*v*k,.13*k,.62*k,.13*k,c,a)
  if(stripe)for(let i=-2;i<3;i++)stamp(x+sin(a)*i*.25*k,y+.76*k,z+cos(a)*i*.25*k,.7*k*(1-.07*i*i),.66*k*(1-.07*i*i),.05*k,stripe,a)
 }

 for(const s of [S.khurpa,S.sariya]){const r=nearRoad(s.x,s.z);s.x=round(r.x);s.z=round(r.z)}
 // ---- mapped halls: turrets at the real corners, and matching signs
 for(const s of SITES.filter(s=>s.hall)){
  let best=null,area=0
  for(const f of footprints){let x=0,z=0,A=0;const n=f.length/2;for(let i=0;i<n;i++){x+=f[2*i]/n;z+=f[2*i+1]/n;const j=(i+1)%n;A+=f[2*i]*f[2*j+1]-f[2*j]*f[2*i+1]}if(hypot(x-s.x,z-s.z)<s.hall&&abs(A)>area){area=abs(A);best={f,x,z}}}
  if(best){
   const p=[];for(let i=0;i<best.f.length;i+=2)p.push([best.f[i],best.f[i+1]])
   const top=max(...p.map(v=>ground(...v)))+s.floors*3.14
   s.top=top;s.cx=best.x;s.cz=best.z
   const corners=p.filter(v=>roadAt(...v).gap>2).sort((a,b)=>hypot(b[0]-best.x,b[1]-best.z)-hypot(a[0]-best.x,a[1]-best.z)),used=[]
   for(const [x,z] of corners){if(used.length>=(s.towers||0))break;if(used.some(u=>hypot(u[0]-x,u[1]-z)<9))continue
    used.push([x,z]);const low=ground(x,z)-1;stamp(x,(top+2.4+low)/2,z,2.1,top+2.4-low,2.1,s.wall,PI/8,cyl);stamp(x,top+2.5,z,2.45,.4,2.45,0xe6decb,0,cyl);stamp(x,top+4.9,z,2.35,4.5,2.35,s.roof,PI/8,cone);stamp(x,top+7.4,z,.07,1,.07,0xc9a551);block(x,z,3.4,3.4,0,'wall',12)
    for(let i=0;i<8;i++)for(let h=low+2.2;h<top+1;h+=3.1)stamp(x+sin(i*PI/4)*2,h,z+cos(i*PI/4)*2,.55,1.6,.12,0x22313a,i*PI/4)}
   // Irregular outlines get a pitched roof along every wing.
   if(p.length>4){let turn=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];turn+=a[0]*b[1]-b[0]*a[1]}
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<7)continue
     const D=min(4.2,l*.3),k=turn>0?1:-1,nx=-(b[1]-a[1])/l*k,nz=(b[0]-a[0])/l*k,X=(a[0]+b[0])/2+nx*(D-.4),Z=(a[1]+b[1])/2+nz*(D-.4),t=atan2(a[1]-b[1],b[0]-a[0])
     for(const e of [-1,1])stamp(X+sin(t)*e*D*.52,top+D*.3,Z+cos(t)*e*D*.52,l+.5,.2,D*1.24,s.roof,t,cube,e*.56)
     for(let d=4;d<l-3;d+=6.5){const u=d/l,x=a[0]+(b[0]-a[0])*u+nx*1.1,z=a[1]+(b[1]-a[1])*u+nz*1.1;stamp(x,top+1,z,1.5,1.7,1.6,s.wall,t);stamp(x-nx*.85,top+1.05,z-nz*.85,.8,1.05,.1,0x22313a,t);for(const e of [-1,1])stamp(x+cos(t)*e*.45,top+2.05,z-sin(t)*e*.45,1.15,.12,1.9,s.roof,t)}}}
   for(let i=0;i<(s.towers?5:0);i++){const [x,z]=p[i%p.length],X=x+(best.x-x)*.5,Z=z+(best.z-z)*.5;stamp(X,top+1.6,Z,.9,3.2,.9,0x8e5a45)}
  }
  post(s.name,s.x,s.z,/Hospital/.test(s.name)?'#8f2a28':/Police/.test(s.name)?'#1f3d72':'#23483f',4.6)
 }
 { // flag and lawn at Raj Bhavan
  const f=spot(S.raj.x+8,S.raj.z-34,3)||S.raj,y=ground(f.x,f.z);stamp(f.x,y+6,f.z,.08,12,.08,0xe6e6e0,0,cyl);for(const [i,c] of [0xe98a2f,0xf5f3ea,0x2e7d45].entries())stamp(f.x+1.1,y+11.6-i*.42,f.z,2.1,.42,.04,c)
 }
 for(const [s,t] of [[S.francis,5]]){const q=spot(s.x,s.z,3.4)
  if(q){const h=house(q.x,q.z,.4,4.6,4.6,16);h.piece(0,6.5,0,4.4,13,4.4,0xb5ad9d);h.piece(0,13.2,0,5,.4,5,0xe3dcc9);h.piece(0,16.6,0,2.9,7,2.9,0x69352c,0,cone);h.piece(0,20.9,0,.12,1.7,.12,0xe9e2cf);h.piece(0,21.1,0,.9,.12,.12,0xe9e2cf);for(let y=3;y<12;y+=4)for(const v of [-1,1])h.piece(0,y,v*2.23,1.1,2.2,.12,0x25343c)}}
 if(S.mosque.top){const {cx:x,cz:z,top:y}=S.mosque;stamp(x,y+.7,z,3.3,1.5,3.3,0xf1efe4,0,cyl);stamp(x,y+2.4,z,3.1,2.9,3.1,0x3f7a5e,0,sphere);stamp(x,y+5.8,z,.09,1.4,.09,0xd9b45a)
  for(const e of [-1,1]){const q=spot(x+e*11,z+4,1.3,14);if(!q)continue;const g=ground(q.x,q.z);stamp(q.x,g+7.5,q.z,.9,15.5,.9,0xf1efe4,0,cyl);stamp(q.x,g+12,q.z,1.35,.35,1.35,0x3f7a5e,0,cyl);stamp(q.x,g+15.7,q.z,1,1.2,1,0x3f7a5e,0,sphere);block(q.x,q.z,1.7,1.7,0,'wall',15)}}
 if(S.gurudwara.top){const {cx:x,cz:z,top:y}=S.gurudwara;for(const [u,v,r] of [[0,0,2.4],[-4,-3,1],[4,-3,1],[-4,3,1],[4,3,1]]){stamp(x+u,y+.5,z+v,r,1.1,r,0xf6f3ea,0,cyl);stamp(x+u,y+1+r*.6,z+v,r,r*1.05,r,0xe2b04a,0,sphere);stamp(x+u,y+1+r*1.9,z+v,.07,r*.7,.07,0xe2b04a)}}
 for(let i=0;i<3;i++){const q=spot(S.aries.x+[34,-30,6][i],S.aries.z+[-24,-30,42][i],[5,4,6.5][i],40);if(!q)continue
  const r=[4.2,3.2,5.6][i],y=ground(q.x,q.z);stamp(q.x,y+1.6,q.z,r,5.4,r,0xf1efe8,0,cyl);stamp(q.x,y+4.3,q.z,r*1.03,r*.98,r*1.03,0xdfe4e6,0,sphere);stamp(q.x,y+4.4+r*.5,q.z+r*.5,r*.42,r*1.02,r*.95,0x2b3438,0);block(q.x,q.z,r*1.8,r*1.8,0,'wall',9)}

 // ---- viewpoints. Angles point at what is actually visible: the lake basin or the snow line to the north.
 lookout(S.tiffin,.05,13);lookout(S.peak,1.0,14);lookout(S.nainiview,1.05,9);lookout(S.himalaya,-PI/2,11);lookout(S.lands,2.6,12);lookout(S.snow,-PI/2,13)
 {const q=spot(S.peak.x+16,S.peak.z+6,3.5);if(q){const h=house(q.x,q.z,.3,7,4.4,4);h.piece(0,1.5,0,7,3,4.4,0xd9d2bd);front(h,3,7,4.4);gable(h,7,4.4,3,0x4a6152);for(const u of [-5,5]){const [X,Z]=h.at(u,3.5);stamp(X,ground(X,Z)+5,Z,.07,10,.07,0xb9bfbd,0,cyl)}}}
 {const q=spot(S.snow.x+4,S.snow.z+20,4);if(q)shrine(q.x,q.z,2,3);for(let i=0;i<5;i++){const q=spot(S.snow.x-22+i*5,S.snow.z+14,1.7,24);if(q)stall(q.x,q.z,.2,i)}}

 // ---- zoo: gate on the approach, fenced enclosures with animals
 {const s=S.zoo,r=nearRoad(s.x,s.z);post('Nainital Zoo · Tickets',r.x,r.z,'#2f5d33',5)
  const herd=[[0xc9772d,1.1,0x201812,2],[0xc79a52,.95,0x4c3420,2],[0x2b2523,1.2,0,2],[0x9b6b43,1,0,5],[0x7c6a56,.85,0,4],[0x7d4a2c,.6,0x2a1a14,2]],names=['Bengal Tiger','Leopard','Himalayan Bear','Sambar Deer','Goral','Red Panda']
  herd.forEach(([c,k,stripe,n],i)=>{const q=spot(s.x+cos(i*1.05)*32,s.z+sin(i*1.05)*30,7,36);if(!q)return
   for(let j=0;j<12;j++){const a=j*PI/6,b=a+PI/6,X=q.x+cos(a)*6.4,Z=q.z+sin(a)*6.4,U=q.x+cos(b)*6.4,V=q.z+sin(b)*6.4,y=ground(X,Z),v=ground(U,V),l=hypot(U-X,V-Z),t=atan2(U-X,V-Z);stamp(X,y+1.2,Z,.12,2.6,.12,rail);for(const h of [.5,1.1,1.7,2.3])stamp((X+U)/2,(y+v)/2+h,(Z+V)/2,.04,.04,hypot(l,v-y),rail,t,cube,-atan2(v-y,l));block((X+U)/2,(Z+V)/2,.3,l,t,'wall',2.4)}
   for(let j=0;j<n;j++)beast(q.x+cos(j*2.4+i)*2.8,q.z+sin(j*2.4+i)*2.8,j*1.9+i,c,k,stripe);boulders(q.x,q.z,2.4,3,.8)
   sign(names[i],q.x,q.z+6.9,0,'#2f5d33',2.6,ground(q.x,q.z+6.9)+1.5)})}
 // ---- Eco Cave Gardens: gate, boulder caves, planted beds
 {const s=S.eco;post(s.name,s.x,s.z,'#6b4a22',5);for(let i=0;i<6;i++){const q=spot(s.x+cos(i)*24,s.z+sin(i)*22,3.6,34);if(!q)continue;const y=ground(q.x,q.z);block(q.x,q.z,5,4,i,'wall',4);for(const [u,v,k] of [[-1.6,0,1.9],[1.6,.2,2],[0,-.6,2.5],[0,.4,1.6]])stamp(q.x+cos(i)*u+sin(i)*v,y+(k>2.2?2:1.1),q.z-sin(i)*u+cos(i)*v,k,k*.95,k,0x7f7a6d,i+u,rock);stamp(q.x+sin(i)*2,y+1,q.z+cos(i)*2,1.3,2.1,.5,0x0c0d0c,i)}}
 {const s=S.botanic,q=spot(s.x,s.z,8,50);post(s.name,s.x,s.z,'#2f5d33',4.6);if(q){const h=house(q.x,q.z,.5,14,7,5);h.piece(0,1.5,0,14,3,7,0xa9cfc6);gable(h,14,7,3,0xbfe0da);for(let i=-7;i<=7;i+=2)for(const v of [-1,1])h.piece(i,1.6,v*3.55,.1,3.2,.1,0xf1f1ea)}
  for(let i=0;i<12;i++){const q=spot(s.x-16+i%4*9,s.z+18+(i>>2)*6,1.6,14);if(q){const y=ground(q.x,q.z);stamp(q.x,y+.15,q.z,3.4,.4,1.4,0x6a5038);for(let j=0;j<5;j++)stamp(q.x-1.3+j*.65,y+.55,q.z,.32,.38,.32,[0xc7446a,0xe9c13f,0x6f9a4b,0xb35aa8,0xe6e2d2][(i+j)%5],0,rock)}}}
 // ---- Hanuman Garhi
 {const s=S.hanuman,q=spot(s.x,s.z,5,60)||s;s.x=round(q.x);s.z=round(q.z);shrine(q.x,q.z,3.4,4.2);for(const [u,v] of [[-11,3],[10,5]]){const p=spot(q.x+u,q.z+v,2.6,16);if(p)shrine(p.x,p.z,1.8,2.8,0xc9402f)}
  const p=spot(q.x+3,q.z-14,3,24);if(p){const y=ground(p.x,p.z),o=0xd9641f;block(p.x,p.z,4,4,0,'wall',12);stamp(p.x,y+.6,p.z,2.4,1.8,2.4,0xd7ccb4,0,cyl)
   for(const e of [-1,1]){stamp(p.x+e*.62,y+3.1,p.z,.52,3.6,.52,o,0,cyl);stamp(p.x+e*1.45,y+6.6,p.z,.4,1.5,.42,o,0,sphere)};stamp(p.x,y+4.6,p.z,1.3,.9,.85,0xe8b43c,0,sphere);stamp(p.x,y+6.4,p.z,1.35,1.8,.85,o,0,sphere);stamp(p.x,y+8.7,p.z,.72,.85,.75,o,0,sphere);stamp(p.x,y+9.7,p.z,.6,1.2,.6,0xe8b43c,0,cone);stamp(p.x-1.75,y+5.2,p.z+.3,.13,3,.13,0xe8b43c,0,cyl);stamp(p.x-1.75,y+7.2,p.z+.3,.6,.65,.6,0xe8b43c,0,sphere)}
  post(s.name,q.x,q.z,'#a5431c',4.4);if(p)s.idol=[p.x,p.z]}
 // ---- market rows
 for(const [s,n,label] of [[S.bhotia,14,'Bhotia Market'],[S.bada,8,'Bara Bazaar']]){for(let i=0;i<n;i++){const q=spot(s.x+(i%7-3)*4.2,s.z+(i<7?-4:4),1.9,34);if(q)stall(q.x,q.z,(i<7?0:PI)+.12,i)}post(label,s.x,s.z,'#7b2f2c',4)}
 // ---- lakeside kiosks at the small lakes, golf pins
 for(const s of [S.khurpa,S.sariya])post(s.name,s.x,s.z,'#1f5568',4.4)
 for(let i=0;i<6;i++){const q=spot(S.golf.x+cos(i*1.1)*70,S.golf.z+sin(i*1.1)*55,2,30);if(q){const y=ground(q.x,q.z);stamp(q.x,y+1.2,q.z,.035,2.5,.035,0xf3f1e6,0,cyl);stamp(q.x+.32,y+2.2,q.z,.62,.4,.03,0xd23b2f)}}
 // ---- green direction boards where each outlying district begins
 for(const [name,x,z] of DISTRICTS)if(hypot(x+470,z+640)>900||/Raj|Zoo|Snow/.test(name)){const r=nearRoad(x,z,2);post(name,r.x,r.z,'#14613c',4.2)}
 for(const [name,x,z] of city.places)if(/School|Inter Coll/.test(name)&&!SITES.some(s=>hypot(s.x-x,s.z-z)<70))post(name.split(',')[0],x,z,'#1d4a7a',4.8)

 // ---- the ropeway follows its mapped line. Two cabins pass each other halfway.
 const line=city.cable,cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const heights=line.map((p,i)=>ground(...p)+(i&&i<line.length-1?17:7.5)),length=cum.at(-1)
 const straight=t=>{const d=t*length;let i=1;while(i<line.length-1&&cum[i]<d)i++;const k=(d-cum[i-1])/(cum[i]-cum[i-1]);return {i,k,x:line[i-1][0]+(line[i][0]-line[i-1][0])*k,z:line[i-1][1]+(line[i][1]-line[i-1][1])*k,y:heights[i-1]+(heights[i]-heights[i-1])*k}}
 for(let n=0;n<4;n++)for(let t=.02;t<.98;t+=.01){const p=straight(t),need=ground(p.x,p.z)+9-p.y;if(need>0)for(const j of [p.i-1,p.i])if(j&&j<line.length-1)heights[j]+=need*.8}
 const along=t=>{const p=straight(t),span=cum[p.i]-cum[p.i-1];return {x:p.x,z:p.z,y:p.y-4*p.k*(1-p.k)*span*.012}}
 const [A,B]=[line[0],line.at(-1)],dir=atan2(B[0]-A[0],B[1]-A[1])
 for(const e of [-1.7,1.7]){const v=[];for(let i=0;i<120;i++)for(const t of [i/120,(i+1)/120]){const p=along(t);v.push(p.x+cos(dir)*e,p.y,p.z-sin(dir)*e)}const o=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)),new T.LineBasicMaterial({color:0x22282b}));scene.add(o)}
 line.forEach(([x,z],i)=>{const g=ground(x,z),y=heights[i];if(i&&i<line.length-1){stamp(x,(y+g)/2,z,.55,y-g+2,.55,0x6d7a78,0,cyl);block(x,z,1.3,1.3,0,'wall',20)}stamp(x,y+.1,z,4.6,.35,.5,0x6d7a78,dir)
  if(!i||i===line.length-1)for(const e of [-1,1])stamp(x+cos(dir)*e*2.1,(y+g)/2,z-sin(dir)*e*2.1,.35,y-g,.35,0x6d7a78)})
 for(const [s,p] of [[S.ropeA,A],[S.ropeB,B]])post(s.name,p[0],p[1],'#7a2f6a',4.6)
 const cabins=[0xc4392f,0xe0a52e].map(c=>{const g=grp();for(const [col,...a] of [[c,0,-2.75,0,1.9,.75,2.5],[c,0,-1.05,0,1.95,.16,2.55],[0x24333a,0,-1.75,0,1.82,1.25,2.42],[0x4d5553,0,-.5,0,.12,1.1,.12],[0x4d5553,0,0,0,.25,.2,.9],[0xe9e4d6,0,-2.42,0,1.94,.09,2.54]])part(g,cube,col,...a);g.rotation.y=dir;return g})
 // ---- langurs near the forest edge, kites overhead
 const troop=[];for(const [s,n] of [[S.hanuman,5],[S.tiffin,3],[S.snow,3],[S.zoo,2],[S.lands,2],[S.eco,3]])for(let i=0;i<n;i++){
  const q=spot(s.x+cos(i*2.1)*12,s.z+sin(i*2.1)*12,.8,30);if(!q)continue
  const g=grp(),f=0xa9a294,k=0x2a2422;for(const [geo,c,...a] of [[sphere,f,0,.42,.05,.17,.27,.2],[sphere,f,0,.74,-.1,.13,.13,.13],[sphere,k,0,.73,-.19,.08,.09,.06],[cube,f,-.13,.14,-.1,.08,.3,.1],[cube,f,.13,.14,-.1,.08,.3,.1],[cube,f,0,.5,.42,.05,.05,.75]])part(g,geo,c,...a)
  troop.push({g,x:q.x,z:q.z,hx:q.x,hz:q.z,t:i*1.7,run:0,a:i})}
 const wing=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,-.35,0,0,.3,-1.1,.22,.05,0,0,-.35,1.1,.22,.05,0,0,.3],3));wing.computeVertexNormals()
 const kites=Array.from({length:9},()=>{const o=new T.Mesh(wing,new T.MeshBasicMaterial({color:0x2f2721,side:T.DoubleSide}));scene.add(o);return o})
 let time=0
 return {
  length,along,ends:[{x:A[0],z:A[1]},{x:B[0],z:B[1]}],troop,
  phase:()=>{const c=time/150%2;return c<1?c:2-c},
  update(dt,p,day){
   time+=dt
   cabins.forEach((g,i)=>{const t=this.phase(),q=along(i?1-t:t),e=i?1.7:-1.7;g.position.set(q.x+cos(dir)*e,q.y,q.z-sin(dir)*e);g.visible=hypot(q.x-p.x,q.z-p.z)<1500})
   for(const m of troop){
    const d=hypot(m.x-p.x,m.z-p.z);m.g.visible=d<110;if(!m.g.visible)continue
    if(d<5&&m.run<=0){m.run=1.6;m.a=atan2(m.x-p.x,m.z-p.z)}
    if(m.run<=0&&chance(m.t|0,m.hx)>.93&&m.t%1<dt){m.run=.9;m.a=atan2(m.hx-m.x,m.hz-m.z)+chance(m.t,m.hz)-.5}
    m.t+=dt;if(m.run>0){m.run-=dt;const X=m.x+sin(m.a)*dt*5,Z=m.z+cos(m.a)*dt*5;if(!obstacle(X,Z,.3)&&!inside(X,Z)){m.x=X;m.z=Z}else m.run=0}
    m.g.position.set(m.x,floorY(m.x,m.z)+(m.run>0?abs(sin(m.t*11))*.35:0),m.z);m.g.rotation.y=m.a+PI
   }
   kites.forEach((o,i)=>{const a=time*(.12+i*.013)+i*1.9,r=60+i*17,x=-460+(p.x+460)*.8+cos(a)*r,z=-640+(p.z+640)*.8+sin(a)*r;o.visible=day>.3;o.position.set(x,max(0,ground(x,z))+48+i*6+sin(time*.3+i)*5,z);o.rotation.set(0,-a,.35);o.scale.y=1+sin(time*3+i)*.5*(i%3===0)})
  }
 }
}
