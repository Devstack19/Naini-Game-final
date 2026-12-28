// Land, plans and building sites: the rules alone, without a picture. The game's own rules, not a guide to real construction.
// Room for a house is measured in metres on its plot: u runs along the road, v away from it, and v=0 is the front boundary.
// Everything is worked out from what is saved, hour by hour, so a reload in the middle of a job changes nothing.
const {min,max,abs,hypot,floor,ceil,round,sin,cos,PI,atan2}=Math
export const RISE=2.9,CELL=.25,WALL=.2,RUN=3.6,WIDTH=1.1,GRID=.25
export const USES={living:'Living room',bed:'Bedroom',guest:'Guest room',kitchen:'Kitchen',bath:'Bathroom',hall:'Hall',shop:'Shop floor'}
// ---- what a house can be made of. Prices are for the game, per unit; `last` is how many days a face keeps its looks.
export const STUFF={stone:{name:'Dressed stone',unit:'m³',rs:760,load:9},brick:{name:'Brick',unit:'thousand',rs:2880,load:5},cement:{name:'Cement',unit:'bags',rs:155,load:140},timber:{name:'Deodar timber',unit:'m³',rs:8400,load:4},steel:{name:'Steel bar',unit:'quintal',rs:2440,load:18},sheet:{name:'Roof sheet',unit:'m²',rs:170,load:260},slate:{name:'Roof slate',unit:'m²',rs:305,load:150},glass:{name:'Glass and frames',unit:'m²',rs:580,load:60},paint:{name:'Paint',unit:'litres',rs:105,load:300},tile:{name:'Floor covering',unit:'m²',rs:250,load:220},pipe:{name:'Pipes and wire',unit:'sets',rs:1360,load:20},fit:{name:'Doors, basins and lamps',unit:'sets',rs:2080,load:16}}
export const FINISH={
 wall:{stone:{name:'Stone',last:900,mat:'granite:a39a88/1.5'},brick:{name:'Brick',last:700,mat:'tile:9b5a44/1.6'},plaster:{name:'Lime plaster',last:320,mat:'stucco:'},timber:{name:'Timber boards',last:260,mat:'pine:8a5d38/1.2'},concrete:{name:'Bare concrete',last:620,mat:'granite:9a9c99/1.4'}},
 roof:{sheet:{name:'Painted sheet',last:420,mat:'steel:'},slate:{name:'Slate',last:1100,mat:'granite:4d5459/1.3'},shingle:{name:'Deodar shingle',last:300,mat:'pine:5d4634/1.4'},flat:{name:'Flat terrace',last:380,mat:'granite:a8a59c/1.4'}},
 floor:{tile:{name:'Tile',mat:'tile:d8d2c4'},wood:{name:'Boards',mat:'pine:94683f'},stone:{name:'Stone flags',mat:'granite:8f938a/1.2'}},
 glass:{clear:{name:'Clear'},small:{name:'Small panes'},shutter:{name:'With shutters'}},
}
export const PAINTS={cream:'e9dfc8',rose:'d9a79a',sky:'a9c3cc',leaf:'a9bb98',white:'eeeae0',ochre:'d3a860'},ROOFS={red:'8e3429',green:'3f6a55',blue:'3e617c',grey:'70767a'}
// ---- shape
const deg=a=>((a%4)+4)%4,snap=(x,g=GRID)=>round(x/g)*g,luck=(...k)=>{let h=2166136261;for(const c of k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296}
export const inPoly=(p,u,v)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if(b>v!==e>v&&u<(d-a)*(v-b)/(e-b)+a)c=!c}return c}
const segDist=(u,v,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=min(1,max(0,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y||1)));return hypot(u-a[0]-x*t,v-a[1]-y*t)}
export const area=p=>abs(p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-c*b},0))/2
const has=(r,u,v)=>u>r.u-1e-6&&u<r.u+r.w-1e-6&&v>r.v-1e-6&&v<r.v+r.d-1e-6
export const covers=(plan,l,u,v)=>!!plan.levels[l]?.rooms.some(r=>has(r,u,v)),roomOf=(plan,l,u,v)=>plan.levels[l]?.rooms.find(r=>has(r,u,v))||null
export const clone=o=>JSON.parse(JSON.stringify(o))
// Up the flight: 0 away from the road, 1 to the right, 2 towards the road, 3 to the left.
export const DIRS=[[0,1],[1,0],[0,-1],[-1,0]],flight=s=>{const d=DIRS[deg(s.turn)],n=[d[1],-d[0]];return {d,n,foot:[s.u-d[0]*RUN/2,s.v-d[1]*RUN/2],top:[s.u+d[0]*RUN/2,s.v+d[1]*RUN/2]}}
export const onFlight=(s,u,v,pad=0)=>{const {d,n}=flight(s),a=(u-s.u)*d[0]+(v-s.v)*d[1],b=(u-s.u)*n[0]+(v-s.v)*n[1];return abs(a)<=RUN/2+pad&&abs(b)<=WIDTH/2+pad?a/RUN+.5:null}
// The walls of a storey: every edge of a room once, joined where two rooms share it, and the walls drawn by hand.
export function walls(plan,l){
 const L=plan.levels[l],lines=new Map(),out=[];if(!L)return out
 const add=(k,at,a,b)=>{const id=k+at.toFixed(2);(lines.get(id)||lines.set(id,{k,at,runs:[]}).get(id)).runs.push([a,b])}
 for(const r of L.rooms){add('u',r.v,r.u,r.u+r.w);add('u',r.v+r.d,r.u,r.u+r.w);add('v',r.u,r.v,r.v+r.d);add('v',r.u+r.w,r.v,r.v+r.d)}
 for(const {k,at,runs} of lines.values()){
  const cuts=[...new Set(runs.flat().map(x=>+x.toFixed(3)))].sort((a,b)=>a-b);let was=null
  for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],m=(a+b)/2;if(!runs.some(([p,q])=>m>p&&m<q)){was=null;continue}
   const P=k==='u'?[m,at-.05]:[at-.05,m],Q=k==='u'?[m,at+.05]:[at+.05,m],p=covers(plan,l,...P),q=covers(plan,l,...Q);if(!p&&!q){was=null;continue}
   const side=p&&q?0:p?1:-1;if(was&&was.side===side&&was.to===a){was.to=b;was.b=k==='u'?[b,at]:[at,b];continue}
   was={k,side,from:a,to:b,a:k==='u'?[a,at]:[at,a],b:k==='u'?[b,at]:[at,b],out:side!==0,n:k==='u'?[0,side||1]:[side||1,0]};out.push(was)}
 }
 for(const w of L.walls){const l_=hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])||1;out.push({id:w.id,free:true,out:false,side:0,a:w.a,b:w.b,n:[(w.b[1]-w.a[1])/l_,-(w.b[0]-w.a[0])/l_]})}
 for(const w of out){w.len=hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);w.holes=[]}
 // Doors and windows belong to the nearest wall.
 for(const [kind,list] of [['door',L.doors],['window',L.windows]])for(const o of list){let best=null,far=.3;for(const w of out){const d=segDist(o.u,o.v,w.a,w.b);if(d<far-1e-6){far=d;best=w}}if(!best)continue
  const t=((o.u-best.a[0])*(best.b[0]-best.a[0])+(o.v-best.a[1])*(best.b[1]-best.a[1]))/best.len;best.holes.push({id:o.id,kind,o,t0:t-o.w/2,t1:t+o.w/2,y0:kind==='door'?0:o.sill??.9,y1:kind==='door'?2.1:min(2.3,(o.sill??.9)+(o.h||1.2))})}
 for(const w of out)w.holes.sort((a,b)=>a.t0-b.t0);return out
}
export const solids=(plan,l)=>{const o=[];for(const w of walls(plan,l)){const d=[(w.b[0]-w.a[0])/w.len,(w.b[1]-w.a[1])/w.len];let t=0;const push=(a,b)=>{if(b-a>.02)o.push({a:[w.a[0]+d[0]*a,w.a[1]+d[1]*a],b:[w.a[0]+d[0]*b,w.a[1]+d[1]*b],w})};for(const h of w.holes)if(h.kind==='door'){push(t,max(t,h.t0));t=max(t,h.t1)}push(t,w.len)}return o}
export const footprint=plan=>plan.levels[0]?.rooms.reduce((s,r)=>s+r.w*r.d,0)||0
export function bounds(plan){const R=plan.levels.flatMap(L=>L.rooms);if(!R.length)return null;return {u0:min(...R.map(r=>r.u)),u1:max(...R.map(r=>r.u+r.w)),v0:min(...R.map(r=>r.v)),v1:max(...R.map(r=>r.v+r.d))}}
// ---- what is wrong with a plan. Every fault says where it is, so that the drawing can point at it.
export function faults(plan,plot){
 const F=[],bad=(l,u,v,text,id)=>F.push({level:l,at:[u,v],text,id}),L=plan.levels
 if(!L[0]?.rooms.length){bad(0,0,plot.d/2,'There is no room yet');return F}
 if(L.length>plot.storeys)bad(L.length-1,0,0,'Only '+plot.storeys+' storeys may stand here')
 L.forEach((l,i)=>{
  for(const r of l.rooms){const c=[r.u+r.w/2,r.v+r.d/2];if(min(r.w,r.d)<1.5)bad(i,...c,USES[r.use]+' is too small',r.id)
   const out=[[r.u,r.v],[r.u+r.w,r.v],[r.u,r.v+r.d],[r.u+r.w,r.v+r.d]].find(([u,v])=>!inPoly(plot.edge,u,v)||plot.edge.some((p,k)=>segDist(u,v,p,plot.edge[(k+1)%plot.edge.length])<.95));if(out)bad(i,...out,'Less than 1 m to the boundary',r.id);else if(r.v<plot.front-1e-6)bad(i,c[0],r.v,'Keep '+plot.front+' m free at the road',r.id)
   for(const q of l.rooms)if(q!==r&&q.id>r.id){const a=min(r.u+r.w,q.u+q.w)-max(r.u,q.u),b=min(r.v+r.d,q.v+q.d)-max(r.v,q.v);if(a>.01&&b>.01)bad(i,max(r.u,q.u)+a/2,max(r.v,q.v)+b/2,'Two rooms overlap',r.id)}
   if(i)over:for(let u=r.u+CELL/2;u<r.u+r.w;u+=CELL)for(let v=r.v+CELL/2;v<r.v+r.d;v+=CELL){let ok=covers(plan,i-1,u,v);for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])ok||=covers(plan,i-1,u+x,v+y);if(!ok){bad(i,u,v,'Nothing below holds this up',r.id);break over}}
  }
  const W=walls(plan,i),held=new Set(W.flatMap(w=>w.holes.map(h=>h.id)))
  for(const o of [...l.doors,...l.windows])if(!held.has(o.id))bad(i,o.u,o.v,(l.doors.includes(o)?'A door':'A window')+' without a wall',o.id)
  for(const w of W){for(const h of w.holes){if(h.t0<.08||h.t1>w.len-.08)bad(i,h.o.u,h.o.v,'Too close to the end of the wall',h.id);if(h.kind==='window'&&!w.out)bad(i,h.o.u,h.o.v,'A window looks into the next room',h.id);if(i&&h.kind==='door'&&w.out&&!plan.balconies.some(b=>b.level===i&&hypot(b.u-h.o.u,b.v-h.o.v)<b.w/2+.3))bad(i,h.o.u,h.o.v,'This door opens into the air',h.id)}for(let k=1;k<w.holes.length;k++)if(w.holes[k].t0<w.holes[k-1].t1+.05)bad(i,w.holes[k].o.u,w.holes[k].o.v,'Two openings in one place',w.holes[k].id)}
 })
 if(footprint(plan)>area(plot.edge)*plot.cover)bad(0,0,plot.d/2,'More than '+round(plot.cover*100)+'% of the plot is built on')
 for(const b of plan.balconies)if(!walls(plan,b.level).some(w=>w.out&&segDist(b.u,b.v,w.a,w.b)<.3))bad(b.level,b.u,b.v,'The balcony hangs on no wall',b.id)
 // Stairs: a free foot, a clear flight and a floor to step onto.
 for(let i=0;i<L.length-1;i++){const S=plan.stairs.filter(s=>s.level===i);if(!S.length&&L[i+1].rooms.length)bad(i,...(r=>[r.u+r.w/2,r.v+r.d/2])(L[i].rooms[0]||L[i+1].rooms[0]),'No stairs lead up from here')
  for(const s of S){const {d,n,foot,top}=flight(s);let said=false;const no=(l,u,v,t)=>{if(!said)bad(l,u,v,t,s.id);said=true}
   const clear=(l,u,v,r)=>!solids(plan,l).some(w=>segDist(u,v,w.a,w.b)<r)
   for(const k of [-1,0,1])for(let t=0;t<=8;t++){const u=foot[0]+d[0]*RUN*t/8+n[0]*k*(WIDTH/2-.12),v=foot[1]+d[1]*RUN*t/8+n[1]*k*(WIDTH/2-.12);if(!covers(plan,i,u,v))no(i,u,v,'The stairs stand outside the walls');else if(!clear(i,u,v,.1))no(i,u,v,'A wall stands in the stairs');else if(t>3&&!clear(i+1,u,v,.1))no(i+1,u,v,'A wall above blocks the stairs')}
   const a=[foot[0]-d[0]*.55,foot[1]-d[1]*.55],b=[top[0]+d[0]*.55,top[1]+d[1]*.55];if(!covers(plan,i,...a)||!clear(i,...a,.28))no(i,...a,'No room to step onto the stairs');if(!covers(plan,i+1,...b)||!clear(i+1,...b,.28))no(i+1,...b,'The stairs end at a wall')
   for(const q of S)if(q!==s&&q.id>s.id&&hypot(q.u-s.u,q.v-s.v)<WIDTH)no(i,s.u,s.v,'Two flights in one place')}}
 for(const s of plan.stairs)if(!L[s.level+1]?.rooms.length)bad(s.level,s.u,s.v,'These stairs lead nowhere',s.id)
 if(F.length)return F
 const {seen,start}=reach(plan);if(!start)bad(0,...entrance_(plan),'The house has no outside door')
 else L.forEach((l,i)=>{for(const r of l.rooms){let ok=false;for(let u=r.u+CELL/2;u<r.u+r.w&&!ok;u+=CELL)for(let v=r.v+CELL/2;v<r.v+r.d&&!ok;v+=CELL)ok=seen.has(key(i,u,v));if(!ok)bad(i,r.u+r.w/2,r.v+r.d/2,'Nobody can get into this room',r.id)}})
 return F
}
const entrance_=plan=>{const r=plan.levels[0].rooms[0];return [r.u+r.w/2,r.v]},key=(l,u,v)=>l+':'+floor(u/CELL)+':'+floor(v/CELL)
// The front door is the outside door nearest to the road.
export function front(plan){let best=null;for(const w of walls(plan,0))if(w.out)for(const h of w.holes)if(h.kind==='door'&&(!best||h.o.v<best.o.v))best={o:h.o,n:[w.n[0],w.n[1]].map(x=>x*(w.side===-1?-1:1)),w};if(best){const [u,v]=[best.o.u+best.n[0]*.4,best.o.v+best.n[1]*.4];if(covers(plan,0,u,v))best.n=best.n.map(x=>-x)}return best}
// Every place a person can walk to, from the front door, through doors and up the stairs.
export function reach(plan){
 const E=front(plan),seen=new Set();if(!E)return {seen,start:null};const S=plan.levels.map((_,i)=>solids(plan,i)),queue=[]
 const free=(l,u,v)=>covers(plan,l,u,v)&&!S[l].some(w=>segDist(u,v,w.a,w.b)<.3)&&!plan.stairs.some(s=>s.level===l&&onFlight(s,u,v)!=null||s.level===l-1&&onFlight(s,u,v)!=null),add=(l,u,v)=>{const c=(floor(u/CELL)+.5)*CELL,d=(floor(v/CELL)+.5)*CELL,k=key(l,c,d);if(seen.has(k)||!free(l,c,d))return;seen.add(k);queue.push([l,c,d])}
 for(let t=.3;t<1.2;t+=.1)add(0,E.o.u-E.n[0]*t,E.o.v-E.n[1]*t)
 while(queue.length){const [l,u,v]=queue.pop();for(const [x,y] of DIRS)add(l,u+x*CELL,v+y*CELL);for(const s of plan.stairs){const {d,foot,top}=flight(s);if(s.level===l&&hypot(u-foot[0]+d[0]*.55,v-foot[1]+d[1]*.55)<.5)for(const k of [.4,.55,.7])add(l+1,top[0]+d[0]*k,top[1]+d[1]*k);if(s.level===l-1&&hypot(u-top[0]-d[0]*.55,v-top[1]-d[1]*.55)<.5)for(const k of [.4,.55,.7])add(l-1,foot[0]-d[0]*k,foot[1]-d[1]*k)}
  // A doorway is narrower than the clearance on its two sides: step through it.
  for(const w of plan.levels[l].doors)if(hypot(w.u-u,w.v-v)<.62){const a=2*w.u-u,b=2*w.v-v;add(l,a,b)}}
 return {seen,start:E}
}
// Which way a room looks, for the drawing board: lake, road or hill.
export const outlook=(plan,l,r,plot)=>{const o=new Set();for(const w of walls(plan,l))if(w.out)for(const h of w.holes)if(h.kind==='window'&&segDist(h.o.u,h.o.v,[max(r.u,min(r.u+r.w,h.o.u)),max(r.v,min(r.v+r.d,h.o.v))],[max(r.u,min(r.u+r.w,h.o.u)),max(r.v,min(r.v+r.d,h.o.v))+.001])<.05){const u=h.o.u-(r.u+r.w/2),v=h.o.v-(r.v+r.d/2),s=abs(u/r.w)>abs(v/r.d)?(u>0?'right':'left'):v>0?'back':'front';o.add(plot.sides[s])}return [...o]}
// ---- how much of everything a house takes, stage by stage
const add_=(o,k,n)=>{if(n>1e-6)o[k]=(o[k]||0)+n}
export function measure(plan){
 const o={foot:footprint(plan),slab:0,out:[],inn:[],glass:0,doors:0,wet:0,roof:0,floors:0};plan.levels.forEach((l,i)=>{const A=l.rooms.reduce((s,r)=>s+r.w*r.d,0);o.floors+=A;if(i)o.slab+=A;let a=0,b=0;for(const w of walls(plan,i)){let m=w.len*(RISE-.2);for(const h of w.holes){const q=(h.t1-h.t0)*(h.y1-h.y0);m-=q;if(h.kind==='window')o.glass+=q;else o.doors++}if(w.out)a+=m;else b+=m}o.out.push(a);o.inn.push(b);o.wet+=l.rooms.filter(r=>['bath','kitchen'].includes(r.use)).length
  for(let u=-15;u<15;u+=.5)for(let v=0;v<30;v+=.5)if(covers(plan,i,u+.25,v+.25)&&!covers(plan,i+1,u+.25,v+.25))o.roof+=.25})
 if(plan.roof.kind!=='flat')o.roof*=1.22;o.extra=plan.balconies.reduce((s,b)=>s+b.w*b.d,0)+(plan.veranda?plan.veranda.d*(bounds(plan).u1-bounds(plan).u0):0);return o
}
export const STAGES=['site','base','walls','roof','services','plaster','finish','furnish','handover'],STAGE={site:'Clearing and levelling',base:'Foundations',walls:'Walls and floors',roof:'Roof',services:'Pipes and wires',plaster:'Plaster',finish:'Floors, glass and paint',furnish:'Furniture',handover:'Inspection'}
// `need` in units, `work` in hours of one person, `after` what must stand first, `dry` stops in the rain.
export function schedule(plan,plot,old=null){
 const M=measure(plan),was=old&&measure(old),up=(a,b)=>max(0,a-(b||0)),f=plan.finish,g=old?.finish,h=(plot.fall||1)/2+.5,S=[],N=plan.levels.length,change=!!old,put=(id,after,work,need,dry)=>{const n={};for(const k in need)if(need[k]>.004)n[k]=+need[k].toFixed(3);S.push({id,after,work:+max(work,0).toFixed(2),need:n,dry:!!dry,done:0})}
 const foot=up(M.foot,was?.foot),B=foot*h*.35,moved=change?differs(old,plan):0
 put('site',[],change?foot*.35+moved*2:M.foot*.45+4,{},true);put('base',['site'],B*5,{stone:B,cement:B*2.4,steel:foot*.03},true)
 const shell=(out,inn,l)=>{const n={};const A=out+inn;add_(n,f.wall==='stone'?'stone':f.wall==='timber'?'timber':'brick',f.wall==='stone'?out*.24:f.wall==='timber'?out*.045:out*.1);add_(n,'brick',inn*.055);add_(n,'cement',A*.24+(l?0:0));add_(n,'timber',A*.006);add_(n,'steel',A*.012);return n}
 let last='base';for(let i=0;i<N;i++){const a=max(up(M.out[i],was?.out[i]),0)+(change&&g.wall!==f.wall?M.out[i]*.3:0),b=up(M.inn[i],was?.inn[i]),n=shell(a,b,i);if(i){const A=plan.levels[i].rooms.reduce((s,r)=>s+r.w*r.d,0)-(old?.levels[i]?.rooms.reduce((s,r)=>s+r.w*r.d,0)||0);if(A>0){add_(n,'cement',A*.55);add_(n,'steel',A*.075);add_(n,'timber',A*.012)}}const id='walls'+(i||'');put(id,[last],(a+b)*.85+(i?max(0,M.slab-(was?.slab||0))*.7:0)+(change?moved*1.2:0),n,true);last=id}
 const roof=change&&g.roof===f.roof&&old.roof.kind===plan.roof.kind?up(M.roof,was.roof)+(old.levels.length<N?M.roof*.4:0):M.roof;put('roof',[last],roof*.75,plan.roof.kind==='flat'?{cement:roof*.4,steel:roof*.05}:{timber:roof*.02+(f.roof==='shingle'?roof*.018:0),sheet:f.roof==='sheet'?roof*1.06:0,slate:f.roof==='slate'?roof*1.08:0},true)
 const wet=up(M.wet,was?.wet),A=up(M.floors,was?.floors);put('services',[last],wet*9+A*.22,{pipe:wet+A/45})
 const face=M.out.reduce((s,a,i)=>s+a+M.inn[i]*2,0)-(was?was.out.reduce((s,a,i)=>s+a+was.inn[i]*2,0):0),skin=max(0,face)+(change&&g.wall!==f.wall?M.out.reduce((a,b)=>a+b,0)*.4:0);put('plaster',['services','roof'],skin*.32,{cement:skin*.09})
 const repaint=!change||g.paint!==f.paint||g.wall!==f.wall?M.out.reduce((a,b)=>a+b,0)+(change?0:M.inn.reduce((a,b)=>a+b*2,0)):skin,refloor=change&&g.floor!==f.floor?M.floors:A;put('finish',['plaster'],repaint*.12+refloor*.42+up(M.glass,was?.glass)*1.6+up(M.doors,was?.doors)*2.5+(change&&g.glass!==f.glass?M.glass*.8:0),{paint:repaint*.24,tile:refloor*1.05,glass:up(M.glass,was?.glass)+(change&&g.glass!==f.glass?M.glass*.5:0),fit:up(M.doors,was?.doors)+wet*.6,timber:M.extra&&!was?M.extra*.03:0})
 put('furnish',['finish'],change?3+moved:M.floors*.12+3,{});put('handover',['furnish'],2,{});return S.filter(s=>s.work>.05||['site','handover'].includes(s.id))
}
// How many parts of the drawing are not where they were.
export function differs(a,b){let n=0;const list=p=>{const o={};p.levels.forEach((l,i)=>{for(const k of ['rooms','walls','doors','windows'])for(const q of l[k])o[i+k+q.id]=JSON.stringify(q)});for(const k of ['stairs','balconies'])for(const q of p[k])o[k+q.id]=JSON.stringify(q);o.roof=JSON.stringify(p.roof);o.veranda=JSON.stringify(p.veranda);return o},x=list(a),y=list(b);for(const k of new Set([...Object.keys(x),...Object.keys(y)]))if(x[k]!==y[k])n++;return n}
// What comes out of the parts that are taken down, and is worth keeping.
export function salvage(old,plan){const a=measure(old),b=plan?measure(plan):{out:[],inn:[],roof:0,glass:0,doors:0},o={},d=(x,y)=>max(0,x-(y||0)),w=a.out.reduce((s,x,i)=>s+d(x,b.out[i]),0),f=old.finish.wall;add_(o,f==='stone'?'stone':f==='timber'?'timber':'brick',w*(f==='stone'?.14:f==='timber'?.02:.04));if(old.finish.roof==='slate')add_(o,'slate',d(a.roof,b.roof)*.6);if(old.finish.roof==='sheet')add_(o,'sheet',d(a.roof,b.roof)*.5);add_(o,'glass',d(a.glass,b.glass)*.4);add_(o,'fit',d(a.doors,b.doors)*.5);for(const k in o)o[k]=+o[k].toFixed(2);return o}
export const list=S=>{const o={};for(const s of S)for(const k in s.need)add_(o,k,s.need[k]);return o},worth=(o,k=1)=>round(Object.entries(o).reduce((s,[m,n])=>s+n*STUFF[m].rs,0)*k)
// ---- who builds and who delivers
export const FIRMS={bisht:{name:'Bisht and Sons',crew:5,day:250,skill:.86,wait:1,say:'A family crew. Cheap, steady, five pairs of hands.'},himgiri:{name:'Himgiri Builders',crew:9,day:305,skill:.93,wait:3,say:'Nine people and their own hoist. Free in three days.'},negi:{name:'Negi Stone and Timber',crew:6,day:355,skill:1,wait:2,say:'The best finish in town, and they know it.'}}
export const YARDS={haldwani:{name:'Haldwani depot',rate:.92,days:2,harm:.09,from:'the plains'},bhimtal:{name:'Bhimtal yard',rate:1,days:1,harm:.04,from:'Bhimtal'},town:{name:'Mallital hardware',rate:1.14,days:0,harm:.01,from:'the bazaar'}}
export const workDay=d=>d%7!==0,HOURS=[9,17],BREAK=13,labour=S=>S.reduce((s,q)=>s+q.work,0)
export function quote(plan,plot,firm,yard,old=null){const S=schedule(plan,plot,old),mats=list(S),goods=round(worth(mats)*YARDS[yard].rate);
 // The price of the work comes from trying the job out in dry weather, on paper.
 let wages=0;const j=ready(S,firm,yard,1,8,'paper');catchUp(j,300,0,{weather:()=>'clear',pay:(id,rs)=>{wages+=rs;return true}});return {goods,wages,deposit:round(wages*.1),total:goods+wages,days:max(...j.stages.map(s=>s.day||0)),mats}}
const ready=(stages,firm,yard,day,hour,id)=>{const job={id,firm,yard,stages,stock:{},trucks:[],start:day+FIRMS[firm].wait,at:absHour(day,hour),began:day,wages:0,log:[],care:1,state:'on',hours:0,extra:{}};order(job,day,hour);return job}
// ---- a job. `at` is the last hour that has been worked, counted from the first day of the town.
export const absHour=(d,h)=>d*24+floor(h)
export function begin(plan,plot,{firm,yard,day,hour,id,old=null,owner}){
 const q=quote(plan,plot,firm,yard,old);return Object.assign(ready(schedule(plan,plot,old),firm,yard,day,hour,id),{plan:clone(plan),old:old?clone(old):null,deposit:q.deposit,quote:q,owner})
}
// The goods come in truckloads, in the order in which the stages want them.
function order(job,day,hour){
 const Y=YARDS[job.yard];let n=0,load={},full=0,when=day+Y.days;const send=()=>{if(!full)return;const h=8+floor(luck(job.id,n,'h')*6);let d=when+floor(n*1.4);while(!workDay(d)||d<=day&&h<=hour)d++;job.trucks.push({id:job.id+':t'+n,goods:load,day:d,hour:h,state:'coming',late:0});n++;load={};full=0}
 for(const s of job.stages)for(const k in s.need){let left=s.need[k];while(left>1e-6){const part=min(left,(1-full)*STUFF[k].load);add_(load,k,part);full+=part/STUFF[k].load;left-=part;if(full>.98)send()}}send()
 for(const t of job.trucks)for(const k in t.goods){(job.stock[k]||=fresh()).ordered+=t.goods[k]}
}
const fresh=()=>({ordered:0,delivered:0,used:0,damaged:0,returned:0,reclaimed:0})
export const have=(job,k)=>{const s=job.stock[k];return s?s.delivered+s.reclaimed-s.used-s.damaged:0}
export const stageOf=(job,id)=>job.stages.find(s=>s.id===id),fraction=(job,id)=>{const s=stageOf(job,id);return !s?1:s.work?min(1,s.done/s.work):1},progress=job=>{const w=labour(job.stages);return min(1,job.stages.reduce((s,q)=>s+q.done,0)/w)}
const wetNow=w=>['rain','storm','snow'].includes(w)
// What can be worked on now, and what stands in the way of the rest.
const whole=s=>s.done>=s.work-.02 // the last minute of a stage is not worth another truck
export function openStages(job,weather){const o=[];for(const s of job.stages){if(whole(s))continue;const wait=s.after.filter(a=>stageOf(job,a)&&fraction(job,a)<1-1e-6);if(wait.length){o.push({s,why:'after '+STAGE[wait[0].replace(/\d$/,'')].toLowerCase()});continue}if(s.dry&&wetNow(weather)){o.push({s,why:'waiting for dry weather'});continue}
  const left=s.work-s.done,short=Object.keys(s.need).find(k=>have(job,k)<min(s.need[k]/s.work*min(left,1),s.need[k])*.6);o.push(short?{s,why:'waiting for '+STUFF[short].name.toLowerCase(),short}:{s})}return o}
// One hour of the site. `ctx`: weather(day,hour), shut(day,hour) whether the road up is closed, pay(id,rupees,why) → true when there was money.
export function hourOf(job,day,h,ctx){
 const ev=[]
 for(const t of job.trucks)if(t.state==='coming'&&(t.day<day||t.day===day&&t.hour<=h)&&h>=8&&h<18){
  if(ctx.shut?.(day,h)){t.late++;let d=t.day,x=t.hour+3;if(x>17){d++;x=8}t.day=max(d,day);t.hour=x;if(t.late===1)ev.push({k:'late',t});continue}
  const Y=YARDS[job.yard];t.state='here';t.came=[day,h];t.hurt={};for(const k in t.goods){const st=job.stock[k],bad=luck(t.id,k,'harm')<Y.harm*2.2?t.goods[k]*min(.3,Y.harm*(1+2*luck(t.id,k,'n'))):0;st.delivered+=t.goods[k];if(bad>.001&&!t.again){st.damaged+=bad;t.hurt[k]=bad}}
  if(Object.keys(t.hurt).length){const d=day+1+Y.days;job.trucks.push({id:t.id+'r',goods:{...t.hurt},day:workDay(d)?d:d+1,hour:10,state:'coming',late:0,again:true});for(const k in t.hurt){job.stock[k].returned+=t.hurt[k];job.stock[k].ordered+=t.hurt[k]}ev.push({k:'broken',t})}else ev.push({k:'truck',t})}
 if(job.state!=='on'||day<job.start||!workDay(day)||h<HOURS[0]||h>=HOURS[1]||h===BREAK)return ev
 const F=FIRMS[job.firm],W=ctx.weather(day,h);if(!openStages(job,W).some(o=>!o.why)){job.idle=(job.idle||0)+1;return ev} // with nothing to do the crew is at another site, on its own account
 if(!job.paidDay||job.paidDay<day){if(!ctx.pay(job.id+':d'+day,F.crew*F.day,'Wages, '+F.name)){if(job.unpaid!==day)ev.push({k:'unpaid'});job.unpaid=day;return ev}job.paidDay=day;job.wages+=F.crew*F.day}
 let hands=F.crew
 for(let turn=0;turn<6&&hands>1e-6;turn++){const O=openStages(job,W).filter(o=>!o.why);if(!O.length)break;const each=hands/O.length;for(const {s} of O){let w=min(each,s.work-s.done);for(const k in s.need)if(s.need[k]>0)w=min(w,have(job,k)/(s.need[k]/s.work)+1e-7);if(w<1e-7)continue;labourOn(job,s,w);hands-=w;if(whole(s)){s.done=s.work;s.day=day;ev.push({k:'done',s})}}}
 job.hours+=F.crew-hands
 if(job.stages.every(whole))job.state='ready';return ev
}
function labourOn(job,s,w){for(const k in s.need){const n=s.need[k]/s.work*w;(job.stock[k]||=fresh()).used+=n}s.done+=w}
// Everything that has happened between the last look and now.
export function catchUp(job,day,hour,ctx){const to=absHour(day,hour),ev=[];let n=0;while(job.at<to&&n++<24*400){job.at++;const d=floor(job.at/24),h=job.at%24;for(const e of hourOf(job,d,h,ctx))ev.push({...e,day:d,hour:h});if(job.state==='ready')break}if(job.state==='ready')job.at=to;return ev}
// A game with one of the machines, scored 0 to 1, is worth some hours of work on the stage it belongs to.
export const MACHINES={truck:{name:'Wave the truck in',stage:null,say:'Stop it on the mark'},digger:{name:'Small excavator',stage:['site','base'],say:'Take the soil down to the string'},mixer:{name:'Mixer',stage:['base','walls','walls1','walls2','plaster'],say:'Stop when the mix is right'},hoist:{name:'Hoist',stage:['walls1','walls2','roof'],say:'Set the load down softly'},level:{name:'Check the work',stage:['walls','walls1','walls2','finish','handover'],say:'Hold the bubble in the middle'}}
export function lendHand(job,machine,score,day){const m=MACHINES[machine];job.extra[machine]=day;job.care=min(1.15,max(.7,job.care+(score-.55)*.08));if(!m.stage)return {hours:0};const o=openStages(job,'clear').find(o=>!o.why&&m.stage.includes(o.s.id));if(!o)return {hours:0};let w=min(o.s.work-o.s.done,1+5*score);for(const k in o.s.need)w=min(w,have(job,k)/(o.s.need[k]/o.s.work));if(w>0){labourOn(job,o.s,w);if(whole(o.s)){o.s.done=o.s.work;o.s.day=day}}if(job.stages.every(whole))job.state='ready';return {hours:+max(0,w).toFixed(1),stage:o.s.id}}
// The game's own mark for a finished house: care on the site, the firm's skill, and how long the walls stood wet.
export const verdict=job=>{const q=FIRMS[job.firm].skill*job.care;return {q:+min(1,q).toFixed(2),word:q>.98?'Very fine work':q>.88?'Sound work':q>.75?'It will do':'Rough in places'}}
// Calling a job off: what has not come is paid back whole, what lies unused goes back at a lower price.
export function callOff(job){let back=0,sold=0;for(const t of job.trucks)if(t.state==='coming'&&!t.again){back+=worth(t.goods,YARDS[job.yard].rate);t.state='off';for(const k in t.goods){job.stock[k].ordered-=t.goods[k]}}for(const k in job.stock){const n=have(job,k);if(n>.001){sold+=n*STUFF[k].rs*.6;job.stock[k].returned+=n;job.stock[k].delivered-=n}}const touched=job.hours>0;job.state='off';return {back:round(back),sold:round(sold),deposit:touched?0:job.deposit,total:round(back+sold+(touched?0:job.deposit))}}
// ---- a finished house grows older
export const wear=(b,day)=>{const f=b.plan.finish,k=1/(b.q||.85),d=day-(b.kept??b.since);return {wall:min(1,d*k/FINISH.wall[f.wall].last),roof:min(1,d*k/FINISH.roof[plan_(b)].last)}}
const plan_=b=>b.plan.roof.kind==='flat'?'flat':b.plan.finish.roof,wearWord=w=>w<.25?'as new':w<.55?'weathered':w<.85?'faded':'needs care'
export const wearWords=(b,day)=>{const w=wear(b,day);return 'Walls '+wearWord(w.wall)+', roof '+wearWord(w.roof)},careCost=b=>{const M=measure(b.plan);return round((M.out.reduce((a,c)=>a+c,0)*9+M.roof*14)/10)*10}
// ---- what a house can be. Income and bills of one day.
export const TRADES={home:{name:'Live here',need:['bed']},rent:{name:'Rent it out',need:['bed','bath']},tailor:{name:'Tailor shop',need:['shop']},cyber:{name:'Cyber cafe',need:['shop']},stay:{name:'Homestay',need:['guest','bath']}}
export const count=(plan,use)=>plan.levels.reduce((n,l)=>n+l.rooms.filter(r=>r.use===use).length,0),canBe=(plan,t)=>TRADES[t].need.filter(u=>!count(plan,u)&&!(u==='bed'&&count(plan,'guest'))),bills=plan=>round(40+measure(plan).floors*.9)
// Guests write ahead. One guest room, one party, one night at a time.
export function guestFor(b,day,season=1){const rooms=count(b.plan,'guest');if(!rooms)return null;const k=.5*season*(b.q||.85)*(.6+.4*(b.stars??1));for(let i=0;i<rooms;i++)if(luck(b.id,day,i)<k)return {id:b.id+':g'+day+'.'+i,day,name:GUESTS[floor(luck(b.id,day,i,'n')*GUESTS.length)],pay:900+round(luck(day,i,'p')*6)*100,room:i};return null}
export const GUESTS=['Asha and Vivek from Pune','The Rawat family','Two walkers from Delhi','A painter from Shimla','Mr Banerjee from Kolkata','Three students from Jaipur','A birdwatcher from Kochi','Leela and her mother']
export const takings=(b,day)=>{const w=max(.4,1-.5*wear(b,day).wall),n=measure(b.plan).floors;return {rent:round(n*2.6*(b.q||.85)*w/10)*10,tailor:round((180+luck(b.id,day,'t')*420)*w/10)*10,cyber:round((160+luck(b.id,day,'c')*380)*w/10)*10}[b.use]||0}
// ---- furniture by the use of a room, each piece with a number of its own so that it can be followed through a renovation
export const KIT={living:[['divan',0,.55,1.6,.85],['table_low',0,1.6,.9,.5],['cabinet_low',1,.35,1.3,.45]],bed:[['bed',0,1.05,1.5,2.0],['wardrobe',1,.4,1.1,.6]],guest:[['bed',0,1.05,1.5,2.0],['wardrobe',1,.4,1.1,.6],['chair',2,.5,.5,.5]],kitchen:[['unit_base',0,.35,.55,.6],['unit_base',0,.35,.55,.6],['cylinder_gas',1,.35,.4,.4]],bath:[['basin',0,.3,.5,.45],['commode',1,.45,.45,.7]],hall:[['bench',0,.3,1.2,.4]],shop:[['counter_plain',0,1.4,1.8,.6],['shelf_goods',1,.3,1.4,.4]]}
export function furnish(plan,kept=[],size=()=>null){
 // Each piece keeps its room if the room is still there and still large enough; otherwise it waits in the store.
 const out=[],store=[],used={};const fits=(r,l,u,v,w,d)=>u-w/2>r.u+.12&&u+w/2<r.u+r.w-.12&&v-d/2>r.v+.12&&v+d/2<r.v+r.d-.12&&!plan.stairs.some(s=>(s.level===l||s.level===l-1)&&[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].some(([a,b])=>onFlight(s,u+a*w/2,v+b*d/2,.65)!=null))&&![...plan.levels[l].doors].some(o=>abs(o.u-u)<w/2+.62&&abs(o.v-v)<d/2+.62)&&!out.some(q=>q.level===l&&abs(q.u-u)<(q.w+w)/2+.04&&abs(q.v-v)<(q.d+d)/2+.04)
 // Nothing may cut a room in two: whoever stands anywhere in it must still get everywhere else, and off the stairs.
 const cut=(r,l,list)=>{const N=ceil(r.w/CELL),M=ceil(r.d/CELL),free=new Uint8Array(N*M),K=.48,Q=.42;let all=0;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const u=r.u+(i+.5)*CELL,v=r.v+(j+.5)*CELL;if(u<r.u+K||u>r.u+r.w-K||v<r.v+K||v>r.v+r.d-K||list.some(q=>abs(q.u-u)<q.w/2+Q&&abs(q.v-v)<q.d/2+Q)||plan.stairs.some(s=>(s.level===l||s.level===l-1)&&onFlight(s,u,v,.4)!=null))continue;free[i+j*N]=1;all++}
  let best=0,main=0;for(let k=0;k<N*M;k++)if(free[k]===1){let n=0;const S=[k];free[k]=2;while(S.length){const c=S.pop(),i=c%N;n++;for(const [q,ok] of [[c-1,i>0],[c+1,i<N-1],[c-N,c>=N],[c+N,c<N*(M-1)]])if(ok&&free[q]===1){free[q]=2;S.push(q)}}if(n>best){best=n;main=k}}
  // Every door must open onto the largest free part.
  let shut=0;if(all){free.forEach((x,i)=>{if(x)free[i]=3});const S=[main];free[main]=4;while(S.length){const c=S.pop(),i=c%N;for(const [q,ok] of [[c-1,i>0],[c+1,i<N-1],[c-N,c>=N],[c+N,c<N*(M-1)]])if(ok&&free[q]===3){free[q]=4;S.push(q)}}}
  for(const o of plan.levels[l].doors){if(o.u<r.u-.1||o.u>r.u+r.w+.1||o.v<r.v-.1||o.v>r.v+r.d+.1)continue;let ok=false;for(let j=0;j<M&&!ok;j++)for(let i=0;i<N&&!ok;i++)ok=free[i+j*N]===4&&hypot(r.u+(i+.5)*CELL-o.u,r.v+(j+.5)*CELL-o.v)<.8;if(!ok)shut+=50}
  return all-best+shut}
 const open_=(r,l,q)=>{const L=out.filter(o=>o.level===l&&o.room===r.id);return cut(r,l,[...L,q])<=cut(r,l,L)+3}
 for(const q of kept){const r=roomOf(plan,q.level,q.u,q.v);if(r&&fits(r,q.level,q.u,q.v,q.w,q.d)){out.push(q);used[q.level+r.id]=(used[q.level+r.id]||0)+1}else store.push(q)}
 plan.levels.forEach((l,i)=>{for(const r of l.rooms){if(used[i+r.id])continue;(KIT[r.use]||[]).forEach(([name],k)=>{
  const [,wall0,,W,D]=KIT[r.use][k];const old=store.findIndex(q=>q.name===name);spot:for(let t=0;t<4;t++){const side=(wall0+t)%4,turn=[2,3,0,1][side],[w,d]=side%2?[D,W]:[W,D];const len=side%2?r.d:r.w;for(let e=0;e<=ceil(len/.25);e++){const off=(e%2?1:-1)*ceil(e/2)*.25,u=side%2?(side===1?r.u+r.w-w/2-.14:r.u+w/2+.14):r.u+r.w/2+off,v=side%2?r.v+r.d/2+off:(side===0?r.v+r.d-d/2-.14:r.v+d/2+.14);if(fits(r,i,u,v,w,d)&&open_(r,i,{u,v,w,d})){const q=old>=0?store.splice(old,1)[0]:{id:name+'-'+(i+1)+r.id+k,name};out.push({...q,level:i,u,v,turn,w,d,room:r.id});break spot}}}})}})
 return {out,store}
}
// ---- plans to start from, and the small steps of the drawing board
let n_=0;export const newId=p=>{let i=1;const all=new Set([...p.levels.flatMap(l=>[...l.rooms,...l.walls,...l.doors,...l.windows]),...p.stairs,...p.balconies].map(q=>q.id));while(all.has('p'+i))i++;return 'p'+i}
export const blank=()=>({name:'New plan',levels:[{rooms:[],walls:[],doors:[],windows:[]}],stairs:[],balconies:[],veranda:null,roof:{kind:'gable',along:'u'},finish:{wall:'plaster',paint:'cream',roof:'sheet',tint:'red',floor:'tile',glass:'clear'}})
const R=(id,u,v,w,d,use)=>({id,u,v,w,d,use}),O=(id,u,v,w,x={})=>({id,u,v,w,...x})
export const STARTERS={
 cottage:p=>{const v=p.front;return {...blank(),name:'Cottage',levels:[{rooms:[R('p1',-3.5,v,4.25,4.5,'living'),R('p2',.75,v,2.75,2.5,'kitchen'),R('p3',.75,v+2.5,2.75,2,'bath'),R('p4',-3.5,v+4.5,7,3.25,'bed')],walls:[],doors:[O('p5',-2.5,v,1),O('p6',.75,v+1.25,1),O('p7',.75,v+3.5,1),O('p8',-1,v+4.5,1)],windows:[O('p9',-.5,v,1.5),O('p10',2,v,1),O('p11',-3.5,v+6,1.25),O('p12',0,v+7.75,1.5)]}],veranda:{d:1.5}}},
 stay:p=>{const v=p.front;return {...blank(),name:'Two storey homestay',levels:[{rooms:[R('p1',-4,v,5,5.5,'living'),R('p2',1,v,3,3,'kitchen'),R('p3',1,v+3,3,2.5,'bath'),R('p4',-4,v+5.5,8,3.25,'bed')],walls:[],doors:[O('p5',-3,v,1),O('p6',1,v+1.5,1),O('p7',1,v+4.25,1),O('p8',.25,v+5.5,1)],windows:[O('p9',-1,v,1.5),O('p10',2.5,v,1.25),O('p11',-4,v+7.25,1.25),O('p12',1.5,v+8.75,1.5)]},
  {rooms:[R('p13',-4,v,5,5.5,'hall'),R('p14',1,v,3,3,'bath'),R('p15',-4,v+5.5,8,3.25,'guest')],walls:[],doors:[O('p16',1,v+.75,1),O('p17',.25,v+5.5,1),O('p18',-1.25,v,1)],windows:[O('p19',-3.25,v,1),O('p20',2.5,v,1),O('p21',-1.5,v+8.75,1.5),O('p22',2,v+8.75,1.5)]}],stairs:[{id:'p23',level:0,u:-3.25,v:v+2.75,turn:0}],balconies:[{id:'p24',level:1,u:-1.25,v,w:3,d:1.25}]}},
 shop:p=>{const v=p.front;return {...blank(),name:'Shop with a room behind',levels:[{rooms:[R('p1',-3.5,v,7,4.5,'shop'),R('p2',-3.5,v+4.5,4.25,3.25,'bed'),R('p3',.75,v+4.5,2.75,3.25,'bath')],walls:[],doors:[O('p4',2.5,v,1.25),O('p5',-1,v+4.5,1),O('p6',1.5,v+4.5,1)],windows:[O('p7',-1.25,v,2.5,{sill:.6,h:1.6}),O('p8',-3.5,v+6,1.25),O('p9',2,v+7.75,.75,{sill:1.4,h:.7})]}],roof:{kind:'flat',along:'u'}}},
}
// A plan for a sloping or slanted plot is moved until it lies inside the boundary.
export function settleOn(plan,plot){for(const [du,dv] of [[0,0],[.5,0],[-.5,0],[1,0],[-1,0],[0,.5],[0,1],[1,1],[-1,1],[1.5,.5],[-1.5,.5],[2,1],[-2,1]]){const q=shift(plan,du,dv);if(!faults(q,plot).length)return q}return plan}
export function shift(plan,du,dv){const p=clone(plan),m=o=>{o.u+=du;o.v+=dv};for(const l of p.levels){[...l.rooms,...l.doors,...l.windows].forEach(m);for(const w of l.walls){w.a=[w.a[0]+du,w.a[1]+dv];w.b=[w.b[0]+du,w.b[1]+dv]}}p.stairs.forEach(m);p.balconies.forEach(m);return p}
export {snap,luck,segDist}
