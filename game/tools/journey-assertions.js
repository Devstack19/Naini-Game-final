// The town bus and the hire boats, used the way a player uses them. `part` runs one half: bus or boat.
const part=process.argv.find(a=>a==='bus'||a==='boat'),O=outings,clear_=()=>{for(const k in keys)keys[k]=0},wait=(s,f=()=>false)=>{for(let i=0;i<s*60;i++){if(f())return i/60;one()}return f()?s:-1}
const choose=re=>{const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'no choice '+re+' in '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));talkThrough(i)}
const label=()=>game.reach()?.label||'',fresh_=(hour=10,money=2000)=>{S().hour=hour;S().money=money;S().weather='clear';health=60;one()}
game.newGame();game.story.abandon();S().free=true;S().done.push('m01')
const stop=n=>O.stops.find(s=>s.id===n),pier=n=>O.piers.find(p=>p.id===n)
if(part!=='boat'){
 // One menu at a time: read to the end of what is said, then press the number of the choice.
 const end=()=>{for(let i=0;i<9&&game.talk&&!(game.talk.choices&&game.talk.i===game.talk.lines.length-1);i++)press('KeyE')},pick=re=>{end();const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'no choice '+re+' in '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));press('Digit'+(i+1))},shutUp=()=>{for(let i=0;i<9&&game.talk;i++){end();if(game.talk?.choices)press('Digit'+game.talk.choices.length)}}
 const due=(p,line)=>O.calls(p).find(c=>c.L.id===line).next.find(d=>!d.off),at=(n,hour)=>{travel(stop(n).pole.x,stop(n).pole.z);fresh_(hour)}
 // Every pole shows the hour of its next bus, at night the first one of the morning, in snow the reason.
 for(const s of O.stops){at(s.id,10.1);verify(/^Timetable  ·  .+ \d\d:\d\d, (on time|\d+ min late|cancelled)$/.test(label()),s.name+' timetable: '+label());verify(roadAt(s.pole.x,s.pole.z).gap>0,s.name+' pole stands clear of the road');verify(O.calls(s).length===(s.id==='flats'?2:1),s.name+' lines')}
 at('tallital',23);verify(/First bus/.test(label()),'no bus at night');S().hour=10;S().weather='snow';one();verify(/No buses/.test(label()),'none in snow');S().weather='clear'
 // The bus keeps its hour: nothing before it, then it comes by itself, waits, and goes without the player.
 S().day=1;at('tallital',9.1);{const d=due(stop('tallital'),'up');verify(d.at===10,'the ten o\'clock');wait((d.due-S().hour)*60-20);verify(!O.state.bus,'no bus before its time');const t=wait(75,()=>O.state.bus?.phase==='waiting');verify(t>=0,'the bus comes by itself');const off=(S().hour-d.due)*60;verify(off>-9&&off<45,'close to its hour, '+off.toFixed(0)+' min');verify(wait(32,()=>!O.state.bus)>0,'and leaves without the player');wait(6);verify(!O.state.bus||O.state.bus.slot.at>d.at,'and does not come twice')}
 const meet=(re=/^Board/)=>{const t=wait(130,()=>O.state.bus?.phase==='waiting');verify(t>=0,'the bus comes: '+JSON.stringify([S().hour,S().weather,O.state.bus?.phase,O.service.v,O.service.visible,O.calls(stop('tallital')).map(c=>c.next[0])]));const G=O.state.bus.G,q=O.state.bus.from;verify(hypot(G.position.x-q.x,G.position.z-q.z)<17,'stops at the pole')
  for(let i=0;i<900&&!re.test(label());i++){yaw=atan2(G.position.x-avatar.x,avatar.z-G.position.z);joy.y=1;one()}joy.y=0;verify(re.test(label()),'can reach the bus on foot: '+label());return t}
 // Waiting at the pole passes the time to just before it is due.
 const attend=(n,hour,re)=>{at(n,hour);const h=S().hour;press('KeyE');pick(re);wait(3);verify(S().hour>h+.05||O.state.bus,'time passes at the stop');return meet()}
 attend('tallital',11.2,/^Wait for the 12:00 to Sukha Tal/)
 // Somebody standing nearer than the bus is spoken to first, and the bus is still there a step away.
 {const p=game.people.find(p=>p.here&&p.id==='dev'),was=[p.x,p.z],me={...avatar},G=O.state.bus.G,side=o=>[G.position.x+cos(G.rotation.y)*o,G.position.z-sin(G.rotation.y)*o];[p.x,p.z]=side(4.2);avatar=point(...side(1.8));const near=label();avatar=point(...side(3.6));const far=label();[p.x,p.z]=was;avatar=me;one();verify(/^Board/.test(near)&&/^Talk to Dev/.test(far),'bus or Dev: '+near+' / '+far)}
 // Without the fare nobody boards. With it, it is taken once.
 S().money=5;press('KeyE');pick(/Lake View/);verify(!O.riding&&S().money===5,'no fare, no ride');S().money=500;press('KeyE');end();const said=game.talk.choices.find(c=>/Lake View/.test(c.label)).label,fare=+said.match(/₹(\d+)/)[1];pick(/Lake View/);verify(O.riding&&S().money===500-fare,'fare paid once')
 // On board: no jumping, shooting, leaving by the window or switching, and a save points at the stop ahead.
 const G=O.state.bus.G;verify(wait(20,()=>G.v>1)>=0,'the bus drives on');verify(dist(avatar,G.position)<.5&&!wet,'the player rides along');jump();shoot();press('KeyF');one();verify(O.riding&&!air&&game.switchTo('kabir')!=='','held in the seat');game.save()
 {const p=JSON.parse(JSON.stringify(S().player)),k=O.state.bus.t.stops[O.state.bus.at].kerb;verify(hypot(p.x-k[0],p.z-k[1])<.01&&!p.kind,'a save resumes at the next stop')}
 render();verify(hypot(cam.position.x-G.position.x,cam.position.z-G.position.z)<2.2,'the eye is in the bus');press('KeyV');render();verify(hypot(cam.position.x-G.position.x,cam.position.z-G.position.z)>2.5,'V looks from outside');press('KeyV')
 const rode=wait(260,()=>!O.riding);verify(rode>0&&hypot(avatar.x+159.96,avatar.z+673.25)<22,'set down at Lake View bend, at '+[avatar.x,avatar.z].map(v=>v.toFixed(0)));verify(!wet&&!obstacle(avatar.x,avatar.z,.2)&&roadAt(avatar.x,avatar.z).gap>-.2&&health>=60&&S().money===500-fare,'on the kerb, unhurt, charged once')
 console.log('Bus: rode '+rode.toFixed(0)+' s to Lake View bend')
 // Through the boat stand, where it halts and one may get down, a ticket for further on in hand.
 attend('boats',12.5,/to Sukha Tal/);press('KeyE');pick(/Sukha/);const halt=wait(200,()=>O.state.bus?.halt>0);verify(halt>0&&/^Get down at The Flats/.test(label()),'halts at The Flats: '+label());const go=wait(9,()=>O.riding&&!O.state.bus.halt&&O.service.v>1);verify(go>0,'and drives on');press('KeyE');verify(game.talking,'the conductor answers');pick(/off here/);verify(wait(30,()=>!O.riding)>=0&&!wet&&!O.state.bus,'let off on the way')
 // The other line, slept through to its last stop.
 attend('sukha',9.6,/to Tallital/);press('KeyE');pick(/Tallital/);wait(3);press('KeyE');pick(/Rest your eyes/);wait(3);verify(!O.riding&&hypot(avatar.x+66,avatar.z+31)<26,'woken at Tallital, at '+[avatar.x,avatar.z].map(v=>v.toFixed(0)));verify(!O.riding&&O.state.bus?.phase!=='letoff','the ride is over')
 // The ticket window: walk in under the roof, buy, get it back, buy again, ride on it for nothing more.
 const booth=O.stalls[0],shop=game.shops.find(p=>p.kind==='booking');at('tallital',10.1);wait(1);verify(booth.open&&shop,'the window is open');{let n=0;while(hypot(booth.front[0]-avatar.x,booth.front[1]-avatar.z)>.5&&n++<900){yaw=atan2(booth.front[0]-avatar.x,avatar.z-booth.front[1]);joy.y=1;one()}joy.y=0;verify(n<900,'the window can be reached on foot')}
 yaw=atan2(shop.x-avatar.x,avatar.z-shop.z);one();verify(label()==='Ticket window','at the window: '+label());S().money=300;press('KeyE');pick(/Mallital/);const T_=S().ticket;verify(T_?.to==='boats'&&S().money===300-T_.paid,'ticket paid');press('KeyE');pick(/Give it back/);verify(!S().ticket&&S().money===295,'five rupees kept');shutUp();press('KeyE');pick(/Lake View/);const cash=S().money;verify(S().ticket?.to==='bend','second ticket')
 for(const c of [0,1]){const u=game.reach&&O.uses.filter(q=>typeof q.label==='function'&&q.label(10)==='Sit down')[c];verify(u,'a free seat in the shelter');avatar=point(u.x,u.z);one();u.run({sit});verify(seated,'sits');sit(null)}
 attend('tallital',11.2,/to Sukha Tal/);S().money=cash;press('KeyE');pick(/Show the ticket to Lake View/);verify(O.riding&&!S().ticket&&S().money===cash,'the ticket is the fare')
 // The bus breaks down under the player: the price of the ticket back, feet on the ground.
 wait(5);O.service.userData.push={x:O.service.position.x,z:O.service.position.z,h:0,vx:0,vz:0,w:0};wait(1);verify(!O.riding&&S().money===cash+fare,'a crash returns the fare '+S().money);O.service.userData.push=null
 // Yesterday's ticket is only paper. Moving away lets the bus go.
 S().ticket={line:'up',from:'tallital',to:'bend',day:S().day-1,paid:20};attend('tallital',14.2,/to Sukha Tal/);press('KeyE');end();verify(!game.talk.choices.some(c=>/ticket/.test(c.label)),'an old ticket is not taken');shutUp();travel(300,300);one();verify(!O.state.bus&&!O.service.keep,'travel lets it go');S().ticket=null
 // No bus is sent to somebody at the wheel or in the middle of a mission.
 at('tallital',9.9);game.job('parcel');for(let i=0;i<9&&game.talk;i++)press('Digit1');if(S().active){travel(stop('tallital').pole.x,stop('tallital').pole.z);S().hour=9.95;wait(40);verify(!O.state.bus,'not during a job');game.story.abandon()}
}
if(part!=='bus'){
 for(const p of O.piers){
  // On foot from the bank, along the planks, without a swim.
  const [x,z]=[p.b.x-p.b.nx*3,p.b.z-p.b.nz*3];travel(x,z);fresh_();avatar=point(x,z);for(let i=0;i<600&&dist(avatar,p.end)>.6;i++){yaw=atan2(p.end.x-avatar.x,avatar.z-p.end.z);joy.y=.7;one();verify(!wet,p.name+' keeps feet dry')}joy.y=0;verify(dist(avatar,p.end)<=.6&&label()==='Hire a boat',p.name+' reached on foot: '+label())
 }
 const p=pier('tallital'),go=()=>{travel(p.end.x,p.end.z);one()}
 go();fresh_(20);verify(/06:00 to 18:00/.test(label()),'no boats after dark');fresh_(10);S().weather='storm';one();verify(/staying in/.test(label()),'no boats in a storm');fresh_(10,50);press('KeyE');choose(/yourself/);verify(!O.boating&&S().money===50,'no money, no boat');fresh_()
 press('KeyE');choose(/yourself/);verify(O.boating&&!wet&&S().money===2000-data.lake.price.self,'afloat, hire paid once');const b=()=>O.state.boat
 keys.KeyW=1;wait(12);verify(b().u>1.6&&b().u<4.5,'rows at '+b().u.toFixed(1)+' m/s');keys.KeyW=0;const u=b().u;wait(1);verify(b().u>.35*u,'she carries her way');wait(14);verify(abs(b().u)<.4,'and slows down')
 const h=b().h;keys.KeyD=1;wait(4);keys.KeyD=0;verify(delta(h,b().h)>.5,'right turns right');keys.KeyS=1;wait(4);keys.KeyS=0;verify(b().u<-.2,'backs water');jump();shoot();press('KeyF');one();verify(O.boating&&!air&&!wet,'stays in the boat')
 // Wind sets a resting boat down the lake, more of it further.
 const drift=(kind,s)=>{S().weather=kind;b().u=b().v=b().w=0;const x=b().x,z=b().z;wait(s);return hypot(b().x-x,b().z-z)};const calm=drift('mist',10),gale=drift('rain',10);verify(gale>calm*2.5&&gale<12,'drift '+calm.toFixed(2)+' and '+gale.toFixed(2)+' m');S().weather='clear'
 game.save();{const q=S().player,e=O.anchor();verify(hypot(q.x-e.x,q.z-e.z)<.01,'a save resumes on a pier')}
 // Shove her into every bank within reach: never ashore, never stuck.
 for(let k=0;k<6;k++){const a=k*TAU/6;b().h=a;b().u=0;keys.KeyW=1;wait(26,()=>{verify(inside(b().x,b().z),'the boat stays on the water');return false});keys.KeyW=0;keys.KeyD=1;const h0=b().h;let sum=0,last=h0;wait(6,()=>{sum+=delta(last,b().h);last=b().h;return false});keys.KeyD=0;verify(sum>.5,'turns away from the bank, '+sum.toFixed(2))}
 const steer=(q,limit)=>{const t=wait(limit,()=>{const s=b(),d=hypot(q.out.x-s.x,q.out.z-s.z),e=delta(s.h,atan2(q.out.x-s.x,s.z-q.out.z));keys.KeyA=e<-.12?1:0;keys.KeyD=e>.12?1:0;keys.KeyW=d>7&&abs(e)<1?1:0;return /^Tie up/.test(label())&&d<6});clear_();verify(t>=0,'reaches '+q.name+', left at '+[b().x,b().z].map(v=>v.toFixed(0)));return t}
 // Across to the other side while the weather breaks, and half the hire comes back.
 S().hour=10;const cross=steer(pier('bend'),420);S().weather='storm';one();const cash=S().money;press('KeyE');verify(!O.boating&&!wet&&dist(avatar,pier('bend').end)<.5,'ashore on the pier');verify(S().money===cash+data.lake.price.self/2,'half the hire back');S().weather='clear'
 press('KeyE');choose(/boatman/);verify(O.boating&&O.state.boat.crew,'the boatman comes along');keys.KeyW=1;wait(10);const fast=b().u;keys.KeyW=0;verify(fast>1.8,'he rows at '+fast.toFixed(1));S().hour=11;const back=steer(pier('bend'),120);press('KeyE');verify(!O.boating,'and ties up')
 // The game moving the player ends the hire quietly.
 go();fresh_();press('KeyE');choose(/yourself/);wait(1);travel(-71,-43);one();verify(!O.boating&&!wet&&!O.hull.visible,'travel ends the hire')
 console.log('Boat: Tallital to Lake View in '+cross.toFixed(0)+' s, boatman back in '+back.toFixed(0)+' s, drift '+calm.toFixed(2)+' and '+gale.toFixed(2)+' m in 10 s')
}
console.log('Journeys OK in '+(ticks/60|0)+' simulated seconds')
