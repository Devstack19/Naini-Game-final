
// A bot plays the story through the same step(), collisions, dialogue and driving as a player.
const verify=require('assert/strict')
let ticks=0,bumps=0
audio=()=>{} // no sound device in CPU checks
const S=()=>game.S,wrapA=a=>atan2(sin(a),cos(a))
const press=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})}
function talkThrough(choice=0){let n=0;while(game.talking&&n++<20)press(game.talk.choices&&game.talk.i===game.talk.lines.length-1?'Digit'+(choice+1):'KeyE')}
function one(){step(1/60);if(++ticks%6===0)render()}
// Steer along the same guidance the HUD arrow shows.
function travelTo(done,label,limit=420){
 let crash=ride?.userData.integrity,stuck=0,last={...avatar},back=0,mark=ticks
 while(!done()){
  verify((ticks-mark)/60<limit,label+' took too long at '+[avatar.x,avatar.z].map(Math.round))
  let l=game.lead(ride?7:16);if(!l){one();continue}
  // Keep to the left lane, as the traffic does.
 let aim=l.next,q=ride&&l.left>25?1.35:0,dir=atan2(aim.x-avatar.x,avatar.z-aim.z)
 // Pass anything solid in the lane, as a driver would.
 if(q){let far=min(13,hypot(aim.x-avatar.x,aim.z-avatar.z)+3),clear=o=>{for(let t=2.6;t<far;t+=1.1){let k=min(1,t/6),a=avatar.x+sin(dir)*t-cos(dir)*o*k,b=avatar.z-cos(dir)*t-sin(dir)*o*k;let v=vehicleAt(a,b,1,ride);if(obstacle(a,b,1.05,true)||inside(a,b)||vehicles.includes(v))return false}return true};q=[1.35,.5,-.5,-1.6,2.4,-2.8].find(clear)??1.35}
 let want=atan2(aim.x-cos(dir)*q-avatar.x,avatar.z-aim.z+sin(dir)*q)
  if(ride){
   let turn=wrapA(want-heading),ahead=[avatar,...[6,12,18,24].map(d=>game.lead(d).next)],dirs=ahead.slice(1).map((p,i)=>atan2(p.x-ahead[i].x,ahead[i].z-p.z)),bend=l.left>28?max(...dirs.slice(1).map((d,i)=>abs(wrapA(d-dirs[i])))):0,goal=(bend>1.1?.3:bend>.5?.5:1)*l.left<7?0:min(1,.24+l.left/90)*(abs(turn)>.5?.45:.62)
   // Brake for a vehicle ahead, as any driver would.
   for(let t=3.4;t<6+speed*1.1;t+=1.2)if(vehicleAt(avatar.x+sin(heading)*t,avatar.z-cos(heading)*t,.9,ride))goal=0
   if(back>0){back--;joy.x=-Math.sign(turn)*.8;fire.y=-.8}
   else{joy.x=clamp(turn*2.4,-1,1);fire.y=speed>goal*21?0:goal}
  }else{yaw=want+(back>0?1.2:0);back--;joy.x=0;joy.y=1}
  one()
  if(ride&&ride.userData.integrity<crash)back=70+50*((++bumps)%3)
  crash=ride?.userData.integrity
  if(ticks%60===0){if(dist(last,avatar)<.35&&l.left>7)stuck++;else stuck=0;last={...avatar};if(stuck>1&&back<=0)back=ride?70:50}
  if(game.talking)break
 }
 joy.x=joy.y=fire.x=fire.y=0
}
