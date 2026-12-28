// Pahad Desk in the town: who sits where, the counter, the tray, the laptop at home, letters that lead to work, and paper that ends up on walls.
import * as D from './desk.js'
import {createPahad} from './pahad.js'
import * as Z from './studio.js'
const KEEN={wool:{subject:'A poster for the shop',text:'We have new jackets and nobody looks up at our window. Could you make us a poster? Draw it in Pages, print it, and hang it here. I will pay when it is up.',yes:'I will make one',no:'Not this week',kind:'poster',store:'wool',rs:420}}
export function createCyber(g){
 const {S,data,w,phone,say,pay,save,nameOf,inr,clock}=g,store=id=>data.stores.find(s=>s.id===id),mailName=id=>store(id)?store(id).keeper+', '+store(id).name:nameOf(id)
 const N=()=>D.net(S);let room=null,wait=0,sig='',buzz=0
 const town={open:s=>g.open(s),weather:()=>phone().weather(),events:()=>phone().events(),incidents:()=>g.incidents()}
 const pahad=createPahad({S,$:g.$,esc:g.esc,inr,clock,data,town,at:()=>w.avatar,save,contacts:()=>g.contacts(),nameOf:mailName,worth:g.worth,sound:k=>w.desktone?.(k),mark(a){const [k,id]=a.split('/'),q=k==='shop'?g.shops().find(p=>p.id===id):g.site(id);if(q)w.mark({x:q.x,z:q.z})},round:g.round,canDo:a=>a.kind==='jacket'&&S.paise<a.rs*100?'You need '+inr(a.rs)+'.':null,promise,mirror:p=>w.monitor?.(p),began(p){w.clearInput();w.phoning(true);w.typing?.(true,p.role==='home')},ended(sit,over){w.typing?.(false);w.monitor?.(null);w.sit(null);if(over&&sit)w.toast('Your time at terminal '+sit.seat+' is over',3.5)}})
 // ---- letters. A promise changes the town once; what follows waits for the thing itself to be done.
 function promise(a,id){const job={id:a.kind+':'+id,kind:a.kind,store:a.store,rs:a.rs,who:S.who,day:S.day,state:'on',mail:id}
  if(a.kind==='jacket'){const r=pay(a.rs,'A fitted jacket',store('wool').name);if(!r){return}N().orders.push({id:'o'+(++N().seq),who:S.who,store:'wool',item:'jacket',name:'Fitted hill jacket',seller:store('wool').name,n:1,rs:a.rs,ship:'pickup',placed:S.day-1,due:S.day+1,state:'placed'});return}
  if(a.kind==='meet'){g.meet(a.who);return}
  if(a.kind!=='none')N().asks_=[...(N().asks_||[]),job].slice(-30)}
 const jobs=k=>(N().asks_||[]).filter(j=>j.state==='on'&&j.who===S.who&&j.kind===k)
 function finish(j,text,subject){j.state='done';D.mail(S,S.who,{from:j.store,subject,text,key:'done:'+j.id});if(j.rs)g.owe({id:'job:'+j.id,paise:j.rs*100,why:subject,day:S.day,hour:S.hour});w.toast(subject+'  ·  '+inr(j.rs)+' to your bank',3.5);S.rep.town++}
 function letters(){
  const p=N().people[S.who];if(!p)return
  const send=(key,o)=>{if(D.mail(S,S.who,{key,...o})){w.toast('New letter on Pahad Desk',3);w.tone?.(700,.08,900)}}
  send('hello',{from:'cyber',subject:'Your account',text:'Welcome to Pahad Desk. Files you save are kept for you, a guest seat is wiped when its hour ends, and pages come out of the big printer at the back. If number four makes a noise, that is normal.'})
  if(Object.values(p.files).some(f=>f.kind==='design'))send('wool-poster',{from:'wool',subject:KEEN.wool.subject,text:KEEN.wool.text,act:KEEN.wool})
  for(const j of jobs('poster')){const h=D.onWall(S,j.store);if(h&&h.who===S.who)finish(j,'It is up, and two people have stopped already. The money is in your account. If you want a jacket cut to fit, write back.','The poster is up')}
  const done=(N().asks_||[]).find(j=>j.kind==='poster'&&j.who===S.who&&j.state==='done');if(done){const h=D.onWall(S,done.store)
   if(h&&S.day>(h.since||S.day)){send('asked:'+done.id,{from:done.store,subject:'Somebody asked about your design',text:'A woman from the Upper Mall came in this morning and asked who drew the poster. I sold her a shawl on the strength of it, so here is your share.'});if(!done.sale){done.sale=true;g.owe({id:'sale:'+done.id,paise:18000,why:'Share of a sale: '+store(done.store).name,day:S.day,hour:S.hour})}}
   send('jacket',{from:'wool',subject:'A jacket cut to fit',text:'For you: '+inr(900)+', sleeves to measure, ready tomorrow. Say yes and I will chalk the cloth tonight.',act:{kind:'jacket',store:'wool',rs:900,yes:'Yes, cut it',no:'No, thank you'}})}
  const f=D.fame(S,S.who);if(f.posts>=2&&f.followers>=12)send('sponsor',{from:'m_gifts',subject:'Work, if you want it',text:'Your pictures travel. Show something new on the Square within the week and we will pay '+inr(350)+' for it.',act:{kind:'show',store:'m_gifts',rs:350,yes:'I will do it',no:'I would rather not'}})
  for(const j of jobs('show'))if(N().pubs.some(q=>q.by===S.who&&q.t>=j.day*24&&!q.off&&q.day>=j.day&&q.t>(j.t??=D.now(S))))finish(j,'We saw it. So did everybody else. Paid, with thanks.','Paid for a picture');else if(S.day>j.day+7)j.state='off'
  if(S.day>=3)send('fogshow',{from:'gallery',subject:'Fog on the lake',text:'We are hanging a small show of fog. A photograph taken in fog, put on the Square, would earn '+inr(300)+' and a place on the wall.',act:{kind:'fog',store:'gallery',rs:300,yes:'I will look for fog',no:'I like the sun'}})
  for(const j of jobs('fog'))if(N().pubs.some(q=>q.by===S.who&&q.kind==='photo'&&q.data?.weather==='fog'&&!q.off&&q.day>=j.day))finish(j,'That is the one. It hangs by the window.','Your fog is on the wall')
 }
 const LINES=['Got it. Thank you for writing, nobody writes.','Ha. I read it twice. Come by when you are free.','Good. I will tell the others.','I am on the road, a proper answer tonight.'],SEEN=['That is lovely. I have saved it.','Look at that! Did you make it here?','I showed it to everyone at the counter.']
 const reply=(who,t)=>{const m=t.msgs[t.msgs.length-1],n=t.msgs.length+S.day;if(!m?.me||t.act&&t.act.done&&t.act.kind!=='none'&&!m.text)return null;if(/meet|coffee|cafe/i.test(m.text)&&g.contacts().includes(t.from)&&who===S.who&&!S.diary.some(d=>d.who===t.from&&d.state==='set'))return {text:'Yes, let us. The Willow, my treat?',act:{kind:'meet',who:t.from,yes:'Put it in the diary',no:'Another day'}};return {text:m.files.length?SEEN[n%SEEN.length]:LINES[n%LINES.length]}}
 // ---- sitting down
 const now=()=>D.now(S),mineNow=n=>{const q=D.mineAt(S,n);return q&&q.who===S.who?q:null},spot=n=>room?.terminals.find(t=>t.n===n)
 function start(sit){const r=D.sitDown(S,sit.id);if(r.no)return w.toast(r.no,3);const t=spot(sit.seat);w.sit({x:t.x,z:t.z,a:t.a});pahad.start({who:sit.as,role:'guest',sit});save()}
 function ask(n){const R=D.net(S).shop.rates.hour,go=(hours,asGuest)=>()=>{const r=D.book(S,{seat:n,from:now(),hours,asGuest});if(r.no)return w.toast(r.no,3);save();start(r.ok)}
  say([['you','Number '+n+'. The chair still turns.']],null,[{label:'Half an hour  '+inr(R/2),run:go(.5)},{label:'An hour  '+inr(R),run:go(1)},{label:'An hour as a guest  '+inr(R),run:go(1,true)},{label:'Leave it'}])}
 const uses=[];function prepare(){room=w.rooms.find(r=>r.store.id==='cyber'&&r.terminals)||null;if(!room)return
  for(const t of room.terminals)uses.push({x:t.x,z:t.z,r:.72,first:true,label(){if(!room.open)return '';const q=mineNow(t.n);if(q)return 'Sit down at your terminal';const s=D.seat(S,t.n);return s.state==='free'?'Use terminal '+t.n+'  ·  '+inr(N().shop.rates.hour)+' an hour':s.state==='faulty'?'Out of order: terminal '+t.n:s.state==='reserved'?'Terminal '+t.n+' is reserved':''},run(){const q=mineNow(t.n);if(q)return start(q);const s=D.seat(S,t.n);if(s.state==='free')ask(t.n);else w.toast(s.state==='faulty'?'The screen says no signal. Ask at the counter.':'Somebody has booked it.',3)}})
  const [x,z]=room.f.out(room.u-room.W/2+.55,room.D-1.0);uses.push({x,z,r:.95,first:true,label:()=>D.tray(S).length?'Take your pages':'',run(){const L=D.collect(S);if(L.length){w.toast('You have '+L.map(j=>'“'+j.name+'”').join(', '),3.5);w.tone(420,.1,300);save()}}})
  // One sits down on the divan first. The laptop is offered from there, and walking off gets up again.
  for(const r of w.rooms)if(r.laptop)uses.push({...r.laptop,first:true,label:()=>r.store.home===S.who?'Sit down':'',run(){w.sit({...r.laptop.seat,laptop:true})}})}
 const atLap=()=>w.seated?.laptop?{label:'Use the laptop',run(){pahad.start({who:S.who,role:'home'})}}:null
 // ---- the counter
 function counter(p,back){const n=D.tray(S).length,held=N().sits.filter(q=>q.who===S.who&&q.state==='booked'&&q.until>now()),j=N().jobs.find(q=>q.state==='paper'),opts=[]
  opts.push({label:'Take a seat for later',run(){const h=Math.ceil(S.hour+.5),L=[];for(let k=h;k<h+4&&k<22;k++)for(const t of room.terminals)if(!L.some(q=>q.k===k)){let ok=!N().shop.faulty.includes(t.n);for(let q=0;q<1&&ok;q+=.25)if(D.sitter(S,t.n,S.day*24+k+q))ok=false;if(ok)L.push({k,n:t.n})}
   say([[p.keeper,L.length?'An hour each. Which?':'Full until we close.']],null,[...L.map(({k,n})=>({label:'Number '+n+' at '+clock(k)+'  '+inr(D.price(S,1)),run(){const r=D.book(S,{seat:n,from:S.day*24+k,hours:1});if(r.no)w.toast(r.no,3);else{S.diary.push({id:'d'+(++S.serial),who:'cyber',place:null,placeName:'Pahad Desk, number '+n,day:S.day,hour:k,text:'Terminal booked',state:'kept'});if(S.diary.length>20)S.diary.shift();save();say([[p.keeper,'Number '+n+', '+clock(k)+'. Written down.']],back)}}})),{label:'Back',run:back}])}})
  if(n)opts.push({label:'Collect my pages  ·  '+n,run(){D.collect(S);save();say([[p.keeper,'Warm from the machine. Mind the ink.']],back)}})
  if(j)opts.push({label:'The printer has stopped',run(){const c=N().shop;c.paper=Math.max(c.paper,40);c.ink=Math.max(c.ink,60);c.colour=Math.max(c.colour,45);save();say([[p.keeper,'Paper. It is always paper. There, it is moving again.']],back)}})
  opts.push({label:'Mind the desk for a while',run(){pahad.start({who:S.who,role:'attendant'})}})
  if(held.length)opts.push({label:'What have I booked?',run:()=>say([[p.keeper,held.map(q=>'Number '+q.seat+', until '+clock(q.until%24)).join('. ')+'.']],back)})
  return opts}
 // What any shop will do with paper, and with things ordered from its shelf.
 function atShop(p,back){const out=[],L=D.waiting(S,p.id).filter(o=>o.due<=S.day),h=D.onWall(S,p.id),own=D.mine(S)
  if(L.length)out.push({label:'Collect what I ordered  ·  '+L.length,run(){const got=D.pickup(S,p.id);save();say([[p.keeper,got.some(o=>o.item==='jacket')?'Try it on. The sleeve stops at the wrist now, as it should.':'Here you are, paid and packed.']],back)}})
  if(own.length&&p.id!=='cyber')out.push({label:'Put up a poster',run:()=>say([[p.keeper,'By the door, where people can see it. Which one?']],null,[...own.slice(0,6).map(s=>({label:s.name,run(){D.hang(S,s.id,p.id);save();letters();say([[p.keeper,'Straight? Straight.']],back)}})),{label:'Back',run:back}])})
  if(h&&h.who===S.who)out.push({label:'Take my poster down',run(){D.unhang(S,p.id);save();back()}})
  return out}
 // ---- time
 function tick(dt){
  if(!room&&!uses.length)prepare()
  D.tick(S,dt,{worth:g.worth,reply,mail(){w.toast('New letter on Pahad Desk',3)},sold(o){w.toast('Sold on the market: '+o.name+'  ·  '+inr(o.rs),3.5);save()},over(s){if(!pahad.timeup(s)&&s.who===S.who)w.toast('Your hour at terminal '+s.seat+' is over',3);save()},warn(s,m){if(s.who===S.who)w.toast(m+' minutes left at the terminal',3.5);w.tone(660,.12,660)},shiftOver(r){if(r)w.toast('The shift is over. Your share: '+inr(r.rs),4);save()},
   printer(p){if(p.job.who===S.who){if(p.what==='ready')w.toast('“'+p.job.name+'” is in the tray by the printer',3.5);if(p.what==='empty')w.toast('The printer is out of '+p.of+'. Tell the attendant',4);if(p.what==='held')w.toast('You are short of money for the page',3)}w.desktone?.('print');save()}})
  pahad.update(dt)
  if((wait-=dt)<0){wait=2.5;if(S.net)letters();const L=(S.net?.sheets||[]).filter(h=>h.at&&h.at!=='market'),s=L.map(h=>h.id+h.at).join();if(s!==sig){sig=s;w.posters?.(L.map(h=>({store:h.at,svg:Z.svg(h.doc),k:Z.shape(h.doc)})))}}
  if(room&&(buzz-=dt)<0){buzz=1;const a=w.avatar,near_=Math.hypot(a.x-room.door[0],a.z-room.door[1])<26;w.customers?.(near_&&room.open?room.terminals.map(t=>({t,s:D.sitter(S,t.n),q:D.mineAt(S,t.n),dead:N().shop.faulty.includes(t.n)})):null,room)}
 }
 // The nearest thing here that has something to say.
 const near=a=>{let best=null,d=9;for(const u of uses){const q=Math.hypot(a.x-u.x,a.z-u.z);if(q<u.r&&q<d){const label=u.label();if(label){best={label,run:u.run};d=q}}}return best}
 return {near,atLap,pahad,uses,tick,counter,atShop,letters,get room(){return room},start,D}
}
