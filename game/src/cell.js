// The telephone's own rules, without a screen: battery, signal, notices, money sent by phone, and how messages travel.
// Everything is kept in S.os (one per person) and in S.phone, so it goes into the save and changes hands with the person.
const {min,max,hypot,round,floor}=Math,clamp=(v,a,b)=>min(b,max(a,v))
export const WALLS=['boats','ridge','lamps','pines','night','plain'],TINTS=[['Lake','#1f6f6a'],['Buransh','#a8323e'],['Marigold','#b5751c'],['Pine','#3d6b3f'],['Dusk','#5a4a8a'],['Slate','#3c4b57']]
export const CASES=[['Clear',null],['Pine green','#24493b'],['Madder red','#7d2530'],['Mustard','#b98a2a'],['Ink blue','#22375c'],['Stone','#8b8a80']]
// Each person's own telephone on the first day.
const FIRST={ayaan:{wall:'boats',tint:0,shell:4,bio:'Came for a night. Pours the coffee now.'},meera:{wall:'lamps',tint:1,shell:2,bio:'Photographs of one lake, over and over.'},kabir:{wall:'night',tint:5,shell:3,bio:'If it rattles, bring it.'},arjun:{wall:'ridge',tint:3,shell:1,bio:'Mountains before breakfast. Guide, rider, slow talker.'}}
export function os(S){
 const o=S.os;if(o.bat==null){const f=FIRST[S.who]||FIRST.ayaan;Object.assign(o,{bat:86,plug:null,bright:.85,vol:.8,silent:false,air:false,wifi:true,torch:false,gentle:true,...f,news:[],wallet:0,pay:{pin:'',from:'bank',due:[],asks:[],paid:{}},chat:{},alarms:[],timer:null,watch:null,notes:[],recent:[],used:[],gram:{posts:[],liked:{},saved:{},follow:{},seen:{},stories:[],fans:0},n:0})}
 return o
}
export const nid=o=>++o.n
// ---- battery. Shares of a full charge in an hour of the town's clock (a minute of play).
export const USE={idle:.7,screen:2.2,bright:2.6,nav:3.2,film:9,video:8,call:2.4,torch:3.5,game:4.5,air:-.4}
export const PLUGS={home:{name:'Charging at home',rate:42},car:{name:'Charging in the vehicle',rate:26},bank:{name:'Charging from the power bank',rate:32},room:{name:'Charging at the hotel',rate:42},cafe:{name:'Charging at the cafe',rate:38}}
export const BANK=260 // what a full power bank holds, in the same shares
export function power(S,hours,use={}){
 const o=os(S);let n=USE.idle;for(const k in use)if(use[k]&&USE[k])n+=USE[k]*(k==='bright'?use[k]:1);if(o.air)n+=USE.air;if(o.torch)n+=USE.torch
 const was=o.bat;let up=0;if(o.plug){up=PLUGS[o.plug].rate*hours;if(o.plug==='bank'){o.store??=BANK;up=min(up,o.store,100-o.bat+.01);o.store=max(0,o.store-up);if(o.store<=0)o.plug=null}}
 o.bat=clamp(o.bat-n*hours*(o.gentle?.5:1)+up,0,100);if(o.bat<=0)o.torch=false
 return was>=15&&o.bat<15?'low':was>0&&o.bat<=0?'dead':was<100&&o.bat>=100?'full':''
}
export const dead=S=>os(S).bat<=0
// ---- signal. Three masts, and ground in between. `h(x,z)` gives the height of the ground.
export const MASTS=[['Tallital mast',150,20,1500],['Mallital mast',-1050,-1500,1700],['Snow View mast',-201,-1703,2300],['Bara Pathar mast',-1500,-420,1500]]
export function reach(x,z,h,{inside=false,under=false,storm=false}={}){
 if(under)return 0;let best=0;const y=h(x,z)+1.5
 for(const [,mx,mz,far] of MASTS){const d=hypot(mx-x,mz-z);if(d>far*1.5)continue;const my=h(mx,mz)+28;let block=0
  for(let i=1;i<12;i++){const t=i/12,g=h(x+(mx-x)*t,z+(mz-z)*t),l=y+(my-y)*t;if(g>l)block+=min(1.2,(g-l)/30)}
  best=max(best,4.6*(1-d/far/1.5)-block*.75)}
 best-=(inside?.5:0)+(storm?.7:0);return clamp(round(best),0,4)
}
export const linked=(S,net)=>!dead(S)&&(!os(S).air&&net.bars>0||os(S).wifi&&net.wifi)
export const bearer=(S,net)=>dead(S)?'':os(S).wifi&&net.wifi?'Wi-Fi':os(S).air?'Airplane mode':net.bars?['','2G','3G','4G','4G'][net.bars]:'No service'
// ---- notices
export function notice(S,app,title,text,go=null){const o=os(S);o.news.unshift({id:nid(o),app,title,text,go,day:S.day,hour:+S.hour.toFixed(2)});if(o.news.length>24)o.news.length=24;return o.news[0]}
// ---- money by telephone. The bank balance or the phone's own wallet pays; cash in the pocket is never touched.
export const digital=S=>(S.bank||0)+(os(S).wallet||0)
const row=(S,r)=>{const o={day:S.day,hour:+S.hour.toFixed(2),left:S.paise,by:'phone',...r};S.ledger.push(o);if(S.ledger.length>160)S.ledger.splice(0,S.ledger.length-160);return o}
const keep=(S,id)=>{S.seen.push(id);if(S.seen.length>600)S.seen.splice(0,S.seen.length-600)}
const source=(S,paise,from)=>{const o=os(S),L=from==='wallet'?['wallet','bank']:['bank','wallet'];return L.find(k=>(k==='bank'?S.bank:o.wallet)>=paise)||null}
const shift=(S,k,n)=>{if(k==='bank')S.bank+=n;else os(S).wallet+=n}
export const CATS={food:'Food and drink',travel:'Travel and fuel',home:'Home and land',wear:'Clothes',health:'Health',fun:'Outings',people:'People',other:'Other'}
export function category(why,party=''){const t=(why+' '+party).toLowerCase();return /fuel|petrol|diesel|charge|taxi|bus|fare|ropeway|boat|hire|service|tyre|oil|wash/.test(t)?'travel':/tea|coffee|samosa|cake|thali|bread|milk|dinner|lunch|cafe|bakery|sweet|water|juice|plate|sandwich/.test(t)?'food':/rent|land|plot|build|repair|room|bed|stay|hotel|lodge/.test(t)?'home':/jacket|coat|shawl|sweater|socks|boots|cap|muffler|gloves|tailor|wool|helmet/.test(t)?'wear':/clinic|hospital|aid|medicine|ward/.test(t)?'health':/ticket|film|zoo|golf|fair|snow view|entry/.test(t)?'fun':/^(to|sent|share|gift)\b/.test(t)?'people':'other'}
// Pays now, or not at all. `online` is asked first: without a line no money moves.
export function payBy(S,{id,paise,why,party='',cat,online=true,from}){
 if(!Number.isSafeInteger(paise)||paise<=0)return {ok:false,reason:'amount'};if(dead(S))return {ok:false,reason:'battery'};if(id&&S.seen.includes(id))return {ok:false,reason:'repeat'};if(!online)return {ok:false,reason:'network'}
 const k=source(S,paise,from||os(S).pay.from);if(!k)return {ok:false,reason:'funds'}
 id=id||'t'+(++S.serial);shift(S,k,-paise);keep(S,id);return {ok:true,receipt:row(S,{id,paise:-paise,why,party,from:k,cat:cat||category(why,party),ref:ref(id,S.day)})}
}
export const ref=(id,day)=>{let h=2166136261;for(const c of id+'/'+day)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return 'NP'+String(h).padStart(10,'0')}
export const WHY={funds:'Not enough in the account',network:'No network. Nothing was taken',battery:'The phone has run down',repeat:'Already paid once',amount:'Enter an amount',pin:'That is not the PIN'}
export function refund(S,id,why='Refund'){const r=S.ledger.find(l=>l.id===id&&l.by==='phone'&&l.paise<0);if(!r||r.back)return false;r.back=true;shift(S,r.from,-r.paise);keep(S,id+'.back');row(S,{id:id+'.back',paise:-r.paise,why:why+': '+r.why,party:r.party,from:r.from,cat:r.cat,ref:ref(id+'.back',S.day)});return true}
export function receive(S,{id,paise,why,party='',cat='people'}){if(!(paise>0)||id&&S.seen.includes(id))return false;id=id||'t'+(++S.serial);S.bank+=paise;keep(S,id);row(S,{id,paise,why,party,from:'bank',cat,ref:ref(id,S.day)});return true}
// To a person. Without a line it waits with the money set aside, goes through later, or comes back after three hours.
export function send(S,{to,name,paise,note='',online=true,cat='people'}){
 const id='p'+(++S.serial),r=payBy(S,{id,paise,why:'To '+name+(note?' · '+note:''),party:to,cat,online:true});if(!r.ok)return r
 if(!online){r.receipt.state='pending';os(S).pay.due.push({id,at:S.day*24+S.hour,to,name})}
 return {ok:true,receipt:r.receipt,pending:!online}
}
export function settleDue(S,online){const D=os(S).pay.due,out=[];for(let i=D.length-1;i>=0;i--){const d=D[i],r=S.ledger.find(l=>l.id===d.id);if(online){if(r)delete r.state;out.push({...d,ok:true});D.splice(i,1)}else if(S.day*24+S.hour-d.at>3){if(r)r.state='failed';refund(S,d.id,'Not sent');out.push({...d,ok:false});D.splice(i,1)}}return out}
export function topUp(S,paise){const o=os(S);if(paise>0&&S.bank<paise||paise<0&&o.wallet<-paise)return false;S.bank-=paise;o.wallet+=paise;return true}
export function spent(S,days=30){const out={},from=S.day-days;let all=0;for(const l of S.ledger)if(l.paise<0&&l.cat!=='cash'&&l.day>from&&!l.back&&l.state!=='failed'){const k=l.cat||category(l.why,l.party);out[k]=(out[k]||0)-l.paise;all-=l.paise}return {all,by:Object.entries(out).sort((a,b)=>b[1]-a[1])}}
// Ask somebody for money, or split a bill between those present. They pay their own part, once.
export function ask(S,{of,name,paise,why}){const o=os(S),a={id:'a'+(++S.serial),of,name,paise,why,day:S.day,hour:S.hour,state:'open'};o.pay.asks.unshift(a);if(o.pay.asks.length>20)o.pay.asks.length=20;return a}
export function splitBill(S,{paise,why,among}){const n=among.length+1,part=floor(paise/n);return part>0?among.map(m=>ask(S,{of:m.id,name:m.name,paise:part,why:'Share of '+why})):[]}
export function honour(S,id,ok=true){const a=os(S).pay.asks.find(a=>a.id===id);if(!a||a.state!=='open')return false;a.state=ok?'paid':'declined';return !ok||receive(S,{id:'got'+id,paise:a.paise,why:'From '+a.name+' · '+a.why,party:a.of})}
// ---- the machine in the wall: cash and the account, never both at once
export function teller(S,paise){
 if(!Number.isSafeInteger(paise)||!paise)return {ok:false,reason:'amount'};if(paise>0&&paise%10000)return {ok:false,reason:'Notes of ₹100, ₹200 and ₹500 only'};if(paise>0&&S.bank<paise)return {ok:false,reason:WHY.funds};if(paise<0&&S.paise<-paise)return {ok:false,reason:'You do not have that much cash'};if(paise>2000000)return {ok:false,reason:'₹20,000 at a time'}
 const id='atm'+(++S.serial);S.bank-=paise;S.paise+=paise;keep(S,id);return {ok:true,receipt:row(S,{id,paise,why:paise>0?'Cash from the machine':'Cash paid in',party:'Lake Town Bank',by:'atm',cat:'cash',ref:ref(id,S.day),bank:S.bank})}
}
// ---- messages. A mark goes from waiting to sent, delivered and read as the line, the hour and the reader allow.
export const thread=(S,id)=>S.phone.threads[id]??=[]
export const meta=(S,id)=>os(S).chat[id]??={}
export function post(S,id,m){const T=thread(S,id),o=os(S),q={n:nid(o),day:S.day,hour:+S.hour.toFixed(2),at:round(S.played),...m};if(q.me){q.read=true;q.mark=q.mark??0}else q.read=!!m.read;T.push(q);if(T.length>60)T.shift();if(q.img){const L=T.filter(m=>m.img);if(L.length>8){const m=L[0];delete m.img;delete m.frames;m.text=m.text||'Photo'}}return q}
export function carry(S,{online,awake,late}){let moved=0;for(const id in S.phone.threads)for(const m of S.phone.threads[id]){if(!m.me||m.mark==null||m.mark>2)continue;const wait=S.played-(m.at||0);if(m.mark===0&&online){m.mark=1;m.at=round(S.played);moved++}else if(m.mark===1&&online&&awake(id)&&wait>=1){m.mark=2;moved++}else if(m.mark===2&&awake(id)&&wait>=(late?.(id)??4)){m.mark=3;moved++}}return moved}
export const TICKS=['◷','✓','✓✓','✓✓']
export const REACT=['👍','❤️','😂','😮','🙏']
export function react(S,id,n,e){const m=thread(S,id).find(m=>m.n===n);if(!m)return false;m.like=m.like===e?undefined:e;return true}
export function unsend(S,id,n){const m=thread(S,id).find(m=>m.n===n);if(!m)return false;if(m.me){for(const k of ['img','frames','place','re','voice'])delete m[k];m.text='You deleted this message';m.gone=true;delete m.mark}else{const T=thread(S,id);T.splice(T.indexOf(m),1)}return true}
export const unread=(S,id)=>meta(S,id).quiet&&0||thread(S,id).filter(m=>!m.me&&!m.read).length
// ---- a page of one's own on NainiGram: how far a picture travels depends on what it shows, when, and how it was taken
export const fame=(S,p)=>{let s=8+(S.os.gram.fans||0)*.09,t=(p.subject||'').toLowerCase();if(/lake|boat|naini/.test(t))s+=14;if(/snow view|peak|tiffin|ridge|himalaya|zoo/.test(t))s+=11;if(p.hour<8||p.hour>16.4&&p.hour<19)s+=12;if(p.weather==='snow')s+=22;if(p.weather==='fog')s+=10;if(p.weather==='rain'||p.weather==='storm')s+=6;if(p.frames)s+=9;if(p.people)s+=5;if(p.edit)s+=5;s+=min(3,(p.tags||[]).length)*4;if(p.caption)s+=4;return round(s*(1+(S.skill?.photo||0)*.02))}
export function grow(S,p,hours){const f=p.fame??fame(S,p),want=round(f*(1-Math.exp(-hours/7)));p.fame=f;const d=max(0,want-(p.likes||0));p.likes=(p.likes||0)+d;S.os.gram.fans=round(((S.os.gram.fans||0)+d*.06)*100)/100;return d}
// ---- a calculator that only knows sums
export function sum(text){
 let i=0;const t=String(text).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s/g,''),bad=()=>{throw new Error('?')}
 const num=()=>{if(t[i]==='('){i++;const v=add();if(t[i++]!==')')bad();return v}if(t[i]==='-'){i++;return -num()}const m=/^\d*\.?\d+|^\d+\.?/.exec(t.slice(i));if(!m)bad();i+=m[0].length;let v=+m[0];while(t[i]==='%'){i++;v/=100}return v}
 const mul=()=>{let v=num();while(t[i]==='*'||t[i]==='/'){const o=t[i++],b=num();if(o==='/'&&b===0)bad();v=o==='*'?v*b:v/b}return v},add=()=>{let v=mul();while(t[i]==='+'||t[i]==='-')v=t[i++]==='+'?v+mul():v-mul();return v}
 try{const v=add();if(i<t.length||!Number.isFinite(v))return null;return +v.toPrecision(12)}catch{return null}
}
