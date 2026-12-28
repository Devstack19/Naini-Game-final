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
 {const A=H.atms()[0];travel(A.x+Math.sin(A.a)*.9,A.z-Math.cos(A.a)*.9);run_(30);verify(/cash machine/.test(g.reach()?.label||''),'a machine by the bus stand: '+g.reach()?.label);const b=S().bank,c=S().paise;g.act();pick(/Take out ₹1,000/);verify(S().bank===b-100000&&S().paise===c+100000);pick(/Pay cash in/);pick(/Pay in ₹500/);verify(S().bank===b-50000&&S().paise===c+50000);pick(/Last five/);pick(/Take the card/)}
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
console.log('Life OK in '+(ticks/60|0)+' simulated seconds')
