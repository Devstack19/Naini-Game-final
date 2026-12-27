// Capitol Cinema on The Flats: a foyer with a ticket desk and a hall whose rows climb towards the back.
// The film is drawn here, frame by frame, and is original to this game: "The Kite Over the Lake", one minute long.
import {kit,face} from './interiors.js'
const {sin,cos,min,max,abs,floor,hypot,PI}=Math
export const SHOWS=[11,14,17,20],LENGTH=60,TICKET=120
const FOYER=4.4,ROW=1.05,STEP=.17,FIRST=8.6
// What is on: seconds into the film, or the next showing. An hour of the town passes in a minute, so a film fills its hour.
export function showing(hour){const h=SHOWS.find(h=>hour>=h&&hour<h+LENGTH/60);return h!=null?{h,t:(hour-h)*60}:{next:SHOWS.find(h=>h>hour)??null}}
export function cinema(r,w,dU,door){
 const {W,D,H}=r,{cyl,sphere,pine}=w,k=kit(r,w),{put,solid,plant,prop,slab}=k,s=Math.sign(dU)||1,T=TALL,red=0x7a2328,gold=0xc9a04a,cream=0xe9dcc0,h=W/2,gap=1.5,n=floor((D-.9-FIRST)/ROW)
 r.side=s;r.seats=[];r.lamps=[];r.stalls=[]
 // The hall climbs one step for every row behind the screen, along the whole width.
 r.level=(u,v)=>v<FIRST-ROW/2?0:STEP*min(n,floor((v-FIRST+ROW/2)/ROW)+1);r.ceil=(u,v)=>v<FOYER?0:T-H-.2
 face(r,k,w,door,dU,0x5a2a26);const at=(u,v)=>r.f.out(r.u+u,v)
 put(0,H+.02,FOYER/2,W,.06,FOYER,cream);put(0,T,(FOYER+D)/2,W,.08,D-FOYER,0x2a2226)
 // Between foyer and hall: two doorways with curtains, one on each side.
 const g0=h-.35-gap,g1=h-.35;put(0,T/2,FOYER,2*g0,T,.14,cream);solid(-g0,g0,FOYER-.07,FOYER+.07,9);for(const e of [-1,1]){put(e*(g0+gap/2),(2.2+T)/2,FOYER,gap,T-2.2,.14,cream);put(e*(h-.175),T/2,FOYER,.35,T,.14,cream);solid(min(e*g1,e*h),max(e*g1,e*h),FOYER-.07,FOYER+.07,9)}
 w.fine(r,()=>{
 slab(-h+.06,h-.06,-.02,.008,.12,FOYER-.07,'marble:d9c9ae/1.1');for(const e of [-1,1]){slab(e*(h-.066),e*(h-.074),1.0,H,.24,FOYER-.07,'plain:e9dcc0/1.4');slab(e*(h-.066),e*(h-.085),0,1.0,.24,FOYER-.07,'teak:6a3328')}slab(-g0,g0,0,1,FOYER-.095,FOYER-.072,'teak:6a3328')
 slab(-.9,.9,.008,.02,.4,4.2,'rug:7a2328');slab(-h+.06,h-.06,H-.022,H-.013,.2,FOYER-.07,'plain:e9e0cc/1.5');slab(-g0,g0,1,H-.02,FOYER-.082,FOYER-.072,'plain:e9dcc0/1.4');for(const e of [-1,1])slab(e*g0,e*h,2.2,H-.02,FOYER-.082,FOYER-.072,'plain:e9dcc0/1.4')
 // Ticket desk, price board, popcorn, posters in lit frames.
 const cu=-s*3.2,cv=3.2;for(let i=0;i<4;i++)prop('counter_unit',cu-.975+i*.65,0,cv-.02,0,{k:[1.083,1.05,1.1],color:0x6a2a26});prop('counter_stone',cu,1.06,cv,0,{k:[2.75,1.3,1.1]});prop('till',cu-.6,1.08,cv+.03,PI);prop('bottle_squash',cu-1.15,1.08,cv);prop('bottle_water',cu-1.05,1.08,cv+.05)
 {const u=cu+.95;put(u,1.38,cv,.55,.6,.42,0xdfe9ea);put(u,1.72,cv,.6,.1,.48,0xb8322a);put(u,1.18,cv,.5,.2,.38,0xf3e2a8);for(let i=0;i<12;i++)put(u-.2+i%4*.13,1.3+(i%3)*.03,cv-.12+(i/4|0)*.12,.05,.045,.05,0xf8efcf,sphere)}
 for(const [t,y] of [['11:00   14:00   17:00   20:00',2.2],['ALL SEATS  ₹120  ·  POPCORN  ₹60',1.88]]){const [x,z]=at(cu,FOYER-.1);w.sign(t,x,z,r.f.ang,'#2a1a1c',2.7,r.y+y)}
 for(let i=0;i<4;i++){const u=s*(1.0+i*1.35);if(abs(u)>g0-.6)continue;put(u,1.55,FOYER-.09,1.0,1.4,.04,gold);put(u,1.55,FOYER-.115,.9,1.3,.01,[0x173a55,0x7a2f2b,0x2f5a4a,0xd0813a][i]);put(u,1.72,FOYER-.125,.34,.34,.006,[0xe8c860,0xf0e6cf,0xd8e8ee,0x5a2a2a][i],cyl,0,PI/2);for(let j=0;j<3;j++)put(u,1.2-j*.08,FOYER-.125,.6-j*.12,.035,.006,cream)}
 for(const e of [-1,1])for(let i=0;i<5;i++)put(e*(g0+.1+i*.05),1.08,FOYER-.12-(i%2)*.04,.06,2.16,.05,i%2?red:0x8f2c32)
 for(let i=0;i<9;i++)put(-h+.8+i*(W-1.6)/8,H-.16,2.2,.14,.14,.14,0xffedc0,sphere);for(let i=0;i<2;i++)prop('bench_wait',s*(1.4+i*1.9),0,FOYER-.45,0,{color:0x7a2f2b});plant(s*(h-.6),1.0,1.3);plant(-s*(h-.5),1.1,1.2)
 // Hall: dark walls with fluted panels, carpeted steps, rows of folding seats, aisle lights.
 for(let i=0;i<n;i++){const v=FIRST+i*ROW,y=STEP*(i+1);put(0,y/2-.01,v+(i===n-1?.4:0),W-.12,y,ROW+(i===n-1?.8:.01),0x4a2026)
  for(let j=0;j<COLS;j++){const u=seatAt(j);prop('seat_cinema',u,y,v+.08,0)}
  for(const e of [-1,1])put(e*(h-1.12),y+.05,v,.05,.03,.12,0xffc870)}
 for(const e of [-1,1])for(let i=0;i<(D-FOYER)/.42;i++)put(e*(h-.09),T/2,FOYER+.3+i*.42,.05,T,.2,i%2?0x4a2a30:0x3c2228)
 // The screen on the wall towards the foyer, masked in black, with curtains to the sides.
 put(0,2.5,FOYER+.12,7.6,4.0,.04,0x0d0d0f);for(const e of [-1,1])for(let i=0;i<9;i++)put(e*(3.95+i*.16),2.5,FOYER+.2+(i%2)*.06,.17,4.3,.07,i%2?red:0x8f2c32);put(0,4.62,FOYER+.22,10.8,.36,.12,0x8f2c32);put(0,.2,FOYER+.5,7.6,.4,.8,0x2b1a1c)
 })
 {const cu=-s*3.2;solid(cu-1.38,cu+1.38,2.85,3.55,1.1)}solid(-3.8,3.8,FOYER,FOYER+.9,1)
 for(let i=0;i<n;i++){const v=FIRST+i*ROW,y=STEP*(i+1);solid(seatAt(0)-.3,seatAt(COLS/2-1)+.3,v-.18,v+.36,.5);solid(seatAt(COLS/2)-.3,seatAt(COLS-1)+.3,v-.18,v+.36,.5)
  for(let j=0;j<COLS;j++)if((i*3+j)%4===1){const [x,z]=at(seatAt(j),v);r.seats.push({x,z,a:PI-r.f.ang,y:r.y+y,cinema:true})}else{const [x,z]=at(seatAt(j),v);r.stalls.push({x,z,a:PI-r.f.ang,y:r.y+y})}}
 r.keeper=at(-s*3.2,3.85);r.front=at(-s*3.2,2.2)
 r.points={foyer:at(0,2.2),gap:at(s*(g0+gap/2),3.7),hall:at(s*(g0+gap/2),FOYER+.8),aisle:at(0,FIRST+ROW*2),front:at(0,7.2)}
 for(const [u,v,y,q] of [[-3.5,2.2,H-.3,.34],[3.5,2.2,H-.3,.34],[0,D-1,T-.4,.1]]){const [x,z]=at(u,v);r.lamps.push([x,r.y+y,z]);w.lamp(x,r.y+y,z,q)}r.lamp=r.lamps[0];r.screen={u:0,v:FOYER+.16,y:2.5}
}
export const TALL=5.2
const COLS=14,seatAt=j=>(j-(COLS-1)/2)*.62+(j<COLS/2?-.55:.55)
// ---- the film: painted hills, a lake, a child, a kite. `t` runs from 0 to 60.
export function draw(g,t,W=640,H=336){
 const ease=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k,rgb=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],k)))+')'
 const night=ease(30,40,t)*(1-ease(47,55,t)),dusk=ease(18,30,t)*(1-ease(47,56,t))
 let G=g.createLinearGradient(0,0,0,H*.62);G.addColorStop(0,rgb(mixed([120,170,200],[70,60,110],dusk),[8,12,34],night));G.addColorStop(1,rgb(mixed([240,226,190],[246,150,90],dusk),[32,40,78],night));g.fillStyle=G;g.fillRect(0,0,W,H)
 function mixed(a,b,k){return a.map((v,i)=>mix(v,b[i],k))}
 if(night>.05)for(let i=0;i<70;i++){g.fillStyle='rgba(255,250,220,'+night*(.4+.6*abs(sin(t*1.7+i)))+')';g.fillRect((i*97.3)%W,(i*53.7)%(H*.45),i%9?1.6:2.6,i%9?1.6:2.6)}
 const sun=mix(.18,.66,ease(4,32,t));if(!night){g.fillStyle=rgb([255,244,200],[255,170,90],dusk);g.beginPath();g.arc(W*.74,H*sun,20,0,7);g.fill()}else{g.fillStyle='rgba(240,240,225,'+night+')';g.beginPath();g.arc(W*.24,H*.2,15,0,7);g.fill()}
 for(const [k,y,a,b] of [[.0021,.40,[132,156,160],[26,34,58]],[.0037,.50,[86,116,104],[18,26,44]],[.0061,.585,[50,82,62],[11,18,30]]]){g.fillStyle=rgb(mixed(a,[110,70,80],dusk*.55),b,night);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,H*(y-.07*sin(x*k*6.1+k*900)-.05*sin(x*k*13+t*.004)));g.lineTo(W,H);g.fill()}
 const L=H*.64;G=g.createLinearGradient(0,L,0,H);G.addColorStop(0,rgb(mixed([150,190,190],[220,140,110],dusk),[24,34,66],night));G.addColorStop(1,rgb(mixed([40,90,96],[70,60,90],dusk),[6,10,24],night));g.fillStyle=G;g.fillRect(0,L,W,H-L)
 for(let i=0;i<46;i++){const y=L+4+(i*i*.05+i)%(H-L),x=(i*151+t*(6+i%5))%(W+60)-30;g.fillStyle='rgba(255,255,255,'+(.05+.05*sin(t*2+i))+')';g.fillRect(x,y,18+i%7*6,1.4)}
 // Lights of the town, coming on one by one, and their streaks in the water.
 if(dusk>.3||night>.1)for(let i=0;i<26;i++){const on=max(ease(24+i*.4,25+i*.4,t)*(1-ease(50+i*.12,51+i*.12,t)),0),x=20+i*24.5,y=L-6-(i*37%26);g.fillStyle='rgba(255,204,120,'+on+')';g.fillRect(x,y,3,3);g.fillStyle='rgba(255,190,100,'+on*.35+')';g.fillRect(x+sin(t*3+i)*1.4,L+3,2,16+i%5*5)}
 // The boat with a child in the bow, and the kite: caught by the wind, lost over the water, found by the moon.
 const bx=mix(-40,W*.44,ease(3,20,t))+mix(0,W*.75,ease(48,60,t)),by=L+44+sin(t*1.6)*2.4
 g.fillStyle=night>.5?'#1a1016':'#7a2c22';g.beginPath();g.moveTo(bx-48,by-6);g.quadraticCurveTo(bx,by+22,bx+52,by-9);g.lineTo(bx-48,by-6);g.fill();g.fillStyle=night>.5?'#0c0a10':'#2b2024'
 for(const [x,s] of [[-20,1],[24,.72]]){g.beginPath();g.arc(bx+x,by-27*s-4,6.4*s,0,7);g.fill();g.beginPath();g.moveTo(bx+x-9*s,by-3);g.lineTo(bx+x-6*s,by-22*s);g.lineTo(bx+x+6*s,by-22*s);g.lineTo(bx+x+9*s,by-3);g.fill()}
 {const o=sin(t*2.1)*.5;g.strokeStyle=night>.5?'#15101a':'#4a3324';g.lineWidth=3;g.beginPath();g.moveTo(bx-20,by-14);g.lineTo(bx-52+o*18,by+18);g.stroke()}
 const loose=ease(20,27,t)*(1-ease(40,46,t)),kx=mix(bx+90+sin(t*.9)*26,W*.80+sin(t*.6)*30,loose),ky=mix(H*.30+sin(t*1.3)*14-ease(8,18,t)*34,H*.17+sin(t*.8)*18,loose),lit=ease(36,42,t)*(1-ease(50,54,t))
 if(t>5){if(loose<.15||t>43){g.strokeStyle='rgba(240,235,220,.6)';g.lineWidth=1;g.beginPath();g.moveTo(bx+28,by-18);g.quadraticCurveTo((bx+kx)/2,(by+ky)/2+26,kx,ky);g.stroke()}
  if(lit>0){const R=g.createRadialGradient(kx,ky,2,kx,ky,70);R.addColorStop(0,'rgba(255,220,140,'+.55*lit+')');R.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=R;g.fillRect(kx-70,ky-70,140,140)}
  g.save();g.translate(kx,ky);g.rotate(.5+sin(t*1.7)*.22);g.fillStyle='#e0523a';g.fillRect(-13,-13,13,13);g.fillRect(0,0,13,13);g.fillStyle='#f3c14a';g.fillRect(0,-13,13,13);g.fillRect(-13,0,13,13);g.restore();g.strokeStyle='#f3c14a';g.lineWidth=2;g.beginPath();g.moveTo(kx,ky+16);for(let i=1;i<9;i++)g.lineTo(kx-i*4+sin(t*4+i)*4,ky+16+i*6);g.stroke()}
 const title=(a,b,l1,l2)=>{const k=ease(a,a+1.2,t)*(1-ease(b-1.2,b,t));if(k<=0)return;g.fillStyle='rgba(10,10,14,'+k*.45+')';g.fillRect(0,H*.36,W,H*.24);g.textAlign='center';g.fillStyle='rgba(252,244,220,'+k+')';g.font='600 34px Georgia,serif';g.fillText(l1,W/2,H*.47);g.font='18px Georgia,serif';g.fillText(l2,W/2,H*.555)}
 title(.2,5,'The Kite Over the Lake','झील के ऊपर पतंग');title(54.5,60,'It always comes back.','लौट आती है');if(t<1||t>59){g.fillStyle='rgba(0,0,0,'+(t<1?1-t:t-59)+')';g.fillRect(0,0,W,H)}
}
// The tune under the film: [second, note above A3 in half steps]. Played on the game's own instrument.
export const TUNE=[[2,0],[3,3],[4,5],[5.5,7],[8,5],[9,3],[10,0],[12,-2],[13.5,0],[16,3],[17,7],[18,10],[20,12],[22,10],[23.5,7],[26,5],[29,3],[31,0],[34,-5],[37,0],[39,7],[41,12],[43,15],[44.5,12],[46,10],[48,7],[50,5],[51.5,3],[53,5],[55,0],[57,0]]
export function createCinema(w){
 const r=w.rooms.find(r=>r.store.layout==='cinema');if(!r)return {uses:[],update(){},room:null}
 let sheet=null,audience=[],last=-9,note=0,was=-1
 function build(){const c=document.createElement('canvas');c.width=640;c.height=336;const map=new w.T.CanvasTexture(c);map.colorSpace=w.T.SRGBColorSpace;const m=new w.T.Mesh(new w.T.PlaneGeometry(7.2,3.78),new w.T.MeshBasicMaterial({map,toneMapped:false})),[x,z]=r.f.out(r.u,r.screen.v);m.position.set(x,r.y+r.screen.y,z);m.rotation.y=r.f.ang+PI;w.scene.add(m);sheet={g:c.getContext('2d'),map,m};sheet.g.fillStyle='#0c0c0e';sheet.g.fillRect(0,0,640,336);map.needsUpdate=true}
 return {room:r,update(dt,a,S){
  const inside=w.roomAt(a.x,a.z)===r,near=hypot(a.x-r.keeper[0],a.z-r.keeper[1])<40;if(w.live&&near&&!sheet)build();if(sheet)sheet.m.visible=near
  const on=showing(S.hour);if(on.t==null){if(was>=0&&sheet){sheet.g.fillStyle='#0c0c0e';sheet.g.fillRect(0,0,640,336);sheet.map.needsUpdate=true}was=-1;note=0}
  else{if(inside){if(on.t<was)note=0;while(note<TUNE.length&&TUNE[note][0]<on.t){if(on.t-TUNE[note][0]<.3){const f=220*2**(TUNE[note][1]/12);w.tone(f,1.1,f)}note++}
    if(sheet&&w.clock()-last>.08){last=w.clock();draw(sheet.g,on.t);sheet.map.needsUpdate=true}}was=on.t}
  if(w.live&&near&&!audience.length)for(let i=0;i<(w.few?3:7);i++){const q=r.stalls[(i*17+5)%r.stalls.length],g=w.human(false,null,null);audience.push({g,q})}
  for(const {g,q} of audience){g.visible=near&&on.t!=null;if(!g.visible)continue;g.position.set(q.x,q.y,q.z);g.rotation.y=-q.a;g.pose(0,.018,false,false,false);if(g.actor)g.actor.mood.sit=true}
 }}
}
