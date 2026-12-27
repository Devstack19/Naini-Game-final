// Pahaad Fuels: a small two-bay petrol pump beside the Tallital road. No pump is mapped here, so the place and the brand are invented.
const {sin,cos,atan2,abs,hypot}=Math
export const PUMP={x:-116,z:-30}
export function forecourt(w){
 const {stamp,solid,sign,lamp,roadAt,floorY,cyl}=w,e=roadAt(PUMP.x,PUMP.z).segment
 // u runs along the road, v away from it.
 let a=atan2(e.b[0]-e.a[0],e.a[1]-e.b[1]);if(roadAt(PUMP.x+cos(a)*3,PUMP.z+sin(a)*3).gap>roadAt(PUMP.x,PUMP.z).gap)a+=Math.PI
 const at=(u,v)=>[PUMP.x+sin(a)*u-cos(a)*v,PUMP.z-cos(a)*u-sin(a)*v],ang=Math.PI/2-a,Y=floorY(PUMP.x,PUMP.z)
 const put=(u,y,v,W,H,D,c,g,tilt)=>{const [x,z]=at(u,v);stamp(x,Y+y,z,W,H,D,c,ang,g,tilt)},wall=(u,v,W,D,h)=>{const [x,z]=at(u,v);solid(x,z,W,D,ang,h)}
 put(0,.012,.4,15,.025,10,0x8f8d86);for(let i=-3;i<=3;i++)put(i*2.4,.027,.4,.025,.006,10,0x6f6d67)
 for(const v of [-1.55,1.55])put(0,.028,v,9,.006,.07,0xe6d48a)
 // Raised island, two dispensers and their hoses.
 put(0,.1,0,6.4,.2,1.1,0xb9b4a6);put(0,.2,0,6.5,.03,1.16,0xd8c23a);wall(0,0,6.4,1.1,.24)
 for(const u of [-1.5,1.5]){
  put(u,.95,0,.82,1.5,.5,0xe9e6dc);put(u,.42,0,.86,.4,.54,0x1f6a57);put(u,1.76,0,.86,.14,.54,0x1f6a57);wall(u,0,.86,.56,1.9)
  for(const s of [-1,1]){put(u,1.38,s*.255,.56,.34,.02,0x10181a);put(u,1.44,s*.268,.40,.07,.006,0xbfe3c4);put(u,1.31,s*.268,.40,.07,.006,0xe9d9a0)
   for(const k of [-.2,.2]){put(u+k,.92,s*.29,.05,.24,.09,0x22282a);put(u+k,1.05,s*.34,.05,.05,.16,0x30383a);for(let i=0;i<6;i++)put(u+k*1.9,.95-sin(i/5*Math.PI)*.42,s*(.27+.02*i),.022,.14,.022,0x15191a,cyl)}}
 }
 // Canopy on four posts, with strip lights under it.
 for(const u of [-3.6,3.6])for(const v of [-.18,.18])if(v>0){put(u,2.25,0,.2,4.5,.2,0xe7e3d7);wall(u,0,.24,.24,5)}
 put(0,4.62,0,10.4,.34,7.4,0xe9e6dc);put(0,4.62,-3.72,10.5,.4,.06,0x1f6a57);put(0,4.62,3.72,10.5,.4,.06,0x1f6a57);for(const s of [-1,1])put(s*5.22,4.62,0,.06,.4,7.4,0x1f6a57)
 for(const u of [-2.6,2.6])for(const v of [-1.9,1.9]){put(u,4.42,v,1.5,.05,.22,0xfff6df);const [x,z]=at(u,v);lamp(x,Y+4.2,z,.5)}
 // Kiosk with a lit window, a bench, buckets of sand and an air line.
 put(0,1.35,5.1,4.4,2.7,2.2,0xe2dac6);put(0,2.78,5.1,4.8,.16,2.6,0x8c3a2e);put(-.7,1.55,3.98,1.7,1,.05,0x22343a);put(-.7,1.02,3.9,1.9,.06,.3,0x9b7a52);put(1.35,1.05,3.98,.85,2.05,.05,0x5b4534);wall(0,5.1,4.4,2.2,3)
 for(let i=0;i<4;i++)put(-1.35+i*.42,1.2,3.95,.16,.28,.1,[0xc2452f,0xd8a93a,0x2f6b8c,0x4c7f46][i])
 for(let i=0;i<3;i++){put(2.6+i*.36,.18,4.1,.15,.32,.15,0xb23328,cyl)}wall(2.96,4.1,1.1,.36,.5)
 put(-3.1,.62,4.2,.32,1.2,.3,0xd8c23a);put(-3.1,1.3,4.2,.4,.2,.36,0x2a3032);wall(-3.1,4.2,.4,.4,1.5)
 for(const [t,d,W,v,y] of [['PAHAAD FUELS  ·  पहाड़',1,4.4,-3.79,4.62],['PETROL ₹100   DIESEL ₹92',1,3.2,3.93,2.45]]){const [x,z]=at(0,v);void d;sign(t,x,z,ang+(v<0||v>3.9?0:Math.PI),'#1f6a57',W,Y+y)}
 const bays=[at(0,-2.35),at(0,2.35)].map(([x,z])=>({x,z,a}))
 return {at,bays,y:Y,attendant:at(2.75,-.2),serves:(p)=>abs(hypot(p.x-PUMP.x,p.z-PUMP.z))<6.2}
}

