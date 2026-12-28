// Pure logic and data checks. No graphics, no DOM.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {network,progress} from '../src/routes.js'
import {create,makeJob} from '../src/missions.js'
import {openAt,clip} from '../src/shops.js'
import {fresh,parse,load,store,swap,keep,peek,KEY} from '../src/save.js'
import {commit,inr} from '../src/wallet.js'
import {condition,burn,effect,pumping,tank,PARTS,service,estimate} from '../src/motoring.js'
import {createCalls} from '../src/calls.js'
import {line,departures,running,slotAt,fareFor,busOpen,boatOpen,boat,row,fits,afloat,swell} from '../src/journeys.js'
import {createLift} from '../src/lift.js'
import {admit,discharge} from '../src/rescue.js'
import {EVENTS,happening,ahead,whereabouts,bustle} from '../src/calendar.js'
import {MEET,today,waiting,settle,news} from '../src/encounters.js'
import {showing,SHOWS} from '../src/cinema.js'
import * as D from '../src/desk.js'
import {run as runCode,EXAMPLES,LIMITS} from '../src/script.js'
import * as P from '../src/puzzles.js'
import {svg,TEMPLATES} from '../src/studio.js'
import * as L from '../src/plots.js'
import {restyle,wearOf,extrasOf} from '../src/looks.js'
import {LOT,TWO,PAINTS,specOf,soldAt,tuned} from '../src/models.js'
import {HINTS,hint,leftOff,GAP} from '../src/hints.js'
import {heard,gossip,TALK} from '../src/gossip.js'
import {start as startMachine,step as stepMachine} from '../src/machines.js'
const read=f=>JSON.parse(fs.readFileSync(new URL('../src/'+f,import.meta.url)))
const data=read('missions.json'),city=read('city.json'),net=network(city.roads)
const types=['goto','course','talk','use','buy','enter','exit','call','photo','fuel','inspect','mend'],vehicles=['car','bike','foot']

test('mission data is valid',()=>{
 const ids=data.missions.map(m=>m.id);assert.equal(new Set(ids).size,ids.length,'duplicate mission id')
 const place=p=>assert.ok(typeof p==='string'?data.places[p]:p.length===2&&p.every(Number.isFinite),'unknown place '+p)
 for(const c of Object.values(data.characters))if(c.home)place(c.home)
 for(const m of data.missions){
  for(const r of m.requires)assert.ok(ids.includes(r),m.id+' requires unknown '+r)
  const seen=new Set(),walk=id=>{assert.ok(!seen.has(id),'dependency cycle at '+id);seen.add(id);data.missions.find(x=>x.id===id).requires.forEach(walk);seen.delete(id)}
  walk(m.id)
  if(m.giver){assert.ok(data.characters[m.giver].home);assert.ok(m.intro.length)}
  if(m.caller){assert.ok(data.contacts[m.caller]);assert.ok(m.intro.length&&m.missed)}assert.ok(data.leads[m.lead],m.id+' needs a lead');for(const [who] of m.texts||[])assert.ok(data.contacts[who],who)
  if(m.start)place(m.start)
  assert.ok(m.reward.money>=0&&m.reward.rep>=0);for(const i of m.reward.items||[])assert.ok(data.items[i],'item '+i)
  assert.ok(m.objectives.length&&m.objectives[0].checkpoint,m.id+' must open with a checkpoint')
  const held=[]
  for(const o of m.objectives){
   assert.ok(types.includes(o.type),o.type);assert.ok(o.text)
   if(o.vehicle)assert.ok(vehicles.includes(o.vehicle));if(o.at)place(o.at);(o.points||[]).forEach(place)
   if(o.type==='call'){assert.ok(data.contacts[o.who]&&o.who!==m.lead);assert.ok(o.lines.length)}if(o.type==='photo'){place(o.at);place(o.face)}
   if(o.type==='talk'){assert.ok(data.characters[o.npc]);assert.ok(o.lines.length)}
   for(const [who] of [...o.lines||[],...o.after||[]])assert.ok(who==='you'||data.characters[who],who)
   for(const i of o.gives||[]){assert.ok(data.items[i],i);held.push(i)}
   for(const i of o.takes||[])assert.ok(held.includes(i),m.id+' takes '+i+' before giving it')
   for(const [who,p] of Object.entries(o.cast||{})){assert.ok(data.characters[who]);if(p)place(p)}
   if(o.time)assert.ok(o.time.limit>0);if(o.type==='buy')assert.ok(data.shops[o.shop])
  }
 }
})
test('every road destination is on the drivable network',()=>{
 const start={x:-66,z:-31}
 for(const s of data.stops){const n=net.snap(...s.at),r=net.route(start,{x:s.at[0],z:s.at[1]});assert.ok(n.gap<12,s.name+' is '+n.gap+' m from a road');assert.ok(r,s.name+' unreachable')}
 for(const p of Object.values(data.places))assert.ok(net.route(start,{x:p.at[0],z:p.at[1]},'foot'),p.name)
})
test('routes are connected, ordered and measured',()=>{
 const from={x:-66,z:-31},to={x:-750.24,z:-1267.38},r=net.route(from,to),back=net.route(to,from)
 assert.ok(Math.abs(r.length-back.length)<1e-6)
 assert.ok(r.length>1400&&r.length<1700,'length '+r.length)
 const sum=r.points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-r.points[i][0],p[1]-r.points[i][1]),0);assert.ok(Math.abs(sum-r.length)<.01)
 const p=progress(r.points,from);assert.ok(Math.abs(p.left-r.length)<8);assert.ok(progress(r.points,to).left<1)
 // A* must agree with plain Dijkstra over random pairs.
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,nodes=[...net.main.car]
 for(let k=0;k<12;k++){
  const a=nodes[rnd()*nodes.length|0],b=nodes[rnd()*nodes.length|0],D=new Map([[a,0]]),open=new Set([a])
  while(open.size){let u,m=Infinity;for(const n of open)if(D.get(n)<m){m=D.get(n);u=n}open.delete(u);if(u===b)break;for(const e of net.nodes[u].out)if(e.w>=2){const v=e.a===u?e.b:e.a;if(m+e.d<(D.get(v)??Infinity)){D.set(v,m+e.d);open.add(v)}}}
  assert.ok(Math.abs(net.route(net.nodes[a],net.nodes[b]).length-D.get(b))<.01)
 }
})
test('failure, retry, timers and rewards',()=>{
 const S=fresh(),log=[],story=create(data,S,(t,a,b)=>log.push([t,b])),where=at=>{const [x,z]=typeof at==='string'?data.places[at].at:at;return {x,z}}
 S.done=['m01','m02','m03'];assert.deepEqual(story.available().map(m=>m.id),['m04'])
 assert.ok(story.begin(data.missions[3]));assert.ok(!story.begin(data.missions[0]),'only one mission at a time')
 const at=(p,o={})=>({...where(p),kind:'car',speed:0,hit:0,...o})
 story.tick(at('tara_wait'),.1,where);story.tick(at('tara_wait',{speed:6}),.1,where);assert.equal(S.active.step,1,'must stop to board')
 story.tick(at('tara_wait'),.1,where);assert.equal(S.active.step,2)
 story.tick(at('garage',{hit:99}),.1,where);assert.equal(S.active.failed,'The passenger got out')
 story.tick(at('boat_club'),.1,where);assert.ok(S.active,'a failed mission cannot complete')
 story.retry();assert.equal(S.active.step,2);assert.equal(S.active.comfort,100)
 story.tick(at('garage'),241,where);assert.ok(S.active.late&&!S.active.failed)
 story.tick(at('boat_club'),.1,where);assert.equal(S.active,null);assert.equal(S.money,600,'late means no bonus');assert.ok(S.unlocked.includes('taxi'))
})
test('jobs are always completable',()=>{
 for(let i=0;i<40;i++)for(const kind of ['taxi','parcel']){
  const j=makeJob(kind,data,{x:-66,z:-31},net);assert.ok(j.reward.money>=300&&j.reward.money<=900)
  const [a,b]=j.objectives.filter(o=>o.at).map(o=>o.at);assert.notDeepEqual(a,b)
  const last=j.objectives.at(-1);assert.ok(net.route({x:a[0],z:a[1]},{x:b[0],z:b[1]}).length/last.time.limit<9,'needs under 9 m/s')
 }
})
test('saves round-trip and damaged saves are kept, not overwritten',()=>{
 const box={},S=fresh();S.money=1234;S.done.push('m01');S.rep.districts.Tallital=5
 assert.ok(store(box,S));assert.deepEqual(load(box),S)
 assert.equal(parse(JSON.stringify({save_version:1,money:5,hour:3,done:[]})).rep.town,0,'missing fields are filled')
 box[KEY]='{"save_version":1,"money":-4}';assert.equal(load(box),null);assert.ok(box[KEY+'.damaged'])
 assert.throws(()=>parse('{"save_version":99}'))
})
test('version 2 saves keep their money, story and vehicles',()=>{
 const old={save_version:2,player:{x:-70,z:-44,yaw:0,kind:'car',slot:0},health:64,money:2130,items:{map:1},rep:{town:30,districts:{Tallital:20}},rating:{sum:4,count:1},done:['m01','m02','m03','m04'],unlocked:['rest','taxi'],active:null,hour:14.5,weather:'rain',found:['x'],vehicles:[{x:1,z:2,a:0,ok:80},{x:3,z:4,a:0,ok:100}],played:900,free:false,folk:[],record:{arrests:1,fines:200}}
 const s=parse(JSON.stringify(old));assert.equal(s.money,2130);assert.equal(s.paise,213000);assert.equal(s.who,'ayaan');assert.deepEqual(s.done,old.done);assert.equal(s.vehicles[0].id,'v0');assert.equal(s.vehicles[0].ok,80);assert.equal(s.record.fines,200)
 assert.ok(!JSON.stringify(s).includes('"money"'),'one amount is stored, not two');assert.equal(parse(JSON.stringify(s)).money,2130)
})
test('version 3 saves gain a home, clothes and a ticket for everybody',()=>{
 const own={paise:500,health:90,items:{torch:1},unlocked:[],rating:{sum:0,count:0},active:null,player:{x:1,z:2,yaw:0},ledger:[],diary:[],phone:{log:[],threads:{},photos:[],muted:false},rel:{dev:1},worn:null},old={...fresh(),...own,save_version:3,people:{kabir:{...own,paise:900}}};delete old.home;delete old.ticket
 const s=parse(JSON.stringify(old));assert.equal(s.save_version,10);assert.deepEqual(s.looks,{});assert.deepEqual([s.bank,s.fleet,s.people.kabir.bank,s.people.kabir.bonds,s.biz,s.lease],[0,[],0,{},null,null]);assert.deepEqual([s.patients,s.incident,s.met,s.credit],[[],null,{},{}]);assert.deepEqual(s.home,{stash:{},set:{}});assert.deepEqual(s.people.kabir.home,{stash:{},set:{}});assert.equal(s.worn,0);assert.equal(s.ticket,null);assert.equal(s.people.kabir.paise,900);assert.deepEqual(s.items,{torch:1});assert.equal(s.rel.dev,1)
 s.home.stash.torch=2;assert.ok(swap(s,'kabir'));assert.deepEqual(s.home.stash,{},'trunks are not shared');assert.ok(swap(s,'ayaan'));assert.equal(s.home.stash.torch,2)
})
test('version 7 saves keep everybody as they were and gain a fourth person with nothing of theirs',()=>{
 const old={...fresh(),save_version:7,who:'meera',paise:123400,items:{torch:1}};for(const k of ['body','bag','kit','os','begun'])delete old[k]
 old.people={ayaan:{paise:500,health:80,items:{map:1},home:{stash:{cap:1},set:{}},player:{x:5,z:6,yaw:1}}}
 const s=parse(JSON.stringify(old));assert.equal(s.save_version,10);assert.deepEqual(s.looks,{});assert.deepEqual([s.body,s.bag,s.kit,s.os,s.begun],[{},{},{},{},[]]);assert.equal(s.paise,123400);assert.equal(s.people.ayaan.paise,500);assert.deepEqual(s.people.ayaan.bag,{})
 s.bag.big=1;assert.ok(swap(s,'arjun',{paise:1850000,items:{gloves:1}}));assert.equal(s.paise,1850000);assert.deepEqual(s.bag,{},'a pack is not shared');assert.deepEqual(s.items,{gloves:1})
 assert.ok(swap(s,'meera'));assert.equal(s.paise,123400);assert.equal(s.bag.big,1);assert.deepEqual(s.items,{torch:1});assert.equal(s.people.arjun.paise,1850000)
})
test('an unreadable save falls back to the last good one, a newer one is left alone',()=>{
 const box={},s=fresh();s.money=10;store(box,s);s.money=20;store(box,s);box[KEY]=box[KEY].slice(0,50)
 const b=load(box,()=>{});assert.equal(b.money,10);assert.ok(b.recovered&&box[KEY+'.damaged'])
 box[KEY]='{"save_version":99}';assert.equal(load(box,()=>{}),null);assert.equal(box[KEY+'.damaged'],'{"save_version":99}')
 assert.equal(store({set [KEY](v){throw new Error('full')},get [KEY](){return undefined}},s),false)
 assert.ok(keep(box,2,s));assert.equal(peek(box,2).money,20);assert.equal(peek(box,3),null)
})
test('money moves once, in whole paise, and never below nothing',()=>{
 const s=fresh();s.money=100;assert.ok(commit(s,{id:'a',paise:-4050,why:'tea'}).ok);assert.equal(s.paise,5950);assert.equal(commit(s,{id:'a',paise:-4050,why:'tea'}).reason,'repeat');assert.equal(s.paise,5950)
 assert.equal(commit(s,{paise:-6000,why:'x'}).reason,'funds');assert.equal(s.ledger.length,1);assert.throws(()=>commit(s,{paise:.5,why:'x'}));assert.equal(parse(JSON.stringify(s)).seen[0],'a','ids survive a reload')
 assert.equal(inr(123456),'₹1,23,456');assert.equal(inr(59.5),'₹59.50')
})
test('changing hands keeps purses, pockets and pages apart',()=>{
 const s=fresh();s.money=500;s.items.map=1;s.hour=13;s.weather='storm';assert.ok(swap(s,'kabir',{paise:90000,items:{torch:1}}))
 assert.equal(s.money,900);assert.deepEqual(s.items,{torch:1});assert.equal(s.hour,13);assert.equal(s.weather,'storm');s.money=850
 const t=parse(JSON.stringify(s));assert.ok(swap(t,'ayaan'));assert.equal(t.money,500);assert.deepEqual(t.items,{map:1});assert.equal(t.people.kabir.paise,85000);assert.ok(!swap(t,'ayaan')&&!swap(t,'nobody'))
})
test('fuel: the brief\'s own example, overfilling, an empty tank and a stopped pump',()=>{
 const s=fresh();s.money=1000;const c={...condition('v0','taxi'),fuel:12000},buy=(want,id,stop)=>{const p=pumping(c,'taxi',{want,paise:s.paise,rate:10000});for(let i=0;!p.done&&i<9999;i++){p.tick(1/60);if(stop&&p.given>=stop)p.cancel()}const r=commit(s,{id,paise:-p.paise,why:'Petrol'});return {p,r}}
 assert.ok(buy(5000,'pump1').r.ok);assert.equal(c.fuel,17000);assert.equal(s.money,500);assert.equal(commit(s,{id:'pump1',paise:-50000,why:'Petrol'}).reason,'repeat');assert.equal(s.money,500)
 buy(40000,'pump2');assert.equal(c.fuel,22000,'limited by money');assert.equal(s.money,0);assert.equal(pumping(c,'taxi',{want:1000,paise:0}).why,'funds')
 s.money=9000;buy(99000,'pump3');assert.equal(c.fuel,tank('taxi').cap,'limited by the tank');assert.equal(s.money,7200)
 c.fuel=1000;const {p}=buy(9000,'pump4',3000);assert.equal(p.why,'stopped');assert.equal(c.fuel,1000+p.given);assert.ok(p.given>=3000&&p.given<3100);assert.equal(s.paise,720000-p.given*10)
 c.fuel=3;let dry=false;for(let i=0;i<600&&!dry;i++)dry=burn(c,'taxi',{force:3000,speed:12},1/60);assert.ok(dry);assert.equal(c.fuel,0);assert.ok(effect(c).dead);assert.ok(!burn(c,'taxi',{force:3000,speed:12},1/60)&&c.fuel===0)
})
test('fuel use follows the work, not the frame rate',()=>{
 const run=hz=>{const c={...condition('a','taxi'),fuel:40000};for(let i=0;i<60*hz;i++)burn(c,'taxi',{force:900,speed:10},1/hz);return 40000-c.fuel},a=run(30),b=run(120);assert.ok(Math.abs(a-b)<4,a+' and '+b)
 const at=(force,speed)=>{const c={...condition('a','taxi'),fuel:40000};for(let i=0;i<3600;i++)burn(c,'taxi',{force,speed},1/60);return 40000-c.fuel};assert.ok(at(0,0)>50&&at(0,0)<at(600,10)&&at(600,10)<at(2400,10),'idle, flat, uphill')
 const c=condition('a','taxi');assert.deepEqual(c,condition('a','taxi'));c.tyres=.1;c.coolant=.1;const bad=effect(c);assert.ok(bad.grip<1&&bad.pull<1&&estimate(c)>=2150);for(const p of PARTS)service(c,p.id);assert.equal(effect(c).grip,1);assert.equal(estimate(c),0)
})
test('calls: one line, every ending logged once',()=>{
 let t=100;const log=[],said=[],plans={dev:{answer:true,after:1},tara:{answer:false,why:'asleep',voicemail:true},kabir:{answer:false,why:'busy'}},P=createCalls({now:()=>t,resolve:id=>plans[id],log:()=>log,emit:(k,c)=>said.push(k+':'+c.who)})
 const run=s=>{for(let i=0;i<s*60;i++){t+=1/60;P.tick(1/60)}}
 assert.ok(P.dial('dev')&&!P.dial('tara'));run(2);assert.equal(P.call.state,'connected');assert.ok(!P.ring('tara'),'second caller is turned away');assert.equal(log[0].state,'missed');run(3);assert.ok(P.hang());assert.equal(log[0].state,'answered');assert.ok(log[0].talk>=3);assert.equal(P.hang(),null)
 P.dial('tara');run(9);assert.equal(log[0].state,'voicemail');P.dial('kabir');run(3);assert.equal(log[0].state,'busy');P.dial('dev');P.hang();assert.equal(log[0].state,'cancelled')
 P.ring('dev');run(20);assert.equal(log[0].state,'missed');P.ring('dev');P.decline();assert.equal(log[0].state,'declined');P.ring('dev');P.answer();P.interrupt();assert.equal(log[0].state,'interrupted');P.ring('dev');P.interrupt();assert.equal(log[0].state,'missed');assert.ok(!P.busy)
 assert.equal(log.length,9)
})

test('shops: data, hours and cut-outs',()=>{
 assert.equal(new Set([...data.stores,...data.stalls].map(s=>s.id)).size,data.stores.length+data.stalls.length)
 for(const s of data.stalls)assert.ok(['market','temple','walk','ropeA','ropeB','snow','zoo','golf'].includes(s.place))
 for(const s of [...data.stores,...data.stalls]){
  assert.ok(s.name&&s.sign&&s.keeper&&s.hello&&s.bye&&(s.place||s.at.every(Number.isFinite)),s.id);assert.ok(s.opens>=0&&s.closes<=24&&s.opens<s.closes,s.id)
  assert.ok((s.items.length||['school','police','bank','service','cyber','fire','showroom'].includes(s.kind))&&s.items.length<9)
  for(const i of s.items){assert.ok(i.price>0);assert.equal([i.heal!=null,!!i.keep,i.rest!=null,!!i.lamp,!!i.pass,!!i.pack].filter(Boolean).length,1,i.id+' needs one effect');if(i.keep)assert.ok(data.items[i.id]||Bag.NEW[i.id],i.id+' has no name')}
 }
 const day={opens:9,closes:21},late={opens:18,closes:2},always={opens:0,closes:24}
 assert.deepEqual([8.9,9,20.9,21].map(h=>openAt(day,h)),[false,true,true,false])
 assert.deepEqual([17,18,1.9,2].map(h=>openAt(late,h)),[false,true,true,false]);assert.ok(openAt(always,0)&&openAt(always,23.99))
 assert.deepEqual(clip([[0,0],[2,0],[2,2],[0,2]],1,0,1),[[0,0],[1,0],[1,2],[0,2]])
})

// esbuild's define only touches names nobody declared, so every unknown name in the bundle shows up here.
test('no undeclared names in the game code',async()=>{
 const {buildSync}=await import('esbuild'),root=new URL('../src/',import.meta.url),names=new Set()
 for(const f of fs.readdirSync(root,{recursive:true}))if(String(f).endsWith('.js'))for(const [n] of fs.readFileSync(new URL(String(f).replaceAll('\\','/'),root),'utf8').matchAll(/(?<![\w$])[A-Za-z_$][\w$]*/g))names.add(n)
 const words='await break case catch class const continue debugger default delete do else enum export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield async of get set arguments eval'.split(' ')
 const known='sessionStorage speechSynthesis ImageData XMLSerializer decodeURIComponent encodeURIComponent Blob MediaRecorder SpeechSynthesisUtterance URL WebSocket DataView Proxy createImageBitmap dev Array ArrayBuffer Audio AudioContext Boolean Date Error Float64Array Int32Array Float32Array GainNode Image Infinity Int16Array Int8Array JSON Map Math NaN Number Object Promise RegExp Set String Symbol Uint16Array Uint32Array Uint8Array Uint8ClampedArray WeakMap WeakSet addEventListener atob cancelAnimationFrame clearInterval clearTimeout console devicePixelRatio document fetch globalThis innerHeight innerWidth isFinite isNaN localStorage location navigator onblur onkeydown onkeyup onmousemove onresize onpointermove parseFloat parseInt performance queueMicrotask requestAnimationFrame screen setInterval setTimeout structuredClone undefined webkitAudioContext window matchMedia'.split(' ')
 const define={};for(const n of names)if(!words.includes(n)&&!known.includes(n))define[n]='missing__'+n
 const out=buildSync({entryPoints:['src/main.js'],absWorkingDir:new URL('..',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),bundle:true,write:false,format:'iife',external:['three','three/*'],define,logLevel:'error'}).outputFiles[0].text
 assert.deepEqual([...new Set([...out.matchAll(/missing__([\w$]+)/g)].map(m=>m[1]))].sort(),[])
})

test('both bus lines follow the roads and the one-way Mall',()=>{
 const one=e=>/^(Upper|Lower) Mall Road$/.test(e.name||''),far=(e,n)=>e.a===n?e.b:e.a
 for(const L of data.bus.lines){
  const on=L.stops.map(id=>data.bus.stops.find(s=>s.id===id)),t=line(net,one,on);assert.ok(t&&on.every(Boolean),L.id);assert.equal(t.stops.length,on.length)
  t.legs.forEach((l,i)=>{assert.ok(l.e.w>=3,'too narrow for a bus');if(one(l.e))assert.equal(l.from,l.e.a,'against the one-way');if(i)assert.equal(far(t.legs[i-1].e,t.legs[i-1].from),l.from,'legs must join')})
  assert.ok(t.stops[0].s>=95,'room for the run-up');t.stops.forEach((q,i)=>{assert.ok(Math.hypot(q.x-on[i].at[0],q.z-on[i].at[1])<4,'passes '+q.name);if(i)assert.ok(q.s>t.stops[i-1].s+100,'stops in order');if(i)assert.equal(fareFor(q.s-t.stops[0].s)%5,0)})
 }
 assert.equal(busOpen(12,'clear'),'');assert.ok(busOpen(23,'clear'));assert.ok(busOpen(12,'snow'));assert.equal(boatOpen(12,'rain'),'');assert.ok(boatOpen(19,'clear')&&boatOpen(12,'storm'))
})
test('the timetable keeps its word',()=>{
 const L=data.bus.lines[0],n=departures(L,0,3,9.5,'clear',4);assert.deepEqual(n.map(d=>d.at),[10,11,12,13]);assert.deepEqual(departures(L,0,3,9.5,'clear',4),n,'the same answer twice')
 assert.equal(slotAt(L,2,10),10+2*L.gap/60);assert.equal(departures(L,0,3,20.9,'clear').length,0,'none after the last')
 let late=0,off=0;for(let day=1;day<60;day++)for(let h=6;h<=20;h++){const c=running(L,day,h,'clear'),s=running(L,day,h,'storm');assert.ok(!c.off&&c.late>=0&&c.late<=9);late+=c.late>1;off+=s.off;assert.ok(s.late>=c.late)}
 assert.ok(late>100&&late<400,'some run late: '+late);assert.ok(off>150&&off<400,'storms take some off: '+off);assert.ok(departures(L,0,3,9.5,'snow').every(d=>d.off))
 // A late bus is still ahead until it has really come.
 for(let day=1;day<40;day++){const d=departures(L,0,day,9.5,'clear',1)[0];if(d.late>3){assert.equal(departures(L,0,day,10+1/60,'clear',1)[0].n,d.n);return}}assert.fail('no late bus found')
})
test('a boat glides, turns and never leaves the water',()=>{
 const pool=(x,z)=>Math.hypot(x,z)<14,go=(b,s,i)=>{for(let k=0;k<s*60;k++){row(b,1/60,i,pool);assert.ok(Math.hypot(b.x,b.z)<14&&Number.isFinite(b.u+b.v+b.w+b.h))}return b}
 const b=go(boat(0,0,0),4,{gas:1});assert.ok(b.z<-3&&Math.abs(b.x)<.1,'forward is where the bow points');assert.ok(go(boat(0,0,0),4,{steer:1}).h>.4)
 for(let k=0;k<12;k++){const c=go(boat(0,0,k*Math.PI/6),20,{gas:1});assert.ok(fits(c,pool),'hull in the water');const h=c.h;go(c,8,{steer:k%2?1:-1});assert.ok(Math.abs(c.h-h)>1,'can turn at the bank')}
})

test('a lift never leaves with a door open, minds people and stops kindly in a power cut',()=>{
 const L=createLift([0,3.1]),run=(s,blocked)=>{const out=[];for(let i=0;i<s*60;i++){const w=L.tick(1/60,blocked);if(w)out.push(w);assert.ok(L.state!=='moving'||L.doors.every(d=>d===0),'moving with a door open');assert.ok(L.y>=-1e-9&&L.y<=3.1+1e-9,'past the last floor')}return out}
 assert.ok(L.call(1));assert.deepEqual(run(10),['depart','arrive']);assert.equal(L.at,1);assert.equal(L.doors[1],1)
 L.call(0);assert.deepEqual(run(20,i=>i===1),[],'waits while somebody stands in the doorway');assert.equal(L.doors[1],1)
 run(2.2);assert.equal(L.state,'closing');assert.ok(run(.2,i=>i===1).includes('reopen'));assert.equal(L.bumped,1)
 run(12);assert.equal(L.at,0);run(8);assert.equal(L.state,'idle')
 L.call(1);run(1.4);assert.equal(L.state,'moving');L.cut();assert.equal(L.call(1),false);run(20);assert.equal(L.y,0,'down to the floor below');assert.equal(L.doors[0],1,'and lets everybody out');L.restore();run(9);assert.equal(L.state,'idle');assert.equal(createLift([0,3]).call(5),false)
})
test('one bed to a person, two for the street, home the next day',()=>{
 const S=fresh();assert.ok(admit(S,4,'street'));assert.ok(!admit(S,4,'street'));admit(S,9,'street');assert.deepEqual(S.patients.map(p=>p.bed).sort(),[0,1]);admit(S,11,'street');assert.equal(S.patients.length,2);assert.equal(new Set(S.patients.map(p=>p.bed)).size,2)
 assert.equal(discharge(S).length,0);S.day++;S.hour=6;assert.equal(discharge(S).length,2);assert.equal(S.patients.length,0)
})
test('the week: events in dry weather, places by the hour, busier evenings by the lake',()=>{
 assert.deepEqual(happening(6,13).map(e=>e.id),['fair']);assert.deepEqual(happening(7,13).map(e=>e.id),['fair']);assert.equal(happening(6,13,'rain').length,0);assert.equal(happening(1,13).length,0);assert.equal(ahead(2,12).length,4);for(const e of ahead(2,12))assert.ok(e.days.includes(e.day%7))
 for(const e of EVENTS)assert.ok(e.from<e.to&&e.at.every(Number.isFinite))
 const D=data.days.dev;assert.equal(whereabouts(D,2),null);assert.equal(whereabouts(D,9),'dev_stand');for(const [id,L] of Object.entries(data.days)){assert.ok(data.characters[id]);assert.ok(L.every(([h,p],i)=>(!i||h>L[i-1][0])&&(p===null||Array.isArray(p)||data.places[p])),id)}
 assert.ok(bustle('lake',18,2)>bustle('lake',11,2))
 assert.equal(showing(SHOWS[0]+.5).t,30);assert.equal(showing(12.5).next,14);assert.equal(showing(22).next,null)
})
test('chance meetings: two a day, not again within a week, and word comes back once',()=>{
 const S=fresh(),all=new Set();for(S.day=1;S.day<40;S.day++){const T=today(S);assert.equal(T.length,2);assert.notEqual(T[0].id,T[1].id);T.forEach(o=>all.add(o.id))}assert.equal(all.size,Object.keys(MEET).length,'everybody turns up')
 S.day=3;const o=today(S)[0];settle(S,o.id,'good');S.day=4;S.hour=12;assert.ok(!today(S).some(q=>q.id===o.id));assert.equal(news(S).length,MEET[o.id].later.good?1:0);assert.equal(news(S).length,0);S.day=10;assert.doesNotThrow(()=>waiting(S))
 for(const [id,M] of Object.entries(MEET)){assert.ok(data.characters[M.who],id);for(const p of M.at)assert.ok(data.places[p],id+' '+p);const J=M.job?.([0,0]);if(J)for(const q of J.objectives){assert.ok(types.includes(q.type));for(const i of [...q.gives||[],...q.takes||[]])assert.ok(data.items[i],i)}if(M.later.gift)assert.ok(data.items[M.later.gift])}
 for(const q of data.quiz)assert.ok(q.a[q.right]&&q.say)
})

import * as C from '../src/commerce.js'
import {drive,place as put,newState,SPECS} from '../src/drive.js'
test('stock runs down and comes back, and money is never made by buying and selling back',()=>{
 const S=fresh(),shop={id:'t',items:[{id:'torch',name:'Torch',price:300,keep:true},{id:'tea',name:'Tea',price:20,heal:5}]},i=shop.items[0];S.day=3
 const n=C.shelf(S,shop,i);assert.ok(n>0);for(let k=0;k<n;k++)assert.ok(C.take(S,shop,i));assert.ok(!C.take(S,shop,i));assert.equal(C.shelf(S,shop,i),0);S.day=4;assert.ok(C.shelf(S,shop,i)>0)
 for(const p of [5,20,300,4000])assert.ok(C.fetches(p)<=Math.max(5,p*.4))
})
test('one payment comes from one place, once',()=>{
 const S=fresh();S.paise=1000;S.bank=9000;assert.ok(C.charge(S,{id:'x',paise:5000,why:'a'}).bank);assert.deepEqual([S.paise,S.bank],[1000,4000]);assert.equal(C.charge(S,{id:'x',paise:5000,why:'a'}).ok,false);assert.equal(C.charge(S,{id:'x',paise:100,why:'a'}).ok,false);assert.equal(C.charge(S,{paise:5001,why:'b'}).reason,'funds');assert.equal(C.charge(S,{paise:1000,why:'c'}).bank,undefined);assert.throws(()=>C.charge(S,{paise:-5,why:'d'}))
})
test('the cafe books always balance, in every weather, however it is run',()=>{
 for(const weather of ['clear','rain','storm','snow'])for(const staff of [1,2,3]){const B=C.venture(1,8);B.staff=staff;C.cover(B,1500);let day=1,hour=8;for(let i=0;i<24*20;i++){hour++;if(hour>=24){hour-=24;day++}if(hour===9)for(const g of Object.keys(C.PANTRY))if(B.stock[g]<8)C.order(B,g,day,hour);C.trade(B,{day,hour,weather});assert.ok(C.balanced(B),weather+staff+' '+day+':'+hour);assert.ok(B.cash>=0);for(const n of Object.values(B.stock))assert.ok(n>=0)}assert.ok(B.books.length>=7)}
})
// ---- the proving ground: a flat, empty square, and a slope
const proving=(kind,{gas=1,steer=0,grip=1,slope=0,t=20,from=0,until=()=>false,hand=false})=>{const floorY=(x,z)=>-z*slope,s=put(newState(),kind,0,0,0,from,floorY),env={floorY,contact:()=>null};let n=0;while(n<t*60&&!until(s)){drive(s,1/60,{gas,steer,grip,hand},env);n++}return {s,t:n/60,d:Math.hypot(s.x,s.z)}}
test('proving ground: pulling away, stopping, turning and hills are plausible',()=>{
 const R={}
 for(const kind of ['car','bike']){
  const up=proving(kind,{until:s=>s.u>=60/3.6}),dry=proving(kind,{gas:-1,from:60/3.6,until:s=>s.u<.3}),wet=proving(kind,{gas:-1,from:60/3.6,grip:.76,until:s=>s.u<.3}),snow=proving(kind,{gas:-1,from:60/3.6,grip:.58,until:s=>s.u<.3})
  R[kind]={to60:+up.t.toFixed(1),dry:+dry.d.toFixed(1),wet:+wet.d.toFixed(1),snow:+snow.d.toFixed(1)}
  assert.ok(up.t>2.5&&up.t<12,kind+' 0-60 '+up.t);assert.ok(dry.d>10&&dry.d<26,kind+' dry stop '+dry.d);assert.ok(wet.d>dry.d*1.02&&snow.d>wet.d*1.1,kind+' '+JSON.stringify(R[kind]))
  const hill=proving(kind,{slope:.18,t:8});assert.ok(hill.s.u>6,kind+' climbs one in five: '+hill.s.u);const held=proving(kind,{slope:.18,gas:0,t:6});assert.ok(Math.abs(held.s.u)<.4,kind+' does not roll away '+held.s.u)
  const ring=proving(kind,{gas:.12,steer:1,from:3,t:12});assert.ok(Math.abs(ring.s.h)>3,kind+' comes round');assert.ok([ring.s.x,ring.s.z,ring.s.h].every(Number.isFinite))
  const a=proving(kind,{gas:.7,steer:.4,t:5}).s,b=proving(kind,{gas:.7,steer:.4,t:5}).s;assert.deepEqual([a.x,a.z,a.h],[b.x,b.z,b.h],'the same input gives the same drive')
 }
 console.log('proving',JSON.stringify(R))
})
import {intent,COMFORT} from '../src/vr.js'
test('in a headset one push of the stick turns or jumps once',()=>{let h={},n=0,j=0;for(let i=0;i<30;i++){const r=intent([0,-1,1],h);h=r.h;if(r.o.turn)n++;if(r.o.jump)j++}assert.deepEqual([n,j],[1,1]);let r=intent([0,0,0],h);r=intent([0,0,-1],r.h);assert.equal(r.o.turn,-COMFORT.turn);assert.ok(intent([0,-1,0],{},{smooth:true}).o.walk>1)})
test('version 6 saves open with quiet ground, no plots and an empty post',()=>{
 const old={save_version:6,paise:1200,hour:9,day:4,weather:'rain',done:['m01'],who:'meera',player:{x:1,z:2,yaw:0}}
 const s=parse(JSON.stringify(old));assert.equal(s.save_version,10);assert.deepEqual(s.looks,{});assert.deepEqual([s.land,s.tremors,s.plots,s.post,s.net],[null,false,[],[],null]);assert.deepEqual([s.paise,s.day,s.who,s.done.length],[1200,4,'meera',1])
 // A write that fails leaves the earlier text readable.
 const box={};assert.ok(store(box,s));const good=box[KEY];const full=new Proxy(box,{set(){throw new Error('full')}});const said=console.error;console.error=()=>{};assert.equal(store(full,{...s,day:5}),false);console.error=said;assert.equal(box[KEY],good);assert.equal(load(box).day,4)
})
test('the hired boat floats on the waves and answers to weight',()=>{
 const run=(o,secs=12,from={})=>{const f={...from};for(let k=0;k<secs*60;k++)afloat(f,1/60,{x:0,z:0,h:.4,t:0,wind:0,...o,...(o.moving?{t:k/60}:{})});return f}
 const flat={t:0},empty=run(flat),one=run({load:[[72,0,-.12]]}),stern=run({load:[[72,0,1.2]]}),side=run({load:[[72,.4,0]]}),two=run({load:[[72,0,-.12],[70,0,1.2]]})
 assert.ok(one.y<empty.y-.015&&two.y<one.y-.015&&two.y>-.12,'she sinks a little with each person')
 assert.ok(stern.p>empty.p+.01&&stern.p<.06,'weight aft lifts the bow');assert.ok(side.r<empty.r-.02&&side.r>-.12,'weight to starboard puts that side down')
 const storm={};let up=0,lean=0;for(let k=0;k<3600;k++){afloat(storm,1/60,{x:3,z:4,h:1,t:k/60,wind:1,load:[[72,0,-.12]]});up=Math.max(up,Math.abs(storm.y));lean=Math.max(lean,Math.abs(storm.r));assert.ok(Number.isFinite(storm.y+storm.p+storm.r))}
 assert.ok(up>.05&&up<.35&&lean>.02&&lean<.34,'a storm tosses her about without turning her over: '+up+' '+lean)
 const slow={};afloat(slow,.5,{x:0,z:0,h:0,t:0});assert.ok(Math.abs(slow.y)<.2,'a long frame does no harm');assert.ok(Math.abs(swell(1,2,3,0))<.02)
})

// ---- Pahad Desk
const town=(o={})=>{const S=fresh();S.hour=10.02;S.day=3;S.paise=200000;return Object.assign(S,o)},freeSeat=(S,h=1)=>{for(let n=1;n<=8;n++){const r=D.book(S,{seat:n,from:D.now(S),hours:h});if(r.ok)return r.ok}for(S.hour=8;S.hour<21;S.hour+=1)for(let n=1;n<=8;n++){const r=D.book(S,{seat:n,from:D.now(S),hours:h});if(r.ok)return r.ok}}
test('files keep their id, their place and their limits',()=>{
 const S=town(),a=D.make(S,'ayaan',{name:'List',data:{text:'one'}}).ok,b=D.make(S,'ayaan',{name:'list',data:{text:'two'}}).ok;assert.equal(b.name,'list (2)')
 const f=D.make(S,'ayaan',{name:'Trip',kind:'folder',in:'papers'}).ok;assert.ok(D.move(S,'ayaan',a.id,f.id).ok);assert.ok(D.move(S,'ayaan',f.id,f.id).no,'a folder does not go into itself');assert.equal(a.id,D.person(S,'ayaan').files[a.id].id)
 const c=D.duplicate(S,'ayaan',f.id).ok;assert.equal(D.inside(D.person(S,'ayaan'),c.id).length,1,'a copied folder brings what is in it');D.write(S,'ayaan',a.id,{text:'changed'});assert.equal(D.inside(D.person(S,'ayaan'),c.id)[0].data.text,'one','a copy is its own')
 D.trash(S,'ayaan',f.id);assert.equal(D.find(D.person(S,'ayaan'),'list').some(q=>q.id===a.id),false);D.restore(S,'ayaan',f.id);assert.ok(D.find(D.person(S,'ayaan'),'list').some(q=>q.id===a.id));D.trash(S,'ayaan',f.id);D.empty(S,'ayaan');assert.equal(D.person(S,'ayaan').files[a.id],undefined)
 assert.ok(D.make(S,'ayaan',{name:'big',data:'x'.repeat(D.CAP.bytes)}).no);let r;for(let i=0;i<200;i++)r=D.make(S,'ayaan',{name:'n'+i,data:1});assert.ok(r.no);assert.ok(D.trash(S,'ayaan','pictures').no)
})
test('a terminal is paid for once and never shared',()=>{
 const S=town(),was=S.paise,s=freeSeat(S);assert.ok(s);assert.equal(was-S.paise,3000);assert.ok(D.book(S,{seat:s.seat,from:s.from,hours:1}).no);assert.ok(D.book(S,{seat:4,from:D.now(S),hours:1}).no,'four is broken')
 assert.ok(D.sitDown(S,s.id).ok);S.who='meera';assert.ok(D.sitDown(S,s.id).no,'only who booked it');S.who='ayaan';S.hour=(s.until%24)+.01;let over=0;D.tick(S,.1,{worth:()=>0,over:()=>over++});D.tick(S,.1,{worth:()=>0,over:()=>over++});assert.equal(over,1);assert.equal(s.state,'over')
 const T=town(),g=(()=>{for(let n=1;n<=8;n++){const r=D.book(T,{seat:n,from:D.now(T),hours:.5,asGuest:true});if(r.ok)return r.ok}})();if(g){D.sitDown(T,g.id);D.make(T,g.as,{name:'secret',data:1});D.leave(T,g.id);assert.equal(D.net(T).people[g.as],undefined,'a guest leaves nothing')}
})
test('a page is charged once, waits for paper, and is only ever in one place',()=>{
 const S=town(),doc=TEMPLATES.poster(),was=S.paise;D.net(S).shop.paper=1;const j=D.print(S,'ayaan',{name:'Poster',doc,copies:2,colour:true}).ok;let seen=[];const go=n=>{for(let i=0;i<n;i++){const r=D.printer(S,1);if(r)seen.push(r.what)}};go(20);assert.deepEqual(seen,['page','empty']);assert.equal(S.paise,was,'nothing is owed before it is done')
 assert.ok(D.refill(S,'paper').ok);const paid=S.paise;go(20);assert.equal(j.state,'tray');assert.equal(paid-S.paise,3000);assert.ok(D.cancel(S,j.id).no);D.collect(S);D.collect(S);assert.equal(D.mine(S).length,2);assert.equal(S.items.sheet,2)
 const h=D.mine(S)[0];D.hang(S,h.id,'wool');assert.ok(D.hang(S,h.id,'cafe').no);assert.equal(S.items.sheet,1);assert.equal(D.onWall(S,'wool').id,h.id);S.who='meera';assert.equal(D.mine(S).length,0,'sheets are not shared');S.who='ayaan';D.unhang(S,'wool');assert.equal(D.mine(S).length,2)
 const k=D.print(S,'ayaan',{name:'x',doc}).ok,m=S.paise;D.cancel(S,k.id);go(9);assert.equal(S.paise,m);assert.equal(k.state,'off')
})
test('an order takes real stock, is paid once and comes back whole when called off',()=>{
 const S=town(),c=D.catalogue(S,data.stores).find(q=>q.stock===1||q.stock>1),was=S.paise,o=D.order(S,data.stores,c.key,{ship:'post'}).ok;assert.ok(o);assert.equal(D.catalogue(S,data.stores).find(q=>q.key===c.key).stock,c.stock-1);assert.equal(was-S.paise,(c.price+D.POSTAGE)*100);assert.equal(S.post.filter(q=>q.order===o.id).length,1)
 assert.ok(D.callOff(S,o.id).ok);assert.ok(D.callOff(S,o.id).no);assert.equal(S.paise,was);assert.equal(S.post.length,0);assert.equal(D.catalogue(S,data.stores).find(q=>q.key===c.key).stock,c.stock)
 const p=D.order(S,data.stores,c.key).ok;assert.equal(D.pickup(S,p.store).length,1);assert.equal(D.pickup(S,p.store).length,0);assert.equal(S.items[p.item],1)
 S.paise=100;assert.ok(D.order(S,data.stores,c.key).no)
})
test('the attendant sees seats and pages, never what is on them',()=>{const S=town();D.make(S,'ayaan',{name:'private words',data:{text:'secret'}});D.print(S,'ayaan',{name:'private words',doc:TEMPLATES.poster()});const t=JSON.stringify(D.board(S));assert.ok(!/private|secret|ayaan/.test(t),t);assert.equal(D.board(S).seats.length,8)})
test('the little language runs, stops and explains itself',()=>{
 for(const e of EXAMPLES){const r=runCode(e.src);assert.equal(r.error,null,e.name+' '+JSON.stringify(r.error))}
 assert.match(runCode('repeat 99999 { repeat 99999 { say(1) } }').error.text,/./);assert.ok(runCode('let a = 1\nrepeat 99999 { a = a + 1 }').steps<=LIMITS.steps+1)
 for(const bad of ['say(process)','constructor("x")','say(__proto__)','window','fetch("a")','say("a"','let','repeat','1/0 {','toString()'])assert.ok(runCode(bad).error,bad);assert.equal(runCode('say(2 + 3 * 4)').lines[0],'14');assert.equal(runCode('say(1)\nsay(nope)').error.line,2)
})
test('every morning and every order in the two games can be won',()=>{
 for(let l=1;l<=12;l++){const L=P.ridge(l);let s=P.ridgeBegin(L);for(const to of P.ridgeAnswer(L)){s=P.ridgeGo(L,s,to);assert.ok(s)}assert.equal(P.ridgeState(L,s),'won','ridge '+l);assert.equal(s.t,L.par);const M=P.loom(l);assert.ok(P.loomWon(M,M.answer),'loom '+l);assert.ok(M.answer.length<=M.passes);assert.ok(!P.loomWon(M,[]))}
})
test('a design cannot carry anything but a drawing',()=>{const t=svg({size:'poster',bg:'"><script>x</script>',els:[{t:'text',x:0,y:0,w:100,h:20,s:12,c:'red" onload="x',text:'<img src=x onerror=1>'},{t:'photo',img:'https://example.com/a.png',x:0,y:0,w:9,h:9},{t:'icon',i:'"><b>',x:0,y:0,w:9,h:9,c:'#000000'}]});assert.ok(!/<script|<img|onload="|example\.com|<b>/.test(t),t)})
test('people, orders and sheets come back from a save',()=>{const S=town();D.make(S,'ayaan',{name:'keep me',data:{text:'x'}});D.print(S,'ayaan',{name:'p',doc:TEMPLATES.menu()});for(let i=0;i<9;i++)D.printer(S,1);D.collect(S);D.hang(S,D.mine(S)[0].id,'wool');const box={};store(box,S);const T=load(box);assert.ok(Object.values(T.net.people.ayaan.files).some(f=>f.name==='keep me'));assert.equal(D.onWall(T,'wool').name,'p')})

// ---- land and houses
const pattern=(k,p)=>L.settleOn(L.STARTERS[k](p),p),dry={weather:()=>'clear',pay:()=>true}
test('every pattern stands on every plot, and no furniture shuts anybody in',()=>{
 for(const p of data.plots)for(const k in L.STARTERS){const q=pattern(k,p);assert.deepEqual(L.faults(q,p),[],p.id+' '+k);const F=L.furnish(q).out;assert.ok(F.length>4,p.id+' '+k+' '+F.length)
  for(const o of F)for(const s of q.stairs)if(o.level===s.level||o.level===s.level+1)assert.equal(L.onFlight(s,o.u,o.v,0),null,o.name+' on the stairs of '+p.id+' '+k)}
})
test('a plan nobody could use is refused with the place that is wrong',()=>{
 const p=data.plots[0],q=pattern('stay',p),bad=(f,re)=>{const c=L.clone(q);f(c);const F=L.faults(c,p);assert.ok(F.some(x=>re.test(x.text)),re+' in '+JSON.stringify(F));assert.ok(F.every(x=>x.at.every(Number.isFinite)))}
 bad(c=>{c.levels[0].doors=c.levels[0].doors.slice(0,1)},/./);bad(c=>{c.stairs=[]},/stairs|upstairs|get/i);bad(c=>{c.levels[0].rooms[0].d+=30},/./);bad(c=>{c.levels[0].rooms[1].u=c.levels[0].rooms[0].u;c.levels[0].rooms[1].v=c.levels[0].rooms[0].v},/./)
})
test('every job is finished, by every firm and yard, and every nail is accounted for',()=>{
 let n=0;for(const p of data.plots)for(const k in L.STARTERS)for(const firm in L.FIRMS)for(const yard in L.YARDS){const paid={},q=pattern(k,p),job=L.begin(q,p,{firm,yard,day:2,hour:9,id:'t'+n++,owner:'ayaan'}),ctx={weather:d=>d%5===0?'rain':'clear',shut:(d,h)=>d===7&&h<12,pay:(id,rs)=>{assert.ok(!paid[id],'paid twice '+id);paid[id]=rs;return true}}
  L.catchUp(job,200,9,ctx);assert.equal(job.state,'ready',p.id+' '+k+' '+firm+' '+yard+' stops at '+JSON.stringify(L.openStages(job,'clear').map(o=>[o.s.id,o.why])))
  for(const m in job.stock){const s=job.stock[m];assert.ok(Math.abs(s.delivered-s.used-s.damaged+s.reclaimed)<.02,m+' '+JSON.stringify(s));assert.ok(Math.abs(s.returned-s.damaged)<.01)}
  assert.equal(Object.values(paid).reduce((a,b)=>a+b,0),job.wages)}
 assert.equal(n,data.plots.length*3*Object.keys(L.FIRMS).length*Object.keys(L.YARDS).length)
})
test('looking in once or every hour gives the same building site',()=>{
 const p=data.plots[1],a=L.begin(pattern('cottage',p),p,{firm:'bisht',yard:'bhimtal',day:1,hour:8,id:'x',owner:'meera'}),b=L.clone(a);L.catchUp(a,14,16,dry);for(let d=1;d<=14;d++)for(let h=d===1?8:0;h<24&&(d<14||h<=16);h++)L.catchUp(b,d,h,dry);assert.deepEqual(a.stages,b.stages);assert.equal(a.wages,b.wages)
 const c=L.clone(b);L.catchUp(b,14,16,dry);assert.deepEqual(b,c,'nothing happens twice in one hour')
})
test('without money the site waits, and calling it off pays back what never came',()=>{
 const p=data.plots[0],job=L.begin(pattern('shop',p),p,{firm:'himgiri',yard:'haldwani',day:1,hour:9,id:'y',owner:'ayaan'});L.catchUp(job,9,16,{...dry,pay:()=>false});assert.equal(job.wages,0);assert.equal(L.progress(job),0);const all=job.quote.goods+job.deposit,r=L.callOff(job);assert.ok(r.total>all*.4&&r.total<=all,r.total+' of '+all)
})
test('the machines on a site can be worked well and badly, and they always end',()=>{
 for(const k in L.MACHINES){for(const hold of [()=>false,()=>true,m=>m.x<.5,m=>m.x<-.0]){const m=startMachine(k);for(let i=0;i<60*40&&!m.done;i++)stepMachine(m,1/60,hold(m));assert.ok(m.done||k==='truck'||k==='mixer',k+' never ends');assert.ok(m.score>=0&&m.score<=1)}}
 const m=startMachine('mixer');let full=false;for(let i=0;i<6000&&!m.done;i++){full||=m.x>.65;stepMachine(m,1/60,!full)}assert.ok(m.score>.8,'mixer '+m.score)
})
import * as Body from '../src/body.js'
import * as Bag from '../src/bag.js'
const someone=(who='arjun',on=false)=>({...fresh(),who,needs:{on,food:90,rest:90}})
test('a body tires, mends, learns slowly and is let off lightly on the gentle setting',()=>{
 const s=someone('ayaan'),r=someone('ayaan',true);for(let i=0;i<60;i++){Body.live(s,1,{});Body.live(r,1,{})}
 assert.ok(s.needs.food>=35&&s.body.water>=35,'gentle needs stop at a third');assert.equal(r.body.water,0);assert.deepEqual(Body.complaints(s),[]);assert.ok(Body.complaints(r).some(c=>c.id==='water'))
 assert.equal(Body.able(s).walk,1);assert.ok(Body.able(r).walk<.9)
 const f=s.body.strength;for(let i=0;i<30;i++)Body.train(s,'gym');const day=s.body.strength-f;assert.ok(day>0&&day<6,'one day teaches only so much');for(let d=2;d<400;d++){s.day=d;for(let i=0;i<9;i++)Body.train(s,'gym')}assert.ok(s.body.strength<=100&&s.body.strength>90)
 Body.knock(s,40,'fall',()=>0);assert.ok(s.body.hurts.leg>40&&Body.able(s).limp>0);const slow=Body.able(s).walk;assert.ok(slow<1);assert.equal(Body.firstAid(s,99),'leg');assert.equal(Body.able(s).limp,0)
 s.body.armour=30;assert.ok(Body.knock(s,20,'blow',()=>0)<20);assert.ok(s.body.armour<30)
})
test('weight slows, height tires, and a stronger back carries more',()=>{
 const a=someone('ayaan'),b=someone('arjun');assert.ok(Bag.PACKS.sling.kg===5&&Bag.PACKS.day.kg===12&&Bag.PACKS.travel.kg===25&&Bag.PACKS.trek.kg===40)
 const heavy={load:30},A=Body.able(a,heavy),B=Body.able(b,heavy);assert.ok(A.walk<B.walk&&A.tire>B.tire&&A.jump<1&&A.bow>B.bow);assert.ok(Body.able(b,{slope:.3}).tire>Body.able(b).tire);assert.equal(Body.able(b,{load:5}).walk,1)
})
test('things are in one place only, whatever is tried',()=>{
 const s=someone('ayaan');Bag.begin(s);assert.equal(Bag.begin(s),false,'given once');const all=()=>Object.values(s.items).reduce((a,b)=>a+b,0)+Object.values(s.home.stash).reduce((a,b)=>a+b,0),n=all()
 const home={box:s.home.stash,kg:3,l:9};assert.equal(Bag.move(s.items,home,'torch',5),'');assert.equal(s.items.torch,undefined);assert.equal(s.home.stash.torch,1);assert.equal(all(),n);assert.equal(Bag.move(s.items,home,'torch'),'There is none');assert.equal(all(),n)
 s.items.toolroll=4;assert.equal(Bag.move(s.items,home,'toolroll',4),'Too heavy');assert.equal(s.items.toolroll,4);assert.equal(Bag.move(s.items,{...home,only:'wear'},'toolroll'),'Not for here');assert.match(Bag.fits(s,'beans')||'job',/job/);assert.match(Bag.fits(s,'rug',9),/heavy/)
 assert.ok(Bag.split(s,'rounds',10));assert.equal(Bag.split(s,'rounds',90),false);assert.deepEqual(Bag.rows(s,{}).filter(r=>r.id==='rounds').map(r=>r.n).sort((a,b)=>a-b),[10,38]);Bag.join(s,'rounds');assert.equal(Bag.rows(s,{}).filter(r=>r.id==='rounds').length,1)
})
test('rounds come out of the pack and run out',()=>{
 const s=someone('meera');Bag.begin(s);const k=Bag.kit(s);k.mag.pistol=0;s.items.rounds=15;assert.equal(Bag.refill(s,'pistol'),12);assert.equal(s.items.rounds,3);assert.equal(Bag.refill(s,'pistol'),0);k.mag.pistol=0;assert.equal(Bag.refill(s,'pistol'),3);assert.equal(s.items.rounds,undefined);assert.equal(Bag.refill(s,'pistol'),0)
 assert.ok(Bag.choices(s,{}).some(c=>c.slot==='camera'));assert.ok(!Bag.choices(s,{}).some(c=>c.slot==='rifle'),'only what is owned');Bag.wearOut(s,'pistol',.1);assert.equal(Bag.condition(s,'pistol'),.9)
})
import * as Cell from '../src/cell.js'
import * as Way from '../src/wayfinding.js'
test('money by telephone moves once, waits without a line and comes back when it cannot go',()=>{
 const s=fresh();Cell.os(s);s.bank=100000;s.paise=5000;const total=()=>s.bank+s.os.wallet+s.paise
 assert.equal(Cell.payBy(s,{id:'x',paise:2500,why:'Tea',online:false}).reason,'network');assert.equal(s.bank,100000);assert.ok(Cell.payBy(s,{id:'x',paise:2500,why:'Tea'}).ok);assert.equal(Cell.payBy(s,{id:'x',paise:2500,why:'Tea'}).reason,'repeat');assert.equal(s.bank,97500);assert.equal(s.paise,5000,'cash is left alone')
 assert.ok(Cell.refund(s,'x'));assert.equal(Cell.refund(s,'x'),false);assert.equal(s.bank,100000);assert.equal(Cell.payBy(s,{paise:999999999,why:'Moon'}).reason,'funds');assert.equal(Cell.payBy(s,{paise:-5,why:'?'}).reason,'amount')
 const r=Cell.send(s,{to:'kabir',name:'Kabir',paise:30000,online:false});assert.ok(r.pending);assert.equal(s.bank,70000);s.hour+=4;assert.deepEqual(Cell.settleDue(s,false).map(d=>d.ok),[false]);assert.equal(s.bank,100000);assert.equal(Cell.settleDue(s,true).length,0)
 Cell.send(s,{to:'kabir',name:'Kabir',paise:30000,online:false});assert.deepEqual(Cell.settleDue(s,true).map(d=>d.ok),[true]);assert.equal(s.bank,70000)
 assert.ok(Cell.topUp(s,20000));assert.equal(Cell.topUp(s,9e9),false);assert.equal(total(),75000);assert.equal(Cell.teller(s,5050).ok,false);assert.ok(Cell.teller(s,50000).ok);assert.equal(s.paise,55000);assert.equal(Cell.teller(s,-9e6).ok,false);assert.ok(Cell.teller(s,-1000).ok);assert.equal(total(),75000)
 const a=Cell.splitBill(s,{paise:9000,why:'Coffee',among:[{id:'meera',name:'Meera'},{id:'dev',name:'Dev'}]});assert.deepEqual(a.map(q=>q.paise),[3000,3000]);assert.ok(Cell.honour(s,a[0].id));assert.equal(Cell.honour(s,a[0].id),false);assert.ok(Cell.honour(s,a[1].id,false));assert.equal(total(),78000);assert.ok(Cell.spent(s).all===30000)
})
test('a telephone runs down, is charged, loses its line behind a hill and keeps messages until it is back',()=>{
 const s=fresh(),o=Cell.os(s);o.gentle=false;for(let h=0;h<10;h++)Cell.power(s,1);assert.ok(o.bat<86&&o.bat>70);o.bat=16;assert.equal(Cell.power(s,1,{film:true}),'low');for(let h=0;h<9;h++)Cell.power(s,1,{film:true});assert.ok(Cell.dead(s));assert.equal(Cell.linked(s,{bars:4}),false);o.plug='home';for(let h=0;h<4;h++)Cell.power(s,1);assert.equal(o.bat,100)
 const flat=()=>0,wall=(x,z)=>Math.abs(x-400)<60&&Math.abs(z)<4000?400:0;assert.ok(Cell.reach(0,0,flat)>=3);assert.ok(Cell.reach(700,0,wall)<Cell.reach(700,0,flat));assert.equal(Cell.reach(0,0,flat,{under:true}),0);assert.equal(Cell.reach(9000,9000,flat),0)
 const m=Cell.post(s,'dev',{me:true,text:'Hello'}),on={online:true,awake:()=>true};Cell.carry(s,{online:false,awake:()=>true});assert.equal(m.mark,0);Cell.carry(s,on);assert.equal(m.mark,1);s.played+=2;Cell.carry(s,{online:true,awake:()=>false});assert.equal(m.mark,1);Cell.carry(s,on);s.played+=9;Cell.carry(s,on);assert.equal(m.mark,3);assert.ok(Cell.react(s,'dev',m.n,'👍')&&m.like);assert.ok(Cell.unsend(s,'dev',m.n)&&m.gone)
 assert.equal(Cell.sum('2+3×4−(1−5)÷2'),16);assert.equal(Cell.sum('5÷0'),null);assert.equal(Cell.sum('alert(1)'),null)
})
test('ways across the slope keep to what was asked of them',()=>{
 // Two ways from A to B: straight over a hill, or round it.
 const net=network([[5,'Hill Road',[[0,0],[100,0],[200,0]]],[5,'Lake Road',[[0,0],[0,130],[200,130],[200,0]]],[1.2,'Steps',[[0,0],[60,-30],[200,0]]]]),h=(x,z)=>z>60?0:Math.max(0,40-Math.abs(x-100)*.4),go=(style,mode='car')=>Way.plan(net,{x:0,z:0},{x:200,z:0},{mode,style,h})
 assert.ok(go('short').length<230);assert.ok(go('gentle').length>400,'round the hill');assert.ok(go('short').up>=38);assert.ok(go('gentle').up<=1);assert.ok(go('gentle').turns.at(-1).turn==='arrive');assert.ok(go('short').warn.some(w=>/Steep/.test(w)))
 assert.ok(go('level','foot').stair===0);assert.match(Way.speak({turn:'left',road:'Mall Road'},80),/In 80 metres turn left, Mall Road/);assert.match(Way.speak({turn:'left'},80,'hi'),/80 मीटर आगे बाएँ/)
})
test('the cockpit warms, overheats without coolant, cools again, belts up and cancels an indicator',async()=>{
 const {cockpit,mind,signal,spare,harm,beams,nextLamps,HOT}=await import('../src/cockpit.js')
 const run=(c,o,s)=>{const out=[];for(let i=0;i<s*10;i++)out.push(...mind(c,{rpm:3200,gas:.6,speed:12,coolant:1,...o},.1));return out}
 const a=cockpit();assert.deepEqual(run(a,{},2),['belt']);run(a,{},240);assert.ok(a.heat>75&&a.heat<HOT,'a sound engine stays below the red: '+a.heat);assert.equal(spare(a),1)
 const b=cockpit();assert.ok(run(b,{coolant:.02,gas:1,rpm:5200},300).includes('hot'));assert.ok(spare(b)<1&&spare(b)>=.45);assert.ok(run(b,{running:false,speed:0},600).includes('cool'))
 signal(a,1);assert.equal(a.signal,1);run(a,{turn:.03},3);assert.equal(a.signal,0,'off after the corner');signal(a,-1);assert.equal(signal(a,-1),0,'the same side again is off')
 assert.ok(harm(a,false)<harm(cockpit(),false)&&harm(null,true,true)<harm(null,true,false))
 assert.equal(beams({lamps:'auto'},.4),.4);assert.equal(beams({lamps:'off'},1),0);const c={lamps:'auto'};nextLamps(c);assert.equal(c.lamps,'on')
})
test('the money line adds up what moved and forgets it when the person changes',async()=>{
 const {flow,today}=await import('../src/hud.js'),F=flow();assert.equal(F.step(1000,'ayaan',.1),0);assert.equal(F.step(1500,'ayaan',.1),500);assert.equal(F.step(1300,'ayaan',.1),300);for(let i=0;i<40;i++)F.step(1300,'ayaan',.1);assert.equal(F.step(1300,'ayaan',.1),0);assert.equal(F.step(90000,'meera',.1),0)
 assert.deepEqual(today({day:2,ledger:[{day:1,paise:9},{day:2,paise:500},{day:2,paise:-200}]}),{up:500,down:200})
})

test('pictures are kept once, outside the save, and only named when they are certain',async()=>{
 const {createAlbum,nameOf,mentions}=await import('../src/album.js'),pic=c=>'data:image/jpeg;base64,'+c.repeat(4000),disk=new Map([['old','data:image/jpeg;base64,xx']]);let fail=false
 const store={all:async()=>[...disk],put:async(k,v)=>{if(fail)throw new Error('full');disk.set(k,v)},del:async k=>{disk.delete(k)}},a=createAlbum(store);const S={phone:{photos:[{img:pic('A')},{img:pic('B'),frames:[pic('A'),pic('C')]}]},gram:{img:pic('A')}}
 assert.equal(JSON.stringify(S,a.pack).includes('@img'),false,'nothing is named before the store is open');await a.ready;JSON.stringify(S,a.pack);assert.ok(JSON.stringify(S,a.pack).length>16000,'still whole while writing')
 await a.settled();const text=JSON.stringify(S,a.pack);assert.ok(text.length<400,'then only names');assert.equal(new Set(mentions(text)).size,3);assert.equal(disk.size,4)
 const b=createAlbum(store);await b.ready;assert.deepEqual(b.hydrate(JSON.parse(text)),S);assert.equal(await b.tidy([text]),1);assert.equal(disk.has('old'),false);assert.deepEqual(createAlbum(store)&&b.hydrate(JSON.parse(text)),S)
 fail=true;const c=pic('D'),n=nameOf(c);JSON.stringify({c},b.pack);await b.settled();assert.equal(JSON.parse(JSON.stringify({c},b.pack)).c,c,'a failed write keeps the picture in the save');await b.settled();assert.equal(b.room,false);assert.equal(disk.has(n),false)
 const none=createAlbum(null);assert.equal(await none.ready,false);assert.equal(JSON.parse(JSON.stringify({c},none.pack)).c,c)
})
test('a set at the bar stops at the arms or at the breath, and a day teaches only so much',async()=>{
 const {session,work,MOVES}=await import('../src/gym.js'),{body}=await import('../src/body.js'),S={who:'ayaan',day:1,needs:{on:true},body:{}};body(S);const s=session(S,'pull');for(let i=0;i<20000&&!s.done;i++)work(S,s,1/60);assert.ok(s.done&&s.reps>1&&s.reps<=s.most);S.body.stamina=8;const t=session(S,'push');for(let i=0;i<20000&&!t.done;i++)work(S,t,1/60);assert.ok(t.reps<4)
 for(const m of Object.values(MOVES))for(const k of [0,.5,1]){const p=m.pose(k);assert.equal(p.hands.length,2);assert.ok(p.hip.every(Number.isFinite))}
})

test('no shader uses a name the graphics language keeps for itself',()=>{
 for(const f of fs.readdirSync(new URL('../src/gfx/',import.meta.url)))if(f.endsWith('.js')){
  const t=fs.readFileSync(new URL('../src/gfx/'+f,import.meta.url),'utf8');for(const m of t.matchAll(/\b(?:float|int|bool|vec[234]|mat[34]|Surf)\s+(gl_\w*)/g))assert.fail(f+' declares '+m[1])
 }
})
test('worn roads: the same every time, on the road, shallow enough to drive, and clear of the junctions',async()=>{
 const {createWear}=await import('../src/wear.js'),city=JSON.parse(fs.readFileSync(new URL('../src/city.json',import.meta.url),'utf8')),sites=[[-426,487],[-521,120],[-1005,-1262]]
 const A=createWear({roads:city.roads,sites}),B=createWear({roads:city.roads,sites});assert.deepEqual(A.list.map(o=>[o.kind,o.x,o.z]),B.list.map(o=>[o.kind,o.x,o.z]))
 const n=k=>A.list.filter(o=>o.kind===k).length;assert.ok(n('pit')>500&&n('patch')>1000&&n('cracks')>300,'enough of everything');assert.ok(A.humps.length>=3,'speed breakers at the schools and the market')
 for(const o of A.list){const d=A.delta(o.x,o.z);assert.ok(d>-.10&&d<.10,o.kind+' '+d);if(o.kind==='pit')assert.ok(d<-.02);if(o.kind==='hump')assert.ok(d>.06)}
 const pit=A.list.find(o=>o.kind==='pit');assert.ok(A.pace(A.humps[0].x,A.humps[0].z)<4);assert.equal(A.delta(pit.x+400000,pit.z),0)
 const C=createWear({roads:city.roads,sites,clear:[[pit.x,pit.z,12]]});assert.ok(!C.list.some(o=>Math.hypot(o.x-pit.x,o.z-pit.z)<12),'kept clear')
})
test('a car feels a speed breaker, stays on its wheels and keeps its grip',async()=>{
 const {newState,place,drive}=await import('../src/drive.js'),run=(height,floor)=>{const s=newState();place(s,'car',0,0,0,6,floor);let knock=0,tilt=0;for(let i=0;i<180;i++){drive(s,1/60,{gas:.3,steer:0,hand:false,grip:1,health:1},{floorY:floor,contact:()=>null});knock=Math.max(knock,s.knock||0);tilt=Math.max(tilt,Math.abs(s.pitch))}return {knock,tilt,s}}
 const flat=run(0,()=>0),hump=run(.085,(x,z)=>{const t=(z+8)/1.55;return Math.abs(t)<1?.085*(1-t*t):0})
 assert.ok(flat.knock<.05,'flat '+flat.knock);assert.ok(hump.knock>.25,'hump '+hump.knock);assert.ok(hump.tilt<.3);assert.ok(Math.abs(hump.s.x)<.2,'straight on')
})

test('every part of the page has its own name',()=>{
 const html=fs.readFileSync(new URL('../app/src/main/assets/index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.deepEqual(ids.filter((x,i)=>ids.indexOf(x)!==i),[])
})
test('the whole game knows when it is night, whichever sky is drawn',async()=>{
 const {daylight}=await import('../src/sky.js'),climate={},night={value:0};daylight({stage:{climate},lamps:[],night});assert.equal(climate.night,night)
 assert.match(fs.readFileSync(new URL('../src/gfx/weather.js',import.meta.url),'utf8'),/shared\.value=smooth/)
})

test('looks: colours, hair and small things belong to one person and can be put back',()=>{
 const all={};restyle(all,'arjun',{suit:0});restyle(all,'arjun',{slot:0,colour:0x22335a});restyle(all,'arjun',{hair:0x97431b})
 assert.deepEqual(wearOf('arjun',0,all.arjun),[0x22335a,null,null,0x97431b]);assert.equal(all.meera,undefined)
 assert.deepEqual(wearOf('arjun',1,all.arjun),[wearOf('arjun',1)??null,null,null,0x97431b],'the other suit keeps its own colours')
 restyle(all,'arjun',{slot:0,colour:null});assert.equal(all.arjun.suits,undefined);assert.equal(wearOf('kabir',0,{hair:'red',suits:[[-1,2e9,null]]}),wearOf('kabir',0),'nonsense in a save is passed over')
 restyle(all,'arjun',null);assert.deepEqual(all,{})
 const o={items:{shades:1,cap:1,watch:0},bag:{on:{shades:true,watch:true}}};assert.deepEqual(extrasOf(o,['cap']).map(x=>[x.k,x.on]),[['shades',true],['cap',true]]);assert.deepEqual(extrasOf(null),[])
})
test('vehicles: every one for sale has a picture, a price, a tank and handling',()=>{
 const files=fs.readdirSync(new URL('../app/src/main/assets/',import.meta.url))
 for(const L of LOT){const m=L.model;assert.ok(specOf(m,TWO.has?.(m)??TWO.includes?.(m)),m);assert.ok(L.buy>L.rent&&L.rent>0,m);assert.ok(tank(m).cap>0,m);assert.ok(files.includes('ride-'+(m==='ev'?'sedan':m)+'.glb'),'model of '+m)}
 assert.ok(soldAt('showroom').length>soldAt('garage').length);assert.equal(new Set(PAINTS.map(p=>p[1])).size,PAINTS.length)
 assert.equal(tuned({}),0);assert.equal(tuned({tune:9}),3)
})

test('town talk: each shopkeeper brings a story up once, for three days, about the right person',()=>{
 const s=fresh();assert.deepEqual(s.deeds,[]);heard(s,'bought','Ridge 4x4');heard(s,'bought','Ridge 4x4');heard(s,'nothing');assert.equal(s.deeds.length,1)
 const a=gossip(s,'x');assert.match(a,/Ridge 4x4/);assert.equal(gossip(s,'x'),null);assert.ok(gossip(s,'y'));heard(s,'struck');assert.ok(TALK.struck.say.includes(gossip(s,'x')))
 s.who='meera';assert.equal(gossip(s,'z'),null,'not told to somebody else');s.who='ayaan';s.day+=3;assert.equal(gossip(s,'z'),null,'old news');for(let i=0;i<40;i++){s.day++;heard(s,'met')}assert.ok(s.deeds.length<=8)
 assert.deepEqual(parse(JSON.stringify({...fresh(),save_version:9,deeds:undefined})).deeds,[])
})

test('hints: one at the right moment, never twice, never on top of each other',()=>{
 const s=fresh(),calm={fresh:1,riding:false,near:false,v:0,hour:12,rain:false,food:90,rest:90,stars:0,unread:0,busy:false},k=c=>'<'+c+'>'
 assert.equal(hint(s,calm,0),null);assert.equal(hint(s,{...calm,near:true,busy:true},0),null);const h=hint(s,{...calm,near:true},5);assert.equal(h[0],'ride');assert.match(h[2](k),/<KeyF>/)
 assert.equal(hint(s,{...calm,near:true},500),null,'told already');assert.equal(hint(s,{...calm,stars:2},5+GAP-1,5),null,'too soon');assert.equal(hint(s,{...calm,stars:2},5+GAP,5)[0],'police')
 for(const [id,,say] of HINTS)assert.ok(say(k).length<120&&!/undefined/.test(say(k)),id);assert.equal(new Set(HINTS.map(h=>h[0])).size,HINTS.length)
 assert.equal(leftOff(s,{title:'First Fare'}),'Day 1. Still waiting: First Fare.');assert.match(leftOff(s,null,{name:'Know the town'}),/You wanted: know the town\.$/)
})
