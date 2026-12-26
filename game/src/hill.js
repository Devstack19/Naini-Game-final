// Ropeway stations, the Snow View terrace and the zoo. Traders and prices are data in missions.json.
// Buildings, paths and enclosures are representative. Only the sites themselves are mapped.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,hypot,PI,atan2,max,min,abs,ceil,round}=Math
// Station platforms. The mapped cable ends were moved 8 m and 4 m so the platforms clear the lane, the road and houses.
const STATIONS=[{c:[-866,-1421],lift:4.2},{c:[-295,-1684.5],lift:4}],HALF=3.5,REACH=4.9
export const ROPE={opens:8,closes:18,fare:150},ZOO={opens:10,closes:17,fare:100,feed:15}
export const running=h=>h>=ROPE.opens&&h<ROPE.closes,zooOpen=h=>h>=ZOO.opens&&h<ZOO.closes
// The whole range is drawn on the true bearing of the snow line seen from Nainital, north to north-east.
const VIEW={x:-201,z:-1703,from:2,to:50,look:21*PI/180}
export function ropeline(line){
 const out=line.map(p=>[...p]),n=line.length-1
 STATIONS.forEach((s,i)=>{const end=i?n:0,q=line[i?n-1:1],l=hypot(q[0]-s.c[0],q[1]-s.c[1]);out[end]=[s.c[0]+(q[0]-s.c[0])/l*REACH,s.c[1]+(q[1]-s.c[1])/l*REACH]})
 return out
}
function platform(i,line,ground){
 const s=STATIONS[i],e=line[i?line.length-1:0],l=hypot(s.c[0]-e[0],s.c[1]-e[1]),bx=(s.c[0]-e[0])/l,bz=(s.c[1]-e[1])/l,a=atan2(bx,bz)
 const at=(u,v)=>[s.c[0]+cos(a)*u+sin(a)*v,s.c[1]-sin(a)*u+cos(a)*v];let top=-9,low=1e9
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const y=ground(...at(j/3*HALF,k/3*HALF));top=max(top,y);low=min(low,y)}
 return {a,at,x:s.c[0],z:s.c[1],y:top+s.lift,low}
}
// Cable height along the line. Spans are raised until cabins clear the slope.
export function profile(line,ground){
 const cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const decks=[0,1].map(i=>platform(i,line,ground)),n=line.length-1,length=cum[n]
 const heights=line.map((p,i)=>i===0?decks[0].y+3:i===n?decks[1].y+3:ground(...p)+26)
 const straight=t=>{const d=t*length;let i=1;while(i<n&&cum[i]<d)i++;const k=(d-cum[i-1])/(cum[i]-cum[i-1]);return {i,k,x:line[i-1][0]+(line[i][0]-line[i-1][0])*k,z:line[i-1][1]+(line[i][1]-line[i-1][1])*k,y:heights[i-1]+(heights[i]-heights[i-1])*k}}
 for(let j=0;j<4;j++)for(let t=.02;t<.98;t+=.01){const p=straight(t),need=ground(p.x,p.z)+9-p.y;if(need>0)for(const q of [p.i-1,p.i])if(q&&q<n)heights[q]+=need*.8}
 const along=t=>{const p=straight(t),span=cum[p.i]-cum[p.i-1];return {x:p.x,z:p.z,y:p.y-4*p.k*(1-p.k)*span*.012}}
 const path=[];for(let d=0;d<=length;d+=1){const p=along(d/length),i=straight(d/length).i,l=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);path.push([p.x,p.z,p.y,(line[i][1]-line[i-1][1])/l,-(line[i][0]-line[i-1][0])/l])}
 return {decks,heights,length,along,
  // Highest a roof may reach where a house stands under the cabins.
  ceiling(p,within){
   const x0=min(...p.map(v=>v[0])),x1=max(...p.map(v=>v[0])),z0=min(...p.map(v=>v[1])),z1=max(...p.map(v=>v[1]));let best=Infinity
   for(const [x,z,y,nx,nz] of path)if(x>x0-3&&x<x1+3&&z>z0-3&&z<z1+3)for(const o of [-2.8,-1.4,0,1.4,2.8])if(within(x+nx*o,z+nz*o,p))best=min(best,y-3.7)
   return best
  }}
}
export function hill(w){
 const {T,stamp,solid,ground,floorY,roadAt,obstacle,sign,scene,mat,cube,cyl,sphere,cone,rock,chance,lamp,traders,stall,deck,deckAt,rope,line}=w
 const uses=[],pieces=[],edges=[],stone=[0x9b9283,0xa79c8a,0x8b8272],rail=0x2c4a42,pens=[]
 const from=place=>traders.filter(d=>d.place===place)
 const frame=(x,z,a)=>(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
 // ---- stepped ways. Each piece is a ramp for walking on, drawn as stone steps.
 function piece(p,q,width,yp,yq){
  const l=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,at=frame(x,z,a);let low=1e9
  for(const u of [-1,1])for(const v of [-1,0,1])low=min(low,floorY(...at(u*width/2,v*l/2)))
  return {x,z,a,at,l,width,yp,yq,low}
 }
 function lay(p){
  deck(p.x,p.z,p.a,p.width,p.l,p.yp,p.yq);pieces.push(p)
  const n=max(1,round(abs(p.yq-p.yp)/.17)),bottom=min(p.low,p.yp,p.yq)-.5
  for(let i=0;i<n;i++){const t=(i+.5)/n,y=p.yp+(p.yq-p.yp)*t,[X,Z]=p.at(0,(t-.5)*p.l);stamp(X,(y+bottom)/2,Z,p.width,y-bottom,p.l/n+.02,stone[(i+pieces.length)%3],p.a)}
 }
 function way(points,{width=2.4,first,last}={}){
  // Sharp corners become level landings: three nodes that share one height.
  const nodes=[],y=[],turns=[],add=(x,z,g)=>{if(g==null){g=y.length;y.push(-9)}y[g]=max(y[g],floorY(x,z)+.04);nodes.push([x,z,g]);return g}
  const run=(a,b)=>{const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=1;k<n;k++)add(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n)}
  let from=points[0];add(...from)
  for(let i=1;i<points.length;i++){
   const p=points[i],o=points[i-1],l=hypot(p[0]-o[0],p[1]-o[1]),d=[(p[0]-o[0])/l,(p[1]-o[1])/l],q=points[i+1];let e=null
   if(q){const m=hypot(q[0]-p[0],q[1]-p[1]);e=[(q[0]-p[0])/m,(q[1]-p[1])/m];if(d[0]*e[0]+d[1]*e[1]>.88)e=null}
   if(!e){run(from,p);add(...p);from=p;continue}
   const h=width/2,a=[p[0]-d[0]*h,p[1]-d[1]*h],b=[p[0]+e[0]*h,p[1]+e[1]*h];run(from,a);const g=add(...a);add(...p,g);add(...b,g);turns.push([p,atan2(...d),g]);from=b
  }
  const G=n=>nodes[n][2],end=nodes.length-1,held=y.map((_,g)=>first!=null&&g===G(0)||last!=null&&g===G(end));if(first!=null)y[G(0)]=first;if(last!=null)y[G(end)]=last
  const parts=[];for(let i=1;i<nodes.length;i++){const p=piece(nodes[i-1],nodes[i],width,0,0),g=[];for(const t of [0,.25,.5,.75,1])for(const u of [-.5,0,.5])g.push([t,floorY(...p.at(u*width,(t-.5)*p.l))+.05]);parts.push([G(i-1),G(i),g])}
  for(const [p,a,g] of turns){const at=frame(...p,a);for(const u of [-.5,0,.5])for(const v of [-.5,0,.5])if(!held[g])y[g]=max(y[g],floorY(...at(u*width,v*width))+.05)}
  // Lift the way until the slope never shows through it.
  for(let k=0;k<60;k++)for(const [a,b,g] of parts)for(const [t,h] of g){const d=h-(y[a]*(1-t)+y[b]*t);if(d<=0)continue;if(!held[a])y[a]+=d*(1-t);if(!held[b])y[b]+=d*t}
  const lows=turns.map(([p,a])=>piece([p[0]-sin(a)*width/2,p[1]-cos(a)*width/2],[p[0]+sin(a)*width/2,p[1]+cos(a)*width/2],width,0,0).low-.5)
  for(let i=1;i<nodes.length;i++)lay(piece(nodes[i-1],nodes[i],width,y[G(i-1)],y[G(i)]))
  turns.forEach(([p,a,g],i)=>{deck(...p,a,width,width,y[g],y[g]);stamp(p[0],(y[g]-.02+lows[i])/2,p[1],width,y[g]-.02-lows[i],width,stone[0],a)})
  return nodes.map(p=>({x:p[0],z:p[1],y:y[p[2]]}))
 }
 // Railings go in last, wherever a path or platform stands above open ground.
 function guard(X,Z,ox,oz,a,l,y,tilt=0){
  for(const t of [-.5,0,.5])for(const o of [.45,1.1])if(deckAt(X+ox*o+sin(a)*l*t,Z+oz*o+cos(a)*l*t)!=null)return
  const drop=y-min(floorY(X+ox*.45,Z+oz*.45),floorY(X+ox*.9,Z+oz*.9));if(drop<.5)return
  solid(X+ox*.12,Z+oz*.12,.16,l,a,drop+1.3)
  for(const h of [.5,1.02])stamp(X-ox*.06,y+h,Z-oz*.06,.055,.055,hypot(l,tilt)+.03,rail,a,cube,-atan2(tilt,l));stamp(X-ox*.06,y+.5,Z-oz*.06,.07,1.08,.07,rail)
 }
 function rim(x,z,a,W,L,y){const at=frame(x,z,a);for(const [n,len,side] of [[ceil(L/1.2),L,0],[ceil(W/1.2),W,1]])for(let i=0;i<n;i++)for(const s of [-1,1]){const t=((i+.5)/n-.5)*len,[X,Z]=side?at(t,s*L/2):at(s*W/2,t),o=side?[sin(a)*s,cos(a)*s]:[cos(a)*s,-sin(a)*s];edges.push([X,Z,...o,a+(side?PI/2:0),len/n+.02,y])}}

 // ---- ropeway stations
 const ends=rope.decks.map((d,i)=>{
  const {at,a,y}=d,S=HALF*2,put=(u,h,v,W,H,D,c,g,tilt)=>{const [X,Z]=at(u,v);stamp(X,y+h,Z,W,H,D,c,a,g,tilt)},wall=i?0xd9cfb6:0xe3d7bd,trim=0x7a2f3a,base=y-d.low+.8
  deck(d.x,d.z,a,S,S,y,y);put(0,-base/2-.06,0,S,base,S,wall);put(0,-.05,0,S+.3,.1,S+.3,0x8f877a);put(0,-.32,0,S+.16,.36,S+.16,trim)
  for(let v=-3;v<=3;v+=1)for(let u=-3;u<=3;u+=1)put(u,.004,v,.96,.012,.96,(u+v)&1?0xa79f92:0xb8b0a2)
  // Windows and a machine-room door below the platform
  for(const s of [-1,1])for(let k=-1;k<=1;k++){put(s*S/2,-1.75,k*2.1,.08,1.25,1.2,0x26353a);put(s*S/2,-2.45,k*2.1,.2,.1,1.4,0xcabda5);put(k*2.1,-1.75,s*S/2,1.2,1.25,.08,0x26353a);put(k*2.1,-2.45,s*S/2,1.4,.1,.2,0xcabda5)}
  // Steps up from the ground
  const start=i?[-2.2,HALF]:[-HALF,-1.2],dir=i?[0,1]:[-1,0];let l=1;while(l<14&&y-floorY(...at(start[0]+dir[0]*l,start[1]+dir[1]*l))>l*.62)l+=.25
  const p0=at(...start),foot=at(start[0]+dir[0]*l,start[1]+dir[1]*l);lay(piece(p0,foot,2,y,floorY(...foot)+.05))
  rim(d.x,d.z,a,S,S,y)
  // Roof, bullwheel and drive housing over the platform
  for(const u of [-1,1])for(const v of [-1,.05,1])put(u*3.3,2.1,v*3.3,.16,4.2,.16,trim)
  for(const s of [-1,1])put(0,4.72,s*2.35-.3,S+1.3,.12,5,0x4c6a62,cube,s*.24);put(0,5.32,-.3,S+1.4,.14,.3,0x3a524c)
  put(0,4.05,-3.4,S,.3,.14,trim);put(0,3.2,-2.2,1.75,.16,1.75,0x5b6765,cyl);put(0,3.2,-2.2,.4,.5,.4,0x3b4442,cyl);put(0,3.85,-2.2,.3,1,.3,0x3b4442)
  for(const u of [-1.7,1.7]){put(u,.02,-3.1,1.9,.02,.5,0xe0b13a)}
  lamp(...(([X,Z])=>[X,y+3.6,Z])(at(0,.4)));put(0,3.72,.4,.5,.08,.5,0xfff0c8)
  const [X,Z]=at(0,-3.55),[U,V]=at(0,HALF+.12);sign(i?'SNOW VIEW · 2,270 m':'NAINITAL ROPEWAY',X,Z,a+PI,'#7a2f3a',4.6,y+3.95).userData.reach=130;sign(i?'ROPEWAY TO MALLITAL':'नैनीताल रोपवे · ROPEWAY',U,V,a,'#7a2f3a',4.6,y+3.8).userData.reach=130
  put(-2.2,.44,i?-.6:2.6,.5,.08,1.9,0x7b5233,cube);for(const e of [-.7,.7])put(-2.2,.22,(i?-.6:2.6)+e,.44,.44,.08,0x2f4a42);solid(...at(-2.2,i?-.6:2.6),.55,1.9,a,.6)
  from(i?'ropeB':'ropeA').forEach(t=>stall(t,...at(1.75,2.25),a+PI))
  const g=at(0,-2.1),e=line[i?line.length-1:0],end={x:e[0],z:e[1],gate:{x:g[0],z:g[1]},foot:{x:foot[0],z:foot[1]},yaw:atan2(sin(a),-cos(a)),deck:y}
  uses.push({x:g[0],z:g[1],r:1.8,rope:i,label:h=>running(h)?'Take the ropeway  ₹'+ROPE.fare:'The ropeway starts at 08:00',run:q=>running(q.hour)?q.board(i):q.toast('Cabins run from 08:00 to 18:00')})
  return end
 })
 way([[-877.6,ends[0].foot.z-.4],[ends[0].foot.x+.3,ends[0].foot.z+.1]],{width:2})

 // ---- Snow View: a level terrace with traders, reached by a long stair from the upper station
 const TERRACE={x:-215,z:-1694,W:28,D:12};let level=-9;for(let u=-14;u<=14;u+=2)for(let v=-6;v<=6;v+=2)level=max(level,floorY(TERRACE.x+u,TERRACE.z+v));level+=.06
 let bottom=level;for(let u=-14;u<=14;u+=2)for(const v of [-6,0,6])bottom=min(bottom,floorY(TERRACE.x+u,TERRACE.z+v))
 deck(TERRACE.x,TERRACE.z,0,28,12,level,level);stamp(TERRACE.x,(level-.05+bottom-.6)/2,TERRACE.z,28.2,level-.05-bottom+.6,12.2,0x958b7b);rim(TERRACE.x,TERRACE.z,0,28,12,level)
 for(let u=-13.25;u<14;u+=1.5)for(let v=-5.25;v<6;v+=1.5)stamp(TERRACE.x+u,level-.02,TERRACE.z+v,1.47,.05,1.47,stone[(chance(u+50,v+9)*3)|0])
 const trail=way([[ends[1].foot.x,ends[1].foot.z],[-272,-1686],[-245,-1682.8],[-236,-1685.6],[-229.2,-1695]],{width:2.2,last:level})
 way([[-206,-1700.2],[VIEW.x,VIEW.z-6]],{width:2.6,first:level})
 from('snow').forEach((d,i)=>stall(d,-226+i*4.9,-1690.1,PI))
 for(let i=0;i<9;i++){const X=-228+i*3.25;for(let j=0;j<5;j++)stamp(X+j*.62,level+3.5-.25*sin(j/4*PI),-1692.6,.3,.24,.012,[0x2f5c9a,0xf0ead8,0xc93f2c,0x3f7f4a,0xe6b23a][j])}
 for(const x of [-228.6,-201.4]){stamp(x,level+1.8,-1692.6,.08,3.6,.08,0x5e6361,0,cyl);solid(x,-1692.6,.2,.2,0,3)}
 for(const x of [-226,-217,-208]){stamp(x,level+1.7,-1698.6,.055,3.4,.055,0x1b332f,0,cyl);stamp(x,level+3.5,-1698.6,.2,.4,.2,0xffebbc);stamp(x,level+3.8,-1698.6,.3,.22,.3,0x183533,0,cone);solid(x,-1698.6,.2,.2,0,3);lamp(x,level+3.5,-1698.6)}
 for(const x of [-221.5,-212.5]){stamp(x,level+.46,-1698.4,1.8,.07,.46,0x7b5233);for(const e of [-1,1])stamp(x+e*.7,level+.22,-1698.4,.08,.44,.42,0x2f4a42);solid(x,-1698.4,1.8,.5,0,.6);uses.push({x,z:-1698.4,r:1.7,seat:true,label:'Sit and watch the hills',run:g=>{if(g.busy)return g.toast('No time to sit just now');g.pass(.5);g.toast('Half an hour goes by')}})}
 sign('NANDA DEVI  ·  TRISUL  ·  NANDA KOT',VIEW.x+7.4,VIEW.z-8.4,PI-.5,'#2b4a66',3.4,ground(VIEW.x+7.4,VIEW.z-8.4)+1.15).userData.reach=60
 for(const k of [-.35,.35])uses.push({x:VIEW.x+sin(k)*12,z:VIEW.z-cos(k)*12,r:2,scope:true,label:'Use the telescope  ₹20',run:g=>{
  if(g.hour<5.5||g.hour>=18.8)return g.toast('Too dark to see the peaks');if(g.weather!=='clear')return g.toast('Cloud hides the peaks. Try when it is clear')
  if(g.pay(20,'Telescope'))g.scope(VIEW.look,.022)}})
 // The snow line: ridges stand at angles, so they are drawn around the viewer like the sky.
 const R=2650,pos=[],col=[],idx=[],peaks=[[7,1.5,2.2],[13,1.9,2.4],[19,2.5,2],[21.5,2.35,1.3],[27,2.9,2.1],[29,2.3,1.4],[34,2.1,2.3],[40,1.6,2.6],[46,1.1,2.6]],shade=new T.Color()
 const height=(b,d)=>{let h=.75+.18*sin(b*1.7+d)+.1*sin(b*4.3);for(const [p,H,W] of peaks)h=max(h,H*(1-abs(b-p)/W*.72)+.09*sin(b*9.1+p)+.05*sin(b*23));return h}
 const rows=[[-1.6,0,0x9fb2c4],[0,.0,0x93a9bf],[0,.35,0x8fa6bf],[0,.62,0xb9cbdc],[0,.82,0xf2f5fa],[0,1,0xffffff]],N=240
 for(let i=0;i<=N;i++){const b=VIEW.from+(VIEW.to-VIEW.from)*i/N,h=height(b,0),fade=min(1,(b-VIEW.from)/6,(VIEW.to-b)/6),side=height(b+.12,0)-height(b-.12,0);rows.forEach(([lift,k,c],j)=>{
  const e=(j===0?lift:h*(k+(j>1&&j<5?.07*sin(b*13+j*2)+.04*sin(b*31):0)))*PI/180,r=b*PI/180;pos.push(sin(r)*cos(e)*R,sin(e)*R,-cos(r)*cos(e)*R);shade.setHex(c).multiplyScalar(j>1?1-max(-.06,min(.24,side*.5)):1);col.push(shade.r,shade.g,shade.b,fade*[0,.45,.85,1,1,1][j])})
  if(i)for(let j=0;j<5;j++){const p=(i-1)*6+j,q=i*6+j;idx.push(p,q,p+1,q,q+1,p+1)}}
 const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));snowGeo.setAttribute('color',new T.Float32BufferAttribute(col,4));snowGeo.setIndex(idx)
 const range=new T.Mesh(snowGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:false,side:T.DoubleSide}));range.frustumCulled=false;range.visible=false;scene.add(range)

 // ---- zoo: gate, stepped climb, path between enclosures and a boundary fence
 const X0=377,X1=520,Z0=-122,Z1=-64,ZM=-78.6,XM=405,within=(x,z)=>x>X0&&x<X1&&z>Z0&&z<(x<XM?ZM:Z1)
 const walk=way([[359,-88],[376,-90],[380,-91],[385.5,-111],[391,-87],[397.5,-110],[404,-92],[424,-91.4],[450,-92.2],[476,-91.4],[506,-92]],{width:2.6})
 const board=[[X0,-91.8],[X0,Z0],[X1,Z0],[X1,Z1],[XM,Z1],[XM,ZM],[X0,ZM],[X0,-88.4]]
 for(let i=1;i<board.length;i++){const [a,b]=board[i-1],[c,d]=board[i],l=hypot(c-a,d-b),n=ceil(l/2.4),t=atan2(c-a,d-b);for(let k=0;k<n;k++){
  const x=a+(c-a)*k/n,z=b+(d-b)*k/n,u=a+(c-a)*(k+1)/n,v=b+(d-b)*(k+1)/n,y=ground(x,z),q=ground(u,v),s=l/n;solid((x+u)/2,(z+v)/2,.24,s+.05,t,3)
  if(obstacle((x+u)/2,(z+v)/2,.2)?.h!==3)continue
  stamp(x,y+1.15,z,.09,2.5,.09,0x3c5a48);for(const h of [.3,.95,1.6,2.25])stamp((x+u)/2,(y+q)/2+h,(z+v)/2,.03,.03,hypot(s,q-y),0x5a6f63,t,cube,-atan2(q-y,s))}}
 const gy=floorY(X0,-90),gate=solid(X0,-90.1,.3,3.4,0,3)
 for(const s of [-1,1]){const z=-90.1+s*2.2;stamp(X0,gy+1.4,z,1,4.4,1,0xb9a68a);stamp(X0,gy+3.7,z,1.2,.2,1.2,0x5a3f2c);solid(X0,z,1.05,1.05,0,5)}
 stamp(X0,gy+4,-90.1,.7,.5,5.6,0x6b4a2f);stamp(X0,gy+4.9,-90.1,1.9,.14,6.4,0x3f5f45);stamp(X0,gy+4.6,-90.1,.3,.6,6,0x6b4a2f);sign('NAINITAL ZOO',X0-.4,-90.1,-PI/2,'#2f5d33',3.6,gy+4.02);sign('THANK YOU · DHANYAVAAD',X0+.4,-90.1,PI/2,'#2f5d33',3.2,gy+4.02)
 const leaf=mergeGeometries([-1,1].flatMap(s=>[[0,.15,s*.83,.06,.08,1.6],[0,1.9,s*.83,.06,.08,1.6],...[0,1,2,3,4,5].map(i=>[0,1.02,s*(.1+i*.29),.045,1.8,.045])]).map(([x,y,z,a,b,c])=>new T.BoxGeometry(a,b,c).translate(x,y,z))),leaves=new T.Mesh(leaf,mat(0x33463c));leaves.position.set(X0,gy+.05,-90.1);scene.add(leaves)
 sign('OPEN 10:00 TO 17:00  ·  FEEDING 15:00',X0-3.2,-86.6,-PI/2,'#2f5d33',2.6,floorY(X0-3.2,-86.6)+1.6);stamp(X0-3.15,floorY(X0-3.2,-86.6)+.7,-86.6,.08,1.5,.08,0x3b4442)
 from('zoo').forEach(d=>d.kind==='tickets'?stall(d,370,-94.6,0):stall(d,485,-86.4,PI))
 const state={admitted:false,open:null}
 uses.push({x:X0-1.4,z:-90.1,r:2.4,gate:true,label:h=>!zooOpen(h)?'The zoo opens at 10:00':state.admitted?null:'Buy a ticket at the window',run:g=>g.toast(zooOpen(g.hour)?'The ticket window is beside the gate':'Open from 10:00 to 17:00')})
 // ---- animals. Bodies are single meshes, with two pairs of legs that swing.
 const ball=new T.SphereGeometry(1,9,7),box=new T.BoxGeometry(1,1,1),spike=new T.ConeGeometry(1,1,6),hide=new T.MeshLambertMaterial({vertexColors:true})
 const build=parts=>mergeGeometries(parts.map(([g,c,x,y,z,a,b,d,rx=0,rz=0])=>{const o=g.clone().toNonIndexed();o.deleteAttribute('uv');o.scale(a,b,d);o.rotateX(rx);o.rotateZ(rz);o.translate(x,y,z);const n=o.attributes.position.count,k=new T.Color(c),v=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(v,i*3);o.setAttribute('color',new T.BufferAttribute(v,3));return o}))
 function creature(s){
  const {c,under=c,dark=0x1f1a17,k=1,leg=.5,bx=.24,by=.26,bz=.55,neck=.1,head=.17,ear=.06,tail=.5,tailc=c}=s,y=leg+by*.75,hy=y+by*.45+neck,hz=bz+head*.75+neck*.35,p=[]
  p.push([ball,c,0,y,-bz*.3,bx,by,bz*.7],[ball,c,0,y+.02,bz*.35,bx*1.02,by*1.05,bz*.6],[ball,under,0,y-by*.32,0,bx*.86,by*.75,bz*.85],[ball,c,0,(y+hy)/2+.02,bz*.85,bx*.55,by*.6+neck*.55,bx*.7,.5],[ball,c,0,hy,hz,head*.82,head*.85,head],[ball,under,0,hy-head*.28,hz+head*.75,head*.46,head*.38,head*.5],[ball,dark,0,hy-head*.12,hz+head*1.2,head*.16,head*.13,head*.1])
  for(const u of [-1,1])p.push([ball,s.earc||c,u*head*.66,hy+head*.75,hz-head*.15,ear,ear*(s.tall?1.9:1.15),ear*.5],[ball,dark,u*head*.45,hy+head*.18,hz+head*.72,head*.12,head*.13,head*.1])
  if(tail)for(let i=0;i<5;i++)p.push([ball,s.ring&&i%2?0x8a4a2a:tailc,0,y+by*.3-i*tail*.13,-bz-.04-i*tail*.16,s.bush||.035,s.bush||.04,tail*.13])
  if(s.stripe){for(let i=-4;i<=4;i++){const t=i/5,f=Math.sqrt(1-t*t*.8);p.push([ball,dark,0,y+.03,t*bz,bx*1.035*f,by*1.06*f,.022])}for(const u of [-.4,.4])p.push([box,dark,u*head,hy+head*.62,hz+head*.3,.02,.05,.09])}
  if(s.spots)for(let i=0;i<46;i++){const a=i*2.4,v=(i/46-.5)*1.7,f=Math.sqrt(max(.05,1-v*v));if(cos(a)<-.35)continue;p.push([ball,dark,sin(a)*bx*f*1.02,y+.02+cos(a)*by*f*1.02,v*bz*.95,.032,.032,.032])}
  if(s.bib)p.push([ball,0xe9dfc4,0,y+by*.25,bz*.86,bx*.62,.07,.09])
  if(s.mask)for(const u of [-1,1])p.push([ball,0xf4ece0,u*head*.42,hy+.01,hz+head*.6,head*.32,head*.4,head*.3])
  if(s.horn)for(const u of [-1,1])p.push([spike,0x2a2522,u*head*.35,hy+head*1.2,hz-head*.35,.028,s.horn,.028,-.45])
  if(s.antler)for(const u of [-1,1])p.push([box,0x6b5037,u*(head*.5+.09),hy+head*.8+.2,hz-.08,.035,.5,.035,-.3,-u*.4],[box,0x6b5037,u*(head*.5+.17),hy+head*.8+.42,hz+.02,.03,.28,.03,.7],[box,0x6b5037,u*(head*.5+.06),hy+head*.8+.14,hz+.08,.03,.22,.03,.9])
  const limb=(u,v)=>[[ball,c,u*bx*.62,0-leg*.12,v*bz*.72,bx*.36,leg*.42,bx*.42],[box,s.sock||c,u*bx*.62,-leg*.55,v*bz*.72,bx*.3,leg*.8,bx*.32],[ball,s.sock||dark,u*bx*.62,-leg*.95,v*bz*.72+.03,bx*.24,.045,bx*.34]]
  return {body:build(p),legs:[[[1,1],[-1,-1]],[[-1,1],[1,-1]]].map(q=>build(q.flatMap(v=>limb(...v)))),leg,k}
 }
 function bird(hen){const c=hen?0x7a5a3a:0x27408c,p=[[ball,hen?0x8a6a48:0x1f2433,0,.36,0,.13,.14,.24],[ball,c,0,.42,-.08,.12,.1,.18],[ball,hen?0x8a6a48:0xb8652c,0,.52,.16,.07,.12,.07,.4],[ball,hen?0x7a5a3a:0x2f8f6a,0,.66,.22,.06,.065,.07],[spike,0x4a4236,0,.65,.31,.02,.08,.02,PI/2],[ball,hen?0x9a7a54:0xc07a3a,0,.36,-.34,.09,.03,.18,.25],[box,hen?0x7a5a3a:0xe9e6dc,0,.44,-.2,.1,.05,.12]]
  if(!hen)for(const u of [-1,0,1])p.push([box,0x2f8f6a,u*.02,.77,.2,.008,.12,.008,-.3,u*.3]);return {body:build(p),legs:[-1,1].map(u=>build([[box,0x8a7a4a,u*.05,-.13,.02,.018,.26,.018],[box,0x8a7a4a,u*.05,-.26,.05,.05,.015,.09]])),leg:.26,k:1}}
 const KINDS={
  tiger:[2,creature({c:0xd07a2c,under:0xf0e4cf,stripe:1,k:1.25,leg:.55,bx:.25,by:.28,bz:.68,head:.2,tail:.9,ear:.06})],
  leopard:[2,creature({c:0xd0a257,under:0xefe2c6,spots:1,k:1,leg:.48,bx:.2,by:.22,bz:.58,head:.16,tail:.95})],
  bear:[2,creature({c:0x1d1a19,bib:1,k:1.25,leg:.46,bx:.33,by:.36,bz:.58,head:.22,ear:.09,tail:0,dark:0x0c0b0b,under:0x2a2421})],
  wolf:[3,creature({c:0x9a8a74,under:0xd9cfbb,k:1,leg:.52,bx:.18,by:.21,bz:.48,neck:.14,head:.14,ear:.055,tall:1,tail:.5,bush:.07})],
  sambar:[4,creature({c:0x6d4a32,under:0x8a6a4c,k:1.2,leg:.72,bx:.24,by:.28,bz:.58,neck:.38,head:.15,ear:.07,tall:1,tail:.2}),creature({c:0x5f3f2b,under:0x7d5e44,antler:1,k:1.3,leg:.72,bx:.25,by:.29,bz:.6,neck:.4,head:.15,ear:.07,tall:1,tail:.2})],
  panda:[2,creature({c:0xa3431f,under:0x241a17,mask:1,k:.85,leg:.24,bx:.17,by:.17,bz:.3,neck:.02,head:.14,ear:.055,earc:0xf4ece0,tail:.6,bush:.075,ring:1,sock:0x241a17})],
  goral:[3,creature({c:0x8a7660,under:0xb3a288,k:.95,leg:.46,bx:.19,by:.22,bz:.42,neck:.22,head:.13,ear:.05,tall:1,horn:.2,tail:.15})],
  monal:[5,bird(true),bird(false)],
  muntjac:[3,creature({c:0xa5622f,under:0xe0c9a2,k:.8,leg:.46,bx:.17,by:.2,bz:.4,neck:.24,head:.12,ear:.055,tall:1,horn:.13,tail:.2})]
 }
 const PENS=[
  ['tiger','Bengal Tiger',414,-104.6,'No two tigers share the same stripes'],['leopard','Leopard',436,-104.6,'Leopards still live wild in the forests around Nainital'],['bear','Himalayan Black Bear',458,-104.6,'The pale crescent on its chest gives it the name moon bear'],
  ['wolf','Himalayan Wolf',480,-104.6,'These wolves are adapted to thin mountain air'],['sambar','Sambar Deer',502,-104.6,'Stags shed their antlers and grow a new pair every year'],
  ['panda','Red Panda',416,-79.4,'It wraps its ringed tail around itself to keep warm'],['goral','Himalayan Goral',438,-79.4,'A goat-antelope that is at home on cliffs'],['monal','Himalayan Monal',460,-79.6,'The state bird of Uttarakhand'],['muntjac','Barking Deer',505,-79.6,'Its alarm call sounds like a dog']
 ]
 const beasts=[]
 for(const [id,name,x,z,fact] of PENS){
  const north=z<-92,f=north?1:-1,r=7.4,n=16,net=id==='monal'||id==='panda';pens.push({id,name,x,z,r})
  for(let i=0;i<n;i++){const a=i*2*PI/n,b=a+2*PI/n,X=x+cos(a)*r,Z=z+sin(a)*r,U=x+cos(b)*r,V=z+sin(b)*r,y=ground(X,Z),v=ground(U,V),l=hypot(U-X,V-Z),t=atan2(U-X,V-Z),tilt=-atan2(v-y,l),m=(y+v)/2
   stamp((X+U)/2,m+.12,(Z+V)/2,.34,1,hypot(l,v-y)+.1,0x8f8675,t,cube,tilt);stamp(X,y+1.5,Z,.08,net?3.4:2.6,.08,0x3c5a48);for(const h of net?[1,1.4,1.8,2.2,2.6,3]:[1.1,1.6,2.1,2.6])stamp((X+U)/2,m+h,(Z+V)/2,.028,.028,hypot(l,v-y),0x4d6357,t,cube,tilt)
   for(let j=1;j<5;j++){const k=j/5;stamp(X+(U-X)*k,y+(v-y)*k+(net?1.9:1.6),Z+(V-Z)*k,.018,net?2.5:2,.018,0x4d6357)}
   solid((X+U)/2,(Z+V)/2,.3,l,t,2.9)}
  if(net){const y=ground(x,z);stamp(x,y+3,z,.09,6,.09,0x3c5a48);for(let i=0;i<n;i+=2){const a=i*2*PI/n,X=x+cos(a)*r,Z=z+sin(a)*r,q=ground(X,Z)+3.1,l=hypot(r,q-y-5.8);stamp((x+X)/2,(q+y+5.8)/2,(z+Z)/2,.03,.03,l,0x4d6357,atan2(X-x,Z-z),cube,-atan2(q-y-5.8,r))}}
  // Night house at the back, food trough at the front, logs, rocks and a pool
  const dz=z-f*4.9,dy=ground(x,dz),front=z+f*4.9;stamp(x,dy+.9,dz,3.2,2.6,2,0xa89a80);stamp(x,dy+2.3,dz,3.7,.14,2.6,0x4b6250);stamp(x,dy+.65,dz+f*1.01,1,1.3,.06,0x14110f)
  stamp(x-2.2,ground(x-2.2,front)+.14,front,1.3,.24,.5,0x6e6a62,0)
  for(let i=0;i<4;i++){const a=chance(x+i,z)*6.3,d=2.4+chance(z,x+i)*2.6,X=x+cos(a)*d,Z=z+sin(a)*d*.8,s=.35+chance(X,Z)*.5;stamp(X,ground(X,Z)+s*.3,Z,s*1.2,s*.8,s,[0x8d8a80,0x77756d,0x9c9587][i%3],i,rock)}
  stamp(x+3,ground(x+3,z)+.28,z+1,.2,3,.2,0x6b4a2f,.6,cyl,PI/2-.05);stamp(x+2.2,ground(x+2.2,z-1)+.06,z-1,1.4,.05,1,0x3c6f78,0,cyl)
  for(let i=0;i<5;i++){const a=i*1.3+chance(x,i)*2,d=5.6,X=x+cos(a)*d,Z=z+sin(a)*d;if(abs(X-x)<2.4&&(Z-z)*f<0)continue;stamp(X,ground(X,Z)+.3,Z,.5,.45,.5,[0x3f6a38,0x4c7440][i%2],i,rock)}
  // Information board beside the path
  const bz=north?-94.4:-89.6,by=floorY(x+3,bz);stamp(x+3,by+.55,bz,.07,1.2,.07,0x3b4442);sign(name.toUpperCase(),x+3,bz,north?0:PI,'#2f5d33',2.2,by+1.35).userData.reach=70
  uses.push({x:x+3,z:bz,r:2,pen:id,label:h=>h>=ZOO.feed&&h<ZOO.feed+1&&zooOpen(h)?'Watch the feeding':'Read about the '+name,run:g=>g.toast(g.hour>=ZOO.feed&&g.hour<ZOO.feed+1?'Feeding time. They come right up to the front':zooOpen(g.hour)?fact:'They are asleep in the night house')})
  const [count,...forms]=KINDS[id];for(let i=0;i<count;i++){const m=forms[i===0?forms.length-1:0],g=new T.Group(),legs=m.legs.map(q=>{const o=new T.Mesh(q,hide);o.position.y=m.leg;g.add(o);return o}),o=new T.Mesh(m.body,hide);o.castShadow=true;g.add(o);g.scale.setScalar(m.k);g.visible=false;scene.add(g)
   beasts.push({g,legs,pen:id,x:x+(i-count/2)*1.1,z,cx:x,cz:z,f,i,a:i*2,wait:i*1.7,gx:x+(i-count/2)*1.1,gz:z,t:i,den:[x,dz+f*1.2],trough:[x-2.2+(i-(count-1)/2)*.9,front-f*.9],pace:id==='monal'?.5:.85,inside:false})}
 }
 // Lamps along both new paths
 for(const [nodes,gap] of [[walk,5],[trail,5]])for(let i=2;i<nodes.length-1;i+=gap){const p=nodes[i],q=nodes[i+1],l=hypot(q.x-p.x,q.z-p.z),X=p.x+(q.z-p.z)/l*1.65,Z=p.z-(q.x-p.x)/l*1.65;if(obstacle(X,Z,.3)||deckAt(X,Z)!=null||roadAt(X,Z).gap<.4)continue;const y=floorY(X,Z),h=max(3,p.y-y+3);stamp(X,y+h/2,Z,.055,h,.055,0x1b332f,0,cyl);stamp(X,y+h+.1,Z,.2,.4,.2,0xffebbc);stamp(X,y+h+.4,Z,.3,.22,.3,0x183533,0,cone);solid(X,Z,.2,.2,0,h);lamp(X,y+h+.1,Z)}
 for(const p of pieces)for(const s of [-1,1]){const [X,Z]=p.at(s*p.width/2,0);guard(X,Z,cos(p.a)*s,-sin(p.a)*s,p.a,p.l,(p.yp+p.yq)/2,p.yq-p.yp)}
 for(const e of edges)guard(...e)
 // Trees stay off the new paths, out of the pens and out of the view of the peaks.
 const eye=level+1.7
 function keep(x,z){
  if(deckAt(x,z)!=null||pens.some(p=>hypot(p.x-x,p.z-z)<p.r+2)||rope.decks.some(d=>hypot(d.x-x,d.z-z)<9))return true
  for(let i=0;i<6;i++)if(deckAt(x+cos(i*PI/3)*1.7,z+sin(i*PI/3)*1.7)!=null)return true
  const u=x-VIEW.x,v=VIEW.z-z,d=hypot(u,v),b=atan2(u,v)*180/PI;return d<700&&b>-4&&b<56&&ground(x,z)+17>eye+d*.004
 }
 // ---- people strolling the new paths while they are open
 let folk=[],closing=false
 function populate({human,park}){
  const spots=[[walk.slice(1),7,zooOpen],[trail,3,h=>h>=7&&h<19.5]]
  for(const [nodes,n,when] of spots){const cum=[0];for(let i=1;i<nodes.length;i++)cum.push(cum[i-1]+hypot(nodes[i].x-nodes[i-1].x,nodes[i].z-nodes[i-1].z))
   for(let i=0;i<n;i++){const g=human(false);g.visible=false;folk.push({g,nodes,cum,when,park,s:cum[cum.length-1]*(i+.5)/n,d:i%2?1:-1,t:i*1.3,rest:0,off:i%2?.55:-.55})}}
 }
 return {uses,ends,beasts,pens,trail,walk,level,range,state,keep,populate,within,get folk(){return folk},gate,
  admit(){state.admitted=true},
  update(dt,p,hour,weather,sun,toast,playing){
   const open=zooOpen(hour),inside=within(p.x,p.z);if(!open&&!inside)state.admitted=false
   const free=inside||open&&state.admitted||state.open&&hypot(p.x-X0,p.z+90.1)<1.6;if(state.open!==free){state.open=free;gate.h=free?-9:3;leaves.rotation.y=free?PI/2:0;leaves.position.set(X0+(free?1.75:0),gy+.05,free?-88.2:-90.1);leaves.visible=!free}
   if(inside&&playing){if(!open&&!closing)toast('The zoo is closed now. The gate will let you out');closing=!open}else closing=false
   // Peaks show from high ground in clear daylight, warm at dawn and dusk.
   const high=min(1,max(0,(floorY(p.x,p.z)-210)/60)),clear={clear:1,mist:.0,rain:0,storm:0}[weather]??.25,day=min(1,max(0,sun*.8)),low=max(0,1-abs(hour-6.4)/1.3,1-abs(hour-17.9)/1.2)
   range.material.opacity+=(high*clear*min(1,day+low*.5)*.96-range.material.opacity)*min(1,dt*1.5);range.visible=range.material.opacity>.01
   if(range.visible){range.position.set(p.x,floorY(p.x,p.z)+1.7,p.z);range.material.color.setRGB(.98,.95-.2*low,.96-.36*low).multiplyScalar(.55+.45*min(1,day+low*.4))}
   if(hypot(p.x-448,p.z+92)<190){const feed=open&&hour>=ZOO.feed&&hour<ZOO.feed+1
    for(const b of beasts){
     b.t+=dt;let [gx,gz]=!open?b.den:feed?b.trough:[b.gx,b.gz]
     if(b.inside){if(!open)continue;b.inside=false;b.wait=b.i*2;b.x=b.den[0];b.z=b.den[1]}
     const dx=gx-b.x,dz=gz-b.z,d=hypot(dx,dz);let step=0
     if(d>.25){if(b.wait>0&&open&&!feed)b.wait-=dt;else{const want=atan2(dx,dz),turn=atan2(sin(want-b.a),cos(want-b.a));b.a+=turn*min(1,dt*3);step=b.pace*(feed||!open?1.5:1)*max(0,cos(turn))*dt;b.x+=sin(b.a)*step;b.z+=cos(b.a)*step;b.stride=(b.stride||0)+step}}
     else if(!open){b.inside=true;b.g.visible=false;continue}
     else if(feed){const want=b.f>0?0:PI;b.a+=atan2(sin(want-b.a),cos(want-b.a))*min(1,dt*2)}
     else{const a=Math.random()*2*PI,r=Math.random()*4.6;b.gx=b.cx+cos(a)*r;b.gz=b.cz+b.f*.6+sin(a)*r*.75;b.wait=1+Math.random()*6}
     b.g.visible=hypot(b.x-p.x,b.z-p.z)<120;if(!b.g.visible)continue
     const swing=step?sin(b.stride*6)*.5:0;b.legs[0].rotation.x=swing;b.legs[1].rotation.x=-swing;b.g.position.set(b.x,ground(b.x,b.z)+.02+abs(swing)*.03,b.z)
     b.g.rotation.set(max(-.4,min(.4,-atan2(ground(b.x+sin(b.a),b.z+cos(b.a))-ground(b.x,b.z),1))),b.a,0,'YXZ')
    }}
   for(const f of folk){
    const n=f.nodes.length,end=f.cum[n-1],near=hypot(f.nodes[n>>1].x-p.x,f.nodes[n>>1].z-p.z)<150;if(!near||!f.when(hour)){f.g.visible=false;continue}
    f.t+=dt*5.7;if(f.rest>0)f.rest-=dt;else{f.s+=f.d*dt*1.05;if(f.s<.5||f.s>end-.5){f.d*=-1;f.s=max(.5,min(end-.5,f.s));f.rest=3}else if(Math.random()<dt*.03)f.rest=4+Math.random()*7}
    let i=1;while(i<n-1&&f.cum[i]<f.s)i++;const a=f.nodes[i-1],b=f.nodes[i],l=f.cum[i]-f.cum[i-1],k=(f.s-f.cum[i-1])/l,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,x=a.x+(b.x-a.x)*k-uz*f.off,z=a.z+(b.z-a.z)*k+ux*f.off
    f.x=x;f.z=z;f.g.visible=hypot(x-p.x,z-p.z)<76;if(!f.g.visible)continue
    const face=f.rest>0?atan2(-uz*f.off,-ux*f.off):atan2(ux*f.d,-uz*f.d);f.park(f.g,x,z,face);f.g.pose(f.t,f.rest>0?.02:.5,false,false,false)
   }
  }}
}
