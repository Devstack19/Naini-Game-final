// Land of one's own: looking, buying or leasing, plans and prices, the building job, and what a house does once it stands.
// The sums are in plots.js and every rupee goes through the wallet once. The save keeps one record for each plot, in `S.plots`,
// so the crew, the lorry, the lodger, the postman and all three people one can play are talking about the same house.
import * as L from './plots.js'
import {inr,commit} from './wallet.js'
const {min,max,round,floor,hypot}=Math
export const LOAN={part:.6,fee:.1,days:60},CARE_WAIT=1
const cap=s=>s[0].toUpperCase()+s.slice(1)
export function createHoldings(g){
 const {S,data,w,say,save,phone,clock,dist,curtain,pass}=g,plots=data.plots,plotOf=id=>plots.find(p=>p.id===id),of=id=>S.plots.find(h=>h.plot===id)||null,mine=h=>h?.who===S.who,site=id=>w.sites()?.byId[id]
 const name=who=>g.nameOf(who).split(' ')[0],note=(h,what)=>{h.history.push({day:S.day,what});if(h.history.length>24)h.history.splice(1,1)},row=(label,sub,run,o)=>({label,sub,run,...o})
 // ---- money, also of somebody who is not being played just now
 const purse=who=>who===S.who?S:S.people[who]
 function move(who,id,rs,why,party=''){
  const P=purse(who),paise=round(rs*100);if(!P||S.seen.includes(id))return false
  if(P.paise+paise<0){const lack=-(P.paise+paise);if((P.bank||0)<lack)return false;P.bank-=lack;P.paise+=lack}
  if(P===S)return commit(S,{id,paise,why,party}).ok
  P.paise+=paise;S.seen.push(id);P.ledger.push({id,paise,why,party,day:S.day,hour:+S.hour.toFixed(2),left:P.paise});return true
 }
 const means=who=>{const P=purse(who);return ((P?.paise||0)+(P?.bank||0))/100},tell=(h,from,text)=>{if(mine(h))phone.text(from,text);else{const P=S.people[h.who];if(P){const T=P.phone.threads[from]??=[];T.push({me:false,text,day:S.day,hour:+S.hour.toFixed(2),read:false})}}}
 // ---- land
 const seenKey=id=>'land.'+id,visited=id=>!!S.credit[seenKey(id)]
 function buy(id,how){
  const P=plotOf(id);if(of(id)||!visited(id))return false;const rs=how==='own'?P.price:P.lease
  if(!move(S.who,'land:'+id+':'+(S.serial+1),-rs,(how==='own'?'Land: ':'Lease of 30 days: ')+P.name,'Land office')){w.toast('That takes '+inr(rs)+', in hand or in the bank',4);return false}S.serial++
  const h={id:'h'+(++S.serial),plot:id,who:S.who,how,since:S.day,paid:rs,until:how==='lease'?S.day+30:null,plans:[],pick:0,job:null,house:null,furn:[],store:[],stash:{},history:[],loan:null,addr:P.addr,day:S.day};S.plots.push(h);note(h,how==='own'?'Bought for '+inr(rs):'Leased for 30 days');save();w.tone(620,.15,930);w.toast(P.name+(how==='own'?' is yours':' is yours for 30 days'),4);return true
 }
 function giveUp(h){
  if(h.job||h.house)return w.toast('Not while something stands or is being built here',3);const back=h.how==='own'?round(h.paid*.9):0
  say([['land',h.how==='own'?'The office takes it back at '+inr(back)+'. One tenth stays with the town.':'The lease can end today. What is paid is paid.']],null,[{label:h.how==='own'?'Sell for '+inr(back):'End the lease',run(){if(!S.plots.includes(h)||h.job||h.house)return;S.plots.splice(S.plots.indexOf(h),1);if(h.loan)move(h.who,h.id+':loanend',-h.loan.left,'House loan paid back','Lake Town Bank');if(back)move(h.who,h.id+':sold',back,'Land sold: '+plotOf(h.plot).name,'Land office');for(const [k,n] of Object.entries(h.stash))S.items[k]=(S.items[k]||0)+n;save();w.toast('Done')}},{label:'Keep it'}])
 }
 // ---- plans, prices and the start of the work
 const geometry=id=>{const P=plotOf(id),s=site(id);return {...P,ground:s?s.g:()=>0}}
 function draw(h,i){const P=geometry(h.plot),was=h.house?.plan||null;phone.hide();g.planner({plot:P,plan:h.plans[i]||(was?L.clone(was):null),was,title:P.name,plans:h.plans,pick:i,quote:p=>L.quote(p,P,'bisht','bhimtal',was),keep(p,k){if(k==null||k>=h.plans.length){if(h.plans.length>=4){w.toast('Four plans are kept for one plot. Draw over one of them',4);return h.plans.length-1}h.plans.push(L.clone(p));h.pick=h.plans.length-1}else{h.plans[k]=L.clone(p);h.pick=k}save();return h.pick},done(i){h.pick=max(0,min(i,h.plans.length-1));phone.show('plot',h.plot)}})}
 const quotes=(h,p)=>Object.keys(L.FIRMS).map(f=>({firm:f,q:L.quote(p,geometry(h.plot),f,h.yard||'bhimtal',h.house?.plan||null)}))
 function begin(h,firm){
  const plan=h.plans[h.pick],P=geometry(h.plot);if(!plan||h.job)return false;const F=L.faults(plan,P);if(F.length){w.toast(F[0].text+'. Look at the plan again',4);return false}
  const old=h.house?.plan||null;if(old&&!L.differs(old,plan)&&JSON.stringify(old.finish)===JSON.stringify(plan.finish)){w.toast('This plan is the house as it stands',4);return false}
  if(h.how==='lease'&&h.until<S.day){w.toast('The lease has run out. Renew it first',4);return false}
  const id=h.id+'.j'+(++S.serial),job=L.begin(plan,P,{firm,yard:h.yard||'bhimtal',day:S.day,hour:floor(S.hour),id,old,owner:h.who}),need=job.quote.goods+job.deposit
  if(means(h.who)<need){w.toast('Goods and deposit come to '+inr(need)+' before the first stone is laid',5);return false}
  if(old&&h.house.use&&!['home'].includes(h.house.use)){const u=h.house.use;h.house.use=null;if(h.house.guest?.day===S.day){move(h.who,h.id+':sorry'+S.day,-h.house.guest.pay,'Guests sent elsewhere',h.house.guest.name);h.house.guest=null}note(h,{rent:'The tenant moved out for the works',tailor:'The tailor closed for the works',cyber:'The cafe closed for the works',stay:'No guests during the works'}[u])}
  move(h.who,id+':goods',-job.quote.goods,'Building goods, '+P.name,L.YARDS[job.yard].name);move(h.who,id+':dep',-job.deposit,'Deposit, '+L.FIRMS[firm].name,L.FIRMS[firm].name)
  if(old){const s=L.salvage(old,plan);for(const k in s){(job.stock[k]||={ordered:0,delivered:0,used:0,damaged:0,returned:0,reclaimed:0}).reclaimed+=s[k]}}
  h.job=job;note(h,(old?'Conversion':'Building')+' ordered from '+L.FIRMS[firm].name);say_(h,firm,'We start on day '+job.start+'. '+job.stages.length+' stages, about '+job.quote.days+' days if the sky is kind. Wages are paid by the day.');save();return true
 }
 const say_=(h,firm,t)=>tell(h,'firm_'+firm,t)
 function raze(h){ // taken down in two or three days; what is worth keeping is sold, the furniture waits in the store
  const H=h.house;if(!H||h.job)return;const got=L.worth(L.salvage(H.plan,null),.5),cost=round((400+L.measure(H.plan).floors*22)/10)*10
  say([['firm_bisht','Take the whole house down? '+inr(cost)+' for the work, and what can be used again fetches '+inr(got)+'. Your furniture goes into store.']],null,[{label:'Take it down  '+inr(cost),run(){if(!h.house||h.job)return;if(!move(h.who,h.id+':raze'+S.day,-cost,'Demolition, '+plotOf(h.plot).name,L.FIRMS.bisht.name))return w.toast('Not enough money for that');const job=L.begin(H.plan,geometry(h.plot),{firm:'bisht',yard:'town',day:S.day,hour:floor(S.hour),id:h.id+'.r'+(++S.serial),owner:h.who});Object.assign(job,{raze:true,old:L.clone(H.plan),trucks:[],stock:{},deposit:0,wages:0,paidDay:1e9,start:S.day,got,stages:[{id:'site',after:[],work:24+L.measure(H.plan).floors*.7,need:{},dry:false,done:0}]});h.store=[...h.store,...h.furn];h.furn=[];if(H.guest){H.guest=null}h.job=job;note(h,'Demolition ordered');save();w.toast('The crew comes today. The furniture is in store',4)}},{label:'Leave it standing'}])
 }
 function off(h){const j=h.job;if(!j||j.raze)return;say([['firm_'+j.firm,'Stop here? Goods that have not come are paid back, the rest goes back cheaper. What stands, stands.']],null,[{label:'Call the job off',run(){if(h.job!==j)return;const r=L.callOff(j);move(h.who,j.id+':off',r.total,'Building goods returned',L.YARDS[j.yard].name);h.job=null;note(h,'Job called off, '+inr(r.total)+' came back');save();w.toast(inr(r.total)+' came back',4)}},{label:'Carry on'}])}
 function borrow(h){const plan=h.plans[h.pick];if(!plan||h.loan||h.job)return;const q=L.quote(plan,geometry(h.plot),'bisht',h.yard||'bhimtal',h.house?.plan||null),rs=round(q.total*LOAN.part/1000)*1000,all=round(rs*(1+LOAN.fee));say([['Lake Town Bank','For this plan the bank would lend '+inr(rs)+'. You pay back '+inr(all)+', '+inr(Math.ceil(all/LOAN.days))+' a day for '+LOAN.days+' days.']],null,[{label:'Borrow '+inr(rs),run(){if(h.loan)return;h.loan={left:all,daily:Math.ceil(all/LOAN.days),n:0};move(h.who,h.id+':loan'+(++S.serial),rs,'House loan','Lake Town Bank');note(h,'House loan of '+inr(rs));save();w.tone(620,.15,930)}},{label:'Not now'}])}
 // The keys change hands: the plan is the house now, and the furniture that fits is where it was.
 function keys(h){
  const j=h.job;if(j?.state!=='ready')return false;const v=L.verdict(j)
  if(j.raze){move(h.who,j.id+':got',j.got,'Sold from the old house','Mallital hardware');h.house=null;note(h,'The house was taken down');h.job=null;save();return true}
  const F=L.furnish(j.plan,[...h.furn,...h.store]);const left=Object.entries(j.stock).reduce((s,[k])=>s+max(0,L.have(j,k))*L.STUFF[k].rs*.6,0);if(left>1)move(h.who,j.id+':left',round(left),'Goods left over, sent back',L.YARDS[j.yard].name)
  h.house=h.house?{...h.house,plan:L.clone(j.plan),kept:S.day,q:+((h.house.q+v.q)/2).toFixed(2),rev:h.house.rev+1}:{id:h.id,plan:L.clone(j.plan),since:S.day,kept:S.day,q:v.q,stars:1,use:'home',rev:1,guest:null,made:0};h.furn=F.out;h.store=F.store;h.job=null;note(h,(h.house.rev>1?'Conversion finished. ':'The house was handed over. ')+v.word);save();return v
 }
 // ---- what a house is used for
 function use(h,u){const H=h.house;if(!H||h.job)return false;const lack=u?L.canBe(H.plan,u):[];if(lack.length){w.toast('For that the house needs a '+lack.map(k=>L.USES[k].toLowerCase()).join(' and a '),4);return false}H.use=u;H.guest=null;H.rev++;note(h,u?L.TRADES[u].name:'Left empty');save();return true}
 const care=h=>{const H=h.house,rs=L.careCost(H);say([['firm_bisht',L.wearWords(H,S.day)+'. A coat of paint and a man on the roof: '+inr(rs)+', done by tomorrow.']],null,[{label:'Have it done  '+inr(rs),run(){if(H.care)return;if(!move(h.who,h.id+':care'+S.day,-rs,'House repairs, '+plotOf(h.plot).name,L.FIRMS.bisht.name))return w.toast('Not enough money for that');H.care=S.day+CARE_WAIT;note(h,'Paint and roof repairs, '+inr(rs));save()}},{label:'Another time'}])}
 // ---- time passes
 const dayLog={};function weatherAt(d,h){if(d===S.day)return S.weather;return dayLog[d]||(g.rainOf(d)>9?'rain':'clear')}
 function news(h,ev){
  const j=h.job,P=plotOf(h.plot);for(const e of ev){
   if(e.k==='late'){const I=g.closedNear(P.at);say_(h,j.firm,'The lorry from '+L.YARDS[j.yard].from+' is held up, the road is closed'+(I?' ('+I+')':'')+'. We go on with what we have.')}
   else if(e.k==='broken')say_(h,j.firm,'Some of the load came broken: '+Object.keys(e.t.hurt).map(k=>L.STUFF[k].name.toLowerCase()).join(', ')+'. It went back, new goods are on the way.')
   else if(e.k==='unpaid')say_(h,j.firm,'No wages today, so no work today. We come back when the money does.')
   else if(e.k==='done'&&!j.raze){note(h,L.STAGE[e.s.id.replace(/\d$/,'')]+' finished');if(['base','roof'].includes(e.s.id)||/^walls/.test(e.s.id))say_(h,j.firm,{base:'The foundations are in.',roof:'The roof is on.'}[e.s.id]||'The walls of the '+(e.s.id==='walls'?'ground floor':'next floor')+' stand.')}}
 }
 function run(h){
  const j=h.job;if(j&&j.state==='on'){const ev=L.catchUp(j,S.day,floor(S.hour),{weather:weatherAt,shut:()=>!!g.closedNear(plotOf(h.plot).at),pay:(id,rs,why)=>move(h.who,id,-rs,why,L.FIRMS[j.firm].name)});news(h,ev);if(j.state==='ready'){if(j.raze){keys(h);tell(h,'firm_bisht','The plot is clear. Your furniture is in our store.')}else say_(h,j.firm,'It is finished. Come and take the keys.')}}
  // each day once, however many have gone by
  while(h.day<S.day){const d=++h.day;daily(h,d)}
  // A guest on the way hears of a road that shuts or opens, and writes again.
  const G=h.house?.guest,P=plotOf(h.plot);if(G&&G.day===S.day&&S.hour<(G.eta||15)-1){const I=g.shutNear(P.at);if(I&&G.why!==I.id){G.why=I.id;G.late=I.road;G.eta=18;tell(h,'guests',G.name+' writes: the road is closed ('+I.road+'), the bus goes the long way round. They will be here at '+clock(18)+', not at '+clock(15)+'.')}else if(!I&&G.late){G.late='';G.eta=max(15,floor(S.hour)+1);tell(h,'guests',G.name+' writes: the road is open again. They will be here at '+clock(G.eta)+'.')}}
 }
 function daily(h,d){
  const H=h.house,P=plotOf(h.plot);if(h.loan){const n=min(h.loan.left,h.loan.daily);if(move(h.who,h.id+':loan.'+d,-n,'House loan','Lake Town Bank')){h.loan.left-=n;if(h.loan.left<=0){h.loan=null;note(h,'The house loan is paid back')}}else if(!(h.loan.n++%5))tell(h,'bank','The instalment for '+P.name+' could not be taken. It is added at the end, there is no fee.')}
  if(h.how==='lease'&&d>=h.until-2&&d<=h.until+30&&(d-h.until)%30===0){if(move(h.who,h.id+':lease'+d,-P.lease,'Lease of 30 days: '+P.name,'Land office'))h.until+=30;else tell(h,'land','The lease of '+P.name+' has run out. Nothing is lost, but no work can start until it is renewed.')}
  if(!H||h.job?.raze)return
  if(H.care&&H.care<=d){H.kept=d;H.care=0;H.rev++}
  const w_=L.wear(H,d);if(max(w_.wall,w_.roof)>.85&&d-(H.asked||0)>20){H.asked=d;tell(h,'firm_bisht','I passed '+P.name+' today. '+L.wearWords(H,d)+'.')}
  if(d%7===0){const rs=L.bills(H.plan);if(!move(h.who,h.id+':bill'+d,-rs,'Water, light and rates: '+P.name,'Town office'))H.owing=(H.owing||0)+rs;else if(H.owing&&move(h.who,h.id+':owing'+d,-H.owing,'Bills still open: '+P.name,'Town office'))H.owing=0}
  if(['rent','tailor','cyber'].includes(H.use)&&!h.job){const rs=L.takings(H,d);if(rs)move(h.who,h.id+':'+H.use+d,rs,{rent:'Rent',tailor:'Tailor shop, share of the day',cyber:'Cyber cafe, share of the day'}[H.use]+': '+P.name,P.name)}
  if(H.use==='stay'&&!h.job){
   if(H.guest&&H.guest.day<d){const G=H.guest,tidy=H.made===G.day||H.made===G.day-1,k=(tidy?1:.6)*(1-.4*w_.wall);H.stars=+(H.stars*.7+k*.3).toFixed(3);move(h.who,G.id,round(G.pay*(tidy?1:.8)),'Room for one night: '+G.name,P.name);H.nights=(H.nights||0)+1;if(H.nights===1)note(h,'First paying guests: '+G.name);tell(h,'guests',G.name+(tidy?' slept well and will tell their friends.':' found the bed as the last people left it, and paid a little less.'));H.guest=null}
   const G=L.guestFor(H,d,g.season(d));if(G){H.guest=G;const I=g.shutNear(P.at),shut=I?.road;G.eta=shut?18:15;if(I){G.late=shut;G.why=I.id}if(d>=S.day)tell(h,'guests',G.name+' will arrive today at '+clock(shut?18:15)+(shut?'. The road is closed ('+shut+'), so it will be later than they wrote':'')+'. Make up the room before they come.')}}
 }
 const HOURLY=1;let wait=0,hourWas=-1
 function tick(dt){
  if((wait-=dt)>0)return;wait=.5;dayLog[S.day]=['rain','storm','snow'].includes(S.weather)?S.weather:dayLog[S.day]||S.weather;for(const k in dayLog)if(k<S.day-3)delete dayLog[k]
  const now=S.day*24+floor(S.hour);if(now===hourWas)return;hourWas=now;for(const h of S.plots)run(h)
 }
 // ---- the post finds the house
 const letters=h=>S.post.filter(q=>q.who===h.who&&!q.got&&q.due<=S.day)
 function box(h){const Q=letters(h);if(!Q.length)return say([['you','Nothing today but a leaf.']]);for(const q of Q){q.got=S.day;S.items[q.item]=(S.items[q.item]||0)+(q.n||1)}S.post=S.post.filter(q=>!q.got);note(h,'Post: '+Q.map(q=>q.name).join(', '));save();w.tone(520,.1,700);w.toast('From the letter box: '+Q.map(q=>q.name+(q.n>1?' × '+q.n:'')).join(', '),5)}
 // ---- at the place itself
 const next=j=>{const O=L.openStages(j,S.weather);const doing=O.filter(o=>!o.why);return doing.length?doing.map(o=>L.STAGE[o.s.id.replace(/\d$/,'')].toLowerCase()).join(' and '):O[0]?O[0].why:'nothing more'}
 function foreman(h){
  const j=h.job,F=L.FIRMS[j.firm],who='firm_'+j.firm,free=Object.entries(L.MACHINES).filter(([k,m])=>j.extra[k]!==S.day&&(m.stage?L.openStages(j,'clear').some(o=>!o.why&&m.stage.includes(o.s.id)):j.trucks.some(t=>t.state==='here'&&t.came[0]===S.day&&S.hour<t.came[1]+1.5)))
  if(!mine(h))return say([[who,'This is '+name(h.who)+'’s house, '+round(L.progress(j)*100)+' in the hundred done.']])
  say([[who,S.day<j.start?'We begin on day '+j.start+'.':j.unpaid===S.day?'No money, no mortar. Pay the day and we start.':'We are at '+round(L.progress(j)*100)+' in the hundred. Now: '+next(j)+'.']],null,[...free.slice(0,3).map(([k,m])=>({label:'Let me: '+m.name.toLowerCase(),run:()=>machine(h,k)})),{label:'Goods and lorries',run:()=>phone.show('goods',h.plot)},{label:'Show me the stages',run:()=>phone.show('stages',h.plot)},{label:'Call the job off',run:()=>off(h)},{label:'Carry on without me'}])
 }
 function machine(h,k){const j=h.job;g.machine(k,score=>{if(h.job!==j||j.extra[k]===S.day)return;const r=L.lendHand(j,k,score,S.day);pass(.5);save();say_note(j,r,score)})}
 const say_note=(j,r,s)=>say([['firm_'+j.firm,s>.8?'You have done this before!'+(r.hours?' That saved us '+r.hours+' hours.':''):s>.5?'It will stand.'+(r.hours?' '+r.hours+' hours less for us.':''):'Hm. We will do that corner again.']])
 function about(h){
  const H=h.house,own=mine(h);if(!own)return say([['you',cap(name(h.who))+' built this. '+(H.use&&H.use!=='home'?L.TRADES[H.use].name+'.':'The lamp is on for whoever comes.')]])
  say([['you',plotOf(h.plot).addr+'. '+L.wearWords(H,S.day)+'.']],null,[{label:'What it is used for  ·  '+(H.use?L.TRADES[H.use].name:'empty'),run:()=>phone.show('uses',h.plot)},{label:'Change the house',run:()=>phone.show('plot',h.plot)},{label:'Paint and repairs',run:()=>care(h)},{label:'History of the plot',run:()=>phone.show('past',h.plot)},{label:'Leave'}])
 }
 function near(a){
  for(const P of plots){const s=site(P.id);if(!s||hypot(a.x-P.at[0],a.z-P.at[1])>34)continue;const h=of(P.id),H=h?.house,dx=(x,z)=>hypot(a.x-x,a.z-z)
   if(h?.job?.state==='ready'&&mine(h)&&s.X){const [x,z]=s.f.out(s.X.way[0]?.[0]??s.X.o.u,s.X.way[0]?.[1]??0);if(dx(x,z)<3.4||s.X.long<1&&dx(...s.f.out(s.X.o.u,s.X.o.v))<3)return {label:'Take the keys',run(){const v=keys(h);if(!v)return;curtain('THE KEYS',()=>{say([['firm_bisht',(v.word||'Done')+'. Here are the keys, and a coconut for the step. Address: '+P.addr+'.']])})}}}
   if(s.box&&dx(...s.box)<1.5&&H)return letters(h).length&&mine(h)?{label:'Open the letter box  ·  '+letters(h).length,run:()=>box(h)}:{label:mine(h)?'Your house':'House of '+name(h.who),run:()=>about(h)}
   if(H&&w.sites().at===s){const q=indoors(h,s,a);if(q)return q}
   if(h?.job&&h.job.state==='on'&&!(H&&w.sites().at===s)&&(dx(...s.board)<2.6||s.X&&dx(...s.f.out(s.X.way[0]?.[0]??0,-.4))<2.4))return {label:'Talk to the foreman',run:()=>foreman(h)}
   if(!H&&!h?.job&&dx(...s.board)<2.8){if(!visited(P.id)){S.credit[seenKey(P.id)]=S.day}return {label:h?mine(h)?'Your land: draw a plan':'Land of '+name(h.who):'Look at the land',run:()=>phone.show('plot',P.id)}}
  }
  return null
 }
 function indoors(h,s,a){
  const H=h.house,[u,v]=s.f.in(a.x,a.z),l=s.storey,own=mine(h);if(s.host?.visible&&s.hostAt&&s.hostAt.level===l&&hypot(a.x-s.hostAt.x,a.z-s.hostAt.z)<2.1)return {label:H.use==='stay'?'Talk to your guests':H.use==='rent'?'Talk to the tenant':'Talk to the '+(H.use==='tailor'?'tailor':'attendant'),run:()=>lodger(h)}
  let best=null,d=1.35;for(const q of h.furn){if(q.level!==l)continue;const e=hypot(max(0,Math.abs(u-q.u)-q.w/2),max(0,Math.abs(v-q.v)-q.d/2))+.25;if(e<d){d=e;best=q}}
  const r=best&&H.plan.levels[l].rooms.find(r=>r.id===best.room),home=own&&(H.use==='home'||H.use==='stay'||!H.use)
  if(best)switch(best.name){
   case 'bed':if(r?.use==='guest'&&H.use==='stay')return own&&H.made!==S.day?{label:'Make up the room',run(){H.made=S.day;pass(.3);save();w.toast('Clean sheets, a jug of water, the good blanket',4)}}:null;if(home&&(S.hour>20||S.hour<6||S.needs?.rest<40||true))return {label:'Lie down',run:()=>g.rest()};break
   case 'wardrobe':if(own)return {label:'Open the wardrobe',run:()=>say([['you','Clothes on the left, everything else on the right.']],null,[{label:'Change clothes',run:()=>g.dress()},{label:'Things put away',run:()=>g.trunk(h.stash,'Wardrobe','home')},{label:'Shut it'}])};break
   case 'divan':case 'chair':case 'bench':{const t=[Math.PI,Math.PI/2,0,-Math.PI/2][best.turn]+s.f.ang,[x,z]=s.f.out(best.u,best.v);return {label:'Sit down',run:()=>w.sit({x,z,a:t,turn:t})}}
   case 'unit_base':if(home)return {label:'Cook something',run:()=>g.cook()};break
   case 'cabinet_low':return {label:s.dark?'Light the lamps':'Put the lamps out',run(){s.dark=!s.dark;if(s.room)s.room.dark=s.dark;w.tone(900,.03,700)}}
  }
  return null
 }
 const TALK={rent:['The tap in the kitchen sings at night. I have become used to it.','From the back room one hears the bus before one sees it.','Rent on the first, tea whenever you like.'],tailor:['Three hems and a wedding coat today. Sit, sit.','This light is worth more than my machine.','A sleeve is like a road: it must know where the elbow is.'],cyber:['Two of the four are working. That is a good day.','They come for the forms and stay for the games.','When the power goes we sell candles.'],stay:['We heard the lake all night. Or was it the wind?','Is there more of that ginger tea?','The window faces the right way. Not every host knows that.']}
 function lodger(h){const H=h.house,T=TALK[H.use];say([[H.use==='stay'?H.guest?.name||'Guest':{rent:'Tenant',tailor:'Tailor',cyber:'Attendant'}[H.use],T[(S.day+h.id.length)%T.length]]])}
 // ---- screens on the phone
 const sideName={road:'road',lake:'lake',hill:'hill',forest:'forest',town:'town'}
 function plotScreen(id){
  const P=plotOf(id),h=of(id),R=[],far=round(hypot(w.avatar.x-P.at[0],w.avatar.z-P.at[1])),plan=h?.plans[h.pick]
  R.push(row('Show the way',far+' m from here',()=>phone.guide({x:P.at[0],z:P.at[1]}),{main:!h}))
  if(!h){R.push(row('Buy','',()=>{if(buy(id,'own'))phone.draw()},{tag:inr(P.price),off:!visited(id)}),row('Lease for 30 days','Renews by itself',()=>{if(buy(id,'lease'))phone.draw()},{tag:inr(P.lease),off:!visited(id)}));if(!visited(id))R.push(row('Go and see it first','The office sells no land over the telephone',null,{quiet:true}))}
  else if(!mine(h))R.push(row('Belongs to '+name(h.who),h.house?'A house stands here':'',null,{quiet:true}))
  else if(h.job){const j=h.job;R.push(row(j.state==='ready'?'Finished: fetch the keys':j.raze?'Being taken down':L.STAGE[(L.openStages(j,S.weather)[0]?.s.id||'handover').replace(/\d$/,'')],round(L.progress(j)*100)+'% · '+L.FIRMS[j.firm].name,()=>phone.show('stages',id),{main:true}));if(!j.raze)R.push(row('Goods and lorries',j.trucks.filter(t=>t.state==='coming').length+' loads still to come',()=>phone.show('goods',id)),row('Call the job off','',()=>{phone.hide();off(h)},{end:true}))}
  else{
   h.plans.forEach((p,i)=>R.push(row(p.name,L.measure(p).floors.toFixed(0)+' m² · '+p.levels.length+(p.levels.length>1?' storeys':' storey')+(L.faults(p,P).length?' · needs work':''),()=>{h.pick=i;draw(h,i)},{dot:i===h.pick})))
   R.push(row(h.house?'Change the house':h.plans.length?'Another plan':'Draw a plan',h.house?'Starts from the house as it is':'From scratch or from a pattern',()=>draw(h,h.plans.length)))
   if(plan&&!L.faults(plan,P).length)R.push(row('Prices for “'+plan.name+'”','Compare the firms',()=>phone.show('quotes',id),{main:true}));if(plan&&!h.loan)R.push(row('Ask the bank','A loan for part of the cost',()=>{phone.hide();borrow(h)}))
   if(h.house)R.push(row('Used for',h.house.use?L.TRADES[h.house.use].name:'Nothing yet',()=>phone.show('uses',id)),row('Paint and repairs',L.wearWords(h.house,S.day),()=>{phone.hide();care(h)}),row('Take the house down','',()=>{phone.hide();raze(h)},{end:true}));else R.push(row(h.how==='own'?'Sell the land':'End the lease','',()=>{phone.hide();giveUp(h)},{end:true}))}
  if(h?.loan)R.push(row('House loan',inr(h.loan.daily)+' a day',null,{quiet:true,tag:inr(h.loan.left)}));if(h)R.push(row('History','',()=>phone.show('past',id)))
  return {title:P.name,lead:P.addr+' · '+P.says,html:'<div class="chat"><p>'+[round(P.area)+' m²','falls '+P.fall.toFixed(1)+' m','front faces '+P.faces,'up to '+P.storeys+' storeys','at most '+round(P.cover*100)+'% built on',P.front+' m kept free at the road',P.soil].join(' · ')+'</p></div>',rows:R}
 }
 const screens={
  land(){return {title:'Land and houses',lead:'What the office has, and what is yours',rows:plots.map(P=>{const h=of(P.id);return row(P.name,h?(mine(h)?'Yours':name(h.who))+(h.house?' · house':h.job?' · building':' · empty'):round(P.area)+' m² · '+P.says,()=>phone.show('plot',P.id),{tag:h?'':inr(P.price),dot:h?mine(h):null})})}},
  plot:plotScreen,
  quotes(id){const h=of(id),p=h.plans[h.pick],Y=Object.keys(L.YARDS),y=h.yard||'bhimtal';return {title:'Prices',lead:p.name+(h.house?', as a change to the house':''),rows:[row('Goods from: '+L.YARDS[y].name,'Tap to change · '+L.YARDS[y].days+' days on the road',()=>{h.yard=Y[(Y.indexOf(y)+1)%Y.length];phone.draw()}),...quotes(h,p).map(({firm,q})=>row(L.FIRMS[firm].name,L.FIRMS[firm].say+' Goods '+inr(q.goods)+', wages '+inr(q.wages)+', about '+q.days+' days',()=>{phone.hide();const F=L.FIRMS[firm];say([['firm_'+firm,'Goods '+inr(q.goods)+' and a deposit of '+inr(q.deposit)+' now. Wages of '+inr(F.crew*F.day)+' for every day we work.']],null,[{label:'Agreed',run(){begin(h,firm)}},{label:'Let me think'}])},{tag:inr(q.total)}))]}},
  stages(id){const h=of(id),j=h.job;if(!j)return plotScreen(id);const O=L.openStages(j,S.weather);return {title:'Stages',lead:L.FIRMS[j.firm].name+' · '+round(j.hours)+' hours worked · wages '+inr(j.wages),rows:j.stages.map(s=>{const o=O.find(o=>o.s===s);return row(L.STAGE[s.id.replace(/\d$/,'')]+(s.id==='walls1'?', upper floor':s.id==='walls2'?', top floor':''),s.done>=s.work-.02?'Finished'+(s.day?' on day '+s.day:''):o?.why||'In hand',null,{quiet:true,tag:round(min(1,s.done/s.work)*100)+'%'})})}},
  goods(id){const h=of(id),j=h.job;if(!j)return plotScreen(id);const n=x=>x>=20?round(x):+x.toFixed(1);return {title:'Goods',lead:L.YARDS[j.yard].name,rows:[...Object.entries(j.stock).map(([k,s])=>row(L.STUFF[k].name,'Ordered '+n(s.ordered)+' · came '+n(s.delivered)+' · used '+n(s.used)+(s.damaged>.05?' · broken '+n(s.damaged):'')+(s.returned>.05?' · sent back '+n(s.returned):'')+(s.reclaimed>.05?' · from the old house '+n(s.reclaimed):''),null,{quiet:true,tag:n(max(0,L.have(j,k)))+' '+L.STUFF[k].unit})),...j.trucks.filter(t=>t.state==='coming').slice(0,5).map(t=>row('Lorry on day '+t.day,Object.keys(t.goods).map(k=>L.STUFF[k].name.toLowerCase()).join(', ')+(t.late?' · held up':''),null,{quiet:true,tag:clock(t.hour)}))]}},
  uses(id){const h=of(id),H=h.house;if(!H)return plotScreen(id);return {title:'Used for',lead:H.use==='stay'?(H.nights||0)+' nights let · '+(H.stars*5).toFixed(1)+' ★':'',rows:Object.entries(L.TRADES).map(([k,t])=>{const lack=L.canBe(H.plan,k);return row(t.name,lack.length?'Needs a '+lack.map(q=>L.USES[q].toLowerCase()).join(' and a '):k==='home'?'Sleep, cook and keep things here':k==='stay'?'Guests write ahead and pay by the night':'About '+inr(L.takings({...H,use:k},S.day))+' a day',()=>{if(use(h,H.use===k?null:k))phone.draw()},{dot:H.use===k,off:lack.length>0||!!h.job})})}},
  past(id){const h=of(id);return {title:'History',lead:plotOf(id).name,rows:(h?.history||[]).slice().reverse().map(e=>row(e.what,'Day '+e.day,null,{quiet:true}))}}
 }
 return {of,plots,buy,begin,keys,use,draw,quotes,borrow,raze,off,near,tick,run,screens,letters,box,foreman,machine,move,means,geometry,visited,mine,visit(id){S.credit[seenKey(id)]=S.day},
  // For the map and the search: every plot, and what stands on it.
  marks:()=>plots.map(P=>{const h=of(P.id);return {name:P.name,kind:h?mine(h)?h.house?'Your house':'Your land':'House of '+name(h.who):'Land for sale',x:P.at[0],z:P.at[1]}}),
  outlines:()=>S.plots.filter(h=>h.house).map(h=>({plot:h.plot,mine:mine(h),rooms:h.house.plan.levels[0].rooms}))}
}
