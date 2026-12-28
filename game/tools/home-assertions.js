// The four homes: in with one's own key, everything used, furniture moved and found where it was left, and somebody else's door.
const H=homes,end=()=>{for(let i=0;i<9&&game.talk&&!(game.talk.choices&&game.talk.i===game.talk.lines.length-1);i++)press('KeyE')},pick=re=>{end();const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'no choice '+re+' in '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));press('Digit'+(i+1))},hush=()=>{for(let i=0;i<9&&game.talk;i++){end();if(game.talk?.choices)press('Digit'+game.talk.choices.length)}}
const wait=(s,f=()=>false)=>{for(let i=0;i<s*60;i++){if(f())return i/60;one()}return -1},label=()=>game.reach()?.label||'',xz=q=>Array.isArray(q)?q:[q.x,q.z]
const walk=(q,what,near=.3)=>{const [x,z]=xz(q);let n=0,way=[],was=null;while(hypot(x-avatar.x,z-avatar.z)>near){verify(n++<900,what+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+[x,z].map(v=>v.toFixed(1)));if(n%30===0){if(was&&dist(was,avatar)<.2)way=detour({x,z},.25,97,.4);was={...avatar}}while(way.length&&dist(way[0],avatar)<.3)way.shift();const p=way[0]||{x,z};yaw=atan2(p.x-avatar.x,avatar.z-p.z);joy.y=.8;one()}joy.y=0;one()}
// The stand-in page forgets what is written on it, so the message line is kept here.
const line_={style:{}},find_=document.getElementById;document.getElementById=id=>id==='toast'?line_:find_(id);const told=()=>line_.textContent||''
verify(H.homes.length===4,'four homes')
game.newGame();game.story.abandon();S().free=true;S().done.push('m01');S().weather='clear'
for(const id of ['ayaan','kabir','meera','arjun']){
 if(S().who!==id){travel(-71,-43);S().hour=11;const why=game.switchTo(id);verify(!why,'switch to '+id+': '+why);wait(3)}
 const h=H.of(id),r=h.r,q=r.spots;S().hour=12;S().money=500;health=40
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const p=r.f.out(r.u+(i/8-.5)*r.W*.98,(.01+j/8*.98)*r.D);verify(ground(...p)<r.y,id+' soil through the floor')}
 // The door is shut until it is unlocked, and nobody walks through it.
 travel(...r.door);avatar=point(...r.door);one();yaw=atan2(r.inside[0]-avatar.x,avatar.z-r.inside[1]);joy.y=1;wait(1.5);joy.y=0;verify(roomAt(avatar.x,avatar.z)!==r,id+' door holds');avatar=point(...r.door);one()
 verify(label()==='Unlock your door',id+' own door: '+label());press('KeyE');wait(2.6);verify(h.swing>.9&&r.open,'door swings open');walk(r.threshold,id+' threshold');walk(r.inside,id+' inside');wait(9);walk(r.ways[0],id+' bedroom doorway');wait(9);verify(!r.open&&h.swing===0,'and falls shut behind')
 // Tea, a meal, clothes.
 walk(q.stove,id+' stove',.4);verify(label()==='Use the stove',id+' stove: '+label());press('KeyE');pick(/tea/);verify(health>50,'tea does good');press('KeyE');pick(/Dal/);verify(S().money===460&&health>=99,'a meal '+S().money+' '+health)
 walk(r.ways[1],id+' bathroom door');walk(r.ways[0],id+' bedroom door')
 walk(q.wardrobe,id+' wardrobe',.4);verify(label()==='Open the wardrobe',label());press('KeyE');pick(new RegExp(WARDROBE[id][2][0]));verify(S().worn===2&&player.suit===WARDROBE[id][2][1],'clothes changed')
 // Things put away stay in this trunk, and this one only.
 S().items={torch:2,map:1};walk(q.trunk,id+' trunk',.4);verify(label()==='Open the trunk',label());press('KeyE');{const B=game.bag;verify(B.shown&&B.other.name==='Trunk','the trunk next to the pack '+[B.shown,B.other?.name,!!game.talk,game.calls.busy,!!game.lens,hands_.busy,game.S.body.ill]);B.sel='map';B.press({it:'torch'});B.press({it:'torch'});B.press({it:'torch'});B.press({do:'shut'})}verify(!S().items.torch&&S().home.stash.torch===2&&S().items.map===1,'put away '+JSON.stringify([S().items,S().home.stash]));one();press('KeyE');game.bag.press({from:'torch'});press('Escape');verify(!game.bag.open,'shut again');verify(S().items.torch===1&&S().home.stash.torch===1,'one taken back')
 // Carry the chair, find that it cannot stand in a doorway, and set it down elsewhere.
 const c=h.pieces.find(p=>p.id==='chair'),from=[c.x,c.z];walk(q.wardrobe,'back');walk(r.ways[0],'out of the bedroom');{const side={x:c.x,z:c.z};let n=0;while(!/^Move the chair/.test(label())&&n++<900){yaw=atan2(side.x-avatar.x,avatar.z-side.z);joy.y=.7;one();if(n%150===149){const w=detour(side,.25,97,.9);if(w?.[0])avatar=point(w[0].x,w[0].z)}}joy.y=0;verify(n<900,id+' reaches the chair: '+label())}
 press('KeyE');one();verify(H.held?.p===c,'carried');const way=r.ways[0];avatar=point(...r.f.out(r.u-r.side*.5,3.4));yaw=atan2(way.x-avatar.x,avatar.z-way.z);avatar=point(way.x-sin(yaw)*.82,way.z+cos(yaw)*.82);one();verify(/No room/.test(label()),'not in a doorway: '+label())
 let put=false;for(let k=0;k<40&&!put;k++){avatar=point(...r.f.out(r.u-r.side*(.2+k%5*.12),2.0+(k%8)*.12));if(obstacle(avatar.x,avatar.z,.25))continue;yaw=k*TAU/11;one();if(/^Put the chair/.test(label())&&hypot(c.x-from[0],c.z-from[1])>.4){press('KeyE');put=true}}
 verify(put&&!H.held&&S().home.set.chair,'chair set down');verify(obstacle(c.x,c.z,.05)&&!obstacle(...from,.02),'solid where it stands, not where it was');h.was=[c.x,c.z];h.set=S().home.set.chair.join()
 // The bed: the night passes, health returns, and a save resumes in the room.
 avatar=point(q.bed.x,q.bed.z);yaw=0;S().hour=22;health=30;const day=S().day;one();verify(label()==='Lie down',id+' bed: '+label());press('KeyE');pick(/07:00/);wait(2.5);verify(abs(S().hour-7)<.2&&S().day===day+1&&health===100,'slept till morning, '+S().hour)
 game.save();const p=S().player;travel(p.x,p.z);one();verify(roomAt(avatar.x,avatar.z)===r,'a save at home resumes at home');wait(1);verify(!r.open,'behind a closed door')
 // Out again from inside.
 walk(r.ways[0],id+' leaving the bedroom');walk(r.threshold,id+' to the door',.6);verify(label()==='Open the door','from inside: '+label());press('KeyE');wait(.7);walk(r.door,id+' out');avatar=safe(...r.f.out(r.u,-4.5));wait(8);verify(!r.open,'shut again')
 console.log('  '+h.name.padEnd(16)+r.W.toFixed(1)+' x '+r.D.toFixed(1)+' m, road '+roadAt(...r.door).gap.toFixed(1)+' m')
}
// Back to Ayaan: the others keep their own trunks, clothes and chairs, and so does the save.
travel(-71,-43);S().hour=11;verify(!game.switchTo('ayaan'),'back to Ayaan');wait(3);verify(S().worn===2&&S().home.stash.torch===1&&S().items.torch===1,'his own things');for(const h of H.homes){const c=h.pieces.find(p=>p.id==='chair');verify(hypot(c.x-h.was[0],c.z-h.was[1])<.01,h.name+' chair where it was left')}
{const saved=JSON.parse(localStorage['naini.save']);verify(saved.save_version===10&&saved.people.kabir.home.set.chair.join()===H.of('kabir').set,'written to the save')}
// Somebody else's door: at work by day, at home at night, asleep later.
const M=H.of('meera'),knock=hour=>{S().hour=hour;travel(-71,-43);wait(12);S().hour=hour;travel(...M.r.door);avatar=point(...M.r.door);wait(2.5);verify(/^Knock at/.test(label()),'a friend\'s door: '+label());press('KeyE')}
S().people.meera.player=null;line_.textContent='';knock(12);verify(/Nobody/.test(told())&&!M.r.open,'nobody in by day: '+told());knock(22);verify(game.talking,'she answers');hush();wait(.8);verify(M.r.open,'and opens');walk(M.r.threshold,'visiting');walk(M.r.inside,'visiting');const she=game.people.find(p=>p.id==='meera');verify(she.here&&roomAt(she.x,she.z)===M.r,'Meera is in her room');verify(!/Move|Open the|Use/.test(label()),'a guest leaves things alone: '+label());knock(23.5);verify(/asleep/.test(told())&&!M.r.open,'asleep')
travel(-71,-43);S().hour=9;wait(3);verify(!S().people.meera.player?.home&&roomAt(she.x,she.z)!==M.r,'back at work in the morning')
console.log('Homes OK in '+(ticks/60|0)+' simulated seconds')
