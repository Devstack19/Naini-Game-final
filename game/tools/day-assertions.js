// One connected afternoon: a call, a look under the bonnet, fuel, a wet drive, a friend at a cafe table, another pair of hands, and a save that agrees with all of it.
const run=n=>{for(let i=0;i<n;i++)one()},saved=()=>{game.save();return JSON.parse(localStorage['naini.save'])}
game.newGame();game.story.abandon();S().done=['m01','m02','m03','m04','fl1','fl2','fl3'];S().paise=200000;S().hour=9;S().weather='rain';run(30)
// The call. The app opens from its key, and one line is held at a time.
press('KeyP');verify(game.phone.open&&!game.talk);const button=label=>{const i=game.phone.rows.findIndex(r=>r.label===label);verify(i>=0,label+' is on the screen, not '+game.phone.rows.map(r=>r.label));game.phone.press(i)}
button('Calls');button('Kabir Shah');button('Call');verify(game.calls.call.state==='dialling'&&!game.calls.dial('dev'),'one call at a time')
for(let i=0;i<300&&!game.talk;i++)one();verify(game.talk,'Kabir picks up')
while(game.talk&&game.talk.i<game.talk.lines.length-1)press('KeyE');const k=game.talk.choices.findIndex(c=>c.label==='Shall we meet?');verify(k>=0);press('Digit'+(k+1));talkThrough();run(10)
verify(!game.calls.busy&&S().phone.log[0].state==='answered');const date=S().diary.at(-1);verify(date.who==='kabir'&&date.state==='set'&&date.hour>S().hour);game.phone.hide();stage('Arranged for '+date.hour)
// Under the bonnet.
const car=vehicles[0],c=cond(car);c.fuel=7000;c.oil=.05;const nose=()=>{const a=-car.rotation.y,h=(car.userData.half?.[1]||2.14)+.42;return {x:car.position.x+sin(a)*h,z:car.position.z-cos(a)*h}}
goTo(nose(),'the bonnet');step_([nose().x,nose().z],'the bonnet');press('KeyE');run(50);verify(lifted===car);press('KeyE');verify(game.talk.lines.some(l=>/oil/i.test(l[1])),'the low oil is noticed');talkThrough(game.talk.choices.length-1);verify(!lifted);stage('Bonnet checked')
// Fuel, paid once for what went in.
getIn(car);verify(ride===car);goTo({x:-112.7,z:-39.2},'the pump');const bay=pumps.bays[0]
for(let i=0;i<60*25&&dist(car.position,PUMP)>6;i++){const a=wrapA(atan2(bay.x-avatar.x,avatar.z-bay.z)-heading);joy.x=clamp(a*2,-1,1);fire.y=speed<2.4?.5:-.2;one()}
dismount();const before={fuel:c.fuel,paise:S().paise,entries:S().ledger.length};meet('govind',1);verify(game.fuelling);for(let i=0;i<60*90&&game.fuelling;i++)one();run(60)
const got=c.fuel-before.fuel,paid=before.paise-S().paise;verify(got>4900&&got<5100&&abs(paid-got*10)<=1,'₹'+paid/100+' for '+got+' ml');verify(S().ledger.length===before.entries+1&&S().ledger.at(-1).paise===-paid);stage('Fuel '+(got/1000).toFixed(2)+' L for ₹'+paid/100)
// The drive uses some of it.
const full=c.fuel,km=c.km;getIn(car);goTo(game.where('cafe_door'),'the cafe',520);dismount()
verify(c.fuel<full&&c.km>km+.8,'the drive burnt '+(full-c.fuel)+' ml over '+(c.km-km).toFixed(2)+' km');verify(S().weather==='rain'||S().weather);stage('Parked, '+(full-c.fuel|0)+' ml used')
// The friend is at the table when it is time.
S().hour=max(S().hour,date.hour-.05);S().weather='rain';health=50;const parked={x:car.position.x,z:car.position.z},room=rooms.find(r=>r.store.layout==='cafe')
goTo(point(...room.door),'the cafe door');step_(room.door,'the door')
step_(room.inside,'going in');run(150);const kabir=game.people.find(p=>p.id==='kabir');verify(kabir.here&&dist(kabir,point(...room.table))<1.2&&kabir.sit,'Kabir sits at the table, not '+JSON.stringify([kabir.here,kabir.x,kabir.z,kabir.sit,room.table,date,S().hour,S().active,game.talking]))
const beside=room.f.out(room.f.in(...room.table)[0],room.f.in(...room.table)[1]+1.1);step_(beside,'to the table');const purse=S().paise;press('KeyE');verify(game.talk,'Kabir talks');talkThrough(0);run(5)
verify(date.state==='met'&&S().paise===purse-12000&&health>50&&S().rel.kabir===1,'coffee was paid for and remembered');stage('Coffee with Kabir')
// Somebody else's shoes, and back.
const mine={paise:S().paise,items:JSON.stringify(S().items),at:{...avatar},done:S().done.length};verify(game.switchTo('meera')==='');run(150);verify(S().who==='meera'&&S().paise===120000&&!S().items.room_key,'Meera has her own purse and pockets')
verify(game.people.find(p=>p.id==='ayaan').here,'Ayaan stays where he was left');game.lens=true;run(3);press('KeyE');run(2);verify(S().phone.photos.length===1);game.lens=false
verify(game.switchTo('ayaan')==='');run(150);verify(S().who==='ayaan'&&S().paise===mine.paise&&JSON.stringify(S().items)===mine.items&&S().phone.photos.length===0&&dist(avatar,mine.at)<3,'Ayaan is as he was')
verify(S().people.meera.phone.photos.length===1,'the photograph is hers');verify(dist(car.position,parked)<.01,'the car has not moved');stage('Meera and back')
// All of it is in the file.
const f=saved(),v=f.vehicles.find(v=>v.id==='v0');verify(f.paise===S().paise&&f.who==='ayaan'&&f.weather===S().weather&&abs(v.c.fuel-c.fuel)<1&&hypot(v.x-parked.x,v.z-parked.z)<.1&&f.diary.at(-1).state==='met'&&f.people.meera.phone.photos.length===1&&f.ledger.length===S().ledger.length)
// An appointment nobody keeps is missed once, and says so.
S().diary.push({id:'late',who:'dev',place:'cafe_table',placeName:'Willow Cafe',day:S().day,hour:S().hour-2,text:'Coffee with Dev',state:'set'});run(200);verify(S().diary.at(-1).state==='missed'&&S().phone.threads.dev.filter(m=>/waited/.test(m.text)).length===1)
// Arrested at the wheel: the car does not stay in the lane, and a mission tried again from before the drive has a car that runs close by.
{game.newGame();const car=vehicles.find(v=>!v.userData.bike);game.story.abandon();talkThrough();S().done=['m01','m02','m03','m04','lc1','lc2'];verify(!game.switchTo('kabir'),'Kabir');run(120);game.story.begin(data.missions.find?.(m=>m.id==='lc3')||data.missions.lc3);talkThrough();S().active.step=1;S().active.checkpoint=1;S().active.cp={x:avatar.x,z:avatar.z,kind:null}
 const cp={...S().active.cp};avatar=point(-95,-40);repair(0);park(car,-95,-40,1.5);ride=car;car.userData.ridden=true;arrest(1);run(330);verify(!ride,'taken out');const p=car.position;verify(hypot(p.x+95,p.z+40)>4&&roadAt(p.x,p.z).gap>1,'car towed off the road, '+[p.x,p.z,roadAt(p.x,p.z).gap].map(v=>v.toFixed(1)))
 car.userData.integrity=0;for(let i=0;i<120&&!game.talk;i++)one();verify(S().active.failed&&game.talk,'the arrest ends the attempt');talkThrough(0);run(4);verify(!S().active.failed&&hypot(avatar.x-cp.x,avatar.z-cp.z)<6,'back at the checkpoint');const v=vehicles.filter(v=>!v.userData.bike&&v.userData.integrity>0).sort((a,b)=>dist(a.position,avatar)-dist(b.position,avatar))[0];verify(dist(v.position,avatar)<48,'a car within reach, '+dist(v.position,avatar).toFixed(0)+' m');stage('Arrested, towed, tried again')}
console.log('One connected day OK in '+(ticks/60|0)+' simulated seconds')
