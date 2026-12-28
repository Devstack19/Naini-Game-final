
// A bot plays the story through the same step(), collisions, dialogue and driving as a player.
const verify=require('assert/strict')
let ticks=0,bumps=0,waited=0
audio=()=>{} // no sound device in CPU checks
const S=()=>game.S,wrapA=a=>atan2(sin(a),cos(a))
const press=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})}
function talkThrough(choice=0){let n=0;while(game.talk&&n++<20)press(game.talk.choices&&game.talk.i===game.talk.lines.length-1?'Digit'+(choice+1):'KeyE')}
function one(){step(1/60);if(++ticks%6===0)render()}
// Way round whatever stands between the walker and the guide line, found on a half-metre grid.
function detour(to,h=.6,n=61,R=.36){
 const o=n>>1,ax=avatar.x,az=avatar.z,free=(i,j)=>{const x=ax+(i-o)*h,z=az+(j-o)*h;if(obstacle(x,z,R)||inside(x,z))return false;const v=vehicleAt(x,z,.4);return !v||hypot(x-ax,z-az)<.8&&hypot(x-v.position.x,z-v.position.z)>dist(avatar,v.position)},seen=new Int32Array(n*n).fill(-1),q=[o*n+o];seen[q[0]]=q[0]
 let best=q[0],d=1e9
 for(let k=0;k<q.length;k++){const c=q[k],i=c%n,j=c/n|0,e=hypot(ax+(i-o)*h-to.x,az+(j-o)*h-to.z);if(e<d){d=e;best=c}if(e<h+.1)break
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,m=v*n+u;if(u<0||v<0||u>=n||v>=n||seen[m]>=0||!free(u,v)||h>.6&&!free(i+a/2,j+b/2)||a&&b&&(!free(u,j)||!free(i,v)))continue;seen[m]=c;q.push(m)}}
 const path=[];for(let c=best;c!==seen[c];c=seen[c])path.unshift({x:ax+(c%n-o)*h,z:az+((c/n|0)-o)*h});return path
}
// Steer along the same guidance the HUD arrow shows.
function travelTo(done,label,limit=420,onFoot=false){
 let again=false,held=-99,tries=0,jam=null,way=[],crash=ride?.userData.integrity,stuck=0,last={...avatar},back=0,mark=ticks
 while(!done()){
  verify((ticks-mark)/60<limit,label+' took too long at '+[avatar.x,avatar.z].map(Math.round))
  // A failed job is tried again from its checkpoint, and a rider who has come off gets back on.
  if(game.talking&&S().active?.failed){press('Digit1');again=true;one();continue}
  if(!ride&&(game.target()?.note||again&&game.story.goal()?.type==='enter')&&vehicles.slice(0,2).includes(nearby())&&ticks%30===0)changeRide()
  let l=game.lead(ride?7:16);if(!l){joy.x=joy.y=fire.x=fire.y=0;one();continue}
  // Keep to the left lane, as the traffic does.
 let aim=l.next,wide=roadAt(avatar.x,avatar.z).segment?.w??3,keep=min(1.35,max(.5,wide-1.35)),q=ride&&l.left>25?keep:0,dir=atan2(aim.x-avatar.x,avatar.z-aim.z)
 // Pass anything solid in the lane, as a driver would.
 if(q){let far=min(13,hypot(aim.x-avatar.x,aim.z-avatar.z)+3),clear=o=>{for(let t=2.6;t<far;t+=1.1){let k=min(1,t/6),a=avatar.x+sin(dir)*t-cos(dir)*o*k,b=avatar.z-cos(dir)*t-sin(dir)*o*k;let v=vehicleAt(a,b,1,ride);if(obstacle(a,b,1.05,true)||inside(a,b)||vehicles.includes(v)||t<9&&crowd.some(n=>n.on&&n.hp>0&&!n.rag&&hypot(n.x-a,n.z-b)<1.3))return false}return true};q=[keep,.5,-.5,-1.6,2.4,-2.8].filter(o=>wide>2.5||abs(o)<wide-.9).find(clear)??keep}
 let want=atan2(aim.x-cos(dir)*q-avatar.x,avatar.z-aim.z+sin(dir)*q)
  if(ride){
   // Read the road ahead: a bend of radius r can be taken at sqrt(grip * r), and braking has to start before it.
   let turn=wrapA(want-heading),ahead=[avatar,...[4,8,12,16,20,25,30].map(d=>game.lead(d).next)],dirs=ahead.slice(1).map((p,i)=>hypot(p.x-ahead[i].x,p.z-ahead[i].z)>.6?atan2(p.x-ahead[i].x,ahead[i].z-p.z):null),pace=l.left<7?0:min(13,5+l.left/4.5)
   dirs.forEach((d,i)=>{if(i&&d!=null&&dirs[i-1]!=null){let k=abs(wrapA(d-dirs[i-1]))/4.2,v=sqrt(4.2*game.grip/max(k,.01));pace=min(pace,sqrt(max(3.4,v)**2+2*3.6*max(0,i*4-5)))}})
   if(abs(turn)>.5)pace=min(pace,5);if(abs(turn)>1.1)pace=min(pace,3.2)
   let goal=pace/21
   // Brake for a vehicle ahead, as any driver would.
   const slim=ride.userData.bike;for(let t=slim?1.6:3.4;t<6+speed*1.1;t+=1.2)if(vehicleAt(avatar.x+sin(heading)*t,avatar.z-cos(heading)*t,slim?.4:.9,ride)){goal=0;held=ticks}
   if(back>0){back--;joy.x=-Math.sign(turn)*.8;fire.y=-.8;// Look behind: stop short of a wall.
    if(tries<3&&(slim?[1.2,1.8]:[2.3,3.2]).some(t=>obstacle(avatar.x-sin(heading)*t,avatar.z+cos(heading)*t,slim?.4:.95,true)||vehicleAt(avatar.x-sin(heading)*t,avatar.z+cos(heading)*t,slim?.3:.9,ride)))back=0;// Never back over anybody.
    for(const n of crowd)if(n.on&&n.hp>0&&!n.rag){const x=n.x-avatar.x,z=n.z-avatar.z,f=z*cos(heading)-x*sin(heading);if(f>0&&f<5&&abs(x*cos(heading)+z*sin(heading))<1.4)back=0}if(!back)fire.y=speed<-.3?.6:0}
   else{joy.x=clamp(turn*2.1,-1,1);let over=speed-goal*21;{let near_=false;for(const n of crowd)if(n.on&&n.hp>0&&!n.rag){const x=n.x-avatar.x,z=n.z-avatar.z,f=x*sin(heading)-z*cos(heading),o=x*cos(heading)+z*sin(heading);if(f>0&&f<4.5+speed*1.3&&abs(o)<1.5)near_=true}
    // Wait for people to cross. If somebody simply stands there, creep past them.
    waited=near_?waited+1:max(0,waited-3);if(near_){if(waited%60===30)press('KeyH');goal=waited<200?0:min(goal,.07);held=ticks}}over=speed-goal*21;fire.y=over>1.2?-min(1,over*.22):over>0?0:min(1,.22-over*.55+max(0,ride.rotation.x)*1.4)}
  }else{while(way.length&&hypot(way[0].x-avatar.x,way[0].z-avatar.z)<.45)way.shift();yaw=way.length?atan2(way[0].x-avatar.x,avatar.z-way[0].z):want;joy.x=0;joy.y=1}
  one()
  if(ride&&ride.userData.integrity<crash)back=70+50*((++bumps)%3)
  crash=ride?.userData.integrity
  if(ticks%60===0){if(dist(last,avatar)<.6&&(!ride||l.left>7))stuck+=ride&&ticks-held<60?.2:1;else stuck=0;last={...avatar};if(!ride&&stuck){// Held at the same spot again: look much further round.
   const same=jam&&dist(jam,avatar)<4;tries=same?tries+1:0;jam={...avatar};way=tries>2?detour(l.next,.7,181,.4):detour(l.next);stuck=0;// Pressed against a car: step clear of it first.
   const v=vehicleAt(avatar.x,avatar.z,.45);if(v){const d=dist(v.position,avatar)||1;way.unshift({x:avatar.x+(avatar.x-v.position.x)/d*.9,z:avatar.z+(avatar.z-v.position.z)/d*.9})}}if(stuck>1&&back<=0){tries=jam&&dist(jam,avatar)<9?tries+1:1;jam={...avatar};back=70*min(4,tries)}}
  // Somebody who stands where no car can reach is walked to.
  if(ride&&onFoot&&tries>2&&l.left<16&&speed<1.2)dismount()
  if(game.talk&&!S().active?.failed)break
 }
 joy.x=joy.y=fire.x=fire.y=0
}
const objective=()=>S().active?.step
const $act=()=>{let t=game.lead();return t&&t.left<2.4}
function walkAct(label){const n=S().active?.step,id=S().active?.id;travelTo(()=>!!$act(),label,420,true);for(let i=0;i<4&&S().active?.id===id&&S().active?.step===n&&!game.talking;i++){press('KeyE');for(let k=0;k<20;k++)one()}}
function stage(label){console.log('  '+label.padEnd(34)+(ticks/60|0)+' s played  ₹'+S().money+'  hp '+(health|0))}
function dismount(){for(let i=0;i<600&&ride;i++){joy.x=0;fire.y=speed>.4?-1:0;one();if(speed<1&&i>20)changeRide()}fire.y=0;one();verify(!ride,'can get out')}
// The last few metres, straight to a point and round anything in the way.
const step_=(to,l,near_=.5)=>{let n=0,way=[],was=null;while(hypot(to[0]-avatar.x,to[1]-avatar.z)>near_){verify(n++<1800,l+' stuck');if(n%30===0){if(was&&dist(was,avatar)<.2)way=detour({x:to[0],z:to[1]},.25,97,.4);was={...avatar}}while(way.length&&dist(way[0],avatar)<.3)way.shift();const q=way[0]||{x:to[0],z:to[1]};yaw=atan2(q.x-avatar.x,avatar.z-q.z);joy.y=.6;one()}joy.y=0;one()}
const goTo=(p,label,limit)=>{waypoint={x:p.x,z:p.z};travelTo(()=>!waypoint||dist(avatar,p)<(ride?9:5),label,limit);waypoint=null}
const meet=(id,choice=0)=>{const p=game.people.find(p=>p.id===id);goTo(p,id);step_([p.x,p.z],id,2.4);press('KeyE');verify(game.talk,id+' answers');talkThrough(choice)}
const getIn=v=>{goTo(v.position,'the vehicle');const p=v.position,a=-v.rotation.y;for(const e of [1,-1]){if(ride)break;try{step_([p.x+cos(a)*e*1.5,p.z+sin(a)*e*1.5],'the door',.6)}catch(x){continue}if(nearby()===v)changeRide()}one();verify(ride===v,'gets in')}
