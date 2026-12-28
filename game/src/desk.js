// Pahad Desk: what the computers of the town know and do. Accounts, files, mail, printing, the town's own web, orders and seats.
// Rules only, no pictures. Everything lives in `S.net`, on the town's one clock, and money moves only through the wallet,
// each time under an id that is honoured once. Nothing here reaches past the game: every address is looked up in lists of our own.
import {roll,take,shelf,owe} from './commerce.js'
import {commit,inr} from './wallet.js'
const {max,min,floor,round,ceil}=Math
export const CAP={files:120,bytes:400000,threads:40,pubs:60,sheets:40,jobs:40,name:48},FOLDERS=[['pictures','Pictures'],['designs','Designs'],['papers','Papers'],['programs','Programs']]
export const KINDS={folder:'Folder',photo:'Photograph',clip:'Clip',design:'Design',picture:'Picture',text:'Letter',program:'Program',scan:'Scan',sheet:'Bill',recipe:'Recipe',pattern:'Garment pattern',plan:'Building plan'}
const clean=t=>String(t??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim()
export const now=S=>S.day*24+S.hour
const personal=()=>({files:{},mail:[],marks:['town','market','buses'],trail:[],scores:{ridge:{level:1,best:{}},loom:{level:1,best:{}}},game:null,open:[],cart:[],read:{}})
export function net(S){return S.net??={v:1,seq:0,people:{},sits:[],jobs:[],sheets:[],pubs:[],orders:[],offers:[],walls:{},shop:{paper:40,ink:60,colour:45,rates:{hour:30,print:5,colour:15},faulty:[4],takings:0,shift:null,receipts:[],served:[]},asks:[]}}
export const next=(N,p)=>p+(++N.seq)
export function person(S,id){const N=net(S);if(!N.people[id]){const p=N.people[id]=personal();for(const [k,name] of FOLDERS)p.files[k]={id:k,name,kind:'folder',in:'',day:S.day,hour:0,fixed:true}}return N.people[id]}
export const guest=id=>/^guest/.test(id)
// ---- files. An id never changes, whatever the file is called and wherever it lies.
export const weigh=f=>120+(f.data==null?0:JSON.stringify(f.data).length)
export const used=p=>Object.values(p.files).reduce((n,f)=>n+weigh(f),0)
export const inside=(p,id)=>Object.values(p.files).filter(f=>f.in===id&&!f.gone).sort((a,b)=>(b.kind==='folder')-(a.kind==='folder')||a.name.localeCompare(b.name))
export const trashed=p=>Object.values(p.files).filter(f=>f.gone&&!p.files[f.in]?.gone)
export function pathOf(p,id){const out=[];for(let f=p.files[id],n=0;f&&n<40;f=p.files[f.in],n++)out.unshift(f.name);return out}
const lost=(p,f)=>{for(let n=0;f&&n<200;f=p.files[f.in],n++)if(f.gone)return true;return false}
const under=(p,id,root)=>{for(let f=p.files[id],n=0;f&&n<200;f=p.files[f.in],n++)if(f.id===root)return true;return false}
const free=(p,where,name,except)=>{name=clean(name).slice(0,CAP.name)||'Untitled';const taken=new Set(Object.values(p.files).filter(f=>f.in===where&&!f.gone&&f.id!==except).map(f=>f.name.toLowerCase()));let out=name;for(let k=2;taken.has(out.toLowerCase());k++)out=name.slice(0,CAP.name-5)+' ('+k+')';return out}
export function make(S,who,{name,kind='text',in:where='papers',data=null}){
 const p=person(S,who);if(!KINDS[kind]||where&&p.files[where]?.kind!=='folder')return {no:'There is no such folder.'};if(Object.keys(p.files).length>=CAP.files)return {no:'This account holds '+CAP.files+' files. Empty the trash.'}
 const f={id:next(net(S),'f'),name:free(p,where,name),kind,in:where,day:S.day,hour:+S.hour.toFixed(2),data};if(used(p)+weigh(f)>CAP.bytes)return {no:'There is no room left. Empty the trash.'};p.files[f.id]=f;return {ok:f}}
export function write(S,who,id,data){const p=person(S,who),f=p.files[id];if(!f||f.kind==='folder')return {no:'That file is gone.'};const old=weigh(f),n=120+JSON.stringify(data).length;if(used(p)-old+n>CAP.bytes)return {no:'There is no room left to save this.'};f.data=data;f.day=S.day;f.hour=+S.hour.toFixed(2);return {ok:f}}
export function rename(S,who,id,name){const p=person(S,who),f=p.files[id];if(!f||f.fixed)return {no:'This one keeps its name.'};if(!clean(name))return {no:'It needs a name.'};f.name=free(p,f.in,name,id);return {ok:f}}
export function move(S,who,id,to){const p=person(S,who),f=p.files[id];if(!f||f.fixed)return {no:'This one stays where it is.'};if(p.files[to]?.kind!=='folder'||p.files[to].gone)return {no:'There is no such folder.'};if(under(p,to,id))return {no:'A folder cannot go inside itself.'};f.name=free(p,to,f.name,id);f.in=to;return {ok:f}}
export function duplicate(S,who,id,to){const p=person(S,who),f=p.files[id];if(!f||f.gone)return {no:'That file is gone.'};to??=f.in;if(to===''||under(p,to,id))return {no:'It cannot be copied there.'}
 const kids=f.kind==='folder'?inside(p,id):[],r=make(S,who,{name:to===f.in?f.name+' copy':f.name,kind:f.kind,in:to,data:f.data==null?null:JSON.parse(JSON.stringify(f.data))});if(r.no)return r;for(const k of kids){const q=duplicate(S,who,k.id,r.ok.id);if(q.no)return q}return r}
export function trash(S,who,id){const p=person(S,who),f=p.files[id];if(!f||f.fixed)return {no:'This one cannot be thrown away.'};f.gone=S.day;return {ok:f}}
export function restore(S,who,id){const p=person(S,who),f=p.files[id];if(!f?.gone)return {no:'It is not in the trash.'};delete f.gone;if(!p.files[f.in]||p.files[f.in].gone)f.in='papers';f.name=free(p,f.in,f.name,id);return {ok:f}}
export function empty(S,who){const p=person(S,who);let n=0;for(let again=true;again;){again=false;for(const f of Object.values(p.files))if(f.gone||f.in&&!p.files[f.in]){delete p.files[f.id];n++;again=true}}return n}
export function find(p,q){q=clean(q).toLowerCase();return q?Object.values(p.files).filter(f=>!f.fixed&&!lost(p,f)&&(f.name.toLowerCase().includes(q)||KINDS[f.kind].toLowerCase().includes(q))):[]}
export const recent=p=>Object.values(p.files).filter(f=>f.kind!=='folder'&&!lost(p,f)).sort((a,b)=>b.day*24+b.hour-a.day*24-a.hour).slice(0,8)
// Photographs taken with the phone, once each. The phone keeps its own.
export function unload(S,who){const p=person(S,who);let n=0;for(const q of S.phone.photos){const tag=q.day+':'+q.hour+':'+q.x;if(Object.values(p.files).some(f=>f.tag===tag))continue;const r=make(S,who,{name:q.subject,kind:q.frames?'clip':'photo',in:'pictures',data:{img:q.img,...(q.frames?{frames:q.frames}:null),subject:q.subject,weather:q.weather,x:q.x,z:q.z}});if(r.no)return {n,no:r.no};r.ok.tag=tag;r.ok.day=q.day;r.ok.hour=q.hour;n++}return {n}}
// ---- seats. Townspeople come and go by the hour, the same way for everyone who asks.
export const SEATS=8,DOING=[['writing a resume','types'],['playing Ridge Dispatch','types'],['checking an exam result','reads'],['calling a cousin abroad','talks'],['booking a train','types'],['editing a wedding album','reads'],['filling in a form','types'],['watching a match','reads']]
const busy=h=>h<9?.1:h<11?.3:h<14?.45:h<16?.35:h<20?.6:.3
export function sitter(S,n,t=now(S)){ // a stay is one or two whole hours
 const day=floor(t/24),h=floor(t%24);if(h<8||h>=22)return null;const come=k=>k>=8&&roll('seat'+n+':'+day+':'+k)<busy(k),long=k=>roll('stay'+n+':'+day+':'+k)<.4?2:1
 for(const k of [h,h-1])if(come(k)&&!(k>8&&come(k-1)&&long(k-1)===2)&&k+long(k)>h){const what=DOING[floor(roll('do'+n+day+k)*DOING.length)];return {from:day*24+k,until:min(day*24+k+long(k),day*24+22),what:what[0],pose:what[1],look:floor(roll('who'+n+day+k)*1000)}}
 return null}
export const mineAt=(S,n,t=now(S))=>net(S).sits.find(q=>q.seat===n&&q.state!=='over'&&t>=q.from-1e-6&&t<q.until)
export function seat(S,n,t=now(S)){const N=net(S);if(N.shop.faulty.includes(n))return {state:'faulty'};const m=mineAt(S,n,t);if(m)return {state:m.state==='on'?'taken':'reserved',sit:m,until:m.until};const g=sitter(S,n,t);if(g)return {state:'taken',by:g,until:g.until};const soon=sitter(S,n,t+.5),b=N.sits.find(q=>q.seat===n&&q.state==='booked'&&q.from>t&&q.from<t+1);return b?{state:'reserved',sit:b,until:b.until}:soon?{state:'reserved',until:soon.until}:{state:'free'}}
export const price=(S,hours)=>round(net(S).shop.rates.hour*hours)
// Book a place for later or for now. It is paid for once, at the start.
export function book(S,{seat:n,from,hours,who=S.who,asGuest=false}){
 const N=net(S),t=now(S),until=from+hours;if(!(hours>=.5&&hours<=3))return {no:'From half an hour to three hours.'};if(from<t-.01||floor(from/24)!==floor((until-.01)/24)||from%24<8||(until-.001)%24>=22)return {no:'We are open from eight to ten.'}
 if(N.shop.faulty.includes(n))return {no:'Number '+n+' is out of order.'};for(let q=from;q<until;q+=.25)if(sitter(S,n,q))return {no:'Somebody has number '+n+' then.'};if(N.sits.some(q=>q.seat===n&&q.state!=='over'&&q.from<until&&q.until>from))return {no:'Number '+n+' is booked then.'}
 if(N.sits.some(q=>q.who===who&&q.state!=='over'&&q.from<until&&q.until>from))return {no:'You already have a place at that hour.'}
 const id=next(N,'s'),pay=commit(S,{id:'seat:'+id,paise:-price(S,hours)*100,why:'Terminal '+n+', '+(hours===.5?'half an hour':hours+' h'),party:'Pahad Desk'});if(!pay.ok)return {no:'You need '+inr(price(S,hours))+'.'}
 const s={id,seat:n,who,as:asGuest?'guest:'+id:who,from,until,state:'booked',paid:price(S,hours),more:0};N.sits.push(s);receipt(S,'Terminal '+n,s.paid);if(N.sits.length>30)N.sits.splice(0,N.sits.length-30);return {ok:s}}
function receipt(S,what,rs){const c=net(S).shop;c.receipts.push({what,rs,day:S.day,hour:+S.hour.toFixed(2)});if(c.receipts.length>40)c.receipts.shift();if(c.shift)c.takings+=rs}
export function sitDown(S,id){const s=net(S).sits.find(q=>q.id===id);if(!s||s.state==='over')return {no:'That booking is over.'};if(s.who!==S.who)return {no:'That is not your booking.'};if(now(S)<s.from-.01)return {no:'It starts later.'};if(now(S)>=s.until){close(S,s);return {no:'Your time is up.'}}s.state='on';person(S,s.as);return {ok:s}}
export function longer(S,id,hours=.5){const N=net(S),s=N.sits.find(q=>q.id===id);if(!s||s.state==='over')return {no:'Your time is up.'};const to=s.until+hours;if((to-.001)%24>=22||floor((to-.01)/24)!==floor(s.from/24))return {no:'We close at ten.'};for(let q=s.until;q<to;q+=.25)if(sitter(S,s.seat,q))return {no:'Somebody has this place next.'};if(N.sits.some(q=>q!==s&&q.seat===s.seat&&q.state!=='over'&&q.from<to&&q.until>s.until-.001))return {no:'This place is booked next.'}
 const c=price(S,hours),r=commit(S,{id:'seat:'+id+':'+(s.more+1),paise:-c*100,why:'More time at terminal '+s.seat,party:'Pahad Desk'});if(!r.ok)return {no:'You need '+inr(c)+'.'};s.more++;s.until=to;s.paid+=c;s.warned=0;receipt(S,'More time, terminal '+s.seat,c);return {ok:s}}
// The end of a stay. A guest leaves nothing behind, an account keeps its files and its open windows.
export function close(S,s){if(s.state==='over')return;s.state='over';const N=net(S);if(guest(s.as)){delete N.people[s.as];for(const j of N.jobs)if(j.as===s.as&&['queued','paper','held'].includes(j.state))j.state='off'}}
export const leave=(S,id)=>{const s=net(S).sits.find(q=>q.id===id);if(s?.state==='on'){close(S,s);return true}return false}
export const pause=(S,id)=>{const s=net(S).sits.find(q=>q.id===id);if(s?.state==='on')s.state='booked'}
// ---- printing. A page is paid for when it lies in the tray, once.
export const cost=(S,copies,colour)=>copies*net(S).shop.rates[colour?'colour':'print']
export function print(S,as,{name,doc,copies=1,colour=false}){const N=net(S);copies=min(20,max(1,floor(copies)));if(!doc)return {no:'There is nothing on the page.'};if(N.jobs.filter(j=>['queued','paper','held'].includes(j.state)).length>=8)return {no:'The queue is full. Wait for a page.'};const j={id:next(N,'p'),who:S.who,as,name:clean(name).slice(0,CAP.name),doc:JSON.parse(JSON.stringify(doc)),copies,colour,made:0,state:'queued',rs:cost(S,copies,colour),day:S.day};N.jobs.push(j);while(N.jobs.length>CAP.jobs){const i=N.jobs.findIndex(q=>['done','off'].includes(q.state));if(i<0)break;N.jobs.splice(i,1)}return {ok:j}}
export function printer(S,seconds){ // moves the queue on; returns what just happened
 const N=net(S),c=N.shop,j=N.jobs.find(q=>q.state==='queued'||q.state==='paper'||q.state==='held');if(!j)return null
 if(c.paper<1||(j.colour?c.colour:c.ink)<1){if(j.state!=='paper'){j.state='paper';return {what:'empty',job:j,of:c.paper<1?'paper':'ink'}}return null}
 if(j.state==='held'&&S.who!==j.who)return null
 j.state='queued';j.t=(j.t||0)+seconds;if(j.t<3)return null;j.t=0;c.paper--;c[j.colour?'colour':'ink']--;j.made++
 if(j.made<j.copies)return {what:'page',job:j}
 return finish(S,j)}
function finish(S,j){const purse=S.who===j.who?S:S.people[j.who];if(!purse)return null
 if(S.who===j.who){const r=commit(S,{id:'print:'+j.id,paise:-j.rs*100,why:'Printing: '+j.name,party:'Pahad Desk'});if(!r.ok&&r.reason==='funds'){j.state='held';j.made--;const c=net(S).shop;c.paper++;c[j.colour?'colour':'ink']++;return {what:'held',job:j}}}
 else if(!S.seen.includes('print:'+j.id)){if((purse.paise||0)<j.rs*100){j.state='held';j.made--;return {what:'held',job:j}}purse.paise-=j.rs*100;S.seen.push('print:'+j.id);purse.ledger?.push({id:'print:'+j.id,paise:-j.rs*100,why:'Printing: '+j.name,party:'Pahad Desk',day:S.day,hour:+S.hour.toFixed(2),left:purse.paise})}
 j.state='tray';receipt(S,'Printing, '+j.copies+(j.copies===1?' page':' pages'),j.rs);return {what:'ready',job:j}}
export function cancel(S,id){const j=net(S).jobs.find(q=>q.id===id);if(!j||!['queued','paper','held'].includes(j.state))return {no:'It is printed already.'};if(j.who!==S.who)return {no:'That is not your page.'};j.state='off';return {ok:j}}
export const tray=S=>net(S).jobs.filter(j=>j.state==='tray'&&j.who===S.who)
export function collect(S){const N=net(S),out=tray(S);for(const j of out){j.state='done';for(let i=0;i<j.copies&&N.sheets.length<CAP.sheets;i++)N.sheets.push({id:next(N,'h'),who:S.who,name:j.name,doc:j.doc,colour:j.colour,from:j.id});S.items.sheet=mine(S).length}for(const j of out)delete j.doc;return out}
export const mine=S=>net(S).sheets.filter(h=>h.who===S.who&&!h.at)
const count=S=>{const n=mine(S).length;if(n)S.items.sheet=n;else delete S.items.sheet}
export function refill(S,what){const c=net(S).shop,[n,rs]={paper:[40,120],ink:[60,350],colour:[45,520]}[what]||[];if(!n)return {no:'There is no such thing.'};if(c[what]>=n*2)return {no:'There is plenty.'};const r=commit(S,{paise:-rs*100,why:{paper:'A ream of paper',ink:'Black ink',colour:'Colour ink'}[what],party:'Pahad Desk'});if(!r.ok)return {no:'You need '+inr(rs)+'.'};c[what]+=n;return {ok:c}}
// A sheet goes on a wall, to a friend, or into the post. It is only ever in one place.
export function hang(S,sheet,store){const N=net(S),h=mine(S).find(q=>q.id===sheet);if(!h)return {no:'You do not have that sheet.'};const old=N.sheets.find(q=>q.at===store);if(old)delete old.at;h.at=store;h.since=S.day;count(S);return {ok:h}}
export function unhang(S,store){const h=net(S).sheets.find(q=>q.at===store);if(!h)return null;delete h.at;count(S);return h}
export function hand(S,sheet,to){const N=net(S),i=N.sheets.findIndex(q=>q.id===sheet&&q.who===S.who&&!q.at);if(i<0)return null;const [h]=N.sheets.splice(i,1);(N.given??=[]).push({to,name:h.name,day:S.day});if(N.given.length>30)N.given.shift();count(S);return h}
export const onWall=(S,store)=>N_(S)?.sheets.find(h=>h.at===store)||null
const N_=S=>S.net
// ---- mail. An answer changes the world once; the letter remembers that it was given.
export const box=(S,who)=>person(S,who).mail
export function mail(S,who,{from,subject,text,files=[],act=null,key=null}){const p=person(S,who);if(key&&p.mail.some(t=>t.key===key))return null;const t={id:next(net(S),'m'),key,from,subject,act,news:true,msgs:[{text,files,day:S.day,hour:+S.hour.toFixed(2)}]};p.mail.push(t);while(p.mail.length>CAP.threads){const i=p.mail.findIndex(q=>!q.act||q.act.done);p.mail.splice(max(0,i),1)}return t}
export function send(S,who,{to,subject,text,files=[],thread=null}){const p=person(S,who),m={me:true,text:clean(text).slice(0,600),files:files.map(id=>p.files[id]).filter(Boolean).map(f=>({name:f.name,kind:f.kind,data:f.data})),day:S.day,hour:+S.hour.toFixed(2)};if(!m.text&&!m.files.length)return {no:'There is nothing in it yet.'}
 let t=thread&&p.mail.find(q=>q.id===thread);if(!t){if(!to)return {no:'Who is it for?'};t={id:next(net(S),'m'),from:to,subject:clean(subject).slice(0,60)||'(no subject)',act:null,msgs:[]};p.mail.push(t)}t.msgs.push(m);t.due=now(S)+1+roll(t.id+t.msgs.length)*3;p.draft=null;return {ok:t}}
export function answer(S,who,id,yes){const t=person(S,who).mail.find(q=>q.id===id),a=t?.act;if(!a||a.done)return null;a.done=yes?'yes':'no';t.msgs.push({me:true,text:yes?a.yes:a.no,files:[],day:S.day,hour:+S.hour.toFixed(2)});return yes?a:{...a,kind:'none'}}
export const unread=(S,who)=>N_(S)?.people[who]?.mail.filter(t=>t.news).length||0
// ---- what is published. The public copy is its own: changing the draft afterwards does not change it.
export function publish(S,who,file,{title,text=''}){const N=net(S),p=person(S,who),f=p.files[file];if(!f||!['photo','clip','design','picture'].includes(f.kind))return {no:'Only photographs, clips and designs can be shown.'};if(guest(who))return {no:'A guest cannot publish. Sign in first.'};const same=N.pubs.find(q=>q.of===file&&!q.off);if(same)return {no:'This is already on the Square.'}
 const q={id:next(N,'u'),of:file,by:who,kind:f.kind,title:clean(title||f.name).slice(0,60),text:clean(text).slice(0,200),data:JSON.parse(JSON.stringify(f.data)),day:S.day,hour:+S.hour.toFixed(2),t:now(S)};N.pubs.push(q);if(N.pubs.length>CAP.pubs)N.pubs.shift();return {ok:q}}
export const withdraw=(S,who,id)=>{const q=net(S).pubs.find(q=>q.id===id&&q.by===who);if(q)q.off=true;return !!q}
export function seen(S,q,t=now(S)){const age=max(0,(q.off?0:t-q.t)),words=min(4,(q.title+' '+q.text).split(/\s+/).filter(w=>w.length>3).length),lift={clip:150,photo:90,design:70,picture:70}[q.kind]*(.6+.9*roll(q.id+q.title))*(1+.12*words)*(q.data?.weather&&q.data.weather!=='clear'?1.25:1),views=floor(lift*(1-Math.exp(-age/26))),likes=floor(views*(.10+.16*roll('l'+q.id)));return {views,likes}}
export function fame(S,who){const L=net(S).pubs.filter(q=>q.by===who),all=L.reduce((n,q)=>{const s=seen(S,q);return {views:n.views+s.views,likes:n.likes+s.likes}},{views:0,likes:0});return {...all,posts:L.length,followers:floor(all.likes/6+all.views/40)}}
// ---- the market. It sells what is really on the shelves, and what people of the town offer themselves.
export function catalogue(S,stores){const out=[];for(const s of stores)for(const i of s.items||[])if(i.keep){const n=shelf(S,s,i);out.push({key:s.id+'/'+i.id,store:s,item:i,name:i.name,price:i.price,stock:n===Infinity?9:n,seller:s.name})}return out}
export const POSTAGE=40
export function order(S,stores,key,{n=1,ship='pickup'}={}){const c=catalogue(S,stores).find(q=>q.key===key),N=net(S);if(!c)return {no:'That is not sold any more.'};n=min(9,max(1,floor(n)));if(c.stock<n)return {no:c.stock?'Only '+c.stock+' left today.':'Sold out for today.'}
 const id=next(N,'o'),rs=c.price*n+(ship==='post'?POSTAGE:0),r=commit(S,{id:'order:'+id,paise:-rs*100,why:c.name+(n>1?' × '+n:'')+', ordered',party:c.seller});if(!r.ok)return {no:'You need '+inr(rs)+'.'}
 for(let i=0;i<n;i++)take(S,c.store,c.item);const o={id,who:S.who,store:c.store.id,item:c.item.id,name:c.name,seller:c.seller,n,rs,ship,placed:S.day,due:S.day+(ship==='post'?1+floor(roll(id)*2):0),state:'placed'}
 if(ship==='post'){S.post.push({id:'parcel:'+id,who:S.who,due:o.due,item:o.item,n,name:o.name,order:id})}N.orders.push(o);if(N.orders.length>40)N.orders.shift();return {ok:o}}
export function status(S,o){if(o.state!=='placed')return {got:'Received',off:'Called off'}[o.state];if(o.ship==='pickup')return 'Ready at '+o.seller;return o.due<=S.day?'At the post office':'In the post, due day '+o.due}
export function arrived(S,id){const o=N_(S)?.orders.find(q=>q.id===id);if(o&&o.state==='placed')o.state='got'}
export function pickup(S,store){const out=[];for(const o of N_(S)?.orders||[])if(o.store===store&&o.who===S.who&&o.ship==='pickup'&&o.state==='placed'&&!o.fit){o.state='got';S.items[o.item]=(S.items[o.item]||0)+o.n;out.push(o)}return out}
export const waiting=(S,store)=>(N_(S)?.orders||[]).filter(o=>o.store===store&&o.who===S.who&&o.ship==='pickup'&&o.state==='placed'&&!o.fit)
export function callOff(S,id){const o=net(S).orders.find(q=>q.id===id);if(!o||o.who!==S.who||o.state!=='placed'||o.placed!==S.day)return {no:'It is on its way already.'};o.state='off';S.post=S.post.filter(q=>q.order!==id);const k=S.stock[o.store];if(k?.day===S.day)k.gone[o.item]=max(0,(k.gone[o.item]||0)-o.n);commit(S,{id:'refund:'+id,paise:o.rs*100,why:'Refund: '+o.name,party:o.seller});return {ok:o}}
// Something of one's own, or prints of a design. It leaves the bag when it is offered, and the money comes to the bank once.
export function offer(S,{item,sheet,name,rs}){const N=net(S);rs=round(rs);if(!(rs>=5&&rs<=5000))return {no:'Ask between ₹5 and ₹5,000.'};let h=null;if(sheet){h=mine(S).find(q=>q.id===sheet);if(!h)return {no:'You do not have that sheet.'};h.at='market'}else{if(!(S.items[item]>0))return {no:'You do not have one to sell.'};if(!--S.items[item])delete S.items[item]}count(S)
 const o={id:next(N,'a'),who:S.who,item:item||null,sheet:sheet||null,name:h?'Print: '+h.name:name,rs,day:S.day,t:now(S),state:'open'};N.offers.push(o);if(N.offers.length>30)N.offers.shift();return {ok:o}}
export function takeBack(S,id){const o=net(S).offers.find(q=>q.id===id&&q.who===S.who&&q.state==='open');if(!o)return null;o.state='off';if(o.sheet){const h=net(S).sheets.find(q=>q.id===o.sheet);if(h)delete h.at}else S.items[o.item]=(S.items[o.item]||0)+1;count(S);return o}
export function market(S,worth){const out=[];for(const o of N_(S)?.offers||[]){if(o.state!=='open'||o.who!==S.who)continue;const fair=o.sheet?60:worth(o.item)*.7,p=max(.02,min(.9,1.05-o.rs/(fair||40)*.55)),hours=4+roll(o.id+'sold')*20/p;if(now(S)-o.t<hours)continue;o.state='sold';owe(S,{id:'sale:'+o.id,paise:o.rs*100,why:'Sold: '+o.name,hour:S.hour,day:S.day});if(o.sheet)N_(S).sheets=N_(S).sheets.filter(h=>h.id!==o.sheet);out.push(o)}return out}
// ---- minding the desk: customers with small errands, a till that is counted, and a share for whoever worked
const ERRANDS=[['Two copies of a resume',['print','print'],20],['An old photograph, scanned and printed',['scan','colour'],45],['A bus timetable, large',['colour'],25],['A form scanned to a file',['scan'],15],['A certificate, two copies in colour',['colour','colour'],40],['Exam papers, three sheets',['print','print','print'],25]]
export function openShift(S){const c=net(S).shop;if(c.shift||c.last===S.day)return {no:c.shift?'You are on already.':'One shift a day is enough.'};if(S.hour<8||S.hour>20)return {no:'Come between eight and eight.'};c.shift={who:S.who,from:now(S),until:min(floor(now(S)/24)*24+22,now(S)+3)};c.takings=0;c.served=[];c.last=S.day;net(S).asks=[];return {ok:c.shift}}
export function asks(S){const N=net(S),s=N.shop.shift;if(!s)return [];const k=floor((now(S)-s.from)/.35);for(let i=(s.k??-1)+1;i<=k&&i<9;i++){const e=ERRANDS[floor(roll('ask'+S.day+':'+i)*ERRANDS.length)];N.asks.push({id:next(N,'e'),what:e[0],todo:e[1].slice(),rs:e[2],until:now(S)+.7})}s.k=max(s.k??-1,k);N.asks=N.asks.filter(a=>a.until>now(S)&&a.todo.length);return N.asks}
export function serve(S,id){const N=net(S),c=N.shop,a=N.asks.find(q=>q.id===id);if(!a||!c.shift)return {no:'They have gone.'};const k=a.todo[0];if(k!=='scan'){if(c.paper<1)return {no:'The printer is out of paper.'};if(c[k==='colour'?'colour':'ink']<1)return {no:'The ink is finished.'};c.paper--;c[k==='colour'?'colour':'ink']--}a.todo.shift();if(!a.todo.length){receipt(S,a.what,a.rs);c.served.push(a.what);N.asks=N.asks.filter(q=>q!==a);return {done:a}}return {ok:a}}
export function mend(S,n){const c=net(S).shop;if(!c.faulty.includes(n))return {no:'Nothing is wrong with it.'};c.faulty=c.faulty.filter(q=>q!==n);return {ok:n}}
export function closeShift(S){const c=net(S).shop,s=c.shift;if(!s||s.who!==S.who)return null;c.shift=null;net(S).asks=[];const rs=80+round(c.takings*.4);commit(S,{id:'shift:'+s.from.toFixed(2),paise:rs*100,why:'A shift at Pahad Desk',party:'Pahad Desk'});return {rs,takings:c.takings,served:c.served.length}}
export function setRate(S,k,rs){const r=net(S).shop.rates;if(!(k in r))return false;r[k]=min({hour:80,print:20,colour:40}[k],max({hour:10,print:2,colour:5}[k],round(rs)));return true}
// What the attendant's screen shows: who sits where and for how long, pages waiting, receipts. Never a name of a file or what is in it.
export function board(S){const N=net(S);return {seats:Array.from({length:SEATS},(_,i)=>{const q=seat(S,i+1);return {n:i+1,state:q.state,left:q.until?max(0,ceil((q.until-now(S))*60)):0,what:q.by?.what||(q.sit?guest(q.sit.as)?'guest':'account':'')}}),pages:N.jobs.filter(j=>['queued','paper','held','tray'].includes(j.state)).map(j=>({id:j.id,pages:j.copies,rs:j.rs,state:j.state})),receipts:N.shop.receipts.slice(-8),paper:N.shop.paper,ink:N.shop.ink,colour:N.shop.colour,rates:N.shop.rates}}
// ---- time. Called every frame: stays end, letters are answered, pages come out, things sold are paid for.
export function tick(S,dt,g){
 const N=N_(S);if(!N)return;const t=now(S);count(S)
 for(const s of N.sits)if(s.state!=='over'){const left=(s.until-t)*60;if(left<=0){const on=s.state==='on';close(S,s);if(on)g.over?.(s)}else if(s.state==='on')for(const m of [10,3])if(left<=m&&(s.warned||99)>m){s.warned=m;g.warn?.(s,m)}}
 const p=printer(S,dt);if(p)g.printer?.(p)
 if(N.shop.shift&&t>=N.shop.shift.until&&N.shop.shift.who===S.who)g.shiftOver?.(closeShift(S))
 if((N.wait=(N.wait||0)-dt)>0)return;N.wait=2
 for(const [who,q] of Object.entries(N.people))for(const m of q.mail)if(m.due&&t>=m.due){delete m.due;const r=g.reply?.(who,m);if(r){m.msgs.push({text:r.text,files:r.files||[],day:S.day,hour:+S.hour.toFixed(2)});if(r.act&&(!m.act||m.act.done))m.act=r.act;m.news=true;if(who===S.who)g.mail?.(m)}}
 for(const o of market(S,g.worth))g.sold?.(o)
}
