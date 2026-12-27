// Town life: the hospital with its lift and ward, the school, the cinema, the ambulance, daily places, events, and people met by chance.
const end=()=>{for(let i=0;i<14&&game.talk&&!(game.talk.choices&&game.talk.i===game.talk.lines.length-1);i++)press('KeyE')},pick=re=>{end();const i=game.talk?.choices?.findIndex(c=>re.test(c.label))??-1;verify(i>=0,'no choice '+re+' in '+JSON.stringify(game.talk?.choices?.map(c=>c.label)));press('Digit'+(i+1))},hush=()=>{for(let i=0;i<9&&game.talk;i++){end();if(game.talk?.choices)press('Digit'+game.talk.choices.length)}}
const wait=(s,f=()=>false)=>{for(let i=0;i<s*60;i++){if(f())return i/60;one()}return -1},label=()=>game.reach()?.label||'',xz=q=>Array.isArray(q)?q:[q.x,q.z],S_=()=>game.S
const walk=(q,what,near=.3)=>{const [x,z]=xz(q);let n=0,way=[],was=null;while(hypot(x-avatar.x,z-avatar.z)>near){verify(n++<1100,what+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+[x,z].map(v=>v.toFixed(1)));if(n%30===0){if(was&&dist(was,avatar)<.2)way=detour({x,z},.25,97,.4);was={...avatar}}while(way.length&&dist(way[0],avatar)<.3)way.shift();const p=way[0]||{x,z};yaw=atan2(p.x-avatar.x,avatar.z-p.z);joy.y=.8;one()}joy.y=0;one()}
const line_={style:{}},find_=document.getElementById;document.getElementById=id=>id==='toast'?line_:find_(id);const told=()=>line_.textContent||'',at=o=>floorY(avatar.x,avatar.z)
const phone_=()=>{press('KeyP')},only=process.env.PART,part_=(n,f)=>{if(only&&!only.split(',').includes(n))return;const b=Date.now();f();hush();console.log(' '+n+' '+((Date.now()-b)/1000).toFixed(0)+'s')}
const reset_=(x,z,h=11)=>{hush();if(S_().active)game.story.abandon();travel(x,z);avatar=point(x,z);S_().hour=h;S_().weather='clear';health=100;one()}
game.newGame();game.story.abandon();S_().free=true;S_().done.push('m01');S_().money=5000
const H=civic.hospital,C=civic.school,K=pictures.room;verify(H&&C&&K,'three public rooms')
for(const r of [H,C,K]){const up=r.y-streetY(...r.door);verify(up<1.1&&up>-.3,r.store.id+' floor is '+up.toFixed(2)+' m above the door');for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const p=r.f.out(r.u+(i/10-.5)*r.W*.98,(.01+j/10*.98)*r.D);verify(ground(...p)<floorY(...p)+.001,r.store.id+' soil through the floor')}}
part_('hospital',()=>{
 reset_(...H.door);health=60;walk(H.threshold,'hospital threshold');walk(H.inside,'hospital inside');walk(H.points.hall,'lobby');walk(H.front,'reception');verify(label()==='Speak to reception',label())
 const m=S_().money;press('KeyE');pick(/doctor/);pick(/See the doctor/);hush();verify(health===100&&S_().money===m-200,'treated and paid once '+[health,m-S_().money])
 admit(S_(),3,'street');wait(1)
 const P=H.points;walk(P.lift0,'lift door');verify(/lift/.test(label()),'lift call: '+label());press('KeyE');verify(wait(9,()=>civic.lift.doors[0]>.9)>=0,'lift opens');walk(P.cab,'into the lift');wait(.2);verify(label()==='Up to the ward',label());press('KeyE')
 let low=1e9,high=-1e9;const t=wait(25,()=>{const y=floorY(avatar.x,avatar.z)-H.y;low=min(low,y);high=max(high,y);return civic.lift.at===1&&civic.lift.doors[1]>.9});verify(t>=0&&high>3,'rides up: '+[t,low,high]);walk(P.lift1,'out on the ward');verify(abs(floorY(avatar.x,avatar.z)-H.y-3.1)<.06,'on the upper floor')
 verify(crowd[3].ward&&crowd[3].g?.visible!==false||crowd[3].ward,'the hurt person is in the ward');{const q=S_().patients[0],b=H.f.out(H.u+H.side*(BEDS[q.bed]+.75),H.D-1.9);walk(b,'bedside',.35);verify(label()==='Talk to the patient',label());const r=S_().rep.town;press('KeyE');pick(/Sit with/);verify(S_().rep.town===r+1&&q.seen,'a visit counts')
  press('KeyE');pick(/Get well/);verify(S_().rep.town===r+1,'once')}
 walk(P.stair1,'stair head',.4);walk(P.stair0,'down the stairs',.4);verify(floorY(avatar.x,avatar.z)-H.y<.1,'down again '+(floorY(avatar.x,avatar.z)-H.y));civic.lift.cut();walk(P.hall,'lobby');walk(P.lift0,'lift');verify(/off/.test(label()),'power cut: '+label());civic.lift.restore();walk(P.hall,'lobby');walk(H.inside,'way out');walk(H.door,'street')
 S_().day+=2;wait(1);verify(!S_().patients.length&&!crowd[3].ward,'sent home')
})
part_('collapse',()=>{
 reset_(-71,-43);S_().paise=30000;const h=S_().hour,n=S_().ledger.length;health=0;stun=.5;wait(3);verify(roomAt(avatar.x,avatar.z)===H&&floorY(avatar.x,avatar.z)-H.y>3,'wakes on the ward '+[avatar.x,avatar.z]);verify(S_().paise===0&&health===100,'never charged more than there is '+S_().paise);verify(S_().ledger.length===n+1,'one bill');verify(S_().hour>h+2.9,'hours gone')
 health=0;stun=.5;wait(3);verify(S_().ledger.length===n+1,'nothing to pay, no bill');walk(H.points.stair1,'to the stairs',.4);walk(H.points.stair0,'and down',.4);S_().money=5000
})
part_('school',()=>{
 S_().day=2;reset_(...C.door);wait(1);walk(C.threshold,'school threshold');walk(C.inside,'school inside');const P=C.points;walk(P.hall,'hall');walk(P.corridor,'corridor');walk(P.class0,'class door');walk(P.class1,'classroom');walk(P.front,'to the teacher',.5);verify(label()==='Speak to the teacher',label());press('KeyE');pick(/Ask me/)
 for(let i=0;i<3;i++){end();const q=game.data.quiz.find(q=>q.q===game.talk.lines[0][1]);verify(q,'a question');press('Digit'+(q.right+1));end();press('KeyE')}
 hush();verify(S_().items.drawing===1&&S_().credit.quiz===2,'a drawing '+JSON.stringify(S_().items));press('KeyE');end();verify(!game.talk||!game.talk.choices,'once a day');hush()
 walk(P.class1,'back');walk(P.class0,'corridor');walk(P.lab0,'lab door');walk(P.lab1,'laboratory');walk(P.lab2,'benches');walk(P.lab1,'out');walk(P.lab0,'corridor');walk(P.corridor,'hall');walk(P.hall,'hall');walk(C.inside,'out');walk(C.door,'street');S_().day=7;wait(1);verify(!C.open,'closed on Sunday')
})
part_('cinema',()=>{
 S_().day=2;reset_(...K.door,12.2);wait(1);walk(K.threshold,'cinema threshold');walk(K.inside,'foyer');walk(K.front,'ticket desk',.5);verify(label()==='Buy a cinema ticket',label());const m=S_().money
 press('KeyE');pick(/One ticket/);hush();verify(m-S_().money===120,'ticket '+(m-S_().money));press('KeyE');pick(/Wait for/);verify(abs(S_().hour-13.95)<.1,'waited '+S_().hour);walk(K.points.gap,'curtain');walk(K.points.hall,'hall');walk(K.points.front,'front',.5);walk(K.points.aisle,'up the aisle',.4);verify(floorY(avatar.x,avatar.z)-K.y>.3,'the rows climb')
 const q=[...K.seats].sort((a,b)=>dist(a,avatar)-dist(b,avatar))[0];let l='';for(const s of K.seats.slice(0).sort((a,b)=>dist(a,avatar)-dist(b,avatar)).slice(0,1)){yaw=atan2(s.x-avatar.x,avatar.z-s.z);joy.y=.6;wait(2,()=>label()==='Take your seat');joy.y=0;l=label()}verify(l==='Take your seat','seat: '+l+' '+dist(q,avatar).toFixed(2));press('KeyE');one();verify(game.reach()?.label==='Stand up','seated');wait(8);verify(showing(S_().hour).t>0,'film runs');press('KeyE');one();walk(K.points.front,'down',.5);walk(K.points.hall,'to the curtain');walk(K.points.gap,'curtain');walk(K.points.foyer,'foyer');walk(K.inside,'out');walk(K.door,'The Flats')
})
part_('ambulance',()=>{
 // Somebody goes down on the Mall Road; the call brings the ambulance, once.
 S_().day=3;reset_(-60,-120);wait(6);S_().patients=[];S_().incident=null
 const fell=()=>{const p=crowd.filter(p=>p.on&&!p.role&&!p.post&&dist(p,avatar)<90).sort((a,b)=>dist(a,avatar)-dist(b,avatar))[0];verify(p,'somebody near');town.strike(p,.3,.2,200);wait(1.2);avatar=point(p.x+1,p.z+.4);avatar=point(p.x+1,p.z+.4);one();return p}
 const p=fell();verify(label()==='Help them','help: '+label());press('KeyE');pick(/108/);verify(S_().incident?.i===p.i,'one incident');verify(!rescue().call(S_(),p),'not two');const seen=new Set();const t=wait(130,()=>{S_().incident&&seen.add(S_().incident.phase);return !S_().incident});console.log('  phases '+[...seen].join(' > ')+', '+t.toFixed(0)+' s');verify(t>=0,'the call ends, at '+S_().incident?.phase);verify(seen.has('tend')&&S_().patients.some(q=>q.i===p.i),'taken in');wait(2);verify(p.ward&&!p.on,'off the street')
 // Saved in the middle of a call: on return they are already in the ward.
 S_().patients=[];wait(1);reset_(-60,-120);wait(6);const q=fell();press('KeyE');pick(/108/);wait(4);game.save();const text=JSON.parse(localStorage['naini.save']);verify(text.incident.i===q.i&&text.save_version===5,'in the save');rescue().forget();wait(1);verify(!S_().incident&&S_().patients.length===1,'settled after loading');S_().patients=[];wait(1)
})
part_('days',()=>{
 const p=game.people.find(p=>p.id==='imran');S_().day=2;{const q=game.where('boat_walk');reset_(q.x+5,q.z+4,18)}wait(3);verify(p.here,'at the boat stand');const from={x:p.x,z:p.z};S_().hour=18.25;wait(6);verify(p.walk&&dist(p,from)>2&&dist(p,from)<12,'walks off '+dist(p,from));travel(0,0);S_().hour=21;wait(4);verify(!p.here,'gone home');S_().hour=8;wait(4);verify(p.here&&dist(p,from)<.1,'back in the morning')
})
part_('chance',()=>{
 for(const [id,M] of Object.entries(MEET)){
  hush();if(S_().active)game.story.abandon();S_().met={};let d=2;for(;d<60;d++){S_().day=d;if(today_(S_()).some(o=>o.id===id))break}verify(d<60,id+' comes up');const o=today_(S_()).find(o=>o.id===id),[qx,qz]=game.life.place(o);travel(qx+30,qz+30);S_().hour=M.from+.3;S_().weather='clear';wait(4.5);const g=game.people.find(p=>p.id===M.who);verify(g.here,id+' is there');avatar=point(g.x+1.2,g.z+.8);one();verify(label()==='Talk to '+g.name,id+': '+label());press('KeyE')
  if(M.answer){end();press('Digit1');hush();verify(S_().met[id].how==='good',id+' settled');verify(!today_(S_()).some(o=>o.id===id&&S_().met[id]?.day!==S_().day),'no more today');S_().day++;S_().hour=12;wait(3);verify(S_().phone.threads[M.who]?.length===1,id+' writes');wait(3);verify(S_().phone.threads[M.who].length===1,'once')}
  else{pick(/I will do it/);verify(S_().active?.job.met===id,id+' job');for(let k=0;k<5&&S_().active;k++){const G=game.story.goal(),t=game.target();if(G.type==='use'||G.type==='talk'){const u=G.type==='talk'?t:game.where(G.at);avatar=point(u.x+.9,u.z+.5);wait(2.2);verify(G.type==='talk'||label()===G.label,id+' step: '+label()+' for '+G.text);press('KeyE');end();if(game.talk)press('KeyE');end();if(game.talk&&!game.talk.choices)press('KeyE')}else{const u=G.at?game.where(G.at):{x:0,z:0};game.story.tick({x:u.x,z:u.z,kind:'car',speed:0,hit:0},.01,game.where)}one()}verify(!S_().active&&S_().met[id]?.how==='good',id+' done '+JSON.stringify(S_().met));if(id==='camera'){S_().day++;S_().hour=12;wait(3);verify(S_().items.fogprint===1,'a print in the post')}}
 }
})
part_('events',()=>{
 const go=(id,day,h)=>{const e=EVENTS.find(e=>e.id===id);reset_(e.at[0]+16,e.at[1]+16,h);S_().day=day;S_().hour=h;S_().weather='clear';wait(2);verify(events.live===id,id+' is on: '+events.live);return events.site},use=(re,near=1.5)=>{const u=events.uses.find(u=>re.test(u.label()));verify(u,'something to do '+re);avatar=point(u.x,u.z);one();verify(re.test(label()),re+' at hand: '+label());return u}
 S_().phone.photos=[{subject:'The lake',img:'',day:1,hour:9}]
 go('fair',6,14);let m=S_().money;use(/rings/);press('KeyE');pick(/Near/);pick(/Near/);pick(/Near/);hush();verify(m-S_().money===20,'three rings, one price');use(/jalebi/);press('KeyE');use(/bangles/);press('KeyE');verify(S_().items.bangles===1&&m-S_().money===140,'fair prices '+(m-S_().money))
 go('concert',5,18);use(/seat/);press('KeyE');one();verify(label()==='Stand up','sits and listens');wait(4);press('KeyE');one()
 go('photos',3,13);use(/photograph/);press('KeyE');pick(/Hang/);verify(S_().credit.shown===3,'on the wall');go('nets',2,7);wait(5)
 go('cleanup',2,8);for(let i=0;i<20;i++){const u=events.uses.find(u=>/Pick it/.test(u.label()));if(!u)break;avatar=point(u.x,u.z);one();press('KeyE');one()}verify(S_().credit.cleanup===2,'the bend is clean');verify(!events.uses.some(u=>/Pick it/.test(u.label())),'nothing left')
 S_().weather='rain';travel(0,0);wait(2);S_().weather='rain';const e=EVENTS.find(e=>e.id==='fair');travel(e.at[0]+16,e.at[1]+16);S_().day=6;S_().hour=14;S_().weather='rain';wait(2);verify(!events.live,'no fair in the rain')
})
part_('caves',()=>{
 const L=SITES.find(s=>s.caves).caves;verify(L.length>=5,'caves '+L.length);for(const c of L)for(const [a,b] of [[0,1],[1,0]]){travel(...c.ends[a]);avatar=point(...c.ends[a]);walk(c.ends[b],c.name+' '+a,.5)}
 phone_();const i=game.phone.rows.findIndex(r=>r.label==='Events');game.phone.press(i);verify(game.phone.rows.length===4,'four events ahead');game.phone.press(0);verify(waypoint,'shown on the map')
})
console.log('Town life OK')
