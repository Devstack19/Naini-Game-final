// The town's own web. Every address is an entry in this list, every page is written from what is true in the game just now,
// and the search only looks here. There is no way out of it to anywhere else.
import {EVENTS} from './calendar.js'
import {SITES} from './landmarks.js'
const words=q=>String(q).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9\u0900-\u097f]+/).filter(w=>w.length>1&&!['the','and','for','near','of','in','to','is','a','how'].includes(w))
const ARTICLES=[
 {id:'wool',title:'Why hill wool is spun thick',tags:'craft wool shawl tailor weaving yarn',text:'Thin yarn dries fast and tears faster. The spinners above the lake keep theirs thick, two strands turned against each other, and a shawl made of it can be wrung out by two people. Loom Lines, on every terminal here, uses the same trick: the last colour lies on top.'},
 {id:'candles',title:'A candle that burns level',tags:'craft candle wax wick shop',text:'Pour in two goes. The first sinks in the middle as it sets, and the second fills the hollow. A thick wick smokes, a thin one drowns.'},
 {id:'slope',title:'Living on a slope',tags:'drain wall house repair crack road rain slide works',text:'Watch the drains before you watch the walls. Water that cannot run beside a road will run under it. A crack wide enough for a coin is worth a photograph and a word with Town Works, who keep the list of what is being looked at. This page describes the game, not any real hillside.'},
 {id:'boats',title:'Boats and wind',tags:'lake boat row wind weather',text:'The wind comes up the valley after lunch. Go out in the morning, sit low, and turn the bow into a wave, never the side.'},
 {id:'poster',title:'A poster people read',tags:'design poster shop print studio pages',text:'One picture, one line, one place to go. If it needs a second line, the first one was wrong. Print one, look at it from across the road, and only then print twenty.'}]
export function createWeb(g){
 const {S,data,esc,clock,inr}=g,p=t=>'<p>'+t+'</p>',h=t=>'<h4>'+t+'</h4>',link=(a,t)=>'<a data-go="'+esc(a)+'">'+esc(t)+'</a>',go=(a,t)=>'<button data-act="'+a[0]+'" data-arg="'+esc(a[1])+'">'+esc(t)+'</button>'
 const openNow=s=>g.open(s)
 const shut=()=>g.incidents().filter(i=>i.shut)
 const PAGES={
  town:{title:'Naini Town',tags:'home news town weather today notice',body(){const w=g.weather(),b=g.events();return h('Today on the lake')+p(esc(w.now)+'. '+(b.now.length?'On now: '+esc(b.now.join(', '))+'.':'Nothing on just now.'))+(shut().length?p('<b>Closed roads:</b> '+shut().map(i=>link('road/'+i.id,i.name)).join(', ')):'')+h('Go to')+p([['buses','Bus times'],['market','Market'],['square','The Square'],['works','Town Works'],['events','What is on'],['shops','Shops and offices'],['crafts','Crafts and notes'],['sights','Places to see']].map(q=>link(...q)).join(' &nbsp; '))}},
  buses:{title:'Bus times',tags:'bus timetable line stop travel ticket detour route',body(){return p('From the Tallital stand, every hour. Tickets at the window or on the bus.')+(data.bus.lines||[]).map(l=>h((l.id==='up'?'Up the lake':'Down the lake')+', '+String(l.from).padStart(2,'0')+' minutes past every hour')+p((l.stops||[]).map(s=>esc(data.bus.stops?.find?.(q=>q.id===s)?.name||s)).join(' → '))).join('')+(shut().length?p('<b>Going round:</b> '+shut().map(i=>link('road/'+i.id,i.name)).join(', ')):p('All roads on both lines are open.'))}},
  works:{title:'Town Works',tags:'road closed repair slide crack detour works notice slope',body(){const L=g.incidents();return p('What is being looked at, and what is shut.')+(L.length?L.map(i=>p(link('road/'+i.id,i.name)+' · '+esc(i.phase))).join(''):p('Nothing on the list today.'))+p('<small>Invented for the game. It says nothing about real ground.</small>')}},
  events:{title:'What is on',tags:'event show festival race market week music',body(){return EVENTS.map(e=>h(esc(e.name))+p(e.days.map(d=>['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d%7]).join(', ')+' at '+clock(e.from))).join('')}},
  shops:{title:'Shops and offices',tags:'shop store office open closed hours address directory',body(){return data.stores.map(s=>p(link('shop/'+s.id,s.name)+' · '+(openNow(s)?'open':'closed')+' · '+(s.opens===0&&s.closes===24?'day and night':clock(s.opens)+' to '+clock(s.closes)))).join('')}},
  crafts:{title:'Crafts and notes',tags:'article craft read write',body:()=>ARTICLES.map(a=>p(link('note/'+a.id,a.title))).join('')},
  sights:{title:'Places to see',tags:'sight view tourist walk landmark',body:()=>SITES.map(s=>p(link('place/'+s.id,s.name)||'')).join('')},
  market:{title:'Market',tags:'market buy sell order shopping parcel delivery',body(q){return g.market(q)}},
  square:{title:'The Square',tags:'social video photo clip share post followers square',body:()=>g.square()},
  studio:{title:'Your corner',tags:'creator dashboard views likes sponsor offer',body:()=>g.dashboard()}
 }
 function page(address){
  const a=clean(address),[k,id]=a.split('/');if(PAGES[a])return {at:a,...PAGES[a],html:PAGES[a].body('')}
  if(k==='market'||k==='search')return k==='search'?results(decodeURIComponent(id||'')):{at:a,title:'Market',html:PAGES.market.body(decodeURIComponent(id||''))}
  if(k==='shop'){const s=data.stores.find(s=>s.id===id);if(s)return {at:a,title:s.name,html:h(esc(s.name))+p((openNow(s)?'Open now.':'Closed now.')+' '+esc(s.keeper)+' is at the counter.')+(s.items||[]).slice(0,10).map(i=>p(esc(i.name)+' · '+inr(i.price)+(i.keep?' '+link('market/'+encodeURIComponent(i.name),'order'):''))).join('')+p(go(['mark','shop/'+s.id],'Show the way'))}}
  if(k==='note'){const n=ARTICLES.find(n=>n.id===id);if(n)return {at:a,title:n.title,html:h(esc(n.title))+p(esc(n.text))}}
  if(k==='place'){const s=SITES.find(s=>s.id===id);if(s)return {at:a,title:s.name,html:h(esc(s.name))+p(go(['mark','place/'+s.id],'Show the way'))+g.shotsOf(s)}}
  if(k==='road'){const i=g.incidents().find(i=>i.id===id);if(i)return {at:a,title:i.name,html:h(esc(i.name))+p(esc(i.phase)+(i.shut?'. The road is shut.':'. The road is open.'))+p(i.shut?'Drivers are shown another way by the arrows on the map, and buses go round. '+go(['round',i.id],'Show a way round'):'')};return {at:a,title:'Road open',html:h('Nothing here now')+p('That road is open again. '+link('works','Town Works'))}}
  return {at:a,lost:true,title:'No such page',html:h('No such page')+p('There is nothing at “'+esc(a)+'” in this town. '+link('search/'+encodeURIComponent(a),'Search for it'))}
 }
 const clean=a=>String(a||'town').trim().replace(/^[a-z]+:\/*/i,'').replace(/^www\./i,'').replace(/\.pahad\b/,'').replace(/\/+$/,'').toLowerCase().slice(0,120)||'town'
 // One list of everything that has an address, with the words it can be found by.
 function index(){return [...Object.entries(PAGES).map(([a,q])=>({a,t:q.title,w:q.title+' '+q.tags})),...data.stores.map(s=>({a:'shop/'+s.id,t:s.name,w:s.name+' '+s.kind+' '+s.keeper+' '+(s.items||[]).map(i=>i.name).join(' '),x:s.at?.[0],z:s.at?.[1],note:openNow(s)?'Open now':'Closed now'})),...ARTICLES.map(n=>({a:'note/'+n.id,t:n.title,w:n.title+' '+n.tags+' '+n.text})),...SITES.map(s=>({a:'place/'+s.id,t:s.name,w:s.name+' place sight',x:s.x,z:s.z})),...g.incidents().map(i=>({a:'road/'+i.id,t:i.name,w:i.name+' road closed detour repair '+i.words,x:i.x,z:i.z,note:i.shut?'Closed. A way round is shown':i.phase,lift:i.shut?3:0})),...g.offers().map(o=>({a:'market/'+encodeURIComponent(o.name),t:o.name+' · '+inr(o.price),w:o.name+' buy '+o.seller}))]}
 function search(q,near){const W=words(q);if(!W.length)return [];return index().map(e=>{const t=words(e.t),all=words(e.w);let k=0,hit=0;for(const w of W){const s=t.includes(w)?5:t.some(x=>x.startsWith(w))?3.5:all.includes(w)?2:all.some(x=>x.startsWith(w))?1:0;k+=s;if(s)hit++}if(!hit)return null;k*=hit/W.length;k+=e.lift&&hit?e.lift:0;const d=near&&e.x!=null?Math.hypot(e.x-near.x,e.z-near.z):null;return {...e,k:k+(d==null?0:Math.max(0,1.5-d/800)),d}}).filter(Boolean).sort((a,b)=>b.k-a.k||a.t.localeCompare(b.t)).slice(0,12)}
 function results(q){const L=search(q,g.near());return {at:'search/'+encodeURIComponent(q),title:'Search: '+q,html:h('Results for “'+esc(q)+'”')+(L.length?L.map(e=>p(link(e.a,e.t)+'<br><small>'+[e.note,e.d==null?'':e.d<950?Math.round(e.d/10)*10+' m away':(e.d/1000).toFixed(1)+' km away'].filter(Boolean).map(esc).join(' · ')+'</small>')).join(''):p('Nothing in this town answers to that.'))}}
 return {page,search,clean,pages:Object.keys(PAGES)}
}
