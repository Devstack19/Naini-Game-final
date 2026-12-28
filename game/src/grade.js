// Road engineering. Raw 30 m elevation makes roads far too steep, so solve a deck height at every
// road vertex that respects a maximum gradient, then cut and fill the terrain to match.
const {hypot,abs,min,max,floor,ceil}=Math
const LIMIT=w=>w<2?.42:w<3?.17:.11
export function gradeRoads(roads,height,away=()=>0){
 const nodes=new Map(),edges=[]
 const node=p=>{const k=p[0]+','+p[1];if(!nodes.has(k)){const y=height(...p);nodes.set(k,{x:p[0],z:p[1],y,raw:y,fixed:abs(y)<2.5&&away(...p)<=0})}return nodes.get(k)}
 for(const [w,,line] of roads)for(let i=1;i<line.length;i++){const a=node(line[i-1]),b=node(line[i]),d=hypot(a.x-b.x,a.z-b.z);if(d>.01)edges.push({a,b,d,w,g:LIMIT(w)})}
 // Alternate a gentle pull to the real ground with enforcing the gradient, drivable roads first.
 for(const pass of [0,1]){
  const set=edges.filter(e=>(e.w>=2)===!pass)
  if(pass)for(const e of edges)if(e.w>=2)e.a.fixed=e.b.fixed=true
  for(let n=0;n<900;n++){
   const pull=n<600?.03*(1-n/600):0
   if(pull)for(const e of set)for(const p of [e.a,e.b])if(!p.fixed)p.y+=(p.raw-p.y)*pull
   for(let k=0;k<set.length;k++){
    const e=set[n&1?set.length-1-k:k],dy=e.b.y-e.a.y,over=abs(dy)-e.g*e.d
    if(over<=0)continue
    const s=Math.sign(dy)*over
    if(e.a.fixed&&e.b.fixed)continue
    if(e.a.fixed)e.b.y-=s;else if(e.b.fixed)e.a.y+=s;else{e.a.y+=s/2;e.b.y-=s/2}
   }
  }
 }
 return {edges,deck:p=>nodes.get(p[0]+','+p[1]).y,shift:edges.map(e=>[abs(e.a.y-e.a.raw),e.d])}
}
export function earthworks(edges,samples,{X0,Z0,PITCH,COLS,ROWS},away=()=>0){
 // Every ground triangle that can touch a road has its corners within one cell diagonal.
 const FLAT=PITCH*1.42,REACH=FLAT+26,low=new Float32Array(samples.length).fill(1e9),high=new Float32Array(samples.length).fill(-1e9)
 for(const {a,b,w} of edges){
  if(min(abs(a.y),abs(b.y))<2.5&&abs(a.raw)<2.5&&away(a.x,a.z)<=0)continue
  const u=b.x-a.x,v=b.z-a.z,l=u*u+v*v,flat=w<2?PITCH*.72:FLAT,reach=w<2?flat+5:REACH
  for(let j=max(0,ceil((min(a.z,b.z)-reach-Z0)/PITCH));j<=min(ROWS,floor((max(a.z,b.z)+reach-Z0)/PITCH));j++)
  for(let i=max(0,ceil((min(a.x,b.x)-reach-X0)/PITCH));i<=min(COLS,floor((max(a.x,b.x)+reach-X0)/PITCH));i++){
   const x=X0+i*PITCH-a.x,z=Z0+j*PITCH-a.z,t=min(1,max(0,(x*u+z*v)/l)),d=hypot(x-u*t,z-v*t);if(d>reach)continue
   const y=a.y+(b.y-a.y)*t-.4,k=j*(COLS+1)+i
   low[k]=min(low[k],y+max(0,d-flat-w)*1.25)            // cutting: nothing may cover the road
   if(d<w+15)high[k]=max(high[k],y-max(0,d-w-2)*.85)     // embankment below the road
  }
 }
 for(let k=0;k<samples.length;k++){const h=samples[k];if(abs(h)<2&&away(X0+k%(COLS+1)*PITCH,Z0+floor(k/(COLS+1))*PITCH)<=0)continue;samples[k]=min(max(h,high[k]),low[k])}
}
