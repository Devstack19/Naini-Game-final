// Errands that run through several places and several days: a jacket cut to fit, the customer who asks about a poster,
// and what waits when a road is shut. Everything keeps the ids it already has: one order, one letter, one sale, one incident.
import * as D from './desk.js'
export const SEWN=[1,8],JACKET=900 // how far past the wrist a sleeve may end, in centimetres, and what a jacket costs
// Cloth is cut long on purpose: what is too long can be taken up.
export const tack=(S,store,want=2)=>({id:D.next(D.net(S),'o'),who:S.who,store,item:'jacket',name:'Fitted hill jacket',seller:'Kumaon Woollens',n:1,rs:JACKET,ship:'pickup',placed:S.day,due:S.day+1,state:'placed',fit:{want,cm:7,tries:0}})
export function pin(o,by){const f=o.fit;f.cm=Math.max(SEWN[0],Math.min(SEWN[1],f.cm+by));f.tries++;return f.cm}
export function sew(S,o){if(o.state!=='placed')return null;o.state='got';o.got=S.day;S.items.jacket=(S.items.jacket||0)+1;D.person(S,S.who).fit=o.fit.cm;return Math.abs(o.fit.cm-o.fit.want)<=1}
export const jacketOf=S=>S.net?.orders.find(o=>o.item==='jacket'&&o.who===S.who&&o.state==='placed'&&o.fit)||null
// Post for a street that is shut goes the long way round and comes a day later. Once for every incident, never twice.
export function reroute(S,shut){const out=[];for(const q of S.post){if(q.got||q.due!==S.day||q.item==null)continue;const I=shut(q);if(!I||q.held?.includes(I.id))continue;(q.held??=[]).push(I.id);q.due++;const o=S.net?.orders.find(o=>o.id===q.order);if(o)o.due=q.due;out.push({q,I})}return out}
export function createThreads(g){
 const {S,data,w,say,pay,save,inr}=g,shop=id=>data.stores.find(s=>s.id===id),wool=shop('wool');let wait=0,trying=null,caller=null,day=-1
 const poster=()=>(D.net(S).asks_||[]).find(j=>j.kind==='poster'&&j.who===S.who&&j.state==='done'&&!j.sale)
 // ---- the jacket
 function order(want){if(jacketOf(S)||S.items.jacket)return null;const o=tack(S,'wool',want);if(!pay(JACKET,'A fitted jacket',wool.name))return null;D.net(S).orders.push(o);save();return o}
 const measure=p=>say([[p.keeper,'Arms out. Now down. Where should the sleeve stop?']],null,[...[['At the wrist',2],['Over the heel of the hand',5]].map(([label,cm])=>({label:label+'  ·  '+inr(JACKET),run(){if(order(cm))say([[p.keeper,'I cut it a little long. Tomorrow you try it on, and I take up what is too much. I will send word.']])}})),{label:'Another day'}])
 function atShop(p,back){
  if(p.id!=='wool')return [];const o=jacketOf(S),out=[]
  if(!o&&!S.items.jacket)out.push({label:'A jacket cut to fit  ·  '+inr(JACKET),run:()=>measure(p)})
  if(o&&o.due<=S.day)out.push({label:'My jacket',run:()=>say([[p.keeper,'It hangs by the glass. Put it on and look at the sleeves, then we sew.']],back)})
  return out}
 const glass=()=>w.rooms.find(r=>r.store.id==='wool')?.glass
 function tryOn(){
  const o=jacketOf(S),G=glass();if(!o||!G)return;const was=S.worn,i=g.suits().findIndex(q=>q[2]==='jacket');trying={o,was};S.worn=i;w.figure(S.who,i);w.cuff(o.fit.cm);w.glass(G)
  const done=()=>{trying=null;w.glass(null)},look=line=>say([[wool.keeper,line]],null,[
   ...(o.fit.cm>SEWN[0]?[{label:'Take the sleeves up a little',run(){pin(o,-2);w.cuff(o.fit.cm);w.tone?.(300,.05,260);look(['The pins hold. Bend your arm.','Better?','That is your wrist showing now.'][Math.min(2,o.fit.tries-1)])}}]:[]),
   ...(o.fit.cm<SEWN[1]?[{label:'Let them down a little',run(){pin(o,2);w.cuff(o.fit.cm);w.tone?.(260,.05,300);look('Down again. You will thank me in January.')}}]:[]),
   {label:'That is right. Sew it',run(){done();const ok=sew(S,o);S.gear.body='jacket';w.cuff(null);save();say([[wool.keeper,ok?'Exactly where we said. Ten stitches. Done.':'Your arms, your sleeves. Ten stitches. Done.'],['you','It has never fitted like this from a shelf.']])}},
   {label:'Leave it for now',run(){done();back()}}])
  look(o.fit.tries?'Where were we. The pins are still in.':'Too long, as I said. Look in the glass and tell me when.')
 }
 function back(){if(trying)trying=null;const i=S.items.jacket?S.worn:g.suits()[S.worn]?.[2]==='jacket'?0:S.worn;S.worn=i;w.figure(S.who,i);w.cuff(null)}
 // ---- the morning after: somebody stands under the poster
 function asking(){const j=poster();if(!j)return null;const h=D.onWall(S,j.store);return h&&S.day>(h.since||S.day)&&S.hour>=shop(j.store).opens&&S.hour<13?j:null}
 // One sale, however it is told: in the shop, or in a letter later that day.
 function sale(j){if(j.sale)return false;j.sale=true;g.owe({id:'sale:'+j.id,paise:18000,why:'Share of a sale: '+shop(j.store).name,day:S.day,hour:S.hour});return true}
 const late=j=>{const h=D.onWall(S,j.store);return !!h&&(S.day>(h.since||S.day)+1||S.day>(h.since||S.day)&&S.hour>=13)}
 function meet(j){const p=shop(j.store);say([['A customer','Who drew this? I have walked past that window for nine years and never once looked up.'],['you','I did. On the third computer from the left.'],['A customer','Then I must see what is inside. The blue shawl, please. And put the poster back straight.'],[p.keeper,'You heard that. Your share goes to the bank, '+inr(180)+'.']],()=>{if(sale(j)){j.met=S.day;w.toast('Your poster sold a shawl  ·  '+inr(180)+' to your bank',3.5);save()}})}
 function near(a){
  const o=jacketOf(S),G=glass();if(o&&o.due<=S.day&&G&&G.room.open&&Math.hypot(a.x-G.at[0],a.z-G.at[1])<1.1)return {label:'Try the jacket on',run:tryOn}
  if(caller&&Math.hypot(a.x-caller.x,a.z-caller.z)<1.7){const j=asking();if(j)return {label:'Talk to the customer by the poster',run:()=>meet(j)}}
  return null}
 function tick(dt){
  if(trying&&!g.talking()){back();w.glass(null)} // a fall, an arrest or a switch ended the fitting
  if((wait-=dt)>0)return;wait=1
  const o=jacketOf(S);if(o&&o.due<=S.day&&!o.told&&S.hour>=wool.opens){o.told=S.day;g.text('wool',wool.keeper+', '+wool.name+': your jacket is ready. Come and try it on, the sleeves are only pinned.');save()}
  const j=asking();caller=j?w.caller(j.store,j.id):w.caller(null)
  if(S.post.length)for(const {q,I} of reroute(S,g.shutFor)){g.text('post','The road is closed ('+I.road+'). The van goes round the other way, so '+q.name+' comes tomorrow.');save()}
 }
 return {atShop,near,tick,order,sale,late,asking,get trying(){return trying},get caller(){return caller},back,tryOn,glass}
}
