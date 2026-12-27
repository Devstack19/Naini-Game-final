// The town bus and the hire boats, used the way a player uses them. `part` runs one half: bus or boat.
const part=process.argv.find(a=>a==='bus'||a==='boat'),O=outings,clear_=()=>{for(const k in keys)keys[k]=0},wait=(s,f=()=>false)=>{for(let i=0;i<s*60;i++){if(f())return i/60;one()}return f()?s:-1}
const choose=re=>{const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'no choice '+re+' in '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));talkThrough(i)}
const label=()=>game.reach()?.label||'',fresh_=(hour=10,money=2000)=>{S().hour=hour;S().money=money;S().weather='clear';health=60;one()}
game.newGame();game.story.abandon();S().free=true;S().done.push('m01')
const stop=n=>O.stops.find(s=>s.id===n),pier=n=>O.piers.find(p=>p.id===n)
if(part!=='boat'){
 for(const s of O.stops){travel(s.pole.x,s.pole.z);fresh_();verify(/^Catch a bus/.test(label()),s.name+' offers the bus: '+label());verify(roadAt(s.pole.x,s.pole.z).gap>0,s.name+' pole stands clear of the road')}
 travel(stop('tallital').pole.x,stop('tallital').pole.z);fresh_(23);verify(/First bus/.test(label()),'no bus at night');fresh_()
 const call=re=>{press('KeyE');choose(re);verify(O.state.bus?.phase==='coming','bus called')}
 const meet=()=>{const t=wait(110,()=>O.state.bus?.phase!=='coming');verify(O.state.bus?.phase==='waiting','the bus comes, got '+O.state.bus?.phase+' '+$('toast').textContent);const G=O.state.bus.G,q=O.state.bus.t.from;verify(hypot(G.position.x-q.x,G.position.z-q.z)<17,'stops at the pole');
  for(let i=0;i<900&&!/^Board/.test(label());i++){yaw=atan2(G.position.x-avatar.x,avatar.z-G.position.z);joy.y=1;one()}joy.y=0;verify(/^Board/.test(label()),'can reach the bus on foot');return t}
 // Without the fare nobody boards. With it, it is taken once.
 call(/Lake View/);const came=meet();S().money=5;press('KeyE');verify(!O.riding&&S().money===5,'no fare, no ride');S().money=500;const fare=O.state.bus.fare;press('KeyE');verify(O.riding&&S().money===500-fare,'fare paid once')
 // On board: no jumping, shooting, leaving by the window or switching, and a save points at the stop ahead.
 const G=O.state.bus.G;wait(8);verify(G.v>1,'the bus drives on');verify(dist(avatar,G.position)<.5&&!wet,'the player rides along');jump();shoot();press('KeyF');one();verify(O.riding&&!air&&game.switchTo('kabir')!=='','held in the seat');game.save()
 {const p=JSON.parse(JSON.stringify(S().player)),k=O.state.bus.t.to.kerb;verify(hypot(p.x-k[0],p.z-k[1])<.01&&!p.kind,'a save resumes at the next stop')}
 // Paint the window view, then the outside one.
 render();verify(hypot(cam.position.x-G.position.x,cam.position.z-G.position.z)<2.2,'the eye is in the bus');press('KeyV');render();verify(hypot(cam.position.x-G.position.x,cam.position.z-G.position.z)>2.5,'V looks from outside');press('KeyV')
 const rode=wait(260,()=>!O.riding);verify(rode>0&&hypot(avatar.x+159.96,avatar.z+673.25)<22,'set down at Lake View bend, at '+[avatar.x,avatar.z].map(v=>v.toFixed(0)));verify(!wet&&!obstacle(avatar.x,avatar.z,.2)&&roadAt(avatar.x,avatar.z).gap>-.2&&health===60&&S().money===500-fare,'on the kerb, unhurt, charged once')
 console.log('Bus: came in '+came.toFixed(0)+' s, rode '+rode.toFixed(0)+' s to '+$('place').textContent)
 // Off early.
 travel(stop('bend').pole.x,stop('bend').pole.z);fresh_();call(/The Flats/);meet();press('KeyE');wait(12);press('KeyE');verify(game.talking,'the conductor answers');choose(/off here/);const off=wait(30,()=>!O.riding);verify(off>=0&&!wet&&!O.state.bus,'let off on the way');verify(hypot(avatar.x+1015,avatar.z+1239)>200,'before the stop')
 // A nap to the end, whatever the traffic.
 travel(stop('flats').pole.x,stop('flats').pole.z);fresh_();call(/Sukha/);meet();press('KeyE');wait(3);press('KeyE');choose(/Rest your eyes/);wait(3);verify(!O.riding&&hypot(avatar.x+1864.9,avatar.z+1332.6)<26,'woken at Sukha Tal');verify(!O.state.bus&&!O.service.keep,'the bus goes free')
 // The bus breaks down under the player: fare back, feet on the ground.
 travel(stop('tallital').pole.x,stop('tallital').pole.z);fresh_();call(/Lake View/);meet();const had=S().money;press('KeyE');wait(5);O.service.userData.push={x:O.service.position.x,z:O.service.position.z,h:0,vx:0,vz:0,w:0};wait(1);verify(!O.riding&&S().money===had,'a crash returns the fare');O.service.userData.push=null
 // Walking off, and being moved by the game, both let the bus go.
 travel(stop('tallital').pole.x,stop('tallital').pole.z);fresh_();wait(2);call(/Lake View/);travel(300,300);one();verify(!O.state.bus&&!O.service.keep,'travel cancels the wait')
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
