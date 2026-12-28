// Writes docs/ASSET_INVENTORY.md: every modelled piece with its Blender source, runtime file, size, weight and where the game uses it.
// node tools/inventory.mjs
import fs from 'node:fs'
import path from 'node:path'
const root=path.join(import.meta.dirname,'..'),A=path.join(root,'app/src/main/assets'),rd=p=>fs.readFileSync(path.join(root,p),'utf8')
const src=Object.fromEntries(fs.readdirSync(path.join(root,'src')).filter(f=>f.endsWith('.js')).map(f=>[f,rd('src/'+f)]));for(const f of fs.readdirSync(path.join(root,'src/gfx')))src['gfx/'+f]=rd('src/gfx/'+f)
const glb=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12);return JSON.parse(b.subarray(20,20+n))}
const unit=(a,v)=>a.normalized?v/({5120:127,5121:255,5122:32767,5123:65535}[a.componentType]||1):v
function pieces(file){
 const j=glb(file),out=new Map()
 for(const n of j.nodes){if(n.mesh==null)continue;const m=j.meshes[n.mesh],s=n.scale||[1,1,1];let t=0,lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9]
  for(const p of m.primitives){const a=j.accessors[p.attributes.POSITION];t+=(p.indices!=null?j.accessors[p.indices].count:a.count)/3;for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],unit(a,a.min[i])*s[i]);hi[i]=Math.max(hi[i],unit(a,a.max[i])*s[i])}}
  const key=n.name.replace(/-glass$/,''),o=out.get(key);out.set(key,o?{t:o.t+t,d:o.d.map((v,i)=>Math.max(v,hi[i]-lo[i]))}:{t,d:hi.map((h,i)=>h-lo[i])})}
 return out
}
const uses=n=>{const base=n.replace(/-glass$/,'').replace(/_far$/,''),q=new RegExp(`['"\`]${base}['"\`]`),fam=base.split('_')[0]+'_',g=new RegExp(`['"\`]${fam}['"\`]`),win=/^win_/.test(base)&&/win_/;return Object.entries(src).filter(([f,s])=>q.test(s)||g.test(s)||win&&win.test(s)).map(([f])=>f)}
const SETS={home:'Homes, hotel and shared furniture',shop:'Shops and food',civic:'Hospital, school, cinema and offices',lux:'Naini Crest residence and Hotel Mall Crescent',town:'House fronts, shore, market and boats'}
let md='# Asset inventory\n\nWritten by `node tools/inventory.mjs` from the files themselves. Every piece below is original work, modelled by the Blender Python in `tools/blender/`, kept as an editable `.blend` and exported to the GLB the game loads. Sizes are width × height × depth in metres. "Used in" lists the source files that name the piece; a dash means it is built but not placed yet.\n\n',total=0,n=0,idle=[]
for(const [k,title] of Object.entries(SETS)){
 const P=pieces(path.join(A,`props-${k}.glb`)),t=[...P.values()].reduce((a,p)=>a+p.t,0);total+=t;n+=P.size
 md+=`## ${title}\n\nSource \`tools/blender/props_${k}.py\` and \`blender/props-${k}.blend\`, runtime \`props-${k}.glb\` (${(fs.statSync(path.join(A,`props-${k}.glb`)).size/1024).toFixed(0)} kB, ${P.size} pieces, ${t.toLocaleString('en')} triangles).\n\n| Piece | Size (m) | Triangles | Used in |\n|---|---|---|---|\n`
 for(const [name,p] of [...P].sort()){const u=uses(name);if(!u.length)idle.push(name);md+=`| ${name} | ${p.d.map(v=>v.toFixed(2)).join(' × ')} | ${p.t.toLocaleString('en')} | ${u.join(', ')||'–'} |\n`}md+='\n'
}
md+='## Vehicles\n\nSource `tools/blender/vehicles.py`, three levels of detail each.\n\n| Vehicle | Runtime file | kB | Parts | Triangles, all levels |\n|---|---|---|---|---|\n'
for(const f of fs.readdirSync(A).filter(f=>/^ride-.*\.glb$/.test(f))){const P=pieces(path.join(A,f)),t=[...P.values()].reduce((a,p)=>a+p.t,0);total+=t;n++;md+=`| ${f.slice(5,-4)} | ${f} | ${(fs.statSync(path.join(A,f)).size/1024).toFixed(0)} | ${P.size} | ${t.toLocaleString('en')} |\n`}
const L=JSON.parse(rd('src/kit.json')).layers;md+=`\n## Materials\n\n${L.length} surfaces painted by \`tools/kittextures.py\` into \`kit-color.jpg\` and \`kit-normal.jpg\` (colour, bump, roughness): ${L.map(l=>l.name).join(', ')}.\n`
const lit=Object.keys(JSON.parse(rd('src/lights.json')));md+=`\n## Baked room light\n\n${lit.length} rooms lit in Blender Cycles by \`tools/blender/bake.py\`: ${lit.join(', ')}.\n`
md=md.replace('\n\n## Homes',`\n\n**${n} models, ${Math.round(total).toLocaleString('en')} triangles.** Built but not placed: ${idle.length?idle.join(', '):'none'}.\n\n## Homes`)
fs.writeFileSync(path.join(root,'../docs/ASSET_INVENTORY.md'),md);console.log(n+' models, '+Math.round(total)+' triangles, not placed: '+(idle.join(' ')||'none'))
