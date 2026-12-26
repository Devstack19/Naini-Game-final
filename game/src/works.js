// Stepped ways, railings, fences and ground surfaces shared by the hill sites and the estate.
const {sin,cos,hypot,PI,atan2,max,min,abs,ceil,round}=Math
export function works({T,stamp,solid,ground,floorY,obstacle,scene,cube,chance,deck,deckAt}){
 const pieces=[],edges=[],stone=[0x9b9283,0xa79c8a,0x8b8272],rail=0x2c4a42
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
 function finish(){
  for(const p of pieces)for(const s of [-1,1]){const [X,Z]=p.at(s*p.width/2,0);guard(X,Z,cos(p.a)*s,-sin(p.a)*s,p.a,p.l,(p.yp+p.yq)/2,p.yq-p.yp)}
  for(const e of edges)guard(...e)
 }
 // An open iron fence that follows the ground. Mapped walls already in the way are left as they are.
 function fence(board,{step=2.4,post=0x3c5a48,bar=0x5a6f63,bars=[.3,.95,1.6,2.25],height=2.5,clear=()=>true}={}){
  for(let i=1;i<board.length;i++){const [a,b]=board[i-1],[c,d]=board[i],l=hypot(c-a,d-b),n=ceil(l/step),t=atan2(c-a,d-b);for(let k=0;k<n;k++){
   const x=a+(c-a)*k/n,z=b+(d-b)*k/n,u=a+(c-a)*(k+1)/n,v=b+(d-b)*(k+1)/n,y=ground(x,z),q=ground(u,v),s=l/n;if(!clear((x+u)/2,(z+v)/2))continue
   const own=solid((x+u)/2,(z+v)/2,.24,s+.05,t,3),o=obstacle((x+u)/2,(z+v)/2,.2);if(o&&o!==own&&o.h!==3)continue
   stamp(x,y+height/2-.1,z,.09,height,.09,post);for(const h of bars)stamp((x+u)/2,(y+q)/2+h,(z+v)/2,.03,.03,hypot(s,q-y),bar,t,cube,-atan2(q-y,s))}}
 }
 // Gravel, lawn and turf are thin sheets laid at walking height, merged into one mesh.
 function sheets(){
  const pos=[],col=[],idx=[],c=new T.Color()
  const dot=(x,z,color,lift)=>{const k=.93+.14*chance(x*3,z*3);c.setHex(color);pos.push(x,floorY(x,z)+lift,z);col.push(c.r*k,c.g*k,c.b*k);return pos.length/3-1}
  const grid=(m,n,at,color,lift)=>{const base=pos.length/3;for(let i=0;i<=m;i++)for(let j=0;j<=n;j++)dot(...at(i/m,j/n),typeof color==='function'?color(i,j):color,lift)
   for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=base+i*(n+1)+j;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
  return {
   rect(x,z,a,W,D,color,lift=0){const at=frame(x,z,a);grid(ceil(W/1.4),ceil(D/1.4),(s,t)=>at((s-.5)*W,(t-.5)*D),color,lift)},
   disc(x,z,rx,rz,a,color,lift=0){const at=frame(x,z,a),m=max(20,ceil(max(rx,rz)*4)),n=ceil(max(rx,rz)/1.2);grid(m,n,(s,t)=>at(sin(s*2*PI)*rx*t,cos(s*2*PI)*rz*t),color,lift)},
   ribbon(points,width,color,lift=0){
    const P=[];points.forEach((p,i)=>{if(!i)return P.push(p);const o=points[i-1],n=ceil(hypot(p[0]-o[0],p[1]-o[1])/1.4);for(let k=1;k<=n;k++)P.push([o[0]+(p[0]-o[0])*k/n,o[1]+(p[1]-o[1])*k/n])})
    const side=P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}),m=P.length-1
    grid(m,max(2,ceil((typeof width==='function'?width(.5):width)/1.4)),(s,t)=>{const i=round(s*m),w=typeof width==='function'?width(s):width;return [P[i][0]-side[i][0]*(t-.5)*w,P[i][1]-side[i][1]*(t-.5)*w]},color,lift)},
   lay(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
    const o=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));o.receiveShadow=true;scene.add(o);return o}
  }
 }
 return {frame,stone,piece,lay,way,guard,rim,finish,fence,sheets}
}
