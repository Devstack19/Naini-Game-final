const S_k=()=>game.S.kit
screen="hud" // past the opening shot, which has a camera of its own

const verify=require('assert/strict'),file=require('fs')
const tick=n=>{for(let i=0;i<n;i++) step(1/60)}
tick(3);render()
verify(!wet && !ride && nearby()===vehicles[0])
verify(inside(-300,-480)&&!inside(-71,-43))
verify(obstacle(-83,-22,.1))
verify(vehicles.length>=6)
scene.updateMatrixWorld()
scene.traverse(o=>{if(o.isMesh){verify(o.matrixWorld.elements.every(Number.isFinite));verify(o.geometry.attributes.position.array.every(Number.isFinite))}})
console.log('Finite geometry, dry spawn, mapped shoreline, station collision and '+vehicles.length+' vehicles')
if(process.argv.includes('export')){
 let geometry=[],refs=new Map(),models=[]
 scene.traverse(o=>{
 if(!o.isMesh||o===skyDome||o===muzzle||pool.some(e=>e.obj===o)||o.material.transparent)return
 let g=o.geometry
 if(!refs.has(g)){
 refs.set(g,geometry.length)
 geometry.push({v:Array.from(g.attributes.position.array),uv:Array.from(g.attributes.uv?.array||[]),c:Array.from(g.attributes.color?.array||[]),f:Array.from(g.index?.array||[])})
 }
 let kind=o===water?'lake':o.material===canopy?'oak':o.material===asphalt?'road':o.material===rock?'rock':o.material.userData.kind||(o.material.vertexColors&&'wall')?o.material.userData.kind||'wall':o.material.map?.name||'surface'
 if(o.isInstancedMesh){
 let matrix=new T.Matrix4(),c=new T.Color()
 for(let i=0;i<o.count;i++){
 o.getMatrixAt(i,matrix);o.getColorAt(i,c)
 models.push([refs.get(g),kind,c.getHexString(),matrix.toArray()])
 }
 }else models.push([refs.get(g),kind,o.material.color?.getHexString()||'266571',o.matrixWorld.toArray()])
 })
 file.writeFileSync('build/scene.json',JSON.stringify({geometry,models,stand:stand.matrixWorld.toArray()},(k,v)=>typeof v==='number'?Math.round(v*1e5)/1e5:v))
 console.log('Scene export '+models.length+' parts')
}
changeRide();verify(ride===vehicles[0]);fire.y=1;tick(420);verify(ride.userData.integrity<100&&health<100)
verify(ride.children.some(o=>o.userData.private))
console.log('Car deformation and health',ride.userData.integrity,health)
restore();avatar={x:-68,z:-43.8};changeRide();verify(ride.userData.bike);fire.y=1;tick(395);verify(ride.userData.integrity<100)
travel(-300,-480);joy.y=1;tick(120);verify(wet&&dist(avatar,{x:-300,z:-480})>5);render()
verify(player.rig.head.getWorldPosition(vec()).y>-.095)
console.log('Swimming and bike collisions OK')
restore();clearInput()
let n=crowd[1]
for(let c of crowd){if(c.rag)c.rag.release();c.rag=null;c.g.visible=false}
avatar={x:-934,z:-1218};yaw=heading=0;pitch=.05
n.g.visible=true;n.x=-933.54;n.z=-1226;n.hp=100;park(n.g,n.x,n.z,0)
// A press with empty hands only fetches the pistol. The next one fires it.
game.S.items.pistol=1;render();cool=0;shoot();verify(n.hp===100&&hands_.busy&&!armed(),'nothing goes off from a pocket '+[n.hp,hands_.busy,armed(),game.on,game.S.items.pistol]);tick(90);verify(armed()==='pistol'&&S_k().mag.pistol===12,'in the hand '+hands_.held);avatar={x:-934,z:-1218};yaw=heading=0;pitch=.05;n.x=-933.54;n.z=-1226;n.hp=100;park(n.g,n.x,n.z,0)
render();cool=0;shoot();verify(n.hp===46&&S_k().mag.pistol===11,'one round, one hit '+n.hp)
verify(pool.some(e=>e.life>0&&e.obj.material.color.getHex()===0x912526))
cool=0;shoot();verify(n.rag);tick(65);verify(n.g.rig.head.position.y<.6)
tick(260);verify(n.rag&&n.hp<=0,'a mortal wound does not heal by itself')
game.revive(n,45);tick(260);verify(!n.rag&&n.hp>0,'helped back to their feet')
console.log('Two hits, particles, fall, help, recovery OK')
