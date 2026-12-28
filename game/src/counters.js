// What the public offices do for whoever comes to the counter: police, post, bank, visitor centre, services, fire, gallery.
// Every rupee goes through the same wallet and bank as the rest of the town, and each errand is written in the save once.
import * as C from './commerce.js'
import {arrived} from './desk.js'
import {inr} from './wallet.js'
import {EVENTS,happening} from './calendar.js'
import {SITES} from './landmarks.js'
import {fits} from './bag.js'
const SAFETY=['The Tallital turn is where the trucks brake late. Leave a car and a half.','In fog use the low beam. The high one lights the fog, not the road.','Uphill traffic has the right. Everybody knows it and nobody remembers.','If the road is wet, brake before the bend, never in it.']
const FIRES=['Dry pine needles burn like paper. In May we sleep in our boots.','She carries four thousand litres. On these roads that is a full day of steering.','The narrow lanes we reach on foot, with a rolled hose on each shoulder.','Nine calls in ten are a gas ring and a tea towel.']
const VALLEY=['The lake is the shape of an eye, and people have been arguing about whose for a thousand years.','The deep end is by Tallital, a little over twenty-seven metres. The town drinks from it.','The slope above the Flats came down in 1880, after two days of rain. The Flats are what it left.','The drains on Sher-ka-Danda are older than most of the houses. They are why the houses are still there.']
export function createOffices(g){
 const {S,data,w,say,pay,save,clock,once,did,trade}=g,one=(L,k=0)=>L[(S.day+k)%L.length]
 const talk=(p,line,back)=>say([[p.keeper,line]],back)
 const sights=()=>[1,3,5,7].map(k=>SITES[(S.day+k)%SITES.length]).filter((q,i,L)=>L.indexOf(q)===i).slice(0,4)
 // Rounds and the few things people carry for their own safety are sold here and nowhere else, against a card, with a daily limit.
 const LICENSED=[['rounds','Pistol rounds, a dozen',12,144],['cartridges','Rifle cartridges, five',5,125],['spray','Chilli spray',1,240],['lathi','Bamboo staff',1,180],['vest','Padded vest',1,3600],['rifle','Long rifle, with its paper',1,14000]]
 function licensed(p,back){
  if(!(S.items.idcard>0))return talk(p,'Your card first. No card, no counter.',back);if(S.record.arrests>3)return talk(p,'With your page in that book? No.',back)
  say([[p.keeper,'Everything here goes into the register, with your name beside it.']],null,[...LICENSED.map(([id,label,n,cost])=>({label:label+'  '+inr(cost),run(){if(['spray','lathi','vest','rifle'].includes(id)&&S.items[id]>0)return talk(p,'One is enough for anybody.',()=>licensed(p,back));const why=fits(S,id,n);if(why)return talk(p,why+'. Make some room first.',()=>licensed(p,back));if(did('licensed_'+id))return talk(p,'That is all for you today.',()=>licensed(p,back));if(!pay(cost,label,p.name))return talk(p,'Not enough. The register does not do credit.',()=>licensed(p,back));once('licensed_'+id);S.items[id]=(S.items[id]||0)+n;save();licensed(p,back)}})),{label:'Back',run:back}])
 }
 const OFFICE={
  police(p,back){return [
   {label:'Ask about the roads',run(){const shut=w.shutRoads?.()||[];talk(p,shut.length?'Works on '+shut.slice(0,2).join(' and ')+'. Follow the flagman. '+one(SAFETY):'All open this hour. '+one(SAFETY),back)}},
   {label:'Hand in something I found',run(){if(!once('found'))return talk(p,'You were here already today. Leave some luck for others.',back);const what=['a child’s glove','a bunch of three keys','a spectacle case','a bus pass'][S.day%4];S.standing=(S.standing||0)+1;save();talk(p,'Let me write it down: '+what+'. The owner will come, they always come. Thank you.',back)}},
   {label:'Buy from the licensed stores',run:()=>licensed(p,back)},
   {label:'Look at the cell',run:()=>talk(p,'Empty since Tuesday. The blanket is clean, before you ask.',back)}]},
  post(p,back){const wait=S.post.filter(q=>!q.got&&q.due<=S.day);return [
   {label:'Send a letter home  '+inr(15),run(){if(did('letter'))return talk(p,'One a day is plenty. Let them miss you.',back);if(!pay(15,'Letter posted',p.name))return talk(p,'Fifteen rupees, and it goes anywhere in the country.',back);once('letter');S.post.push({id:'l'+(++S.serial),who:S.who,due:S.day+3,what:'reply'});if(S.post.length>20)S.post.splice(0,S.post.length-20);save();talk(p,'Franked. Three days there and back, if the road behaves.',back)}},
   {label:'Anything for me?'+(wait.length?'  ·  '+wait.length:''),run(){const q=wait.find(q=>q.who===S.who);if(!q)return talk(p,wait.length?'There is, but the name on it is not yours.':'Nothing today. The bag comes up at eleven.',back);q.got=true;save();if(q.order)arrived(S,q.order);if(q.item){S.items[q.item]=(S.items[q.item]||0)+(q.n||1);save();return talk(p,'Sign here. '+(q.name||data.items[q.item]||'A parcel')+', by the feel of it.',back)}talk(p,'A letter, and it has been opened by nobody. “We are all well. Eat properly. Send a photograph of the lake.”',back)}}]},
  bank(p,back){const line=()=>'In the book: '+inr(S.bank/100)+'. In your pocket: '+inr(S.paise/100)+'.',move=n=>({label:(n>0?'Pay in ':'Take out ')+inr(Math.abs(n)),run(){if(!C.transfer(S,n))return talk(p,n>0?'You have less than that on you.':'There is less than that in the account.',desk);save();desk()}}),desk=()=>say([[p.keeper,line()]],null,[move(200),move(1000),move(-200),move(-1000),{label:'Everything into the book',run(){const n=Math.floor(S.paise/100);if(n>0&&C.transfer(S,n))save();desk()}},{label:'That is all',run:back}])
   return [{label:'Pay in or take out',run:desk},{label:'Read me the last entries',run(){const L=S.ledger.slice(-5).reverse();talk(p,L.length?L.map(l=>l.why+' '+(l.paise<0?'−':'+')+inr(Math.abs(l.paise)/100)).join('. ')+'.':'A clean page. A lovely sight, and a worrying one.',back)}}]},
  visitors(p,back){return [
   {label:'What is on this week?',run(){const now=happening(S.day,S.hour,S.weather),d=S.day%7,next=EVENTS.map(e=>({e,in:Math.min(...e.days.map(x=>(x-d+7)%7+(x===d&&S.hour>=e.to?7:0)))})).sort((a,b)=>a.in-b.in||a.e.from-b.e.from).slice(0,3);talk(p,(now.length?'Right now: '+now.map(e=>e.name).join(', ')+'. ':'')+next.map(({e,in:n})=>e.name+(n===0?' today':n===1?' tomorrow':' in '+n+' days')+' at '+clock(e.from)).join('. ')+'.',back)}},
   {label:'Mark somewhere worth seeing',run:()=>say([[p.keeper,'Legs, boat or cabin?']],null,[...sights().map(v=>({label:v.name,run(){w.mark({x:v.x,z:v.z});w.toast('Marked '+v.name,3);talk(p,'It is on your map. Start early.')}})),{label:'Back',run:back}])},
   {label:'What should I know about the lake?',run:()=>talk(p,one(VALLEY),back)}]},
  service(p,back){return w.bureau?.(p,back)||[
   {label:'Ask about papers',run:()=>talk(p,'Birth, death, house, water, vehicle. Two copies of everything and a photograph where you look honest.',back)}]},
  fire(p,back){return [
   {label:'Ask about the engine',run:()=>talk(p,one(FIRES),back)},
   {label:'Ask what to do in a fire',run:()=>talk(p,'Turn the gas off, get low, get out, count heads. Then call one-zero-one. In that order.',back)}]},
  gallery(p,back){return [
   {label:'Ask about the relief',run:()=>talk(p,'Carved from the survey heights. One metre on the table is about three kilometres on foot, and the hills are drawn twice as steep, which is how they feel.',back)},
   {label:'Ask about the valley',run:()=>talk(p,one(VALLEY,1),back)}]},
  showroom(p,back){return [{label:'Ask about the two on the discs',run:()=>talk(p,'The green one climbs. The blue one is for people with nowhere to be and every wish to get there.',back)}]},
  cyber(p,back){return w.desk?.(p,back)||[]}
 }
 return {counter:(p,back)=>OFFICE[p.kind]?.(p,back)||[]}
}
