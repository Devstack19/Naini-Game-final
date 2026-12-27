// Road graph and shortest routes. OSM ways share exact vertices at junctions, so
// equal coordinates are the junctions. Cars need width >= 2, walkers use everything.
export function network(roads,blocked=()=>false){
 const ids=new Map(),nodes=[],edges=[]
 function node(p){
  const k=p[0]+','+p[1]
  if(!ids.has(k)){ids.set(k,nodes.length);nodes.push({x:p[0],z:p[1],out:[]})}
  return ids.get(k)
 }
 // Guidance prefers a detour over a road segment that something solid stands on.
 function obstructed(a,b,d){for(let i=0,n=Math.ceil(d/1.5);i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return true}
 for(const [w,name,line] of roads)for(let i=1;i<line.length;i++){
  const a=node(line[i-1]),b=node(line[i]),d=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].z-nodes[b].z)
  if(a===b)continue
  const e={a,b,d,w,name,cost:d*(w>=2&&obstructed(nodes[a],nodes[b],d)?8:1)};edges.push(e);nodes[a].out.push(e);nodes[b].out.push(e)
 }
 const usable=(e,mode)=>(mode==='foot'||e.w>=2)&&!e.shut?.includes(mode==='foot'?'foot':'car')
 // Ways clipped by the map border form islands. Only the largest component is routable.
 const main={}
 for(const mode of ['car','foot']){
  const seen=new Set();let best=new Set(),bestLen=0
  for(let s=0;s<nodes.length;s++){
   if(seen.has(s))continue
   const part=new Set([s]),queue=[s];let len=0
   while(queue.length)for(const e of nodes[queue.pop()].out){
    if(!usable(e,mode))continue
    len+=e.d/2
    for(const n of [e.a,e.b])if(!part.has(n)){part.add(n);queue.push(n)}
   }
   for(const n of part)seen.add(n)
   if(len>bestLen){best=part;bestLen=len}
  }
  main[mode]=best
 }
 function snap(x,z,mode='car'){
  let best=null,gap=Infinity
  for(const e of edges){
   if(!usable(e,mode)||!main[mode].has(e.a))continue
   const a=nodes[e.a],b=nodes[e.b],u=b.x-a.x,v=b.z-a.z
   const t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
   const px=a.x+u*t,pz=a.z+v*t,d=Math.hypot(px-x,pz-z)
   if(d<gap){gap=d;best={e,t,x:px,z:pz,gap:d}}
  }
  return best
 }
 function route(from,to,mode='car'){
  const s=snap(from.x,from.z,mode),g=snap(to.x,to.z,mode)
  if(!s||!g)return null
  if(s.e===g.e){const length=Math.abs(s.t-g.t)*s.e.d;return {points:[[s.x,s.z],[g.x,g.z]],length}}
  const cost=new Map(),prev=new Map(),heap=[]
  const push=(n,c)=>{ // binary heap keyed by cost + straight-line remainder
   const item=[c+Math.hypot(nodes[n].x-g.x,nodes[n].z-g.z),n,c];let i=heap.push(item)-1
   while(i){const p=i-1>>1;if(heap[p][0]<=item[0])break;heap[i]=heap[p];i=p}
   heap[i]=item
  }
  const pop=()=>{
   const top=heap[0],item=heap.pop();if(!heap.length)return top
   let i=0
   for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=item[0])break;heap[i]=heap[c];i=c}
   heap[i]=item;return top
  }
  const relax=(n,c,p)=>{if(c<(cost.get(n)??Infinity)){cost.set(n,c);prev.set(n,p);push(n,c)}}
  relax(s.e.a,s.t*s.e.cost,-1);relax(s.e.b,(1-s.t)*s.e.cost,-1)
  let end=-1,total=Infinity
  while(heap.length){
   const [f,n,c]=pop()
   if(f>=total)break
   if(c>cost.get(n))continue
   if(n===g.e.a&&c+g.t*g.e.cost<total){total=c+g.t*g.e.cost;end=n}
   if(n===g.e.b&&c+(1-g.t)*g.e.cost<total){total=c+(1-g.t)*g.e.cost;end=n}
   for(const e of nodes[n].out)if(usable(e,mode))relax(e.a===n?e.b:e.a,c+e.cost,n)
  }
  if(end<0)return null
  const points=[[g.x,g.z]]
  for(let n=end;n>=0;n=prev.get(n))points.push([nodes[n].x,nodes[n].z])
  points.push([s.x,s.z])
  return {points:points.reverse(),length:points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0)}
 }
 return {nodes,edges,snap,route,main,rev:0}
}
// Distance left along a polyline from the closest point, plus a look-ahead point to steer at.
export function progress(points,p,ahead=16){
 let gap=Infinity,at=0,t=0
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],u=points[i][0]-x,v=points[i][1]-z,k=Math.min(1,Math.max(0,((p.x-x)*u+(p.z-z)*v)/(u*u+v*v||1)))
  const d=Math.hypot(x+u*k-p.x,z+v*k-p.z)
  if(d<gap){gap=d;at=i;t=k}
 }
 let left=0,next=null,want=ahead
 for(let i=at;i<points.length;i++){
  const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),s=i===at?t:0,rest=d*(1-s)
  if(!next){if(rest>=want){const k=s+want/d;next={x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k}}else want-=rest}
  left+=rest
 }
 const last=points[points.length-1]
 return {gap,left,index:at,next:next||{x:last[0],z:last[1]}}
}
