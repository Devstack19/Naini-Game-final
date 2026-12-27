// What the public buildings and the people met by chance say and do. The game hands over its own means; nothing here draws or saves by itself.
import {MEET,waiting,settle,news} from './encounters.js'
import {whereabouts,ahead,weekday,happening} from './calendar.js'
import {showing,TICKET,SHOWS} from './cinema.js'
import {stamp_} from './rescue.js'
import {commit,inr} from './wallet.js'
export const DOCTOR=200,KEEP=500
export function createTownlife(g){
 const {S,data,w,story,say,pay,pass,save,phone,clock,dist,where}=g,leave={label:'Leave'}
 const doctor=()=>say([['Reception','The doctor will see you now. Down the hall on the left.']],null,[{label:'See the doctor  '+inr(DOCTOR),run(){
  if(!pay(DOCTOR,'Doctor\'s fee'))return;pass(.5);w.heal(100);S.sick=0;save();say([['Doctor','Breathe in. And out. You are knocked about, but nothing is broken.'],['Doctor','Hot food, one early night, and cross at the crossing.']])}},leave])
 function clinic(p){
  const P=S.patients;say([[p.keeper,p.hello]],null,[
   ...(w.health<100?[{label:'I need a doctor',run:doctor}]:[]),
   ...(P.length?[{label:'Ask after a patient',run(){const now=stamp_(S);say(P.map((q,i)=>[p.keeper,(i?'And in ':'In ')+'bed '+(q.bed+1)+': brought in from the street, resting, home in about '+Math.max(1,Math.round(q.until-now))+' hours. The ward is upstairs, by the lift.']))}}]:[]),
   ...p.items.map(i=>({label:i.name+'  '+inr(i.price),run(){if(pay(i.price,i.name)){S.items[i.id]=(S.items[i.id]||0)+1;save()}}})),{label:'Just looking for the ward',run:()=>say([[p.keeper,'One floor up. The lift is behind me, the stairs beside it.']])},leave])
 }
 // Beside a bed in the ward: a visit is remembered once.
 function bedside(q){say([['Patient',q.seen?'You came back! They say I can go tomorrow.':'You are the one who rang, are you not? The nurse told me. Thank you.']],null,[{label:q.seen?'Get well soon':'Sit with them a while',run(){if(!q.seen){q.seen=true;S.rep.town++;pass(.25);w.toast('They look better already',3)}save()}}])}
 // Zero health: brought in, treated, and charged once, never more than there is.
 function admitted(){
  const fee=Math.min(KEEP,Math.floor(S.paise/100)),id='ward'+(++S.serial)+'.'+S.day,r=w.civic.hospital
  pass(3);if(fee)commit(S,{id,paise:-fee*100,why:'Hospital treatment',party:'Talli Community Hospital'})
  if(r)w.travel(...r.wake);w.heal(100);w.toast('You were taken to hospital'+(fee?'  ·  −'+inr(fee):'  ·  No charge'),5)
 }
 // ---- the class asks a visitor three questions about their own town
 function lesson(p){
  if(S.credit.quiz===S.day)return say([[p.keeper,'They are still talking about your visit. Tomorrow, perhaps.']])
  say([[p.keeper,p.hello],[p.keeper,'Would you take three questions from Class 7? They have been saving them.']],null,[{label:'Ask me',run(){
   const Q=[0,1,2].map(i=>data.quiz[(S.day*3+i)%data.quiz.length]);let right=0
   const ask=i=>{if(i===3){S.credit.quiz=S.day;pass(.75);if(right===3){S.rep.town+=2;S.items.drawing=(S.items.drawing||0)+1}else S.rep.town++;save();return say([[p.keeper,right===3?'Three out of three! Class 7 has made you a drawing.':right+' out of three. The class will help you with the rest.'],[p.keeper,p.bye]])}
    const q=Q[i];say([['Class 7',q.q]],null,q.a.map((label,k)=>({label,run(){const ok=k===q.right;if(ok)right++;w.tone(ok?660:240,.12,ok?880:200);say([[p.keeper,(ok?'Correct. ':'Not quite. ')+q.say]],()=>ask(i+1))}})))}
   ask(0)}},{label:'Another time'}])
 }
 // ---- Capitol Cinema
 const seen=()=>'film.'+S.who,ticketed=()=>S.credit[seen()]===S.day
 function box(p){
  const on=showing(S.hour),next=on.t!=null?on.h:on.next,c=[]
  if(ticketed()){if(on.t==null&&next!=null&&!S.active)c.push({label:'Wait for the '+clock(next)+' show',run(){pass(Math.max(0,next-S.hour-.05));save();w.toast('The lights go down. Take a seat inside',4)}})}
  else if(next!=null)c.push({label:'One ticket, '+clock(next)+'  '+inr(TICKET),run(){if(pay(TICKET,'Cinema ticket')){S.credit[seen()]=S.day;save();say([[p.keeper,on.t!=null?'It has started. Go in quietly.':'Doors are open. '+p.bye]])}}})
  say([[p.keeper,ticketed()?'You have your ticket. Shows at '+SHOWS.map(clock).join(', ')+'.':next==null?'Last show has begun its walk home. Tomorrow at '+clock(SHOWS[0])+'.':p.hello]],null,[...c,...p.items.map(i=>({label:i.name+'  '+inr(i.price),run(){if(pay(i.price,i.name)){w.heal(i.heal);save()}}})),leave])
 }
 const seat=q=>{if(!ticketed())return w.toast('Buy a ticket at the desk in the foyer');w.sit(q);const on=showing(S.hour);w.toast(on.t!=null?'The Kite Over the Lake':on.next!=null?'Next show at '+clock(on.next):'No more shows tonight',4)}
 // ---- people met by chance
 // A few steps from the named place, where somebody else may be standing.
 const place=o=>{const [x,z]=typeof o.place==='string'?data.places[o.place].at:o.place,s=w.safe(x+5.5,z+3,false);return [s.x,s.z]}
 const meeting=id=>{const o=waiting(S).find(o=>o.M.who===id&&S.met[o.id]?.day!==S.day);return o||null}
 function meet(id){
  const o=meeting(id);if(!o)return false;const {M}=o,at=place(o)
  if(M.answer)say([[id,M.ask]],null,M.answer.map(([label,good,line])=>({label,run(){settle(S,o.id,good===true?'good':good===false?'bad':'left');if(good===true)S.rep.town++;save();say([[id,line]])}})))
  else say([[id,M.ask]],null,[{label:'I will do it',run(){const J={...M.job(at),met:o.id};J.cast={[id]:at,...J.cast};story.begin(J)}},{label:'Not today',run(){settle(S,o.id,'left');save()}}])
  return true
 }
 function finished(m){if(m.met){settle(S,m.met,'good');save()}}
 function dropped(m){if(m?.met)settle(S,m.met,'left')}
 function word(){for(const n of news(S)){phone.text(n.who,n.text);if(n.gift){S.items[n.gift]=(S.items[n.gift]||0)+1;w.toast('Something came in the post: '+data.items[n.gift],4)}else w.toast('Message from '+data.characters[n.who].name,3)}}
 // Where somebody is by the clock, when no mission has a say. `undefined` leaves it to the rest of the rules.
 function placeOf(p,at){
  if(p.home===null){const o=meeting(p.id);if(o){const q=place(o);return p.here||Math.hypot(q[0]-w.avatar.x,q[1]-w.avatar.z)>16?q:null}return p.here&&p.spot_&&dist(p,w.avatar)<60&&Object.values(MEET).some(M=>M.who===p.id)?p.spot_:null}
  const D=data.days[p.id];return D?whereabouts(D,S.hour):undefined
 }
 // For the phone: what is on in the next days.
 const board=()=>({now:happening(S.day,S.hour,S.weather).map(e=>e.name),next:ahead(S.day,S.hour).map(e=>({...e,when:(e.day===S.day?'Today':weekday(e.day))+', '+clock(e.from)+' to '+clock(e.to)}))})
 // What is within reach in the ward and the cinema.
 function near(a){
  const r=w.roomAt(a.x,a.z);if(!r)return null
  if(r===w.civic.hospital){const f=r.f.in(a.x,a.z);for(const q of S.patients){const [x,z]=r.f.out(r.u+r.side*(w.BEDS[q.bed]+.75),r.D-1.6);if(f[1]>9.6&&Math.hypot(a.x-x,a.z-z)<1.15)return {label:'Talk to the patient',run:()=>bedside(q)}}
   if(Math.hypot(a.x-r.points.consultIn[0],a.z-r.points.consultIn[1])<1.1)return {label:'Talk to the doctor',run:()=>w.health<100?doctor():say([['Doctor','You are as fit as a hill goat. Leave the chair for somebody who needs it.']])}}
  if(r.store.layout==='cinema'){let b=null,d=.85;for(const q of r.seats){const e=Math.hypot(a.x-q.x,a.z-q.z);if(e<d){d=e;b=q}}if(b)return {label:'Take your seat',run:()=>seat(b)}}
  return null
 }
 return {clinic,lesson,box,meet,meeting,finished,dropped,word,placeOf,board,near,admitted,ticketed,place}
}
