// Four people with lives of their own: the ring, the flight, the body, the pack, what is in hand and the telephone.
{const box_={style:{},dataset:{}},find_=document.getElementById;document.getElementById=id=>id==='phone'?box_:find_(id)}
const run_=n=>{for(let i=0;i<n;i++)one()},near_=(a,b,e=.01)=>Math.abs(a-b)<=e
game.newGame();game.story.abandon();S().done.push('m01');S().weather='clear';S().hour=10;run_(30)
part_('ring',()=>{
 const L=game.phone_.leads();verify(L.length===4&&L.every(l=>l.name&&l.place&&l.doing&&l.outfit&&l.health>0&&l.stamina>0&&l.strength>0&&l.money>=0),'every portrait has its facts '+JSON.stringify(L))
 verify(L.find(l=>l.id==='arjun').money===18500,'Arjun starts with 18,500')
 const key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}})
 key('AltLeft');verify(wheel.on&&wheel.kind==='people','the ring opens');key('Escape');verify(!wheel.on&&S().who==='ayaan','Escape leaves things as they are')
 key('AltLeft');key('AltLeft',true);verify(!wheel.on&&S().who==='ayaan','letting go in the middle changes nothing')
 const bike=vehicles.find(v=>v.userData.model==='trail'),at={x:bike.position.x,z:bike.position.z};verify(bike,'Arjun has his motorcycle')
 globalThis.FLY=1;const items=JSON.stringify(S().items);S().paise=43210
 for(const [n,id] of [[4,'arjun'],[2,'meera'],[1,'ayaan']]){
  key('AltLeft');key('Digit'+n);verify(flight,'the flight starts for '+id);let i=0,top=0;while(flight&&i++<900){one();top=max(top,flight?aloft({p:[avatar.x,3,avatar.z],yaw:0,pitch:0,fov:55}).p[1]:0)}
  verify(S().who===id&&i>200&&i<560,'lands as '+id+' after '+i);verify(top>70,'rises over the roofs, '+top);verify(!inside(avatar.x,avatar.z)&&!obstacle(avatar.x,avatar.z,.2),'stands clear')
  if(id==='arjun'){verify(S().paise===650000&&S().bank===1200000&&S().items.binoculars===1,'his own money and things');S().paise-=5000;health=61;stamina=40}
 }
 verify(S().paise===43210&&JSON.stringify(S().items)===items,'Ayaan has what he had');verify(health===100)
 const o=game.phone_.leads().find(l=>l.id==='arjun');verify(o.money===18450&&o.health===61&&o.stamina===40&&/left/.test(o.doing),'Arjun is as he was left '+JSON.stringify(o));verify(near_(bike.position.x,at.x)&&near_(bike.position.z,at.z),'the motorcycle has not moved')
 game.save();const back=JSON.parse(localStorage['naini.save']);verify(back.people.arjun.paise===645000&&back.vehicles.some(v=>v.id===bike.userData.vid&&near_(v.x,at.x)),'and the save says so');globalThis.FLY=0
 S().hour=23;verify(/Asleep/.test(game.phone_.leads().find(l=>l.id==='kabir').doing));S().hour=10
 settings.opt.fastswap=true;globalThis.FLY=1;game.switchTo('arjun');verify(!flight,'the quick way has no flight');run_(120);verify(S().who==='arjun');settings.opt.fastswap=false;globalThis.FLY=0;game.switchTo('ayaan');run_(120)
})
part_('phone',()=>{
 const g=game,P=g.phone,H=g.handset,o=()=>S().os,tap=re=>{const i=P.rows.findIndex(r=>re.test(r.label+' '+r.sub));verify(i>=0&&P.rows[i].run&&!P.rows[i].off,'no row '+re+' on '+P.view+': '+P.rows.map(r=>r.label));P.press(i)},see=(v,a)=>{P.hide();P.show(v,a);verify(P.view===v,'the screen is '+v+' not '+P.view)},html=()=>document.getElementById('phone').innerHTML||'',x=label=>{const m=[...html().matchAll(/data-i="(x\d+)"[^>]*aria-label="([^"]*)/g)].find(m=>m[2].startsWith(label));verify(m,'nothing called '+label);P.press(m[1])}
 if(S().active)g.story.abandon();P.hide();travel(-70,-45);S().hour=10;S().weather='clear';run_(90)
 // Every icon opens something that works, and every screen has words on it.
 P.show();const apps=P.rows.map(r=>r.label);verify(apps.length>=24,'icons '+apps.length)
 for(const n of apps){P.hide();P.show();tap(new RegExp('^'+n+' '));if(n==='Camera'){verify(g.lens);g.lens=false}else if(n==='Map'){verify(screen==='atlas',screen);screenMode('hud')}else{verify(P.view!=='home',n+' opens');verify(P.rows.length||P.taps.length,n+' is empty')}g.lens=false}
 // Lock, notices, switches.
 P.hide();P.show();P.press('shade');verify(P.shade);x('Airplane');verify(o().air,'airplane mode');run_(70);P.hide();verify(!g.phone_.dial('kabir')&&!g.calls.busy,'no calls in the air');const m=H.chat.write('kabir','Are you there?');run_(200);verify(m.mark===0,'the message waits');o().air=false;run_(1200);verify(m.mark===3,'and is read later, '+m.mark);verify(S().phone.threads.kabir.some(q=>!q.me),'Kabir answers')
 P.show();P.press('power');verify(P.view==='lock');tap(/Unlock/);verify(P.view==='home')
 // A friend asks; a yes becomes an appointment and the friend comes.
 S().diary.length=0;let who=H.chat.begin('mall');verify(who,'somebody asks');run_(500);see('thread',who);tap(/chalo/);const d=S().diary[S().diary.length-1];verify(d?.state==='set'&&d.who===who&&d.place==='lake_bend','it is in the diary '+JSON.stringify(d));P.hide()
 S().hour=d.hour-.2;S().day=d.day;run_(150);const at=g.where('lake_bend'),p=g.people.find(p=>p.id===who);travel(at.x+1.4,at.z);run_(150);verify(p.here&&dist(p,at)<3,'the friend is there '+dist(p,at));verify(/Talk to/.test(g.reach()?.label||''),g.reach()?.label);g.act();verify(/Walk together/.test(g.talk?.choices?.map(c=>c.label).join()),'and is ready');pick(/Walk together/);while(g.talk)g.next();verify(d.state==='met'&&g.dealings.company.of===p,'they go together');g.dealings.part();while(g.talk)g.next()
 // NainiPay: send, ask, split, a dead line, a refund, the PIN. Nothing is paid twice and no balance goes under nought.
 S().bank=500000;S().paise=100000;travel(-70,-45);run_(90);const all=()=>S().bank+S().paise+o().wallet;let was=all()
 see('payto','kabir');P.draft.sum='250';P.draw();tap(/^Send/);run_(100);verify(P.view==='paid'&&S().bank===475000,'paid '+P.view+S().bank);tap(/Receipt/);verify(/NP\d+/.test(html()),'a reference');P.hide()
 o().pay.pin='4321';see('payto','kabir');P.draft.sum='10';P.draw();tap(/^Send/);verify(P.view==='pin');for(const k of '1111')P.key('Digit'+k);run_(100);verify(P.view==='pin'&&S().bank===475000,'a wrong PIN pays nothing');for(const k of '4321')P.key('Digit'+k);run_(100);verify(S().bank===474000,'the right one does, once');o().pay.pin='';P.hide()
 see('topup');tap(/Add ₹500/);verify(S().bank===424000&&o().wallet===50000);tap(/Take it all/);verify(o().wallet===0);P.hide()
 see('payto','kabir');P.draft.sum='99999';P.draw();tap(/^Send/);run_(100);verify(S().bank===474000&&/Not enough/.test(html()),'too much');P.hide()
 // At a counter: cash or the code.
 {const r=rooms.find(r=>r.store.items?.some(i=>i.keep&&i.price<=600)&&r.store.layout!=='hotel'&&!r.store.haggle&&r.store.kind==='books')||rooms.find(r=>r.store.items?.some(i=>i.keep)),s=g.shops.find(s=>s.room===r),i=s.items.find(i=>i.keep);S().hour=12;travel(...s.room.door);run_(60);for(const k of ['threshold','inside','front'])walk(s.room[k],s.id+' '+k,.5);const n=S().items[i.id]||0,b=S().bank,c=S().paise,open=()=>{g.world;while(g.talk)g.next();g.act()}
  open();verify(g.talk?.choices,'the counter answers at '+s.name+' '+g.reach()?.label);pick(new RegExp(i.name.replace(/[^\w ]/g,'.')));verify(/NainiPay/.test(g.talk?.choices?.map(c=>c.label).join()),'cash or code');pick(/NainiPay/);verify(P.view==='scan','the camera looks for the code');tap(/Use this/);tap(/^Pay/);run_(100);verify(P.view==='paid'&&S().items[i.id]===n+1&&S().bank<b&&S().paise===c,'one thing, once, from the bank');tap(/Done/);while(g.talk)g.next(99),g.talk&&(g.talk.i=99,g.talk.choices=null,g.next())
  const l=S().ledger[S().ledger.length-1];see('receipt',l.id);tap(/money back/);verify(S().bank===b&&(S().items[i.id]||0)===n,'and back again');P.hide()}
 // The machine in the wall.
 {const A=H.atms()[0];travel(A.x+Math.sin(A.a)*.9,A.z+Math.cos(A.a)*.9);run_(30);verify(/cash machine/.test(g.reach()?.label||''),'a machine by the bus stand: '+g.reach()?.label);const b=S().bank,c=S().paise;g.act();pick(/Take out ₹1,000/);verify(S().bank===b-100000&&S().paise===c+100000);pick(/Pay cash in/);pick(/Pay in ₹500/);verify(S().bank===b-50000&&S().paise===c+50000);pick(/Last five/);pick(/Take the card/)}
 // NainiMaps: another style, another way; the small map follows the same plan and says the turns.
 travel(-70,-45);run_(60);const to={name:'Willow Cafe',x:-435.5,z:-1051.3},n={mode:'foot',style:'fast',lang:'hi',voice:true},a=H.plan(to,n),b=H.plan(to,{...n,style:'gentle'});verify(a&&b&&a.turns.length>1&&Math.abs(b.steep)<=Math.abs(a.steep)+.02,'two ways')
 see('route',to);tap(/^Start/);run_(60);const L=g.lead();verify(L?.path&&H.nav&&Math.abs(L.left-H.nav.plan.length)<60,'one plan for both '+L?.left);travel(to.x+2,to.z);H.start(to,n);run_(200);verify(!H.nav&&!g.world.waypoint,'and it ends at the door')
 // Photographs, a post, and who looks at it.
 g.lens=true;g.act();g.lens='selfie';g.act();g.lens=false;const ph=S().phone.photos;verify(ph.length>=2&&/^Me/.test(ph[ph.length-1].subject));see('compose',0);tap(/^Post /);verify(P.view==='gram');const q=o().gram.posts[0];for(let i=0;i<30;i++){S().hour+=.5;if(S().hour>=24){S().hour-=24;S().day++}run_(65)}verify(q.likes>5&&q.talk.length>0&&o().gram.fans>0,'people look at it '+q.likes+' '+q.talk.length);P.hide()
 // Battery: runs down, warns, dies, comes back on the plug.
 o().bat=15.2;o().gentle=false;P.show();run_(120);for(let i=0;i<4;i++)g.pass(.3);verify(o().news.some(n=>n.title==='Battery'),'a warning');o().bat=.2;g.pass(1);verify(o().bat===0&&!H.online(),'empty');P.draw();verify(/battery is empty/i.test(html()));verify(!H.checkout({id:'x',name:'x'},'x',10,{}),'a dead phone pays nothing');P.hide();S().items.powerbank=1;verify(H.canPlug('bank'));H.plug('bank');g.pass(1);verify(o().bat>20&&o().store<260,'charged from the power bank '+o().bat);H.plug(null);o().gentle=true
 // Alarm, timer, notes and sums.
 see('clock');tap(/Add an alarm/);const al=o().alarms[0];al.hour=S().hour+.02;P.hide();run_(180);verify(al.rang===S().day&&!al.on,'the alarm rings once');see('clock');tap(/^Timer/);P.hide();run_(3700);verify(o().timer===null&&o().news.some(n=>n.title==='Timer'),'the timer ends')
 see('notes');tap(/New note/);tap(/Buy milk/);verify(o().notes[0].text==='Buy milk and bread');see('calc');for(const k of ['Digit7','KeyX','Digit6','Enter'])P.key(k);verify(P.draft.calc==='42','seven sixes '+P.draft.calc);P.hide()
 // It all belongs to one person and is in the save.
 const mine=JSON.stringify(o().notes);g.switchTo('kabir');run_(60);verify(o().notes.length===0&&!o().gram.posts.length,'his own telephone');g.switchTo('ayaan');run_(60);verify(JSON.stringify(o().notes)===mine&&o().gram.posts.length===1);g.save();verify(JSON.parse(localStorage['naini.save']).os.notes.length===1);verify(S().bank>=0&&S().paise>=0&&o().wallet>=0)
})
part_('pack',()=>{
 const g=game,B=g.bag,I=()=>S().items,key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}}),wait_=(f,n=900)=>{let i=0;while(!f()&&i++<n)one();return f()},free=()=>wait_(()=>!hands_.busy)
 reset_(-71,-43);S().hour=11;S().weather='clear';B.reset();run_(5);const keep=JSON.stringify(I())
 // Off the shoulders, unzipped, looked through, and back on.
 key('KeyB');verify(B.open&&!B.shown,'the hands are at it first');verify(wait_(()=>B.shown,200),'then it lies open');verify(g.talking,'the feet stand still');key('KeyB');verify(!B.open);verify(free(),'and on again')
 // Nothing is lost or doubled between two places.
 const boot={},total=()=>JSON.stringify(Object.fromEntries(Object.keys({...I(),...boot}).sort().map(k=>[k,(I()[k]||0)+(boot[k]||0)])));I().apple=6;let was=total()
 g.trunk(boot,'Boot','car');verify(B.shown&&B.other.name==='Boot','open next to it at once');B.sel='apple';B.press({do:'more'});B.press({do:'more'});B.press({do:'store'});verify(boot.apple===3&&I().apple===3&&total()===was,'three over');B.press({from:'apple'});verify(boot.apple===2&&total()===was,'one back');B.hide()
 g.trunk({},'Glove box','glove');I().helmet=1;B.sel='helmet';B.press({do:'store'});verify(I().helmet===1&&/room|heavy/i.test(B.note),'a helmet does not go into a glove box: '+B.note);B.hide();g.trunk({},'Wardrobe','wardrobe');B.sel='apple';B.press({do:'store'});verify(I().apple===4&&/clothes/.test(B.note),'nor apples in the wardrobe');B.hide()
 // Heavier than the pack holds.
 {const s=S().bag.size;S().bag.size='sling';I().toolroll=1;const box={toolroll:3,rifle:1};g.trunk(box,'Trunk','home');for(let i=0;i<4;i++)B.press({from:'toolroll'});verify(/heavy|room/i.test(B.note)&&box.toolroll+I().toolroll===4,'a small bag stays small: '+B.note);B.hide();S().bag.size=s;I().toolroll=0;delete I().toolroll}
 // Split, together, marked, in order.
 g.trunk({},'Trunk','home');B.press({do:'alone'});B.sel='apple';B.press({do:'more'});B.press({do:'split'});verify(S().bag.piles?.apple,'in two piles');B.press({do:'join'});verify(!S().bag.piles?.apple&&I().apple===4);B.press({do:'fav'});verify(S().bag.fav.apple);B.press({do:'sort'});verify(S().bag.sort==='name');B.press({do:'sort'});B.press({do:'sort'});B.press({do:'sort'});B.hide()
 // Put down, still there after a save, picked up again. What a job needs stays.
 I().apple=2;B.sel='apple';verify(B.drop('apple',2)&&!I().apple&&S().dropped.length===1,'on the ground');g.save();verify(JSON.parse(localStorage['naini.save']).dropped.length===1,'and in the save');one();verify(/Pick up hill apple/i.test(g.reach()?.label||''),g.reach()?.label);press('KeyE');verify(I().apple===2&&!S().dropped.length,'and up again');free()
 I().camera=1;verify(!B.drop('camera')&&I().camera===1,'what a job needs is not left lying');delete I().camera
 // A meal counts bite by bite, and half an apple stays half an apple.
 health=60;S().needs.food=40;verify(B.consume('apple'),'bites');verify(wait_(()=>S().bag.part.apple===2,900),'two bites');const mid=S().needs.food;verify(mid>40&&health>60&&I().apple===2,'each counts, the apple is still an apple');key('KeyX');verify(!hands_.busy&&S().bag.part.apple===2,'put away part eaten');run_(20)
 verify(B.consume('apple'));verify(wait_(()=>I().apple===1,900),'and finished');verify(!S().bag.part.apple&&S().needs.food>mid);free()
 {const b=S().body;I().water=1;b.water=30;verify(B.consume('water'),'drinks');verify(wait_(()=>!I().water,1200)&&b.water>50,'a bottle of water '+b.water);free()}
 // Bought over the counter: in the hand, and into the pack if there is no time.
 {const p=g.data.stores.find(p=>p.items.some(i=>i.id==='samosa'))||g.data.stalls.find(p=>p.items.some(i=>i.id==='samosa')),i=p.items.find(i=>i.id==='samosa'),n=I().samosa||0;verify(B.served(i)&&I().samosa===n+1,'a samosa in the hand');run_(40);key('KeyX');verify(I().samosa===n+1&&!hands_.busy,'kept for later');delete I().samosa;run_(10)}
 // Bandage, vest, glasses.
 I().bandage=1;health=40;verify(B.aid('bandage'));free();verify(health>60&&!I().bandage,'bandaged '+health);I().vest=1;B.don('vest');free();verify(S().body.armour>0&&B.look().vest,'the vest is on');B.don('vest');free();verify(!S().body.armour,'and off');I().shades=1;B.don('shades');free();verify(B.isOn('shades'));B.don('shades');free()
 delete I().vest;delete I().helmet;delete I().shades;delete I().apple
})
part_('kit',()=>{
 const g=game,B=g.bag,I=()=>S().items,key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}}),wait_=(f,n=600)=>{let i=0;while(!f()&&i++<n)one();return f()},free=()=>wait_(()=>!hands_.busy)
 reset_(-934,-1218);Object.assign(I(),{pistol:1,rounds:14,torch:1,lathi:1,spray:1,rifle:1,cartridges:5,binoculars:1,camera_:1});S().kit.mag={pistol:3,rifle:5,spray:8};B.reset();one()
 key('Tab');verify(wheel.on&&wheel.kind==='kit','the ring of things');const R=B.ring(),at=id=>B.ring().items.findIndex(c=>c.id===id);verify(['none','pistol','rifle','spray','lathi','torch'].every(id=>at(id)>=0)&&!R.items.some(c=>c.id==='firstaid'&&!I().firstaid),'only what is owned: '+R.items.map(c=>c.id));for(const c of R.items)verify(R.detail(c).length>20)
 key('Escape');verify(!wheel.on&&B.hand==='none');key('Tab');key('Digit'+(at('torch')+1));verify(!wheel.on&&hands_.busy&&hands_.held==='none','nothing appears by itself');verify(wait_(()=>hands_.ready),'then it is there');verify(hands_.held==='torch');one();verify(game.beam()?.k>50,'and it shines')
 // One thing after another, each fetched and put away.
 key('KeyX');verify(wait_(()=>hands_.held==='none'&&!hands_.busy),'put away');B.kit.quick='torch';key('KeyG');wait_(()=>hands_.ready);verify(hands_.held==='torch','on the quick key');key('KeyG');wait_(()=>hands_.held==='none'&&!hands_.busy)
 B.take('pistol');wait_(()=>hands_.ready);verify(hands_.held==='pistol'&&gunOn,'the pistol '+[hands_.held,hands_.want,B.hand,hands_.busy,g.S.kit.hand,I().pistol,wet,!!ride]);for(let i=0;i<3;i++){cool=0;shoot()}verify(B.kit.mag.pistol===0,'three rounds');wait_(()=>hands_.name==='reload',90);verify(hands_.name==='reload','reloads by itself');const h=B.kit.mag.pistol;free();verify(h===0&&B.kit.mag.pistol===12&&I().rounds===2,'twelve from the pack, two left '+I().rounds)
 B.kit.mag.pistol=0;key('KeyR');free();verify(B.kit.mag.pistol===2&&!I().rounds,'the last two');B.kit.mag.pistol=0;key('KeyR');verify(!hands_.busy&&!B.kit.mag.pistol,'none are made up');law.reset()
 // A telephone in the hand means nothing else is.
 g.phone.show();run_(60);verify(hands_.held==='none'&&B.hand==='none','the pistol goes before the telephone comes');g.phone.hide();B.take('torch');wait_(()=>hands_.ready);g.phone.show();run_(60);verify(hands_.held==='none');g.phone.hide();verify(wait_(()=>hands_.ready&&hands_.held==='torch',200),'the torch comes back')
 // Staff and spray on somebody close by, each with its own reach.
 for(const c of crowd)if(c.rag){c.rag.release();c.rag=null}const n=crowd.find(c=>!c.role&&c.g);const set=d=>{avatar={x:-934,z:-1218};yaw=heading=0;n.on=true;n.g.visible=true;n.hp=100;n.x=-934;n.z=-1218-d;park(n.g,n.x,n.z,0)}
 B.take('lathi');wait_(()=>hands_.ready);verify(hands_.held==='lathi');set(1.2);cool=0;shoot();{let i=0;while(n.hp===100&&!n.rag&&i++<40){n.x=-934;n.z=-1219.2;one()}}verify(n.hp<100,'the staff lands');free();set(6);cool=0;shoot();free();verify(n.hp===100,'and does not reach six metres')
 B.take('spray');wait_(()=>hands_.ready);set(2.5);cool=0;shoot();verify(B.kit.mag.spray===7&&n.hp===100,'the spray harms nobody')
 // Another person has other hands.
 const mine=JSON.stringify(B.kit);globalThis.FLY=0;law.reset();g.switchTo('meera');run_(90);verify(S().who==='meera'&&JSON.stringify(B.kit)!==mine&&hands_.held===(B.hand==='none'?'none':B.hand),'her own things');g.switchTo('ayaan');run_(90);verify(JSON.stringify(B.kit)===mine,'and his as he left them '+JSON.stringify(B.kit)+mine)
 B.away();free();for(const k of ['lathi','spray','rifle','cartridges','binoculars','camera_'])delete I()[k];law.reset()
})
part_('self',()=>{
 const g=game,key=code=>onkeydown({code,preventDefault(){}});reset_(-934,-1218);one()
 // The page about a person: opens, tells the truth, stops the feet, closes.
 key('KeyI');verify(g.self.open&&g.talking,'the page is open');const r=g.self.record(),cash=()=>g.self.record().money.find(m=>m[0]==='Cash')[1];verify(r.name===g.data.leads[S().who].name&&r.age>20&&/\w/.test(r.facts[1][1]),'who and where');verify(cash()===inr(S().money),'cash '+cash());S().money+=250;verify(cash()===inr(S().money),'and still, after money came in')
 S().body.hurts.leg=60;verify(/ankle/.test(g.self.record().hurts[0]),'the ankle is there');delete S().body.hurts.leg;const at={...avatar};onkeydown({code:'KeyW',preventDefault(){}});for(let i=0;i<30;i++)one();onkeyup({code:'KeyW',preventDefault(){}});verify(hypot(avatar.x-at.x,avatar.z-at.z)<.01,'nobody walks behind the page');key('Escape');verify(!g.self.open&&screen==='hud','closed, not paused')
 key('KeyI');key('KeyB');for(let i=0;i<240;i++)one();verify(!g.self.open&&g.bag.open,'from the page to the pack');key('KeyB');for(let i=0;i<240;i++)one()
 // On the Flats the feet stand on the field.
 for(const [x,z] of [[-934,-1218],[-946,-1210],[-922,-1240],[-960,-1190]])verify(abs(streetY(x,z))<.06,'level field at '+x+','+z+': '+streetY(x,z).toFixed(2))
})
part_('water',()=>{
 // Not while swimming, and it goes away on falling in.
 {const g=game,key=c=>{onkeydown({code:c,preventDefault(){}});onkeyup({code:c,preventDefault(){}})};reset_(-600,-700);for(let i=0;i<90;i++)one();verify(wet,'afloat');key('KeyP');for(let i=0;i<60;i++)one();verify(!g.phone.open,'stays dry');g.phone.show();for(let i=0;i<60;i++)one();verify(!g.phone.open,'put away in the water')}
 reset_(-71,-43)
})
part_('cab',()=>{
 const g=game,key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}});reset_(-60,-20);const v=vehicles.find(v=>v.userData.model==='taxi'&&!v.userData.bike)||vehicles.find(v=>!v.userData.bike);avatar=point(v.position.x+2.2,v.position.z);one();key('KeyF');for(let i=0;i<400&&!ride;i++)one();verify(ride,'at the wheel');const D=cab(ride)
 verify(!D.belt,'no belt yet');for(let i=0;i<130;i++)one();verify(D.belt,'strapped in');const d=dash_();verify(d.gear==='N'&&d.kmh<1&&d.fuel>0&&d.body>0,'standing');key('Period');verify(D.signal===1&&dash_().signal===1);key('Period');verify(!D.signal,'off again');key('KeyL');verify(dash_().beam>.5,'lamps by day');key('KeyL');verify(dash_().beam===0,'and none');key('KeyL')
 const was=D.heat;key('KeyW');for(let i=0;i<150;i++)one();const f=dash_();key('KeyW',true);verify(f.kmh>8&&f.rpm>900&&+f.gear>=1&&D.heat>was,'under way '+JSON.stringify(f))
 // Without coolant the needle climbs and the pull goes.
 cond(ride).coolant=.01;D.heat=121;verify(spare(D)<.8,'an overheated engine holds back');D.heat=60;cond(ride).coolant=1
 speed=0;body.vx=body.vz=body.u=0;key('KeyF');for(let i=0;i<400&&ride;i++)one();verify(!ride,'out again')
})
part_('daily',()=>{
 const g=game,D=g.daily,key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}}),I=()=>S().items,settle_=(n=240)=>{for(let i=0;i<n;i++)one()},pick_=re=>{const i=(g.talk?.choices||[]).findIndex(c=>re.test(c.label));verify(i>=0,'no choice '+re+' in '+JSON.stringify((g.talk?.choices||[]).map(c=>c.label)));g.next(i);one()}
 if(g.phone.open)g.phone.hide();const h=homes.homes.find(h=>h.id===S().who),r=h.r,out=()=>{reset_(r.door[0],r.door[1]);S().hour=8;settle_(5)},use=re=>{const u=g.reach();verify(u&&re.test(u.label),'expected '+re+', got '+u?.label);u.run()};S().home.open=false;h.want=0;delete S().daily.done.lock
 // The key turns, the door opens; without a key there is somebody to ring or somebody to pay.
 out();use(/^Unlock your door/);settle_(200);verify(h.want===1&&S().home.open,'the key opens the door');key('KeyL');settle_(60);verify(!h.want,'pulled shut');key('KeyL');settle_(200);verify(!S().home.open&&D.list().find(q=>q.k==='lock').at!=null,'locked, and it counts')
 delete I().housekey;delete I().sparekey;out();use(/key is not on you/);const cash=S().paise=500000;pick_(/key maker/);settle_(260);verify(I().housekey===1&&S().paise===cash-35000&&h.want,'a new key costs money '+[I().housekey,cash,S().paise,h.want,g.on]);delete I().housekey;S().home.open=false;h.want=0;S().home.spare='meera';settle_(20);out();use(/key is not/);pick_(/Ring Meera/);settle_(260);while(g.talk)g.next();verify(I().sparekey===1&&!S().home.spare&&h.want,'Meera brings the spare');I().housekey=1;delete I().sparekey
 // The bathroom: teeth, face, shower, each with something to show for it.
 const at=(k)=>{const q=r.spots[k];avatar=point(q.x,q.z);settle_(3)};S().body.clean=20;S().daily.wet=.8;at('basin');use(/Use the basin/);pick_(/Brush/);settle_(520);verify(D.list().find(q=>q.k==='brush').at!=null&&S().body.clean>30,'teeth');at('basin');use(/Use the basin/);pick_(/Wash your face/);settle_(420);verify(S().body.clean>50,'face');at('shower');use(/Shower and hang up/);settle_(200);verify(S().body.clean>99&&!S().daily.wet,'clean and dry')
 // Fetched from the shelf to the pack and back again.
 S().home.pantry={biscuits:2};g.trunk(S().home.pantry,'Kitchen shelf','pantry');settle_(5);g.bag.press({from:'biscuits'});verify(I().biscuits>=1&&S().home.pantry.biscuits===1,'from the shelf');g.bag.press({it:'housekey'});g.bag.press({do:'store'});verify(!S().home.pantry.housekey,'no keys among the food');g.bag.hide();settle_(5);delete I().biscuits
 // Rain soaks, a roof and time dry; cold and wet make the teeth chatter.
 reset_(-934,-1218);S().weather='storm';settle_(60*50);verify(D.wet>.25,'soaked '+D.wet);verify(D.chill>0,'cold');S().weather='clear';S().hour=13;settle_(60*30);const w0=D.wet;settle_(60*20);verify(D.wet<w0,'drying '+[w0,D.wet,g.sky.now.rain,S().weather,wet,S().daily.day,S().day]);S().daily.wet=S().daily.mud=0
 // A vehicle of one's own: locked from across the road, shut to its owner without the keys.
 const f=S().fleet[0]||(()=>{const v=g.world.spawn('sedan',0x6d7f8c,{x:-934,z:-1205,yaw:0});S().fleet.push({vid:v.userData.vid,kind:'own',lot:'sedan',name:'Saloon',boot:{},history:[]});return S().fleet[0]})(),v=g.world.byId(f.vid);avatar=point(v.position.x+(v.userData.bike?1.2:3),v.position.z);settle_(3);f.locked=false;key('KeyL');settle_(140);verify(f.locked&&I().vehkeys===1,'locked by its key');delete I().vehkeys;verify(!g.enter(v)&&g.talk,'shut to everybody');pick_(/Look for/);I().vehkeys=1;verify(g.enter(v)&&!f.locked,'open to its key')
 // A basket, one bill, what does not fit goes in a bag, and one thing goes back.
 const p=g.shops.find(p=>p.items.filter(i=>i.keep&&!i.pack&&!i.pass&&i.rest==null&&!['food','drink'].includes(thing(i.id).kind)).length>2&&!p.room.stall);S().hour=12;S().paise=900000;S().os.pay&&(S().os.pay.shop='cash');const goods=p.items.filter(i=>i.keep&&!i.pack&&!i.pass&&i.rest==null).slice(0,3),had=goods.map(i=>(I()[i.id]||0)+(D.sack()[i.id]||0)),back=[];g.daily.basket(p,{price:i=>i.price,back:l=>back.push(l)})
 for(const i of goods){pick_(new RegExp('^'+i.name.replace(/[^\w ]/g,'.')));pick_(/In the basket/)}const m0=S().paise;pick_(/To the counter/);pick_(/^Pay /);while(g.talk)g.next();const cost=goods.reduce((n,i)=>n+i.price,0);verify(S().paise===m0-cost*100,'one bill, '+(m0-S().paise));goods.forEach((i,k)=>verify((I()[i.id]||0)+(D.sack()[i.id]||0)===had[k]+1,i.name+' is carried'));verify(D.receipts().slice(-1)[0].lines.length===3&&back.length===1,'and one receipt')
 const q=D.receipts().slice(-1)[0].lines.find(l=>!['food','drink'].includes(thing(l.id).kind)),m1=S().paise;g.daily.returns(p,l=>back.push(l));pick_(new RegExp('^'+q.name.replace(/[^\w ]/g,'.')));verify(S().paise===m1+q.price*100&&q.back===1,'the money comes back once');const again=D.receipts().slice(-1)[0];verify(again.lines.filter(l=>l.back).length===1)
 g.phone.show('bills');verify(g.phone.rows.some(r=>r.label===p.name),'the bill is in the phone');g.phone.hide();for(const i of goods){delete I()[i.id];delete D.sack()[i.id]}
 // Somebody's birthday, and cake.
 const P=g.people.find(p=>p.id==='kabir');const day=S().day;S().day=17;I().plumcake=1;const rel=S().rel.kabir||0;const wish=D.wish(P);verify(wish,'it is the day');wish.run();while(g.talk)g.next();verify((S().rel.kabir||0)>rel&&!I().plumcake&&!D.wish(P),'cake, once');S().day=day
 g.save();const t=JSON.parse(localStorage['naini.save']);verify(t.daily&&t.daily.receipts.length&&t.home.pantry,'all of it is kept')
})
part_('gym',()=>{
 const g=game,b=S().body;verify(gymYard.at,'there is room for the yard');if(S().active)g.story.abandon();S().hour=9;S().weather='clear';b.hurts={};b.trained={day:S().day,n:0}
 const bar=gymYard.uses[0];reset_(bar.x,bar.z);run_(20);verify(/Pull-up/.test(g.reach()?.label||''),'the bar: '+g.reach()?.label+' '+[bar.x,bar.z]);const st=b.strength,was=b.water;g.reach().run();verify(seated?.gym&&effort);run_(60*40);verify(!effort&&!seated,'the set ends');verify(b.strength>st&&b.water<was&&b.best.pull>1,'stronger '+(b.strength-st).toFixed(3)+' after '+b.best?.pull);const once=b.strength-st
 for(let i=0;i<14;i++){stamina=100;gymYard.uses[0].run();run_(60*40)}verify(b.strength-st<once*9,'a day teaches only so much');b.hurts={arm:40};gymYard.uses[0].run();verify(!effort,'not with a bad arm');b.hurts={}
 stamina=100;const m=gymYard.uses[2];reset_(m.x,m.z);run_(10);g.reach().run();pick(/Push/);run_(120);verify(effort&&effort.reps>0);joy.y=1;run_(5);joy.y=0;verify(!effort,'walking off ends it');stamina=100
})
// Lying down with the telephone, and getting up where one stood.
part_('bed',()=>{
 const g=game;if(S().active)g.story.abandon();const h=homes.of(S().who),q=h.r.spots.bed;verify(h.r.lie,'a place to lie');reset_(q.x,q.z);run_(30);const u=g.reach();verify(/Lie down/.test(u?.label||''),'the bed: '+u?.label);u.run();pick(/with the phone/);run_(60)
 verify(seated?.lie&&g.phone.open,'lying, telephone up');verify(hypot(avatar.x-h.r.lie.x,avatar.z-h.r.lie.z)<.01);g.phone.hide();run_(30);verify(seated?.lie,'still in bed');g.reach().run();run_(20);verify(!seated&&hypot(avatar.x-q.x,avatar.z-q.z)<.8,'up again beside the bed')
})
part_('goals',()=>{
 const g=game;if(S().active)g.story.abandon();reset_(-70,-45);S().hour=12;run_(200);while(g.talk)g.next();const k=S().body.best||={},r0=S().rel;verify(g.self.show(),'the page opens');const W=g.self.record().wants;verify(W.length>=3&&W.every(w=>w.of>0&&w.text),'wants');g.self.hide()
 const before=S().rep.town;S().body.walked=30000;S().paise=9000000;run_(260);const now=g.self.record().wants;verify(now.filter(w=>w.done).length>=(S().who==='ayaan'?2:1),'reached: '+now.map(w=>w.text));const rep=S().rep.town;verify(rep>before);S().paise=1000;run_(260);verify(g.self.record().wants.filter(w=>w.done).length===now.filter(w=>w.done).length&&S().rep.town===rep,'told once, and kept')
})
part_('plans',()=>{
 const g=game,H=g.handset,rows=id=>g.phone.phone_?0:H.plans(id),go_=(id,re)=>{const r=H.plans(id).find(r=>re.test(r.name));verify(r,'no plan '+re);r.run();return S().diary[S().diary.length-1]},set=()=>S().diary.filter(d=>d.state==='set').length
 if(S().active)g.story.abandon();g.phone.hide();reset_(-70,-45);S().diary.length=0;S().weather='clear';S().hour=10;S().rel.kabir=0;delete S().bonds.kabir;run_(90)
 const id='kabir';go_(id,/Dinner/);verify(!set(),'nobody dines with a stranger');S().rel[id]=14;S().weather='storm';go_(id,/Boating/);verify(!set(),'nobody rows in a storm');S().weather='clear';go_(id,/Boating/);verify(set()===1);go_(id,/Coffee/);verify(set()===1,'one plan at a time');S().diary.length=0
 // They come to dinner, eat, and remember it.
 for(const [re,kind] of [[/Dinner/,'dinner'],[/Visit/,'visit']]){S().diary.length=0;S().hour=12;const d=go_(id,re);verify(d&&d.kind===kind,'a plan: '+kind);S().day=d.day;S().hour=d.hour-.1;const at=g.where(d.place);travel(at.x+1,at.z);run_(240);const p=g.people.find(p=>p.id===id);verify(p.here&&dist(p,avatar)<9,kind+': '+id+' is there '+dist(p,avatar)+' '+d.place);g.phone.hide();travel(p.x+.9,p.z);run_(20);const u=g.reach();verify(u&&/Kabir/.test(u.label),'reach '+u?.label);const rel=S().rel[id];u.run();verify(g.talk,'they talk');while(g.talk&&!g.talk.choices)g.next();const n=g.talk.choices.findIndex(c=>/Dal|Stay/.test(c.label));verify(n>=0);S().paise=900000;while(g.talk.i<g.talk.lines.length-1)g.next();g.next(n);run_(500);while(g.talk)g.next();verify(d.state==='met'&&S().rel[id]>rel,'kept: '+d.state);S().bonds[id].day={}}
})
console.log('Life OK in '+(ticks/60|0)+' simulated seconds')
