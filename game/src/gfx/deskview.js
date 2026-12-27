// What Pahad Desk looks like from the room: a lit screen that shows the very windows the player has open, customers at the
// other terminals, and printed sheets on the walls and doors of shops.
import * as T from 'three'
const {sin,cos,PI,abs,min,max}=Math,W=640,H=366
export function createDeskview({scene,human,style}){
 let me=null,wait=0,dirty=false,api=null,plane=null
 const cards=new Map(),folk=new Map(),glows=new Map(),face=new T.PlaneGeometry(1,1)
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return {c,g:c.getContext('2d'),map}}
 const lit=map=>{const m=new T.Mesh(face,new T.MeshBasicMaterial({map,color:0xcfd4d6}));m.layers.set(1);scene.add(m);return m}
 const picture=(svg,done)=>{const i=new Image;i.onload=()=>done(i);i.onerror=()=>done(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
 // The page itself, drawn again as a picture. Where a browser refuses that, the windows are drawn as plain cards.
 function same(el,done){try{const n=el.firstElementChild.cloneNode(true);for(const t of n.querySelectorAll('textarea'))t.textContent=t.value||t.textContent;const body=new XMLSerializer().serializeToString(n);picture(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="732"><foreignObject width="1280" height="732"><div xmlns="http://www.w3.org/1999/xhtml" id="desk" style="position:absolute;left:0;top:0;width:1280px;height:732px;transform:none;border:0;border-radius:0;box-shadow:none;margin:0"><style>${style()}</style>${body}</div></foreignObject></svg>`,done)}catch{done(null)}}
 function plain(g,a){g.fillStyle='#2b4a58';g.fillRect(0,0,W,H);for(const w of a.windows.filter(w=>!w.min).sort((p,q)=>p.z-q.z)){const x=w.x*W/100,y=w.y*H/100,b=w.w*W/100,h=w.h*H/100;g.fillStyle='#f4efe5';g.fillRect(x,y,b,h);g.fillStyle='#22333e';g.fillRect(x,y,b,14);g.fillStyle='#b9c2c0';for(let i=0;i*12<h-34;i++)g.fillRect(x+10,y+24+i*12,(b-20)*(.5+.4*abs(sin(i*2.1+w.z))),4)}g.fillStyle='#16242c';g.fillRect(0,H-18,W,18)}
 function paint(){if(!me)me=canvas(W,H);const a=api,g=me.g;if(!a)return;if(a.asleep){g.fillStyle='#05080a';g.fillRect(0,0,W,H);me.map.needsUpdate=true;return}
  same(document.getElementById('desk'),i=>{if(api!==a)return;const keep=me;try{if(i){g.drawImage(i,0,0,W,H);g.getImageData(0,0,1,1)}else plain(g,a)}catch{me=canvas(W,H);plain(me.g,a);if(plane)plane.material.map=me.map;keep.map.dispose()}me.map.needsUpdate=true})}
 return {
  // `at` is where the glass is: a point, a turn, a tilt and a size.
  mirror(a,at){api=a;if(!a){if(plane)plane.visible=false;return}if(!me){me=canvas(W,H);plain(me.g,a)}plane??=lit(me.map);if(at){plane.position.set(...at.p);plane.rotation.set(at.tilt||0,at.turn,0,'YXZ');plane.scale.set(at.w,at.h,1)}plane.visible=true;dirty=true},
  update(dt){if(dirty&&(wait-=dt)<0){dirty=false;wait=1.2;paint()}},
  // One sheet for each shop that has one. A changed design is painted again, the rest stay.
  posters(list,place){const now=new Set(list.map(p=>p.store));for(const [k,q] of cards)if(!now.has(k)){scene.remove(q.m);q.m.material.map?.dispose();q.m.material.dispose();cards.delete(k)}
   for(const p of list){let q=cards.get(p.store);const at=place(p.store);if(!at)continue;if(q&&q.svg===p.svg)continue;if(!q){const m=new T.Mesh(face,new T.MeshStandardMaterial({color:0xffffff,roughness:.82,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;scene.add(m);cards.set(p.store,q={m})}
    q.svg=p.svg;const h=.62;q.m.position.set(...at.p);q.m.rotation.y=at.turn;q.m.scale.set(h*p.k,h,1);q.m.visible=false;picture(p.svg,i=>{if(!i||cards.get(p.store)!==q||q.svg!==p.svg)return;const k=canvas(Math.round(560*p.k),560);k.g.drawImage(i,0,0,k.c.width,560);k.map.anisotropy=4;q.m.material.map?.dispose();q.m.material.map=k.map;q.m.material.needsUpdate=true;q.m.visible=true})}},
  // Whoever has a place just now sits at it, looking at a screen that is on.
  customers(list,room){const seen=new Set();for(const {t,s,q,dead} of list||[]){
    if(!glows.has(t.n)){const c=canvas(160,92),m=lit(c.map);c.m=m;const [x,z]=room.f.out(room.u+t.screen.u,t.screen.v),a=room.f.ang+t.screen.t;m.position.set(x-cos(a)*.02,room.y+t.screen.y,z+sin(a)*.02);m.rotation.y=a;m.scale.set(t.screen.w,t.screen.h,1);glows.set(t.n,c)}
    const c=glows.get(t.n),look=dead?'dead':s?s.what:q?'mine':'free';if(c.look!==look){c.look=look;const g=c.g;g.fillStyle=dead?'#0a0d10':s?'#e9e4d8':'#2b4a58';g.fillRect(0,0,160,92);if(dead){g.fillStyle='#d8453a';g.font='600 9px sans-serif';g.fillText('NO SIGNAL',54,48)}else if(!s){g.fillStyle='#f4efe5';g.font='600 13px sans-serif';g.fillText('PAHAD DESK',38,44);g.font='9px sans-serif';g.fillText(q?'Yours':'Free. Ask at the counter',q?68:30,60)}else{g.fillStyle='#22333e';g.fillRect(0,0,160,9);if(/Ridge/.test(s.what)){g.fillStyle='#8fae9a';g.fillRect(12,14,136,70);g.strokeStyle='#7a5a3c';g.lineWidth=2;g.beginPath();g.moveTo(24,70);g.lineTo(60,30);g.lineTo(100,54);g.lineTo(138,24);g.stroke()}else if(/match|album|cousin/.test(s.what)){g.fillStyle='#3f7f4c';g.fillRect(12,14,96,62);g.fillStyle='#d9a92f';g.fillRect(114,14,34,28)}else{g.fillStyle='#fff';g.fillRect(34,14,92,74);g.fillStyle='#9aa4a6';for(let i=0;i<9;i++)g.fillRect(42,22+i*7,48+((i*37)%28),2)}}c.map.needsUpdate=true}c.m.visible=true
    if(!s)continue;const key=t.n+':'+s.look%2;seen.add(key);let f=folk.get(key);if(!f){f={g:human(false,null,null),pose:s.pose,t};f.g.userData.keep=true;folk.set(key,f)}f.pose=s.pose;f.on=true}
   if(!list)for(const c of glows.values())c.m.visible=false
   for(const [k,f] of folk)if(!seen.has(k)){f.on=false;f.g.visible=false}},
  people(room){for(const f of folk.values()){const {g,t}=f;if(!f.on)continue;g.visible=true;g.position.set(t.x,room.y,t.z);g.rotation.y=-t.a;g.pose(0,.018,false,false,false);if(g.actor)g.actor.mood.board=typing(f.pose!=='talks')}}
 }
}
// Hips on the chair, feet flat, and hands where the keys and the mouse are.
export const typing=(on,low=false)=>({hip:[0,low?.44:.56,.02],yaw:0,pitch:on?.10:.02,roll:0,sit:1,feet:[[-.13,.0,-.42],[.13,.0,-.42]],hands:on?[{p:[-.15,low?.52:.82,-.50],w:1},{p:[.24,low?.52:.82,-.48],w:1}]:[null,null]})
