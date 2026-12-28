// The ordinary day: keys and locks, washing, what the weather leaves on clothes and shoes, shopping carried home in a
// bag, receipts that can be used, birthdays, and the things people remember having done together.
// Everything down to `createDaily` works on the save alone. S.daily belongs to the person being played.
import {put,weight,volume,thing,fits,HOLD} from './bag.js'
const {min,max,round,exp,hypot}=Math,clip=(v,a,b)=>max(a,min(b,v))
export const SACK={name:'Shopping bag',kg:8,l:18}
export const STEPS=[['wake','Woke up'],['notices','Read the messages'],['brush','Brushed teeth'],['wash','Washed face'],['shower','Showered'],['dress','Changed clothes'],['breakfast','Had breakfast'],['charge','Charged the telephone'],['pack','Packed the bag'],['lock','Locked the door'],['work','Did some work'],['friend','Spent time with somebody'],['home','Came home'],['unpack','Put things away']]
export function daily(S){const d=S.daily||={};if(d.day!==S.day){d.day=S.day;d.done={}}d.sack||={};d.receipts||=[];d.wet??=0;d.mud??=0;return d}
// Each thing counts once a day. A morning done properly sets a person up: less on their mind, and a little more in the legs.
export function mark(S,step){
 const d=daily(S);if(d.done[step]||!STEPS.some(s=>s[0]===step))return false;d.done[step]=round(S.hour*100)/100;const b=S.body
 if(['brush','wash','shower','breakfast','dress'].includes(step)){if(b.stress!=null)b.stress=max(0,b.stress-3);if(['brush','wash','breakfast'].every(k=>d.done[k]!=null)&&!d.done.set){d.done.set=1;if(S.needs)S.needs.rest=min(100,S.needs.rest+6);return 'set'}}
 return true
}
// ---- keys. A door can be opened with either key. Vehicles share one ring.
export const canOpen=S=>(S.items.housekey||0)>0||(S.items.sparekey||0)>0||!!S.home.open
export function ring(S){const d=S.daily||={};if(S.fleet.length&&!d.keyed){d.keyed=true;if(!(S.items.vehkeys>0))put(S.items,'vehkeys',1)}return (S.items.vehkeys||0)>0}
// An open house or vehicle is mostly left alone. Mostly. Only things put away can go, one a night, and never what a job needs.
export function pilfer(S,hours,luck=Math.random){
 const d=daily(S),out=[];if(d.robbed===S.day)return out
 const from=(box,where,p)=>{const L=Object.keys(box||{}).filter(k=>box[k]>0&&k!=='sheet'&&thing(k).kind!=='job');if(!L.length||d.robbed===S.day||luck()>1-exp(-hours*p))return;const id=L[min(L.length-1,luck()*L.length|0)];put(box,id,-1);d.robbed=S.day;out.push({id,where})}
 if(S.home.open&&!d.in)from(S.home.stash,'home',.035)
 for(const f of S.fleet)if(!f.locked&&!f.by)from(f.boot,f.name,.02)
 return out
}
// ---- water, mud and sweat. x: {rain 0..1, inside, lake, soft ground, cover (umbrella or coat) 0..1, run 0..1, air °C}
export function weather(S,dt,x){
 const d=daily(S),k=x.lake?1.2:x.inside||x.ride?0:x.rain*(1-x.cover)*.022;if(k>.0004)d.wet=min(1,d.wet+k*dt);else d.wet=max(0,d.wet-dt*(x.inside?.0065:x.sun?.0052:.0018))
 if(x.lake)d.mud=0;else if(x.walk&&!x.inside&&!x.ride)d.mud=clip(d.mud+(x.soft?(x.damp>.3?.05:.012):-(x.damp>.4?.02:.004))*dt,0,1);d.sweat=clip((d.sweat||0)+(x.run*.02-(x.air<8?.03:.012))*dt,0,1);return d
}
export const cold=(S,air)=>{const t=S.body?.temp??36.8,d=S.daily||{};return clip((36.2-t)/1.6+(air<6?.18:0)+(d.wet||0)*(air<14?.5:.1),0,1)}
// ---- buying several things at once, and taking one back
export const total=(lines,price)=>lines.reduce((n,l)=>n+price(l)*l.n,0)
export function receipt(S,{shop,name,lines,how,ref=null}){const d=daily(S),r={id:'r'+(++S.serial),shop,name,day:S.day,hour:S.hour,how,ref,lines:lines.map(l=>({...l}))};d.receipts.push(r);if(d.receipts.length>24)d.receipts.shift();return r}
// Unopened, not something to eat, with the paper, and not later than the day after tomorrow.
export function returnable(S,shop){return daily(S).receipts.filter(r=>r.shop===shop&&S.day-r.day<=2&&!(r.ref&&S.ledger.find(l=>l.id===r.ref)?.back&&!r.lines.some(l=>l.back))).flatMap(r=>r.lines.filter(l=>l.n>(l.back||0)&&!['food','drink'].includes(thing(l.id).kind)&&!(S.bag.part?.[l.id])&&((S.items[l.id]||0)>0||(daily(S).sack[l.id]||0)>0)).map(l=>({r,l})))}
export function giveBack(S,{r,l}){if(l.n<=(l.back||0))return 0;const d=daily(S),from=d.sack[l.id]>0?d.sack:S.items;if(!(from[l.id]>0))return 0;put(from,l.id,-1);l.back=(l.back||0)+1;const paid=r.ref&&S.ledger.find(q=>q.id===r.ref);if(paid)paid.back=true;return l.price}
// Into the pack if it fits, into the shopping bag if not, and nowhere at all when both are full.
export function stow(S,id,n=1,only=false){
 const d=daily(S);if(!only&&!fits(S,id,n)){put(S.items,id,n);return 'pack'}
 const t=thing(id);if(weight(d.sack)+t.kg*n<=SACK.kg&&volume(d.sack)+t.l*n<=SACK.l){put(d.sack,id,n);return 'sack'}return ''
}
export const room=(S,lines)=>{const d=daily(S),T={...S,items:{...S.items},daily:{...d,sack:{...d.sack}}};return lines.every(l=>{for(let i=0;i<l.n;i++)if(!stow(T,l.id))return false;return true})}
// ---- people. Birthdays come round every sixty days, on a day of their own.
export const BORN={ayaan:9,kabir:17,meera:26,dev:33,arjun:41,nandini:48,tara:55,leela:4}
export const birthday=(id,day)=>BORN[id]!=null&&(day-1)%60===BORN[id]-1
export const nextBirthday=(id,day)=>BORN[id]==null?null:((BORN[id]-1-(day-1)%60)+60)%60
// What the two of them are doing, as it would be told afterwards.
export const moment=x=>x.boat?['boat','Out on the lake together']:x.bike?['bike','A ride through the hills together']:x.high?['high','Up on the ridge together, the whole lake below']:x.cafe?['cafe','Sat in the cafe while the windows steamed up']:x.snow?['snow','Walked in the snow together']:null

export function createDaily(g){
 const {S,w,data,save,say,people,dist}=g,first=id=>g.nameOf(id).split(' ')[0],H=w.hands
 let hinted=0,sneezeIn=40,shopped=null,washing=false,since=0
 const did=step=>{const r=mark(S,step);if(r==='set')w.toast('Ready for the day',2);if(r)save();return r}
 const act=(name,done,tell=()=>{})=>{if(H.busy)return false;if(H.held!=='none'){w.toast('Empty your hands first');return false}return H.play(name,tell,ok=>ok&&done())}
 // ---- the bathroom
 const bath={
  basin:()=>({label:'Use the basin',run:()=>say([['you',S.hour<11?'Cold enough to wake the dead.':'The mirror is honest today.']],null,[
   {label:'Brush your teeth',run:()=>act('brush',()=>{S.body.clean=min(100,(S.body.clean??100)+12);g.pass(.05);did('brush')},e=>w.wash?.(e))},{label:'Wash your face and hands',run:()=>act('washface',()=>{S.body.clean=min(100,(S.body.clean??100)+22);g.pass(.04);did('wash')},e=>w.wash?.(e))},{label:'Leave it'}])}),
  shower:()=>({label:daily(S).wet>.35?'Shower and hang up the wet clothes':'Take a shower',run(){if(washing)return;washing=true;w.wash?.('shower');w.curtain('TEN MINUTES LATER',()=>{washing=false;const d=daily(S);S.body.clean=100;S.body.temp=max(S.body.temp??36.8,36.9);if(d.wet>.35)w.toast('Your clothes are over the rail. Dry by the time you leave',3);d.wet=d.mud=d.sweat=0;g.pass(.2);did('shower');save()})}})
 }
 // ---- the front door
 function doorway(h,a){
  if(h.id!==S.who||h.want)return null;if(canOpen(S))return S.home.open?{label:'Open your door',run:()=>w.homes.open(h)}:{label:'Unlock your door',run(){if(H.busy)return;H.play('turnkey',e=>{if(e==='key')w.key?.(true);if(e==='nokey')w.key?.(false);if(e==='turn'){w.homes.click();S.home.open=true;save();w.homes.open(h)}})||(S.home.open=true,w.homes.open(h))}}
  return {label:'Your key is not on you',run:()=>locked(h)}
 }
 function locked(h){
  const L=[],k=S.home.spare,cost=350
  if(k)L.push({label:'Ring '+first(k)+', who has the spare',run(){w.curtain('HALF AN HOUR LATER',()=>{g.pass(.5);S.home.spare=null;put(S.items,'sparekey',1);save();say([[k,'Here. One of us has to be organised.']],()=>w.homes.open(h))})}})
  L.push({label:'Send for the key maker  '+g.inr(cost),run(){if(!g.pay(cost,'New house key'))return;w.curtain('AN HOUR LATER',()=>{g.pass(1);put(S.items,'housekey',1);S.home.open=true;save();w.toast('A new key, and the door is open',3);w.homes.open(h)})}},{label:'Look for it'})
  say([['you','No key. It is somewhere I am not.']],null,L)
 }
 // L on foot: the door in front of you, or else your own vehicle. The ones with a remote answer from across the road.
 function lock(){
  const a=w.avatar;if(w.ride||w.wet||H.busy)return false;const h=w.homes.homes.find(h=>h.id===S.who&&hypot(a.x-h.r.door[0],a.z-h.r.door[1])<2.4)
  if(h){
   if(h.want)return w.homes.shut(h),true;if(!(S.items.housekey>0||S.items.sparekey>0)){w.toast('Your key is not on you');return true}const in_=w.homes.at(a)===h
   H.play('turnkey',e=>{if(e==='key')w.key?.(true);if(e==='nokey')w.key?.(false);if(e!=='turn')return;w.homes.click();S.home.open=!S.home.open;w.toast(S.home.open?'Unlocked':in_?'Locked from inside':'Locked. The door will still be there tonight',2);if(!S.home.open&&!in_)did('lock');save()});return true}
  const L=S.fleet.map(f=>({f,v:w.byId(f.vid)})).filter(q=>q.v&&dist(a,q.v.position)<(q.v.userData.bike?2.6:16)).sort((p,q)=>dist(a,p.v.position)-dist(a,q.v.position))[0];if(!L){w.toast('Nothing of yours to lock here',2);return true}
  if(!ring(S)){w.toast('The vehicle keys are not on you',3);return true}
  L.f.locked=!L.f.locked;const far=!L.v.userData.bike;H.play(far?'remote':'turnkey',e=>{if(e==='key')w.key?.(true);if(e==='nokey')w.key?.(false)});w.chirp?.(L.v,L.f.locked,far);w.toast(L.f.name+(L.f.locked?' locked':' unlocked'),1.6);save();return true
 }
 // Getting in. The vehicle opens for its key and for nothing else.
 function enter(v){const f=S.fleet.find(f=>f.vid===v.userData.vid);if(!f||!f.locked)return true;if(!ring(S)){say([['you',f.name+' is locked, and the keys are not on me.']],null,[{label:'Have a new key cut  '+g.inr(600),run(){if(g.pay(600,'New vehicle key')){put(S.items,'vehkeys',1);f.locked=false;g.pass(.7);save()}}},{label:'Look for them'}]);return false}f.locked=false;w.chirp?.(v,false,!v.userData.bike);return true}
 // The helmet hangs on the mirror while its owner walks about.
 function left(v){const f=S.fleet.find(f=>f.vid===v.userData.vid);if(!f)return;if(v.userData.bike&&S.items.helmet>0&&!S.bag.on?.helmet){put(S.items,'helmet',-1);f.hung=true}if(hinted++<3&&!f.locked)w.toast('L locks it',2.5)}
 function mounted(v){const f=S.fleet.find(f=>f.vid===v.userData.vid);if(f?.hung){f.hung=false;put(S.items,'helmet',1)}}
 function giveSpare(p){if(!(S.items.sparekey>0))return false;if(g.stage(p.id)<2){say([[p.id,'Your house? You hardly know me. Keep it.']]);return true}if(S.home.spare){say([[p.id,first(S.home.spare)+' has one already, no? Two spares is one too many.']]);return true}put(S.items,'sparekey',-1);S.home.spare=p.id;g.shared(p.id,'Trusted with the spare key');save();say([[p.id,'I will keep it behind the calendar. Do not lose the other one.']]);return true}
 // ---- a basket, one bill, one receipt
 function basket(p,{price,back}){
  const L=[],goods=p.items.filter(i=>i.keep&&!i.pack&&!i.pass&&i.rest==null),left=i=>g.shelf(p,i)-(L.find(l=>l.id===i.id)?.n||0);shopped={p,L}
  const sum=()=>total(L,l=>l.price),pieces=()=>L.reduce((n,l)=>n+l.n,0),end=()=>{shopped=null;w.basket?.(false)}
  const ask=(line,page=0)=>{const show=goods.slice(page*5,page*5+5);say([[p.keeper,line]],null,[...show.map(i=>({label:i.name+'  '+g.inr(price(i))+(L.find(l=>l.id===i.id)?'  ·  '+L.find(l=>l.id===i.id).n+' in the basket':'')+(left(i)<1?'  ·  no more':''),run:()=>look(i,page)})),...(goods.length>5?[{label:'More shelves',run:()=>ask('Further along.',(page+1)*5<goods.length?page+1:0)}]:[]),...(L.length?[{label:'To the counter  ·  '+pieces()+(pieces()>1?' things, ':' thing, ')+g.inr(sum()),run:bill}]:[]),{label:'Put the basket back',run(){end();back('Another time.')}}])}
  const look=(i,page)=>{const t=thing(i.id,data.items),l=L.find(l=>l.id===i.id);say([['you',(g.says(i.id)||t.name+'.')+' '+(t.kg<.1?round(t.kg*1000)+' g':t.kg+' kg')+(t.water||t.food?', '+[t.food&&'food '+t.food,t.water&&'water '+t.water].filter(Boolean).join(', '):'')+'.']],null,[...(left(i)>0?[{label:'In the basket',run(){if(l)l.n++;else L.push({id:i.id,name:i.name,price:price(i),n:1});w.tone(620,.05,760);ask('What else?',page)}}]:[]),...(l?[{label:'Take one out',run(){if(--l.n<1)L.splice(L.indexOf(l),1);ask('Changed your mind? It is allowed.',page)}}]:[]),{label:'Back on the shelf',run:()=>ask('Anything else?',page)}])}
  const bill=()=>{const cost=sum();if(!room(S,L))return ask('That is more than two hands can carry. Leave something for the next customer.')
   const done=(how,ref)=>{for(const l of L){for(let k=0;k<l.n;k++){g.sold(p,goods.find(i=>i.id===l.id));stow(S,l.id)}}receipt(S,{shop:p.id,name:p.name,lines:L,how,ref});end();save();w.tone(880,.06,1180);say([[p.keeper,(Object.keys(daily(S).sack).length?'I have put the rest in a bag for you. ':'')+'Here is your bill. Bring it if anything is wrong.']],()=>back('Anything else?'))}
   const what=L.length>1?'Shopping, '+pieces()+' things':L[0].name,cash=()=>g.pay(cost,what,p.name)?done('cash'):ask('A little short. Shall we put something back?')
   say([[p.keeper,L.map(l=>(l.n>1?l.n+' × ':'')+l.name).join(', ')+'. That is '+g.inr(cost)+'.']],null,[{label:'Pay  '+g.inr(cost),run(){if(!g.checkout(p,what,cost,{cash,got:r=>done('phone',r?.id),back:()=>shopped&&ask('Take your time.')}))cash()}},{label:'Not yet',run:()=>ask('Take your time.')}])}
  w.basket?.(true);ask('Take a basket. Look at everything, it costs nothing.')
 }
 function returns(p,back){const L=returnable(S,p.id);if(!L.length)return back('There is nothing on your bills I could take back.');say([[p.keeper,'You have the bill? Good. Which one?']],null,[...L.slice(0,7).map(q=>({label:q.l.name+'  ·  '+g.inr(q.l.price)+' back',run(){const n=giveBack(S,q);if(n){g.refund(n,q.r.how,p.name,q.l.name);g.restock(p,q.l.id);save()}back(n?'No harm done. '+g.inr(n)+(q.r.how==='phone'?' is back on your telephone.':' in your hand.'):'Hm. Where is it?')}})),{label:'Keep everything',run:()=>back('Good choice the first time, then.')}])}
 // ---- together. Things people remember: once each a day.
 let withT=0
 function together(dt){
  const p=g.company();if(!p){withT=0;return}if(g.companyState()==='wait')return;const a=w.avatar,m=moment({boat:!!w.vessel(),bike:!!w.ride?.userData.bike,high:w.floorY(a.x,a.z)>230,cafe:w.roomAt(a.x,a.z)?.store.layout==='cafe',snow:S.weather==='snow'&&!w.ride});if(!m){withT=0;return}
  if((withT+=dt)<22)return;withT=0;const b=g.bond(p.id),k='m.'+m[0];if(b.day[k]===S.day)return;b.day[k]=S.day;g.shared(p.id,m[1]);did('friend');w.toast(first(p.id)+' will remember this',2.5);save()
 }
 function group(names){for(const id of names){const b=g.bond(id);if(b.day.photo===S.day)continue;b.day.photo=S.day;g.shared(id,'A photograph with everybody in it')}if(names.length)did('friend')}
 // A birthday: a message in the morning, and cake counts for more than money.
 let told=0,workIn=0
 function fete(){if(told===S.day||S.hour<7.5)return;told=S.day;for(const id in BORN)if(id!==S.who&&birthday(id,S.day)&&(S.bonds[id]?.known||0)>0)g.ping('Birthday','It is '+first(id)+'’s birthday today. Cake would not hurt.',id);if(birthday(S.who,S.day)){const f=Object.keys(S.bonds).filter(id=>g.stage(id)>=2);for(const id of f.slice(0,3))g.text(id,'Happy birthday! Do not work today. Or do, but come for tea after.')}}
 function wish(p){if(!birthday(p.id,S.day)||g.bond(p.id).day.wish===S.day)return null;return {label:'Happy birthday!',run(){const c=['cake','plumcake','balmithai'].find(k=>S.items[k]>0);g.bond(p.id).day.wish=S.day;g.shared(p.id,c?'Brought cake on their birthday':'Remembered their birthday');if(c){put(S.items,c,-1);S.rel[p.id]=(S.rel[p.id]||0)+1}did('friend');save();say([[p.id,c?'You brought CAKE? Sit down. Nobody leaves until it is finished.':'You remembered! My own brother rang at eleven to ask for a loan.']])}}}
 function tick(dt,x){
  const d=weather(S,dt,x);since+=dt;together(dt);fete()
  const chill=cold(S,x.air);d.chill=round(chill*100)/100
  if((sneezeIn-=dt*(d.wet>.4&&x.air<16||chill>.5?1:.08))<0){sneezeIn=35+Math.random()*50;if(!w.ride&&!w.wet&&!H.busy&&H.held==='none'&&!x.busy)H.play('sneeze',e=>{if(e==='sneeze')w.sneeze?.()})}
  if((workIn-=dt)<0){workIn=4;if(!d.done.work&&S.ledger.some(r=>r.day===S.day&&r.paise>0&&!/Refund|Sold|From |till|Transfer|bank|Lent|back/i.test(r.why||'')))did('work');if(!d.done.friend&&Object.values(S.bonds).some(b=>b.day?.shared===S.day||b.day?.walk===S.day))did('friend')}
  if(S.os.plug&&!d.done.charge)did('charge');if(x.phone&&!d.done.notices)did('notices')
  const h=w.homes.at(w.avatar);if(h?.id===S.who){if(!d.in){d.in=1;if(S.hour>14&&since>30)did('home')}}else if(d.in&&hypot(w.avatar.x-g.home().x,w.avatar.z-g.home().z)>28){d.in=0;if(S.home.open)w.toast('You left your door unlocked',4)}
 }
 function hours(h){for(const q of pilfer(S,h))q.where==='home'?g.text('leela','Your door was standing open. I shut it, but somebody has been in. Is the '+thing(q.id,data.items).name.toLowerCase()+' where you left it?'):w.toast('Somebody has been in the '+q.where+'. The '+thing(q.id,data.items).name.toLowerCase()+' is gone',5)}
 // Everything in the shopping bag, to wherever the open box is.
 function empty(to){const d=daily(S);let n=0;for(const id of Object.keys(d.sack))while(d.sack[id]>0){const t=thing(id);if(to.only&&!to.only.split(' ').includes(t.kind)||weight(to.box)+t.kg>to.kg||volume(to.box)+t.l>to.l)break;put(d.sack,id,-1);put(to.box,id,1);n++}if(n){if(to.as==='home'||to.as==='pantry')did('unpack');save()}return n}
 return {did,bath,doorway,lock,enter,left,mounted,giveSpare,basket,returns,group,wish,tick,hours,empty,reset(){shopped=null;w.basket?.(false);withT=0;told=0},get shopping(){return shopped},
  sack:()=>daily(S).sack,list:()=>STEPS.map(([k,name])=>({k,name,at:daily(S).done[k]})),receipts:()=>daily(S).receipts,get carrying(){const k=S.daily?.sack;if(k)for(const i in k)if(k[i]>0)return true;return false},get wet(){return S.daily?.wet||0},get mud(){return S.daily?.mud||0},get sweat(){return S.daily?.sweat||0},get chill(){return S.daily?.chill||0}}
}
