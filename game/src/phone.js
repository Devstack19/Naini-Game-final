// The telephone in the player's hand and the system it runs, Naini OS. A screen is a title, some markup and a list of rows
// that do something; there are no empty icons. Rows are plain data, so the keyboard, a finger, a gamepad and the bots press the same things.
import {os,dead,WALLS,TINTS} from './cell.js'
export const APPS={calls:['Calls','M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z','#2f8f63'],
 messages:['NainiChat','M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5','#2c8493'],
 pay:['NainiPay','M7 4h10M7 8h10M13 4c0 6-3 7-6 7l7 9','#e0962a'],
 maps:['NainiMaps','M12 21c4-5 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6 6 11zM12 12a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z','#2c8493'],
 gram:['NainiGram','M5 5h14v14H5zM5 15l4-4 4 4 2-2 4 4M15.5 8.5h.1','#b8443a'],
 camera:['Camera','M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z','#46545c'],
 gallery:['Photos','M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 5M15.5 8h.1','#e0962a'],
 people:['People','M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c3 0 5 2 5 6','#b8443a'],
 contacts:['Contacts','M6 3h13v18H6zM4 7h2M4 12h2M4 17h2M12.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 16c.4-2 1.8-3 3.5-3s3.1 1 3.5 3','#2f8f63'],
 clock:['Clock','M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2','#46545c'],
 weather:['Weather','M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 18z','#2c8493'],
 notes:['Notes','M6 3h9l4 4v14H6zM9 10h7M9 13.5h7M9 17h4','#e0962a'],
 diary:['Diary','M5 4h14v17H5zM5 9h14M9 2v4M15 2v4','#b8443a'],
 calc:['Calculator','M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1','#46545c'],
 garage:['Vehicles','M3 16v-5l3-6h12l3 6v5zM3 11h18M6 16v3M18 16v3','#2c8493'],
 bag:['Backpack','M7 8a5 5 0 0 1 10 0v12H7zM10 4V3h4v1M9 13h6v4H9zM7 11H5v6h2M17 11h2v6h-2','#e0962a'],
 me:['Profile','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-5 4-7 8-7s7.4 2 8 7','#2f8f63'],
 work:['Work','M4 8h16v11H4zM9 8V5h6v3M4 13h16','#46545c'],
 town:['Town','M4 20V9l5-3v14M9 20h11V11h-6v9M12 6l4-3 4 3v5M16 14h2M16 17h2','#2c8493'],
 land:['Land','M3 20h18M5 20V10l7-6 7 6v10M10 20v-6h4v6','#2f8f63'],
 works:['Town works','M3 20h18M6 20l3-13h6l3 13M8 13h8M11 4h2','#e0962a'],
 events:['Events','M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4','#b8443a'],
 map:['Map','M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14','#2f8f63'],
 settings:['Settings','M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2','#46545c']}
const DOCK=['calls','messages','pay','maps'],PAGES=[['gram','camera','gallery','contacts','garage','bag','me','diary'],['clock','weather','notes','calc','people','work','town','map','land','works','events','settings']]
export function createPhone(g){
 const {$,S,esc,inr,clock,names}=g,svg=(d,c='')=>'<svg viewBox="0 0 24 24" class="'+c+'"><path d="'+d+'"/></svg>'
 let open=false,trail=[['home',null]],rows=[],taps=[],fields={},shown='',page=0,shade=false,find='',late=0,glance=0
 const P=()=>S.phone,O=()=>os(S),top=()=>trail[trail.length-1][0],arg=()=>trail[trail.length-1][1]
 const unread=id=>(P().threads[id]||[]).filter(m=>!m.me&&!m.read).length
 const missed=()=>P().log.filter(c=>c.state==='missed'&&!c.seen).length,letters=()=>Object.keys(P().threads).reduce((n,k)=>n+(O().chat[k]?.quiet?0:unread(k)),0)
 const news=()=>letters()+missed()
 const when=m=>(m.day===S.day?'':m.day===S.day-1?'Yesterday ':'Day '+m.day+' ')+clock(m.hour)
 const ENDS={answered:'',missed:'Missed',declined:'Declined',unanswered:'No answer',busy:'Busy',voicemail:'Voicemail',cancelled:'Cancelled',interrupted:'Cut off'}
 const row=(label,sub,run,o={})=>({label,sub,run,...o})
 // Something inside the markup that can be pressed.
 const tap=(html,run,cls='',tip='')=>{taps.push(run);return '<button type="button" data-i="x'+(taps.length-1)+'" class="'+cls+'"'+(tip?' aria-label="'+esc(tip)+'"':'')+'>'+html+'</button>'}
 // A line to type on. `done` runs on Enter, `on` at every letter; neither redraws the letters under the finger.
 const field=(key,place,value,{done,on,max=160,kind='text',area=false}={})=>{fields[key]={done,on};return area?'<textarea data-f="'+key+'" maxlength="'+max+'" placeholder="'+esc(place)+'" aria-label="'+esc(place)+'">'+esc(value)+'</textarea>':'<input data-f="'+key+'" type="'+kind+'" maxlength="'+max+'" placeholder="'+esc(place)+'" aria-label="'+esc(place)+'" value="'+esc(value)+'" autocomplete="off">'}
 const draft={}
 function go(v,a=null){trail.push([v,a]);if(trail.length>12)trail.splice(1,1);if(APPS[v]){const U=O().used,i=U.indexOf(v);if(i>=0)U.splice(i,1);U.unshift(v);if(U.length>6)U.length=6}moved='in';draw()}
 let moved=''
 const launch=id=>id==='camera'?g.camera():id==='map'?g.map():go(id)
 const badge=id=>id==='messages'?letters():id==='calls'?missed():id==='pay'?O().pay.asks.filter(a=>a.state==='due').length:id==='gram'?O().gram.news||0:0
 const app=id=>row(APPS[id][0],'',()=>launch(id),{icon:APPS[id][1],tone:APPS[id][2],badge:badge(id)})
 const screens={
  home(){const q=find.trim().toLowerCase();if(q)return hunt(q)
   const w=g.weather(),plan=S.diary.filter(d=>d.state==='set'&&(d.day>S.day||d.day===S.day&&d.hour>=S.hour-1)).sort((a,b)=>a.day-b.day||a.hour-b.hour)[0]
   const cards=page?'':'<div class="now">'+tap('<b>'+clock(S.hour)+'</b><i>'+esc(g.date())+'</i>',()=>go('clock'),'time','Clock')+tap(svg(SKY[w.kind]||SKY.cloud)+'<b>'+esc(w.temp)+'</b><i>'+esc(w.now)+'</i>',()=>go('weather'),'air','Weather')+'</div>'+tap('<b>'+esc(S.active?g.goal():plan?plan.text:'Nothing arranged')+'</b><i>'+esc(S.active?'Now':plan?(plan.day===S.day?'Today':'Day '+plan.day)+' at '+clock(plan.hour)+', '+plan.placeName:'Call a friend and make a plan')+'</i>',()=>go('diary'),'next','Diary')
   return {title:'',grid:true,home:true,cls:page?'apps':'first',html:cards+(PAGES.length>1?'<div class="dots">'+PAGES.map((p,i)=>tap('',()=>{page=i;draw()},i===page?'on':'','Page '+(i+1))).join('')+'</div>':'')+'<div class="seek">'+field('find','Search',find,{on(v){find=v;draw()}})+'</div>',rows:[...PAGES[page].map(app),...PAGES.filter((p,i)=>i!==page).flat().map(id=>({...app(id),away:true})),...DOCK.map(id=>({...app(id),dock:true}))]}},
  lock(){return {title:'',lock:true,html:'<div class="big">'+clock(S.hour)+'</div><div class="day">'+esc(g.date())+'</div>'+(O().plug?'<div class="juice"><i style="--v:'+O().bat.toFixed(0)+'%"></i>'+O().bat.toFixed(0)+'%</div>':'')+'<div class="notes">'+O().news.slice(0,4).map(card).join('')+'</div>',rows:[row('Unlock','',()=>{O().shut=false;trail=[['home',null]];draw()},{main:true})]}},
  calls(){for(const c of P().log)c.seen=true
   return {title:'Calls',rows:[...g.contacts().map(id=>row(names(id),g.presence(id).label,()=>go('contact',id),{dot:g.presence(id).answer,who:id})),...P().log.slice(0,12).map(c=>row(names(c.who),(c.dir==='in'?'Incoming':'Outgoing')+(c.video?' video':'')+' · '+(ENDS[c.state]||Math.floor(c.talk/60)+':'+String(c.talk%60).padStart(2,'0'))+' · '+when(c),()=>go('contact',c.who),{quiet:true,red:c.state==='missed'}))]}},
  invite(){const id=arg();return {title:'A plan with '+names(id).split(' ')[0],lead:'They will be there. Be there too.',rows:g.plans(id).map(p=>row(p.name,'',()=>{p.run();back()}))}},
  contact(){const id=arg();return {title:names(id),hero:id,lead:g.presence(id).label,rows:[row('Call','',()=>g.dial(id),{main:true}),row('Video call','',()=>g.dial(id,true)),row('Messages',unread(id)?unread(id)+' new':'',()=>go('thread',id)),row('Send money','',()=>go('payto',id)),...(g.plans?.(id)?.length?[row('Make a plan','Coffee, a walk, a boat, dinner',()=>go('invite',id))]:[]),row('How things stand','',()=>go('bond',id)),row('Find on the map',g.whereabouts(id)||'Not sharing a location',()=>g.find(id))]}},
  call(){const c=g.calls.call;if(!c)return {title:'Call ended',rows:[]};const s={dialling:'Calling',incoming:c.video?'Incoming video call':'Incoming call',connected:c.weak?'Poor connection':Math.floor(c.talk/60)+':'+String(Math.floor(c.talk%60)).padStart(2,'0')}[c.state]
   return {title:names(c.who),lead:s,call:true,html:c.video&&c.state==='connected'?'<canvas id="facecam" width="270" height="360"></canvas>':'<div class="ring'+(c.state==='connected'?'':' on')+'">'+g.face(c.who)+'</div>',rows:c.state==='incoming'?[row('Answer','',()=>g.answer(),{main:true}),row('Decline','',()=>g.calls.decline(),{end:true}),row('Decline and write','“I will ring you back.”',()=>{const w=c.who;g.calls.decline();g.write(w,'I will ring you back.')})]:[row(c.speaker?'Speaker on':'Speaker','',()=>{g.calls.toggle('speaker');draw()},{lit:c.speaker}),row(c.mute?'Muted':'Mute','',()=>{g.calls.toggle('mute');draw()},{lit:c.mute}),row(c.video?'Camera on':'Camera','',()=>{g.calls.toggle('video');draw()},{lit:c.video}),row('Hang up','',()=>g.hang(),{end:true})]}},
  people(){return {title:'People',rows:g.leads().map(l=>row(l.name,l.doing+' · '+l.place+' · '+inr(l.money),()=>g.swap(l.id),{who:l.id,suit:l.suit,dot:l.here,tag:l.here?'You':l.why||'Switch',off:!!l.here}))}},
  diary(){return {title:'Diary',lead:S.active?'Now: '+g.goal():S.diary.some(d=>d.state==='set')?'':'Nothing arranged. Call a friend and ask to meet.',html:month(),rows:[...S.diary.slice(-6).reverse().map(d=>row(d.text,(d.day===S.day?'Today':'Day '+d.day)+', '+clock(d.hour)+' · '+d.placeName+' · '+{set:'Arranged',met:'Kept',missed:'Missed',off:'Called off'}[d.state],d.state==='set'?()=>go('meeting',S.diary.indexOf(d)):null,{quiet:d.state!=='set'})),...g.events().next.slice(0,3).map(e=>row(e.name,e.when,()=>g.guide({x:e.at[0],z:e.at[1]}),{quiet:true}))]}},
  meeting(){const d=S.diary[arg()];if(!d)return {title:'Diary',rows:[]};return {title:d.text,lead:d.placeName+', '+clock(d.hour),rows:[row('Show the way','',()=>g.guide(d),{main:true}),row('Call it off','',()=>{g.cancel(d);back()},{end:true})]}},
  wallet(){return {title:'Wallet',lead:inr(S.paise/100),rows:[row('Lake Town Bank',S.pending.length?S.pending.length+' on the way':'Pay in or take out',()=>go('bank'),{tag:inr(S.bank/100)}),...(S.ledger.slice(-12).reverse().map(l=>row(l.why,when(l),null,{tag:(l.paise<0?'−':'+')+inr(Math.abs(l.paise)/100),quiet:true})))]}},
  garage(){return {title:'Vehicles',rows:g.vehicles().sort((a,b)=>!!b.mine-!!a.mine).map(v=>row(v.name,v.plate+' · '+v.fuel+' · '+v.state,()=>v.mine?go('vehicle',v.mine):g.guide(v),{tag:v.away,dot:v.mine?true:null}))}},
  events(){const b=g.events();return {title:'Events',lead:b.now.length?'On now: '+b.now.join(', '):'Nothing on just now.',rows:b.next.map(e=>row(e.name,e.when,()=>g.guide({x:e.at[0],z:e.at[1]})))}},
  weather(){const w=g.weather();return {title:'Weather',html:'<div class="sky '+w.kind+'"><b>'+esc(w.temp)+'</b><span>'+esc(w.now)+'</span></div><div class="hoursrow">'+w.hours.map(h=>'<div><i>'+h[0]+'</i>'+svg(SKY[h[1]]||SKY.cloud)+'<b>'+h[2]+'</b></div>').join('')+'</div>',rows:w.rows.map(([a,b])=>row(a,b,null,{quiet:true}))}},
  // What was open lately, one tap away.
  recent(){return {title:'Open apps',rows:O().used.length?O().used.map(id=>row(APPS[id][0],'',()=>{trail=[['home',null]];launch(id)},{icon:APPS[id][1],tone:APPS[id][2]})).concat(row('Close all','',()=>{O().used=[];home()},{end:true})):[row('Nothing is open','',null,{quiet:true})]}},
 }
 const SKY={clear:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.400 1.400M6.400 17.600 5 19',cloud:'M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 18z',rain:'M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 14M8 17l-1 3M12 17l-1 3M16 17l-1 3',storm:'M7 13a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 13M13 12l-3 5h4l-3 5',snow:'M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 14M8 18h.1M12 20h.1M16 18h.1M10 21h.1M14 17h.1',fog:'M4 8h13M7 12h13M4 16h11M9 20h9'}
 function month(){const m=g.month();return '<div class="month"><h4>'+esc(m.name)+'</h4><div>'+['M','T','W','T','F','S','S'].map(d=>'<i>'+d+'</i>').join('')+'<i></i>'.repeat(m.lead)+Array.from({length:m.days},(_,i)=>{const day=m.first+i,on=S.diary.some(d=>d.day===day&&d.state==='set'),e=m.marks.includes(day);return '<b class="'+(day===S.day?'now':'')+(on?' set':'')+(e?' ev':'')+'">'+(i+1)+'</b>'}).join('')+'</div></div>'}
 function hunt(q){const a=Object.keys(APPS).filter(id=>APPS[id][0].toLowerCase().includes(q)).map(app).map(r=>({...r,line:true})),c=g.contacts().filter(id=>names(id).toLowerCase().includes(q)).map(id=>row(names(id),'Contact',()=>{find='';go('contact',id)},{who:id})),p=g.places(q).slice(0,5).map(o=>row(o.name,o.kind+' · '+Math.round(o.far)+' m',()=>{find='';go('place',o)},{icon:APPS.maps[1],tone:APPS.maps[2]})),n=O().notes.filter(n=>n.text.toLowerCase().includes(q)).map(n=>row(n.text.slice(0,30),'Note',()=>{find='';go('note',n.id)}))
  return {title:'',find:true,html:field('find','Search apps, people and places',find,{on(v){find=v;draw()}}),rows:[...a.slice(0,5),...c.slice(0,4),...p,...n.slice(0,3)].slice(0,12)}}
 const card=n=>tap('<b>'+esc(n.title)+'</b><i>'+esc(n.text)+'</i><s>'+when(n)+'</s>',()=>{shade=false;O().shut=false;O().news=O().news.filter(k=>k!==n);if(n.go)go(...n.go);else draw()},'card')
 // The panel that comes down from the top: switches, the two sliders, and what has happened.
 function panel(){const o=O(),sw=(label,d,on,run)=>tap(svg(d)+'<span>'+label+'</span>',()=>{run();g.click();draw()},on?'sw on':'sw',label+(on?', on':', off')),bar=(label,k,d)=>'<label class="slide">'+svg(d)+'<input type="range" min="10" max="100" value="'+Math.round(o[k]*100)+'" data-r="'+k+'" aria-label="'+label+'"></label>'
  return '<div class="shade"><div class="sws">'+sw('Wi-Fi','M2 9a15 15 0 0 1 20 0M5.500 12.500a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.500h.1',o.wifi,()=>o.wifi=!o.wifi)+sw('Airplane','M12 2v7l9 5v2l-9-2v5l3 2v1l-3-1-3 1v-1l3-2v-5l-9 2v-2l9-5',o.air,()=>o.air=!o.air)+sw('Torch','M8 3h8v4l-2 3v11h-4V10L8 7zM8 7h8',o.torch,()=>{o.torch=!o.torch&&o.bat>0})+sw('Silent','M12 4a5 5 0 0 0-5 5v5l-2 3h14l-2-3V9a5 5 0 0 0-5-5zM10 20h4M4 4l16 16',o.silent,()=>{o.silent=!o.silent;P().muted=o.silent})+'</div>'+bar('Brightness','bright','M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2')+bar('Volume','vol','M4 9v6h4l6 5V4L8 9zM18 8c2 2 2 6 0 8')+'<div class="notes">'+(o.news.length?o.news.slice(0,8).map(card).join('')+tap('Clear all',()=>{o.news=[];draw()},'clear'):'<p>Nothing new.</p>')+'</div></div>'}
 function status(){const o=O(),n=g.net(),b=Math.round(o.bat);return '<header data-i="shade" role="button" aria-label="Notices and switches"><span>'+clock(S.hour)+'</span><span class="st">'+(o.silent?svg('M12 4a5 5 0 0 0-5 5v5l-2 3h14l-2-3V9a5 5 0 0 0-5-5zM4 4l16 16'):'')+(o.air?svg('M12 2v7l9 5v2l-9-2v5l3 2v1l-3-1-3 1v-1l3-2v-5l-9 2v-2l9-5'):'<em class="bars" data-n="'+n.bars+'"><i></i><i></i><i></i><i></i></em><small>'+(o.wifi&&n.wifi?'Wi-Fi':n.bars?['','2G','3G','4G','4G'][n.bars]:'No service')+'</small>')+'<small>'+b+'%</small><em class="bat'+(o.plug?' up':b<15?' low':'')+'"><i style="width:'+b+'%"></i></em></span></header>'}
 function html(v){
  const btn=(r,i)=>r.away?'':'<button data-i="'+i+'"'+(r.run&&!r.off?'':' disabled')+' class="'+[r.main&&'main',r.end&&'end',r.quiet&&'quiet',r.lit&&'lit',r.red&&'red',r.cls].filter(Boolean).join(' ')+'">'+(r.icon?svg(r.icon).replace('<svg','<svg style="--c:'+(r.tone||'#2b5f63')+'"'):'')+(r.who?g.face(r.who,r.suit):'')+(r.dot!=null?'<em class="'+(r.dot?'on':'')+'"></em>':'')+'<span><b>'+esc(r.label)+'</b>'+(r.sub?'<i>'+esc(r.sub)+'</i>':'')+'</span>'+(r.badge?'<u>'+r.badge+'</u>':'')+(r.tag?'<s>'+esc(r.tag)+'</s>':'')+'</button>'
  const all=v.rows.map((r,i)=>[r,i]),main=all.filter(([r])=>!r.dock).map(([r,i])=>btn(r,i)).join(''),dock=all.filter(([r])=>r.dock).map(([r,i])=>btn(r,i)).join('')
  return status()+'<section class="view '+[v.home&&'home',v.lock&&'lock',v.call&&'calling',v.cls,moved].filter(Boolean).join(' ')+'">'+(v.hero?'<div class="hero">'+g.face(v.hero)+'</div>':'')+(v.title?'<h2>'+esc(v.title)+'</h2>':'')+(v.lead?'<h3>'+esc(v.lead)+'</h3>':'')+(v.html||'')+(main?'<div class="'+(v.grid?'grid':'list')+'">'+main+'</div>':'')+(v.foot||'')+(dock?'<div class="dock">'+dock+'</div>':'')+'</section>'+(shade?panel():'')+'<footer><button data-i="back" aria-label="'+(trail.length>1?'Back':'Put away')+'">'+svg('M15 5l-7 7 7 7')+'</button><button data-i="home" aria-label="Home">'+'<i></i>'+'</button><button data-i="recent" aria-label="Open apps">'+svg('M6 6h12v12H6z')+'</button></footer><button class="side" data-i="power" aria-label="Lock the screen"></button>'
 }
 function flat(){return {title:'',rows:[...(g.canPlug('bank')?[row('Use the power bank','',()=>{g.plug('bank');draw()},{main:true})]:[]),row('The battery is empty','Charge it at home, in a vehicle, at a cafe or from a power bank',null,{quiet:true})]}}
 function draw(){
  const box=$('phone');box.hidden=!open;$('keys').style.visibility=open?'hidden':'';if(!open){shown='';return}
  if(g.calls.busy&&top()!=='call')trail.push(['call',null]);if(!g.calls.busy&&top()==='call')trail.pop()
  taps=[];fields={};const o=O(),off=dead(S)&&!o.plug,v=off?flat():(screens[top()]||screens.home)(arg());rows=v.rows;const h=html(v);moved=''
  if(box.dataset){box.dataset.wall=o.wall;box.dataset.app=off?'off':top();box.dataset.theme=o.dark?'dark':'light';box.style.setProperty?.('--tint',TINTS[o.tint]?.[1]||TINTS[0][1]);box.style.setProperty?.('--wash',(TINTS[o.tint]||TINTS[0])[1]+'40');box.style.setProperty?.('--dim',(1-o.bright)*.5);if(box.style)box.style.backgroundImage=o.wall==='own'&&o.paper&&['home','lock'].includes(top())?'url('+o.paper+')':''}
  if(h!==shown){const a=typeof document!=='undefined'&&document.activeElement,key=a&&box.contains?.(a)?a.dataset?.f:null,from=a?.selectionStart,keep=box.querySelector?.('.list,.chat,.feed'),y=keep?.scrollTop;box.innerHTML=h;shown=h
   if(key){const f=box.querySelector('[data-f="'+key+'"]');if(f){f.focus();try{f.setSelectionRange(from,from)}catch{}}}
   const now=box.querySelector?.('.list,.chat,.feed');if(now&&keep&&now.className===keep.className)now.scrollTop=y;const c=box.querySelector?.('.chat');if(c&&v.end!==false)c.scrollTop=1e6}
  if(v.after)v.after(box)
 }
 const home=()=>{shade=false;find='';trail=[['home',null]];moved='out';draw()}
 function back(){if(shade){shade=false;return draw()}if(find&&top()==='home'){find='';return draw()}if(trail.length>1){trail.pop();moved='out';draw()}else hide()}
 function show(v='home',a=null){if(!open){open=true;trail=[['home',null]];if(O().shut&&v==='home')trail=[['lock',null]];g.opened(true);glance=S.played}if(v!==top()&&!(v==='home'&&top()==='lock'))go(v,a);else{trail[trail.length-1][1]=a;draw()}}
 function hide(){if(!open)return;open=false;shade=false;find='';if(O().ask)O().shut=true;g.opened(false);draw()}
 function press(i){
  if(i==='back')return back();if(i==='home')return top()==='call'||top()==='lock'?null:home();if(i==='recent')return top()==='call'||top()==='lock'?null:top()==='recent'?back():go('recent');if(i==='shade'){shade=!shade;return draw()}if(i==='power'){if(g.calls.busy)return;if(top()==='lock')return hide();O().shut=true;shade=false;trail=[['lock',null]];return draw()}
  if(typeof i==='string'&&i[0]==='x')return taps[+i.slice(1)]?.();const r=rows[i];if(r?.run&&!r.off)r.run()}
 const box=$('phone')
 box.onclick=e=>{const b=e.target.closest('button,[data-i]');if(b&&b.dataset.i!=null&&!b.disabled)press(/^\d+$/.test(b.dataset.i)?+b.dataset.i:b.dataset.i)}
 box.addEventListener?.('input',e=>{const t=e.target;if(t.dataset.r){O()[t.dataset.r]=t.value/100;box.style.setProperty('--dim',(1-O().bright)*.5);return}fields[t.dataset.f]?.on?.(t.value)})
 // Letters typed on the glass are not steps in the street.
 box.addEventListener?.('keydown',e=>{const t=e.target;if(!t.dataset?.f)return;e.stopPropagation();if(e.key==='Enter'&&t.tagName!=='TEXTAREA'){fields[t.dataset.f]?.done?.(t.value)}if(e.key==='Escape'){t.blur();e.preventDefault()}})
 box.addEventListener?.('keyup',e=>{if(e.target.dataset?.f)e.stopPropagation()})
 return {extend(more){Object.assign(screens,more)},show,hide,draw,press,back,home,go,row,tap,field,when,draft,unread,get arg(){return arg()},get open(){return open},get view(){return top()},get rows(){return rows},get shade(){return shade},get taps(){return taps},get page(){return page},set page(v){page=v},news,missed,
  key(code){
   if(!open)return false;const T=screens[top()]?.keys;if(T&&T(code))return true;if(/^Digit\d$/.test(code)){press((+code[5]+9)%10);return true}
   if(code==='KeyP'){if(g.calls.busy)return true;hide();return true}if(code==='Backspace'||code==='Escape'){if(!g.calls.busy)back();return true}if(code==='KeyE'||code==='Enter'){const i=rows.findIndex(r=>r.main&&!r.off);if(i>=0)press(i);return true}return false},
  // A message arrives, or goes out.
  text(who,text,me=false,more={}){g.deliver(who,{me,text,...more});if(open)draw()},
  // Clocks on the glass move on by themselves.
  tick(dt){if(!open)return;late-=dt;if(late<0){late=.5;draw()}},opened:()=>glance
 }
}
