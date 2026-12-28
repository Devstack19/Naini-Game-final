// The pack on the back: what is in it, what can be done with each thing, and the screen it is laid out on.
// Weights, room and moves are in bag.js, movements in hands.js. Everything here ends in S.items, S.bag and S.kit.
import * as B from './bag.js'
import {GEAR,wear as clothe,worn} from './commerce.js'
import {body,firstAid,drank,mostLoad} from './body.js'
import {inr} from './wallet.js'
const {max,min,round,ceil,hypot}=Math
const P=(d,x='')=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/>'+x+'</svg>'
export const ICON={all:P('M8 7V5.500a4 4 0 0 1 8 0V7M5 11a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v10H5zM8.500 21v-6h7v6M9 11h6'),food:P('M4 19 12 4l8 15zM8.500 14.500h.1M12.500 11.500h.1M14 16h.1'),drink:P('M5 8h12l-1.500 12h-9zM17 10h2a2 2 0 0 1 0 5h-2.500M8 5c0-1 1-1 1-2M12 5c0-1 1-1 1-2'),tech:P('M13 2 6 13h5l-1 9 8-12h-5.500z'),medic:P('M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6'),wear:P('M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3a4 3 0 0 1-8 0z'),paper:P('M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7'),tool:P('M14 6a4 4 0 0 0 5 5L10 20a2.500 2.500 0 0 1-4-4l9-9zM14 6l3-3 1 3 3 1-3 3'),gear:P('M12 3v18M4 13a8 8 0 0 1 16 0zM12 21a2 2 0 0 0 4 0'),arms:P('M12 3v4M12 17v4M3 12h4M17 12h4M12 12h.1','<circle cx="12" cy="12" r="6"/>'),ammo:P('M8 20V9c0-3 1.500-5 1.500-5S11 6 11 9v11zM14 20V9c0-3 1.500-5 1.500-5S17 6 17 9v11zM8 16h3M14 16h3'),own:P('M15 9a4 4 0 1 1-4-4 4 4 0 0 1 4 4zM14 12l7 7M18 16l2-2'),job:P('M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z'),
 none:P('M7 12V6.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V5.500a1.500 1.500 0 0 1 3 0V13v-2a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-4 0-5-2-8-7a1.500 1.500 0 0 1 2.500-1.500z'),pistol:P('M3 7h17v4h-8l-1.500 3H8l-1 6H4l1-9H3z'),rifle:P('M2 14l14-6 6-2M2 14l2 4 5-4 7-3M9 14l1 3'),calm:P('M9 9h6v12H9zM10 9V6h4v3M14 4l4-2M14 5h5M14 6l4 2'),torch:P('M9 3h6l1 4-2 3v11h-4V10L8 7zM8 7h8M12 13h.1'),camera:P('M3 8h4l2-3h6l2 3h4v11H3z','<circle cx="12" cy="13" r="3.500"/>'),hand:P('M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 11V4.500a1.500 1.500 0 0 1 3 0V11M13 11V5.500a1.500 1.500 0 0 1 3 0V13v-2a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-4 0-5-2-8-7a1.500 1.500 0 0 1 2.500-1.500z')}
const STAR='M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z'
export const SAYS={
 samosa:'Potato, peas and a little anger. Best while it burns.',balmithai:'Fudge the colour of a hill road, rolled in sugar shot.',sandwich:'Cheese, tomato and the marks of a hot iron.',tiffin:'Rice below, yellow dal above, and a steel spoon.',thali:'Puris and aloo on a plate that grew on a tree.',apple:'From Ramgarh. It snaps when you bite it.',biscuits:'For tea, for walks, for other people’s children.',soup:'Noodles in a broth that finds its way to the toes.',noodles:'Yellow, quick and shared.',momos:'Steamed, pleated, and a red sauce with opinions.',corn:'Off the coals, with lime and black salt.',bun:'Soft bun, cold butter.',popcorn:'Mostly air. That is the point.',plumcake:'A tin of plum cake, heavy with fruit.',sweetbox:'Singori in leaves, boxed for giving. Nobody would mind if you ate them.',
 tea:'Ginger, milk, sugar. Hold it by the rim.',coffee:'Strong enough to hold an opinion.',water:'A litre from the tap at home.',juice:'Buransh: red as the flower, sour as the season.',buransh_bottle:'Pressed from the red flowers of March.',
 torch:'Throws a good light for thirty metres.',powerbank:'Fills a telephone nearly three times.',cable:'For a socket, a vehicle or a power bank.',camera_:'A proper glass in front. Raise it to take pictures from further away.',binoculars:'Seven times nearer.',toolroll:'Spanners, tape, wire. Gets a tired vehicle home.',bandage:'For one knock, or one ankle.',firstaid:'Everything for a bad afternoon, for you or for somebody else.',
 pistol:'Old, heavy, kept clean. People will be afraid of it, and right to be.',rifle:'Long, slow and loud. Slung on the back.',lathi:'A walking stick with a serious side.',spray:'Stings, passes, and gives you time to leave.',vest:'Heavy and hot. Takes the worst of a blow.',rounds:'For the pistol. Entered in a register.',cartridges:'For the long rifle.',
 shades:'The snow is brighter than it looks.',watch:'Ten minutes fast, on purpose.',helmet:'Goes on when you get on a two-wheeler.',raincoat:'Keeps the rain where it belongs.',housekey:'Yours. The brass one sticks.',vehkeys:'One ring for everything with an engine.',sparekey:'The one to leave with somebody.',map:'The town, folded wrong by somebody before you.',lakemap:'Depths in feet, drawn by hand.',trailbook:'Eleven walks and a warning about each.',corbett:'Old hunting tales from these forests.',postcards:'The Mall Road, when hats were compulsory.',umbrella:'Opens by itself when it rains. Folds at the door.'
}
const SPOT={head:'crown',body:'jacket',hands:'rub',neck:'jacket'}
export function createKitbag(g){
 const {S,$,w,data,esc,save,say,dist}=g,N=data.items,H=w.hands
 let open=false,opening=0,sel='',kind='',other=null,after=null,count=1,note='',mealOf=null
 const T=id=>B.thing(id,N),name=id=>T(id).name,K=()=>B.kit(S),bag=()=>S.bag,worn_=()=>bag().on||={},has=id=>B.has(S,id)
 const still=()=>!w.ride&&!w.seated&&!w.wet,person=()=>g.beside(2.6)
 // ---- eating and drinking. Every mouthful counts when it is taken, and what is left stays in the pack.
 function consume(id,o={}){
  const t=T(id);if(!t.eat&&!t.drink)return false;if(w.wet)return w.toast('Not in the water'),false;if(w.ride&&Math.abs(w.speed)>1)return w.toast('Stop first, then eat'),false;if(H.busy)return w.toast('One thing at a time'),false
  const n=t.bites||4,left=bag().part||={},heal=o.heal??((t.food||0)*.5),part=1/n
  const start=()=>H.serve(t,(e,k)=>{
   if(e==='bite'||e==='sip'){const b=body(S);left[id]=k;w.heal(heal*part);S.needs.food=min(100,S.needs.food+(o.heal!=null&&!t.drink?o.heal*1.3:t.food||0)*part);if(t.water)drank(S,t.water*part);if(t.rest)S.needs.rest=min(100,S.needs.rest+t.rest*part);if(t.warm)b.temp=min(37.2,b.temp+.18*part*4);b.stress=max(0,b.stress-2.4*part);if(k>=n){delete left[id];B.put(S.items,id,-1);g.pass(.06);save()}}
   if(e==='end'){mealOf=null;if(!k&&left[id]&&has(id))w.toast('The rest goes back in the pack',2);save();o.done?.(k)}
  },{from:left[id]||0})
  if(H.held!=='none'){K().hand='none';H.hold('none');after={run:()=>start()&&(mealOf=id),when:()=>H.held==='none'&&!H.busy};return true}
  if(!start())return false;mealOf=id;return true
 }
 // Bought over the counter: it is yours, and it is in your hand. X puts it away for later.
 function served(item){const id=B.served(item.id);if(!id||!still()||H.busy)return false;B.put(S.items,id,1);delete (bag().part||={})[id];if(consume(id,{heal:item.heal}))return true;B.put(S.items,id,-1);return false}
 // ---- first aid
 function aid(id){
  const b=body(S),t=T(id);if(H.busy)return false;if(w.health>99&&!Object.keys(b.hurts).length)return w.toast('Nothing needs a bandage'),false
  return H.play('aid',e=>{if(e!=='mended'||!has(id))return;B.put(S.items,id,-1);w.heal(t.kit?60:30);const p=firstAid(S,t.kit?80:45);w.toast(p?'Bandaged. Go easy on it for a while':'That is better',3);save()})
 }
 // ---- what is in the hand
 function take(id){
  if(id==='none')return away();const t=T(id);if(!has(id)||!H.CARRY[id])return false;if(w.ride||w.wet)return w.toast(w.wet?'Not in the water':'Not at the wheel'),false;if(H.meal)H.stop()
  K().hand=id;if(t.kind==='arms')K().arm=id;H.hold(id);save();return true
 }
 function away(){if(H.meal){H.stop();return true}if(H.held==='none'&&H.want==='none')return false;K().hand='none';H.hold('none');save();return true}
 const toggle=id=>K().hand===id?away():take(id)
 function quick(){const k=K();if(k.hand!=='none'||H.meal)return away();const id=has(k.quick)?k.quick:B.choices(S,N).map(c=>c.id).find(i=>i!=='none');return id?use(id):(w.toast('Nothing ready to hand'),false)}
 function reload(id=K().hand){
  const a=B.ARMS[id],k=K();if(!a?.ammo||H.busy||H.held!==id||(k.mag[id]||0)>=a.mag)return false;if(!(S.items[a.ammo]>0)){w.toast('No '+name(a.ammo).toLowerCase()+' left',2);w.tone(900,.02,700);return false}
  return H.play('reload',e=>{if(e==='magout')w.tone(431,.05,300);if(e==='magin'){B.refill(S,id);w.tone(520,.05,760);save()}})
 }
 // ---- what is worn
 function don(id){
  const t=T(id),on=worn_();if(H.busy)return false
  if(GEAR[id])return H.play(SPOT[GEAR[id].spot]||'jacket',()=>{},ok=>{if(!ok||!has(id))return;const r=clothe(S,id);w.toast(GEAR[id].name+(r==='on'?' on  ·  '+GEAR[id].says:' off'),3);save();draw()})
  if(t.wear==='rain'){const i=g.rainSuit();if(i<0)return H.play('jacket',()=>{},()=>{on.rain=!on.rain;w.toast(on.rain?'Raincoat on':'Raincoat off');save()});return H.play('jacket',()=>{},()=>{const off=S.worn===i;if(!off)bag().dry=S.worn;g.suit(off?bag().dry||0:i);on.rain=!off;w.toast(off?'Raincoat off':'Raincoat on');save();draw()})}
  return H.play({shades:'shades',watch:'watchon',helmet:'crown',vest:'jacket'}[t.wear]||'jacket',()=>{},ok=>{
   if(!ok||!has(id))return;const now=on[t.wear]=!on[t.wear];if(t.armour){const b=body(S);if(now)b.armour=round(t.armour*B.condition(S,id));else{K().cond[id]=b.armour/t.armour;b.armour=0}}w.toast(t.name+(now?' on':' off'),2);save();draw()})
 }
 const isOn=id=>GEAR[id]?worn(S).includes(id):T(id).wear==='rain'?!!worn_().rain:!!worn_()[T(id).wear]&&has(id)
 // What the figure on the screen should be wearing over its clothes.
 function look(){const o=worn_(),l=worn(S),on=k=>!!o[k]&&has(k),two=w.ride?.userData.bike;return {pack:bag().size||'day',shades:on('shades')&&!w.dark,watch:on('watch'),vest:on('vest'),helmet:(on('helmet')||two&&(has('helmet')||g.hung?.(w.ride)))?0xc4c0b6:0,cap:l.includes('cap')?1:0,gloves:l.includes('gloves')?1:0}}
 // ---- putting down, handing over, packing elsewhere
 function drop(id,n=1){
  const t=T(id);if(t.kind==='job')return note='Somebody is waiting for this. It stays with you.',false;n=min(n,S.items[id]||0);if(!n)return false;if(w.ride||w.wet)return note='Not here',false
  if(K().hand===id&&S.items[id]-n<1){K().hand='none';H.set('none')}if(isOn(id)&&S.items[id]-n<1&&T(id).wear&&!GEAR[id])worn_()[T(id).wear]=false
  B.put(S.items,id,-n);const a=w.avatar,h=w.heading;(S.dropped||=[]).push({id,n,x:+(a.x+Math.sin(h)*.55).toFixed(2),z:+(a.z-Math.cos(h)*.55).toFixed(2),day:S.day});if(S.dropped.length>30)S.dropped.shift();w.lay?.();save();return true
 }
 function pick(q){const why=B.fits(S,q.id,1);let n=q.n;if(why){w.toast(why,3);return}while(n>1&&B.fits(S,q.id,n))n--;H.busy||H.play('setdown');B.put(S.items,q.id,n);q.n-=n;if(q.n<1)S.dropped.splice(S.dropped.indexOf(q),1);w.lay?.();w.toast(name(q.id)+(n>1?' × '+n:'')+' picked up');save()}
 function near(a){let best=null,d=1.5;for(const q of S.dropped||[]){const r=dist(a,q);if(r<d){d=r;best=q}}return best&&{d,label:'Pick up '+name(best.id).toLowerCase()+(best.n>1?' × '+best.n:''),run:()=>pick(best)}}
 // Food is eaten together. Anything else is a present, and people remember those.
 function share(id){
  const p=person(),t=T(id);if(!p)return note='Nobody is close enough',false;if(!(t.eat||t.drink)){hide();g.gift(p.id,id);return true}if(H.busy)return false
  hide();return H.play('share',e=>{if(e!=='given'||!has(id))return;B.put(S.items,id,-1);w.feed?.(p,t);const line=t.hot?'You remembered how I take it.':'Half for me? You are a good person on a cold day.';g.shared(p.id,'Shared '+t.name.toLowerCase());say([[p.id,line]]);save()})
 }
 // Every place within reach that things can be put into.
 const places=()=>g.places().map(p=>({...B.HOLD[p.as],...p}))
 function shift(id,out,n=1){
  const to=other;if(!to)return false;const t=T(id);let why
  if(out){if(K().hand===id&&S.items[id]-n<1){K().hand='none';H.set('none')}why=B.move(S.items,{box:to.box,kg:to.kg,l:to.l,only:to.only},id,n)}
  else{why=t.kind==='job'?'':B.fits(S,id,n);if(!why)why=B.move(to.box,{box:S.items},id,n)}
  if(!why&&to.as==='home'&&out)g.did('unpack');if(!why&&!out)g.did('pack');note=why?why+(why==='Not for here'?to.only==='wear'?'. Only clothes go in here':'. Only things to eat and drink':''):'';if(!why)save();draw();return !why
 }
 // ---- using a thing does whatever that thing is for
 function verb(t){return t.eat?(bag().part?.[t.id]?'Finish it':'Eat'):t.drink?(bag().part?.[t.id]?'Finish it':'Drink'):t.use==='aid'?'Use':t.use==='charge'?'Plug in':t.hold==='umbrella'?null:t.hold?(K().hand===t.id?'Put away':'Hold'):t.wear||GEAR[t.id]?(isOn(t.id)?'Take off':'Put on'):t.kind==='ammo'?'Load':READ[t.id]?'Read':null}
 function use(id){
  const t=T(id);if(!has(id))return false
  if(t.eat||t.drink)return leave(()=>consume(id),id);if(t.use==='aid')return leave(()=>aid(id),id);if(t.use==='charge'){const ok=g.charge();note=ok||'';draw();return !!ok}
  if(t.hold&&t.hold!=='umbrella')return leave(()=>toggle(id));if(t.wear||GEAR[id])return leave(()=>don(id),id)
  if(t.kind==='ammo'){const a=Object.keys(B.ARMS).find(k=>B.ARMS[k].ammo===id);if(!has(a))return note='There is nothing here it fits',draw(),false;return leave(()=>{if(K().hand!==a){take(a);after={when:()=>H.ready,run:()=>reload(a)}}else reload(a)})}
  if(READ[id]){note=READ[id]();draw();return true}return false
 }
 const who=()=>data.leads[S.who],READ={
  map:()=>{hide();w.screenMode('atlas');return ''},lakemap:()=>'Tallital end: twenty-seven metres. Mallital end: eighteen. In the middle somebody has written “cold”.',trailbook:()=>'“Naina Peak: go before the cloud does. Tiffin Point: take the horse’s advice.”',corbett:()=>'“The forest had gone quiet, which is how a forest raises its voice.”',postcards:()=>'Boats with white sails, a band on the Flats, and not one car.',
  idcard:()=>who().name+', '+who().age+'. '+who().role+'. '+g.address()+'.',licence:()=>who().name+'. Two and four wheels, hill roads included.',housekey:()=>'It opens '+g.address()+'.',sparekey:()=>'The same teeth as the other one. Leave it with somebody you trust.',inland:()=>'Blue paper that folds into its own envelope.',drawing:()=>'The bridge, a boat, and a sun with a face.'}
 // The screen closes, the pack goes back on the shoulders, and only then does the thing happen.
 function leave(run,id){if(!open){run();return true}hide({run,id});return true}
 function show(to=null){
  if(open||opening)return;if(!g.free())return;if(H.meal)H.stop();other=to;note='';count=1;kind='';w.clearInput();w.phoning(true)
  if(!sel||!has(sel))sel=B.rows(S,N)[0]?.id||'';g.opened?.()
  if(to||!still()||H.busy){open=true;draw();return}opening=1;H.stopWalk?.()
  const go=()=>H.play('packopen',e=>{if(e==='packoff')w.packOff?.(true);if(e==='zip'){w.zip?.();if(opening){opening=0;open=true;draw()}}},()=>{if(opening){opening=0;open=true;draw()}},{stay:true});if(!go()){opening=0;open=true;draw()}
 }
 function hide(then=null){
  if(!open&&!opening)return;const was=H.name==='packopen';opening=0;open=false;other=null;w.pane?.(null);draw();save()
  const fin=()=>{w.packOff?.(false);if(then)after={when:()=>!H.busy,run:then.run}}
  if(was){H.stop();const shut=()=>H.play('packshut',e=>{if(e==='zip')w.zip?.();if(e==='packon')w.packOff?.(false)},fin);if(then?.id)H.play('packdig',e=>{if(e==='found')w.tone(700,.03,900)},()=>shut());else shut()}else fin()
 }
 // ---- the screen
 const bar=(v,m,u,label)=>'<div class="cap'+(v>m*.9?' full':'')+'"><span>'+label+'</span><b>'+(+v.toFixed(1))+' of '+m+' '+u+'</b><i style="--v:'+min(100,round(v/m*100))+'%"></i></div>'
 // One thing on its shelf: its own picture, how many, and a line over it when it is in use.
 const shot=t=>{const u=t.m&&w.picture?.(t.m);return '<span class="pic"'+(t.m?' data-m="'+t.m+'"':'')+(u?' style="background-image:url('+u+')"':'')+'>'+(u?'':ICON[t.kind])+'</span>'}
 const row=(t,out)=>{const use=out?'':K().hand===t.id?'In hand':isOn(t.id)?'On':bag().part?.[t.id]?'Part eaten':'';return '<button class="it'+(t.id===sel&&!out?' on':'')+(use?' used':'')+'" data-'+(out?'from':'it')+'="'+t.id+'"'+(t.pile?' data-pile="1"':'')+' aria-label="'+esc(t.name)+(t.n>1?', '+t.n:'')+(use?', '+use:'')+'">'+shot(t)+(t.n>1?'<b>'+t.n+'</b>':'')+(bag().fav?.[t.id]&&!out?'<u>'+'<svg viewBox="0 0 24 24"><path d="M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.8z"/></svg></u>':'')+'<em>'+esc(t.name)+'</em>'+(use?'<small>'+use+'</small>':'')+'</button>'}
 function draw(){
  const el=$('pack');if(!el)return;el.hidden=!open;document.body.classList?.toggle('packing',open);el.className=other?'two':'';if(!open){if(el.innerHTML)el.innerHTML='';return}
  const p=B.pack(S),all=B.rows(S,N,kind),L=B.rows(S,N);if(sel&&!has(sel))sel=all[0]?.id||L[0]?.id||'';const t=sel&&T(sel),n=t?S.items[sel]:0;count=max(1,min(count,n))
  const kinds=Object.keys(B.KINDS).filter(k=>L.some(r=>r.kind===k)),near_=places(),o=other,act=(k,label,on=true,cls='',hint='')=>'<button data-do="'+k+'"'+(on?'':' disabled')+(cls?' class="'+cls+'"':'')+'>'+label+(hint?'<kbd>'+hint+'</kbd>':'')+'</button>',v=t&&verb(t),top=el.querySelector?.('.shelf')?.scrollTop||0
  const cond=t&&(t.kind==='arms'||t.kind==='tool'||t.armour)?round((t.armour&&isOn(sel)?body(S).armour/t.armour:B.condition(S,sel))*100):null,a=t&&B.ARMS[sel]
  el.innerHTML='<header><h2>'+esc(p.name)+'</h2>'+bar(B.weight(S.items),p.kg,'kg','Weight')+bar(B.volume(S.items),p.l,'litres','Room')+'<button data-do="shut" class="shut" aria-label="Close the pack"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'+
   '<nav>'+[['','All','all'],...kinds.map(k=>[k,B.KINDS[k],k])].map(([k,l,i])=>'<button data-kind="'+k+'" class="'+(k===kind?'on':'')+'" aria-label="'+l+'" title="'+l+'">'+ICON[i]+'<span>'+l+'</span></button>').join('')+'</nav>'+
   '<div class="shelf">'+(o?'<h3>In the pack</h3>':'')+(all.map(r=>row(r)).join('')||'<p>Nothing of this kind.</p>')+'</div>'+
   (o?'<div class="shelf far"><h3>'+esc(o.name)+' <small>'+B.weight(o.box)+' of '+o.kg+' kg</small></h3>'+(B.rows({items:o.box,bag:{sort:bag().sort}},N).filter(r=>r.id!=='sheet').map(r=>row(r,true)).join('')||'<p>Empty. Choose something from the pack to put it here.</p>')+'</div>':'')+
   '<aside>'+(t?'<canvas id="packview" width="380" height="260"></canvas><h3>'+esc(t.name)+'</h3><p>'+esc(note||SAYS[sel]||GEAR[sel]?.says||({job:'Needed for the job in hand.',paper:'Paper. Keep it dry.',own:'Yours, and nobody else’s business.'}[t.kind])||'')+'</p>'+
     '<dl class="facts">'+[t.food&&['Food','+'+t.food],t.water&&['Water','+'+t.water],t.rest&&['Rest','+'+t.rest],t.warm&&['Warmth','hot'],['Weight',t.kg<.1?round(t.kg*1000)+' g':t.kg+' kg'],cond!=null&&['Condition',cond+'%'],a?.mag&&['Loaded',(K().mag[sel]||0)+' of '+a.mag],a?.ammo&&['Rounds',S.items[a.ammo]||0],K().quick===sel&&['Quick key','G']].filter(Boolean).map(([k,x])=>'<div><dt>'+k+'</dt><dd>'+x+'</dd></div>').join('')+'</dl>'+
     (n>1?'<div class="many"><button data-do="less" aria-label="One fewer">−</button><span>'+count+' of '+n+'</span><button data-do="more" aria-label="One more">+</button></div>':'')+
     '<div class="acts">'+(o?act('store','Put in '+esc(o.name.toLowerCase()),true,'main'):'')+(v?act('use',v,true,o?'':'main',o?'':'E'):'')+(person()?act('share',t.eat||t.drink?'Share':'Give',t.kind!=='job'&&!['arms','ammo'].includes(t.kind)):'')+(H.CARRY[sel]||t.eat||t.drink?act('quick',K().quick===sel?'Clear quick use':'Quick use',true,'','G'):'')+act('fav',bag().fav?.[sel]?'Unstar':'Star',true,'','F')+(n>1?act('split','Split')+(bag().piles?.[sel]?act('join','Put together'):''):'')+act('drop','Put down',t.kind!=='job','','X')+'</div>':'<p>The pack is empty.</p>')+'</aside>'+
   '<footer>'+act('sort','Sort: '+(B.ORDER.find(x=>x[0]===(bag().sort||'kind'))||B.ORDER[0])[1].toLowerCase())+near_.filter(q=>q.name!==o?.name).map((q,i)=>'<button data-place="'+esc(q.name)+'">'+esc(q.name)+'</button>').join('')+(o&&o.as!=='sack'&&Object.keys(S.daily?.sack||{}).length?act('sack','Empty the shopping bag into it','main'):'')+(o?act('alone','Only the pack'):'')+(g.home()&&(bag().own||[]).length?act('swap','Another pack'):'')+'</footer>'
  const list=el.querySelector?.('.shelf');if(list)list.scrollTop=top;w.pane?.(t?.m||null)
 }
 // How many stand side by side, for moving up and down with the keys.
 const across=()=>{const q=$('pack')?.querySelectorAll?.('.shelf:not(.far) .it')||[];let n=0;while(n<q.length&&q[n].offsetTop===q[0].offsetTop)n++;return n||5}
 function press(d){
  if(d.it){if(sel===d.it&&other)return shift(sel,true,1);sel=d.it;note='';count=1;return draw()}if(d.from)return shift(d.from,false,1);if(d.kind!=null){kind=d.kind;const r=B.rows(S,N,kind)[0];if(r)sel=r.id;note='';return draw()}
  if(d.place){other=places().find(p=>p.name===d.place)||null;note='';return draw()}
  const x={sack(){const n=g.empty(other);note=n?'':'No room for it';draw()},shut:()=>hide(),use:()=>use(sel),store:()=>shift(sel,true,count),share:()=>share(sel),drop(){if(drop(sel,count))note='';draw()},fav(){const f=bag().fav||={};f[sel]?delete f[sel]:f[sel]=1;save();draw()},quick(){const k=K();k.quick=k.quick===sel?'':sel;save();draw()},split(){B.split(S,sel,count);save();draw()},join(){B.join(S,sel);save();draw()},less(){count--;draw()},more(){count++;draw()},alone(){other=null;draw()},
   sort(){const i=B.ORDER.findIndex(o=>o[0]===(bag().sort||'kind'));bag().sort=B.ORDER[(i+1)%B.ORDER.length][0];save();draw()},swap(){const own=bag().own||=[],to=own[0];const was=bag().size;bag().size=to;if(B.weight(S.items)>B.pack(S).kg||B.volume(S.items)>B.pack(S).l){bag().size=was;own.push(own.shift());note='Too much in it for the '+B.PACKS[to].name.toLowerCase();return draw()}own.shift();own.push(was);save();draw()}}[d.do];x?.()
 }
 const el=$('pack');if(el)el.onclick=e=>{const b=e.target.closest?.('button');if(b&&!b.disabled)press(b.dataset)}
 function key(code){
  if(!open)return !!opening
  const L=B.rows(S,N,kind),i=L.findIndex(r=>r.id===sel),go=d=>{const r=L[(i+d+L.length)%L.length];if(r){sel=r.id;note='';count=1;draw();$('pack').querySelector?.('.it.on')?.scrollIntoView?.({block:'nearest'})}}
  if(['KeyB','Escape','Backspace'].includes(code)){hide();return true}const step=d=>{const j=i+d;if(j>=0&&j<L.length)go(d)};if(['ArrowDown','KeyS'].includes(code))step(across());else if(['ArrowUp','KeyW'].includes(code))step(-across());else if(['ArrowRight','KeyD'].includes(code))go(1);else if(['ArrowLeft','KeyA'].includes(code))go(-1);else if(['KeyQ','KeyR'].includes(code)){const ks=['',...Object.keys(B.KINDS).filter(k=>B.rows(S,N,k).length)],j=ks.indexOf(kind);press({kind:ks[(j+(code==='KeyR'?1:-1)+ks.length)%ks.length]})}
  else if(['KeyE','Enter'].includes(code))other?shift(sel,true,count):use(sel);else if(code==='KeyG')press({do:'quick'});else if(code==='KeyX')press({do:'drop'});else if(code==='KeyF')press({do:'fav'})
  return true
 }
 // ---- the ring of things ready to hand
 function ring(){
  const L=B.choices(S,N),hand=H.meal?mealOf:K().hand;return {kind:'kit',here:max(0,L.findIndex(c=>c.id===(hand||'none'))),
   items:L.map(c=>({...c,icon:c.slot==='food'&&c.thing?.drink?ICON.drink:ICON[c.slot]||ICON[{tool:'tool',medic:'medic',food:c.thing?.drink?'drink':'food'}[c.slot]]||ICON.own,off:false})),
   pick:c=>c.id==='none'?away():c.id===K().hand?null:use(c.id),quick(c){if(c.id==='none')return;K().quick=K().quick===c.id?'':c.id;save()},
   detail(c){const a=B.ARMS[c.id],t=c.thing;w.pane?.(t?.m||null,'kitview');return (t?'<canvas id="kitview" width="240" height="150"></canvas>':'')+'<h2>'+esc(c.name)+'</h2>'+(t?'<p>'+(a?.mag?(K().mag[c.id]||0)+' / '+a.mag+(a.ammo?'  ·  '+(S.items[a.ammo]||0)+' in the pack':''):t.eat||t.drink||t.use==='aid'?'× '+S.items[c.id]:'')+'</p><p>'+t.kg+' kg'+(a||t.kind==='tool'?'  ·  condition '+round(B.condition(S,c.id)*100)+'%':'')+(K().quick===c.id?'  ·  on G':'')+'</p>':'<p>'+(K().hand==='none'?'Nothing in hand':'Put it away')+'</p>')}}
 }
 function buyPack(size){const own=bag().own||=[];if(bag().size===size||own.includes(size))return false;const was=bag().size;if(B.weight(S.items)<=B.PACKS[size].kg&&B.volume(S.items)<=B.PACKS[size].l){bag().size=size;own.push(was)}else own.push(size);save();return true}
 return {show,hide,press,key,draw,consume,served,aid,take,away,toggle,quick,reload,don,drop,near,share,use,ring,look,buyPack,isOn,
  get open(){return open||!!opening},get shown(){return open},get sel(){return sel},set sel(v){sel=v;draw()},get hand(){return K().hand},get meal(){return mealOf},get note(){return note},get kit(){return K()},get other(){return other},
  // On loading and on changing person the hands start as they were left, without a movement.
  reset(){open=false;opening=0;other=null;after=null;mealOf=null;w.packOff?.(false);draw();const id=K().hand;if(!has(id)||w.ride||w.wet)K().hand='none';H.set(K().hand==='none'?'none':K().hand)},
  tick(dt){
   if(after&&(!after.when||after.when())){const a=after;after=null;a.run()}
   const k=K();if(k.hand!=='none'&&(!has(k.hand)||w.wet||w.ride)){k.hand='none';H.set('none')}
   // A telephone in the hand means nothing else is in it. A torch or a tool comes back afterwards, a weapon does not.
   const phone=g.phoning();if(phone&&H.meal)H.stop();if(phone&&B.ARMS[k.hand])k.hand='none';const want=phone||w.seated&&B.ARMS[k.hand]?'none':k.hand;if(H.want!==want&&!H.meal&&!open)H.hold(want)
  },
  mostly:()=>mostLoad(S)}
}
