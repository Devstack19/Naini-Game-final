// Buying, selling, giving, hiring, working and running a cafe: what the people of the town say while they do it.
// The rules and sums are in commerce.js. Everything here goes through the save, so a reload tells the same story.
import {heard} from './gossip.js'
import {thing} from './bag.js'
import * as C from './commerce.js'
import {inr} from './wallet.js'
import {tank,partsOf} from './motoring.js'
import {happening} from './calendar.js'
import {createShift,PAY} from './shift.js'
import {createCompany} from './company.js'
import {createOffices} from './counters.js'
import {soldAt,WORK,FINISH,TINT,tuned} from './models.js'
const LEAVE={label:'Leave'},cap=s=>s[0].toUpperCase()+s.slice(1)
export function createDealings(g){
 const {S,data,w,story,say,pay,pass,save,phone,clock,dist,where,nameOf,commit,curtain}=g,first=id=>nameOf(id).split(' ')[0]
 const earn=(n,why,party='')=>{commit(S,{id:'w'+(++S.serial),paise:Math.round(n*100),why,party});w.toast(why+'  ·  +'+inr(n),3.5);w.tone(620,.12,820)}
 const once=(key,who=true)=>{const k=key+(who?'.'+S.who:'');if(S.credit[k]===S.day)return false;S.credit[k]=S.day;return true},did=(key,who=true)=>S.credit[key+(who?'.'+S.who:'')]===S.day
 const offices=createOffices({S,data,w,say,pay,save,clock,once,did,trade:(...a)=>g.trade(...a)})
 // ---- the counter
 const left=(p,i)=>C.shelf(S,p,i),tag=(p,i,price)=>{const n=left(p,i);return i.name+'  '+inr(price)+(n<1?'  ·  sold out':n<=2?'  ·  '+n+' left':'')}
 function counter(p){
  const o=[],back=()=>g.trade(p,'Anything else?')
  if(p.kind==='garage'||p.kind==='showroom')o.push({label:p.kind==='showroom'?'Look round the vehicles':'Hire or buy a vehicle',run:()=>lot(p)})
  o.push(...offices.counter(p,back))
  if(p.layout==='cafe'&&S.who==='ayaan')o.push({label:S.biz?'About the cafe':'Could I buy a share in this place?',run:()=>S.biz?office(p):partner(p)})
  if(JOBS[p.kind]||p.layout==='cafe')o.push({label:'Ask about work',run:()=>work(p)})
  if(p.kind==='books'||p.kind==='gifts')o.push({label:'Show my photographs',run:()=>pictures(p)})
  const mine=C.sellable(S,p);if(mine.length)o.push({label:'Sell something back',run:()=>say([[p.keeper,'What have you got? I pay less than half, everybody does.']],null,[...mine.slice(0,7).map(i=>({label:i.name+'  +'+inr(C.fetches(i.price)),run(){if(S.active)return say([[p.keeper,'Finish your errand first. You may need that.']]);if(C.sellBack(S,p,i)){save();back()}}})),{label:'Never mind',run:back}])})
  return o
 }
 // ---- gifts
 // Papers, keys, arms and rounds are nobody's present.
 const private_=k=>['firstaid','parcel','drawing','sheet','idcard','licence','housekey','sparekey','vehkeys'].includes(k)||['arms','ammo'].includes(thing(k).kind)
 const canGive=id=>!!C.TASTE[id]&&!S.active&&Object.keys(S.items).some(k=>S.items[k]>0&&!private_(k))
 function hand_(id,k){if(!C.TASTE[id])return say([[id,'That is kind, but I could not.']]);const r=C.give(S,id,k);if(!r)return;if(r.no)return say([[id,r.no]]);save();w.tone(660,.2,988);say([[id,r.line]],()=>{if(r.k<2)w.toast(nameOf(id)+' will remember that',3)})}
 function gift(id,page=0){
  const L=Object.keys(S.items).filter(k=>S.items[k]>0&&(!private_(k)||k==='drawing')),q=page*6>=L.length?0:page
  say([['you','What would '+first(id)+' like?']],null,[...L.slice(q*6,q*6+6).map(k=>({label:data.items[k]||k,run:()=>hand_(id,k)})),...(L.length>6?[{label:'More',run:()=>gift(id,q+1)}]:[]),{label:'Not now'}])
 }
 // ---- hiring, buying and keeping a vehicle
 const free=(room)=>({x:room.door[0],z:room.door[1]})
 // A long list is turned over a page at a time, so that every line has a number key.
 const choose=(lines,list,back,n=0)=>say(lines,null,list.length<9?[...list,back]:[...list.slice(n,n+7),{label:n+7<list.length?'More':'From the start',run:()=>choose(lines,list,back,n+7<list.length?n+7:0)},back])
 function lot(p,line){
  const here=S.fleet.filter(f=>{const v=w.byId(f.vid);return v&&v!==w.ride&&dist(v.position,free(p.room))<24}),hired=here.find(f=>f.kind==='rent'),owned=here.find(f=>f.kind==='own')
  const page=()=>g.showroom?.show(p,null,(L,how)=>take(p,L,how));if(!line&&p.kind==='showroom'&&!hired&&!owned&&page())return
  say([[p.keeper,line||'Hire by the day, deposit '+inr(C.DEPOSIT)+'. Or take one for good, if your purse is feeling brave.']],null,[
   ...(g.showroom?.ready?[{label:'Look round the vehicles',run:page}]:[{label:'Hire by the day',run:()=>pick(p,'rent')},{label:'Buy one',run:()=>pick(p,'buy')}]),...(hired?[{label:'Hand back the '+hired.name.toLowerCase(),run:()=>handBack(p,hired)}]:[]),...(owned?[{label:'Wash, paint and extras',run:()=>bench(p,owned)||extras(p,owned)},{label:'Sell the '+owned.name.toLowerCase(),run:()=>sellIt(p,owned)}]:[]),{label:'Back',run:()=>g.trade(p,'Anything from the shelf?')}])
 }
 function pick(p,how){
  choose([[p.keeper,how==='rent'?'A day is a day: back by the same hour tomorrow.':'Papers, two keys and my telephone number come with it.']],soldAt(p.kind).map(L=>({label:L.name+'  '+inr(L[how])+(how==='rent'?' a day':''),run:()=>take(p,L,how)})),{label:'Back',run:()=>lot(p)})
 }
 function take(p,L,how){
  const rent=how==='rent';if(S.fleet.length>=6)return lot(p,'You have six already. Leave some road for the rest of us.');if(rent&&S.fleet.some(f=>f.kind==='rent'))return lot(p,'One hire at a time. Bring me the other one first.')
  const cost=rent?L.rent+C.DEPOSIT:L.buy;if(S.paise+S.bank<cost*100)return lot(p,'That is '+inr(cost)+(rent?' with the deposit':'')+'. Come back when you have it.')
  const v=w.spawn(L.model,L.color,free(p.room));if(!v)return lot(p,'There is no room at the door to bring one out. Come back when it clears.')
  if(!pay(cost,rent?L.name+' hire and deposit':L.name+' bought',p.name))return void w.retire(v)
  const c=w.cond(v);c.fuel=Math.round(tank(L.model).cap*.7);for(const q of partsOf(L.model))c[q.id]=Math.max(c[q.id],.75);if(!rent)c.km=Math.round(c.km/8);c.dirt=0
  if(!rent)heard(S,'bought',L.name)
  S.fleet.push({vid:v.userData.vid,kind:rent?'rent':'own',lot:L.id,name:L.name,deposit:rent?C.DEPOSIT:0,fuel:.7,until:rent?{day:S.day+1,hour:S.hour}:null,boot:{},history:[{day:S.day,what:rent?'Hired':'Bought new keys and papers',km:Math.round(c.km)}]});save()
  w.mark({x:v.position.x,z:v.position.z});say([[p.keeper,'She is by the road, '+c.plate+'. '+(rent?'Back by '+clock(S.hour)+' tomorrow, with the same fuel in her.':'Look after her and she will take you up any hill here.')]])
 }
 function handBack(p,f){
  const v=w.byId(f.vid);if(v===w.ride)return lot(p,'Climb out first.');const r=C.reckon(S,f,{integrity:v.userData.integrity,fuel:w.cond(v).fuel/tank(v.userData.model).cap})
  if(Object.values(f.boot).some(n=>n>0)){for(const [k,n] of Object.entries(f.boot))S.items[k]=(S.items[k]||0)+n;f.boot={}}
  S.fleet.splice(S.fleet.indexOf(f),1);if(r.back)commit(S,{id:'dep'+f.vid,paise:r.back*100,why:'Hire deposit returned',party:p.name});w.retire(v);save()
  say([[p.keeper,r.bits.length?'I have to keep a little for '+r.bits.join(' and ')+'. Here is '+inr(r.back)+'.':'Clean, full and on time. Here is your '+inr(r.back)+'.']])
 }
 const worth=f=>{const L=C.LOT.find(l=>l.id===f.lot),v=w.byId(f.vid),c=w.cond(v);return Math.max(2000,Math.round(L.buy*.6*(v.userData.integrity/100)*Math.max(.4,1-(c.km-(f.history[0].km||0))/60000)/100)*100)}
 function sellIt(p,f){const n=worth(f);say([[p.keeper,'I could give '+inr(n)+'. She will miss you.']],null,[{label:'Sell for '+inr(n),run(){const v=w.byId(f.vid);if(!v||v===w.ride||!S.fleet.includes(f))return;for(const [k,q] of Object.entries(f.boot))S.items[k]=(S.items[k]||0)+q;S.fleet.splice(S.fleet.indexOf(f),1);w.retire(v);commit(S,{id:'sold'+f.vid,paise:n*100,why:f.name+' sold',party:p.name});save();lot(p,'Done. The money is yours, the noise is mine.')}},{label:'Keep her',run:()=>lot(p)}])}
 // The same work chosen by eye, on the studio floor. Everything is paid in one sum before anything is done.
 function bench(p,f){
  const v=w.byId(f.vid),c=w.cond(v),model=v.userData.model,L=C.LOT.find(l=>l.id===f.lot)||C.LOT.find(l=>l.model===model);if(!g.showroom?.ready||!L)return false
  return g.showroom.show(p,{lot:{...L,model},name:f.name,plate:c.plate,km:Math.round(c.km),color:v.userData.color,c,electric:tank(model).fuel==='battery'},(B,n)=>{
   if(n.color!==v.userData.color&&v.userData.integrity<100)return lot(p,'The dents first, then the paint.');const cost=B.reduce((s,b)=>s+b[1],0);if(!w.byId(f.vid)||!S.fleet.includes(f))return
   if(!pay(cost,'Work on the '+f.name.toLowerCase(),p.name))return lot(p,'That is '+inr(cost)+'. Come back when you have it.')
   if(n.color!==v.userData.color){const q=w.respray(v,n.color);if(q)q.userData.c=c}Object.assign(c,{finish:n.finish,tint:n.tint});if(n.hill&&!c.hill){c.hill=1;c.tyres=1}if(n.stop)c.stop=1;c.tune=n.tune;if(n.wash||n.color!==v.userData.color)c.dirt=0
   w.byId(f.vid)?.userData.body?.dress(c);f.history.push({day:S.day,what:B.length>2?'Workshop: '+B.length+' jobs':B.map(b=>b[0]).join(' and '),km:Math.round(c.km)});if(f.history.length>12)f.history.splice(1,1);pass(Math.min(3,.5+B.length*.4));save();lot(p,'Done. Walk round her before you thank me.')})
 }
 function extras(p,f){
  const v=w.byId(f.vid),c=w.cond(v),job=(cost,what,run)=>()=>{if(!pay(cost,what,p.name))return extras(p,f);run();f.history.push({day:S.day,what,km:Math.round(c.km)});if(f.history.length>12)f.history.splice(1,1);pass(.5);save();extras(p,f)}
  say([[p.keeper,c.plate+'. '+((c.dirt||0)>.3?'I can write my name on her door. ':'')+(c.hill?'Hill tyres on. ':'')+(c.tune?'Engine tuned. ':'')+'What shall we do?']],null,[
   ...((c.dirt||0)>.02?[{label:'Wash  '+inr(60),run:job(60,'Vehicle wash',()=>{c.dirt=0})}]:[]),{label:'New paint  '+inr(2400),run(){if(v.userData.integrity<100)return lot(p,'The dents first, then the paint.');choose([[p.keeper,'Which colour?']],C.PAINTS.map(([name,color])=>({label:name,run:job(2400,'Paint: '+name,()=>{const n=w.respray(v,color);if(n)n.userData.c=c})})),{label:'Back',run:()=>extras(p,f)})}},
   ...(!c.stop?[{label:'Larger brake discs  '+inr(WORK.stop),run:job(WORK.stop,'Brakes',()=>{c.stop=1})}]:[]),...(!c.hill?[{label:'Hill tyres, better in the wet  '+inr(3200),run:job(3200,'Hill tyres',()=>{c.hill=1;c.tyres=1})}]:[]),...(tuned(c)<3?[{label:'Tune the '+(tank(v.userData.model).fuel==='battery'?'motor':'engine')+''+(tuned(c)?', stage '+(tuned(c)+1):'')+'  '+inr(WORK.tune[tuned(c)]),run:job(WORK.tune[tuned(c)],'Tuning',()=>{c.tune=tuned(c)+1})}]:[]),{label:'Service history',run:()=>say(f.history.slice(-5).map(h=>[p.keeper,'Day '+h.day+', '+h.km.toLocaleString('en-IN')+' km: '+h.what.toLowerCase()+'.']),()=>extras(p,f))},{label:'Back',run:()=>lot(p)}])
 }
 // Bringing one's own vehicle near costs a little, and nothing when there is nothing.
 function recover(f){
  const v=w.byId(f.vid);if(!v)return w.toast('It cannot be found');if(v===w.ride)return w.toast('You are in it');const cost=Math.min(150,Math.floor(S.paise/100)),a=w.avatar;if(dist(v.position,a)<25)return w.toast('It is right here')
  if(!w.bring(v,a))return w.toast('No room for it here. Try nearer a road');if(cost)pay(cost,'Vehicle brought over','Shah Motor Works');f.history.push({day:S.day,what:'Towed',km:Math.round(w.cond(v).km)});w.mark({x:v.position.x,z:v.position.z});phone.hide();save()
 }
 // The boot of a car, or the box of a two-wheeler, of one's own.
 function boot(a){for(const f of S.fleet){const v=w.byId(f.vid);if(!v||v===w.ride)continue;const t=w.tail(v);if(Math.hypot(a.x-t.x,a.z-t.z)<1.15)return {label:v.userData.bike?v.userData.model==='scooter'?'Lift the seat':'Open the panniers':'Open the boot',run:()=>g.trunk(f.boot,v.userData.bike?v.userData.model==='scooter'?'Under the seat':'Panniers':'Boot',C.holdOf(v.userData))}}return null}
 function overdue(){for(const f of [...S.fleet]){const n=C.lateBy(S,f);if(f.kind!=='rent'||n<0)continue;const v=w.byId(f.vid);if(!f.told){f.told=true;phone.text('kabir','Salma says the '+f.name.toLowerCase()+' is due back. It is '+inr(40)+' an hour after that.')}if(n>13&&v!==w.ride){S.fleet.splice(S.fleet.indexOf(f),1);for(const [k,q] of Object.entries(f.boot))S.items[k]=(S.items[k]||0)+q;if(v)w.retire(v);phone.text('kabir','Salma fetched the '+f.name.toLowerCase()+' herself. The deposit stays with her.');save()}}}
 // ---- work by the hour
 const JOBS={cafe:1,garage:1,hotel:1}
 function work(p){
  const o=[];if(S.active)return say([[p.keeper,'You have your hands full. Finish that first.']])
  if(p.layout==='cafe')o.push({label:'Work the rush  (tables, tips)',run:()=>rush(p)})
  if(p.kind==='cafe')o.push({label:'Wash up for an hour  +'+inr(120),run(){if(!once('dish.'+p.id))return say([[p.keeper,'Every plate is clean. Come tomorrow.']]);curtain('AN HOUR LATER',()=>{pass(1);earn(120,'Washing up',p.name);save()})}})
  if(p.kind==='garage')o.push({label:'Find the fault  (three cars)',run:()=>faults(p)});if(p.kind==='hotel')o.push({label:'Mind the desk  (three guests)',run:()=>desk(p)})
  say([[p.keeper,p.layout==='cafe'?'The benches fill at every shower. Can you carry two cups?':'There is always work. It is the money that comes and goes.']],null,[...o,LEAVE])
 }
 // Diagnosis: what the owner says, what is wrong with it.
 const FAULTS=[['It squeals when I start and then stops.','belt',['belt','oil','tyres']],['She was fine to Bhowali, then the needle went into the red.','coolant',['coolant','battery','washer']],['Click, click. Nothing else. Not even the light.','battery',['belt','battery','coolant']],['It slides on the bend by the temple, even dry.','tyres',['oil','washer','tyres']],['There is a tapping from in front, faster when I go faster.','oil',['oil','tyres','battery']],['I pull the stalk and the glass stays dirty.','washer',['coolant','washer','belt']]]
 const PARTNAME={belt:'The drive belt',oil:'Low oil',tyres:'Worn tyres',coolant:'Coolant is gone',battery:'Battery terminals',washer:'Washer bottle is empty'}
 function faults(p){
  if(did('fault'))return say([[p.keeper,'Three was today\'s lot. Tomorrow there will be three more, there always are.']]);let right=0
  const Q=[0,1,2].map(i=>FAULTS[(S.day*2+i)%FAULTS.length]);const ask=i=>{if(i===3){once('fault');pass(1.5);const n=right*170+40;earn(n,'Workshop hours',p.name);S.skill.mechanic=(S.skill.mechanic||0)+right;save();return say([[p.keeper,right===3?'Three from three. Kabir had better watch his bench.':right+' from three. Listen longer, guess later.']])}
   const [text,ans,opts]=Q[i];say([['Customer',text]],null,opts.map(k=>({label:PARTNAME[k],run(){const ok=k===ans;if(ok)right++;w.tone(ok?660:220,.12,ok?880:180);say([[p.keeper,ok?'That is it. Good ear.':'No. '+PARTNAME[ans]+'. I will put it right.']],()=>ask(i+1))}})))};ask(0)
 }
 // The desk: one free room suits each guest, the others will do or will not.
 const DESK=[['We are two, with an old father. No stairs, please.','Room 1, ground floor','Room 7, top floor, lake view','Room 4, over the kitchen'],['I have a bus at five. It must be quiet tonight.','Room 5, at the back','Room 2, over the road','Room 4, over the kitchen'],['It is our anniversary. We came for the lake.','Room 7, top floor, lake view','Room 5, at the back','Room 1, ground floor'],['Something cheap. I only need a bed and a lamp.','Room 4, over the kitchen','Room 7, top floor, lake view','Room 1, ground floor']]
 function desk(p){
  if(did('desk'))return say([[p.keeper,'The evening bus has gone. Come tomorrow, if you would.']]);let right=0
  const ask=i=>{if(i===3){once('desk');pass(1.5);earn(40+right*160,'Hotel desk',p.name);S.skill.host=(S.skill.host||0)+right;save();return say([[p.keeper,right===3?'Three guests, three smiles. You have done this before.':'Thank you. The book is in order, more or less.']])}
   const D=DESK[(S.day+i)%DESK.length],o=[1,2,3].map(j=>D[1+(j+S.day+i)%3]);say([['Guest',D[0]]],null,o.map(r=>({label:r,run(){const ok=r===D[1];if(ok)right++;w.tone(ok?660:220,.12,ok?880:180);say([['Guest',ok?'Perfect. Thank you.':'Hm. If there is nothing else.']],()=>ask(i+1))}})))};ask(0)
 }
 // ---- photographs are worth more the first time, and for weather nobody else went out in
 const SKY={fog:120,snow:180,storm:160,rain:70,cloudy:20,clear:0}
 const value=q=>60+(SKY[q.weather]||0)+(q.hour<7.5||q.hour>16.8&&q.hour<18.4?80:0)-Math.min(60,(S.credit['shot.'+q.subject]||0)*30)
 function pictures(p){
  const L=S.phone.photos.filter(q=>!q.sold&&!q.frames);if(!L.length)return say([[p.keeper,'Nothing new on that phone. Go out when the weather turns, that is when they sell.']],()=>g.trade(p))
  if(did('shots')&&S.credit['shots.n.'+S.who]>=3)return say([[p.keeper,'I have three of yours in the window already. Tomorrow.']])
  say([[p.keeper,'Let me see. Early light, fog, snow: people pay for what they slept through.']],null,[...L.slice(-6).reverse().map(q=>({label:q.subject+'  +'+inr(value(q)),run(){const n=value(q);q.sold=true;if(!did('shots'))S.credit['shots.n.'+S.who]=0;once('shots');S.credit['shots.n.'+S.who]=(S.credit['shots.n.'+S.who]||0)+1;S.credit['shot.'+q.subject]=(S.credit['shot.'+q.subject]||0)+1;S.skill.photo=(S.skill.photo||0)+1;C.owe(S,{id:'shot'+(++S.serial),paise:n*100,why:'Photograph: '+q.subject});save();say([[p.keeper,'That goes in the window tonight. '+inr(n)+' will be in your bank in the morning.']])}})),LEAVE])
 }
 // ---- the rush at the cafe
 const shift=createShift({...g.stage,toast:w.toast,tone:w.tone,rooms:w.rooms,human:w.human,park:w.park})
 function rush(p){
  if(did('rush'))return say([[p.keeper,'You have earned your tea today. Same again tomorrow?']]);const own=S.biz&&S.who==='ayaan',kinds=own?Object.keys(C.MENU).filter(k=>!S.biz.off.includes(k)&&Object.entries(C.MENU[k].uses).every(([g_,n])=>S.biz.stock[g_]>=n)):undefined
  if(own&&!kinds.length)return say([[p.keeper,'With what? The shelves are bare. Order something first.']])
  shift.start({kinds,sell:k=>!own||C.sellOne(S.biz,k),done(r){once('rush');pass(.8);S.skill.cafe=(S.skill.cafe||0)+r.served;const n=(own?0:r.served*PAY)+r.tips;if(n)earn(n,'Cafe shift',p.name);if(own)S.biz.rating=Math.max(2,Math.min(5,S.biz.rating+(r.served-r.lost*1.5)*.03));if(r.served>=7)S.rep.town++;save();if(r.why!=='left')say([[p.keeper,r.served===r.total?'Every one of them. I have never seen that.':r.served>=5?'Not bad at all. '+r.served+' happy, '+r.lost+' on their way to the bakery.':'It gets easier. The cups do not get lighter, but it gets easier.']])}})
  w.toast('Walk to a table and take the order. Drinks at the machine, cake at the case, food at the hatch',6)
 }
 // ---- a share in Willow Cafe
 function partner(p){
  if(!S.done.includes('fl3')&&!S.free)return say([['nandini','Ask me again after you have seen one full evening here.']]);if(S.paise+S.bank<C.SHARE*100)return say([[p.keeper,'Nandini wants '+inr(C.SHARE)+' for the evening trade. She says you will know when you have it.']])
  say([[p.keeper,'Nandini would let you have the running of it for '+inr(C.SHARE)+'. The till, the orders, the wages. All of it.']],null,[{label:'Pay '+inr(C.SHARE),run(){if(!pay(C.SHARE,'Share in Willow Cafe','Nandini Sah'))return;S.biz=C.venture(S.day,S.hour);C.cover(S.biz,500);save();say([['nandini','Then it is yours to ruin. The first five hundred is in the till. The books are on your phone, under Work.']])}},{label:'Not yet'}])
 }
 const office=p=>{const B=S.biz;say([[p.keeper,(B.open?'Till has '+inr(B.cash/100)+'. ':'We are shut. ')+B.today.sold+' served today, '+B.today.lost+' turned away.']],null,[{label:'Open the books',run:()=>phone.show('biz')},{label:'Work the rush',run:()=>rush(p)},{label:B.open?'Close until I say':'Open the doors',run(){B.open=!B.open;save();office(p)}},{label:'Back',run:()=>g.trade(p)}])}
 // ---- people who come along
 const company=createCompany({...g.stage,safe:w.safe,park:w.park,floorY:w.floorY,avatar:()=>w.avatar,ride:()=>w.ride,speed:()=>w.speed,wet:()=>w.wet&&!w.vessel()})
 const PLACE_LINES=['This is my favourite corner of the whole town.','Slow down. I want to look at this.','When I was small we ran all the way round. Twice.','Do you hear that? No horns. Give it a minute.','I should do this more often.']
 let talkIn=40
 function invite(p){const late=S.hour>=20.5||S.hour<7,b=C.bondOf(S,p.id);if(late)return say([[p.id,'At this hour? Tomorrow, in daylight, gladly.']]);if(b.day.walk===S.day)return say([[p.id,'My legs remember the last one. Another day.']]);if(['storm','snow'].includes(S.weather))return say([[p.id,'In this? You go. Tell me about it.']]);say([[p.id,C.stage(S,p.id)>=2?'I thought you would never ask. Lead on.':'A short one, then. Lead on.']],()=>{company.start(p);talkIn=25;w.toast(first(p.id)+' is coming along. They ride with you too',4)})}
 function part(line){const p=company.of;if(!p)return;const id=p.id,t=company.shared;company.stop();if(t>75){const b=C.bondOf(S,id);b.day.walk=S.day;C.remember(S,id,'shared','Went out together',1)}save();if(line)say([[id,line]])}
 const along=p=>say([[p.id,'Where to?']],null,[{label:'This way',run(){}},{label:'Let us stop here for today',run:()=>part(company.shared>75?'That was good. I will find my own way back.':'So soon? As you like.')}])
 // ---- the clock
 let hourIn=0
 const crowd=(d,h)=>happening(d,h+.1,S.weather).length?1:0
 function tick(dt,a){
  shift.update(dt,a);const r=company.update(dt)
  if(r==='lost'){const p=company.of;part();phone.text(p.id,'I lost you somewhere. Going home. Next time, slower!')}
  if(company.of&&(S.hour>=21||S.hour<5)&&company.state!=='aboard')part('It is late. Thank you for today.')
  if(company.of&&company.state!=='wait'&&(talkIn-=dt)<0){talkIn=50;w.toast(first(company.of.id)+': '+PLACE_LINES[Math.floor(company.shared/50)%PLACE_LINES.length],4)}
  if((hourIn-=dt)<0){hourIn=2;for(const q of C.settleDue(S))w.toast(q.why+'  ·  '+inr(q.paise/100)+' in the bank',4);overdue();if(S.biz){const news=C.trade(S.biz,{day:S.day,hour:S.hour,weather:S.weather,crowd});for(const n of news.slice(-2))if(S.who==='ayaan')phone.text('nandini','Willow Cafe. '+n+'.')}}
 }
 const hours=h=>C.hunger(S,h)
 // ---- phone screens
 const money=(label,sub,run,o)=>({label,sub,run,...o})
 const screens={
  bank(){const c=S.paise/100,b=S.bank/100,mv=n=>()=>{if(C.transfer(S,n)){w.tone(700,.08,860);save()}phone.draw()};return {title:'Lake Town Bank',lead:inr(b),rows:[money('Pay in '+inr(500),'',mv(500),{off:c<500}),money('Pay in everything',inr(c)+' in hand',mv(c),{off:c<=0}),money('Take out '+inr(500),'',mv(-500),{off:b<500}),money('Take out everything','',mv(-b),{off:b<=0}),...S.pending.map(q=>money(q.why,'On its way, '+(q.day===S.day?'today':'tomorrow')+' '+clock(q.hour),null,{tag:'+'+inr(q.paise/100),quiet:true}))]}},
  work(){return {title:'Work',rows:[...(S.unlocked.includes('taxi')||S.who==='kabir'?[money('Take a taxi fare','A passenger near you',()=>g.job('taxi'),{off:!!S.active})]:[]),...(S.unlocked.includes('parcel')?[money('Take a parcel','Collect and deliver',()=>g.job('parcel'),{off:!!S.active})]:[]),
   ...(S.biz&&S.who==='ayaan'?[money('Willow Cafe','Till '+inr(S.biz.cash/100)+' · '+S.biz.today.sold+' served today',()=>phone.show('biz'))]:[]),...[['Willow Cafe','The rush, once a day','cafe_door'],['Shah Motor Works','Find the fault, once a day',[-6,60]],['Hotel Mall Crescent','Mind the desk, once a day',null]].map(([n,s,at])=>money(n,s,()=>{const p=g.shops().find(q=>q.name===n);if(p)phone.guide({x:p.room.door[0],z:p.room.door[1]})})),
   money('Skills',['cafe','mechanic','host','photo'].map(k=>({cafe:'Cafe',mechanic:'Workshop',host:'Hotel',photo:'Photographs'}[k]+' '+(S.skill[k]||0))).join(' · '),null,{quiet:true})]}},
  biz(){const B=S.biz;if(!B)return {title:'Willow Cafe',rows:[]};const last=B.books[B.books.length-1];return {title:'Willow Cafe',lead:'Till '+inr(B.cash/100)+' · '+B.rating.toFixed(1)+' ★',rows:[money(B.open?'Open 8 to 21':'Closed',B.open?'Tap to close the doors':'Tap to open',()=>{B.open=!B.open;save();phone.draw()}),money('Menu and prices',Object.keys(C.MENU).length-B.off.length+' things on the board',()=>phone.show('bizmenu')),money('Order stock',B.orders.length?B.orders.length+' on the way':Object.entries(C.PANTRY).filter(([k])=>B.stock[k]<8).map(([,v])=>v.name).join(', ')||'Shelves are fine',()=>phone.show('bizstock')),money('Staff: '+B.staff,inr(C.WAGE)+' an hour each',()=>{B.staff=B.staff%3+1;save();phone.draw()}),
   money('Put '+inr(500)+' in the till','From your pocket',()=>{if(commit(S,{id:'till'+(++S.serial),paise:-50000,why:'Into the cafe till'}).ok)C.cover(B,500);else w.toast('Not enough in your pocket');save();phone.draw()}),money('Take '+inr(500)+' out','Keep enough for wages',()=>{if(B.cash>=50000){C.cover(B,-500);commit(S,{id:'till'+(++S.serial),paise:50000,why:'From the cafe till'})}save();phone.draw()},{off:B.cash<50000}),
   money('Today',B.today.sold+' served, '+B.today.lost+' lost',null,{tag:inr((B.today.sales-B.today.goods-B.today.wages-B.today.running)/100),quiet:true}),...B.books.slice(-6).reverse().map(b=>money('Day '+b.day,'Sales '+inr(b.sales/100)+' · goods '+inr(b.goods/100)+' · wages '+inr(b.wages/100)+' · rent and gas '+inr(b.running/100),null,{tag:(b.profit<0?'−':'+')+inr(Math.abs(b.profit)/100),quiet:true}))]}},
  bizmenu(){const B=S.biz;return {title:'Menu',lead:'Tap to change the price',rows:Object.entries(C.MENU).map(([k,m])=>money(m.name,B.off.includes(k)?'Off the board':B.price[k]>m.price?'Dearer than most':B.price[k]<m.price?'A bargain':'The usual price',()=>{const step=[.8,1,1.25,1.5].map(x=>Math.round(m.price*x/5)*5),i=step.indexOf(B.price[k]);if(B.off.includes(k)){B.off.splice(B.off.indexOf(k),1);B.price[k]=step[0]}else if(i===step.length-1)B.off.push(k);else B.price[k]=step[i+1];save();phone.draw()},{tag:B.off.includes(k)?'—':inr(B.price[k])}))}},
  bizstock(){const B=S.biz;return {title:'Order stock',lead:'Till '+inr(B.cash/100),rows:[...Object.entries(C.PANTRY).map(([k,P])=>{const way=B.orders.filter(o=>o.g===k).length;return money(P.name,B.stock[k]+' left'+(way?' · '+way*P.pack+' coming':'')+' · pack of '+P.pack,()=>{if(C.order(B,k,S.day,S.hour))w.tone(700,.08,860);save();phone.draw()},{tag:inr(P.cost),off:B.cash<P.cost*100})}),...B.orders.map(o=>money(C.PANTRY[o.g].name,'Arrives '+(o.day===S.day?'':'tomorrow ')+clock(o.hour),null,{quiet:true}))]}},
  bond(id){const b=S.bonds[id];return {title:nameOf(id),lead:C.stageName(S,id),rows:b?[money('Met '+b.known+' days · '+b.kept+' meetings kept · '+b.missed+' missed','',null,{quiet:true}),...b.log.slice().reverse().map(l=>money(l.why,'Day '+l.day,null,{tag:l.d>0?'+'+l.d:l.d?String(l.d):'',quiet:true}))]:[money('You have hardly met','',null,{quiet:true})]}},
  vehicle(vid){const f=C.mine(S,vid),v=w.byId(vid);if(!f||!v)return {title:'Vehicle',rows:[]};const c=w.cond(v);return {title:f.name,lead:c.plate+' · '+Math.round(c.km).toLocaleString('en-IN')+' km',rows:[money('Show the way',Math.round(dist(v.position,w.avatar))+' m',()=>phone.guide({x:v.position.x,z:v.position.z}),{main:true}),money('Have it brought to me',inr(150)+', or what you have',()=>recover(f)),money(f.kind==='rent'?'Hired until '+clock(f.until.hour)+', day '+f.until.day:'Yours',f.kind==='rent'?'Deposit '+inr(f.deposit):'Papers in the glove box',null,{quiet:true}),...f.history.slice(-5).reverse().map(h=>money(h.what,'Day '+h.day+' · '+h.km.toLocaleString('en-IN')+' km',null,{quiet:true}))]}}
 }
 // ---- what the body carries
 function gear(id){const r=C.wear(S,id);if(r){w.toast(C.GEAR[id].name+(r==='on'?' on  ·  '+C.GEAR[id].says:' off'),3);save()}return r}
 const reset=()=>{if(shift.on)shift.stop();if(company.of)company.stop()}
 return {counter,tag,left,gift,present:hand_,bond:id=>C.bondOf(S,id),shared:(id,why)=>C.remember(S,id,'shared',why,1),canGive,lot,office,invite,along,part,company,shift,tick,hours,screens,gear,boot,recover,work,rush,pictures,reset,value,worth,
  near:a=>shift.near(a)||boot(a),card:()=>shift.card(),fleet:()=>S.fleet,
  hello:id=>C.remember(S,id,'hello','Said hello'),kept:(id,k)=>C.remember(S,id,'met','Kept a meeting',k),missed:id=>C.remember(S,id,'missed','Missed a meeting',-1)}
}
