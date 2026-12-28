// Trade in the town: what is on the shelf, what things fetch, who likes what, the bank, hiring and owning a vehicle, and a cafe run as a business.
// Rules only. Nothing here draws, asks the clock by itself or keeps anything outside the save it is given.
import {commit} from './wallet.js'
const {max,min,round,floor,abs}=Math
export const roll=text=>{let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return ((h>>>0)%100003)/100003}
// ---- the shelf. A shop opens each day with its own number of each thing; food is made again at two.
const service=(i,shop)=>i.rest!=null||i.pass||i.lamp||i.id==='dressphoto'||['photo','tickets'].includes(shop?.kind)
export function daily(shop,item,day){const food=!!item.heal&&!item.keep,r=roll(shop.id+item.id+day);return food?6+floor(r*9):2+floor(r*(item.price>400?3:6))}
export function shelf(S,shop,item,day=S.day,hour=S.hour){
 if(service(item,shop))return Infinity
 const k=S.stock[shop.id];if(!k||k.day!==day)return daily(shop,item,day)
 return max(0,daily(shop,item,day)+(k.back?.[item.id]||0)-(k.gone[item.id]||0)+(item.heal&&!item.keep&&hour>=14?4:0))
}
const book=(S,shop)=>{const k=S.stock[shop.id];return k?.day===S.day?k:S.stock[shop.id]={day:S.day,gone:{},back:{}}}
export function take(S,shop,item){if(service(item,shop))return true;if(shelf(S,shop,item)<1)return false;const k=book(S,shop);k.gone[item.id]=(k.gone[item.id]||0)+1;return true}
// What the same trade pays for a thing brought back: never more than it costs, so nothing is earned by carrying goods in circles.
export const fetches=price=>max(5,floor(price*.4/5)*5)
export function sellable(S,shop,bag=S.items){return shop.items.filter(i=>i.keep&&bag[i.id]>0)}
export function sellBack(S,shop,item){
 if(!(S.items[item.id]>0))return false;const id='back'+(++S.serial);S.items[item.id]--;if(!S.items[item.id])delete S.items[item.id]
 const k=book(S,shop);k.back[item.id]=(k.back[item.id]||0)+1;commit(S,{id,paise:fetches(item.price)*100,why:'Sold: '+item.name,party:shop.name});return true
}
// ---- gifts and what is known of a friendship. Trust is `S.rel`; the rest says how it came about.
export const TASTE={
 dev:{love:['muffler','sweetbox','radio'],like:['cap','socks','torch','bulbs'],lines:['For me? You will make an old driver cry at the rank.','That will do nicely. The rank will be jealous.','Ah. Well. It is the thought.']},
 meera:{love:['lakemap','postcards','buransh_bottle','prints'],like:['candle','beads','stole','jambu','swan'],lines:['You noticed. Nobody notices. Thank you.','This is going on the wall by the window.','That is kind. I will find a place for it.']},
 kabir:{love:['toytaxi','towrope','gloves'],like:['torch','bulbs','keyring','plumcake'],lines:['Where did you find this? My father had the same one.','Useful AND nice. Rare in this town.','Thank you. I will put it in the good drawer.']},
 ayaan:{love:['beans','plumcake','corbett'],like:['trailbook','candle_set','shawl','copper_cup'],lines:['This is going behind the counter where I can see it.','You did not have to do that. I am glad you did.','Thank you. Truly. Is it a hat?']},
 arjun:{love:['corbett','trailbook','prayerflags'],like:['torch','socks','gloves','whistle'],lines:['This goes up the hill with me. Every time.','Light, useful, no batteries. You know me.','Kind of you. I will find it a corner in the pack.']},
 leela:{love:['rug','candle_set','gagar'],like:['garland','floating','stole'],lines:['Room three has been waiting for exactly this.','How thoughtful. Sit, I will make tea.','I will keep it at the desk. Thank you.']},
 priya:{love:['trailbook','lakemap'],like:['snowglobe','cap'],lines:['I am taking this home to show everyone!','Lovely. It smells of the hills.','Oh, thank you!']},
 imran:{love:['woodboat','whistle'],like:['copper_cup','muffler'],lines:['The boats will want one each now.','That is well made. Thank you.','Kind of you.']},
 nandini:{love:['corbett','postcards'],like:['candle','beads'],lines:['I shall put it in the next piece, without your name.','A fine thing. Thank you.','Very kind.']}
}
const STAGES=['Stranger','Acquaintance','Friend','Trusted friend']
export const bondOf=(S,id)=>S.bonds[id]??={known:0,shared:0,kept:0,missed:0,favours:0,last:0,day:{},log:[]}
export function stage(S,id){const b=S.bonds[id],t=S.rel[id]||0;if(!b&&!t)return 0;const k=b?b.known+b.shared*2+b.kept*2+b.favours*2:0;return t>=6&&k>=12&&(b?.missed||0)<3?3:t>=2&&k>=4||t>=4?2:1}
export const stageName=(S,id)=>STAGES[stage(S,id)]
// Each kind of thing counts once a day, so saying hello all morning is still one hello.
export function remember(S,id,kind,why,trust=0){
 const b=bondOf(S,id);b.last=S.day;if(b.day[kind]===S.day&&kind!=='missed')return false
 b.day[kind]=S.day;const f={hello:'known',met:'kept',missed:'missed',gift:'favours',favour:'favours',shared:'shared'}[kind];b[f]=(b[f]||0)+1
 if(trust)S.rel[id]=(S.rel[id]||0)+trust;b.log.push({day:S.day,why,d:trust});if(b.log.length>12)b.log.shift();return true
}
export function give(S,id,item){
 const T=TASTE[id];if(!T||!(S.items[item]>0))return null;const b=bondOf(S,id);if(b.day.gift===S.day)return {no:'You have already given me something today. Keep it for a rainy one.'}
 S.items[item]--;if(!S.items[item])delete S.items[item];const k=T.love.includes(item)?0:T.like.includes(item)?1:2;remember(S,id,'gift',['Gave a gift they loved','Gave a gift they liked','Gave a gift'][k],[2,1,1][k]);return {line:T.lines[k],k}
}
// ---- what clothing and tools do while they are carried on the body
export const GEAR={
 jacket:{name:'Fitted hill jacket',spot:'body',says:'Warm in the snow'},boots:{name:'Canvas hill boots',spot:'feet',says:'You tire less on the hills'},gloves:{name:'Wool gloves',spot:'hands',says:'Steadier on two wheels in the wet'},
 sweater:{name:'Hill sweater',spot:'body',says:'Warm in the snow'},shawl:{name:'Handwoven shawl',spot:'body',says:'Warm in the snow'},muffler:{name:'Striped muffler',spot:'neck',says:'Warm in the snow'},stole:{name:'Striped stole',spot:'neck',says:'Warm in the snow'},
 cap:{name:'Wool cap',spot:'head',says:'Warm in the snow'},peakcap:{name:'Pom-pom cap',spot:'head',says:'Warm in the snow'},earmuffs:{name:'Woollen ear warmers',spot:'head',says:'Warm in the snow'},golfcap:{name:'Links cap',spot:'head',says:'Keeps the sun off'},socks:{name:'Thick wool socks',spot:'feet2',says:'You tire less on the hills'}
}
export function wear(S,id){const G=GEAR[id];if(!G||!(S.items[id]>0))return false;if(S.gear[G.spot]===id){delete S.gear[G.spot];return 'off'}S.gear[G.spot]=id;return 'on'}
// Only things still carried count: what was given away or sold is no longer worn.
export const worn=S=>Object.entries(S.gear).filter(([,id])=>S.items[id]>0).map(([,id])=>id)
export function comfort(S,weather){const w=worn(S),hill=w.includes('boots')?.22:0,sock=w.includes('socks')?.08:0,warm=w.filter(id=>/snow/.test(GEAR[id].says)).length,cold=weather==='snow'?max(0,.45-warm*.18):weather==='storm'||weather==='rain'?max(0,(S.items.umbrella>0?.04:.12)-warm*.06):0;return {tire:1-hill-sock+cold,ridewet:w.includes('gloves')?1.05:1,warm,cold}}
// ---- the bank. A second balance with its own receipts, and money that is on its way.
export function transfer(S,rupees){ // above nought puts cash into the bank, below takes it out
 const p=round(rupees*100);if(!Number.isSafeInteger(p)||!p)return false;if(p>0&&S.paise<p||p<0&&S.bank<-p)return false
 const r=commit(S,{paise:-p,why:p>0?'Paid into the bank':'Taken from the bank',party:'Lake Town Bank'});if(!r.ok)return false;S.bank+=p;return true
}
export function owe(S,{id,paise,why,hour=9,day=S.day+1}){if(S.pending.some(q=>q.id===id)||S.seen.includes(id))return false;S.pending.push({id,paise,why,day,hour});return true}
export function settleDue(S){const out=[];S.pending=S.pending.filter(q=>{if((S.day-q.day)*24+S.hour-q.hour<0)return true;S.seen.push(q.id);S.bank+=q.paise;S.ledger.push({id:q.id,paise:q.paise,why:q.why+' (bank)',party:'',day:S.day,hour:+S.hour.toFixed(2),left:S.paise,bank:true});if(S.ledger.length>160)S.ledger.shift();out.push(q);return false});return out}
// ---- vehicles to hire and to own
export const LOT=[
 {id:'scooter',model:'scooter',name:'Scooter',color:0x2f5f86,rent:250,buy:38000},{id:'bike',model:'bike',name:'Motorcycle',color:0x7a1f1c,rent:350,buy:52000},{id:'trail',model:'trail',name:'Adventure motorcycle',color:0xb4551f,rent:600,buy:96000},
 {id:'sedan',model:'sedan',name:'Saloon',color:0x656c7d,rent:900,buy:160000},{id:'suv',model:'suv',name:'Hill car',color:0x33566f,rent:1200,buy:220000},{id:'ev',model:'ev',name:'Electric saloon',color:0xdfe6e4,rent:1000,buy:190000}
]
export const DEPOSIT=500
export const PAINTS=[['Lake blue',0x2f5f86],['Post-box red',0x9d2f2b],['Deodar green',0x27503c],['Cloud white',0xe9e7de],['Slate',0x4a5057],['Marigold',0xd8912c]]
export const holdOf=u=>u.bike?(u.model==='scooter'?'scooter':u.model==='trail'?'trail':'bike'):'car'
export const mine=(S,vid)=>S.fleet.find(f=>f.vid===vid)
export const lateBy=(S,f)=>f.until?(S.day-f.until.day)*24+S.hour-f.until.hour:-1
// Closing a hire: the deposit comes back less lateness, dents and missing fuel, and never turns into a debt.
export function reckon(S,f,{integrity=100,fuel=1}){const late=max(0,Math.ceil(lateBy(S,f))),bits=[];let n=0;if(late){n+=late*40;bits.push(late+' h late')}if(integrity<95){n+=round((100-integrity)*6);bits.push('bodywork')}if(fuel<f.fuel-.1){n+=round((f.fuel-fuel)*400);bits.push('fuel')}return {back:max(0,f.deposit-n),bits}}
// ---- the cafe as a business
export const MENU={
 coffee:{name:'Filter coffee',uses:{beans:1,milk:1},price:60,like:1.25,hot:1},chai:{name:'Ginger tea',uses:{leaf:1,milk:1},price:30,like:1.35,hot:1},chocolate:{name:'Hot chocolate',uses:{cocoa:1,milk:2},price:110,like:.7,hot:1.4},
 noodles:{name:'Masala noodles',uses:{noodles:1,greens:1},price:80,like:.9,hot:.9},cake:{name:'Apple cake',uses:{cake:1},price:90,like:.75,hot:.2},sandwich:{name:'Grilled sandwich',uses:{bread:1,greens:1},price:120,like:.65,hot:.1}
}
export const PANTRY={beans:{name:'Coffee beans',pack:40,cost:560},leaf:{name:'Tea leaf',pack:60,cost:300},milk:{name:'Milk',pack:40,cost:360,keeps:.5},cocoa:{name:'Cocoa',pack:20,cost:520},noodles:{name:'Noodles',pack:30,cost:540},greens:{name:'Vegetables',pack:30,cost:270,keeps:.4},cake:{name:'Apple cakes, in slices',pack:16,cost:560,keeps:.5},bread:{name:'Bread',pack:24,cost:360,keeps:.3}}
export const SHARE=4000,WAGE=70,RUN=30,OPEN=[8,21]
export const venture=(day,hour)=>({since:day,cash:0,put:0,stock:{beans:20,leaf:30,milk:30,cocoa:8,noodles:15,greens:15,cake:8,bread:12},price:Object.fromEntries(Object.entries(MENU).map(([k,m])=>[k,m.price])),off:[],open:true,staff:1,orders:[],books:[],today:page(day),rating:4,at:{day,hour:floor(hour)},n:0})
const page=day=>({day,sold:0,lost:0,sales:0,wages:0,running:0,goods:0,waste:0})
const CURVE=[0,0,0,0,0,0,0,0,3,5,6,6,8,8,5,5,8,10,9,7,5,0,0,0]
// Guests who would come in this hour, before anybody has to turn them away.
export const footfall=(hour,weather,crowd=0)=>(CURVE[floor(hour)]||0)*({clear:1,cloudy:1,fog:.9,rain:.75,storm:.35,snow:.6}[weather]??1)*(1+crowd*.35)*.62
const appeal=(m,price)=>max(0,min(1.4,m.like*(1.75-.75*price/m.price)))
export function sellOne(B,k,n=1){const m=MENU[k];for(const [g,q] of Object.entries(m.uses))if((B.stock[g]||0)<q*n)return false;for(const [g,q] of Object.entries(m.uses))B.stock[g]-=q*n;const p=B.price[k]*100*n;B.cash+=p;B.today.sales+=p;B.today.sold+=n;return true}
export function order(B,g,day,hour){const P=PANTRY[g];if(!P||B.cash<P.cost*100)return false;B.cash-=P.cost*100;B.today.goods+=P.cost*100;let d=day,h=hour+3;if(h>19){d++;h=8.5}else if(h<8.5)h=8.5;B.orders.push({id:'c'+(++B.n),g,day:d,hour:h});return true}
export const cover=(B,rupees)=>{B.cash+=round(rupees*100);B.put+=round(rupees*100)}
// Runs every whole hour that has passed. The same business over the same hours always comes out the same.
export function trade(B,{day,hour,weather='clear',crowd=()=>0}){
 const news=[];let steps=0
 while((day-B.at.day)*24+floor(hour)-B.at.hour>0){
  if(++steps>24*14){B.at={day,hour:floor(hour)};break}
  const h=B.at.hour,d=B.at.day
  for(const o of B.orders.filter(o=>(d-o.day)*24+h+1-o.hour>=0)){B.stock[o.g]=(B.stock[o.g]||0)+PANTRY[o.g].pack;B.orders.splice(B.orders.indexOf(o),1);news.push(PANTRY[o.g].name+' delivered')}
  if(B.open&&h>=OPEN[0]&&h<OPEN[1]){
   const hands=B.short?.5:B.staff // staff who were not paid last hour go home, and the owner serves alone
   const list=Object.keys(MENU).filter(k=>!B.off.includes(k)),w=list.map(k=>appeal(MENU[k],B.price[k])*(['rain','storm','snow','fog'].includes(weather)?.6+MENU[k].hot*.7:1)),sum=w.reduce((a,b)=>a+b,0)
   const want=footfall(h,weather,crowd(d,h))*B.rating/4*min(1.15,sum/5.2),guests=floor(want+roll('g'+d+'.'+h+'.'+B.since)),can=hands*7
   for(let i=0;i<guests;i++){let r=roll(d+'.'+h+'.'+i)*sum,j=0;while(j<list.length-1&&(r-=w[j])>0)j++;if(i<can&&sum>0&&sellOne(B,list[j]))B.rating=min(5,B.rating+.004);else{B.today.lost++;B.rating=max(2,B.rating-.012)}}
   const run=min(B.cash,RUN*100),wage=min(B.cash-run,B.staff*WAGE*100);B.cash-=run+wage;B.today.running+=run;B.today.wages+=wage;B.short=wage<B.staff*WAGE*100
  }
  if(++B.at.hour>23){B.at.hour=0;B.at.day++}
  if(h===OPEN[1]-1){for(const [g,P] of Object.entries(PANTRY))if(P.keeps&&B.stock[g]>0){const gone=floor(B.stock[g]*(1-P.keeps)*.5);B.stock[g]-=gone;B.today.waste+=gone}
   const t=B.today;B.books.push({...t,profit:t.sales-t.wages-t.running-t.goods});if(B.books.length>30){B.kept=(B.kept||0)+B.books.shift().profit}news.push('Closed for the day: '+t.sold+' served');B.today=page(d+1)}
 }
 return news
}
// The till must agree with the books at any moment.
export const balanced=B=>B.cash===B.put+(B.kept||0)+B.books.reduce((n,b)=>n+b.profit,0)+B.today.sales-B.today.wages-B.today.running-B.today.goods
// ---- optional needs. Off unless the player asks for them.
export function hunger(S,hours){if(!S.needs?.on)return;S.needs.food=max(0,S.needs.food-hours*5.5);S.needs.rest=max(0,S.needs.rest-hours*4)}
export const pace=S=>S.needs?.on?.55+.45*min(1,min(S.needs.food,S.needs.rest)/30):1
// Paying: from the pocket, or from the bank by phone when the pocket is short. One payment, one line, from one place.
export function charge(S,{id,paise,why,party=''}){
 if(!(paise>=0))throw new Error('a payment cannot be negative');if(S.paise>=paise)return commit(S,{id,paise:-paise,why,party})
 if((S.bank||0)<paise)return {ok:false,reason:'funds'};if(id&&S.seen.includes(id))return {ok:false,reason:'repeat'}
 id=id||'t'+(++S.serial);S.bank-=paise;S.seen.push(id);S.ledger.push({id,paise:-paise,why:why+' (bank)',party,day:S.day,hour:+S.hour.toFixed(2),left:S.paise,bank:true});if(S.ledger.length>160)S.ledger.shift();return {ok:true,bank:true}
}
