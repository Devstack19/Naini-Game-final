// A lift between floors. Pure rules: calls are queued, it never leaves with a door open or somebody in the way,
// a door that meets a person opens again, and in a power cut it goes to the nearest floor below and lets everybody out.
const {min,max,abs}=Math
export const SPEED=.95,EASE=1.1,HOLD=5
export function createLift(floors){
 const L={floors,y:floors[0],v:0,at:0,to:0,calls:[],doors:floors.map(()=>0),hold:0,state:'idle',power:true,bumped:0}
 const open=i=>{L.state='opening';L.hold=HOLD;void i}
 // Press a button. Pressing the floor it stands at opens the door.
 L.call=i=>{if(!floors[i]&&floors[i]!==0||!L.power)return false;if(L.at===i&&L.state!=='moving'){open(i);return true}if(!L.calls.includes(i))L.calls.push(i);if(L.state==='open')L.hold=min(L.hold,1.2);return true}
 L.shut=()=>{if(L.state==='open')L.hold=0}
 L.cut=()=>{if(!L.power)return;L.power=false;L.calls=[];if(L.state==='moving'){let k=0;for(let i=0;i<floors.length;i++)if(floors[i]<=L.y+.01)k=i;L.to=k}else open(L.at)}
 L.restore=()=>{L.power=true}
 // blocked(i): somebody is standing in the doorway of floor i.
 L.tick=(dt,blocked=()=>false)=>{
  const d=L.doors
  if(L.state==='moving'){
   const goal=floors[L.to],left=goal-L.y,want=Math.sign(left)*min(L.power?SPEED:.4,abs(left)*1.6+.05);L.v+=max(-EASE*dt,min(EASE*dt,want-L.v))
   if(abs(left)<.004||abs(L.v*dt)>=abs(left)){L.y=goal;L.v=0;L.at=L.to;L.calls=L.calls.filter(c=>c!==L.at);open(L.at);return 'arrive'}
   L.y+=L.v*dt;return ''
  }
  if(L.state==='opening'){d[L.at]=min(1,d[L.at]+dt*1.1);if(d[L.at]===1)L.state='open';return ''}
  if(L.state==='open'){if(blocked(L.at)){L.hold=max(L.hold,1.5);return ''}if(!L.power)return '';if((L.hold-=dt)<=0)L.state='closing';return ''}
  if(L.state==='closing'){
   if(blocked(L.at)){L.bumped++;open(L.at);return 'reopen'}
   d[L.at]=max(0,d[L.at]-dt*.9);if(d[L.at]===0)L.state='idle';return ''
  }
  if(L.power&&L.calls.length&&d.every(q=>q===0)){L.to=L.calls[0];if(L.to===L.at){L.calls.shift();open(L.at);return ''}L.state='moving';L.v=0;return 'depart'}
  return ''
 }
 return L
}
