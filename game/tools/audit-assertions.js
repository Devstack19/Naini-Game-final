// Map audit: every fault gets an id and coordinates, so it can be found on the map and compared with the last run.
// node tools/check.cjs audit          compares with docs/map-audit.json and fails when a kind of fault has grown
// node tools/check.cjs audit --write  records the present state
const verify=require('assert').ok,fs_=require('fs'),FILE='../docs/map-audit.json',list=[],R1=v=>Math.round(v*10)/10
const note=(kind,x,z,extra={})=>list.push({id:kind+'@'+Math.round(x)+','+Math.round(z),kind,x:R1(x),z:R1(z),...extra})
// Faults closer together than `gap` are one fault, given with its size.
const gather=(kind,pts,gap,extra)=>{const groups=[];for(const p of pts){const g=groups.find(g=>g.some(q=>hypot(q[0]-p[0],q[1]-p[1])<gap));g?g.push(p):groups.push([p])}for(const g of groups)note(kind,g[0][0],g[0][1],{points:g.length,...extra?.(g)})}
const net=game.net,cars=net.main.car,feet=net.main.foot
// Pieces of road and path that join nothing else.
{const seen=new Set();net.nodes.forEach((n,s)=>{if(feet.has(s)||seen.has(s))return;const part=[s],inn=new Set(part);let len=0;while(part.length)for(const e of net.nodes[part.pop()].out){len+=e.d/2;for(const k of [e.a,e.b])if(!inn.has(k)){inn.add(k);part.push(k)}}for(const k of inn)seen.add(k);note('cut-off-path',n.x,n.z,{metres:Math.round(len)})})}
net.nodes.forEach((n,i)=>{if(!n.out.length)note('orphan-node',n.x,n.z)})
// Roads: something solid on them, water over them, or a step in them.
{const solid_=[],wet=[],step=[]
 for(const e of net.edges){if(e.w<2||!cars.has(e.a))continue;const a=net.nodes[e.a],b=net.nodes[e.b],n=Math.ceil(e.d/1.5);if(!valid(a.x,a.z)||!valid(b.x,b.z))continue;let last=null
  for(let i=0;i<=n;i++){const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n),y=floorY(x,z);if(inside(x,z))wet.push([x,z]);else if(obstacle(x,z,.95,true))solid_.push([x,z]);if(last!=null&&abs(y-last)>.9)step.push([x,z,y-last]);last=y}}
 // A footway with a house across it sends people into a wall.
 const shut=[];for(const e of net.edges){if(e.w>=2||!feet.has(e.a))continue;const a=net.nodes[e.a],b=net.nodes[e.b],n=Math.ceil(e.d/.7);if(!valid(a.x,a.z)||!valid(b.x,b.z))continue;for(let i=1;i<n;i++){const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n),o=obstacle(x,z,.24);if(o&&o.type==='wall')shut.push([x,z])}}gather('blocked-footway',shut,12)
 gather('blocked-road',solid_,12);gather('road-in-water',wet,12);gather('road-step',step,6,g=>({rise:R1(g[0][2])}))}
// Mapped outlines that stand in the lake. Some are piers and boat sheds, so these are to look at, not all wrong.
footprints.forEach((f,i)=>{let x=0,z=0;for(let k=0;k<f.length;k+=2){x+=f[k];z+=f[k+1]}x/=f.length/2;z/=f.length/2;if(inside(x,z))note('building-in-water',x,z,{building:i})})
// Places people start or are sent to: on dry ground, clear of walls, with a way there on foot.
const spot=(kind,name,x,z)=>{if(typeof x!=='number'||typeof z!=='number')return;const at=safe(x,z,false),g=net.snap(x,z,'foot').gap,room=!!roomAt(x,z);if(!room&&dist(at,{x,z})>3)note(kind+'-inside-something',x,z,{name,moved:R1(dist(at,{x,z}))});if(!room&&g>60)note(kind+'-far-from-path',x,z,{name,path:Math.round(g)})}
{const d=game.data;for(const [k,p] of Object.entries(d.places))spot('place',k,p[0],p[1]);for(const [k,p] of Object.entries(d.leads))spot('home',k,p.home[0],p.home[1]);for(const s of d.stops){const p=s.at||s;spot('stop',s.name||s.id||'',p[0]??p.x,p[1]??p.z)}for(const s of SITES)spot('site',s.name,s.x,s.z)}
// Nobody may be posted on the carriageway: the traffic would wait for them for ever.
for(const p of law.posts){const q=roadAt(p.x,p.z);if(q.segment?.w>=2&&q.gap<.4)note('post-on-road',p.x,p.z,{gap:R1(q.gap)})}
for(const p of game.people){if(!Array.isArray(p.home)&&!game.data.places[p.home])continue;const h=game.where(p.home);const q=roadAt(h.x,h.z);if(q.segment?.w>=2&&q.gap<-.6)note('person-on-road',h.x,h.z,{name:p.id,gap:R1(q.gap)})}
// Doors: a person has to be able to walk from the path to the threshold.
for(const r of rooms){const n=net.snap(r.door[0],r.door[1],'foot'),x=r.door[0]+(r.door[0]-r.inside[0])*.9,z=r.door[1]+(r.door[1]-r.inside[1])*.9;if(obstacle(x,z,.3))note('door-blocked',r.door[0],r.door[1],{name:r.store.name});if(n.gap>25)note('door-without-path',r.door[0],r.door[1],{name:r.store.name,path:Math.round(n.gap)})}
const kinds={};for(const f of list)kinds[f.kind]=(kinds[f.kind]||0)+1
const all=['cut-off-path','orphan-node','blocked-road','blocked-footway','road-in-water','road-step','building-in-water','place-inside-something','place-far-from-path','home-inside-something','home-far-from-path','stop-inside-something','stop-far-from-path','site-inside-something','site-far-from-path','post-on-road','person-on-road','door-blocked','door-without-path'];for(const k of all)kinds[k]??=0
const now={checked:{nodes:net.nodes.length,edges:net.edges.length,footprints:footprints.length,doors:rooms.length,places:Object.keys(game.data.places).length,sites:SITES.length},notChecked:['floating props','each building door that is only drawn'],counts:kinds,faults:list.sort((a,b)=>a.id<b.id?-1:1)}
console.log(JSON.stringify(now.checked));for(const k of all)if(kinds[k])console.log(' '+k.padEnd(26)+String(kinds[k]).padStart(5)+'  '+list.filter(f=>f.kind===k).slice(0,3).map(f=>f.id.split('@')[1]+(f.name?' '+f.name:'')).join('  |  '))
if(process.argv.includes('--write'))fs_.writeFileSync(FILE,JSON.stringify(now,null,1)+'\n')
else{const old=JSON.parse(fs_.readFileSync(FILE,'utf8')).counts;for(const k of all)verify(kinds[k]<=(old[k]||0),k+' grew from '+(old[k]||0)+' to '+kinds[k])}
console.log('Map audit OK, '+list.length+' known faults')
