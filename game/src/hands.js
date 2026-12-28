// What the player's hands are busy with. One thing at a time: a movement, a meal, or something held.
// With a figure on the screen the movement decides when things happen. Without one the same moments pass on the clock.
import {ACTS,lengthOf} from './gfx/acts.js'
import {actOf} from './gfx/meal.js'
// How each thing is carried: the movement that fetches it, how it sits, and where the hands are when it is ready.
export const CARRY={
 pistol:{how:'draw',rest:['low'],aim:null},rifle:{how:'sling',grip:'gun',rest:['port','under'],aim:['shoulderR','under2']},lathi:{how:'sling',grip:'fist',rest:['staff'],aim:['staff']},spray:{how:'draw',grip:'cup',rest:['holdlow'],aim:['spray']},
 torch:{how:'draw',grip:'fist',rest:['torch'],aim:['torch']},toolroll:{how:'sling',grip:'fist',rest:['bag'],aim:['bag']},camera_:{how:'sling',grip:'lens',rest:['chestcam','chestcam'],aim:['lens','lens']},binoculars:{how:'sling',grip:'lens2',rest:['chestcam','chestcam'],aim:['lens','lens']},firstaid:{how:'sling',grip:'fist',rest:['bag'],aim:['bag']},bandage:{how:'draw',grip:'cup',rest:['holdlow'],aim:['holdlow']}
}
export function createHands({live,actor,meals,make=()=>null,gun=()=>{}}){
 let cur=null,want='none',held='none',ready=0,bag=null,shown=null // `bag` hangs from the left hand whenever that hand has nothing else to do
 const figure=()=>live()?actor()?.acts?actor():null:null
 function finish(ok){const c=cur;if(!c)return;cur=null;if(c.A&&c.was!==undefined)c.A.onAct=c.was;c.done?.(ok)}
 // How far a movement has come, so that it can go on by the clock if the figure is exchanged under it.
 const pass_=(c,e)=>{const i=c.L.findIndex((q,i)=>i>c.k&&q.ev===e);if(i>0)c.k=i}
 // Any movement from acts.js. `tell` hears its moments, `done` whether it was finished.
 function play(name,tell=()=>{},done=()=>{},o={}){
  if(cur||!ACTS[name])return false;const A=figure();cur={name,tell,done,t:0,k:0,L:ACTS[name],stay:o.stay}
  if(A){const c=cur;c.A=A;c.was=A.onAct||null;A.onAct=(e,q,n)=>{if(cur===c&&n===name){pass_(c,e);tell(e)}else c.was?.(e,q,n)};c.stop=()=>A.acts.stop();A.acts.play(name,{stay:o.stay,done:ok=>{if(cur===c)finish(ok)}})}
  return true
 }
 // Eating and drinking. `from` is how many bites were taken before.
 function serve(t,tell,{from=0}={}){
  if(cur)return false;if(held!=='none'){want='none';step();if(cur||held!=='none')return false}
  const A=figure(),n=t.bites||4,name=actOf(t),c=cur={name,t:0,k:0,L:ACTS[name],meal:true,n:from,tell:null,done:null},hear=e=>{if(c.A)pass_(c,e);if(e==='bite'||e==='sip'){if(c.n>=n)return;c.n++;tell(e,c.n);return}if(e==='end')return;tell(e,c.n)}
  c.done=ok=>tell('end',ok)
  if(A&&meals()){c.A=A;c.hear=hear;const M=meals().serve(A,t,(e,k)=>{if(e==='end'){if(cur===c){c.was=undefined;finish(k)}}else hear(e)},{from});if(M){c.stop=()=>M.stop();return true}c.A=null}
  c.tell=hear;return true
 }
 function clear(){const A=figure();held='none';shown=null;gun(false);if(A){A.take('r',null);A.take('l',null);A.acts.carry()}}
 function fill(id){held=id;ready=0;if(id==='pistol')return gun(true);const A=figure();if(!A)return;const o=make(id);if(o)A.take('r',o,CARRY[id].grip)}
 // Works towards holding `want`, one movement after another.
 function step(){
  if(cur||held===want)return;const out=held!=='none',how=CARRY[out?held:want]?.how||'draw',same=out&&want!=='none'&&CARRY[want].how===how
  play(how,e=>{if(e!=='swap')return;clear();if(!out||same)fill(want)},()=>step())
 }
 return {play,serve,CARRY,
  hold(id){want=id&&CARRY[id]?id:'none';step()},
  // A new figure has taken the place of the old one: it holds what the old one held.
  join(){const h=held;if(cur?.A){cur.A=null;cur.stop=null;cur.was=undefined;if(cur.meal)cur.tell??=cur.hear}clear();if(h!=='none')fill(h)},
  // At once and without a movement: on loading, on changing person, on falling into the lake.
  set(id='none'){if(cur)stop();want=id&&CARRY[id]?id:'none';clear();if(want!=='none')fill(want)},stop,
  set bag(n){bag=n||null},get bag(){return bag},prop(n,grip='pinch',s='r'){const A=figure();if(A)A.take(s,n?make(n,true):null,grip)},
  get busy(){return !!cur},get name(){return cur?.name||''},get meal(){return !!cur?.meal},get held(){return held},get want(){return want},get ready(){return !cur&&held!=='none'&&held===want&&ready>.12},
  update(dt,{aim=false,away=false}={}){
   ready+=dt
   if(cur?.A&&cur.A!==actor()){cur.A=null;cur.stop=null;cur.was=undefined;cur.tell??=cur.hear}
   if(cur&&!cur.A){const c=cur;c.t+=dt;while(cur===c&&c.k<c.L.length-1&&c.t>=c.L[c.k+1].t){c.k++;const e=c.L[c.k].ev;if(e)c.tell(e)}if(cur===c&&c.t>=c.L[c.L.length-1].t&&!c.stay)finish(true)}
   else if(cur){cur.t+=dt;if(!cur.stay&&cur.t>(cur.meal?70:lengthOf(cur.name)+4))stop()}
   const A=figure();const L_=A&&bag&&!cur&&!away&&!(held!=='none'&&(CARRY[held].rest[1]||CARRY[held].how==='sling'&&held!=='toolroll'&&held!=='firstaid'))?bag:null;if(A&&(shown?.n!==L_||shown&&shown.A!==A)){if(shown)shown.A.take('l',null);shown=null;if(L_){A.take('l',make(L_,true),'fist');shown={A,n:L_}}}
   if(A){const q=!cur&&held!=='none'&&!away?CARRY[held]:null,p=q&&(aim?q.aim:q.rest);A.acts.carry(p?.[0]||null,p?.[1]||(L_?'bag':null))}
  }
 }
 function stop(){const c=cur;if(!c)return;if(c.stop){const s=c.stop;c.stop=null;s();if(cur===c)finish(false)}else finish(false)}
}
