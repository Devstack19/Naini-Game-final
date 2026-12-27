// A service pistol about 19 cm long. The origin sits in the middle of the grip and the barrel points along -z.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
// Rotation and seat of the pistol in the right hand bone during the aiming pose.
export const SEAT={rot:new T.Quaternion(-.4229,.0353,.2446,.8718).normalize(),off:new T.Vector3(.008,.006,-.085)}
SEAT.off.applyQuaternion(SEAT.rot)
// A policeman's bamboo lathi, held a hand's width from one end, with a leather grip and a brass cap.
const CANE=new T.MeshStandardMaterial({color:0x9a6b35,roughness:.55}),WRAP=new T.MeshStandardMaterial({color:0x2a1a12,roughness:.8})
export function lathi(){const g=new T.Group(),stick=new T.Mesh(new T.CylinderGeometry(.0125,.0145,.98,9),CANE),wrap=new T.Mesh(new T.CylinderGeometry(.0165,.0165,.17,9),WRAP);stick.position.y=.36;stick.castShadow=true;g.add(stick,wrap);for(const y of [-.12,.84]){const r=new T.Mesh(new T.CylinderGeometry(.0155,.0155,.02,9),WRAP);r.position.y=y;g.add(r)}g.rotation.x=-.75;const o=new T.Group();o.add(g);return o}
export function pistol(){
 const g=new T.Group(),rb=(w,h,d,r,x,y,z,tilt=0)=>{const b=new RoundedBoxGeometry(w,h,d,2,r);if(tilt)b.rotateX(tilt);b.translate(x,y,z);return b},tube=(r,l,x,y,z)=>{const b=new T.CylinderGeometry(r,r,l,14);b.rotateX(Math.PI/2);b.translate(x,y,z);return b}
 const plain=list=>mergeGeometries(list.map(b=>{const n=b.index?b.toNonIndexed():b;for(const k of Object.keys(n.attributes))if(!['position','normal','uv'].includes(k))n.deleteAttribute(k);return n}))
 const guard=new T.TorusGeometry(.019,.0028,6,18,Math.PI*1.15);guard.rotateY(Math.PI/2);guard.rotateX(-.25);guard.translate(0,.021,-.042)
 const slide=[rb(.0265,.029,.186,.0035,0,.057,-.050),rb(.0035,.0045,.007,.0008,0,.0735,-.134),rb(.0045,.005,.006,.0008,-.007,.0735,.033),rb(.0045,.005,.006,.0008,.007,.0735,.033)]
 for(let i=0;i<7;i++)slide.push(rb(.0275,.024,.0016,.0004,0,.0575,.036-i*.0045)) // cocking grooves
 const frame=[rb(.0235,.017,.150,.003,0,.035,-.046),rb(.0285,.098,.046,.009,0,-.012,.010,.20),rb(.031,.010,.050,.003,0,-.063,.021,.20),guard,rb(.005,.020,.006,.0015,0,.020,-.040,-.3),rb(.008,.012,.010,.002,0,.060,.046,-.4)]
 const steel=new T.MeshStandardMaterial({color:0x23262a,roughness:.34,metalness:.88}),grip=new T.MeshStandardMaterial({color:0x17181a,roughness:.72,metalness:.05}),bore=new T.MeshStandardMaterial({color:0x8d9094,roughness:.28,metalness:1})
 for(const [l,m] of [[slide,steel],[frame,grip],[[tube(.0066,.008,0,.059,-.1465)],bore]]){const o=new T.Mesh(plain(l),m);o.castShadow=true;g.add(o)}
 const hole=new T.Mesh(new T.CircleGeometry(.0043,12),new T.MeshBasicMaterial({color:0}));hole.rotation.y=Math.PI;hole.position.set(0,.059,-.1507);g.add(hole)
 const flash=new T.Mesh(new T.ConeGeometry(.022,.10,9,1,true),new T.MeshBasicMaterial({color:new T.Color(14,7,2.2),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));flash.rotation.x=-Math.PI/2;flash.position.set(0,.059,-.205);g.add(flash)
 return {g,flash,tip:new T.Vector3(0,.059,-.16)}
}
