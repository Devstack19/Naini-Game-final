// Where the telephone meets the town: which masts it can hear, what it is plugged into, which counter it is held up to,
// the way it is guiding, who is awake to answer, and the machines in the wall that give cash.
import * as C from './cell.js'
import * as W from './wayfinding.js'
import {createApps} from './apps.js'
import {createGram,handle,PICS,COLS} from './gram.js'
import {createChatter,GROUPS} from './chatter.js'
import {bondOf,remember,stage} from './commerce.js'
import {MONTHS,month,dateOf,OPENS,YEAR} from './earth.js'
import {happening} from './calendar.js'
import {rank} from './atlas.js'
import {face} from './faces.js'
import {inr} from './wallet.js'
import {body} from './body.js'
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],WARMTH=[14,11,7,5,7,11,16,19,20,19,19,17],{floor,round,hypot,sin,PI,min,max}=Math
const svg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
// Cash machines: where they stand against a wall or a stop.
export const ATMS=[{name:'Tallital bus stand',at:[-52,-20]},{name:'Lake Town Bank',at:[-701.2,-1229.5]},{name:'The Flats',at:[-1000,-1250]}]
export function createHandset(g){
 const {S,data,w,phone,story,names,clock,esc,save,where,people,contacts,presence,net:road,calls,say}=g,O=()=>C.os(S),toast=(...a)=>w.toast(...a)
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),here=()=>w.avatar,room=()=>w.roomAt(here().x,here().z)
 // ---- the line
 let air_={bars:4,wifi:false},airIn=0
 function sense(){const a=here(),r=room(),k=r?.store.layout||r?.store.kind;air_={bars:C.reach(a.x,a.z,(x,z)=>w.floorY(x,z),{inside:!!r,storm:S.weather==='storm'}),wifi:!!r&&(r.store.home===S.who||['cafe','hotel','cyber'].includes(k)||r.store.id==='cyber')};return air_}
 const net=()=>air_,online=()=>C.linked(S,air_),alive=()=>!C.dead(S)
 // ---- the plug: at home, in the vehicle, in a hotel room, over the counter of a cafe, or out of the pack
 function canPlug(k){const r=room();return k==='bank'?(S.items.powerbank||0)>0&&(O().store??C.BANK)>0:k==='car'?!!w.ride&&!w.ride.userData.bike:k==='home'?r?.store.home===S.who:k==='room'?r?.store.layout==='hotel':k==='cafe'?r?.store.layout==='cafe':false}
 function plug(k){O().plug=k&&canPlug(k)?k:null;w.tone(k?520:380,.06,k?780:300);if(k)toast(C.PLUGS[k].name);save()}
 const uses=()=>['Screen',S.phone&&O().bright>.7&&'bright glass',nav&&'directions',O().torch&&'torch',calls.call?.video&&'video'].filter(Boolean).join(', ')
 // ---- notices
 const click=()=>{if(!O().silent)w.tone(1500,.018,1300)}
 function ping(app,title,text,go,who){C.notice(S,app,title,text,go);if(!alive())return;if(!O().silent){w.tone(880,.07,1174);w.tone(1174,.09,1318)}w.buzz();if(!phone.open)toast(title+': '+(text.length>70?text.slice(0,68)+'…':text),4)}
 // ---- people
 const awake=id=>presence(id).answer,warmth=id=>stage(S,id),whereabouts=id=>{const p=people.find(p=>p.id===id);return p?.here?w.district(p):''}
 const lastSeen=id=>{const h=data.contacts[id]?.hours;if(h&&!(S.hour>=h[0]&&S.hour<h[1]))return 'at '+clock(h[1]);const m=1+floor((S.played/60+id.length*7)%26);return m+' min ago'}
 function warm(id,why){const b=bondOf(S,id);if(b.day.chat===S.day)return;b.day.chat=S.day;b.known=(b.known||0)+.5;if(b.known%2===0)S.rel[id]=(S.rel[id]||0)+1}
 // Somebody has agreed to meet: they set out for the place and wait there, whatever the player does.
 function meet(id,o){
  const door=()=>{const h=w.homes.of(S.who),q=h&&w.verge(h.r.door[0],h.r.door[1]);return q?[+q.x.toFixed(1),+q.z.toFixed(1)]:data.leads[S.who].home},spot=()=>{const p=people.find(p=>p.id===id),a=p?.here?p:here(),L=road.nodes.filter(n=>n.out.some(e=>e.w>=2)&&hypot(n.x-a.x,n.z-a.z)<420&&hypot(n.x-here().x,n.z-here().z)>140),n=L.length?L[floor(Math.random()*L.length)]:road.nodes[road.snap(a.x,a.z).e.a];const q=w.verge(n.x,n.z);return [+q.x.toFixed(1),+q.z.toFixed(1)]}
  const place=o.meet==='door'?door():o.meet==='road'?spot():o.meet,at=where(place),r=road.route(here(),at,w.kind()?'car':'foot'),need=(r?r.length/(w.kind()?6:1.5):dist(here(),at)/1.5)/60+.6
  let day=S.day,hour=o.at??round((S.hour+max(o.in||2,need))*4)/4;if(o.at!=null&&S.hour+need>o.at||hour>21){day++;hour=o.at??10.5}
  S.diary.push({id:'d'+(++S.serial),who:id,place,placeName:o.name,day,hour,text:o.title+names(id).split(' ')[0],state:'set',kind:o.kind});if(S.diary.length>20)S.diary.shift()
  chat.saying(id,'See you '+(day>S.day?'tomorrow ':'')+'at '+clock(hour)+'.',o.meet==='road'||o.kind==='lift'?{place:{name:o.name,x:at.x,z:at.z}}:{});toast('In the diary: '+o.title+names(id).split(' ')[0]+', '+clock(hour),4);save()
 }
 // What can be planned from the telephone. `ok` says why not, if not.
 const PLANS=[{name:'Coffee at Willow Cafe',o:{meet:'cafe_table',name:'Willow Cafe',in:2.5,kind:'cafe',title:'Coffee with '}},{name:'A walk along Mall Road',o:{meet:'lake_bend',name:'Lake View bend',in:2,kind:'walk',title:'Walk with '}},{name:'Boating on the lake',dry:1,o:{meet:'boat_walk',name:'The boat steps',in:2,kind:'walk',title:'Boating with '}},{name:'A ride in the hills',dry:1,o:{meet:'door',name:'Outside your home',in:2,kind:'walk',title:'A ride with '}},{name:'Up to Tiffin Top',dry:1,near:2,o:{meet:'trail_head',name:'The Tiffin Top path',at:8,kind:'walk',title:'Tiffin Top with '}},{name:'Dinner at my place',near:2,o:{meet:'mine',name:'Your home',at:19.5,kind:'dinner',title:'Dinner with '}},{name:'Visit them at home',near:2,own:1,o:{meet:'theirs',name:'Their home',at:18.5,kind:'visit',title:'Visit '}}]
 const plans=id=>PLANS.filter(p=>!p.own||data.leads[id]).map(p=>({name:p.name,run(){
  const k=stage(S,id);if(!online())return toast('No service here');if(S.diary.some(d=>d.state==='set'&&d.who===id)||g.company()?.id===id)return toast('You have a plan with them already');if(k<(p.near||1))return chat.saying(id,p.near?'That is kind, but we hardly know each other. Coffee first?':'Sorry, who is this?');if(p.dry&&['storm','snow','rain'].includes(S.weather)&&p.o.at==null)return chat.saying(id,'In this weather? Ask me again when it stops.')
  if((S.bonds[id]?.missed||0)>3&&S.bonds[id].missed>S.bonds[id].kept)return chat.saying(id,'Last time I stood there for an hour. Let me think about it.');meet(id,{...p.o,meet:p.o.meet==='mine'?'home_'+S.who:p.o.meet==='theirs'?'home_'+id:p.o.meet})}}))
 // Face to face at the agreed place. A walk goes on side by side; a lift goes where the other one needs to be.
 let lift=null
 const kept=(d,p)=>{d.state='met';g.kept(d.who,2);save()}
 function meeting(d,p){
  const n=names(d.who).split(' ')[0];if(d.kind==='lift')return say([[d.who,'You came! It coughed twice and died. Kabir will fetch it later.']],null,[{label:'Get in, where to?',run(){kept(d,p);const to=where(data.leads[d.who]?data.leads[d.who].home:data.characters[d.who]?.home||'dev_stand');lift={p,to,name:'where '+n+' lives'};g.along(p);w.mark({x:to.x,z:to.z});say([[d.who,'Home, please. I have marked it for you.']])}},{label:'I only came to look',run(){d.state='off';save()}}])
  if(d.kind==='dinner')return say([[d.who,'Something smells good already. What are we having?']],null,[{label:'Dal, rice and the last of the pickle  '+inr(90),run(){if(!g.pay(90,'Dinner for two'))return;w.curtain('AN HOUR LATER',()=>{kept(d,p);g.eat(45);g.pass(1);remember(S,d.who,'shared','Dinner at your place',1);save();say([[d.who,'I will wash. No, sit. You cooked.']])})}},{label:'Tea and biscuits, I am broke',run(){kept(d,p);g.eat(12);say([[d.who,'Tea is dinner if the company is right.']])}},{label:'Something came up',run(){d.state='met';save()}}])
  if(d.kind==='visit')return say([[d.who,'You found it! Shoes off, the floor is just washed.']],null,[{label:'Stay for a while',run(){w.curtain('LATER THAT EVENING',()=>{kept(d,p);g.eat(30);g.pass(1.2);remember(S,d.who,'shared','An evening at '+n+'’s',1);save();say([[d.who,'Come again. Next time bring that photograph you keep talking about.']])})}},{label:'I only came to say hello',run(){kept(d,p);say([[d.who,'Then hello. The door is open.']])}}])
  say([[d.who,g.due(d)>.4?'I was about to ring you. Shall we?':'There you are. Shall we?']],null,[{label:'Walk together',run(){kept(d,p);g.along(p);say([[d.who,'Lead on.']])}},{label:'Tea first  '+inr(40),run(){if(!g.pay(40,'Two teas'))return;kept(d,p);g.eat(14);say([[d.who,'Good. Ginger. Now I can walk anywhere.']],()=>g.along(p))}},{label:'I cannot stay',run(){d.state='met';save()}}])
 }
 function lend(id,paise){if(!online())return false;const r=C.send(S,{to:id,name:names(id),paise,note:'back by tomorrow'});if(!r.ok)return false;(O().lent||={})[id]={day:S.day,paise};remember(S,id,'favour','Lent money when it was needed',1);save();return true}
 // ---- places
 const list=()=>w.finder(),places=q=>rank(list(),q,here()),far=p=>p.far??dist(p,here()),hours=o=>o.opens==null?'':o.closes-o.opens>=24?'open day and night':S.hour>=o.opens&&S.hour<o.closes?'open until '+clock(o.closes):'opens '+clock(o.opens)
 const KINDS={'Friends':null,'My vehicles':null,'Food and tea':/cafe|tea|bakery|sweet|restaurant|dhaba|momo/i,'Fuel':/fuel|pump|petrol/i,'Parking':/parking/i,'Bus stops':/bus/i,'Boat stands':/boat|ghat|landing/i,'Hotels':/hotel|lodge|guest/i,'Hospital':/hospital|clinic|pharmac|medical/i,'Police':/police|thana/i,'Shops':/shop/i,'Workshops':/workshop|garage|motor/i,'Ropeway and views':/ropeway|view|peak|point|temple|zoo|museum|garden|top\b/i,'Cash machines':null}
 function nearby(kind){let L;if(kind==='Friends')L=contacts().map(id=>people.find(p=>p.id===id)).filter(p=>p?.here&&awake(p.id)).map(p=>({name:names(p.id),kind:'Shared their place',x:p.x,z:p.z,who:p.id}));else if(kind==='My vehicles')L=g.vehicles().filter(v=>v.mine!=null).map(v=>({name:v.name,kind:v.plate+' · '+v.fuel,x:v.x,z:v.z}));else if(kind==='Cash machines')L=atms().map(a=>({name:'Cash machine, '+a.name,kind:'Day and night',x:a.x,z:a.z}));else if(kind==='Shops')L=list().filter(o=>o.kind==='Shop');else{const re=KINDS[kind];L=list().filter(o=>re.test(o.name+' '+o.kind+' '+(o.tags||'').split(' ').slice(-1)))}
  return L.map(o=>({...o,far:dist(o,here())})).sort((a,b)=>a.far-b.far)}
 // ---- guidance. One plan for the glass, the small map and the voice.
 let nav=null,said={},voiceIn=0
 const plan=(p,n)=>W.plan(road,here(),p,{mode:n.mode,style:n.style,h:(x,z)=>w.floorY(x,z),hour:S.hour,day:S.day})
 function start(p,n){O().nav={...n};nav={name:p.name,to:{x:p.x,z:p.z},n:O().nav};said={};w.mark({x:p.x,z:p.z});g.regard();phone.hide();voice(n.lang==='hi'?'चलिए। '+p.name:'Starting. '+p.name,p.name)}
 function stop(quiet){if(!nav)return;nav=null;if(!quiet)w.mark(null)}
 // What the guide in game.js asks for: the way by the chosen rules, or null when nobody is being guided.
 function way(a,to){if(!nav||hypot(nav.to.x-to.x,nav.to.z-to.z)>3)return null;const m=w.kind()||'foot',r=W.plan(road,a,to,{mode:m,style:nav.n.style==='level'&&m!=='foot'?'fast':nav.n.style,h:(x,z)=>w.floorY(x,z),hour:S.hour,day:S.day});nav.plan=r;return r}
 const tongue=lang=>{try{return typeof speechSynthesis!=='undefined'&&speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang))}catch{return null}},speaks=l=>!!tongue(l)
 function voice(text,show){if(!nav?.n.voice||!alive())return;if(!O().silent){w.tone(660,.08,880);const v=tongue(nav.n.lang);if(v)try{const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.volume=O().vol;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}toast(text,3.4)}
 function steer(dt){
  if(!nav)return;if(!w.waypoint||hypot(w.waypoint.x-nav.to.x,w.waypoint.z-nav.to.z)>3){if(!w.waypoint&&dist(here(),nav.to)<12)voice(W.speak({turn:'arrive'},0,nav.n.lang));nav=null;return}
  if((voiceIn-=dt)>0)return;voiceIn=.5;const L=g.lead();if(!L?.path||!nav.plan)return;nav.left=L.left;const u=W.upcoming(nav.plan,L.left),fast=w.kind()?1:.35;nav.next=u
  for(const [k,at] of [['far',220*fast+20],['near',38*fast+8]]){const key=round(u.t.x)+','+round(u.t.z)+k;if(u.left<at&&!said[key]&&(k==='near'||u.left>at*.4)){said[key]=1;voice(W.speak(u.t,k==='near'?0:u.left,nav.n.lang));break}}
 }
 const route=()=>nav?{name:nav.name,to:{...nav.to,name:nav.name},words:W.metres(nav.left??dist(here(),nav.to))+' to go',next:nav.next}:null
 // ---- paying at a counter. The shop's code is on a card by the till.
 let bill=null
 const till=()=>{if(bill)return bill;const p=g.counter();return p?{name:p.name,code:p.id+'@naini'}:null}
 // True when the telephone has taken over the sale; `got` hands over the goods once, `back` returns to the counter.
 function checkout(p,item,rupees,{cash,got,back}){
  const paise=round(rupees*100),how=O().pay.shop||'ask';if(!alive()||C.digital(S)<paise||how==='cash'&&S.paise>=paise)return false
  if(!(S.bank>=paise||O().wallet>=paise))return false
  const glass=()=>{bill={name:p.name,code:p.id+'@naini',paise,why:item,run(){const r=C.payBy(S,{paise,why:item,party:p.name,online:online(),cat:C.category(item,p.name)});if(r.ok){bill=null;got(r.receipt)}return r},done(){bill=null;phone.hide();back()},cancel(){bill=null;back()}};phone.show('scan')}
  if(how==='phone')glass();else if(S.paise<paise)return false;else say([[p.keeper||p.id,inr(rupees)+'. Cash, or shall I hold up the code?']],null,[{label:'Cash  '+inr(rupees),run:cash},{label:'NainiPay',run:glass},{label:'Never mind',run:back}])
  return true
 }
 // ---- the machine in the wall
 let boxes=null
 const atms=()=>boxes||=ATMS.map(a=>{const q=w.nook?w.nook(a.at[0],a.at[1],.5):{x:a.at[0],z:a.at[1],a:0};const m={...a,...q};w.cashbox?.(m);return m})
 function near(a){const m=atms().find(m=>hypot(a.x-m.x-sin(m.a)*.7,a.z-m.z-Math.cos(m.a)*.7)<1.5);return m?{label:'Use the cash machine',run:()=>machine(m)}:null}
 function machine(m,line){const T=n=>()=>{const r=C.teller(S,n*100);if(r.ok){w.tone(180,.5,210);save()}machine(m,r.ok?(n>0?'Please take your cash. ':'Thank you. ')+'Slip '+r.receipt.ref+'. Balance '+inr(S.bank/100)+'.':r.reason+'.')},give=[500,1000,2000,5000].filter(n=>S.bank>=n*100)
  say([['bank',line||'Welcome. Balance '+inr(S.bank/100)+'. This machine only knows this town.']],null,[...give.map(n=>({label:'Take out '+inr(n),run:T(n)})),{label:'Pay cash in',run:()=>say([['bank','How much?']],null,[...[500,2000,floor(S.paise/10000)*100].filter((n,i,L)=>n>0&&S.paise>=n*100&&L.indexOf(n)===i).map(n=>({label:'Pay in '+inr(n),run:T(-n)})),{label:'Back',run:()=>machine(m)}])},{label:'Last five lines',run(){const L=S.ledger.filter(l=>l.by).slice(-5).reverse();machine(m,L.length?L.map(l=>'Day '+l.day+': '+l.why+' '+(l.paise<0?'−':'+')+inr(Math.abs(l.paise)/100)).join('. ')+'.':'Nothing yet.')}},{label:'Take the card'}])}
 // ---- pictures
 const pic=(n,cls='')=>{const r=Math.ceil(PICS.length/COLS);return '<span class="pic '+cls+'" role="img" aria-label="'+PICS[n].replace(/-/g,' ')+'" style="background-image:url(gram.webp);background-size:'+COLS*100+'% '+r*100+'%;background-position:'+(n%COLS/(COLS-1)*100).toFixed(2)+'% '+(floor(n/COLS)/(r-1)*100).toFixed(2)+'%"></span>'}
 // A made-up code in our own pattern. No real reader can do anything with it.
 function qr(text){let h=2166136261,o='';const N=19,big=(x,y)=>x<6&&y<6||x>N-7&&y<6||x<6&&y>N-7;for(let y=0;y<N;y++)for(let x=0;x<N;x++){h=Math.imul(h^text.charCodeAt((x+y*N)%text.length)+x*7+y*13,16777619)>>>0;if(!big(x,y)&&h%100<46)o+='<circle cx="'+(x+.5)+'" cy="'+(y+.5)+'" r=".44"/>'}
  return '<svg class="qr" viewBox="-1 -1 21 21" aria-label="A code for this game">'+[[0,0],[N-5,0],[0,N-5]].map(([x,y])=>'<path d="M'+x+' '+(y+4)+'l2.5-4 2.5 4z"/><rect x="'+x+'" y="'+(y+4.3)+'" width="5" height=".7"/>').join('')+o+'</svg>'}
 // ---- the calendar page
 function sheet(){const i=((S.day-1+OPENS)%YEAR+YEAR)%YEAR,first=S.day-i%30,on=new Map();for(let d=first;d<first+30;d++)for(const h of [8,12,18])for(const e of happening(d,h,'clear')){const L=on.get(e.name)||new Set();L.add(d);on.set(e.name,L)}const marks=[...new Set([...on.values()].filter(L=>L.size<12).flatMap(L=>[...L]))];return {name:MONTHS[month(S.day)],days:30,first,lead:((first+6)%7+7)%7,marks}}
 const degrees=(h,k)=>round(WARMTH[month(S.day)]+4*sin((h-9)/12*PI)-({rain:2,storm:3,fog:1,snow:0}[k]||0)-(k==='snow'?max(0,WARMTH[month(S.day)]):0))
 function forecast(base){const kind=k=>({clear:'clear',rain:'rain',storm:'storm',snow:'snow',fog:'fog'}[k]||'cloud');return {...base,kind:kind(S.weather),temp:degrees(S.hour,S.weather)+'°',now:base.now,hours:Array.from({length:6},(_,i)=>{const k=g.weatherAt(i),h=(S.hour+i)%24;return [i?clock(floor(h)):'Now',kind(k),degrees(h,k)+'°']})}}
 // ---- everything the screens ask for
 const later=(run,t)=>g.later(run,t)
 const chat=createChatter({S,names,phone,awake,lastSeen,online,toast,contacts,warmth,warm,whereabouts,meet,lend,
  plans,ping:(title,text,go,who)=>ping('NainiChat',title,text,go,who),engaged:id=>S.diary.some(d=>d.state==='set'&&d.who===id)||g.company()?.id===id,
  shopFor(item){const p=g.shops().find(p=>p.items?.some(i=>i.id===item));if(p){w.mark({x:p.room.door[0],z:p.room.door[1]});toast('Marked: '+p.name)}},guideTo(k,name){const q=where(k);start({name,x:q.x,z:q.z},O().nav||{mode:'car',style:'fast',lang:'en',voice:true})},
  shareSpot(id){const p=people.find(p=>p.id===id);if(p?.here)chat.saying(id,'',{place:{name:w.district(p),x:round(p.x),z:round(p.z)}})},
  world:()=>({hour:S.hour,dry:!['rain','storm','snow'].includes(S.weather),wet:['rain','storm'].includes(S.weather),umbrella:S.items.umbrella>0,car:!!w.ride||g.vehicles().some(v=>v.mine!=null),low:g.vehicles().some(v=>v.mine!=null&&parseInt(v.fuel)<18),shut:g.shut(),money:C.digital(S)/100})})
 const today=()=>DAYS[((S.day%7)+7)%7]+', '+dateOf(S.day),common={date:today,S,phone,esc,names,save,contacts,camera:k=>g.camera(k),online,toast,click,write:(...a)=>chat.write(...a),pic}
 const apps=createApps({...common,clock,murmur:(sec,id)=>w.murmur?.(sec,id),typing:id=>chat.typing(id),group:id=>!!GROUPS[id],groups:()=>Object.keys(GROUPS),members:id=>chat.members(id),status:id=>chat.status(id),awake,replies:id=>chat.replies(id),reply:(id,r)=>chat.reply(id,r),readonly:id=>!!GROUPS[id]?.read||!!g.office(id),face,dial:(id,v)=>g.dial(id,v),
  district:()=>w.district(here()),here:()=>({name:w.district(here()),x:round(here().x),z:round(here().z)}),keepPhoto(m){S.phone.photos.push({subject:m.text||'From a friend',img:m.img||null,pic:m.pic,day:m.day,hour:m.hour,weather:'',x:here().x,z:here().z,from:true});g.trim();save();toast('Kept in Photos')},
  handle,qr,friend:id=>!!data.contacts[id]?.friend,sent(id,paise,note,r){chat.write(id,'',{text:'Sent '+inr(paise/100)+(note?' · '+note:''),money:paise});if(!r.pending&&awake(id))chat.saying(id,'Got it. Thank you.');warm(id,'money')},
  askMoney(id,paise,why){C.ask(S,{of:id,name:names(id),paise,why});chat.deliver(id,{me:true,text:'Could you send me '+inr(paise/100)+'?'});save()},asking(a){chat.deliver(a.of,{me:true,text:a.why+': '+inr(a.paise/100)+' each. Whenever you can.'})},
  till,later,paid(ok){if(ok)w.tone(660,.1,990);else w.tone(220,.25,160)},buzz:()=>w.buzz(),canRefund:l=>!!l.item&&S.day===l.day&&S.hour-l.hour<1.2&&(S.items[l.item]||0)>0,refund(l){S.items[l.item]--;if(!S.items[l.item])delete S.items[l.item];C.refund(S,l.id);toast(data.items[l.item]+' went back to the shop');save()},
  places,route,stop,home(){const h=w.homes.of(S.who);return {name:'Home',kind:'Yours',x:h.r.door[0],z:h.r.door[1]}},work(){const k={ayaan:'cafe_door',meera:'tea_stall',kabir:'garage',arjun:'guide_desk'}[S.who],q=where(k);return {name:{ayaan:'Willow Cafe',meera:'The tea stall',kabir:'Shah Motor Works',arjun:'Guide desk, Tallital'}[S.who],kind:'Work',x:q.x,z:q.z}},me_:here,kinds:()=>Object.keys(KINDS),nearby,far,hours,
  isSaved:p=>(S.marks||[]).some(q=>hypot(p.x-q.x,p.z-q.z)<12),savePlace(p){toast(w.pin(p,p.name)?'Saved':'Forgotten');save()},riding:()=>w.kind(),plan,pace:()=>60,speaks,start,chart:(c,o)=>w.chart?.(c,{...o,folk:o.friends?nearby('Friends').slice(0,12):[],cars:o.friends?nearby('My vehicles'):[]}),
  filming:l=>g.filming(l),dropPhoto(i){S.phone.photos.splice(i,1);save()},big:g.big,about:id=>data.contacts[id]?.role||data.characters[id]?.role||data.leads[id]?.role||'',items:data.items,pack:()=>g.pack(),profile:()=>g.profile(),me:()=>g.me(),uses,net,mast(){const a=here(),m=C.MASTS.map(m=>[m[0],hypot(a.x-m[1],a.z-m[2])]).sort((p,q)=>p[1]-q[1])[0];return m[0]+', '+W.metres(m[1])},canPlug,plug})
 const gram=createGram({...common,face,ping:(app,title,text,go)=>ping(app,title,text,go),warm})
 phone.extend(apps.screens);phone.extend(gram.screens)
 // ---- time passing
 function hoursPass(h){
  const use={screen:phone.open,bright:phone.open?O().bright:0,nav:!!nav&&nav.n.voice,film:g.lens()==='clip'||g.lens()==='long',video:!!calls.call?.video,call:calls.busy},e=C.power(S,h,use)
  if(e==='low')ping('Battery','Battery','Fifteen percent left',['battery']);if(e==='dead'){toast('The phone has run down',4);phone.draw();if(calls.busy)calls.interrupt()}if(e==='full')ping('Battery','Battery','Fully charged',['battery'])
 }
 function tick(dt,free){
  if((airIn-=dt)<0){airIn=1;sense();const o=O();if(o.plug&&!canPlug(o.plug)){o.plug=null;toast('Unplugged')}
   if(online())for(const q of C.settleDue(S,true)){ping('NainiPay',names(q.to),'Your payment went through',['receipt',q.id],q.to)}else for(const q of C.settleDue(S,false))ping('NainiPay',names(q.to),'Not sent. The money is back',['receipt',q.id],q.to)
   gram.tick();const now=S.hour;for(const a of o.alarms)if(a.on&&a.rang!==S.day&&now>=a.hour&&now<a.hour+.5){a.rang=S.day;if(!a.daily)a.on=false;ping('Clock','Alarm',clock(a.hour),['clock']);if(!o.silent)for(let i=0;i<4;i++)later(()=>w.tone(1046,.2,1318),i*.35)}
   if(o.timer&&S.played>=o.timer.end){o.timer=null;ping('Clock','Timer','Time is up',['clock']);if(!o.silent)w.tone(1318,.5,1318)}
   const c=calls.call;if(c?.state==='connected'){c.weak=air_.bars<2&&!air_.wifi;if(!c.story&&(!online())){c.lost=(c.lost||0)+1;if(c.lost>3){toast('The line went dead',3);calls.interrupt()}}else c.lost=0;if(c.weak&&c.video){c.dim=(c.dim||0)+1;if(c.dim>3){c.video=false;toast('Picture lost. Only the voice is left')}}else c.dim=0}
  }
  chat.tick(dt,free);steer(dt)
  if(lift&&g.company()!==lift.p)lift=null;if(lift&&dist(here(),lift.to)<26&&Math.abs(w.speed)<2){const p=lift.p;lift=null;g.part();remember(S,p.id,'favour','A lift home when the scooter died',2);say([[p.id,'This is me. I owe you a very large tea.']]);save()}
  phone.tick(dt)
 }
 return {plans,tick,hours:hoursPass,net,online,alive,sense,ping,chat,apps,gram,plan,start,stop,way,route,meeting,checkout,till,near,atms,machine,forecast,sheet,places,nearby,canPlug,plug,voice,qr,pic,
  date:today,sleep(){const r=room();if(r?.store.home===S.who||r?.store.layout==='hotel'||r?.store.kind==='hotel'){O().bat=100;O().store=C.BANK}},
  get nav(){return nav},reset(){nav=null;lift=null;bill=null;chat.clear();airIn=0}}
}
