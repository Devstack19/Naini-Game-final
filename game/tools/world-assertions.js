// The whole city: road surface, blockages, reach of every named site, ropeway, and real driving.
const cars=game.net.main.car,start={x:-66,z:-31},km=n=>(n/1000).toFixed(1)
const reach=s=>{const n=game.net.snap(s.x,s.z,'car');return {n,r:game.net.route(start,n)}}
if(process.argv.includes('drive')){
 const ids=process.argv.slice(process.argv.indexOf('drive')+1)
 screen='hud';game.newGame();game.story.abandon();S().weather='clear';S().hour=11
 const find=id=>SITES.find(s=>s.id===id)||(([name,x,z])=>({name,x,z}))(DISTRICTS.find(d=>d[0].replace(' ','')===id))
 for(const leg of ids){ // "zoo" starts at Tallital, "zoo:Durgapur" starts at the first place
  const [to,from]=leg.split(':').reverse(),s=find(to),n=game.net.snap(s.x,s.z,'car'),mark=ticks
  ride=null;repair(0);restore();health=100
  if(from){const f=find(from);ride=vehicles[0];const p=game.net.snap(f.x,f.z,'car'),r=game.net.route(p,n).points,q=r[1];avatar=point(p.x,p.z);heading=yaw=atan2(q[0]-p.x,p.z-q[1]);speed=0;park(ride,p.x,p.z,heading)}else changeRide()
  verify(ride===vehicles[0],'in the car');const r=game.net.route(avatar,n)
  waypoint={x:n.x,z:n.z};let hits=0,quit=ticks+60*+(process.env.LIMIT||1e6),was=100,worst=''
  try{travelTo(()=>{verify(hits<9&&ticks<quit,(hits<9?'time budget':'stuck')+' at '+[avatar.x,avatar.z].map(Math.round));if(ride&&ride.userData.integrity<was-3){hits++;worst+=' '+Math.round(avatar.x)+','+Math.round(avatar.z)}was=ride?.userData.integrity;return !waypoint||dist(avatar,n)<9},s.name,r.length/4+60)
   console.log('DROVE '+leg.padEnd(24)+km(r.length)+' km in '+((ticks-mark)/60|0)+' s, '+hits+' knocks'+worst)
  }catch(e){console.log('FAILED '+leg+': '+e.message.split('\n')[0]+' left '+(game.lead()?.left|0)+' knocks '+hits+worst);process.exitCode=1}
 }
}else{
 {const s=graded.shift.sort((a,b)=>a[0]-b[0]);let n=0,all=s.reduce((m,x)=>m+x[1],0),q=[.5,.9,.99];for(const [v,d] of s){n+=d;while(q.length&&n>=q[0]*all)console.log('Road moved from raw elevation, '+q.shift()*100+'th percentile '+v.toFixed(1)+' m')}}
 let samples=0,buried=0,blocked=[],jumps=[],grades=[],total=0
 for(const e of game.net.edges){
  if(e.w<2||!cars.has(e.a))continue
  const a=game.net.nodes[e.a],b=game.net.nodes[e.b],n=Math.ceil(e.d/1.5);if(!valid(a.x,a.z)||!valid(b.x,b.z))continue
  let last=null;total+=e.d
  for(let i=0;i<=n;i++){
   if(e.w>=2)for(const side of [-1,1]){const X=mix(a.x,b.x,i/n)+side*e.w*.9*(b.z-a.z)/e.d,Z=mix(a.z,b.z,i/n)-side*e.w*.9*(b.x-a.x)/e.d;if(ground(X,Z)>floorY(X,Z)+.12)buried++}
   const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n),y=floorY(x,z);samples++
   if(obstacle(x,z,.95,true)||inside(x,z))blocked.push([x|0,z|0])
   if(last!=null){const g=abs(y-last)/(e.d/n);if(abs(y-last)>.9)jumps.push([x|0,z|0,+(y-last).toFixed(1)]);grades.push([g,e.d/n])}last=y
  }
 }
 const share=v=>(100*grades.filter(g=>g[0]>v).reduce((n,g)=>n+g[1],0)/total).toFixed(1)
 console.log('Roads '+km(total)+' km, '+samples+' samples, blocked '+blocked.length+', edges under soil '+buried+', steps over 0.9 m '+jumps.length+', steeper than 15% '+share(.15)+'%, than 30% '+share(.3)+'%')
 console.log(' blocked near',JSON.stringify([...new Set(blocked.map(p=>p.map(v=>Math.round(v/40)*40).join()))].slice(0,40)));console.log(' steps near',JSON.stringify(jumps.slice(0,12)))
 for(const s of [...SITES,...DISTRICTS.map(([name,x,z])=>({name,x,z}))]){
  const {n,r}=reach(s),f=game.net.snap(s.x,s.z,'foot'),p=safe(s.x,s.z,false)
  verify(r,s.name+' has no driving route');verify(dist(p,s)<(s.id?30:70),s.name+' has no room to stand, nearest '+dist(p,s).toFixed(0)+' m')
  if(s.id)console.log(' '+s.name.padEnd(24)+km(r.length).padStart(5)+' km drive, road '+(n.gap|0)+' m, path '+(f.gap|0)+' m')
 }
 for(const p of cableway.ends)verify(ground(p.x,p.z)<cableway.along(p===cableway.ends[0]?0:1).y,'station above ground')
 for(let t=0;t<=1;t+=.01){const p=cableway.along(t);verify(p.y-ground(p.x,p.z)>4,'cable clearance at '+t.toFixed(2)+' is '+(p.y-ground(p.x,p.z)).toFixed(1))}
 screen='hud';game.newGame();game.story.abandon();S().money=500;S().hour=11;avatar=point(upland.ends[0].gate.x,upland.ends[0].gate.z);step(1/60)
 changeRide();verify(cable,'boarded the ropeway');let top=0,n=0;while(cable&&n++<9000){step(1/60);if(n%6===0)render();top=max(top,air)}
 verify(!cable&&dist(avatar,cableway.ends[1])<20&&S().money===350,'ropeway arrives');console.log('Ropeway '+(cableway.length|0)+' m in '+(n/60|0)+' s, up to '+top.toFixed(0)+' m above ground')
 travel(1406,451);for(let i=0;i<900;i++)step(1/60);render();verify(traffic.some(g=>g.roams&&g.visible),'traffic reaches the outer districts')
 console.log('Outer traffic '+traffic.filter(g=>g.roams&&g.visible).length+', langurs '+cableway.troop.length+', lamps '+lamps.length+', trees and props '+batches.reduce((n,b)=>n+b.count,0)+', merged chunks '+far.length)
 verify(blocked.length<samples*.004,'too many blocked road samples');verify(jumps.length<samples*.002,'stepped road surface')
 // A carriageway never folds: the slope changes by a third at most from one stretch of four metres to the next.
 const folds=[];for(const [w,name,line] of city.roads){if(w<2.5)continue;const P=[];for(let j=1;j<line.length;j++){const a=line[j-1],b=line[j],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(l/4));for(let i=0;i<n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);P.push([floorY(x,z),max(l/n,1),x,z])}}
  for(let i=1;i<P.length-1;i++)if(abs((P[i+1][0]-P[i][0])/P[i][1]-(P[i][0]-P[i-1][0])/P[i-1][1])>.34)folds.push((name||'a lane')+' '+(P[i][2]|0)+','+(P[i][3]|0))}
 console.log('Folds in the road '+folds.length+(folds.length?': '+folds.slice(0,6).join(' | '):''));verify(!folds.length,'folded road')
 console.log('World OK')
}
