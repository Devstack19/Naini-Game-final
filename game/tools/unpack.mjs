// Expands meshopt-compressed clips from raw/people/anims into plain buffers for tools/people.py.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'fs'
import {MeshoptDecoder as D} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
await D.ready;const from='raw/people/anims/',to='raw/people/open/';mkdirSync(to,{recursive:true})
for(const f of readdirSync(from).filter(f=>f.endsWith('.glb'))){
 const b=readFileSync(from+f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),out=[];let at=0
 for(const v of j.bufferViews){const x=v.extensions?.EXT_meshopt_compression;let a
  if(x){a=new Uint8Array(x.count*x.byteStride);D.decodeGltfBuffer(a,x.count,x.byteStride,bin.subarray(x.byteOffset||0,(x.byteOffset||0)+x.byteLength),x.mode,x.filter);v.byteStride=x.byteStride}
  else a=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)
  v.byteOffset=at;v.byteLength=a.length;v.buffer=0;delete v.extensions;out.push(a);at+=a.length}
 const name=f.slice(0,-4);writeFileSync(to+name+'.json',JSON.stringify(j));writeFileSync(to+name+'.bin',Buffer.concat(out))}
