// The phone in the player's hand. Every screen is a list of rows that do something; there are no empty icons.
// Rows are plain data, so the keyboard, a finger, a gamepad and the bots all press the same things.
const APPS=[['town','Town','M4 20V9l5-3v14M9 20h11V11h-6v9M12 6l4-3 4 3v5M16 14h2M16 17h2'],['land','Land','M3 20h18M5 20V10l7-6 7 6v10M10 20v-6h4v6'],['works','Town works','M3 20h18M6 20l3-13h6l3 13M8 13h8M11 4h2'],['calls','Calls','M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z'],['messages','Messages','M3 5h18v12H10l-5 4v-4H3z'],['people','People','M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c3 0 5 2 5 6'],['diary','Diary','M5 4h14v17H5zM5 9h14M9 2v4M15 2v4'],['camera','Camera','M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],['gallery','Photos','M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 5M15.5 8h.1'],['wallet','Wallet','M3 7h16a2 2 0 0 1 2 2v10H3zM3 7l12-4v4M17 13h.1'],['work','Work','M4 8h16v11H4zM9 8V5h6v3M4 13h16'],['garage','Vehicles','M3 16v-5l3-6h12l3 6v5zM3 11h18M6 16v3M18 16v3'],['map','Map','M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14'],['events','Events','M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4'],['weather','Weather','M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 18z']]
export function createPhone(g){
 const {$,S,esc,inr,clock,names}=g,svg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
 let open=false,trail=['home'],arg=null,rows=[],shown=''
 const P=()=>S.phone,top=()=>trail[trail.length-1]
 const unread=id=>(P().threads[id]||[]).filter(m=>!m.me&&!m.read).length
 const news=()=>Object.keys(P().threads).reduce((n,id)=>n+unread(id),0)+P().log.filter(c=>c.state==='missed'&&!c.seen).length
 const when=m=>(m.day===S.day?'':'Day '+m.day+' ')+clock(m.hour)
 const ENDS={answered:'',missed:'Missed',declined:'Declined',unanswered:'No answer',busy:'Busy',voicemail:'Voicemail',cancelled:'Cancelled',interrupted:'Cut off'}
 const go=(v,a=null)=>{trail.push(v);arg=a;draw()},row=(label,sub,run,o={})=>({label,sub,run,...o})
 const screens={
  home(){return {title:'',grid:true,rows:APPS.map(([id,label,d])=>row(label,'',()=>id==='camera'?g.camera():id==='map'?g.map():go(id),{icon:d,badge:id==='messages'?Object.keys(P().threads).reduce((n,k)=>n+unread(k),0):id==='calls'?P().log.filter(c=>c.state==='missed'&&!c.seen).length:0}))}},
  calls(){for(const c of P().log)c.seen=true
   return {title:'Calls',rows:[...g.contacts().map(id=>row(names(id),g.presence(id).label,()=>go('contact',id),{dot:g.presence(id).answer})),...P().log.slice(0,8).map(c=>row(names(c.who),(c.dir==='in'?'Incoming':'Outgoing')+' · '+(ENDS[c.state]||Math.floor(c.talk/60)+':'+String(c.talk%60).padStart(2,'0'))+' · '+when(c),()=>go('contact',c.who),{quiet:true}))]}},
  contact(){const id=arg;return {title:names(id),rows:[row('Call','',()=>g.dial(id),{main:true}),row('Messages',unread(id)?unread(id)+' new':'',()=>go('thread',id)),row('How things stand','',()=>go('bond',id)),row('Find on the map',g.whereabouts(id)||'Not sharing a location',()=>g.find(id))]}},
  call(){const c=g.calls.call;if(!c)return {title:'Call ended',rows:[]};const s={dialling:'Calling',incoming:'Incoming call',connected:Math.floor(c.talk/60)+':'+String(Math.floor(c.talk%60)).padStart(2,'0')}[c.state]
   return {title:names(c.who),lead:s,face:c.who,rows:c.state==='incoming'?[row('Answer','',()=>g.answer(),{main:true}),row('Decline','',()=>g.calls.decline(),{end:true})]:[row(c.speaker?'Speaker on':'Speaker','',()=>{g.calls.toggle('speaker');draw()}),row(c.mute?'Muted':'Mute','',()=>{g.calls.toggle('mute');draw()}),row('Hang up','',()=>g.hang(),{end:true})]}},
  messages(){const ids=Object.keys(P().threads).sort((a,b)=>{const t=k=>{const m=P().threads[k].slice(-1)[0];return m.day*24+m.hour};return t(b)-t(a)});return {title:'Messages',lead:ids.length?'':'Nothing yet. People write when they need you.',rows:ids.map(id=>row(names(id),P().threads[id].slice(-1)[0].text,()=>go('thread',id),{badge:unread(id)}))}},
  thread(){const id=arg,T=P().threads[id]||[];for(const m of T)m.read=true;return {title:names(id),html:'<div class="chat">'+T.slice(-8).map(m=>'<p class="'+(m.me?'me':'')+'">'+esc(m.text)+'<i>'+when(m)+'</i></p>').join('')+'</div>',rows:g.replies(id).map(r=>row(r.label,'',()=>{g.reply(id,r);draw()}))}},
  people(){return {title:'People',rows:g.leads().map(l=>row(l.name,l.role+' · '+l.place+' · '+inr(l.money),()=>g.swap(l.id),{face:l.id,dot:l.here,tag:l.here?'You':l.why||'Switch',off:!!l.here}))}},
  diary(){return {title:'Diary',lead:S.active?'Now: '+g.goal():S.diary.some(d=>d.state==='set')?'':'Nothing arranged. Call a friend and ask to meet.',rows:S.diary.slice(-6).reverse().map(d=>row(d.text,(d.day===S.day?'Today':'Day '+d.day)+', '+clock(d.hour)+' · '+d.placeName+' · '+{set:'Arranged',met:'Kept',missed:'Missed',off:'Called off'}[d.state],d.state==='set'?()=>go('meeting',d.id):null,{quiet:d.state!=='set'}))}},
  meeting(){const d=S.diary.find(d=>d.id===arg);return {title:d.text,lead:d.placeName+', '+clock(d.hour),rows:[row('Show the way','',()=>g.guide(d),{main:true}),row('Call it off','',()=>{g.cancel(d);back()},{end:true})]}},
  gallery(){const L=P().photos;return {title:'Photos',lead:L.length?'':'No photographs yet.',html:'<div class="shots">'+L.slice().reverse().map(p=>'<figure>'+(p.img?'<img src="'+esc(p.img)+'" alt="">':'')+'<figcaption>'+esc(p.subject)+'<i>'+when(p)+'</i></figcaption></figure>').join('')+'</div>',rows:[row('Take a photo','',()=>g.camera()),row('Film a clip','Three seconds, six pictures',()=>g.filming())]}},
  wallet(){return {title:'Wallet',lead:inr(S.paise/100),rows:[row('Lake Town Bank',S.pending.length?S.pending.length+' on the way':'Pay in or take out',()=>go('bank'),{tag:inr(S.bank/100)}),...(S.ledger.slice(-12).reverse().map(l=>row(l.why,when(l),null,{tag:(l.paise<0?'−':'+')+inr(Math.abs(l.paise)/100),quiet:true})))]}},
  garage(){return {title:'Vehicles',rows:g.vehicles().sort((a,b)=>!!b.mine-!!a.mine).map(v=>row(v.name,v.plate+' · '+v.fuel+' · '+v.state,()=>v.mine?go('vehicle',v.mine):g.guide(v),{tag:v.away,dot:v.mine?true:null}))}},
  events(){const b=g.events();return {title:'Events',lead:b.now.length?'On now: '+b.now.join(', '):'Nothing on just now.',rows:b.next.map(e=>row(e.name,e.when,()=>g.guide({x:e.at[0],z:e.at[1]})))}},
  weather(){const w=g.weather();return {title:'Weather',lead:w.now,rows:w.rows.map(([a,b])=>row(a,b,null,{quiet:true}))}}
 }
 function html(v){
  const btn=(r,i)=>'<button data-i="'+i+'"'+(r.run&&!r.off?'':' disabled')+' class="'+[r.main&&'main',r.end&&'end',r.quiet&&'quiet'].filter(Boolean).join(' ')+'">'+(r.icon?svg(r.icon):'')+(r.dot!=null?'<em class="'+(r.dot?'on':'')+'"></em>':'')+'<span><b>'+esc(r.label)+'</b>'+(r.sub?'<i>'+esc(r.sub)+'</i>':'')+'</span>'+(r.badge?'<u>'+r.badge+'</u>':'')+(r.tag?'<s>'+esc(r.tag)+'</s>':'')+'</button>'
  return '<header><span>'+clock(S.hour)+'</span><span>Day '+S.day+'</span></header>'+(v.title?'<h2>'+esc(v.title)+'</h2>':'')+(v.lead?'<h3>'+esc(v.lead)+'</h3>':'')+(v.html||'')+'<div class="'+(v.grid?'grid':'list')+'">'+v.rows.map(btn).join('')+'</div><footer><button data-i="back">'+(trail.length>1?'Back':'Put away')+'</button></footer>'
 }
 function draw(){
  $('phone').hidden=!open;$('keys').style.visibility=open?'hidden':'';if(!open){shown='';return}
  if(g.calls.busy&&top()!=='call')trail.push('call');if(!g.calls.busy&&top()==='call')trail.pop()
  const v=screens[top()](arg);rows=v.rows;const h=html(v);if(h!==shown){$('phone').innerHTML=h;shown=h}
 }
 function back(){if(trail.length>1){trail.pop();if(trail.length===1)arg=null;else if(top()==='contact'||top()==='thread')arg??=null;draw()}else hide()}
 function show(v='home',a=null){if(!open){open=true;trail=['home'];g.opened(true)}if(v!==top())go(v,a);else{arg=a;draw()}}
 function hide(){if(!open)return;open=false;g.opened(false);draw()}
 function press(i){if(i==='back')return back();const r=rows[i];if(r?.run&&!r.off)r.run()}
 $('phone').onclick=e=>{const b=e.target.closest('button');if(b)press(b.dataset.i==='back'?'back':+b.dataset.i)}
 return {extend(more){Object.assign(screens,more)},show,hide,draw,press,back,get open(){return open},get view(){return top()},get rows(){return rows},news,
  key(code){
   if(!open)return false;if(/^Digit\d$/.test(code)){press((+code[5]+9)%10);return true}
   if(code==='KeyP'){if(g.calls.busy)return true;hide();return true}if(code==='Backspace'||code==='Escape'){if(!g.calls.busy)back();return true}if(code==='KeyE'||code==='Enter'){const i=rows.findIndex(r=>r.main);if(i>=0)press(i);return true}return false},
  // A message arrives, or goes out.
  text(who,text,me=false){const T=P().threads[who]??=[];T.push({me,text,day:S.day,hour:+S.hour.toFixed(2),read:me});if(T.length>30)T.shift();if(open)draw()}
 }
}
