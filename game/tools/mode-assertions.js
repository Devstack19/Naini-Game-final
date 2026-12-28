// The other ways to spend time: none of them may touch the saved game.
game.newGame();game.story.abandon();S_().free=true;S_().done.push('m01');S_().money=777;S_().hour=11;reset_(-71,-43);game.save()
const kept=localStorage['naini.save'];let left=0;globalThis.location={reload(){left++}};game.world.reload=()=>{left++}
document.body.dataset??={}
// Officers who come up on a stopped car from behind, from the front or past a bus go round to its doors and make the arrest.
part_('police',()=>{for(const [name,al,lat] of [['behind',4,0],['in front',-5,0],['beyond a bus',-13,.3]]){
 reset_(-30,-5);const v=vehicles[0],q=game.net.snap(-30,-5,'car'),e=roadAt(q.x,q.z).segment,k=atan2(e.b[0]-e.a[0],e.a[1]-e.b[1]);v.position.set(q.x,floorY(q.x,q.z),q.z);v.rotation.y=-k;v.visible=true;travel(q.x,q.z);mountUp(v);speed=0;for(const g of traffic)g.visible=false
 const at=(f,o)=>[q.x+sin(k)*f+cos(k)*o,q.z-cos(k)*f+sin(k)*o];let bus=null;if(name==='beyond a bus'){bus=vehicles[1];const [x,z]=at(7,0);bus.position.set(x,floorY(x,z),z);bus.rotation.y=-k;bus.userData.half=[1.2,3.85];bus.visible=true}
 law.reset();law.state.busted=0;law.raise(1);law.state.last={x:q.x,z:q.z};one();const p=law.force.find(p=>p.on&&p.duty==='chase')||law.force[0];p.on=true;p.beat=null;p.duty='chase';p.hp=100;for(const o of law.force)if(o!==p)o.on=false;{const [x,z]=at(-al,lat);town.put(p,x,z,k)}
 let t=0,took=false,was=S_().record.arrests;for(;t<60*14&&!took;t++){for(const o of law.force)if(o!==p)o.on=false;for(const g of traffic)g.visible=false;speed=0;one();took=S_().record.arrests>was}
 if(bus)delete bus.userData.half;verify(took,'arrested from '+name+', officer '+dist(p,v.position).toFixed(1)+' m off');hush();law.reset()}})
part_('keys',()=>{
 const k=keymap({});verify(k.bind('KeyE','KeyF')&&k.read('KeyF')==='KeyE'&&k.read('KeyE')==='','moved');verify(k.bind('KeyM','KeyF')&&k.at('KeyE')==='KeyM'&&k.read('KeyM')==='KeyE','two actions swap');verify(!k.bind('KeyE','Escape')&&!k.bind('KeyE','Digit1'),'fixed keys stay');k.reset();verify(k.read('KeyE')==='KeyE','as it was')
 settings.keys.bind('KeyP','KeyO');press('KeyO');verify(game.phone.open,'the new key opens the phone');press('KeyP');verify(game.phone.open,'the old one does nothing');press('KeyO');verify(!game.phone.open,'and shuts it');settings.keys.reset();settings.opt.holdrun=true;press('ShiftLeft');verify(keys.ShiftLeft===1,'sprint stays on');press('ShiftLeft');verify(!keys.ShiftLeft,'and goes off');settings.opt.holdrun=false
})
part_('tour',()=>{
 const before_=localStorage['naini.save'];sessions.start('tour');const mine=localStorage['naini.save'];verify(localStorage['naini.resume']==='1','comes back to the same game')
 verify(sessions.mode==='tour'&&sessions.rows.length>5,'a panel');const first={...avatar};verify(sessions.press(/Next place/),'next');wait(.5);verify(dist(first,avatar)>40,'somewhere else');for(let i=0;i<GUIDE.length;i++){sessions.press(/Next place/);wait(.1);verify(!inside(avatar.x,avatar.z)&&!obstacle(avatar.x,avatar.z,.3),'stands free at '+GUIDE[i].id+' '+[avatar.x,avatar.z]);const g=sessions.rows}
 sessions.press(/Light and weather/);sessions.press(/^Night/);sessions.press(/^Snow/);verify(S_().hour===21&&S_().weather==='snow','sky follows');sessions.press(/Back/);const h=health;immunity=0;hurt(40);verify(health===h,'nobody is hurt on a visit');law.crime('shots',5);verify(!law.stars,'no police')
 sessions.press(/Guide me/);wait(1);for(let i=0;i<17*60;i++){frameTime=1/60;sessions.update(1/60);if(i%30===0)render()}verify(shot&&shot.p.every(Number.isFinite),'the guide has a camera');S_().money=5;game.save();verify(localStorage['naini.save']===mine,'the visit did not write');sessions.press(/^Leave/);verify(left===1,'goes back')
})
part_('drive',()=>{
 sessions.start('drive');const mine=localStorage['naini.save'];sessions.press(/^Light/);sessions.press(/^Clear/);sessions.press(/^Back/)
 const pedal=(v,f,limit=40)=>{for(let i=0;i<limit*60;i++){fire.y=typeof v==='function'?v():v;one();sessions.update(1/60);if(f())return i/60}return -1}
 sessions.press(/Emergency stop/);verify(ride&&sessions.exercise.id==='stop','at the wheel');let t=pedal(()=>sessions.exercise?.phase?-1:1,()=>!sessions.exercise);fire.y=0;verify(t>0&&sessions.page==='result','stops: '+t+' '+sessions.page);const b=JSON.parse(localStorage['naini.drive']),k=Object.keys(b)[0];console.log('   '+k+' '+b[k]+' m');verify(b[k]>4&&b[k]<20,'a plausible distance '+b[k])
 sessions.press(/Choose another/);sessions.press(/Hill start/);verify(ride&&sessions.exercise.id==='hill','on the hill');t=pedal(.7,()=>!sessions.exercise);fire.y=0;verify(t>0,'climbs away '+t);console.log('   rolled back '+JSON.parse(localStorage['naini.drive'])['hill.sedan']+' m')
 sessions.press(/Choose another/);sessions.goal={...GUIDE[0],name:'Test corner',...(()=>{const n=game.net.nodes,near=game.net.edges.filter(e=>e.w>2.5&&game.net.main.car.has(e.a)).map(e=>n[e.a]).map(p=>({p,d:hypot(p.x-hub.x,p.z-hub.z)})).filter(q=>q.d>170&&q.d<320).sort((a,b)=>a.d-b.d)[0].p;return {x:near.x,z:near.z}})()};sessions.press(/Drive to a place/);verify(sessions.trip?.plan>20,'a route');const inner=one;one=()=>{inner();sessions.update(1/60)};for(const v of vehicles.slice(0,2))if(v!==ride)park(v,v.userData.bike?6:4,50,0);/* the player's own taxi may have been knocked into the junction, and the bot cannot thread past it */travelTo(()=>!sessions.exercise||!waypoint||dist(avatar,waypoint)<14,'route drive',200);for(let i=0;i<400&&sessions.exercise;i++){fire.y=speed>.4?-1:0;one()}one=inner;fire.y=0;verify(sessions.page==='result'&&sessions.trip.m>100,'arrives with a summary '+JSON.stringify(sessions.trip));verify(localStorage['naini.save']===mine,'the save did not change')
})
part_('map',()=>{
 for(const [text,want] of [['willow',/Willow Cafe/],['naina devi',/Naina Devi/],['torch',/./],['bus stop',/bus stop/i],['shah mot',/Shah Motor/],['HOTEL mall',/Mall Crescent/]]){const f=atlas.find(text);verify(f.length&&want.test(f[0].name),text+' finds '+f[0]?.name)}verify(atlas.find('zzzz').length===0,'nothing found is nothing');S_().hour=3;const c=atlas.all().find(o=>/Willow/.test(o.name));verify(c.opens>3,'closed at three')
 const q={x:-300,z:-790};verify(atlas.pin(q,'My corner')&&S_().marks.length===1&&atlas.find('my corner')[0].pin,'saved');verify(!atlas.pin(q,'x')&&!S_().marks.length,'forgotten');verify(/On foot \d+ min/.test(atlas.trip(q)),atlas.trip(q));S_().hour=11
})
part_('radio',()=>{
 for(const st of STATIONS){let notes=0;for(let i=0;i<256;i++){const a=bar(st,i),b=bar(st,i);verify(JSON.stringify(a)===JSON.stringify(b),'one programme for all');for(const q of a){verify(q.f>28&&q.f<100&&q.g<.6,'in range '+JSON.stringify(q));if(q.v==='lead')notes++}}verify(notes>40&&notes<190,st.name+' has a tune '+notes)}
 press('KeyN');verify(radio.station?.id==='lake','first station');let said=new Set();for(let i=0;i<60*200;i++){radio.update(1/60,{can:true});said.add(told())}verify(said.size>=4&&[...said].some(t=>/Binita: .*over the lake/.test(t)),'the host speaks of the real weather');press('KeyN');press('KeyN');press('KeyN');verify(!radio.station,'off again')
})
// Leaving the film camera reloads the page, so nothing may follow it here.
part_('film',()=>{
 sessions.start('film');const mine=localStorage['naini.save'],F=sessions.film,at={...avatar};onkeydown({code:'KeyW',preventDefault(){}});for(let i=0;i<120;i++){one();sessions.shot(1/60,filmInput())}onkeyup({code:'KeyW'});verify(hypot(avatar.x-at.x,avatar.z-at.z)<.2,'the person stays put');verify(hypot(F.c.p[0]-at.x,F.c.p[2]-at.z)>4,'the camera flies')
 for(let i=0;i<60*40;i++)sessions.shot(1/60,{x:1,y:1,up:-1,fast:1});verify(hypot(F.c.p[0]-at.x,F.c.p[2]-at.z)<151&&F.c.p[1]>=floorY(F.c.p[0],F.c.p[2])+.34,'stays near and above ground')
 F.keys.length=0;for(const p of [[0,0],[6,2],[12,-3]]){F.c.p=[at.x+p[0],floorY(at.x,at.z)+3,at.z+p[1]];sessions.press(/Set a key/)}verify(F.keys.length===3,'three keys');sessions.press(/^Play/);let n=0,last=null,jump=0;while(F.playing&&n++<1200){const q=sessions.shot(1/60,{});if(last)jump=max(jump,hypot(q.p[0]-last[0],q.p[2]-last[2]));last=[...q.p]}verify(!F.playing&&n>400&&jump<.25,'plays smoothly '+[n,jump.toFixed(3)])
 sessions.press(/Blur/);sessions.press(/Blur/);verify(sessions.shot(1/60,{}).iris>0,'opens the iris');S_().hour=3;game.save();verify(localStorage['naini.save']===mine,'nothing written')
})
console.log('Modes OK')
