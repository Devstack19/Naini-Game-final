// The page about the person being played: who they are, how the body stands, what they own and what they have done.
// `record` only reads the save, so every figure on the page is the one the game itself uses.
import {inr} from './wallet.js'
import {body,mostLoad,easyLoad,PARTS} from './body.js'
import {digital} from './cell.js'
import {stage,stageName} from './commerce.js'
import {goals} from './goals.js'
import {STEPS,daily,birthday} from './daily.js'
const {round,min,max}=Math
export function record(S,x){
 const b=body(S),lead=x.leads[S.who],who=x.characters[S.who]||{},own=S.fleet.filter(f=>f.kind==='own'),plots=S.plots.filter(h=>h.who===S.who),km=m=>m>=950?(m/1000).toFixed(1)+' km':round(m)+' m'
 const things=x.worth?.()||{cars:0,land:0},total=S.paise+digital(S)+things.cars+things.land,t=S.played||0
 return {name:lead.name,age:who.age,role:lead.role,
  facts:[['Now at',x.place],['Home',x.address||'—'],['Wearing',x.outfit],['On the back',x.pack+'  ·  '+x.load.toFixed(1)+' of '+round(mostLoad(S))+' kg'+(x.load>easyLoad(S)?', heavy going':'')]],
  bars:[['Health',x.health,'#81deb1'],['Stamina',x.stamina,'#f3d38a'],['Strength',b.strength,'#e79a6a'],['Fitness',b.fitness,'#8fd3ff'],['Food',S.needs.food,'#f3b65a'],['Water',b.water,'#7cc4ee'],['Rest',S.needs.rest,'#b9a6f0'],['Clean',b.clean,'#a9e4d6'],['Calm',100-b.stress,'#c5dd8c'],...(b.armour>0?[['Vest',b.armour,'#9fb6c6']]:[])].map(([n,v,c])=>[n,round(min(100,max(0,v))),c]),
  skills:[['Driving',b.drive],['Swimming',b.swim]].map(([n,v])=>[n,round(v)]),
  hurts:Object.entries(b.hurts).filter(([,v])=>v>4).map(([k,v])=>PARTS[k].says+(v>55?', bad':v>25?'':', mending')),warm:b.temp<35.6?'Chilled through':b.temp<36.2?'Cold':b.temp>38?'Too hot':'',
  money:[['Cash',S.paise],['Phone and bank',digital(S)],['Vehicles',things.cars],['Land and houses',things.land],['All together',total]].map(([n,v])=>[n,inr(round(v/100))]),
  owns:[['Vehicles',own.map(f=>f.name).join(', ')||'None'],['Home and land',[x.home,...plots.map(h=>(x.plots.find(p=>p.id===h.plot)?.name||'Plot')+(h.house?', house':h.job?', building':''))].filter(Boolean).join(', ')||'None']],
  people:Object.keys(S.bonds).map(id=>({id,name:x.nameOf(id),at:stage(S,id),says:stageName(S,id)})).filter(p=>p.at>0).sort((a,b)=>b.at-a.at),
  wants:goals(S,x.high),
  today:STEPS.map(([k,name])=>[name,daily(S).done[k]]).concat(birthday(S.who,S.day)?[['It is your birthday',S.hour]]:[]),
  rep:[['Town',S.rep.town],...Object.entries(S.rep.districts)].map(([n,v])=>[n,round(v*10)/10]),
  life:[['Jobs finished',S.done.length+' of '+x.missions],['On foot',km(b.walked+b.ran)],['Of that running',km(b.ran)],['Climbed',round(b.climbed)+' m'],['Driven',km(b.drove)],['Swum and rowed',km(b.swam+b.rowed)],['Photographs',String(S.phone.photos.length)],['Places found',String(S.found.length)],['Time in the town',(t>=3600?Math.floor(t/3600)+' h ':'')+round(t%3600/60)+' min']]}
}
export function createPerson({S,$,w,esc,get}){
 let open=false,turn=.35,drag=null,spin=0
 const hbar=([n,v,c],i)=>'<div class="vb" style="--v:'+v+'%;--c:'+c+';--d:'+i*45+'ms"><span>'+n+'</span><b>'+v+'</b><i></i></div>',rows=L=>'<dl>'+L.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(String(v))+'</dd></div>').join('')+'</dl>'
 function draw(){
  const r=record(S,get()),el=$('self');if(!el)return
  el.innerHTML='<div class="fig"><canvas id="selfview" width="420" height="640" aria-label="'+esc(r.name)+'. Drag to turn"></canvas><small>Drag to turn</small></div>'+
   '<div class="page"><header><div><h2>'+esc(r.name)+'</h2><p>'+(r.age?r.age+', ':'')+esc(r.role)+'</p></div><button data-p="close">Close <b>I</b></button></header>'+
   '<div class="cols"><section>'+rows(r.facts)+'<div class="bars">'+r.bars.map(hbar).join('')+'</div>'+(r.hurts.length||r.warm?'<p class="hurt">'+esc([...r.hurts,r.warm].filter(Boolean).join(' · '))+'</p>':'')+'<div class="bars two">'+r.skills.map(([n,v],i)=>hbar([n,v,'#d9cfa8'],i+9)).join('')+'</div></section>'+
   '<section>'+(r.wants.length?'<h3>What I want</h3><ul class="wants">'+r.wants.map(g=>'<li class="'+(g.done?'on':'')+'" style="--v:'+round(g.part*100)+'%">'+esc(g.name)+'<b>'+esc(g.text)+'</b><i></i></li>').join('')+'</ul>':'')+'<h3>Money</h3>'+rows(r.money)+rows(r.owns)+'<h3>People</h3><div class="ties">'+(r.people.slice(0,8).map(p=>'<span title="'+esc(p.says)+'">'+esc(p.name.split(' ')[0])+'<i>'+'●'.repeat(p.at)+'○'.repeat(3-p.at)+'</i></span>').join('')||'<p>Nobody well yet.</p>')+'</div></section>'+
   '<section><h3>So far</h3>'+rows(r.life)+'<h3>Good name</h3>'+rows(r.rep)+'<h3>Today</h3><ul class="today">'+r.today.map(([n,at])=>'<li class="'+(at!=null?'on':'')+'">'+esc(n)+(at!=null?'<b>'+String(Math.floor(at)%24).padStart(2,'0')+':'+String(Math.floor(at%1*60)).padStart(2,'0')+'</b>':'')+'</li>').join('')+'</ul></section></div><nav><button data-p="bag">Open the pack <b>B</b></button><button data-p="who">Change person</button></nav></div>'
  w.figure?.('selfview',()=>turn)
 }
 function show(){if(open||!S.who)return false;if(w.busy?.())return false;open=true;turn=.35;const el=$('self');if(el)el.hidden=false;document.body.classList?.add('packing');w.clearInput();draw();return true}
 function hide(){if(!open)return;open=false;const el=$('self');if(el){el.hidden=true;el.innerHTML=''}document.body.classList?.remove('packing');w.figure?.(null)}
 function press(k){if(k==='close')hide();if(k==='bag'){hide();get().pack_()}if(k==='who'){hide();w.people?.()}}
 function key(code){if(!open)return false;if(code==='KeyI'||code==='Escape')hide();else if(code==='KeyB')press('bag');else if(code==='KeyA'||code==='ArrowLeft')turn-=.3;else if(code==='KeyD'||code==='ArrowRight')turn+=.3;return true}
 const el=$('self');if(el){el.onclick=e=>{const k=e.target.closest?.('button')?.dataset.p;if(k)press(k)};el.onpointerdown=e=>{if(e.target.id==='selfview'){drag=e.clientX;e.target.setPointerCapture?.(e.pointerId)}};el.onpointermove=e=>{if(drag!=null){turn+=(e.clientX-drag)*.011;drag=e.clientX}};el.onpointerup=el.onpointercancel=()=>drag=null}
 return {show,hide,key,press,draw,record:()=>record(S,get()),get open(){return open},get turn(){return turn}}
}
