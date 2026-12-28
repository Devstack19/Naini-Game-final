// What stands before the town and beside it: the title, the main menu, the pause menu and the pages both of them open.
// The title itself is drawn in index.html, because it has to move while this file is still being read.
import {WARDROBE} from './homes.js'
import {LIGHT} from './sessions.js'
import {DYES,CLOTHS,partsOf} from './looks.js'
const {abs,hypot}=Math
const SKY=[['clear','Clear'],['cloudy','Cloudy'],['mist','Mist'],['rain','Rain'],['fog','Fog'],['snow','Snow']]
const ABOUT={ayaan:'New in town, with an old camera and a cafe by the lake to look after.',meera:'Knows every roof and stair in Tallital. Photographs the town before it changes.',kabir:'Hears what is wrong with an engine before the bonnet is up. Drives a taxi when the garage is quiet.',arjun:'Takes people up to the ridges and brings them down again. At home on two wheels and on rock.'}
export function createFront(h){
 const {$,live,esc,data,settings}=h,idle={key:()=>false,shown(){},step(){},ready(){},pad(){},get preview(){return null},get up(){return false}}
 if(!live)return idle
 const title=$('title'),load=$('loading'),sheet=$('sheet'),store=$('store'),calm=()=>!!settings.opt.calm
 let page='main',host=null,began=performance.now(),loaded=false,open=false,who='ayaan',turn=.35,drag=null,near=0,tab='display',ask=null,pick={who:'ayaan',hour:9.5,sky:'clear'}
 const back={}
 // ---- the title, while the town is being built
 let far=0;const step=p=>{if(p>far){far=p;window.loadStep?.(p)}},veil=(e,on)=>on?e.setAttribute('hidden',''):e.removeAttribute('hidden') // a drawing has no `hidden` of its own
 function ready(){
  if(loaded)return;loaded=true;window.townReady=true;step(1)
  const film=window.intro;film?film.then(()=>unveil(film.at??began)):unveil(began)
 }
 // The film before the title, if it is still running, is left to end first.
 function unveil(since){
  setTimeout(()=>{title.classList.remove('now')
   if(host!=='start'||calm()){load.classList.add('fade');setTimeout(()=>load.hidden=true,420);if(host!=='start'){veil(title,true);return}title.classList.add('full');return centre()}
   title.classList.add('full');setTimeout(()=>{load.classList.add('open');centre();h.tone(740,.09,1180)},980);setTimeout(()=>load.hidden=true,2300)
  },calm()?0:Math.max(0,1500-(performance.now()-since)))
 }
 function centre(){open=true;if(sessionStorage['naini.quick']){delete sessionStorage['naini.quick'];go('main')}else title.dataset.at='centre';touchy()}
 const touchy=()=>{const t=$('press').firstChild;t.textContent=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches?'Tap to start':'Press any key'}
 // ---- pages
 const el=()=>host&&$(host),put=(id,into)=>into.appendChild($(id)),park=()=>{for(const id of ['box','slotBox','moreBox'])store.appendChild($(id));h.figure(null)}
 const top=(name,text='')=>'<header><h2>'+name+'</h2>'+(text?'<p>'+text+'</p>':'')+'<button class="back" data-do="back">Back</button></header>'
 const face=(id,suit)=>'<div class="pic" style="'+esc(h.face(id,suit)||'')+'"></div>'
 const LEADS=()=>Object.keys(data.leads)
 const draw={
  main(){},title(){},
  story(){const s=h.saved(),mine=s&&!s.free,n=id=>data.missions.filter(m=>m.lead===id),done=id=>n(id).filter(m=>s?.done.includes(m.id)).length
   sheet.innerHTML=top('Story mode','Four people, one town. Their stories cross, and what you do for one is remembered by the others.')+'<div class="body"><div class="two"><div><ul class="cast">'+LEADS().map(id=>'<li>'+face(id,0)+'<div><b>'+esc(data.leads[id].name)+'</b>'+esc(data.leads[id].role)+'</div><span>'+done(id)+' of '+n(id).length+' done</span></li>').join('')+'</ul></div><div><p>The last bus drops you at Tallital in the evening rain. Your bag is still on it, and all you have is one name: Dev, who drives a white taxi and knows where a stranger can sleep.</p><p>You begin as Ayaan. The others can be played once he has settled in.</p>'+(ask==='story'?over('story'):'<div class="row">'+(mine?'<button class="go" data-do="continue">Continue the story</button><button data-do="story">Start again</button>':'<button class="go" data-do="story">Start the story</button>')+'</div>')+'</div></div></div>'},
  open(){sheet.innerHTML=top('Open world','No order to anything. The story waits at the bus stand until you want it.')+'<div class="body"><h3>Who are you today?</h3><div class="row">'+LEADS().map(id=>'<button data-who="'+id+'"'+(pick.who===id?' class="on"':'')+'>'+esc(data.leads[id].name)+'</button>').join('')+'</div><h3>What time is it?</h3><div class="row">'+LIGHT.map(([n,t])=>'<button data-hour="'+t+'"'+(pick.hour===t?' class="on"':'')+'>'+n+'</button>').join('')+'</div><h3>And the weather?</h3><div class="row">'+SKY.map(([k,n])=>'<button data-sky="'+k+'"'+(pick.sky===k?' class="on"':'')+'>'+n+'</button>').join('')+'</div>'+(ask==='open'?over('open'):'<h3></h3><div class="row"><button class="go" data-do="open">Go into town</button></div>')+'</div>'},
  people(){
   const L=data.leads[who],c=data.characters?.[who]||{},now=h.looks.of(who),P=partsOf(who,now.suit),W=WARDROBE[who]
   sheet.innerHTML=top('Characters')+'<div class="body folk"><div class="names">'+LEADS().map(id=>'<button data-see="'+id+'"'+(id===who?' class="on"':'')+'>'+esc(data.leads[id].name.split(' ')[0])+'</button>').join('')+'<dl><dt>Age</dt><dd>'+(c.age||'')+'</dd><dt>Work</dt><dd>'+esc(L.role)+'</dd><dt>Home</dt><dd>'+esc(data.homes.find(q=>q.home===who)?.address||'')+'</dd></dl><p>'+ABOUT[who]+'</p></div>'+
    '<div class="stand"><canvas id="castview" width="520" height="760" aria-label="'+esc(L.name)+'. Drag to turn"></canvas><small>Drag to turn, tap for a closer look</small></div>'+
    '<div class="change"><h3>Clothes</h3><div class="row">'+W.map(([name,,own],i)=>{const no=own&&!h.looks.has(who,own);return no?'':'<button data-suit="'+i+'"'+(i===now.suit?' class="on"':'')+'>'+esc(name)+'</button>'}).join('')+'</div>'+
    P.map(([k,name])=>'<h3>'+name+'</h3><div class="swatches"><button class="own'+(now.colours[k]==null?' on':'')+'" data-slot="'+k+'" data-c="">As made</button>'+CLOTHS.map(([n,v])=>'<button aria-label="'+n+'" title="'+n+'" data-slot="'+k+'" data-c="'+v+'" style="--c:#'+v.toString(16).padStart(6,'0')+'"'+(now.colours[k]===v?' class="on"':'')+'></button>').join('')+'</div>').join('')+
    (h.looks.extras(who).length?'<h3>Wearing</h3><div class="row">'+h.looks.extras(who).map(x=>'<button data-extra="'+x.k+'" aria-pressed="'+x.on+'"'+(x.on?' class="on"':'')+'>'+x.name+'</button>').join('')+'</div>':'')+
    '<h3>Hair</h3><div class="swatches"><button class="own'+(now.hair==null?' on':'')+'" data-hair="">Natural</button>'+DYES.map(([n,v])=>'<button aria-label="'+n+'" title="'+n+'" data-hair="'+v+'" style="--c:#'+v.toString(16).padStart(6,'0')+'"'+(now.hair===v?' class="on"':'')+'></button>').join('')+'</div><h3></h3><div class="row"><button data-do="plain">Back to how they were</button></div></div></div>'
   h.figure('castview',()=>({who,turn,near}))},
  more(){sheet.innerHTML=top('More ways to play')+'<div class="body"></div>';put('moreBox',sheet.lastChild)},
  settings(){sheet.innerHTML=top('Settings')+'<div class="body"><div class="tabs">'+[['display','Picture'],['sound','Sound'],['play','Controls'],['comfort','Comfort']].map(([k,n])=>'<button data-tab-to="'+k+'"'+(k===tab?' class="on"':'')+'>'+n+'</button>').join('')+'</div></div>';settings.draw();$('box').dataset.tab=tab;put('box',sheet.lastChild)},
  slots(){sheet.innerHTML=top(host==='pause'?'Save and load':'Load a game')+'<div class="body"></div>';h.slots();$('keepBox').hidden=host!=='pause';$('noSlots').hidden=!!$('openSlots').children.length;put('slotBox',sheet.lastChild)},
  credits(){sheet.innerHTML=top('Credits')+'<div class="body two"><div><h3>The town</h3><p>Roads and places: © OpenStreetMap contributors, under the Open Database Licence. Building outlines: Microsoft, under CDLA 2.0. The story, its people and the insides of buildings are made up, and so are the shops they keep.</p><h3>Models and pictures</h3><p>Vehicles, furniture, clothes and buildings were made for this game in Blender. Bodies begin from MakeHuman and movements from Mesh2Motion, both CC0. Ground, bark and stone surfaces are from Poly Haven, CC0.</p></div><div><h3>Letters</h3><p>Khand by Indian Type Foundry and Mukta by Ek Type, under the SIL Open Font Licence.</p><h3>Workings</h3><p>Three.js, under the MIT licence.</p></div></div>'},
 }
 const over=k=>'<div class="ask"><p>'+esc(h.about())+' This will be replaced. Keep it first?</p><div class="row"><button class="go" data-do="keep" data-k="'+k+'">Keep it and start</button><button data-do="sure" data-k="'+k+'">Start without keeping</button><button data-do="no">No, go back</button></div></div>'
 function go(p){
  if(!host)return;const was=page;page=p;el().dataset.page=p;park();const list=p==='main'||p==='title';sheet.hidden=list;sheet.classList.toggle('on',!list)
  if(host==='start'){veil(title,!list);if(p!=='title'){title.dataset.at='menu';title.classList.add('full')}else title.dataset.at='centre'}
  if(p==='main'){for(const [i,b] of [...el().querySelectorAll('.mlist button')].entries())b.style.setProperty('--n',i);const b=el().querySelector('[data-go="'+was+'"]')||el().querySelector('.mlist button:not([hidden])');b?.focus({preventScroll:true});say(b)}
  else if(!list){el().appendChild(sheet);sheet.scrollTop=0;draw[p]();(sheet.querySelector('.go,.on,.body button')||sheet.querySelector('button'))?.focus({preventScroll:true})}
 }
 const redraw=f=>{const t=sheet.querySelector('.body')?.scrollTop||0,c=sheet.querySelector('.change')?.scrollTop||0;park();draw[page]();const b=sheet.querySelector('.body');if(b)b.scrollTop=t;const q=sheet.querySelector('.change');if(q)q.scrollTop=c;if(f)sheet.querySelector(f)?.focus({preventScroll:true})}
 function say(b){const p=el()?.querySelector('.says');if(!p||!b)return;p.innerHTML=b.id==='continue2'?$('savedAt').innerHTML:esc(b.dataset.say||'');for(const q of el().querySelectorAll('.mlist .at'))q.classList.remove('at');b.classList.add('at')}
 // The game says which screen is up; everything here follows it.
 function shown(id){
  const next=id==='start'||id==='pause'?id:null;if(next===host)return;park();host=next;sheet.hidden=true;ask=null
  if(!host){veil(title,true);return}
  if(host==='start'){$('loadBtn').hidden=!h.kept();$('continue2').hidden=!h.saved();who=pick.who=h.saved()?.who||'ayaan';page='title';el().dataset.page='title';veil(title,false);touchy()}
  else{who=h.who();go('main')}
 }
 function start(k){ask=null;k==='story'?h.newGame():h.freeRoam({who:pick.who,hour:pick.hour,weather:pick.sky})}
 function act(d){
  const k=d.do
  if(k==='back')return go('main');if(k==='continue')return h.resume();if(k==='no'){ask=null;return redraw('.go')}
  if(k==='story'||k==='open'){if(h.saved()&&!ask){ask=k;return redraw('.go')}return start(k)}
  if(k==='keep')return h.keep()?start(d.k):h.toast('There was no room to keep it');if(k==='sure')return start(d.k)
  if(k==='plain'){h.looks.set(who,null);return redraw('[data-do=plain]')}
 }
 for(const id of ['start','pause']){
  $(id).addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(page==='title'){if(open){h.tone(620,.05,900);go('main')}return}h.tone(520,.03,700)
   if(d.go)return go(d.go);if(d.do)return act(d);if(d.who){pick.who=d.who;return redraw('[data-who='+d.who+']')}if(d.hour){pick.hour=+d.hour;return redraw('[data-hour="'+d.hour+'"]')}if(d.sky){pick.sky=d.sky;return redraw('[data-sky='+d.sky+']')}
   if(d.see){who=d.see;return redraw('[data-see='+who+']')}if(d.suit){h.looks.set(who,{suit:+d.suit});return redraw('[data-suit="'+d.suit+'"]')}
   if(d.extra){h.looks.toggle(who,d.extra);return redraw('[data-extra='+d.extra+']')}
   if(d.slot!=null){h.looks.set(who,{slot:+d.slot,colour:d.c===''?null:+d.c});return redraw('[data-slot="'+d.slot+'"][data-c="'+d.c+'"]')}if(d.hair!=null){h.looks.set(who,{hair:d.hair===''?null:+d.hair});return redraw('[data-hair="'+d.hair+'"]')}
   if(d.tabTo){tab=d.tabTo;return redraw('[data-tab-to='+tab+']')}
  })
  for(const ev of ['pointerover','focusin'])$(id).addEventListener(ev,e=>{const b=e.target.closest('.mlist button');if(b)say(b)})
  $(id).addEventListener('pointerdown',e=>{if(e.target.id==='castview'){drag=e.clientX;back.x=e.clientX;e.target.setPointerCapture?.(e.pointerId)}})
  $(id).addEventListener('pointermove',e=>{if(drag!=null){turn+=(e.clientX-drag)*.011;drag=e.clientX}})
  for(const ev of ['pointerup','pointercancel'])$(id).addEventListener(ev,e=>{if(drag!=null&&ev==='pointerup'&&abs(e.clientX-back.x)<4)near=near?0:1;drag=null})
 }
 // The nearest button in the direction pressed, wherever the page has put it.
 function move(dx,dy){
  const root=page==='main'?el().querySelector('.mlist'):sheet,all=[...root.querySelectorAll('button,select,input')].filter(b=>b.offsetParent),at=all.includes(document.activeElement)?document.activeElement:null;if(!at)return all[0]?.focus()
  const c=b=>{const r=b.getBoundingClientRect();return [r.left+(dx?r.width/2:Math.min(r.width/2,60)),r.top+r.height/2]},[x,y]=c(at);let best=null,m=1e9
  for(const b of all){if(b===at)continue;const [u,v]=c(b),f=(u-x)*dx+(v-y)*dy,o=abs((u-x)*dy)+abs((v-y)*dx);if(f<4)continue;const d=f+o*2.2;if(d<m){m=d;best=b}}
  if(best){best.focus();best.scrollIntoView?.({block:'nearest'})}
 }
 const DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
 // Answers true when the press belonged to a menu.
 function key(e){
  if(!host)return false;const t=e.target,typing=t?.tagName==='INPUT'&&!/range|checkbox/.test(t.type)
  if(page==='title'){if(open&&!e.repeat){h.audio();go('main')}return true}
  if(e.code==='Escape'){if(page!=='main'){go('main');return true}return host==='start'}
  if(typing)return true
  const d=DIR[e.code];if(d&&!(t?.type==='range'&&d[0])&&!(t?.tagName==='SELECT'&&d[1])){e.preventDefault?.();move(...d);return true}
  if(['Enter','Space'].includes(e.code)){if(!sheet.contains(document.activeElement)&&!el().contains(document.activeElement))move(0,1);return true}
  return host==='start'
 }
 return {key,shown,step,ready,go,get preview(){return host==='start'&&page==='open'?pick:null},get up(){return !!host},get page(){return page},get host(){return host},
  pad(hit){if(page==='title'){if(hit(0)||hit(9))key({code:'Enter'});return}if(hit(12))move(0,-1);if(hit(13))move(0,1);if(hit(14))move(-1,0);if(hit(15))move(1,0);if(hit(0))document.activeElement?.click?.();if(hit(1))page==='main'?host==='pause'&&h.resumeGame():go('main');if(hit(9)&&host==='pause')h.resumeGame()}}
}
