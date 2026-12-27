// Collapse the many small boxes of a vehicle or a body joint into one mesh per finish.
// Colours move to vertex attributes, so every vehicle and person shares a few materials.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function welder(T,clothShader){
 const shared=new Map()
 function finish(m){
  const cloth=!!m.userData.cloth,key=m.type+(cloth?'cloth':(m.roughness??'')+':'+(m.metalness??''))
  if(!shared.has(key)){
   const o=m.isMeshBasicMaterial?new T.MeshBasicMaterial({vertexColors:true}):m.isMeshStandardMaterial?new T.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness}):new T.MeshLambertMaterial({vertexColors:true})
   if(cloth&&!o.userData.key)o.onBeforeCompile=clothShader
   o.userData.kind='surface' // keeps the Blender export from treating it as plaster
   shared.set(key,o)
  }
  return shared.get(key)
 }
 return function weld(group){
  const sets=new Map()
  for(const o of [...group.children]){
   if(!o.isMesh||o.material.transparent)continue
   o.updateMatrix()
   const g=o.geometry.clone().applyMatrix4(o.matrix),n=g.attributes.position.count,c=new Float32Array(n*3)
   for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
   if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
   for(let i=0;i<n;i++)o.material.color.toArray(c,i*3)
   g.setAttribute('color',new T.BufferAttribute(c,3))
   const m=finish(o.material);if(!sets.has(m))sets.set(m,[])
   sets.get(m).push(g);group.remove(o)
  }
  for(const [m,list] of sets){
   const o=new T.Mesh(mergeGeometries(list),m);o.castShadow=o.receiveShadow=true;group.add(o)
   for(const g of list)g.dispose()
  }
  return group
 }
}
