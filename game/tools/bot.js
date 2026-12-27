
// A bot plays the story through the same step(), collisions, dialogue and driving as a player.
const verify=require('assert/strict')
let ticks=0,bumps=0
audio=()=>{} // no sound device in CPU checks
const S=()=>game.S,wrapA=a=>atan2(sin(a),cos(a))
const press=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})}
function talkThrough(choice=0){let n=0;while(game.talk&&n++<20)press(game.talk.choices&&game.talk.i===game.talk.lines.length-1?'Digit'+(choice+1):'KeyE')}
function one(){step(1/60);if(++ticks%6===0)render()}
// Way round whatever stands between the walker and the guide line, found on a half-metre grid.
function detour(to,h=.6,n=61,R=.36){
 const o=n>>1,ax=avatar.x,az=avatar.z,free=(i,j)=>{const x=ax+(i-o)*h,z=az+(j-o)*h;return !obstacle(x,z,R)&&!inside(x,z)&&!vehicleAt(x,z,.4)},seen=new Int32Array(n*n).fill(-1),q=[o*n+o];seen[q[0]]=q[0]
 let best=q[0],d=1e9
 for(let k=0;k<q.length;k++){const c=q[k],i=c%n,j=c/n|0,e=hypot(ax+(i-o)*h-to.x,az+(j-o)*h-to.z);if(e<d){d=e;best=c}if(e<h+.1)break
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,m=v*n+u;if(u<0||v<0||u>=n||v>=n||seen[m]>=0||!free(u,v)||a&&b&&(!free(u,j)||!free(i,v)))continue;seen[m]=c;q.push(m)}}
 const path=[];for(let c=best;c!==seen[c];c=seen[c])path.unshift({x:ax+(c%n-o)*h,z:az+((c/n|0)-o)*h});return path
}
// Steer along the same guidance the HUD arrow shows.
function travelTo(done,label,limit=420){
 let way=[],crash=ride?.userData.integrity,stuck=0,last={...avatar},back=0,mark=ticks
 while(!done()){
  verify((ticks-mark)/60<limit,label+' took too long at '+[avatar.x,avatar.z].map(Math.round))
  // A failed job is tried again from its checkpoint, and a rider who has come off gets back on.
  if(game.talking&&S().active?.failed){press('Digit1');one();continue}
  if(!ride&&game.target()?.note&&vehicles.slice(0,2).includes(nearby())&&ticks%30===0)changeRide()
  let l=game.lead(ride?7:16);if(!l){one();continue}
  // Keep to the left lane, as the traffic does.
 let aim=l.next,q=ride&&l.left>25?1.35:0,dir=atan2(aim.x-avatar.x,avatar.z-aim.z)
 // Pass anything solid in the lane, as a driver would.
 if(q){let far=min(13,hypot(aim.x-avatar.x,aim.z-avatar.z)+3),clear=o=>{for(let t=2.6;t<far;t+=1.1){let k=min(1,t/6),a=avatar.x+sin(dir)*t-cos(dir)*o*k,b=avatar.z-cos(dir)*t-sin(dir)*o*k;let v=vehicleAt(a,b,1,ride);if(obstacle(a,b,1.05,true)||inside(a,b)||vehicles.includes(v))return false}return true};q=[1.35,.5,-.5,-1.6,2.4,-2.8].find(clear)??1.35}
 let want=atan2(aim.x-cos(dir)*q-avatar.x,avatar.z-aim.z+sin(dir)*q)
  if(ride){
   // Read the road ahead: a bend of radius r can be taken at sqrt(grip * r), and braking has to start before it.
   let turn=wrapA(want-heading),ahead=[avatar,...[4,8,12,16,20,25,30].map(d=>game.lead(d).next)],dirs=ahead.slice(1).map((p,i)=>hypot(p.x-ahead[i].x,p.z-ahead[i].z)>.6?atan2(p.x-ahead[i].x,ahead[i].z-p.z):null),pace=l.left<7?0:min(13,5+l.left/4.5)
   dirs.forEach((d,i)=>{if(i&&d!=null&&dirs[i-1]!=null){let k=abs(wrapA(d-dirs[i-1]))/4.2,v=sqrt(4.2*game.grip/max(k,.01));pace=min(pace,sqrt(max(3.4,v)**2+2*3.6*max(0,i*4-5)))}})
   if(abs(turn)>.5)pace=min(pace,5);if(abs(turn)>1.1)pace=min(pace,3.2)
   let goal=pace/21
   // Brake for a vehicle ahead, as any driver would.
   for(let t=3.4;t<6+speed*1.1;t+=1.2)if(vehicleAt(avatar.x+sin(heading)*t,avatar.z-cos(heading)*t,.9,ride))goal=0
   if(back>0){back--;joy.x=-Math.sign(turn)*.8;fire.y=-.8}
   else{joy.x=clamp(turn*2.1,-1,1);let over=speed-goal*21;if(goal)for(const n of crowd)if(n.on&&n.hp>0){const x=n.x-avatar.x,z=n.z-avatar.z,f=x*sin(heading)-z*cos(heading);if(f>0&&f<4+speed*1.1&&abs(x*cos(heading)+z*sin(heading))<1.3)goal=min(goal,.12)};over=speed-goal*21;fire.y=over>1.2?-min(1,over*.22):over>0?0:min(1,.22-over*.55+max(0,ride.rotation.x)*1.4)}
  }else{while(way.length&&hypot(way[0].x-avatar.x,way[0].z-avatar.z)<.45)way.shift();yaw=way.length?atan2(way[0].x-avatar.x,avatar.z-way[0].z):want;joy.x=0;joy.y=1}
  one()
  if(ride&&ride.userData.integrity<crash)back=70+50*((++bumps)%3)
  crash=ride?.userData.integrity
  if(ticks%60===0){if(dist(last,avatar)<.6&&(!ride||l.left>7))stuck++;else stuck=0;last={...avatar};if(!ride&&stuck){way=detour(l.next);stuck=0}if(stuck>1&&back<=0)back=70}
  if(game.talk&&!S().active?.failed)break
 }
 joy.x=joy.y=fire.x=fire.y=0
}
const objective=()=>S().active?.step
const $act=()=>{let t=game.lead();return t&&t.left<2.4}
function walkAct(label){const n=S().active?.step,id=S().active?.id;travelTo(()=>!!$act(),label);for(let i=0;i<4&&S().active?.id===id&&S().active?.step===n&&!game.talking;i++){press('KeyE');for(let k=0;k<20;k++)one()}}
function stage(label){console.log('  '+label.padEnd(34)+(ticks/60|0)+' s played  ₹'+S().money+'  hp '+(health|0))}
const meet=(id,choice=0)=>{let p=game.people.find(p=>p.id===id);waypoint={x:p.x,z:p.z};travelTo(()=>dist(avatar,p)<2.6,id);waypoint=null;press('KeyE');verify(game.talking,id+' answers');talkThrough(choice)}
function dismount(){for(let i=0;i<600&&ride;i++){joy.x=0;fire.y=speed>.4?-1:0;one();if(speed<1&&i>20)changeRide()}fire.y=0;one();verify(!ride,'can get out')}
