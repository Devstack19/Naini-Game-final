// node tools/assets.mjs          check shipped assets against assets.json
// node tools/assets.mjs --write  record the current files after an intended change
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),dir=root+'app/src/main/assets/',list=root+'assets.json'
const generated=new Set(['run.js','index.html'])
const problems=[]
// Near, middle and far shape of every part of a vehicle: without all three the game cannot load it.
function levels(b){const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),n=j.nodes.filter(q=>q.mesh!=null).map(q=>q.name);for(const k of new Set(n.map(q=>q.slice(0,-2))))for(const l of [0,1,2])if(!n.includes(k+'.'+l))throw Error('part '+k+' has no level '+l)}
function glb(name,b){
 if(b.length<20||b.toString('latin1',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length)throw Error('not a complete glTF 2 binary')
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),a=j.accessors||[]
 let triangles=0
 for(const m of j.meshes||[])for(const p of m.primitives){
  const pos=a[p.attributes.POSITION]
  if(!pos)throw Error(`${m.name}: primitive without positions`)
  if(![...pos.min||[NaN],...pos.max||[NaN]].every(Number.isFinite))throw Error(`${m.name}: bounds are missing or not finite`)
  if(p.attributes.NORMAL===undefined)problems.push(`${name}: ${m.name} has no normals`)
  if((p.mode??4)===4)triangles+=(p.indices===undefined?pos.count:a[p.indices].count)/3
 }
 for(const i of j.images||[])if(i.uri&&!i.uri.startsWith('data:'))problems.push(`${name}: image ${i.uri} is not embedded`)
 return {nodes:(j.nodes||[]).length,meshes:(j.meshes||[]).length,materials:(j.materials||[]).length,textures:(j.images||[]).length,triangles}
}
const now={}
for(const name of readdirSync(dir).sort()){
 if(generated.has(name))continue
 let b=readFileSync(dir+name)
 if(name.endsWith('.txt'))b=Buffer.from(b.toString('utf8').replaceAll('\r\n','\n')) // Git may check text out with Windows line ends
 now[name]={bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}
 if(name.endsWith('.glb'))try{Object.assign(now[name],glb(name,b));if(/^ride-/.test(name))levels(b)}catch(e){problems.push(`${name}: ${e.message}`)}
}
let old={}
try{old=JSON.parse(readFileSync(list,'utf8'))}catch(e){if(!process.argv.includes('--write'))problems.push('assets.json is missing or unreadable')}
// Files this project makes itself: their source is always the same script.
const OWN=[[/^intro\.mp4$/,"The opening film. Supplied by the project's owner on 28 December 2026 as the official intro of this game, shipped unchanged","Supplied by the owner for this game"],[/^props-(\w+)\.glb$/,'Original models. Built by tools/blender/props_$1.py, packed by tools/pack.mjs; sources in blender/props-$1.blend'],[/^light-(\w+)[-.].*$/,'Light of the room $1, worked out in Blender Cycles by tools/blender/bake.py from the layout written by tools/bake.cjs'],[/^kit-\w+\.jpg$/,'Original surfaces drawn by tools/kittextures.py. Lettering: Noto Sans (SIL Open Font License 1.1, tools/fonts)']]
if(process.argv.includes('--write')){
 for(const n in now)for(const [r,t,l] of OWN)if(r.test(n))old[n]={...old[n],source:n.replace(r,t),licence:l||'Original project work'}
 for(const n in now)now[n]={source:old[n]?.source||'UNRECORDED',licence:old[n]?.licence||'UNRECORDED',...now[n]}
 writeFileSync(list,JSON.stringify(now,null,1)+'\n');old=now
}
for(const n in now){
 if(!old[n])problems.push(`${n}: not listed in assets.json`)
 else{
  if(old[n].sha256!==now[n].sha256)problems.push(`${n}: differs from assets.json`)
  if([old[n].source,old[n].licence].some(x=>!x||x==='UNRECORDED'))problems.push(`${n}: source or licence not recorded`)
 }
}
for(const n in old)if(!now[n])problems.push(`${n}: listed but missing`)
for(const [n,x] of Object.entries(now))if(x.triangles)console.log(`${n}: ${x.triangles} triangles, ${x.meshes} meshes, ${x.materials} materials, ${x.textures} textures`)
console.log(problems.length?problems.join('\n'):`${Object.keys(now).length} assets OK`)
process.exitCode=problems.length?1:0
