// Packs the vehicles small after Blender has written them: node tools/packrides.mjs [names...]
// Positions and normals are quantised and everything is compressed with meshoptimizer; src/gfx/rides.js unpacks them into plain floats again,
// because dents, wipers and the bonnet cut all work on the points in metres. A file that is already packed is left alone.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {meshopt,prune,weld} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import fs from 'node:fs'
await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),dir='app/src/main/assets/',want=process.argv.slice(2)
for(const f of fs.readdirSync(dir).filter(f=>/^ride-.*\.glb$/.test(f)&&(!want.length||want.includes(f.slice(5,-4))))){
 const before=fs.statSync(dir+f).size,doc=await io.read(dir+f);if(doc.getRoot().listExtensionsUsed().some(e=>e.extensionName==='EXT_meshopt_compression'))continue
 for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){
  // roughness, metalness and the finish number (up to 15) as three bytes
  const s=p.getAttribute('_SURF')||p.getAttribute('_surf'),n=s.getCount(),a=new Uint8Array(n*4),e=[0,0,0];for(let i=0;i<n;i++){s.getElement(i,e);a.set([Math.round(Math.min(1,e[0])*255),Math.round(Math.min(1,e[1])*255),Math.round(e[2])*16,0],i*4)}
  const old=s.getName?.()||'';p.setAttribute('_surf',null);p.setAttribute('_SURF',doc.createAccessor(old).setType('VEC4').setArray(a).setNormalized(false).setBuffer(doc.getRoot().listBuffers()[0]))
  const c=p.getAttribute('COLOR_0');if(c){const q=[0,0,0,0],k=c.getCount(),b=new Uint16Array(k*4);for(let i=0;i<k;i++){c.getElement(i,q);b.set([q[0],q[1],q[2],1].map(v=>Math.round(Math.min(1,v)*65535)),i*4)}p.setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(b).setNormalized(true).setBuffer(doc.getRoot().listBuffers()[0]))}
  for(const u of ['TEXCOORD_0','TEXCOORD_1','TANGENT'])p.setAttribute(u,null)
 }
 await doc.transform(prune({keepAttributes:true,keepExtras:true,keepLeaves:true}),weld(),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:15,quantizeNormal:10,quantizeColor:12}))
 await io.write(dir+f,doc);console.log(f.padEnd(20),(before/1024|0)+' kB to',(fs.statSync(dir+f).size/1024|0)+' kB')
}
