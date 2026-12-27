// Two independent clients against a real local server, each with its own line. Nothing is mocked but the drawing.
// Usage: node tools/coop-test.mjs
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {between,createRoom,START} from '../src/room.js'
const here=path.dirname(fileURLToPath(import.meta.url)),port=5300+process.pid%500,url='ws://127.0.0.1:'+port,srv=spawn(process.execPath,[path.join(here,'coop.cjs'),String(port)],{stdio:['ignore','pipe','inherit']})
const pause=ms=>new Promise(r=>setTimeout(r,ms)),results=[];const test=async(name,f)=>{await f();results.push(name);console.log('ok  '+name)}
class Client{
 constructor(slow=0){this.slow=slow;this.n=0;this.st={};this.re=new Map();this.no=[];this.bytes=0}
 open(first){return new Promise((ok,bad)=>{const ws=this.ws=new WebSocket(url);ws.onopen=()=>ws.send(JSON.stringify(first));ws.onerror=()=>bad(new Error('no line'));ws.onclose=()=>this.shut=true;ws.onmessage=e=>setTimeout(()=>{this.bytes+=e.data.length;const m=JSON.parse(e.data);if(m.k==='in'){Object.assign(this,{id:m.id,key:m.key,code:m.code,again:m.again});ok(this)}else if(m.k==='st')Object.assign(this.st,m);else if(m.k==='re')m.n?this.re.get(m.n)?.(m):this.slip=m;else if(m.k==='no'){this.no.push(m.why);ok(this)}},this.slow)})}
 ask(k,o={},n=++this.n){return new Promise(r=>{this.re.set(n,r);setTimeout(()=>this.ws.send(JSON.stringify({k,n,...o})),this.slow)})}
 move(x,z,v=0){this.ws.send(JSON.stringify({k:'move',x,z,a:0,v}))}
 me(){return this.st.people.find(p=>p.id===this.id)}
 async go(x,z){let p=this.me();let {x:a,z:b}=p;for(let i=0;i<4000;i++){const d=Math.hypot(x-a,z-b);if(d<.5)break;const s=Math.min(d,1.9);a+=(x-a)/d*s;b+=(z-b)/d*s;this.move(a,b,d<3?0:20);await pause(60)}this.move(x,z,0);await pause(120)}
}
await new Promise(r=>srv.stdout.once('data',r))
try{
 const A=new Client(),B=new Client(70);await A.open({k:'open',name:'Asha <b>',face:'ayaan'});await B.open({k:'join',code:A.code.toLowerCase(),name:'Bina',face:'ayaan'});await pause(300)
 await test('two people meet by invite code, with different faces and clean names',()=>{assert.equal(A.st.people.length,2);assert.equal(A.st.people[0].name,'Asha b');assert.notEqual(A.st.people[0].face,A.st.people[1].face);assert.ok(/^[A-Z2-9]{6}$/.test(A.code))})
 await test('a wrong code opens nothing',async()=>{const C=new Client();await C.open({k:'join',code:'ZZZZZZ',name:'c'});assert.deepEqual(C.no,['no such outing']);C.ws.close()})
 await test('ready together',async()=>{await A.ask('ready',{on:true});assert.ok(!A.st.started);await B.ask('ready',{on:true});await pause(200);assert.ok(A.st.started&&B.st.started)})
 await test('both ask for the same seat at once: one gets it',async()=>{await Promise.all([A.go(-85,-42.5),B.go(-85,-43)]);const r=await Promise.all([A.ask('seat',{car:'c1',i:0}),B.ask('seat',{car:'c1',i:0})]);assert.equal(r.filter(q=>q.ok).length,1);assert.equal(r.find(q=>!q.ok).why,'taken');await pause(250);assert.deepEqual(A.st.cars.c1.seats,B.st.cars.c1.seats);if(!r[0].ok){await B.ask('out');await A.ask('seat',{car:'c1',i:0})}const s=await B.ask('seat',{car:'c1',i:1});assert.ok(s.ok)})
 await test('both buy the last stole: one pays, one does not',async()=>{const r=await Promise.all([A.ask('buy',{item:'shawl'}),B.ask('buy',{item:'shawl'})]);assert.equal(r.filter(q=>q.ok).length,1);assert.equal(r.find(q=>!q.ok).why,'sold out');await pause(250);const all=[A,B].map(c=>c.st.you.paise).sort((a,b)=>a-b);assert.deepEqual(all,[START*100-45000,START*100])})
 await test('the same request sent twice is done once',async()=>{const m=B.st.you.paise,n=900;const a=await B.ask('buy',{item:'tea'},n);const b=await B.ask('buy',{item:'tea'},n);assert.ok(a.ok&&b.why==='repeat');await pause(250);assert.equal(B.st.you.paise,m-4000)})
 await test('one sky and one clock',async()=>{await pause(200);assert.equal(A.st.sky.weather,B.st.sky.weather);assert.ok(Math.abs(A.st.sky.hour-B.st.sky.hour)<.02)})
 await test('a jump across the town is refused',async()=>{A.move(900,900);await pause(250);assert.equal(A.slip.why,'too fast');assert.ok(Math.hypot(A.me().x+85,A.me().z+42.5)<9)})
 await test('chat, mute and report',async()=>{await A.ask('chat',{text:'hello <img src=x>'});await pause(250);const l=B.st.log.find(l=>l.chat);assert.ok(l&&!/[<>]/.test(l.chat));await B.ask('hush',{who:A.id});await A.ask('chat',{text:'are you there'});await pause(250);assert.ok(!B.st.log.some(l=>/there/.test(l.chat||'')));assert.ok((await B.ask('report',{who:A.id,why:'test'})).ok);await B.ask('hush',{who:A.id,on:false});let slow=0;for(let i=0;i<9;i++)if((await A.ask('chat',{text:'x'+i})).why==='slow down')slow++;assert.ok(slow>=3)})
 let pay
 await test('a fare is fetched together, the driver drops off the line, comes back and both are paid once',async()=>{
  pay=[A.st.you.paise,B.st.you.paise];assert.ok((await A.ask('fare',{id:'f2'})).ok);assert.equal((await A.ask('fare',{id:'f1'})).why,'busy');await A.go(-62,-22);assert.equal(A.st.job.phase,'carry');await pause(200);assert.ok(Math.hypot(B.me().x+62,B.me().z+22)<3,'the passenger is carried');const gone=A.ws;gone.close();await pause(400);assert.equal(B.st.people.find(p=>p.id===A.id).on,false);assert.ok(B.st.job,'the fare waits');assert.equal(B.st.cars.c1.seats[0],null)
  const old=A.id;await A.open({k:'join',code:A.code,key:A.key});assert.ok(A.again&&A.id===old);await pause(250);assert.equal(A.st.you.paise,pay[0]);assert.ok((await A.ask('seat',{car:'c1',i:0})).ok)
  // The rest of the way takes minutes at town speed, so it is driven by the rules themselves below.
 })
 await test('the host role passed on when the line dropped, and the last one can go on',async()=>{assert.equal(B.st.host,B.id);await A.ask('leave');await pause(350);assert.equal(B.st.host,B.id);assert.equal(B.st.people.length,1);assert.equal(B.st.cars.c1.seats[0],null);await B.go(-60,-30)})
 await test('nonsense does no harm',async()=>{for(const s of ['{','[]','null','{"k":"__proto__","n":1}','{"k":"constructor","n":2}','{"k":"move","x":"a","z":null}','x'.repeat(5000)])B.ws.send(s);await pause(300);assert.ok(!B.shut);assert.equal((await B.ask('buy',{item:'__proto__'})).why,'unknown')})
 await test('a flood is held back without stopping the server',async()=>{const C=new Client();await C.open({k:'open',name:'flood'});for(let i=0;i<400;i++)C.ws.send('{"k":"chat","n":'+i+',"text":"x"}');await pause(500);assert.ok(C.shut,'cut off');assert.ok((await B.ask('ready',{on:true})).ok)})
 await test('a still minute costs little',async()=>{const b=B.bytes;await pause(1500);const rate=(B.bytes-b)/1.5;console.log('    '+Math.round(rate)+' bytes a second standing still');assert.ok(rate<4000)})
 // ---- the long cases, on the rules with a clock of their own
 await test('a whole fare pays each of two exactly half, once',()=>{let t=0;const R=createRoom('T',{now:0}),a=R.join({name:'a'},t).id,b=R.join({name:'b'},t).id;R.people.get(a).x=R.people.get(b).x=-85;R.people.get(a).z=R.people.get(b).z=-41;assert.ok(R.ask(a,{k:'seat',n:1,car:'c1',i:0},t).ok&&R.ask(b,{k:'seat',n:1,car:'c1',i:1},t).ok&&R.ask(a,{k:'fare',n:2,id:'f1'},t).ok);const go=(x,z)=>{const p=R.people.get(a);for(let i=0;i<2000&&Math.hypot(p.x-x,p.z-z)>.1;i++){t+=.1;const d=Math.hypot(x-p.x,z-p.z),s=Math.min(d,1.5);assert.ok(R.ask(a,{k:'move',x:p.x+(x-p.x)/d*s,z:p.z+(z-p.z)/d*s,a:0,v:d<2?0:15},t).ok)}R.ask(a,{k:'move',x,z,a:0,v:0},t+=.1)};go(-71,-43);go(-941,-1090);for(let i=0;i<5;i++)R.ask(a,{k:'move',x:-941,z:-1090,a:0,v:0},t+=.1);assert.equal(R.job,null);assert.deepEqual([a,b].map(k=>R.people.get(k).paise),[START*100+18000,START*100+18000]);const far=R.people.get(b);assert.ok(Math.hypot(far.x+941,far.z+1090)<2)})
 await test('someone away for a minute is let go, a silent line is noticed',()=>{const R=createRoom('T',{now:0}),a=R.join({name:'a'},0).id,b=R.join({name:'b'},0).id;for(let t=0;t<200;t++){R.ask(b,{k:'move',x:-71,z:-43,a:0,v:0},t);R.tick(t)}assert.ok(!R.people.has(a)&&R.people.has(b)&&R.host===b)})
 await test('movement between two known places is smooth, and stops rather than running on',()=>{const L=[{t:0,x:0,z:0,a:3.1,v:0},{t:1,x:10,z:0,a:-3.1,v:10}];assert.equal(between(L,.5).x,5);assert.ok(Math.abs(between(L,.5).a)>3);const e=between([{t:0,x:0,z:0,a:Math.PI/2,v:10}],9);assert.ok(Math.abs(e.x-2.5)<1e-6)})
 await test('the server stops and the player hears of it',async()=>{srv.kill();await pause(400);assert.ok(B.shut)})
 console.log(results.length+' co-op checks passed')
}catch(e){console.error('FAILED after: '+results.at(-1)+'\n'+e.stack);process.exitCode=1}finally{srv.kill();setTimeout(()=>process.exit(),50)}
