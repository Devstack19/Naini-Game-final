// Playing together, seen from one player's side. It sends where they are and what they want, and shows what the server says happened.
import {between,FARES,STOCK} from './room.js'
const WHY={full:'That outing is full',taken:'Somebody else has it',funds:'Not enough money','sold out':'Sold out','too far':'Too far away','slow down':'One thing at a time',busy:'Something is already on','drive first':'Take the wheel first'}
export function createCoop(w){
 const {$,esc,storage}=w;let ws=null,S=null,id=null,code='',key='',n=0,sendIn=0,skew=0,best=1e9,lost=0,url='',leaving=false,last='',askIn=1,page='main',me={x:0,z:0},heard=0;const track=new Map(),figures=new Map(),cars=new Map(),wait=new Map()
 const T=()=>performance.now()/1000,P=()=>$('session'),send=o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},ask=(k,o={},then)=>{const m={k,n:++n,...o};if(then)wait.set(n,then);send(m)}
 function connect(first,again=false){
  leaving=false;try{ws=new WebSocket(url)}catch{return w.toast('That address does not work',4)}const mine=ws
  ws.onopen=()=>{lost=0;send(again?{k:'join',code,key}:first);for(let i=0;i<4;i++)setTimeout(()=>send({k:'time',a:T()}),i*200)}
  ws.onmessage=e=>{if(mine===ws)take(JSON.parse(e.data))}
  ws.onclose=()=>{if(mine!==ws||leaving)return;if(!id)return w.toast('No outing server answers there. Start one with node tools/coop.cjs',6);if(++lost>8)return end('The others cannot be reached. Back to your own game');w.toast('The line dropped. Trying again',2);setTimeout(()=>{if(!leaving)connect(null,true)},700*lost)}
 }
 function take(m){
  if(m.k==='time'){const now=T(),rtt=now-m.a;if(rtt<best){best=rtt;skew=m.t+rtt/2-now}return}
  if(m.k==='no'){w.toast(m.why[0].toUpperCase()+m.why.slice(1),4);if(id&&/removed|no such/.test(m.why))end('The outing is over');return}
  if(m.k==='in'){id=m.id;code=m.code;key=m.key;storage['naini.outing']=JSON.stringify({code,key,url});if(!m.again)w.begin();else w.toast('Back with the others',3);return}
  if(m.k==='re'){const f=wait.get(m.n);wait.delete(m.n);if(!m.ok&&m.of==='move'){if(m.x!=null)w.put(m.x,m.z);return}if(!m.ok)w.toast(WHY[m.why]||m.why,2.5);f?.(m);return}
  if(m.k==='st'){const log=S?.log||[];S={...(S||{}),...m};for(const p of S.people)if(p.id!==id&&m.people){const L=track.get(p.id)||[];L.push({t:S.t,x:p.x,z:p.z,a:p.a,v:p.v});while(L.length>12)L.shift();track.set(p.id,L)}
   if(m.log){const old=new Set(log.map(l=>JSON.stringify(l)));for(const l of m.log.slice(-4))if(!old.has(JSON.stringify(l))&&l.by!==id){if(l.t)w.toast(l.t,3);if(l.chat)w.toast(l.name+': '+l.chat,5);if(l.ping){w.mark({x:l.ping[0],z:l.ping[1]});w.toast(l.name+' marked a place',3)}}}
   w.sky(S.sky);draw()}
 }
 const you=()=>S?.people.find(p=>p.id===id)
 function rows(){
  const p=you();if(!p)return [];const near=Object.entries(S.cars).map(([k,c])=>[k,c,Math.hypot(c.x-w.avatar.x,c.z-w.avatar.z)]).filter(q=>q[2]<6).sort((a,b)=>a[2]-b[2])[0],o=[]
  if(page==='main'){
   if(!S.started)o.push([p.ready?'Not ready after all':'I am ready',()=>ask('ready',{on:!p.ready}),!p.ready])
   if(p.seat)o.push(['Get out',()=>ask('out',{},r=>r.ok&&w.walk())]);else if(near)near[1].seats.forEach((s,i)=>{if(!s)o.push([i?'Ride along, seat '+(i+1):'Take the wheel',()=>ask('seat',{car:near[0],i},r=>r.ok&&w.sit(near[0],i,cars.get(near[0])))])})
   if(p.seat?.[1]===0&&!S.job)for(const f of FARES)o.push(['Fare: '+f.name+'  ₹'+f.pay,()=>ask('fare',{id:f.id})]);if(S.job)o.push(['Set the fare aside',()=>ask('drop')])
   if(!S.race?.on)o.push(['Race to the Flats',()=>ask('race',{to:0})]);o.push(['Say something',()=>w.write(text=>text&&ask('chat',{text}))],['Mark where I look',()=>{const q=w.ahead();ask('ping',q)}],['Shop',()=>page='shop'],['People',()=>page='people'],['Leave',()=>leave()])
  }
  if(page==='shop')o.push(...Object.entries(STOCK).map(([k,i])=>[i.name+'  ₹'+i.price+(S.stock[k]?'  ·  '+S.stock[k]+' left':'  ·  sold out'),()=>ask('buy',{item:k})]),['Back',()=>page='main'])
  if(page==='people'){for(const q of S.people)if(q.id!==id){const h=S.you.hush.includes(q.id);o.push([(h?'Hear ':'Mute ')+q.name,()=>ask('hush',{who:q.id,on:!h})],['Report '+q.name,()=>ask('report',{who:q.id,why:'from the list'},r=>r.ok&&w.toast('Reported to the host\'s server, and muted',3))]);if(S.host===id)o.push(['Send '+q.name+' away',()=>ask('remove',{who:q.id})])}for(const k in S.you.items)for(const q of S.people)if(q.id!==id)o.push(['Give '+q.name+' the '+STOCK[k].name.toLowerCase(),()=>ask('give',{to:q.id,item:k})]);o.push(['Leave me out of the times',()=>ask('rank',{on:false})],['Back',()=>page='main'])}
  return o
 }
 let shown=[]
 function draw(){
  const B=P();if(!B||!id||!S)return;shown=rows();B.hidden=false;const h='<h2>Outing '+esc(code)+'</h2><p>'+S.people.map(p=>esc(p.name)+(p.id===id?' (you)':'')+(p.host?' · host':'')+(p.on?'':' · away')+(S.started?'':p.ready?' · ready':'')).join('<br>')+'</p><small>₹'+Math.floor(S.you.paise/100)+' of outing money. It never mixes with your own game.'+(S.job?' · '+esc(S.job.name)+(S.job.phase==='fetch'?': fetch the passenger':': on the way'):'')+'</small><div>'+shown.map((r,i)=>'<button data-i="'+i+'"'+(r[2]?' class="main"':'')+'>'+esc(r[0])+'</button>').join('')+'</div>';if(h!==last){B.innerHTML=h;last=h}
 }
 const press=re=>{const i=shown.findIndex(r=>re.test(r[0]));if(i<0)return false;shown[i][1]();draw();return true}
 const press_=i=>{const r=shown[i];if(r){r[1]();last='';draw()}}
 // ---- drawing the others, a tenth of a second in the past so that there is always a place to go to
 function update(dt){
  if(!id||!S)return;const p=you();if(!P().onclick||!P().mine){P().mine=1;P().onclick=e=>{const b=e.target.closest('button');if(b)press_(+b.dataset.i)}}
  // Getting in and out with the ordinary key asks for the wheel and gives it back.
  if((askIn-=dt)<0){const k=[...cars].find(([,v])=>v===w.ride)?.[0];if(k&&p&&!p.seat){askIn=1;ask('seat',{car:k,i:0},r=>{if(!r.ok)w.walk()})}else if(p?.seat?.[1]===0&&!w.ride){askIn=1;ask('out')}else if(p?.seat?.[1]>0&&!w.carried)w.sit(p.seat[0],p.seat[1],cars.get(p.seat[0]))}
  const now=T()+skew-.15;if((sendIn-=dt)<0){sendIn=.07;const a=w.avatar;if(!p?.seat||p.seat[1]===0)send({k:'move',x:+a.x.toFixed(2),z:+a.z.toFixed(2),a:+w.heading.toFixed(3),v:+w.speed.toFixed(2)})}
  for(const q of S.people){if(q.id===id)continue;let f=figures.get(q.id);if(!f){f=w.figure(q.face);f.x=q.x;f.z=q.z;figures.set(q.id,f)}const at=between(track.get(q.id)||[],now),s=q.seat;if(!at)continue;const G=s&&cars.get(s[0]);f.g.visible=q.on&&!q.far;if(G){if(f.in!==G){w.seat(f.g,G,s[1]);f.in=G}}else{if(f.in){w.unseat(f.g);f.in=null}f.px=f.x;f.pz=f.z;f.x=at.x;f.z=at.z;f.g.position.set(at.x,w.floorY(at.x,at.z),at.z);f.g.rotation.y=Math.PI-at.a;f.pace=Math.hypot(f.x-f.px,f.z-f.pz)/Math.max(dt,.001);w.stride(f,dt)}}
  for(const [k,f] of figures)if(!S.people.some(q=>q.id===k)){w.gone(f.g);figures.delete(k)}
  for(const [k,c] of Object.entries(S.cars)){let v=cars.get(k);if(!v){v=w.car(c.model,c);if(!v)continue;cars.set(k,v)}const d=c.seats[0];if(d===id)continue;const at=d?between(track.get(d)||[],now):c;if(at)w.park(v,at.x,at.z,at.a??c.a);if(p?.seat&&p.seat[0]===k&&p.seat[1]>0&&at)w.carry(at,v)}
 }
 function leave(){leaving=true;ask('leave');setTimeout(()=>end(),150)}
 function end(text){leaving=true;delete storage['naini.outing'];const s=ws;ws=null;id=null;s?.close();if(text)w.toast(text,5);w.done(text)}
 return {open(o){url=o.url;connect({k:'open',name:o.name,face:o.face})},join(o){url=o.url;connect({k:'join',code:o.code,name:o.name,face:o.face})},update,press,ask,leave,draw,get state(){return S},get id(){return id},get code(){return code},get on(){return !!id},figures,cars,drop(){ws?.close()},key:i=>press_(i)}
}
