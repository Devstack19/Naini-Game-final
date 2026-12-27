// Raj Bhavan gate and gardens, a full golf round and the four school yards, used on foot.
screen='hud';game.newGame();game.story.abandon();S().weather='clear';S().money=5000;S().hour=11
const walk=(to,label,limit=20,near_=.45,pace=.8)=>{let n=0;while(hypot(to[0]-avatar.x,to[1]-avatar.z)>near_){verify(n++<limit*60,label+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+to.map(v=>v.toFixed(1))+' by '+JSON.stringify(obstacle(avatar.x+sin(yaw)*.3,avatar.z-cos(yaw)*.3,.3)?.p));yaw=atan2(to[0]-avatar.x,avatar.z-to[1]);joy.y=pace;one()}joy.y=0;one()}
const act_=label=>{const r=game.reach();verify(label instanceof RegExp?label.test(r?.label):r?.label===label,'expected '+label+', got '+r?.label);press('KeyE');one()}
const seconds=n=>{for(let i=0;i<n*60;i++)one()},hold=(a,n)=>{yaw=a;joy.y=1;for(let i=0;i<n*60;i++)one();joy.y=0;one()}
// Through an open gate, stepping round a car that has stopped in it.
const through=(x,label)=>{let way=[],was=null,n=0;while(abs(avatar.x-x)>.6){verify(n++<60*12,label+' stuck');if(n%30===0){if(was&&dist(was,avatar)<.3)way=detour({x,z:G.z},.3,81,.4);was={...avatar}}while(way.length&&dist(way[0],avatar)<.35)way.shift();const q=way[0]||{x,z:G.z};yaw=atan2(q.x-avatar.x,avatar.z-q.z);joy.y=1;one()}joy.y=0;one()}
const {links:round_,yards,tour,bounds:edge_}=grounds,G=grounds.gateAt,only=process.argv[process.argv.indexOf('estate')+1]
if(!only||only==='raj'){
 // Gate: shut at night, open by day, and it lets a late visitor out.
 S().hour=20;avatar=point(G.x+7,G.z);seconds(2);hold(-PI/2,3);verify(!grounds.inside(avatar.x,avatar.z)&&!grounds.open,'shut at night');avatar=point(grounds.guards[1].x+1,grounds.guards[1].z);one();act_('Speak to the guard')
 S().hour=11;avatar=point(G.x+7,G.z);seconds(1);through(G.x-8,'in by day');verify(grounds.inside(avatar.x,avatar.z)&&grounds.open,'open by day')
 S().hour=19;seconds(1);through(G.x+7,'late visitor');verify(!grounds.inside(avatar.x,avatar.z),'a late visitor can leave');seconds(2);hold(-PI/2,3);verify(!grounds.inside(avatar.x,avatar.z),'and the gate shuts behind them')
 // The boundary holds all the way round.
 S().hour=20;let leaks=[];for(let i=1;i<edge_.length;i++){const [a,b]=edge_[i-1],[c,d]=edge_[i],l=hypot(c-a,d-b);for(let k=1;k<l;k+=6){const x=mix(a,c,k/l),z=mix(b,d,k/l);if(!obstacle(x,z,.29))leaks.push([x|0,z|0])}}verify(!leaks.length,'gaps in the boundary at '+JSON.stringify(leaks))
 // Garden walk, fountain, boards and flag.
 S().hour=11;avatar=point(tour[0].x,tour[0].z);one();const mark=ticks;for(const p of tour)walk([p.x,p.z],'garden walk',20,.6,1);console.log('  Garden walk '+((ticks-mark)/60|0)+' s')
 for(const u of grounds.uses.filter(u=>u.board===true)){avatar=safe(u.x,u.z,false);one();act_('Read the board')}
 for(const u of grounds.uses.filter(u=>u.seat)){avatar=safe(u.x,u.z,false);one();const h=S().hour;act_(u.label);verify(S().hour>h+.4,'half an hour passes');S().hour=11}
 avatar=point(-750,649);hold(0,3);verify(hypot(avatar.x+750,avatar.z-640)>2.8,'cannot walk through the fountain')
 avatar=point(-712,592);S().hour=12;seconds(12);verify(grounds.flag.visible&&grounds.flag.position.y>grounds.flagBase+12,'flag flies by day');S().hour=18.1;seconds(12);verify(!grounds.flag.visible,'flag is down after sunset');S().hour=11;seconds(1)
 verify(grounds.folk.some(f=>f.g.visible),'visitors in the garden')
 // A car can use the drive by day and on a job at night.
 for(const [h,job] of [[11,false],[22,true]]){S().hour=h;ride=vehicles[0];avatar=point(-628,574);heading=yaw=-PI/2;speed=0;park(ride,avatar.x,avatar.z,heading);if(job)S().active={id:'m01',step:0};seconds(1);fire.y=.4;let n=0;while(avatar.x>-650&&n++<1800){heading=-PI/2;const keep=S().active;step(1/60)}fire.y=0;verify(avatar.x<=-650,'car through the gate at '+h+', reached '+avatar.x.toFixed(1));ride=null;S().active=null;speed=0}
 console.log('  Raj Bhavan: gate, boundary, walk, boards, benches and flag work')
}
if(!only||only==='golf'){
 S().hour=9;const hut=game.shops.find(s=>s.id==='g_starter');avatar=point(...hut.room.front);one();const m=S().money;act_('Book a round of golf');talkThrough(0);one();verify(round_.play.on&&S().money===m-200,'round booked')
 const mark=ticks,ball=round_.ball;let guard=0
 while(round_.play.on){
  verify(guard++<70,'round never ends');const i=round_.play.hole,pin=round_.holes[i].pin,strokes=round_.play.strokes
  avatar=safe(ball.x+.6,ball.z+.6,false);verify(dist(avatar,ball)<1.7,'can reach the ball at '+[ball.x,ball.z].map(v=>v.toFixed(1)));yaw=atan2(pin[0]-ball.x,ball.z-pin[1]);one();render()
  verify(hypot(pin[0]-ball.x,pin[1]-ball.z)<2.5||game.lead()?.next.x===pin[0],'arrow points to the flag');act_(/^Play the /);let n=0;while(round_.play.meter<round_.play.mark&&n++<200)one();act_('Swing');n=0
  while((ball.mode==='air'||ball.mode==='roll')&&n++<2000)one();verify(n<2000,'the ball stops');verify(!round_.play.on||round_.play.hole>i||round_.play.strokes>strokes,'stroke counted')
 }
 console.log('  Round: '+round_.play.card.join(' ')+' = '+round_.play.total+' in '+((ticks-mark)/60|0)+' s of play');verify(round_.play.card.length===6&&round_.play.card.every(n=>n<10),'every hole finished')
 // Out of bounds costs a stroke, moving cancels a swing, a mission keeps the hut shut, leaving ends the round.
 round_.start();avatar=point(ball.x+.6,ball.z);yaw=PI/2;one();act_(/^Play the /);while(round_.play.meter<.95)one();act_('Swing');let n=0;while(ball.mode!=='rest'&&n++<2000)one();verify(round_.play.strokes===2&&hypot(ball.x-round_.holes[0].tee[0],ball.z-round_.holes[0].tee[1])<.01,'out of bounds: '+round_.play.strokes)
 one();act_(/^Play the /);joy.y=.5;one();one();joy.y=0;verify(round_.play.meter==null,'walking off cancels the swing')
 avatar=point(-71,-43);one();one();verify(!round_.play.on,'leaving ends the round')
 S().active={id:'m01',step:0,at:0};avatar=point(...hut.room.front);one();const was=S().money;S().active=null
 for(let i=0;i<round_.path.length;i++)verify(!obstacle(round_.path[i].x,round_.path[i].z,.3),'golfers walk clear at '+i);verify(S().money===was,'no charge')
 console.log('  Golf rules hold')
}
if(!only||only==='schools'){
 for(const y of yards){
  S().hour=11;avatar=safe(...y.road.slice(0,2),false);for(const p of y.path)walk([p.x,p.z],y.id+' path',15,.6,.8);walk([y.x,y.z],y.id+' yard',20,.8);verify(abs(floorY(avatar.x,avatar.z)-y.level)<.02,y.id+' yard is level')
  // Nobody falls off the raised sides, though the uphill side is open ground.
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const side=v?y.W*.3:0,at_=y.at(u*(y.W/2-3)+side,v*(y.D/2-2.4)),out=y.at(u*(y.W/2+2)+side,v*(y.D/2+2)),drop=y.level-floorY(...out);avatar=safe(...at_,false);yaw=atan2(out[0]-avatar.x,avatar.z-out[1]);const x=avatar.x,z=avatar.z;hold(yaw,2.5);const U=(avatar.x-y.x)*cos(y.a)-(avatar.z-y.z)*sin(y.a),V=(avatar.x-y.x)*sin(y.a)+(avatar.z-y.z)*cos(y.a);verify(drop<.6||abs(U)<y.W/2+.1&&abs(V)<y.D/2+.1||hypot(y.end[0]-avatar.x,y.end[1]-avatar.z)<6,y.id+' rail fails on side '+u+','+v+' drop '+drop.toFixed(1))}
  // Assembly, games and home time.
  avatar=safe(...y.at(0,y.D/2-1.6),false);S().hour=7.6;seconds(6);verify(y.kids.every(k=>k.g.visible)&&!y.ball.visible,'assembly');S().hour=11;for(let i=0;i<20;i++){seconds(1);S().hour=11;verify(y.kids.every(k=>abs(k.u)<y.W/2&&abs(k.v)<y.D/2)&&abs(y.u)<y.W/2&&abs(y.v)<y.D/2,'game stays on the yard')}verify(y.kids.some(k=>hypot(k.u-y.u,k.v-y.v)<4),'pupils follow the ball')
  // Score from close in.
  const goal=y.at(y.W/2-(y.game==='hoops'?1.66:1),0),spot_=y.at(y.W/2-6,0);y.u=y.W/2-5;y.v=0;y.t=1;y.h=0;y.wait=1e9;avatar=point(...spot_);yaw=atan2(goal[0]-avatar.x,avatar.z-goal[1]);one();act_(y.game==='hoops'?'Throw at the hoop':'Kick the ball');seconds(2);verify(y.score===1,y.id+' score '+y.score)
  const board=grounds.uses.find(u=>u.board===y.id);avatar=safe(board.x,board.z,false);y.u=-y.W/2+2;y.wait=1e9;one();act_('Read the timetable');const seat=grounds.uses.find(u=>u.label==='Watch the game'&&hypot(u.x-y.x,u.z-y.z)<14);avatar=safe(seat.x,seat.z,false);one();act_('Watch the game')
  S().hour=17;seconds(.2);verify(y.kids.every(k=>!k.g.visible)&&!y.ball.visible,'gone home');console.log('  '+y.name+': path '+y.path.length+' steps, yard '+y.W+' x '+y.D+' m')
 }
}
console.log('Estate OK in '+(ticks/60|0)+' simulated seconds')
