// Pure logic and data checks. No graphics, no DOM.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {network,progress} from '../src/routes.js'
import {create,makeJob} from '../src/missions.js'
import {openAt,clip} from '../src/shops.js'
import {fresh,parse,load,store,KEY} from '../src/save.js'
const read=f=>JSON.parse(fs.readFileSync(new URL('../src/'+f,import.meta.url)))
const data=read('missions.json'),city=read('city.json'),net=network(city.roads)
const types=['goto','course','talk','use','buy','enter','exit'],vehicles=['car','bike','foot']

test('mission data is valid',()=>{
 const ids=data.missions.map(m=>m.id);assert.equal(new Set(ids).size,ids.length,'duplicate mission id')
 const place=p=>assert.ok(typeof p==='string'?data.places[p]:p.length===2&&p.every(Number.isFinite),'unknown place '+p)
 for(const c of Object.values(data.characters))if(c.home)place(c.home)
 for(const m of data.missions){
  for(const r of m.requires)assert.ok(ids.includes(r),m.id+' requires unknown '+r)
  const seen=new Set(),walk=id=>{assert.ok(!seen.has(id),'dependency cycle at '+id);seen.add(id);data.missions.find(x=>x.id===id).requires.forEach(walk);seen.delete(id)}
  walk(m.id)
  if(m.giver){assert.ok(data.characters[m.giver].home);assert.ok(m.intro.length)}
  if(m.start)place(m.start)
  assert.ok(m.reward.money>=0&&m.reward.rep>=0);for(const i of m.reward.items||[])assert.ok(data.items[i],'item '+i)
  assert.ok(m.objectives.length&&m.objectives[0].checkpoint,m.id+' must open with a checkpoint')
  const held=[]
  for(const o of m.objectives){
   assert.ok(types.includes(o.type),o.type);assert.ok(o.text)
   if(o.vehicle)assert.ok(vehicles.includes(o.vehicle));if(o.at)place(o.at);(o.points||[]).forEach(place)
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

test('shops: data, hours and cut-outs',()=>{
 assert.equal(new Set([...data.stores,...data.stalls].map(s=>s.id)).size,data.stores.length+data.stalls.length)
 for(const s of data.stalls)assert.ok(['market','temple','walk','ropeA','ropeB','snow','zoo','golf'].includes(s.place))
 for(const s of [...data.stores,...data.stalls]){
  assert.ok(s.name&&s.sign&&s.keeper&&s.hello&&s.bye&&(s.place||s.at.every(Number.isFinite)),s.id);assert.ok(s.opens>=0&&s.closes<=24&&s.opens<s.closes,s.id)
  assert.ok(s.items.length&&s.items.length<9)
  for(const i of s.items){assert.ok(i.price>0);assert.equal([i.heal!=null,!!i.keep,i.rest!=null,!!i.lamp,!!i.pass].filter(Boolean).length,1,i.id+' needs one effect');if(i.keep)assert.ok(data.items[i.id],i.id+' has no name')}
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
 const known='DataView Proxy createImageBitmap dev Array ArrayBuffer Audio AudioContext Boolean Date Error Float32Array GainNode Image Infinity Int16Array Int8Array JSON Map Math NaN Number Object Promise RegExp Set String Symbol Uint16Array Uint32Array Uint8Array Uint8ClampedArray WeakMap WeakSet addEventListener atob cancelAnimationFrame clearInterval clearTimeout console devicePixelRatio document fetch globalThis innerHeight innerWidth isFinite isNaN localStorage location navigator onblur onkeydown onkeyup onmousemove onresize onpointermove parseFloat parseInt performance queueMicrotask requestAnimationFrame screen setInterval setTimeout structuredClone undefined webkitAudioContext window matchMedia'.split(' ')
 const define={};for(const n of names)if(!words.includes(n)&&!known.includes(n))define[n]='missing__'+n
 const out=buildSync({entryPoints:['src/main.js'],absWorkingDir:new URL('..',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),bundle:true,write:false,format:'iife',external:['three','three/*'],define,logLevel:'error'}).outputFiles[0].text
 assert.deepEqual([...new Set([...out.matchAll(/missing__([\w$]+)/g)].map(m=>m[1]))].sort(),[])
})
