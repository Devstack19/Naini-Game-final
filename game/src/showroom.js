// The page in front of the showroom studio: choosing a vehicle at Lakeview Motors, and having one's own worked on.
// What is sold, what it costs and what a change does are in models.js and dealings.js; this only shows and asks.
import {TWO,PAINTS,FINISH,TINT,WORK,card,tuned,soldAt} from './models.js'
import {inr} from './wallet.js'
const hex=v=>'#'+v.toString(16).padStart(6,'0')
const BARS=[['speed','Speed'],['pull','Pull'],['grip','Grip'],['brakes','Brakes']]
export function createShowroom({$,S,w,esc,calm}){
 let open=false,place=null,at=0,list=[],own=null,job=null,now={},drag=null,V={turn:.7,up:.16,far:1},T0=0,note=''
 const el=()=>$('lot'),L=()=>own?own.lot:list[at],lead=v=>({...v,bike:TWO.has(v.model)})
 // What would be paid for everything that is chosen but not yet done.
 function bill(){
  if(!own)return [];const c=own.c,B=[]
  if(now.color!==own.color)B.push(['Paint: '+(PAINTS.find(p=>p[1]===now.color)?.[0]||'as before'),WORK.paint]);if(now.finish!==(c.finish|0))B.push([FINISH[now.finish][0]+' finish',WORK.finish])
  if(now.tint!==(c.tint|0))B.push([TINT[now.tint][0]+' windows',WORK.tint]);if(now.hill&&!c.hill)B.push(['Hill tyres',WORK.hill]);if(now.stop&&!c.stop)B.push(['Better brakes',WORK.stop])
  for(let i=tuned(c);i<now.tune;i++)B.push([(own.electric?'Motor':'Engine')+', stage '+(i+1),WORK.tune[i]]);if(now.wash)B.push(['Wash',60]);return B
 }
 const sum=()=>bill().reduce((n,b)=>n+b[1],0),purse=()=>S.paise+S.bank
 const bars=(m,c)=>{const k=card(m,c),b=own&&card(m,own.c);return '<dl>'+BARS.map(([id,n])=>'<dt>'+n+'</dt><dd><i style="width:'+Math.round(k[id]*100)+'%"></i>'+(b&&k[id]>b[id]+.004?'<u style="left:'+Math.round(b[id]*100)+'%;width:'+Math.round((k[id]-b[id])*100)+'%"></u>':'')+'</dd>').join('')+'</dl><p class="fact">'+k.top+' km/h at most. '+k.weight.toLocaleString('en-IN')+' kg.</p>'}
 const paints=()=>'<h3>Paint</h3><div class="swatches">'+PAINTS.map(([n,v])=>'<button aria-label="'+n+'" title="'+n+'" data-paint="'+v+'" style="--c:'+hex(v)+'"'+(now.color===v?' class="on"':'')+'></button>').join('')+'</div>'
 const pick=(name,k,rows)=>'<h3>'+name+'</h3><div class="row">'+rows.map(([n,v,off])=>'<button data-set="'+k+'" data-v="'+v+'"'+(now[k]===v?' class="on"':'')+(off?' disabled':'')+'>'+n+'</button>').join('')+'</div>'
 function draw(){
  if(!open)return;const v=L(),e=el(),t=e.querySelector('.side')?.scrollTop||0,f=document.activeElement?.dataset?JSON.stringify(document.activeElement.dataset):'',B=bill(),n=sum()
  e.innerHTML='<header><div><h2>'+esc(own?own.name:v.name)+'</h2><p>'+esc(own?own.plate+', '+own.km.toLocaleString('en-IN')+' km':v.text)+'</p></div></header>'+
   '<div class="turn" aria-label="Drag to turn"></div>'+
   '<aside class="side"><div class="purse">'+inr(S.paise/100)+' in hand<br>'+inr(S.bank/100)+' in the bank</div>'+bars(v.model,now)+paints()+
   (own?pick('Finish','finish',FINISH)+(TWO.has(v.model)?'':pick('Windows','tint',TINT))+pick('Tyres','hill',[['Road',0,own.c.hill],['Hill, better in the wet',1]])+pick('Brakes','stop',[['Standard',0,own.c.stop],['Larger discs',1]])+pick(own.electric?'Motor':'Engine','tune',[['As built',0],['Stage 1',1],['Stage 2',2],['Stage 3',3]].map(r=>[...r,r[1]<tuned(own.c)]))+((own.c.dirt||0)>.02?pick('Dirt','wash',[['Leave it',0],['Wash',1]]):''):'')+'</aside>'+
   '<div class="deal"><p class="note">'+esc(note)+'</p>'+(own?(B.length?'<ul>'+B.map(b=>'<li>'+esc(b[0])+'<b>'+inr(b[1])+'</b></li>').join('')+'</ul>':'')+'<div class="row"><button class="go" data-do="work"'+(n&&purse()>=n*100?'':' disabled')+'>'+(n?'Do the work for '+inr(n):'Nothing changed yet')+'</button><button data-do="out">Leave</button></div>'
    :'<div class="row"><button class="go" data-do="buy"'+(purse()<v.buy*100?' disabled':'')+'>Buy for '+inr(v.buy)+'</button><button data-do="rent"'+(purse()<(v.rent+500)*100?' disabled':'')+'>Hire, '+inr(v.rent)+' a day</button></div>')+'</div>'+
   '<footer><div class="look">'+(TWO.has(v.model)?'':'<button data-do="doors"'+(V.doors?' class="on"':'')+'>Doors</button>')+'<button data-do="lights"'+(V.lights?' class="on"':'')+'>Lights</button>'+(own?'':'<button data-do="out">Leave</button>')+'</div>'+
   (own?'':'<nav>'+list.map((l,i)=>'<button data-i="'+i+'"'+(i===at?' class="on"':'')+'><b>'+esc(l.name)+'</b>'+inr(l.buy)+'</button>').join('')+'</nav>')+'</footer>'
  e.querySelector('.side').scrollTop=t;if(f)for(const b of e.querySelectorAll('button'))if(JSON.stringify(b.dataset)===f){b.focus({preventScroll:true});break}
  const on=e.querySelector('nav .on');if(on){const q=on.parentNode;q.scrollLeft=on.offsetLeft-q.clientWidth/2+on.offsetWidth/2}
 }
 const choose=i=>{at=(i+list.length)%list.length;now={color:list[at].color,finish:0,tint:0};V.doors=false;note='';w.tone(520,.04,700);draw()}
 function view(dt){T0+=dt;if(!drag&&!calm())V.turn+=dt*.16;return {...lead(L()),...now,turn:V.turn,up:V.up,far:V.far,doors:V.doors,lights:V.lights,shift:innerWidth<innerHeight*1.5?.17:.14,plain:calm()}}
 function show(p,o,done){
  if(!w.salon)return false;place=p;job=done;own=o||null;list=soldAt(p.kind);at=0;note='';V={turn:.7,up:.16,far:1,doors:false,lights:false}
  now=own?{color:own.color,finish:own.c.finish|0,tint:own.c.tint|0,hill:own.c.hill?1:0,stop:own.c.stop?1:0,tune:tuned(own.c),wash:0}:{color:list[0].color,finish:0,tint:0}
  if(!own){at=Math.max(0,list.findIndex(l=>l.fresh));now.color=list[at].color}
  open=true;el().hidden=false;document.body.classList.add('salon');w.salon(view);draw();el().querySelector('.go,nav .on,button')?.focus({preventScroll:true});return true
 }
 function hide(){if(!open)return;open=false;el().hidden=true;document.body.classList.remove('salon');w.salon(null)}
 function act(d){
  if(d.i!=null)return choose(+d.i);if(d.paint!=null){now.color=+d.paint;note='';return draw()}if(d.set){now[d.set]=+d.v;note='';w.tone(480,.03,640);return draw()}
  if(d.do==='doors'||d.do==='lights'){V[d.do]=!V[d.do];w.tone(d.do==='doors'?180:600,.06,d.do==='doors'?120:760);return draw()}
  if(d.do==='out')return hide();if(d.do==='work'){const B=bill();if(B.length){hide();job(B,{...now})}return}
  if(d.do==='buy'||d.do==='rent'){const l={...L(),color:now.color};hide();job(l,d.do)}
 }
 const E=el?.();if(E?.addEventListener){
  E.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)act(b.dataset)})
  E.addEventListener('pointerdown',e=>{if(!e.target.closest('.turn'))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};E.setPointerCapture?.(e.pointerId)})
  E.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;V.turn+=(e.clientX-drag.x)*.008;V.up=Math.max(.03,Math.min(.75,V.up+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY})
  for(const k of ['pointerup','pointercancel'])E.addEventListener(k,()=>{drag=null});E.addEventListener('wheel',e=>{if(e.target.closest('.side,nav'))return;V.far=Math.max(.62,Math.min(1.25,V.far*(1+Math.sign(e.deltaY)*.07)))},{passive:true})
 }
 function key(c){
  if(c==='Escape'||c==='Backspace'){hide();return true}if(c==='KeyA'||c==='ArrowLeft'){own?V.turn-=.25:choose(at-1);return true}if(c==='KeyD'||c==='ArrowRight'){own?V.turn+=.25:choose(at+1);return true}
  if(c==='KeyQ'||c==='KeyR'){V.turn+=c==='KeyQ'?-.3:.3;return true}if(c==='KeyF'){act({do:'doors'});return true}if(c==='KeyL'){act({do:'lights'});return true}
  if(c==='KeyW'||c==='KeyS'||c==='ArrowUp'||c==='ArrowDown'){const b=[...el().querySelectorAll('button:not([disabled])')],i=b.indexOf(document.activeElement);b[(i+(c==='KeyW'||c==='ArrowUp'?-1:1)+b.length)%b.length]?.focus();return true}
  if(c==='KeyE'){document.activeElement?.click?.();return true}return c!=='Enter'&&c!=='Space'&&c!=='Tab'
 }
 return {show,hide,key,get ready(){return !!w.salon&&!!w.salonReady},get open(){return open},get place(){return place}}
}
