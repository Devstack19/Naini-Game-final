// Who writes to whom, when and why. People write on their own when something in the town gives them a reason, wait for an
// answer, remember it, and do what was agreed: a yes puts an appointment in the diary and the friend sets out for it.
import {os,meta,post,carry,honour,receive,notice} from './cell.js'
import {inr} from './wallet.js'
export const GROUPS={g_chai:{name:'Chai at six',folk:['dev','meera','kabir','ayaan','arjun','tara']},g_town:{name:'Tallital notices',folk:['imran','leela','nandini','dev'],read:true}}
const pick=(L,r)=>L[Math.floor(r*L.length)%L.length]
// Each reason: who may write, when it holds, the words, and what can be answered. `do` is carried out by the game.
export const REASONS=[
 {id:'mall',who:['kabir','meera','arjun','ayaan','dev'],when:c=>c.hour>9&&c.hour<18.5&&c.dry,text:{kabir:'Bhai, Mall Road chalega? Garage is quiet.',meera:'The light is good. Walk on Mall Road?',arjun:'Legs want a flat road for once. Mall Road?',ayaan:'I have an hour off. Mall Road?',dev:'Taxi is resting. I am walking. Mall Road?'},say:[['Haan, chalo.','Good. By the bend, where the lake opens.',{meet:'lake_bend',name:'Lake View bend',in:2,kind:'walk',title:'Walk with '}],['Not today, yaar.','Fine. The lake is not going anywhere.',{mood:0}],['Come to the cafe instead.','Even better. Window table.',{meet:'cafe_table',name:'Willow Cafe',in:3,kind:'cafe',title:'Coffee with '}]]},
 {id:'outside',who:['kabir','meera','arjun','ayaan'],when:c=>c.hour>8.5&&c.hour<19&&c.warmth>=1,text:{kabir:'I am on my way to your place. Coming down?',meera:'I am waiting outside your house. Bring a coat.',arjun:'Outside your door. Take your time, but not too much.',ayaan:'I brought two cups. I am outside your house.'},say:[['Coming home, wait for me.','I will be by the door.',{meet:'door',name:'Outside your home',in:1.5,kind:'walk',title:'Meet '}],['I am far away, sorry.','Then I drink both.',{mood:0}]]},
 {id:'rain',who:['dev','kamla','meera','leela','savitri'],when:c=>c.wet&&!c.umbrella,text:{dev:'It is raining near Tallital. Bring an umbrella.',kamla:'Rain. You have no umbrella. I know you.',meera:'It is pouring at the stall. Umbrella!',leela:'The lodge roof is loud. Take an umbrella if you are out.',savitri:'They said rain in Nainital on the radio. Wear something.'},say:[['Thank you. I will buy one.','The gift shop keeps them behind the counter.',{shop:'umbrella'}],['I like the rain.','Tell that to your shoes.',{mood:1}]]},
 {id:'broken',who:['dev','meera','arjun'],when:c=>c.hour>8&&c.hour<19&&c.car,text:{dev:'My scooter has broken down. Can you pick me up?',meera:'My scooter has died. Can you pick me up?',arjun:'Clutch cable. Can you pick me up?'},say:[['On my way.','You are a good person. I am by the road, waving.',{meet:'road',name:'Broken down by the road',in:2,kind:'lift',title:'Pick up '}],['Ring Kabir, he has the truck.','I did. He said to ring you.',{mood:-1}]]},
 {id:'cafe6',who:['meera','tara','kabir','ayaan','arjun'],when:c=>c.hour>11&&c.hour<16.5,text:{meera:'Come to the cafe at 6 PM. I have prints to show you.',tara:'Come to the cafe at 6. I found something in a box.',kabir:'Cafe at 6 PM? I will wash my hands first.',ayaan:'My shift ends at 6. Sit with me at the cafe?',arjun:'Down by 6. Cafe?'},say:[['I will be there.','Window table. Do not be late.',{meet:'cafe_table',name:'Willow Cafe',at:18,kind:'cafe',title:'Coffee with '}],['Tomorrow, maybe.','Tomorrow is also a day.',{mood:0}]]},
 {id:'lend',who:['dev','kabir'],when:c=>c.warmth>=1&&c.money>=300,text:{dev:'The meter man is here and my purse is not. Can you send ₹200? Back by tomorrow.',kabir:'Parts van wants cash. Send ₹200? I return it tomorrow.'},say:[['Sent.','You saved my morning.',{send:20000}],['I cannot, sorry.','No problem. I will find it.',{mood:0}]]},
 {id:'shared',who:['meera','arjun','imran','tara'],when:c=>c.hour>7,pic:{meera:4,arjun:5,imran:8,tara:14},text:{meera:'Took this last night. Too dark?',arjun:'This morning, from the top.',imran:'First boat out. Look at that water.',tara:'Compare this with plate forty.'},say:[['Beautiful.','I will print it, then.',{mood:1}],['I have seen better.','Honest. I hate that. Thank you.',{mood:0}]]},
 {id:'fuel',who:['dev','kabir'],when:c=>c.low,text:{dev:'You left your car on fumes again. Fill it before the hill.',kabir:'Your tank is nearly empty. I can smell it from here.'},say:[['Going to the pump.','Good. Ask for the whole litres.',{guide:'pump',name:'Pahaad Fuels'}],['It will last.','That is what they all say.',{mood:0}]]},
 {id:'shut',who:['dev','imran','nandini'],when:c=>c.shut,text:{dev:c=>'Do not take '+c.shut+'. It is shut.',imran:c=>'They have closed '+c.shut+'. Heard it from a driver.',nandini:c=>'My sugar is stuck behind '+c.shut+'. Closed!'},say:[['Thanks for telling me.','Go round. Slowly.',{mood:1}]]},
 {id:'night',who:['savitri','kamla','leela'],when:c=>c.hour>20&&c.hour<21.4,text:{savitri:'Have you eaten?',kamla:'It is late. Eat something hot.',leela:'I am locking up. Are you in tonight?'},say:[['Yes, just now.','Good.',{mood:1}],['Not yet.','Then stop reading this and eat.',{mood:0}]]},
 {id:'race',who:['arjun','kabir'],when:c=>c.warmth>=2&&c.dry&&c.hour>7&&c.hour<17,text:{arjun:'Sunrise walk one of these days. Shall we start from the zoo bend?',kabir:'Come and hear this engine. Then tell me it is not the tappets.'},say:[['I am coming.','Good.',{who:{arjun:{meet:'zoo_bend',name:'Zoo Road bend',in:2,kind:'walk',title:'Walk with '},kabir:{meet:'garage',name:'Shah Motor Works',in:1.5,kind:'walk',title:'Visit '}}}],['Another time.','The hill waits. The engine does not.',{mood:0}]]},
]
const BANTER=[['dev','Who is coming at six?'],['kabir','If the kettle is on, I am there.'],['meera','I am bringing the bad biscuits.'],['tara','Somebody left a glove here last time.'],['arjun','I will be late. There is a mountain in the way.'],['ayaan','I can bring yesterday’s cake.'],['dev','Yesterday’s cake is still cake.'],['meera','Has anybody seen the moon tonight?'],['kabir','It is where I left it.']]
const NOTICES=[['imran','Boats are out from Tallital today, ₹210 for half an hour.',c=>!c.wet],['imran','Boats are staying in. Too much weather.',c=>c.wet],['leela','Hot water from seven at the lodge. I said seven.',()=>true],['nandini','Bal mithai is warm. This is not advertising, it is news.',c=>c.hour<14],['dev','Queue at the Mall Road barrier. Go by the upper road.',c=>c.hour>16&&c.hour<20]]
// What a person writes back to words of the player's own.
export function answer(text,who,c){
 const t=text.toLowerCase(),has=(...w)=>w.some(k=>t.includes(k))
 if(has('sorry','maaf'))return ['Forget it. Tea next time.'];if(has('thank','shukriya','dhanyavad'))return ['Any time.'];if(has('meet','coffee','cafe','chai','milte','milenge'))return ['Yes. Willow Cafe? I can be there.',{meet:'cafe_table',name:'Willow Cafe',in:3,kind:'cafe',title:'Coffee with '}]
 if(has('walk','mall road','chalega','chalo'))return ['Yes, why not. By Lake View bend.',{meet:'lake_bend',name:'Lake View bend',in:2,kind:'walk',title:'Walk with '}];if(has('where are you','kahan','where r u'))return [c.where?'Near '+c.where+'.':'On the move. Ask me later.',c.where?{share:true}:null]
 if(has('how are you','kaise','kaisa'))return [c.warmth>=2?'Good, now that you ask. You?':'All right. You?'];if(has('rain','barish','weather','mausam'))return [c.wet?'Wet. Very wet.':'Dry so far. Do not say it loudly.'];if(has('hello','hi ','hey','namaste')||t==='hi')return [pick(['Namaste!','Hello, you.','Haan, bolo.'],c.r)];if(has('good night','shubh'))return ['Good night. Lock the door.'];if(has('?'))return [pick(['Let me think about that.','Ask me over tea.','Yes. No. Probably.'],c.r)]
 return [pick(['Haha, true.','Achha.','I will tell the others.','Really?','We should talk about this in person.'],c.r)]
}
export function createChatter(g){
 const {S,names,phone}=g,wait=[],typing=new Map();let next=24,beat=0
 const mem=()=>os(S).said||={},status=id=>{if(GROUPS[id])return GROUPS[id].read?'Only they can write here':'';if(!g.awake(id))return 'Last seen '+g.lastSeen(id);const s=(S.phone.threads[id]||[]).length;return wait.some(q=>q.id===id)||(Math.floor(S.played/45)+id.length+s)%3?'Online':'Last seen '+g.lastSeen(id)}
 // A line for the player. It waits outside when there is no signal.
 function deliver(id,m){
  if(m.me)return post(S,id,{...m,mark:0});if(!g.online()){(os(S).late||=[]).push([id,m]);return null}
  const q=post(S,id,m);if(phone.open&&phone.view==='thread'&&phone.arg===id)q.read=true
  else if(!meta(S,id).quiet){g.ping(names(id),q.text||(q.img||q.pic!=null?'Photo':q.place?'Location':'Voice note'),['thread',id],m.who||id)}return q
 }
 const later=(id,m,t,run)=>{wait.push({id,m,t,run})}
 function saying(id,text,extra={},run,t=2.2+text.length*.035){later(id,{text,...extra},t,run)}
 function act(id,a,label){
  if(!a)return;const o=a.who?a.who[id]:a;if(!o)return;if(o.meet)g.meet(id,o);if(o.send&&g.lend(id,o.send)===false)return 'no';if(o.mood)g.warm(id,label);if(o.shop)g.shopFor(o.shop);if(o.guide)g.guideTo(o.guide,o.name);if(o.share)g.shareSpot(id)
 }
 // The player answers one of the offered lines.
 function reply(id,r){
  const M=meta(S,id);if(r.act===undefined)return write(id,r.label);M.open=null;mem()[r.key+'.'+S.who]={day:S.day,yes:r.i===0};if(act(id,r.act,r.key)==='no')return g.toast('Not enough in the account, or no line')
  deliver(id,{me:true,text:r.label});if(r.back)saying(id,r.back)
 }
 function replies(id){const M=meta(S,id),o=M.open&&REASONS.find(x=>x.id===M.open.key);if(o&&S.day*24+S.hour-M.open.at<20)return o.say.map(([label,back,a],i)=>({label,back,act:a,key:o.id,i}));const T=S.phone.threads[id]||[],l=T[T.length-1];return !l||l.me?[]:[{label:'On my way.'},{label:'Thank you.'},{label:'Not today.'}]}
 // Words, pictures, places and voice notes of the player's own.
 function write(id,text,extra={}){
  const m=deliver(id,{me:true,text,...extra});if(GROUPS[id]){const w=pick(members(id),Math.random());saying(id,extra.img?pick(['Oh, that is good.','Print it!','Where is this?'],Math.random()):answer(text||'',w,ctx(w))[0],{who:w});return m}
  if(!g.awake(id))return m;const c=ctx(id);if(extra.place){saying(id,pick(['I know the place. Good tea near there.','Far. Nice, but far.','Shall I come?'],c.r));return m}
  if(extra.shot||extra.img||extra.pic!=null){saying(id,pick(['That is lovely. Who took it?','Save this one.','Now I want to be there.','You should put it on NainiGram.'],c.r),{like:undefined},()=>{m.like='❤️'});g.warm(id,'photo');return m}
  if(!text)return m;const [back,a]=answer(text,id,c);saying(id,back,c.r>.8?{voice:3+back.length%8}:{},()=>act(id,a,'own'));return m
 }
 const members=id=>GROUPS[id].folk.filter(k=>k!==S.who),ctx=id=>({...g.world(),warmth:g.warmth(id),where:g.whereabouts(id),r:Math.random()})
 // Something to write about, if there is anything, to somebody who has not heard from them lately.
 function begin(force=null){
  const C=g.contacts(),M=mem(),L=[];for(const o of REASONS){if(force&&o.id!==force)continue;const was=M[o.id+'.'+S.who];if(!force&&was&&S.day-was.day<2)continue;for(const id of o.who){if(!C.includes(id)||!g.awake(id)||meta(S,id).open&&S.day*24+S.hour-meta(S,id).open.at<20||g.engaged(id))continue;const c=ctx(id);if(!force&&!o.when(c))continue;L.push([o,id,c])}}
  if(!L.length)return false;const [o,id,c]=pick(L,Math.random()),w=o.text[id],text=typeof w==='function'?w(c):w;M[o.id+'.'+S.who]={day:S.day};typing.set(id,S.played+3)
  later(id,{text,...(o.pic?{pic:o.pic[id]}:null)},force?0:3,()=>{meta(S,id).open={key:o.id,at:S.day*24+S.hour}});return id
 }
 function group(){const c={...g.world()},own=Math.random()<.5;if(own){const L=NOTICES.filter(n=>n[2](c)),q=pick(L,Math.random());if(q&&q[0]!==S.who)deliver('g_town',{who:q[0],text:q[1]})}else{const i=(os(S).banter=((os(S).banter||0)+1)%BANTER.length),q=BANTER[i];if(q[0]!==S.who)deliver('g_chai',{who:q[0],text:q[1]})}}
 function tick(dt,free=true){
  for(let i=wait.length-1;i>=0;i--){const q=wait[i];q.t-=dt;if(q.t<2.4)typing.set(q.m.who||q.id,S.played+.4);if(q.t<=0){wait.splice(i,1);typing.delete(q.id);deliver(q.id,{...q.m});q.run?.()}}
  if((beat-=dt)>0)return;beat=.8;const on=g.online();carry(S,{online:on,awake:id=>!!GROUPS[id]||g.awake(id)})
  const o=os(S);if(on&&o.late?.length){const L=o.late;o.late=[];for(const [id,m] of L)deliver(id,m)}
  for(const a of o.pay.asks)if(a.state==='open'&&on&&(S.day-a.day)*24+S.hour-a.hour>.4&&g.awake(a.of)){const ok=g.warmth(a.of)>=1||a.paise<=20000&&/share/i.test(a.why);honour(S,a.id,ok);if(ok){g.ping('NainiPay',inr(a.paise/100)+' from '+a.name,['pay'],a.of);saying(a.of,'Sent you '+inr(a.paise/100)+'.')}else saying(a.of,'Not this month, sorry.')}
  // A loan comes back the day after.
  for(const [id,d] of Object.entries(o.lent||{}))if(S.day>d.day&&S.hour>9&&on){delete o.lent[id];receive(S,{id:'back'+id+d.day,paise:d.paise,why:'From '+names(id)+' · as promised',party:id});g.ping('NainiPay',inr(d.paise/100)+' from '+names(id),['pay'],id);saying(id,'Money is back with you. Thank you again.')}
  if(!free||(next-=.8)>0)return;next=55+Math.random()*70;if(Math.random()<.3)group();else begin()
 }
 return {tick,deliver,write,reply,replies,begin,status,members,saying,
  typing:id=>GROUPS[id]?members(id).some(m=>wait.some(q=>q.id===id&&q.m.who===m&&q.t<2.4)):(typing.get(id)||0)>S.played,clear(){wait.length=0;typing.clear();next=40}}
}
