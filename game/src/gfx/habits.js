// Small things people do while they stand about: look at the time, pull a jacket straight, rub cold hands.
// Each is a movement from acts.js, chosen by the weather and by what the person has on them.
const {random}=Math
const LIST=[['watch',o=>o.watch?3:0],['jacket',o=>o.cold?3:1.2],['packup',o=>o.pack?(o.load>.5?4:1.6):0],['stretch',o=>o.tired?3:1],['scratch',o=>o.wet?.3:1],['pockets',o=>o.cold?3:1.6],['rub',o=>o.cold?7:0],['rain',o=>o.wet?8:0]]
export function pickHabit(o,r=random()){let sum=0;const L=LIST.map(([n,f])=>[n,sum+=f(o)]);r*=sum;return L.find(([,s])=>r<s)?.[0]||null}
export function createHabits(){
 const next=new WeakMap()
 return {
  // `o.free` is false while the hands are wanted for something else. Walking off ends the habit at once.
  update(A,dt,o){
   let s=next.get(A);if(!s)next.set(A,s={t:3+random()*9,on:null,still:0});s.still=A.speed>.45?0:s.still+dt
   if(s.on){if(!o.free||A.speed>1.1){if(A.acts.name===s.on)A.acts.stop();s.on=null}return}
   if(!o.free||s.still<2.5||A.acts.name)return;s.t-=dt;if(s.t>0)return
   const n=pickHabit(o);s.t=(o.cold||o.wet?6:11)+random()*13;if(n&&A.acts.play(n,{done(){s.on=null}})!==false)s.on=n
  },
  of:A=>next.get(A)?.on||null
 }
}
