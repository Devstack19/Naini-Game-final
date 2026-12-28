// The drawing board: a measured plan seen from above and the same house beside it in three dimensions.
// `createDrawing` is the drawing itself and knows no page, so the bots and the tests draw with the same strokes as a finger.
import * as P from './plots.js'
import {house,DONE} from './house.js'
import {stand} from './site.js'
const {min,max,abs,hypot,round,cos,sin,PI,floor}=Math
export const TOOLS={pick:'Pick',room:'Room',wall:'Wall',door:'Door',window:'Window',stairs:'Stairs',balcony:'Balcony'}
const LISTS=['rooms','walls','doors','windows']
export function createDrawing(plot,first){
 let plan=first?P.clone(first):P.blank(),storey=0,tool='pick',use='living',free=false,sel=null,past=[],next=[],grab=null,ghost=null
 const snap=x=>free?round(x*100)/100:P.snap(x),L=()=>plan.levels[storey],all=()=>[...LISTS.flatMap(k=>L()[k].map(o=>[k,o])),...plan.stairs.filter(s=>s.level===storey).map(o=>['stairs',o]),...plan.balconies.filter(b=>b.level===storey).map(o=>['balconies',o])],find=id=>{for(const q of all())if(q[1].id===id)return q;return null}
 const keep=()=>{past.push(JSON.stringify(plan));if(past.length>60)past.shift();next=[]},listOf=k=>LISTS.includes(k)?L()[k]:plan[k]
 // The wall nearest to a point, and the place on it, a quarter of a metre at a time.
 function onWall(u,v,w,out=false,far=1){
  let best=null,d=far;for(const q of P.walls(plan,storey)){if(out&&!q.out)continue;const e=P.segDist(u,v,q.a,q.b);if(e<d){d=e;best=q}}if(!best)return null
  const x=(best.b[0]-best.a[0])/best.len,y=(best.b[1]-best.a[1])/best.len;let t=snap((u-best.a[0])*x+(v-best.a[1])*y);t=max(w/2+.1,min(best.len-w/2-.1,t));return {u:+(best.a[0]+x*t).toFixed(3),v:+(best.a[1]+y*t).toFixed(3)}
 }
 function hit(u,v,pad=.25){
  let best=null,d=1e9;for(const [k,o] of all()){let e=k==='rooms'?u>=o.u&&u<=o.u+o.w&&v>=o.v&&v<=o.v+o.d?.9:9:k==='walls'?P.segDist(u,v,o.a,o.b)+.12:k==='stairs'?P.onFlight(o,u,v)!=null?.3:9:k==='balconies'?hypot(u-o.u,v-o.v)<1?.6:9:hypot(u-o.u,v-o.v)<max(.35,o.w/2)?.05+hypot(u-o.u,v-o.v)*.3:9;if(e<=.9+pad&&e<d){d=e;best=o.id}}return best
 }
 // Openings on the edge of a room and stairs inside it go along when the room is moved.
 const riders=r=>[...[...L().doors,...L().windows].filter(o=>(abs(o.u-r.u)<.02||abs(o.u-r.u-r.w)<.02)&&o.v>r.v&&o.v<r.v+r.d||(abs(o.v-r.v)<.02||abs(o.v-r.v-r.d)<.02)&&o.u>r.u&&o.u<r.u+r.w),...plan.stairs.filter(s=>s.level===storey&&s.u>r.u&&s.u<r.u+r.w&&s.v>r.v&&s.v<r.v+r.d)]
 function edgeOf(r,u,v,pad){const s=[abs(u-r.u)<pad?-1:abs(u-r.u-r.w)<pad?1:0,abs(v-r.v)<pad?-1:abs(v-r.v-r.d)<pad?1:0];return s[0]||s[1]?s:null}
 const D={
  get plan(){return plan},get storey(){return storey},get tool(){return tool},get use(){return use},get free(){return free},get sel(){return sel},get ghost(){return ghost},get undoable(){return past.length},get redoable(){return next.length},hit,find,
  set tool(t){tool=t;ghost=null},set use(k){use=k;const q=sel&&find(sel);if(q?.[0]==='rooms'&&q[1].use!==k){keep();find(sel)[1].use=k}},set free(f){free=f},set sel(id){sel=id},
  load(p){keep();plan=P.clone(p);storey=min(storey,plan.levels.length-1);sel=null},
  go(l){if(plan.levels[l]){storey=l;sel=null}},
  undo(){if(!past.length)return false;next.push(JSON.stringify(plan));plan=JSON.parse(past.pop());storey=min(storey,plan.levels.length-1);if(sel&&!find(sel))sel=null;return true},
  redo(){if(!next.length)return false;past.push(JSON.stringify(plan));plan=JSON.parse(next.pop());storey=min(storey,plan.levels.length-1);return true},
  add(kind,o){keep();const q={id:P.newId(plan),...o};(LISTS.includes(kind)?L()[kind]:plan[kind]).push(q);sel=q.id;return q},
  remove(id=sel){const q=id&&find(id);if(!q)return false;keep();const [k,o]=find(id),T=listOf(k);T.splice(T.findIndex(x=>x.id===id),1);sel=null;return true},
  twin(id=sel){const q=id&&find(id);if(!q)return null;const [k,o]=q,c=P.clone(o);delete c.id;if(k==='rooms')c.u+=o.w;else if(k==='walls'){c.a[0]+=1;c.b[0]+=1}else{const at=k==='doors'||k==='windows'?onWall(o.u+(abs(o.v-(o.v0||o.v))<9?o.w+.5:0),o.v,o.w)||{u:o.u+1,v:o.v}:{u:o.u+1.5,v:o.v};Object.assign(c,at)}return D.add(k,c)},
  turn(){const q=sel&&find(sel);if(!q)return false;keep();const o=find(sel)[1];if(q[0]==='stairs')o.turn=((o.turn||0)+1)%4;else if(q[0]==='rooms')[o.w,o.d]=[o.d,o.w];else if(q[0]==='walls'){const m=[(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2],r=([x,y])=>[m[0]-(y-m[1]),m[1]+(x-m[0])];o.a=r(o.a);o.b=r(o.b)}return true},
  // A measure typed in: width, depth, place, or how high a window sits.
  size(key,x){const q=sel&&find(sel);if(!q||!Number.isFinite(x))return false;const lim={w:[.5,16],d:[.5,16],u:[-16,16],v:[0,24],sill:[0,1.8],h:[.4,1.9]}[key];if(!lim)return false;keep();find(sel)[1][key]=+max(lim[0],min(lim[1],x)).toFixed(2);return true},
  storeyUp(){if(plan.levels.length>=plot.storeys)return false;keep();const under=plan.levels[plan.levels.length-1];plan.levels.push({rooms:under.rooms.map(r=>({...P.clone(r),id:''})),walls:[],doors:[],windows:[]});for(const r of plan.levels[plan.levels.length-1].rooms)r.id=P.newId(plan);storey=plan.levels.length-1;sel=null;return true},
  storeyOff(){if(plan.levels.length<2)return false;keep();const n=plan.levels.length-1;plan.levels.pop();plan.stairs=plan.stairs.filter(s=>s.level<n-1);plan.balconies=plan.balconies.filter(b=>b.level<n);storey=min(storey,n-1);sel=null;return true},
  finish(key,v){keep();plan.finish[key]=v;if(key==='roof'){if(v==='flat'){plan.roof.kind='flat'}else plan.roof.kind='gable'}},
  roofTurn(){keep();plan.roof.along=plan.roof.along==='u'?'v':'u'},porch(){keep();plan.veranda=plan.veranda?null:{d:1.5}},name(t){plan.name=String(t).slice(0,28)||'Plan'},
  // ---- one stroke of the pen
  press(u,v,pad=.25){
   grab=null;ghost=null
   if(tool==='room'||tool==='wall'){grab={from:[snap(u),snap(v)]};ghost={kind:tool,a:grab.from,b:grab.from};return}
   if(tool==='door'||tool==='window'){const w=tool==='door'?1:1.25,at=onWall(u,v,w,tool==='window');if(at)D.add(tool+'s',{...at,w});return at}
   if(tool==='stairs'){D.add('stairs',{level:storey,u:snap(u),v:snap(v),turn:0});tool='pick';return}
   if(tool==='balcony'){if(!storey)return null;const at=onWall(u,v,2.5,true);if(at)D.add('balconies',{level:storey,...at,w:2.5,d:1.25});return at}
   const s=sel&&find(sel);if(s?.[0]==='rooms'){const e=edgeOf(s[1],u,v,pad+.1),r=s[1];if(e&&u>r.u-pad&&u<r.u+r.w+pad&&v>r.v-pad&&v<r.v+r.d+pad&&(hit(u,v)===r.id||hit(u,v)==null)){grab={edge:e,o:P.clone(r),at:[u,v],ride:riders(r).map(o=>[o.id,o.u,o.v])};return}}
   sel=hit(u,v);const q=sel&&find(sel);if(q)grab={move:q[0],o:P.clone(q[1]),at:[u,v],ride:q[0]==='rooms'?riders(q[1]).map(o=>[o.id,o.u,o.v]):[]}
  },
  drag(u,v){
   if(!grab)return false;if(ghost){ghost.b=[snap(u),snap(v)];return true}
   const du=snap(u-grab.at[0]),dv=snap(v-grab.at[1]);if(!grab.moved){if(hypot(u-grab.at[0],v-grab.at[1])<.12)return true;keep();grab.moved=true}
   const q=find(grab.o.id);if(!q)return false;const o=q[1],b=grab.o,ride=f=>{for(const [id,x,y] of grab.ride){const r=find(id)?.[1];if(r)[r.u,r.v]=f(x,y)}}
   if(grab.edge){const [x,y]=grab.edge,r=o;if(x<0){const n=min(b.w-1,du);r.u=b.u+n;r.w=b.w-n}if(x>0)r.w=max(1,b.w+du);if(y<0){const n=min(b.d-1,dv);r.v=b.v+n;r.d=b.d-n}if(y>0)r.d=max(1,b.d+dv);ride((p,s)=>[abs(p-b.u)<.02?r.u:abs(p-b.u-b.w)<.02?r.u+r.w:p,abs(s-b.v)<.02?r.v:abs(s-b.v-b.d)<.02?r.v+r.d:s]);return true}
   if(grab.move==='walls'){o.a=[b.a[0]+du,b.a[1]+dv];o.b=[b.b[0]+du,b.b[1]+dv]}
   else if(grab.move==='doors'||grab.move==='windows'||grab.move==='balconies'){const at=onWall(u,v,o.w,grab.move!=='doors',2);if(at)Object.assign(o,at)}
   else{o.u=b.u+du;o.v=b.v+dv;ride((x,y)=>[x+du,y+dv])}return true
  },
  release(){
   const g=ghost;ghost=null;grab=null;if(!g)return null;const [a,b]=[g.a,g.b];if(g.kind==='wall')return hypot(b[0]-a[0],b[1]-a[1])<.5?null:D.add('walls',{a,b})
   const w=abs(b[0]-a[0]),d=abs(b[1]-a[1]);return w<.75||d<.75?null:D.add('rooms',{u:min(a[0],b[0]),v:min(a[1],b[1]),w,d,use})
  }
 }
 return D
}
// ---- the same boxes the town is built of, painted from back to front
export function paint(c,W,H,boxes,{turn=.7,tilt=.55,zoom=1,at=[0,5,2],ground=null,plot=null}={}){
 const C=cos(turn),S=sin(turn),a=cos(tilt),b=sin(tilt),k=min(W/22,H/16)*zoom,see=(u,y,v)=>{const x=u-at[0],z=v-at[1],p=x*C-z*S,q=x*S+z*C;return [W/2+p*k,H*.56-((y-at[2])*a+q*b)*k,q*a-(y-at[2])*b]}
 c.fillStyle='#cfdcd6';c.fillRect(0,0,W,H);const faces=[]
 if(ground&&plot){const n=8,u0=plot.u0-2,u1=plot.u1+2,v0=-3,v1=plot.d+2;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const U=x=>u0+(u1-u0)*x/n,V=y=>v0+(v1-v0)*y/n,q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>see(U(x),ground(U(x),V(y)),V(y))),road=V(j+.5)<-.4,inn=P.inPoly(plot.edge,U(i+.5),V(j+.5));faces.push([9e5+q[0][2],q,road?'#8b8f90':inn?'#a9b98c':'#94a883',''])}}
 const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Q=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const o of boxes){const ca=cos(o.a),sa=sin(o.a),ct=cos(o.tilt||0),st=sin(o.tilt||0),put=(x,y,z)=>{const X=x*o.w/2,Y0=y*o.h/2,Z0=z*o.d/2,Y=Y0*ct-Z0*st,Z=Y0*st+Z0*ct;return [o.u+X*ca+Z*sa,o.y+Y,o.v+X*sa-Z*ca]},r=o.color>>16&255,g=o.color>>8&255,l=o.color&255
  if(o.g==='wedge'){for(const z of [-1,1]){const p=[put(-1,-1,z),put(1,-1,z),put(0,1,z)].map(q=>see(...q));faces.push([p.reduce((s,q)=>s+q[2],0)/3,p,shade(r,g,l,.8),''])}continue}
  for(const f of F){const m=put(...f),n=[m[0]-o.u,m[1]-o.y,m[2]-o.v],N=hypot(...n)||1,x=n[0]/N,y=n[1]/N,z=n[2]/N,to=(x*S+z*C)*a-y*b;if(to>-.001)continue;const ax=f.findIndex(q=>q),p=Q.map(([i,j])=>{const q=[0,0,0];q[ax]=f[ax];q[(ax+1)%3]=i;q[(ax+2)%3]=j;return see(...put(...q))});faces.push([p.reduce((s,q)=>s+q[2],0)/4,p,shade(r,g,l,.62+.3*max(0,y)+.16*max(0,-z*.4+x*.6)),''])}}
 faces.sort((p,q)=>q[0]-p[0]);for(const [,p,color] of faces){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=color;c.strokeStyle=color;c.lineWidth=.6;c.fill();c.stroke()}
}
const shade=(r,g,b,k)=>'rgb('+[r,g,b].map(x=>min(255,round(x*k*1.08))).join()+')'
// ---- the page
export function createPlanner(w){
 const {$,esc,inr}=w;let D=null,job=null,index=0,view={x:0,y:0,k:1},spin={turn:.75,tilt:.5,open:false},saved='',costs=null,costIn=0,bad=[],drag=null,fingers=new Map(),wide=0
 const el=()=>$('planner'),btn=(act,arg,label,o='')=>'<button data-act="'+act+'" data-arg="'+esc(arg??'')+'" '+o+'>'+label+'</button>',on=b=>b?'class="on"':''
 const num=(k,label,v)=>'<label>'+label+'<input data-dim="'+k+'" inputmode="decimal" value="'+(+v).toFixed(2)+'"></label>'
 function open(o){job=o;D=createDrawing(o.plot,o.plan);index=o.pick??0;view={x:0,y:0,k:1};costs=null;saved=JSON.stringify(D.plan);w.opened?.(true);if(w.live){el().hidden=false;frame_()}draw()}
 function close(){if(!D)return;const back=job.done;if(w.live){el().hidden=true;el().innerHTML=''}D=null;job=null;w.opened?.(false);back?.(index)}
 // The frame stays, only its parts are written again, so that a finger never loses what it holds.
 function frame_(){el().innerHTML='<header><b id="plTitle"></b><nav id="plTabs"></nav></header><aside id="plTools"></aside><main><svg id="plSheet" tabindex="0"></svg><div id="plZoom">'+btn('zoom','in','+','aria-label="Closer"')+btn('zoom','out','−','aria-label="Further"')+btn('zoom','fit','Fit')+'</div></main><section><canvas id="plView"></canvas><div id="plInfo"></div></section>'}
 const box=()=>{const p=job.plot,W=p.u1-p.u0+3,H=p.d+4.2,k=view.k;return {x:(p.u0+p.u1)/2-W/2/k+view.x,y:-(p.d+1.2)/1+ (H-H/k)/2+view.y,w:W/k,h:H/k}}
 const fmt=x=>(+x).toFixed(2).replace(/0$/,'')
 function sheet(){
  const p=job.plot,l=D.storey,plan=D.plan,B=box(),X=u=>u.toFixed(3),Y=v=>(-v).toFixed(3),pts=q=>q.map(([u,v])=>X(u)+','+Y(v)).join(' '),t=B.w/46,out=[],text=(u,v,s,c='',k=1,rot=0)=>out.push('<text x="'+X(u)+'" y="'+Y(v)+'" font-size="'+(t*k).toFixed(3)+'" class="'+c+'"'+(rot?' transform="rotate('+rot+' '+X(u)+' '+Y(v)+')"':'')+'>'+esc(s)+'</text>'),line=(a,b,c)=>out.push('<path class="'+c+'" d="M'+X(a[0])+' '+Y(a[1])+'L'+X(b[0])+' '+Y(b[1])+'"/>')
  out.push('<rect class="road" x="'+X(p.u0-4)+'" y="'+Y(-.9)+'" width="'+(p.u1-p.u0+8)+'" height="4"/>');text((p.u0+p.u1)/2,-1.9,'ROAD','soft')
  out.push('<polygon class="land" points="'+pts(p.edge)+'"/>');let grid='';for(let u=Math.ceil(p.u0);u<=p.u1;u++)grid+='M'+u+' 0V'+(-p.d);for(let v=0;v<=p.d;v++)grid+='M'+p.u0+' '+-v+'H'+p.u1;out.push('<path class="grid" d="'+grid+'"/>')
  // contour marks: how the ground lies against the road
  if(p.ground)for(let v=1.5;v<p.d;v+=4)for(let u=p.u0+1.2;u<p.u1;u+=(p.u1-p.u0-2.4)/3)if(!P.covers(plan,0,u,v))text(u,v,(d=>(d>0?'+':'')+d.toFixed(1))(p.ground(u,v)-p.ground(0,-1.6)),'soft',.7)
  line([p.u0,p.front],[p.u1,p.front],'limit');const S={back:[(p.u0+p.u1)/2,p.d+.45],left:[p.u0-.6,p.d/2],right:[p.u1+.6,p.d/2]};for(const k in S)text(...S[k],({lake:'to the lake',hill:'to the hill',town:'to the town',forest:'to the forest',road:'to the road'})[p.sides[k]],'soft',.9,k==='back'?0:k==='left'?-90:90)
  if(l>0)for(const r of plan.levels[l-1].rooms)out.push('<rect class="under" x="'+X(r.u)+'" y="'+Y(r.v+r.d)+'" width="'+r.w+'" height="'+r.d+'"/>')
  for(const r of plan.levels[l].rooms){out.push('<rect class="room '+r.use+(D.sel===r.id?' sel':'')+'" x="'+X(r.u)+'" y="'+Y(r.v+r.d)+'" width="'+r.w+'" height="'+r.d+'"/>');const c=[r.u+r.w/2,r.v+r.d/2];for(const q of plan.stairs){if(q.level!==l&&q.level!==l-1)continue;const {foot:a,top:e}=P.flight(q),k=P.WIDTH/2,u0=min(a[0],e[0])-k,u1=max(a[0],e[0])+k;if(q.v<r.v||q.v>r.v+r.d||u1<=r.u||u0>=r.u+r.w||u1-u0>r.w*.6)continue;c[0]=u0-r.u>r.u+r.w-u1?(r.u+u0)/2:(u1+r.u+r.w)/2}const see=P.outlook(plan,l,r,p);text(c[0],c[1]+.1,P.USES[r.use],'name');text(c[0],c[1]-t*1.1,fmt(r.w)+' × '+fmt(r.d)+' m','dim',.82);if(see.length)text(c[0],c[1]-t*2.05,'looks to the '+see.join(' and '),'soft',.72)}
  if(l===0&&plan.veranda){const b=P.bounds(plan);if(b)out.push('<rect class="porch" x="'+X(b.u0)+'" y="'+Y(b.v0)+'" width="'+(b.u1-b.u0)+'" height="'+plan.veranda.d+'"/>')}
  for(const q of plan.balconies)if(q.level===l)out.push('<circle class="balc'+(D.sel===q.id?' sel':'')+'" cx="'+X(q.u)+'" cy="'+Y(q.v)+'" r=".22"/>'),text(q.u,q.v+.4,'balcony '+fmt(q.w)+' m','soft',.75)
  for(const w_ of P.walls(plan,l)){line(w_.a,w_.b,w_.out?'wall':'wall in');for(const h of w_.holes){const x=(w_.b[0]-w_.a[0])/w_.len,y=(w_.b[1]-w_.a[1])/w_.len,A=[w_.a[0]+x*h.t0,w_.a[1]+y*h.t0],E=[w_.a[0]+x*h.t1,w_.a[1]+y*h.t1],s=D.sel===h.id?' sel':'';line(A,E,'gap');if(h.kind==='window')line(A,E,'pane'+s);else{const n=w_.n,L_=h.t1-h.t0,q=[A[0]-n[0]*L_*(w_.out?1:1),A[1]-n[1]*L_];line(A,q,'leaf'+s);out.push('<path class="swing" d="M'+X(q[0])+' '+Y(q[1])+'A'+L_+' '+L_+' 0 0 '+((x*-n[1]-y*-n[0])>0?1:0)+' '+X(E[0])+' '+Y(E[1])+'"/>')}}}
  for(const s of plan.stairs)if(s.level===l||s.level===l-1){const {d,n,foot,top}=P.flight(s),q=P.WIDTH/2,up=s.level===l;out.push('<polygon class="stairs'+(D.sel===s.id?' sel':'')+(up?'':' well')+'" points="'+pts([[foot[0]+n[0]*q,foot[1]+n[1]*q],[top[0]+n[0]*q,top[1]+n[1]*q],[top[0]-n[0]*q,top[1]-n[1]*q],[foot[0]-n[0]*q,foot[1]-n[1]*q]])+'"/>');for(let i=1;i<12;i++){const k=i/12*P.RUN;line([foot[0]+d[0]*k+n[0]*q,foot[1]+d[1]*k+n[1]*q],[foot[0]+d[0]*k-n[0]*q,foot[1]+d[1]*k-n[1]*q],'tread')}line(foot,[top[0]-d[0]*.3,top[1]-d[1]*.3],'way');text(s.u,s.v,up?'up':'down','name',.8)}
  // measures along the front and the side of the house, and of the piece in hand
  const b=P.bounds({levels:[plan.levels[l]]});if(b){line([b.u0,b.v0-.75],[b.u1,b.v0-.75],'ruler');text((b.u0+b.u1)/2,b.v0-.68,fmt(b.u1-b.u0)+' m','dim');line([b.u1+.75,b.v0],[b.u1+.75,b.v1],'ruler');text(b.u1+.68,(b.v0+b.v1)/2,fmt(b.v1-b.v0)+' m','dim',1,-90)}
  const s=D.sel&&D.find(D.sel);if(s?.[0]==='rooms'){const r=s[1],k=max(.16,B.w/90);for(const [x,y] of [[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]])out.push('<circle class="knob" cx="'+X(r.u+r.w*x)+'" cy="'+Y(r.v+r.d*y)+'" r="'+k+'"/>')}
  if(D.ghost){const {a,b:e,kind}=D.ghost;if(kind==='wall')line(a,e,'ghost');else out.push('<rect class="ghost" x="'+X(min(a[0],e[0]))+'" y="'+Y(max(a[1],e[1]))+'" width="'+abs(a[0]-e[0])+'" height="'+abs(a[1]-e[1])+'"/>');text((a[0]+e[0])/2,(a[1]+e[1])/2,kind==='wall'?fmt(hypot(a[0]-e[0],a[1]-e[1]))+' m':fmt(abs(a[0]-e[0]))+' × '+fmt(abs(a[1]-e[1]))+' m','dim')}
  bad.forEach((f,i)=>{if(f.level!==l)return;out.push('<g class="fault"><circle cx="'+X(f.at[0])+'" cy="'+Y(f.at[1])+'" r=".5"/></g>');text(f.at[0],f.at[1]-t*.35,String(i+1),'no')})
  const e=$('plSheet');e.setAttribute('viewBox',[B.x,B.y,B.w,B.h].map(x=>x.toFixed(3)).join(' '));e.innerHTML=out.join('')
 }
 function tools(){
  const plan=D.plan,f=plan.finish,pick=(key,list,names)=>'<div class="row">'+Object.entries(list).map(([k,v])=>btn('finish',key+'|'+k,names?names(k,v):esc(v.name),on(f[key]===k)+(names?' style="background:#'+v+'" aria-label="'+k+'"':''))).join('')+'</div>'
  $('plTools').innerHTML='<div class="row">'+Object.entries(TOOLS).map(([k,n])=>btn('tool',k,n,on(D.tool===k)+(k==='balcony'&&!D.storey?' disabled':''))).join('')+'</div>'+(D.tool==='room'||D.find(D.sel)?.[0]==='rooms'?'<h4>Room for</h4><div class="row">'+Object.entries(P.USES).map(([k,n])=>btn('use',k,n,on((D.find(D.sel)?.[1].use||D.use)===k))).join('')+'</div>':'')
   +'<h4>Storey</h4><div class="row">'+plan.levels.map((_,i)=>btn('storey',i,['Ground','First','Second'][i],on(i===D.storey))).join('')+btn('up','','+ Floor',plan.levels.length>=job.plot.storeys?'disabled':'')+(plan.levels.length>1?btn('off','','− Floor'):'')+'</div><div class="row">'+btn('undo','','Undo',D.undoable?'':'disabled')+btn('redo','','Redo',D.redoable?'':'disabled')+btn('free','',D.free?'Free hand':'Snaps to 25 cm',on(!D.free))+'</div>'
   +'<h4>Walls</h4>'+pick('wall',P.FINISH.wall)+(f.wall==='plaster'?pick('paint',P.PAINTS,()=>''):'')+'<h4>Roof</h4>'+pick('roof',P.FINISH.roof)+(f.roof==='sheet'?pick('tint',P.ROOFS,()=>''):'')+'<div class="row">'+(f.roof!=='flat'?btn('ridge','','Turn the ridge'):'')+btn('porch','','Veranda',on(!!plan.veranda))+'</div><h4>Floors</h4>'+pick('floor',P.FINISH.floor)+'<h4>Windows</h4>'+pick('glass',P.FINISH.glass)+'<h4>Start from</h4><div class="row">'+Object.entries({cottage:'Cottage',stay:'Homestay',shop:'Shop'}).map(([k,n])=>btn('starter',k,n)).join('')+btn('starter','blank','Empty sheet')+'</div>'
 }
 function info(){
  const s=D.sel&&D.find(D.sel),o=s?.[1],M=P.measure(D.plan);let h=''
  if(s)h+='<h4>'+({rooms:P.USES[o.use],walls:'Wall by hand',doors:'Door',windows:'Window',stairs:'Stairs',balconies:'Balcony'})[s[0]]+'</h4><div class="dims">'+(s[0]==='rooms'?num('w','Width',o.w)+num('d','Depth',o.d)+num('u','Across',o.u)+num('v','From the road',o.v):s[0]==='windows'?num('w','Width',o.w)+num('sill','Sill',o.sill??.9)+num('h','Height',o.h??1.2):s[0]==='doors'?num('w','Width',o.w):s[0]==='balconies'?num('w','Width',o.w)+num('d','Depth',o.d):s[0]==='stairs'?num('u','Across',o.u)+num('v','From the road',o.v):'')+'</div><div class="row">'+btn('twin','','Copy')+(['rooms','stairs','walls'].includes(s[0])?btn('turn','','Turn'):'')+btn('del','','Remove','class="end"')+'</div>'
  h+=bad.length?'<h4 class="bad">Not ready to build</h4><ol>'+bad.slice(0,7).map((f,i)=>'<li>'+btn('fault',i,esc(f.text))+'</li>').join('')+'</ol>':'<p class="good">This can be built.</p>'
  h+='<p>'+round(M.floors)+' m² of floor, '+round(M.foot)+' m² of the plot ('+round(M.foot/job.plot.area*100)+'%, up to '+round(job.plot.cover*100)+'%)</p>'
  h+=bad.length?'':costs?'<p><b>'+inr(costs.total)+'</b> about: goods '+inr(costs.goods)+', wages '+inr(costs.wages)+', '+costs.days+' days</p>':'<p>Reckoning the price…</p>';$('plInfo').innerHTML=h+'<div class="row">'+btn('open','',spin.open?'Close the roof':'Look inside',on(spin.open))+'</div>'
 }
 function tabs(){$('plTitle').textContent=job.title;$('plTabs').innerHTML=job.plans.map((p,i)=>btn('plan',i,esc(p.name),on(i===index))).join('')+(index>=job.plans.length?btn('plan',index,'New plan','class="on"'):job.plans.length<4?btn('plan',job.plans.length,'+ Another'):'')+btn('save','',JSON.stringify(D.plan)===saved&&index<job.plans.length?'Saved':'Save','class="main"')+btn('close','','Close')}
 function preview(){
  const c=$('plView');if(!c?.getContext)return;const W=c.width=c.clientWidth*min(2,window.devicePixelRatio||1)||320,H=c.height=c.clientHeight*min(2,window.devicePixelRatio||1)||240,plan=D.plan,g=job.plot.ground||(()=>0),b=P.bounds(plan);if(!b){paint(c.getContext('2d'),W,H,[],{...spin,ground:(u,v)=>g(u,v)-g(0,-1.6),plot:job.plot,at:[0,job.plot.d/2,1]});return}
  const X=stand(plan,g),F=spin.open?{...DONE,roof:0}:DONE,show=spin.open?{...plan,levels:plan.levels.slice(0,D.storey+1),balconies:plan.balconies.filter(q=>q.level<=D.storey),stairs:plan.stairs.filter(s=>s.level<=D.storey)}:plan;let B=[];try{B=house(show,F,{deep:(u,v)=>X.y0-g(u,v),rise:X.rise})}catch(e){console.error(e)}
  paint(c.getContext('2d'),W,H,B,{...spin,ground:(u,v)=>g(u,v)-X.y0,plot:job.plot,at:[(b.u0+b.u1)/2,(b.v0+b.v1)/2,plan.levels.length*1.4]})
 }
 function draw(light=false){if(!D)return;if(!light){bad=P.faults(D.plan,job.plot);costs=null;clearTimeout(costIn);if(!bad.length&&w.live)costIn=setTimeout(()=>{if(D&&!bad.length){costs=job.quote(D.plan);info()}},180)}if(!w.live)return;sheet();if(!light){tools();info();tabs();preview()}}
 const ACT={
  tool:k=>{D.tool=k},use:k=>{D.use=k},storey:i=>D.go(+i),up:()=>D.storeyUp(),off:()=>D.storeyOff(),undo:()=>D.undo(),redo:()=>D.redo(),free:()=>{D.free=!D.free},finish:a=>D.finish(...a.split('|')),ridge:()=>D.roofTurn(),porch:()=>D.porch(),twin:()=>D.twin(),turn:()=>D.turn(),del:()=>D.remove(),open:()=>{spin.open=!spin.open},
  starter:k=>D.load(k==='blank'?P.blank():P.settleOn(P.STARTERS[k](job.plot),job.plot)),fault:i=>{const f=bad[i];if(f){D.go(f.level);if(f.id)D.sel=f.id}},
  zoom:k=>{if(k==='fit')view={x:0,y:0,k:1};else view.k=max(1,min(6,view.k*(k==='in'?1.4:1/1.4)))},
  plan:i=>{i=+i;if(i===index)return;if(JSON.stringify(D.plan)!==saved&&D.plan.levels[0].rooms.length)save();index=i;D=createDrawing(job.plot,job.plans[i]||job.was);saved=JSON.stringify(D.plan);view={x:0,y:0,k:1}},
  save:()=>save(),close:()=>{if(D.plan.levels[0].rooms.length&&(JSON.stringify(D.plan)!==saved||index>=job.plans.length))save();close();return true}
 }
 function save(){if(D.plan.name==='New plan')D.name('Plan '+(index+1));if(job.plans.some((p,i)=>i!==index&&p.name===D.plan.name))D.name(D.plan.name.replace(/ \d+$/,'')+' '+(index+1));index=job.keep(D.plan,index);saved=JSON.stringify(D.plan)}
 function act(k,arg){if(!D||!ACT[k])return false;if(ACT[k](arg)!==true||D)draw();return true}
 const at=e=>{const r=$('plSheet').getBoundingClientRect(),B=box(),k=min(r.width/B.w,r.height/B.h);return [B.x+B.w/2+(e.clientX-r.left-r.width/2)/k,-(B.y+B.h/2+(e.clientY-r.top-r.height/2)/k),k]}
 if(w.live){const root=el()
  root.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled)act(b.dataset.act,b.dataset.arg)})
  root.addEventListener('change',e=>{const k=e.target.dataset?.dim;if(k&&D){D.size(k,parseFloat(String(e.target.value).replace(',','.')));draw()}})
  root.addEventListener('pointerdown',e=>{if(!D)return;if(e.target.closest('#plView')){drag={spin:[e.clientX,e.clientY,spin.turn,spin.tilt]};root.setPointerCapture?.(e.pointerId);return}if(!e.target.closest('#plSheet'))return;e.preventDefault();fingers.set(e.pointerId,[e.clientX,e.clientY]);const [u,v,k]=at(e)
   if(fingers.size===2){const q=[...fingers.values()];wide=hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);drag={pinch:view.k};D.release();return}D.press(u,v,e.pointerType==='touch'?18/k:9/k);drag=D.tool==='pick'&&!D.sel?{pan:[e.clientX,e.clientY,view.x,view.y,k]}:{pen:true};draw(D.tool==='pick')})
  root.addEventListener('pointermove',e=>{if(!D||!drag)return;if(drag.spin){spin.turn=drag.spin[2]+(e.clientX-drag.spin[0])*.01;spin.tilt=max(.08,min(1.45,drag.spin[3]+(e.clientY-drag.spin[1])*.007));preview();return}
   if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);if(drag.pinch){const q=[...fingers.values()];if(q.length===2){view.k=max(1,min(6,drag.pinch*hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])/wide));sheet()}return}if(drag.pan){view.x=drag.pan[2]-(e.clientX-drag.pan[0])/drag.pan[4];view.y=drag.pan[3]-(e.clientY-drag.pan[1])/drag.pan[4];sheet();return}const [u,v]=at(e);if(D.drag(u,v))sheet()})
  const up=e=>{fingers.delete(e.pointerId);if(!drag)return;const pen=drag.pen;if(!fingers.size)drag=null;if(pen&&D){D.release();draw()}};root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up)
  root.addEventListener('wheel',e=>{if(D&&e.target.closest('#plSheet')){e.preventDefault();view.k=max(1,min(6,view.k*(e.deltaY<0?1.15:1/1.15)));sheet()}},{passive:false})
  window.addEventListener('keydown',e=>{if(!D)return;e.stopPropagation();const typing=e.target.tagName==='INPUT';if(e.key==='Escape'){e.preventDefault();act('close')}else if(typing)return;else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act(e.shiftKey?'redo':'undo')}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();act('redo')}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();act('twin')}else if(e.key==='Delete'||e.key==='Backspace')act('del');else if(e.key.toLowerCase()==='r')act('turn')},true)
  window.addEventListener('resize',()=>{if(D)preview()})
 }
 return {open,close,act,draw,get on(){return !!D},get drawing(){return D},get faults(){return bad},get index(){return index},get costs(){return costs}}
}
