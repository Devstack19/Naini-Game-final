// The people of the town. Everyone has a body that really walks, an errand, company and a memory.
// Nobody is moved, added or taken away while the player can see them.
const {sin,cos,hypot,PI,abs,min,max,atan2,floor,ceil,random,exp}=Math,TAU=PI*2,clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,delta=(a,b)=>atan2(sin(b-a),cos(b-a)),pick=l=>l[random()*l.length|0]
export const LINES={
 greet:['Namaste!','Namaste ji.','Kaise ho?','Ram Ram ji.','Good morning ji!','First time in Nainital?'],
 bump:['Arre! Dekh ke chalo!','Oye, sambhal ke!','Careful, bhai!','Aankhen hain ya button?','Excuse me!'],
 angry:['Pagal ho kya?','I will call the police!','Bas karo, yaar!','Hato yahan se!'],
 dodge:['Oye! Dheere chalao!','Marega kya?!','Arre baap re!','Slow down, bhaiya!'],
 scared:['Bachao! Bachao!','Goli! Bhaago!','Police! Police bulao!','Hey Bhagwan!','Run!'],
 plead:['Please, mat maaro!','Lo, sab le lo!','Main kuch nahi karunga!','Please, bhaiya, no!'],
 gawk:['Kya hua? Kya hua?','Ambulance bulao, jaldi!','Koi paani laao!','Did you see that?','Someone call 112!'],
 chat:['Is baar thand zyada hai.','The lake was frozen white this morning.','Chai peete hain?','Bus late hai aaj phir.','Snow by New Year, dekh lena.','Mall Road pe bahut bheed hai.','Boating ka rate badh gaya.','Kal Snow View gaye the.','Momos wahan ke best hain.','Exams khatam, finally!','Cheena Peak is clear today.','Parking mili kya?','Arre wah, sach mein?','Haan haan, bilkul.','Let us walk to Mallital.'],
 photo:['Smile please!','Ek aur, ek aur!','Lake bhi aani chahiye.','Say cheese!'],
 buy:['Kitne ka hai?','Thoda kam karo bhaiya.','Ek plate dena.','Do chai, kam cheeni.','This one looks good.'],
 cold:['Bahut thand hai!','Baarish aa gayi, jaldi!','Umbrella hotel mein reh gaya.'],
 jacked:['Arre! Kya kar rahe ho?','Chhodo mujhe!','Bachao!','Please, gaadi mat lo!'],
 stolen:['Meri gaadi! Chor! Chor!','Oye! Gaadi wapas karo!','Police! Meri gaadi le gaya!'],
 road:['Oye! Beech sadak mein kya kar raha hai?','Hatna bhai!','Side please!','Time waste mat karo yaar!','Chalna hai ya nahi?'],
 snow:['Barf! Look, snow!','Photo lo, photo!','Dilli mein yeh kahan milta hai!']
}
export function createLife(w,size){
 const {floorY,obstacle,inside,roomAt,valid,near,at,wide}=w,walkers=[],cap=size
 let clock=0,edges=[],edgesAt=null,edgesIn=0,was=null,spawnIn=0,talkIn=2,bodies=0
 const net=()=>w.net(),me=()=>w.avatar(),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 for(let i=0;i<cap;i++)walkers.push({i,g:w.human(),x:0,z:0,y:0,h:0,v:0,on:false,mode:'walk',t:random()*TAU,hp:100,rag:null,rest:0,rising:0,panic:0,plan:[],stuck:0,pace:1.2,cool:0,bumps:0,errand:5,side:1})
 for(const p of walkers)p.g.visible=false
 // ---- where people can walk: beside the carriageway if there is room, else along its edge
 function lane(e){
  if(e.walk)return e.walk
  const {nodes}=net(),a=nodes[e.a],b=nodes[e.b],n=max(1,ceil(e.d/3)),ux=(b.x-a.x)/e.d,uz=(b.z-a.z)/e.d,W=e.w,tries=W>=2?[W+.8,W+.5,W+.15,W-.3,W-.7,W-1.15,W*.3]:[W*.45,W*.2,0]
  let gaps=0;const L=[-1,1].map(s=>Array.from({length:n+1},(_,i)=>{const cx=mix(a.x,b.x,i/n),cz=mix(a.z,b.z,i/n),y=floorY(cx,cz);for(const o of tries){const x=cx-uz*s*o,z=cz+ux*s*o;if(!valid(x,z)||inside(x,z)||obstacle(x,z,.36)||roomAt(x,z,1)||abs(floorY(x,z)-y)>.7)continue;return o}gaps++;return 0}))
  return e.walk={L,n,ux,uz,ok:gaps<=n*.7}
 }
 function spotOn(e,from,s,side,out){
  const {nodes}=net(),l=lane(e),a=nodes[e.a],b=nodes[e.b],u=clamp((from===e.a?s:e.d-s)/e.d),f=u*l.n,i=min(floor(f),l.n-1),o=mix(l.L[side>0?1:0][i],l.L[side>0?1:0][i+1],f-i)
  out.x=mix(a.x,b.x,u)-l.uz*side*o;out.z=mix(a.z,b.z,u)+l.ux*side*o;return out
 }
 const usable=e=>net().main.foot.has(e.a)&&lane(e).ok,other=(e,n)=>e.a===n?e.b:e.a
 const busy=(x,z)=>.12+min(1.6,w.density(x,z)*.10)+(w.market(x,z)?1.5:0)+(dist(near({x,z}),{x,z})<14?1.1:0)
 // The streets around the player, refreshed as they move.
 function survey(p){
  if(edgesAt&&dist(edgesAt,p)<18&&edgesIn>0)return;edgesAt={x:p.x,z:p.z};edgesIn=4;const {nodes}=net();edges=[]
  for(const e of net().edges){const a=nodes[e.a],b=nodes[e.b],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,d=hypot(mx-p.x,mz-p.z);if(d>150+e.d/2||!net().main.foot.has(e.a))continue;edges.push({e,m:{x:mx,z:mz},k:e.d*busy(mx,mz)*(d<55?1.5:d<90?.6:.22)})}
 }
 // How many people belong here now.
 function wanted(p){
  let homes=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)homes+=w.density(p.x+i*96,p.z+j*96)
  const h=w.hour(),day=h<5?.10:h<6.5?.3:h<8.5?.7:h<20.5?1:h<22?.6:h<23?.3:.12,sky={rain:.62,storm:.35,snow:.75,fog:.8,mist:.9}[w.weather()]??1
  return Math.round(cap*clamp(.14+homes*.018+(w.market(p.x,p.z)?.45:0)+(dist(near(p),p)<70?.5:0)+(w.sight(p)?.25:0))*day*sky*w.bustle(p,dist(near(p),p)<70)+cap*w.draw(p)*.3)
 }
 // ---- standing somewhere
 function put(p,x,z,h){p.x=x;p.z=z;p.y=floorY(x,z);p.h=h;p.v=0;p.on=true;p.g.visible=true;p.stuck=0;p.seenIn=0;w.park(p.g,x,z,h);p.g.userData.last_=null;if(p.g.actor)p.g.actor.reset?.()}
 function join(p,e,s,from,side){p.e=e;p.from=from;p.s=s;p.side=side;p.next=null;p.mode='walk'}
 function wake(p,fresh=false){ // start a new life on a street nearby
  const a=me();survey(a);let sum=0;for(const q of edges)sum+=q.k
  for(let k=0;k<24;k++){
   let r=random()*sum,q=null;for(q of edges)if((r-=q.k)<0)break
   if(!q||!usable(q.e))continue
   const s=random()*q.e.d,from=random()<.5?q.e.a:q.e.b,side=random()<.5?-1:1,o=spotOn(q.e,from,s,side,{}),d=dist(o,a);if(d<(fresh?5:16)||d>135||obstacle(o.x,o.z,.32)||w.vehicleAt(o.x,o.z,.4)||crowded(o,null,.8))continue
   if(!fresh&&d<118&&!w.hidden(o.x,o.z))continue
   Object.assign(p,{hp:100,rag:null,rest:0,rising:0,panic:0,bumps:0,plan:[],lead:null,mates:0,errand:3+random()*22,cool:0,role:p.post||null,foe:null,down:0,pace:mix(1.02,1.52,random()),act:null,met:0})
   const n=net().nodes,b=n[other(q.e,from)],c=n[from];put(p,o.x,o.z,atan2(b.x-c.x,c.z-b.z));join(p,q.e,s,from,side);if(fresh&&random()<.5)errand(p,true);else if(random()<.42)company(p);return true
  }
  return false
 }
 function crowded(o,but,r){for(const q of walkers)if(q!==but&&q.on&&abs(q.x-o.x)<r&&abs(q.z-o.z)<r)return true;return false}
 function rest(p){p.on=false;p.g.visible=false;p.plan=[];p.lead=null;p.act=null;if(p.seat){p.seat.by=null;p.seat=null}for(const q of walkers)if(q.lead===p)q.lead=null}
 // Couples, families and friends keep together.
 function company(p){
  let n=random()<.62?1:random()<.7?2:3;for(const q of walkers){if(!n)break;if(q.on||q.post||q.ward||q===p)continue;const o=beside(p,n);if(obstacle(o.x,o.z,.32)||roomAt(o.x,o.z,1))continue
   Object.assign(q,{hp:100,rag:null,rest:0,rising:0,panic:0,bumps:0,plan:[],errand:99,cool:0,down:0,act:null,met:0,pace:p.pace,lead:p,rank:n,mode:'walk'});put(q,o.x,o.z,p.h);q.e=p.e;q.from=p.from;q.s=p.s;q.side=p.side;q.next=null;p.mates=(p.mates||0)+1;n--}
 }
 const beside=(p,k)=>{const s=k===1?.74:k===2?-.74:0,b=k===3?.95:.06;return {x:p.x+cos(p.h)*s-sin(p.h)*b,z:p.z+sin(p.h)*s+cos(p.h)*b}}
 // ---- moving: turn towards the goal, walk the way you face, step round people and things
 const goal={x:0,z:0},step_={x:0,z:0}
 function walk(p,tx,tz,pace,dt,close=.12){
  let dx=tx-p.x,dz=tz-p.z,d=hypot(dx,dz);if(d<close){p.v=mix(p.v,0,1-exp(-dt*9));return true}
  dx/=d;dz/=d;let ax=dx,az=dz
  for(const q of walkers){if(q===p||!q.on||q.rag||q.lead===p||p.lead&&(q===p.lead||q.lead===p.lead))continue;const ux=p.x-q.x,uz=p.z-q.z,r=abs(ux)+abs(uz);if(r>2.2)continue;const l=hypot(ux,uz)||.01,front=-(ux*dx+uz*dz)/l;if(l<1.5){const k=(1.5-l)*(front>.2?.9:.35);ax+=ux/l*k*.6-uz/l*k*.55*(front>.2?1:0);az+=uz/l*k*.6+ux/l*k*.55*(front>.2?1:0)}}
  const a=me();if(!w.ride()&&p.foe!==a){const ux=p.x-a.x,uz=p.z-a.z,l=hypot(ux,uz)||.01,front=-(ux*dx+uz*dz)/l;if(l<1.7&&front>-.1){const k=(1.7-l)*1.1,s=ux*-dz+uz*dx>0?1:-1;ax+=-dz*k*s+ux/l*k*.4;az+=dx*k*s+uz/l*k*.4}}
  const want=atan2(ax,-az),turn=delta(p.h,want);p.h+=clamp(turn,-dt*(pace>2.5?8:5),dt*(pace>2.5?8:5))*min(1,abs(turn)*3+.25)
  const go=pace*clamp(cos(turn)*1.15,.06,1)*clamp(d/.55,.25,1);p.v+=(go-p.v)*(1-exp(-dt*(pace>2.5?6:5)))
  const sx=sin(p.h)*p.v*dt,sz=-cos(p.h)*p.v*dt
  if(free(p,p.x+sx,p.z+sz)){p.x+=sx;p.z+=sz;p.stuck=max(0,p.stuck-dt*2)}
  else if(free(p,p.x+sx,p.z)){p.x+=sx;p.stuck+=dt*.6;p.v*=.93}else if(free(p,p.x,p.z+sz)){p.z+=sz;p.stuck+=dt*.6;p.v*=.93}
  else{p.stuck+=dt;p.v*=.8;p.h+=dt*2.4*(p.i%2?1:-1)}
  return false
 }
 function free(p,x,z){
  if(!valid(x,z)||inside(x,z))return false;const y=floorY(x,z);if(abs(y-p.y)>.62)return false
  if(!p.indoor&&roomAt(x,z,0))return false
  if(obstacle(x,z,.27)&&!obstacle(p.x,p.z,.27))return false
  const v=w.vehicleAt(x,z,.24);return !v||hypot(x-v.position.x,z-v.position.z)>=dist(p,v.position)
 }
 // Along the street, choosing a way at each corner.
 function stroll(p,pace,dt){
  const n=net().nodes;if(!p.e){relocate(p);if(!p.e)return}
  const a=n[p.from],b=n[other(p.e,p.from)],ux=(b.x-a.x)/p.e.d,uz=(b.z-a.z)/p.e.d;p.s=clamp((p.x-a.x)*ux+(p.z-a.z)*uz,p.s-1.5,p.e.d)
  if(p.s>p.e.d-1.1){turnCorner(p);return stroll2(p,pace,dt)}
  return stroll2(p,pace,dt)
 }
 function stroll2(p,pace,dt){
  const ahead=pace>2.5?2.6:1.7,rest_=p.e.d-p.s;if(rest_>ahead)spotOn(p.e,p.from,p.s+ahead,p.side,goal);else{p.next??=choose(p);if(p.next)spotOn(p.next.e,p.next.from,min(ahead-rest_,p.next.e.d),p.next.side,goal);else spotOn(p.e,p.from,p.e.d,p.side,goal)}
  walk(p,goal.x,goal.z,pace,dt)
  if(p.stuck>.9&&p.stuck<9){p.stuck+=10;p.side*=-1;p.next=null}else if(p.stuck>11.6){p.stuck=0;p.from=other(p.e,p.from);p.s=p.e.d-p.s;p.next=null}
 }
 function choose(p){
  const node=other(p.e,p.from),outs=net().nodes[node].out.filter(e=>e!==p.e&&usable(e));if(!outs.length)return {e:p.e,from:node,side:p.side}
  const n=net().nodes,here=n[node],away=p.panic>0&&p.fear,k=outs.map(e=>{const q=n[other(e,node)],m={x:(here.x+q.x)/2,z:(here.z+q.z)/2};return away?max(.02,dist(q,p.fear)-dist(here,p.fear)+3):busy(m.x,m.z)*(e.w>=2?1.4:1)*(cos(delta(atan2(q.x-here.x,here.z-q.z),p.h))*.5+.75)});let r=random()*k.reduce((a,b)=>a+b,0),i=0;while(i<k.length-1&&(r-=k[i])>0)i++
  const e=outs[i],l=spotOn(e,node,min(2,e.d/2),-1,{}),r_=spotOn(e,node,min(2,e.d/2),1,{}),side=(dist(l,p)<dist(r_,p)?-1:1)*(random()<.1?-1:1);return {e,from:node,side}
 }
 function turnCorner(p){const q=p.next||choose(p);p.e=q.e;p.from=q.from;p.side=q.side;p.s=0;p.next=null}
 function relocate(p){const q=net().snap(p.x,p.z,'foot');if(!q||q.gap>60){p.e=null;return}const n=net().nodes,a=n[q.e.a],b=n[q.e.b],fwd=cos(delta(atan2(b.x-a.x,a.z-b.z),p.h))>=0;p.e=q.e;p.from=fwd?q.e.a:q.e.b;p.s=(fwd?q.t:1-q.t)*q.e.d;p.next=null;const l=spotOn(q.e,p.from,p.s,-1,{}),r=spotOn(q.e,p.from,p.s,1,{});p.side=dist(l,p)<dist(r,p)?-1:1}
 // ---- errands: a list of things to do, one after the other
 const face=(p,h,dt,k=5)=>{p.h+=clamp(delta(p.h,h),-dt*k,dt*k);p.v=mix(p.v,0,1-exp(-dt*9))},to=(p,q)=>atan2(q.x-p.x,p.z-q.z)
 function errand(p,now=false){
  p.errand=16+random()*34;const l=[],c=near(p),lake=dist(c,p)<13,wet=['rain','storm'].includes(w.weather())
  if(!kerb(p.x,p.z)){p.errand=2+random()*4;return}
  if(p.mates||p.lead)return p.lead?null:group(p,now)
  const shop=w.shops().filter(s=>s.open&&dist(s,p)<(now?26:15)&&(s.by||0)<2),seat=w.seats.filter(s=>!s.by&&dist(s,p)<(now?30:16)),front=w.fronts.filter(f=>dist(f,p)<(now?14:9))
  if(shop.length)l.push('shop','shop','shop');if(seat.length&&!wet)l.push('sit','sit');if(front.length)l.push('window','window');if(lake&&!wet)l.push('view','view');l.push('phone','text');if(!wet)l.push('chat','chat')
  const what=pick(l),end={go:'walk'}
  if(what==='shop'){const s=pick(shop),j=s.by||0;s.by=j+1;p.at=s;const side=j?.75:0;p.plan=[...(s.path||[]).map(q=>({x:q[0],z:q[1],in:true})),{x:s.x+cos(s.face)*side,z:s.z+sin(s.face)*side,in:!!s.path},{face:to({x:s.x,z:s.z},s.keeper),do:'buy',t:8+random()*16},{pay:s},...(s.path||[]).slice().reverse().map(q=>({x:q[0],z:q[1],in:true}))];if(now)jump(p,(s.path||[]).length+1)}
  else if(what==='sit'){const s=pick(seat);s.by=p;p.seat=s;p.plan=[{x:s.x+sin(s.a)*.62,z:s.z-cos(s.a)*.62},{face:s.a,t:.25},{sit:s,t:18+random()*60}];if(now)jump(p,2)}
  else if(what==='window'){const f=pick(front),u=(random()-.5)*max(0,f.len-1.4),x=f.x+cos(f.ang)*u+sin(f.ang)*1.25,z=f.z-sin(f.ang)*u+cos(f.ang)*1.25;if(!obstacle(x,z,.34)&&!roomAt(x,z,1)){p.plan=[{x,z},{face:atan2(-sin(f.ang),cos(f.ang)),do:random()<.4?'fold':'stand',t:5+random()*9}];if(now)jump(p,1)}}
  else if(what==='view'){const o=rail(c);if(o&&!crowded(o,p,.7)){p.plan=[{x:o.x,z:o.z},{face:o.a,do:random()<.35?'photo':random()<.5?'fold':'stand',t:9+random()*22}];if(now)jump(p,1)}}
  else if((what==='phone'||what==='text')&&!w.driveway?.(p.x,p.z))p.plan=[{do:what==='phone'?'phone':'text',t:7+random()*12}]
  else if(what==='chat'){const q=walkers.find(q=>q!==p&&q.on&&!q.lead&&!q.mates&&!q.post&&!q.plan.length&&q.mode==='walk'&&q.panic<=0&&dist(q,p)<9&&kerb(q.x,q.z)&&kerb((q.x+p.x)/2,(q.z+p.z)/2));if(q)meet([p,q],14+random()*26)}
  void end
 }
 function jump(p,i){const s=p.plan[i-1];if(s&&s.x!=null&&!crowded(s,p,.5)&&(s.in||!obstacle(s.x,s.z,.27))){p.indoor=!!s.in;put(p,s.x,s.z,p.plan[i]?.face??p.h);p.plan.splice(0,i)}}
 // The spot at the lake railing nearest to a point of the shore road.
 function rail(c){for(const s of [1,-1]){let last=null;for(let o=wide(c.s)+.4;o<wide(c.s)+9;o+=.35){const x=c.x+cos(c.a)*s*o,z=c.z+sin(c.a)*s*o;if(inside(x,z)||obstacle(x,z,.3)){if(!last)break;for(let k=0;k<9;k++)if(inside(x+cos(c.a)*s*k*.5,z+sin(c.a)*s*k*.5))return {...last,a:atan2(cos(c.a)*s,-sin(c.a)*s)};break}last={x,z}}}return null}
 function meet(list,t){const cx=list.reduce((a,p)=>a+p.x,0)/list.length,cz=list.reduce((a,p)=>a+p.z,0)/list.length,r=list.length>2?.78:.56,talk={list,t,turn:0,next:1};list.forEach((p,i)=>{const a=atan2(p.x-cx,cz-p.z)+(list.length>2?0:0)+i*.01,x=cx+sin(a)*r,z=cz-cos(a)*r;p.plan=[{x,z,soft:true},{meet:talk,c:{x:cx,z:cz},t}]})}
 function group(p,now){const all=[p,...walkers.filter(q=>q.lead===p&&q.on)];if(all.length<2){p.mates=0;return}
  const c=near(p),o=dist(c,p)<13&&rail(c);if(o&&random()<.55&&!crowded(o,p,1.1)){ // a picture by the lake
   const shy=all[all.length-1],posers=all.slice(0,-1),t=12+random()*12;posers.forEach((q,i)=>{const u=(i-(posers.length-1)/2)*.62;q.plan=[{x:o.x+cos(o.a)*u,z:o.z+sin(o.a)*u},{face:o.a+PI,do:i%2?'stand':'greet',t}]});shy.plan=[{x:o.x-sin(o.a)*2.3,z:o.z+cos(o.a)*2.3},{face:o.a,do:'photo',t,say:'photo'}];return}
  meet(all,14+random()*24);void now}
 // One step of the plan.
 function follow(p,dt){
  const s=p.plan[0];p.clip=null;p.sit=null;if(s.t0==null){s.t0=clock;p.stuck=0;if(s.say)w.say(p,pick(LINES[s.say]))}
  if(s.x!=null){p.indoor=!!s.in||!!roomAt(p.x,p.z,1);if(walk(p,s.x,s.z,s.pace||p.pace,dt,s.close||.16)||s.soft&&dist(p,s)<.3||clock-s.t0>14||p.stuck>2.5){if((clock-s.t0>14||p.stuck>2.5)&&dist(p,s)>1){finish(p);return}p.plan.shift()}}
  else if(s.sit){const q=s.sit;p.sit=q;p.v=0;const k=min(1,(clock-s.t0)*1.6);p.h+=delta(p.h,q.a)*min(1,dt*8);p.x=mix(p.x,q.x,k*.2);p.z=mix(p.z,q.z,k*.2);if(clock-s.t0>s.t){p.plan.shift();q.by=null;p.seat=null;const x=q.x+sin(q.a)*.62,z=q.z-cos(q.a)*.62;p.x=x;p.z=z}}
  else if(s.meet){const m=s.meet,t=clock-s.t0;m.list=m.list.filter(q=>q.on&&q.plan[0]?.meet===m||q===p);const others=m.list.filter(q=>q!==p);if(!others.length&&t>3||t>s.t){p.plan.shift();return}
   m.clock=(m.clock??0)+dt/m.list.length;if(m.clock>m.next){m.turn=(m.turn+1+(random()*max(1,m.list.length-1)|0))%m.list.length;m.next=m.clock+2.2+random()*3;const q=m.list[m.turn];if(q&&random()<.45)w.say(q,pick(LINES.chat))}
   const who=m.list[m.turn];p.talking=who===p;p.look=who!==p?who:others[0];face(p,to(p,s.c),dt)}
  else if(s.pay){const k=s.pay;k.by=max(0,(k.by||1)-1);p.at=null;p.clip='use';p.plan.shift();w.sold?.(k,p)}
  else{if(s.face!=null)face(p,s.face,dt);else p.v=mix(p.v,0,1-exp(-dt*9));p.clip=s.do||null;if(s.do==='buy'&&!s.said&&clock-s.t0>1.5){s.said=1;if(random()<.6)w.say(p,pick(LINES.buy))}if(clock-s.t0>s.t)p.plan.shift()}
  if(!p.plan.length)finish(p)
 }
 function finish(p){if(p.seat){p.seat.by=null;p.seat=null}if(p.at){p.at.by=max(0,(p.at.by||1)-1);p.at=null}p.plan=[];p.indoor=!!roomAt(p.x,p.z,1);p.sit=p.clip=null;p.talking=false;p.look=null;if(!p.lead)relocate(p)}
 // ---- reactions
 // Something frightening happened at a point. shot, crash, body, siren
 function alarm(x,z,kind,by=null){
  const R={shot:75,crash:26,body:22,steal:20}[kind]||20;let brave=0
  for(const p of walkers){if(!p.on||p.rag||p.hp<=0||p.role==='police')continue;const d=hypot(p.x-x,p.z-z);if(d>R)continue
   if(kind==='shot'){scare(p,{x,z},9+random()*8,d<14&&random()<.3);if(d<40&&random()<.25)w.say(p,pick(LINES.scared))}
   else if(kind==='steal'){p.look=by;if(d<9&&random()<.5)scare(p,{x,z},4+random()*4);else p.watch=3}
   else if(p.panic<=0&&brave<4&&d>1.6&&random()<.6){brave++;finish(p);const a=atan2(p.x-x,z-p.z)+(random()-.5)*.8,r=2.1+random()*1.3,qx=x+sin(a)*r,qz=z-cos(a)*r;if(!obstacle(qx,qz,.3)){p.plan=[{x:qx,z:qz,pace:2.2,close:.4},{face:atan2(x-qx,qz-z),do:brave===2?'phone':brave===3?'photo':'listen',t:9+random()*12}];if(random()<.6)w.say(p,pick(LINES.gawk),2.6,random()*2)}}
  }
 }
 function scare(p,from,t,cower=false){if(p.role==='police'||p.hp<=0)return;finish(p);if(p.lead){p.lead=null}p.fear={x:from.x,z:from.z};p.panic=max(p.panic,t);p.cower=cower?3+random()*5:0;p.act=null
  if(p.e){const n=net().nodes,b=n[other(p.e,p.from)],a=n[p.from];if(dist(b,from)<dist(a,from)&&dist(b,from)<dist(p,from)+20){p.from=other(p.e,p.from);p.s=p.e.d-p.s;p.next=null}}}
 // Knocked down by a car, a bullet or a fist.
 function strike(p,vx,vz,harm,spin=2,lift=1.2){finish(p);p.hp-=harm;p.rag=w.fall(p.g,vx,vz,lift,spin);p.rest=p.hp>0?3.4+random()*2:0;p.down=0;p.lead=null;p.fear={...me()};if(!p.told){p.told=true;alarm(p.x,p.z,'body')}}
 // Somebody sounds the horn at them: off the road, please.
 function aside(p,g){if(p.dodge>0||p.sit)return;const h=g.face,c=cos(h),s=sin(h),k=(p.x-g.position.x)*c+(p.z-g.position.z)*s-(g.o||0)*0>-.25?1:-1;p.dodge=.75;p.dx=c*k;p.dz=s*k;p.slow=.55;p.cool=1;if(p.plan.length&&!kerb(p.x,p.z))finish(p);p.look={x:g.position.x,z:g.position.z};p.watch=1.5}
 const kerb=(x,z)=>{const r=w.roadAt(x,z);return !r.segment||r.segment.w<2||r.gap>.3}
 // Hands up when a gun points at them.
 function threatened(p,t=1.2){if(p.role==='police'||p.rag)return;if(p.hold==null||p.hold<=0){if(random()<.6)w.say(p,pick(LINES.plead));p.nerve=1.2+random()*2.5}p.hold=t;p.fear={...me()}}
 // ---- a step in the life of everyone
 function update(dt){
  clock+=dt;edgesIn-=dt;spawnIn-=dt;talkIn-=dt;const a=me();if(!net())return
  // After a cut to another place the town is already going about its day.
  if(!was||dist(was,a)>40){survey(a);for(const p of walkers)if(p.on&&dist(p,a)>90)rest(p);const n=wanted(a);for(let k=0;k<cap*2&&count()<n;k++){const p=walkers.find(p=>!p.on&&!p.post&&!p.ward);if(!p)break;wake(p,true)}}
  was={x:a.x,z:a.z}
  if(spawnIn<=0){spawnIn=.22;const n=wanted(a),c=count();if(c<n){const p=walkers.find(p=>!p.on&&!p.post&&!p.ward);if(p)wake(p)}
   for(const p of walkers){if(!p.on||p.post)continue;const d=dist(p,a);if(d>165||c>n&&d>45&&!p.rag&&w.hidden(p.x,p.z)&&(p.hp>0||p.down>90)&&(p.seenIn+=.22)>2.5)rest(p);else if(d<45)p.seenIn=0}}
  for(const p of walkers){if(!p.on)continue;live(p,dt,a);show(p,dt)}
 }
 const count=()=>{let n=0;for(const p of walkers)if(p.on&&!p.post)n++;return n}
 // Somebody with a job of their own, steered from outside.
 function enlist(g,role){const p={i:walkers.length,g,x:0,z:0,y:0,h:0,v:0,on:false,mode:'walk',t:random()*TAU,hp:100,rag:null,rest:0,rising:0,panic:0,plan:[],stuck:0,pace:1.3,cool:0,bumps:0,errand:1e9,side:1,role,post:true};g.visible=false;walkers.push(p);return p}
 function live(p,dt,a){
  p.talking=p.plan[0]?.meet?p.talking:false;p.cool-=dt;if(p.watch>0)p.watch-=dt
  if(p.rag){p.down+=dt;p.rest-=dt;if(p.rag.step)p.rag.step();const r=p.g.actor?.rag;if(p.hp>0&&(p.rest<=0||r?.calm>.7&&p.rest<2.2)){p.rag.release();p.rag=null;p.rising=1.65;p.x=p.g.position.x;p.z=p.g.position.z;p.y=floorY(p.x,p.z);p.h=-p.g.rotation.y;p.v=0;p.told=false;p.panic=p.role==='police'?0:9}else{p.x=p.g.position.x;p.z=p.g.position.z}return}
  if(p.hp<=0)return
  if(p.rising>0){p.rising-=dt;if(p.rising<=0&&!p.role)relocate(p);return}
  if(p.brain&&p.brain(p,dt,a))return
  const d=dist(p,a),ride=w.ride()
  // A vehicle bearing down: jump aside.
  if(p.dodge>0){p.dodge-=dt;const f=3.6*(p.slow||1),x=p.x+p.dx*f*dt,z=p.z+p.dz*f*dt;if(p.shove||free(p,x,z)){p.x=x;p.z=z}if(p.dodge<=0){p.shove=false;p.slow=0;if(!p.plan.length&&!p.lead)relocate(p)}return}
  if((p.i+(clock*60|0))%8===0&&!p.sit&&!p.indoor){const v=w.vehicleAt(p.x,p.z,.12);if(v){const a=-v.rotation.y,c=cos(a),s=sin(a),k=(p.x-v.position.x)*c+(p.z-v.position.z)*s>0?1:-1;p.dodge=.3;p.slow=.7;p.dx=c*k;p.dz=s*k;p.shove=true;return}}
  if(p.cool<=0)for(const v of w.moving()){const dx=p.x-v.x,dz=p.z-v.z,D=hypot(dx,dz);if(D>15||v.speed<3)continue;const f=dx*v.ux+dz*v.uz,s=dx*-v.uz+dz*v.ux;if(f<.5||f/v.speed>1.15||abs(s)>1.45)continue;const k=s>=0?1:-1;p.dodge=.42;p.dx=-v.uz*k;p.dz=v.ux*k;p.cool=1.6;p.clip=null;if(p.plan.length&&!p.sit)finish(p);if(random()<.7)w.say(p,pick(LINES.dodge));return}
  // A car creeping up on somebody who stands and looks at a screen: a step to the side is enough.
  if(p.cool<=0&&p.v<.4&&!p.sit&&!p.indoor)for(const v of w.moving()){const dx=p.x-v.x,dz=p.z-v.z,f=dx*v.ux+dz*v.uz,s=dx*-v.uz+dz*v.ux;if(v.speed<.5||v.speed>=3||f<.3||f>5||abs(s)>1.3)continue;const k=s>=0?1:-1;p.dodge=.8;p.slow=.6;p.dx=-v.uz*k;p.dz=v.ux*k;p.cool=.9;if(p.plan.length)finish(p);return}
  if(p.hold>0){p.hold-=dt;p.nerve-=dt;face(p,to(p,a),dt,7);p.look=a;if(p.nerve<0){p.hold=0;scare(p,a,10)}return}
  if(p.panic>0){p.panic-=dt;if(p.cower>0){p.cower-=dt;p.v=mix(p.v,0,1-exp(-dt*8));if(p.cower<=0&&p.fear&&dist(p,p.fear)<20)p.panic=8;return}p.look=null;if(p.panic<=0){p.fear=null;p.errand=8}else return stroll(p,p.panic>1.5?4.6+(p.i%5)*.22:2.4,dt)}
  // Brushing past the player.
  if(!ride&&d<.62&&p.cool<=0&&!p.sit){p.cool=2.6;p.bumps++;const k=(.66-d)*.8,ux=(p.x-a.x)/(d||1),uz=(p.z-a.z)/(d||1);if(free(p,p.x+ux*k,p.z+uz*k)){p.x+=ux*k;p.z+=uz*k}p.nudge=true;p.watch=2;p.look=a;w.say(p,pick(p.bumps>2?LINES.angry:LINES.bump));if(p.bumps>3)scare(p,a,5)}
  else if(!ride&&d<2.6&&p.cool<=0&&!p.met&&!p.talking&&random()<dt*.35){p.met=1;p.cool=4;p.look=a;p.watch=2.5;w.say(p,pick(LINES.greet));p.wave=true}
  if(p.watch<=0&&!p.plan.length)p.look=null
  if(p.plan.length)return follow(p,dt)
  if(p.lead){const q=p.lead;if(!q.on||q.rag||q.panic>0||dist(p,q)>16){p.lead=null;relocate(p)}else{if(q.plan.length&&q.v<.2&&dist(p,q)<1.7){p.v=mix(p.v,0,1-exp(-dt*8));p.look=q;return}const o=beside(q,p.rank),D=dist(o,p);walk(p,o.x+sin(q.h)*.5*min(1,q.v),o.z-cos(q.h)*.5*min(1,q.v),clamp(q.v+(D-.4)*1.1,.35,3),dt,.3);if(D<.7&&q.v>.5)p.h+=delta(p.h,q.h)*min(1,dt*3);if(p.stuck>4){p.lead=null;relocate(p)}return}}
  if((p.errand-=dt)<0)errand(p)
  const wet=['rain','storm'].includes(w.weather());stroll(p,wet?p.pace*1.45:p.pace,dt)
  if(talkIn<=0&&d<16&&(p.mates||wet)){talkIn=3+random()*4;w.say(p,pick(wet?LINES.cold:w.weather()==='snow'?LINES.snow:LINES.chat))}
 }
 function show(p,dt){
  if(p.rag)return
  const y=floorY(p.x,p.z);p.y=abs(y-p.y)>1.2?y:mix(p.y,y,1-exp(-dt*16));const g=p.g;p.t+=dt*(p.v>2.5?10.4:5.7)
  if(p.lift>0)p.lift=max(0,p.lift-dt*1.1);g.position.set(p.x,p.sit?p.sit.y:p.y+(p.lift||0),p.z);if(!(p.rising>0))g.rotation.set(0,-p.h,0)
  g.pose(p.t,p.v>2.5?1:p.v>.1?.51:.02,false,false,false);w.act?.(p)
 }
 // ---- keeping people between visits
 const dump=()=>walkers.filter(p=>p.on&&!p.post&&dist(p,me())<120).slice(0,30).map(p=>[p.i,+p.x.toFixed(1),+p.z.toFixed(1),+p.h.toFixed(2),max(0,Math.round(p.hp)),p.sit?w.seats.indexOf(p.sit):-1])
 function load(list){for(const p of walkers)if(p.on&&!p.post)rest(p);was={...me()};survey(me());for(const [i,x,z,h,hp,seat] of list||[]){const p=walkers[i];if(!p||p.post||p.ward||hp<=0||!valid(x,z))continue;Object.assign(p,{hp,rag:null,rest:0,rising:0,panic:0,plan:[],lead:null,mates:0,errand:4+random()*20,cool:0,act:null,down:0,met:0});const s=w.seats[seat];if(s&&!s.by){s.by=p;p.seat=s;put(p,s.x,s.z,s.a);p.plan=[{sit:s,t:10+random()*40}];relocate(p)}else if(!obstacle(x,z,.27)){put(p,x,z,h);relocate(p)}}}
 // The nearest person someone could speak to, or hit.
 function closest(x,z,r,ok=()=>true){let best=null;for(const p of walkers)if(p.on&&!p.rag&&p.hp>0&&ok(p)){const d=hypot(p.x-x,p.z-z);if(d<r){r=d;best=p}}return best}
 function reserve(role){const p=walkers.find(p=>!p.on&&!p.ward)||walkers.filter(p=>!p.role&&!p.ward&&!p.rag&&w.hidden(p.x,p.z)).sort((a,b)=>dist(b,me())-dist(a,me()))[0];if(!p)return null;if(p.on)rest(p);p.role=role;return p}
 return {folk:walkers,update,alarm,scare,strike,threatened,walk,face,free,put,rest,relocate,stroll,dump,load,closest,finish,aside,enlist,reserve,count,wanted,reset(){was=null},get clock(){return clock}}
}
