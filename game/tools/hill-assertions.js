// Ropeway stations, the Snow View terrace and the zoo, used on foot.
screen='hud';game.newGame();game.story.abandon();S().weather='clear';S().money=5000;S().hour=11
const walk=(to,label,limit=20,near_=.45,pace=.8)=>{let n=0;while(hypot(to[0]-avatar.x,to[1]-avatar.z)>near_){verify(n++<limit*60,label+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+to.map(v=>v.toFixed(1))+' by '+JSON.stringify(obstacle(avatar.x+sin(yaw)*.3,avatar.z-cos(yaw)*.3,.3)?.p));yaw=atan2(to[0]-avatar.x,avatar.z-to[1]);joy.y=pace;one()}joy.y=0;one()}
const act_=label=>{const r=game.reach();verify(r?.label===label,'expected '+label+', got '+r?.label);press('KeyE');one()},prompt=label=>{const r=game.reach();verify((r?.label??null)===label,'expected '+label+', got '+r?.label)}
const seconds=n=>{for(let i=0;i<n*60;i++)one()},follow_=(nodes,label)=>{for(const p of nodes)walk([p.x,p.z],label,15,.6,1)}
const {ends,trail,walk:route,pens,beasts}=upland
// The cabins clear every slope and mapped roof on the line.
for(let t=0;t<=1;t+=.002){const q=cableway.along(t);verify(t<.02||t>.98||q.y-3.1>ground(q.x,q.z)+2,'cabin over the ground at '+t.toFixed(2))}
// Up the steps to each platform. Nobody can walk through the walls below it.
for(const [i,e] of ends.entries()){
 const out=[e.foot.x+(e.foot.x-e.gate.x)*.12,e.foot.z+(e.foot.z-e.gate.z)*.12];avatar=safe(...out,false);walk([e.foot.x,e.foot.z],'station steps '+i)
 const s=rope.decks[i],inward=s.at(i?-2.2:-2.6,i?2.4:-1.2);walk(inward,'top of the steps '+i,20,.35);verify(abs(floorY(avatar.x,avatar.z)-e.deck)<.01,'on the platform');walk([e.gate.x,e.gate.z],'boarding edge '+i,20,.5)
 verify(floorY(avatar.x,avatar.z)-ground(avatar.x,avatar.z)>2,'platform is raised')
 for(const k of [-1,1]){const edge=s.at(k*2.8,-2.6);avatar=point(...edge);yaw=atan2(k*cos(s.a),k*sin(s.a));joy.y=1;for(let n=0;n<90;n++)one();joy.y=0;verify(floorY(avatar.x,avatar.z)===e.deck,'railing holds at station '+i+' side '+k)}
}
// Ride up and down, and find it shut at night.
for(const i of [0,1]){
 S().hour=11;avatar=point(ends[i].gate.x,ends[i].gate.z);one();const m=S().money;act_('Take the ropeway  ₹150');verify(cable&&S().money===m-150,'boarded at '+i);let n=0,gap=1e9
 while(cable&&n++<9000){one();const q=cableway.along(cable?cable.from?1-cable.t:cable.t:0);gap=min(gap,q.y)}
 verify(!cable&&dist(avatar,ends[1-i].gate)<1.5&&abs(floorY(avatar.x,avatar.z)-ends[1-i].deck)<.01&&!air,'arrives on the platform at '+(1-i));verify(!cableway.ride,'cabin released')
}
S().hour=21;avatar=point(ends[0].gate.x,ends[0].gate.z);one();{const m=S().money;act_('The ropeway starts at 08:00');verify(!cable&&S().money===m,'closed at night');changeRide();verify(!cable&&S().money===m,'closed at night by the ride button')}
console.log('  Ropeway: both platforms climbed, ridden both ways, shut at night')
// From the upper station to the terrace and the telescope.
S().hour=9;avatar=point(ends[1].foot.x,ends[1].foot.z);let mark=ticks;follow_(trail,'trail to Snow View');verify(abs(floorY(avatar.x,avatar.z)-upland.level)<.4,'reaches the terrace')
walk([-215,-1695],'terrace');walk([-206,-1698],'terrace');walk([-205.6,-1700.8],'viewpoint path');walk([-201.2,-1708.5],'viewpoint');console.log('  Trail to the terrace walked in '+((ticks-mark)/60|0)+' s')
{const u=upland.uses.find(u=>u.scope);avatar=safe(u.x,u.z,false);one();const m=S().money;S().weather='cloudy';act_('Use the telescope  ₹20');verify(S().money===m&&scope<=0,'no charge in cloud');S().weather='clear';act_('Use the telescope  ₹20');verify(S().money===m-20&&scope>7,'telescope');for(let i=0;i<120;i++){one();render()}verify(cam.fov<15,'view narrows to '+cam.fov);seconds(8);for(let i=0;i<120;i++)render();verify(abs(cam.fov-55)<.1,'view returns');seconds(4);verify(upland.range.visible&&upland.range.material.opacity>.5,'peaks show in clear weather');S().weather='mist';seconds(8);verify(!upland.range.visible,'peaks hide in mist');S().weather='clear'}
// Zoo: shut before ten, a ticket opens the gate, and a late visitor can leave.
const G=[375.2,-90.05],inside_=()=>upland.within(avatar.x,avatar.z),push=()=>{yaw=PI/2;joy.y=1;for(let n=0;n<120;n++)one();joy.y=0;one()}
S().hour=9;avatar=point(...G);one();prompt('The zoo opens at 10:00');push();verify(!inside_(),'shut before ten')
S().hour=11;avatar=point(...G);one();prompt('Buy a ticket at the window');push();verify(!inside_(),'no entry without a ticket')
{const t=game.shops.find(s=>s.id==='z_ticket');avatar=point(...t.room.front);one();act_('Buy a zoo ticket');talkThrough(0);one();verify(upland.state.admitted,'ticket');avatar=point(...G);one();prompt(null);push();verify(inside_(),'ticket opens the gate')}
mark=ticks;S().hour=11;avatar=point(381,-94);one();follow_(route.filter(p=>p.x>381),'zoo path');console.log('  Zoo path walked, '+((ticks-mark)/60|0)+' s, '+pens.length+' enclosures, '+beasts.length+' animals')
// Animals keep to their enclosures, come to the front at feeding time and sleep indoors.
const within_=()=>beasts.every(b=>{const p=pens.find(p=>p.id===b.pen);return hypot(b.x-p.x,b.z-p.z)<p.r-.9})
avatar=point(450,-92.2);for(let n=0;n<40;n++){seconds(1);verify(within_(),'animals stay in')}verify(beasts.some(b=>b.stride>2)&&beasts.every(b=>!b.inside),'animals walk about')
for(const p of pens){const u=upland.uses.find(u=>u.pen===p.id);S().hour=11;avatar=safe(u.x,u.z,false);one();verify(game.reach()?.label==='Read about the '+p.name,p.id+' board '+game.reach()?.label);yaw=atan2(p.x-avatar.x,avatar.z-p.z);joy.y=1;for(let n=0;n<150;n++)one();joy.y=0;verify(hypot(avatar.x-p.x,avatar.z-p.z)>p.r,'cannot enter '+p.id)}
avatar=point(450,-92.2);S().hour=15.1;for(let n=0;n<16;n++){seconds(1);S().hour=15.1;verify(within_(),'animals stay in at feeding')}verify(beasts.filter(b=>hypot(b.x-b.trough[0],b.z-b.trough[1])<.6).length>=beasts.length-3,'fed '+beasts.filter(b=>hypot(b.x-b.trough[0],b.z-b.trough[1])<.6).length)
S().hour=17.2;seconds(25);verify(beasts.every(b=>b.inside&&!b.g.visible),'animals indoors, still out: '+beasts.filter(b=>!b.inside).map(b=>b.pen))
avatar=point(380.6,-93);one();walk([379,-90.6],'to the gate');walk([374,-90],'out of the gate');seconds(.2);yaw=PI/2;joy.y=1;for(let n=0;n<120;n++)one();joy.y=0;verify(!inside_(),'gate closes behind a late visitor');prompt('The zoo opens at 10:00')
S().hour=11;avatar=point(...G);one();prompt('Buy a ticket at the window')
console.log('  Zoo: gate, ticket, feeding and closing time work');console.log('Hill OK in '+(ticks/60|0)+' simulated seconds')
