// Joins the parts a prop set was built in and packs them small: node tools/pack.mjs <set> <work dir>
// Positions, normals and colours are quantised and compressed with meshoptimizer (EXT_meshopt_compression).
import {NodeIO,Document} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {mergeDocuments,unpartition,weld,quantize,meshopt,prune,dedup} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import fs from 'node:fs'
const [set,work]=process.argv.slice(2);await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),doc=new Document();doc.createBuffer()
for(let i=1;fs.existsSync(`${work}/${set}-${i}.glb`);i++)mergeDocuments(doc,await io.read(`${work}/${set}-${i}.glb`))
// A model built again later, in a part of its own, takes the place of the earlier one.
const last=new Map();for(const n of doc.getRoot().listNodes()){const k=n.getName();if(k){last.get(k)?.dispose();last.set(k,n)}}
const scenes=doc.getRoot().listScenes(),main=scenes[0];for(const s of scenes.slice(1)){for(const n of s.listChildren())main.addChild(n);s.dispose()}
// Two spare attributes become one vector of four: layer, roughness, paint, occlusion.
let tris=0
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){
 const skin=p.getAttribute('_SKIN'),occ=p.getAttribute('_OCC'),col=p.getAttribute('COLOR_0'),n=skin.getCount(),a=new Uint8Array(n*4),c=new Uint16Array(n*4),s=[0,0,0],o=[0],q=[0,0,0,0]
 for(let i=0;i<n;i++){skin.getElement(i,s);occ.getElement(i,o);col.getElement(i,q);a.set([...s,o[0]].map(v=>Math.round(Math.min(1,Math.max(0,v))*255)),i*4);c.set([q[0],q[1],q[2],1].map(v=>Math.round(Math.min(1,v)*65535)),i*4)}
 const buffer=doc.getRoot().listBuffers()[0];p.setAttribute('_SKIN',doc.createAccessor().setType('VEC4').setArray(a).setNormalized(true).setBuffer(buffer));p.setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(c).setNormalized(true).setBuffer(buffer));p.setAttribute('_OCC',null);tris+=p.getIndices().getCount()/3
}
await doc.transform(dedup(),prune({keepAttributes:true}),weld(),unpartition(),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:13,quantizeNormal:9,quantizeTexcoord:14,quantizeColor:12}))
const f=`app/src/main/assets/props-${set}.glb`;await io.write(f,doc);console.log(f,(fs.statSync(f).size/1024|0)+' kB',doc.getRoot().listMeshes().length+' meshes',tris+' triangles')
const all=fs.existsSync('src/props.json')?JSON.parse(fs.readFileSync('src/props.json')):{};all[set]=doc.getRoot().listNodes().map(n=>n.getName()).filter(n=>n).map(n=>n.replace(/-glass$/,'')).filter((n,i,a)=>a.indexOf(n)===i).sort();fs.writeFileSync('src/props.json',JSON.stringify(all))
