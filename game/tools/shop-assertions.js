// Every enterable shop: walk in from the street, buy everything, get out, and find it shut at night.
verify(rooms.length===data.stores.length+data.homes.length,'rooms built: '+rooms.map(r=>r.store.id)+' of '+data.stores.length)
screen='hud';game.newGame();game.story.abandon();S().weather='clear'
const walk=(to,label,limit=12)=>{let n=0,way=[],was=null;while(hypot(to[0]-avatar.x,to[1]-avatar.z)>.35){verify(n++<limit*60,label+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+to.map(v=>v.toFixed(1)));if(n%30===0){if(was&&dist(was,avatar)<.2)way=detour({x:to[0],z:to[1]},.25,97,.4);was={...avatar}}while(way.length&&dist(way[0],avatar)<.3)way.shift();const q=way[0]||{x:to[0],z:to[1]};yaw=atan2(q.x-avatar.x,avatar.z-q.z);joy.y=.6;one()}joy.y=0;one()}
// `shops 1/3` runs one third of them, so the parts can run side by side.
const share=(process.argv.find(a=>/^\d+\/\d+$/.test(a))||'1/1').split('/').map(Number)
// The hospital, the school and the cinema have a check of their own: civic.
for(const shop of game.shops.filter(s=>!s.room.stall&&!['hospital','school','cinema'].includes(s.kind)).filter((_,i)=>i%share[1]===share[0]-1)){
 const r=shop.room,mid=(shop.opens+min(shop.closes,24))/2,street=r.f.out(r.u,-1-r.stoop)
 // The floor must sit just above the street and above all soil.
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const p=r.f.out(r.u+(i/8-.5)*r.W*.98,(.01+j/8*.98)*r.D);verify(ground(...p)<r.y,shop.id+' soil through the floor');verify(roomAt(...p)===r,shop.id+' room lookup')}
 // The residence stands on a slope: eight steps of sixteen centimetres lead up to it.
 const stepUp=r.y-streetY(...r.door);verify(stepUp<(shop.id==='crest'?1.4:1.1)&&stepUp>-.3,shop.id+' floor is '+stepUp.toFixed(2)+' m above the door')
 S().hour=mid;S().money=5000;health=40;const net_=game.net.snap(...r.door,'foot');avatar=point(net_.x,net_.z);air=vy=0;one()
 verify(r.open,shop.id+' open at '+mid)
 walk(r.door,shop.id+' door');walk(r.threshold,shop.id+' threshold');walk(r.inside,shop.id+' inside');walk(r.front,shop.id+' counter')
 verify(roomAt(avatar.x,avatar.z)===r&&abs(floorY(avatar.x,avatar.z)-r.y)<.01)
 let far=0;for(let k=0;k<24;k++){yaw=k*TAU/24;render();const c=cam.position;far=max(far,hypot(c.x-avatar.x,c.z-avatar.z));verify(c.y<r.y+2.4,shop.id+' camera above the ceiling');const q=roomAt(c.x,c.z);verify(q===r||r.f.in(c.x,c.z)[1]<.3,shop.id+' camera in the wall')}
 for(let k=0;k<shop.items.length;k++){
  for(const k in S().items)if(!/^(phone|ring|idcard|key)/.test(k))delete S().items[k]; // an empty pack each time: what does not fit is refused, and that has its own check
  S().money=max(S().money,shop.items[k].price)
  const item=shop.items[k],before=S().money,held=S().items[item.id]||0;S().hour=mid
  press('KeyE');verify(game.talking,shop.id+' answers');talkThrough(k)
  verify(S().money===before-item.price,item.id+' charged');if(item.keep)verify(S().items[item.id]===held+1,item.id+' carried');if(item.heal){for(let t=0;t<1600&&(game.bag.meal||hands_.busy);t++)one();verify(!game.bag.meal&&health>40,item.id+' heals')};if(item.rest!=null){verify(abs(S().hour-item.rest)<.2,'slept');if(r.tour){verify(hypot(avatar.x-r.bed[0],avatar.z-r.bed[1])<.8,'wakes in the bedroom');one();r.tour.forEach((q,i)=>walk(q,'residence, point '+i));for(const n of r.seats)verify(roomAt(n.x,n.z)===r,'a seat in the wall')}else if(r.bed){verify(floorY(avatar.x,avatar.z)-r.y>.8,'wakes in the guest room');one();walk(r.upstairs,'out of the guest room');walk(r.f.out(r.f.in(...r.upstairs)[0],4.6),'down the stairs');walk(r.front,'back to the desk')}}
 }
 S().hour=mid;S().money=0;press('KeyE');talkThrough(0);verify(S().money===0,'no credit')
 press('KeyE');{let n=0;while(game.talk&&n++<20){const t=game.talk,last=t.i===t.lines.length-1,k=t.choices&&last?(i=>i<0?t.choices.length-1:i)(t.choices.findIndex(c=>c.label==='Leave')):-1;verify(!t.choices||t.choices.length<10,'every choice has a number key: '+shop.id+' '+(t.choices||[]).map(c=>c.label).join(' | '));press(k>=0?'Digit'+(k+1):'KeyE')}}one();verify(!game.talking,shop.id+' farewell ends')
 // Walls and counter hold: push in 16 directions and never leave except by the front.
 for(let k=0;k<16;k++){avatar=point(...r.inside);yaw=k*TAU/16;joy.y=1;for(let i=0;i<150;i++){one();const v=r.f.in(avatar.x,avatar.z);if(v[1]<0)break;verify(roomAt(avatar.x,avatar.z)===r,shop.id+' leaked through a wall');verify(r.bed||r.roam||r.store.layout==='garage'||v[1]<r.D-1.5,shop.id+' climbed the counter')}joy.y=0}
 avatar=point(...r.inside)
 if(shop.closes-shop.opens<24){
  const night=(shop.closes+.5)%24;S().hour=night;one();verify(r.open,shop.id+' must not lock a customer in')
  walk(r.threshold,shop.id+' leaving');walk(r.door,shop.id+' out');walk(street,shop.id+' street');for(let i=0;i<5;i++)one()
  verify(!r.open&&r.shutter.visible&&!shop.g.visible,shop.id+' shut after hours')
  avatar=point(...r.door);yaw=atan2(r.inside[0]-avatar.x,avatar.z-r.inside[1]);joy.y=1;for(let i=0;i<90;i++)one();joy.y=0;verify(!roomAt(avatar.x,avatar.z),shop.id+' shutter holds')
  avatar=point(...r.door);one();verify(game.reach().label.includes('closed'));S().hour=mid;one();verify(r.open&&!r.shutter.visible,shop.id+' opens again')
 }else{walk(r.threshold,shop.id+' leaving');walk(r.door,shop.id+' out')}
 console.log('  '+shop.name.padEnd(26)+r.W.toFixed(1)+' x '+r.D.toFixed(1)+' m, floor '+stepUp.toFixed(2)+' m up, camera reach '+far.toFixed(1)+' m, road '+roadAt(...r.door).gap.toFixed(1)+' m')
}
// The workshop looks over a worn car by its door: one job, a full service, the bodywork, and never on credit.
if(share[0]===1){const shop=game.shops.find(s=>s.kind==='garage'),r=shop.room,v=vehicles[0],c=cond(v),out=r.f.out(r.u,-5);S().hour=11;park(v,...out,0);for(const k of ['oil','belt'])c[k]=.1;c.washer=.5;for(const k of ['coolant','battery','tyres'])c[k]=.9;v.userData.integrity=60;avatar=point(...r.front);for(let i=0;i<20;i++)one()
 const pick=re=>{const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'workshop offers '+re+': '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));press('Digit'+(i+1))},end=()=>{while(!(game.talk?.choices&&game.talk.i===game.talk.lines.length-1))press('KeyE')}
 S().money=0;press('KeyE');end();pick(/Look over/);end();pick(/Full service/);verify(c.oil===.1&&S().money===0,'no credit at the workshop');end();S().money=5000;pick(/Top up the oil/);verify(c.oil===1&&S().money===4100,'oil paid '+S().money);end();pick(/Full service/);verify(c.belt===1&&c.washer===1&&S().money===4100-620,'service paid '+S().money);end();const m=S().money;pick(/Straighten/);verify(vehicles[0].userData.integrity===100&&S().money===m-480,'body paid '+(m-S().money));verify(cond(vehicles[0]).oil===1,'the same car');end();pick(/Back/);end();pick(/^Leave$/);while(game.talking)press('KeyE');one();verify(!game.talking);restore();console.log('  Workshop service OK')}
// A game saved inside a shop resumes on the street, not behind a shutter.
{const r=rooms[0];travel(...r.inside);verify(!roomAt(avatar.x,avatar.z)&&dist(avatar,point(...r.door))<6,'resume lands outside')}
// A guest who saved upstairs in the hotel wakes upstairs.
{const r=rooms.find(r=>r.store.layout==='hotel');travel(...r.bed);verify(roomAt(avatar.x,avatar.z)===r&&floorY(avatar.x,avatar.z)-r.y>.8,'the guest room is kept');walk(r.upstairs,'out of the guest room');walk(r.f.out(r.f.in(...r.upstairs)[0],4.6),'down the stairs');verify(abs(floorY(avatar.x,avatar.z)-r.y)<.01,'back in the lobby')
 for(const q of rooms.find(r=>r.store.layout==='cafe').seats)verify(roomAt(q.x,q.z),'a chair stands in the cafe')}
// Nothing placed in the market may close a stair, and the climb must be smooth underfoot.
{let n=0,shut=[],jolt=0;for(const [a,b,,len] of lanes){let last=null;for(let d=0;d<=len;d+=.5){const x=mix(a[0],b[0],d/len),z=mix(a[1],b[1],d/len),y=floorY(x,z);n++;if([0,.5,-.5].every(o=>obstacle(x+o*(b[1]-a[1])/len,z-o*(b[0]-a[0])/len,.3)))shut.push([x|0,z|0]);if(last!=null)jolt=max(jolt,abs(y-last));last=y}}
console.log('Lane samples '+n+', blocked '+shut.length+' '+JSON.stringify(shut.slice(0,6))+', largest rise per half metre '+jolt.toFixed(2)+' m');verify(shut.length===0,'a lane is blocked')}
console.log('Stepped lanes '+lanes.length+' segments, '+fronts.length+' market frontages, lamps '+lamps.length)
console.log('Shops OK in '+(ticks/60|0)+' simulated seconds')
