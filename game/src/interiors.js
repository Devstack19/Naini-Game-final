// Two rooms furnished as places to stay in: the hall of Willow Cafe and the lobby and bedroom of Hotel Mall Crescent.
// `r` is a room cut by shops.js. u runs along the front wall, v into the building.
const {sin,cos,min,max,abs,PI}=Math
// Pieces shared by both. `put` takes room coordinates and heights above the floor.
export function kit(r,w,base=()=>0){
 const {f,u:U,y:Y}=r,{stamp,cyl,sphere,pine,oak}=w
 const put=(u,y,v,W,H,D,c,g,turn=0,tilt)=>{const [x,z]=f.out(U+u,v);stamp(x,Y+base(v)+y,z,W,H,D,w.bright(c),f.ang+turn,g,tilt)}
 const solid=(u0,u1,v0,v1,h)=>w.solid([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>f.out(U+u,v)),h)
 // Turned pieces: local x and z are swung by `t` before they are placed.
 const turned=(u,v,t)=>(x,y,z,W,H,D,c,g,tilt)=>put(u+x*cos(t)+z*sin(t),y,v+x*sin(t)-z*cos(t),W,H,D,c,g,-t,tilt)
 const chair=(u,v,t,wood=0x6b472f,cloth=0x8a3f33)=>{const p=turned(u,v,t);p(0,.44,0,.42,.045,.42,wood);p(0,.475,0,.37,.04,.37,cloth)
  for(const a of [-1,1])for(const b of [-1,1])p(a*.18,b>0?.45:.22,b*.18,.04,b>0?.9:.44,.04,wood);for(const y of [.62,.76,.88])p(0,y,.185,.36,.055,.025,wood)}
 const table=(u,v,R=.4,top=0x9a7048)=>{put(u,.735,v,R,.035,R,top,cyl);put(u,.37,v,.04,.72,.04,0x2f2a27,cyl);put(u,.02,v,R*.55,.03,R*.55,0x2f2a27,cyl);solid(u-R*.7,u+R*.7,v-R*.7,v+R*.7,.75)}
 const cup=(u,y,v,c=0xf4efe4)=>{put(u,y+.008,v,.075,.012,.075,c,cyl);put(u,y+.05,v,.038,.075,.038,c,cyl);put(u,y+.086,v,.033,.004,.033,0x5a3520,cyl)}
 const plate=(u,y,v,food=0xc98d45)=>{put(u,y+.01,v,.11,.014,.11,0xf4efe4,cyl);put(u,y+.035,v,.06,.045,.05,food,oak)}
 const plant=(u,v,k=1)=>{put(u,.2*k,v,.17*k,.4*k,.17*k,0xa65f3d,cyl);for(let i=0;i<7;i++)put(u+sin(i*2.4)*.16*k,(.52+i%3*.13)*k,v+cos(i*2.4)*.16*k,.11*k,.2*k,.11*k,[0x3f6f3c,0x2f5a34,0x557f45][i%3],sphere)}
 const pendant=(u,v,H,c=0x2c5a4a)=>{put(u,H-.32,v,.008,.6,.008,0x1b1b1b,cyl);put(u,H-.66,v,.17,.16,.17,c,pine);put(u,H-.75,v,.055,.055,.055,0xfff3cf,sphere)}
 const frame=(u,y,v,W,H,c,side)=>{if(side){put(u,y,v,.025,H,W,0x4a3324);put(u-side*.016,y,v,.01,H-.08,W-.08,0xefe7d6);put(u-side*.023,y,v,.006,H-.18,W-.18,c)}else{put(u,y,v,W,H,.025,0x4a3324);put(u,y,v-.016,W-.08,H-.08,.01,0xefe7d6);put(u,y,v-.023,W-.18,H-.18,.006,c)}}
 const boards=(v0,v1,W,c,y=.006)=>{const n=Math.round((v1-v0)/.19);for(let i=0;i<n;i++)put(0,y,v0+(i+.5)*(v1-v0)/n,W,.012,(v1-v0)/n-.008,[c,0x7a5638,0x86603f][i%3===1?1:i%5===2?2:0])}
 return {put,solid,chair,table,cup,plate,plant,pendant,frame,boards,turned}
}
// Front wall with real openings: a door gap on one side, tall panes on the other. The panes are clear, with the dust a road leaves on them.
export function face(r,k,w,door,dU,timber){
 const {W,H}=r,{put,solid}=k,far=-Math.sign(dU),lo=far<0?-W/2+.2:dU+door/2,hi=far<0?dU-door/2:W/2-.2,n=max(2,Math.round((hi-lo)/1.9))
 for(const e of [-1,1]){put(e*(W/2-.1),H/2,.1,.2,H,.24,timber);solid(e*(W/2-.1)-.1,e*(W/2-.1)+.1,0,.22,9)}
 put(0,2.55,.1,W,.34,.24,timber);put((lo+hi)/2,.3,.1,hi-lo,.6,.2,timber);put((lo+hi)/2,.62,.16,hi-lo,.05,.4,0xb08a5c);solid(lo,hi,0,.24,9)
 for(let i=0;i<=n;i++)put(lo+(hi-lo)*i/n,1.5,.1,.07,1.8,.09,timber);put((lo+hi)/2,2.02,.1,hi-lo,.045,.06,timber)
 put(dU,.012,.75,door-.2,.02,.9,0x4a4238) // the mat, wet or not
 {const [x,z]=r.f.out(r.u+(lo+hi)/2,.1);w.glass(x,r.y+1.5,z,hi-lo,1.76,r.f.ang)}
 return {lo,hi}
}
export function cafe(r,w,dU,door){
 const {cyl,sphere,pine}=w,{W,D,H}=r,k=kit(r,w),{put,solid,chair,table,cup,plate,plant,pendant,frame,boards}=k,far=-Math.sign(dU),{lo,hi}=face(r,k,w,door,dU,0x2c4a40)
 boards(.24,D-.05,W-.12,0x8f6a46);r.seats=[]
 const seat=(u,v,t)=>{const [x,z]=r.f.out(r.u+u,v);r.seats.push({x,z,a:-r.f.ang-t+PI,y:r.y})}
 // Wainscot, beams and shelves of books and crockery.
 for(const e of [-1,1]){put(e*(W/2-.075),.5,D/2,.03,1,D-.3,0x3c5a4e);put(e*(W/2-.09),1.02,D/2,.05,.05,D-.3,0x5b4030)}
 for(let i=1;i<D/1.9;i++)put(0,H-.12,i*1.9,W,.14,.13,0x5b4030)
 // Counter along the back: till, cake case, espresso machine, grinder, sink, and the board behind it.
 const cv=D-1.75,cw=W*.62,cu=-far*(W/2-cw/2-.06);put(cu,.5,cv,cw,1,.6,0x3c5a4e);for(let i=0;i<cw/.6;i++)put(cu-cw/2+.3+i*.6,.5,cv-.31,.5,.8,.02,0x4b6f60);put(cu,1.02,cv,cw+.1,.05,.72,0xc09a68);solid(cu-cw/2,cu+cw/2,cv-.32,cv+.32,1.04)
 put(cu-.1,1.15,cv+.03,.36,.18,.3,0x2f3436);put(cu-.1,1.29,cv+.1,.3,.12,.04,0x1c2224)
 {const u=cu+far*1.5;put(u,1.07,cv,1.1,.03,.5,0xe9e2d2);put(u,1.45,cv,1.1,.02,.5,0xe9e2d2);for(const a of [-1,1])for(const b of [-1,1])put(u+a*.54,1.26,cv+b*.24,.02,.4,.02,0xb9b0a0);for(let i=0;i<5;i++)plate(u-.42+i*.21,1.09,cv+(i%2?.1:-.1),[0x6b3a22,0xe8d3a0,0xc9503f,0xc98d45,0x7a5a86][i])}
 {const u=cu-far*1.35;put(u,1.28,cv+.05,.72,.42,.46,0xb8bcbd);put(u,1.52,cv+.05,.74,.06,.48,0x8e2f2a);for(const a of [-.2,.2]){put(u+a,1.17,cv-.2,.035,.05,.035,0x25292a,cyl);put(u+a,1.15,cv-.28,.02,.025,.16,0x3a2a20);cup(u+a,1.05,cv-.2)}for(let i=0;i<6;i++)put(u-.28+i*.11,1.59,cv+.05,.04,.08,.04,0xf4efe4,cyl);put(u-far*.6,1.24,cv+.02,.1,.36,.1,0x2b2f31,cyl);put(u-far*.6,1.48,cv+.02,.12,.16,.12,0x6b4a30,pine)}
 put(cu,.9,D-.28,cw,.05,.42,0xb9b4a8);put(cu,.45,D-.28,cw,.85,.4,0x57473a);put(cu+far*.6,.93,D-.28,.5,.03,.32,0x8d9496);put(cu+far*.6,1.1,D-.14,.02,.3,.02,0x9fa6a8,cyl)
 for(const y of [1.45,2.2])put(cu+far*1.7,y,D-.2,cw*.42,.04,.26,0x6b472f);for(let i=0;i<9;i++){cup(cu+far*1.7-1.2+i*.3,1.47,D-.2);put(cu+far*1.7-1.2+i*.3,2.32,D-.2,.07,.19,.07,[0xc9a24a,0x5a3520,0xd9d2c0,0x7a3a2c][i%4],cyl)}
 for(const [t,y] of [['FILTER COFFEE  ₹60   ·   HOT CHOCOLATE  ₹110',2.28],['CHAI  ₹30   ·   MASALA NOODLES  ₹80',1.98],['APPLE CAKE  ₹90   ·   GRILLED SANDWICH  ₹120',1.68]]){const [x,z]=r.f.out(r.u+cu-far*1.2,D-.09);w.sign(t,x,z,r.f.ang,'#1d2523',2.1,r.y+y)}
 r.keeper=r.f.out(r.u+cu,D-1.05);r.front=r.f.out(r.u+cu,cv-.8);r.work=Object.fromEntries([['machine',-1.35],['hatch',0],['case',1.5]].map(([k,e])=>{const [x,z]=r.f.out(r.u+cu+far*e,cv-.8);return [k,{x,z}]}))
 // Window table for two, then tables down the hall and a bench along the far wall.
 const spots=[[far*(W/2-1.5),1.65],[far*(W/2-3.9),1.65],[far*(W/2-1.15),4.05],[far*(W/2-1.15),6.2],[-far*(W/2-1.1),4.6]]
 for(const [i,[u,v]] of spots.entries()){
  if(v>cv-1.1||abs(u-dU)<1.35&&v<3)continue
  const across=i>1&&i<4;table(u,v,.42);cup(u-.15,.752,v-.12);cup(u+.16,.752,v+.1);put(u,.80,v,.03,.1,.03,0x9fb7b0,cyl);put(u,.89,v,.045,.07,.045,[0xd9743c,0xe0b84c,0xb84a5a][i%3],sphere);put(u+.2,.757,v-.16,.12,.006,.17,0xefe3c4)
  if(across){chair(u-far*.72,v,far*PI/2);seat(u-far*.72,v,-far*PI/2)}else for(const e of [-1,1]){chair(u+e*.72,v,-e*PI/2);seat(u+e*.72,v,e*PI/2)}
  pendant(u,v,H)
 }
 {const u=far*(W/2-.32);put(u,.24,5.1,.5,.42,3.9,0x5b4030);put(u,.48,5.1,.5,.09,3.9,0x9a4636);put(far*(W/2-.13),.8,5.1,.1,.55,3.9,0x9a4636);solid(u-.25,u+.25,3.15,7.05,.5);for(let i=0;i<4;i++)put(u,.62,3.6+i*1,.16,.3,.34,[0xd9b25a,0x3f6f66][i%2],undefined,0,0)
  for(let i=0;i<4;i++)frame(far*(W/2-.075),1.72,3.6+i*1,.62,.5,[0x4f7f8f,0x86684a,0x5f7f55,0x9aa7ae][i],far)}
 // Reading corner, plants, coat hooks by the door.
 put(-far*(W/2-.24),1,6.7,.34,2,1.5,0x5b4030);for(let j=0;j<5;j++)for(let i=0;i<11;i++)put(-far*(W/2-.42),.27+j*.37,6.08+i*.115,.05,.24+i%3*.03,.075,[0x7a2f2b,0x2f4b66,0x3f6146,0xc4a35a,0x59405f][(i+j*2)%5]);solid(-far*(W/2-.42)-.2,-far*(W/2-.42)+.4,5.95,7.45,2)
 plant(lo+far*0+(far<0?.45:.45),.75,1.1);plant(far*(W/2-.5),2.85,1.2);for(let i=0;i<5;i++)put(Math.sign(dU)*(W/2-.13),1.75,2+i*.25,.08,.03,.03,0xb08d57);put(Math.sign(dU)*(W/2-.18),1.42,2.25,.1,.62,.34,0x3c4f63)
 void hi;r.table=r.f.out(r.u+spots[0][0]-.72,spots[0][1]);r.across=r.f.out(r.u+spots[0][0]+.72,spots[0][1]);r.lamps=[[0,2],[0,5.4]].map(([u,v])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+H-.5,z]});for(const l of r.lamps)w.lamp(...l,.4)
}
// Reception and lounge at street level. Five steps lead up to the lake room at the back, with its own bathroom.
export const RISE=.9
export function hotel(r,w,dU,door){
 const {W,D,H}=r,far=-Math.sign(dU),wallV=5.2,top=7,su=-far*(W/2-.85)
 // Height of the floor: the stair runs from v=wallV-.2 to v=top against the door-side wall, the bedroom lies behind.
 r.level=(u,v)=>{const x=u-r.u;if(v<wallV)return 0;if(abs(x-su)<.8)return RISE*min(1,max(0,(v-wallV)/(top-wallV)));return RISE};r.ceil=(u,v)=>v<wallV?0:RISE
 const k=kit(r,w),{put,solid,chair,plant,pendant,frame,boards}=k,b=kit(r,w,()=>RISE)
 face(r,k,w,door,dU,0x5a3d2a);boards(.24,wallV,W-.12,0x7a4f34)
 put(0,.02,2.6,W*.5,.02,2.5,0x7b2f35);put(0,.026,2.6,W*.5-.3,.02,2.2,0xb98d57);put(0,.032,2.6,W*.5-.7,.02,1.8,0x7b2f35)
 // Desk with a bell, a ledger, a lamp and the key rack behind.
 const cu=far*(W/2-1.7),cv=4.0;put(cu,.52,cv,2.6,1.04,.6,0x5a3d2a);put(cu,1.06,cv,2.75,.05,.74,0xa9794c);for(let i=0;i<4;i++)put(cu-1+i*.66,.55,cv-.31,.54,.74,.02,0x75513a);solid(cu-1.35,cu+1.35,cv-.34,cv+.34,1.1)
 put(cu-.5,1.095,cv,.4,.03,.28,0xe9e3d2);put(cu+.25,1.1,cv-.1,.05,.04,.05,0xd6b04c,w.sphere);put(cu+.95,1.2,cv,.05,.26,.05,0xb08d57,w.cyl);put(cu+.95,1.42,cv,.17,.18,.17,0xf0dcae,w.pine)
 put(cu,1.65,wallV-.1,2.3,1,.05,0x4a3022);for(let i=0;i<3;i++)for(let j=0;j<7;j++){put(cu-.9+j*.3,2-i*.3,wallV-.14,.03,.09,.03,0xd2a94a);if((i*3+j)%4)put(cu-.9+j*.3,1.92-i*.3,wallV-.15,.06,.11,.02,0x9d2f2b)}
 r.keeper=r.f.out(r.u+cu,4.62);r.front=r.f.out(r.u+cu,cv-.85)
 // Lounge: a settee, two armchairs, a low table, newspapers, a clock and old views of the lake.
 const sofa=(u,v,t,L,c)=>{const p=k.turned(u,v,t);p(0,.22,0,L,.3,.8,c);p(0,.42,-.03,L-.3,.14,.66,0xc9a86a);p(0,.62,.34,L,.62,.16,c);for(const e of [-1,1])p(e*(L/2-.08),.42,0,.16,.42,.8,c)}
 const lu=0;sofa(lu,.8,PI,2,0x3f5b52);solid(lu-1,lu+1,.4,1.2,.8);for(const e of [-1,1]){sofa(lu+e*1.55,2.0,e*-PI/2,.85,0x7a4b3a);solid(lu+e*1.55-.42,lu+e*1.55+.42,1.57,2.43,.8)}
 put(lu,.38,1.85,1.1,.05,.6,0x8a5f3d);for(const a of [-1,1])for(const c of [-1,1])put(lu+a*.48,.18,1.85+c*.24,.05,.36,.05,0x4a3022);put(lu-.2,.415,1.85,.34,.015,.24,0xe6e0d0);k.cup(lu+.3,.405,1.9);solid(lu-.55,lu+.55,1.55,2.15,.42)
 frame(-far*0+far*(W/2-.075),1.7,1.6,1.1,.75,0x54788a,far);frame(far*(W/2-.075),1.7,2.9,.8,.6,0x7d8a62,far);plant(far*(W/2-.5),.85,1.3);plant(su+far*1.15,wallV-.45,1.1);pendant(0,2.6,H,0xb08d57)
 // The wall between, open where the stair goes up, and the raised floor behind it.
 {const a=su+far*.82,z=far*(W/2-.06),c=(a+z)/2,L=abs(z-a);put(c,(H+RISE)/2,wallV,L,H+RISE,.12,0xe9dfca);solid(min(a,z),max(a,z),wallV-.08,wallV+.08,9);put(su,H+RISE/2-.08,wallV,1.7,RISE+.12,.12,0xe9dfca)}
 for(let i=0;i<5;i++)put(su,RISE*(i+1)/5-.45,wallV+(i+.5)*(top-wallV)/5,1.6,.9,(top-wallV)/5+.01,0x8a5f3d)
 for(let i=0;i<=5;i++)put(su+far*.82,.5+RISE*i/5,wallV+i*(top-wallV)/5,.04,.95,.04,0x4a3022);put(su+far*.82,.98+RISE/2,(wallV+top)/2,.06,.06,(top-wallV)*1.12,0x6b472f,undefined,0,Math.atan2(RISE,top-wallV));solid(su+far*.8,su+far*.86,wallV,top,1.2)
 put(far*.8,RISE-.1,(wallV+D)/2,W-1.6,.2,D-wallV,0x7a4f34);put(-far*(W/2-.8),RISE-.1,(top+D)/2,1.6,.2,D-top,0x7a4f34)
 for(let v=wallV+.2;v<D-.1;v+=.2)b.put(v<top?far*.8:0,.006,v,v<top?W-1.7:W-.14,.012,.185,[0x86603f,0x7a5638,0x8f6a46][Math.round(v*5)%3])
 // Bathroom in the far corner: tiled, with basin, mirror, commode and shower.
 const bu=far*(W/2-1.05),bv=D-1.05,dw=1.05;b.put(bu,.014,bv,2,.01,2,0xc9d2d0);for(let i=1;i<7;i++){b.put(bu-1+i*.3,.02,bv,.012,.004,2,0x9aa6a4);b.put(bu,.02,bv-1+i*.3,2,.004,.012,0x9aa6a4)}
 b.put(bu-far*1.03,H/2,bv+.1,.08,H,1.85,0xe3ebe8);solid(bu-far*1.03-.05,bu-far*1.03+.05,D-2-.02,D,9);b.put(bu+far*(dw/2),H/2,D-2.08,2.05-dw,H,.08,0xe3ebe8);solid(min(bu+far*(dw-1),bu+far*1.05),max(bu+far*(dw-1),bu+far*1.05),D-2.13,D-2.03,9)
 b.put(bu+far*.55,.82,D-.3,.5,.12,.4,0xf5f5f0);b.put(bu+far*.55,.4,D-.24,.1,.8,.1,0xf5f5f0,w.cyl);b.put(bu+far*.55,1.02,D-.14,.03,.14,.03,0xaab0b2,w.cyl);b.put(bu+far*.55,1.55,D-.09,.5,.7,.02,0xaec4c8);b.put(bu-far*.35,.2,D-.42,.17,.4,.2,0xf5f5f0,w.cyl);b.put(bu-far*.35,.42,D-.45,.2,.05,.25,0xf5f5f0,w.cyl);b.put(bu-far*.35,.62,D-.16,.4,.5,.16,0xf5f5f0);solid(bu-far*.35-.2,bu-far*.35+.2,D-.7,D,.5)
 b.put(bu+far*.93,2.05,bv,.05,.05,.3,0xaab0b2);b.put(bu+far*.86,1.98,bv+.14,.09,.03,.09,0xaab0b2,w.cyl)
 // Bed with real covers, side tables, wardrobe, desk by the wall, curtains, a rug and a lamp.
 const eu=-far*.3-far*.4,ev=D-1.15;b.put(eu,.2,ev,1.65,.26,2.05,0x5a3d2a);b.put(eu,.42,ev,1.6,.22,2,0xf1ece0);b.put(eu,.55,ev-.3,1.68,.08,1.45,0x5b7f86);b.put(eu,.60,ev+.18,1.68,.05,.34,0xf5f0e4);for(const e of [-1,1])b.put(eu+e*.4,.62,ev+.7,.62,.15,.38,0xf8f4ea);b.put(eu,.75,D-.13,1.8,1.05,.07,0x4a3022);solid(eu-.84,eu+.84,D-2.2,D,.62)
 for(const e of [-1,1]){const u=eu+e*1.12;b.put(u,.27,D-.35,.42,.54,.4,0x6b472f);b.put(u,.33,D-.56,.34,.18,.02,0x86603f);b.put(u,.67,D-.35,.04,.24,.04,0xb08d57,w.cyl);b.put(u,.87,D-.35,.15,.18,.15,0xf3dfb2,w.pine);solid(u-.21,u+.21,D-.56,D-.14,.6)}
 b.put(eu,.02,D-2.75,2.4,.02,.9,0x7b2f35);b.put(eu,.026,D-2.75,2.1,.02,.64,0xc9a86a)
 {const u=far*(W/2-.38),v=wallV+.95;b.put(u,1.02,v,.6,2.04,1.3,0x6b472f);b.put(u-far*.31,1.05,v,.015,1.9,.02,0x33241a);for(const e of [-1,1])b.put(u-far*.32,1.05,v+e*.09,.03,.16,.02,0xc0a060);solid(u-.3,u+.3,v-.65,v+.65,2)}
 {const u=far*(W/2-2.6);b.put(u,.73,wallV+.42,1.2,.04,.55,0x8a5f3d);for(const e of [-1,1])b.put(u+e*.55,.36,wallV+.42,.05,.72,.5,0x5a3d2a);b.put(u-.3,.77,wallV+.4,.3,.02,.22,0xf0ead8);b.put(u+.3,.87,wallV+.3,.32,.22,.04,0x20282a);solid(u-.6,u+.6,wallV+.12,wallV+.7,.76);b.chair(u,wallV+.98,PI)}
 b.pendant(eu,D-2.4,H,0xf0dcae);r.bed=r.f.out(r.u+eu,D-2.75);r.upstairs=r.f.out(r.u+su,top+.4)
 r.lamps=[[0,2.6,0],[eu,D-2.4,RISE]].map(([u,v,y])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+y+H-.5,z]});for(const l of r.lamps)w.lamp(...l,.4)
}
// Kabir's workshop: open to the road, a car on stands with its wheel off, the bench along the back wall and tyres to the ceiling.
export function garage(r,w,dU,door){
 const {cyl,sphere,pine}=w,{W,D,H}=r,k=kit(r,w),{put,solid,turned}=k,s=Math.sign(dU)||1,steel=0x9fa6a8,dark=0x2b2f31
 for(const e of [-1,1]){put(e*(W/2-.1),H/2,.1,.2,H,.24,0x5e6361);solid(e*(W/2-.1)-.1,e*(W/2-.1)+.1,0,.22,9)}put(0,2.55,.1,W,.34,.24,0x3f5872)
 // Stained cement, a drain and yellow lines for the bay.
 put(0,.004,D/2,W-.14,.008,D-.2,0x6f6a62);for(let i=0;i<9;i++)put(-W*.38+w.chance(i,1,2)*W*.76,.011,.6+w.chance(i,2,3)*(D-1.6),.12+w.chance(i,3,1)*.22,.003,.1+w.chance(i,4,1)*.2,0x3a3632,cyl)
 const bay=-s*(W*.18);for(const e of [-1,1])put(bay+e*1.25,.012,D*.42,.07,.004,D*.68,0xd9a92e);put(0,.012,.42,W-.8,.004,.1,0x2f3233)
 // Bench: vice, a stripped carburettor, a radio, a charger, trays of nuts, a glass of tea.
 const bv=D-.42,bw=W-1.9,bu=-s*.72;put(bu,.86,bv,bw,.07,.66,0x7a5a3a);for(const e of [-1,0,1])put(bu+e*(bw/2-.08),.42,bv,.1,.84,.56,0x4a3a2a);put(bu,.3,bv,bw-.2,.04,.5,0x5b4630);solid(bu-bw/2,bu+bw/2,bv-.35,D,.9)
 put(bu-bw/2+.4,.95,bv-.2,.12,.12,.2,0x3f5872);put(bu-bw/2+.4,1.03,bv-.24,.16,.08,.05,0x3f5872);put(bu-bw/2+.4,.95,bv-.38,.012,.012,.12,steel,cyl)
 put(bu-.7,.95,bv-.05,.09,.1,.09,0xb0b5b4,cyl);put(bu-.62,.93,bv+.05,.06,.07,.06,0xb0b5b4,cyl);put(bu-.45,.905,bv-.1,.34,.02,.24,dark);for(let i=0;i<10;i++)put(bu-.58+i%5*.065,.925,bv-.15+(i>4)*.1,.016,.018,.016,i%3?steel:0xb08d57,cyl)
 put(bu+.25,1,bv+.12,.34,.2,.12,0x8a3f33);put(bu+.15,1.01,bv+.055,.055,.02,.055,0x1c2224,sphere);put(bu+.35,1.03,bv+.055,.12,.05,.01,0xefe3c4);put(bu+.42,1.25,bv+.12,.006,.32,.006,steel,cyl)
 put(bu+.85,1.02,bv,.3,.24,.26,0x2f6f5a);put(bu+.85,1.06,bv-.135,.16,.1,.01,0xf4f0e4);for(const e of [-1,1])put(bu+.85+e*.1,.93,bv-.16,.03,.03,.06,e>0?0xc9402f:dark);put(bu+1.2,.94,bv-.1,.024,.09,.024,0xb5682c,cyl)
 for(let i=0;i<5;i++)put(bu+bw/2-.25-i*.22,.42,bv,.085,.2,.085,[0xc9402f,0xd6a244,0x2f4b66,0x3f7f4a,0x9a9a92][i],cyl)
 // Shadow board: every tool has a place, and two are missing.
 put(bu-.5,1.72,D-.075,2.6,1.05,.03,0xc9b48a);for(let i=0;i<11;i++){if(i===4)continue;const h=.16+i*.03,x=bu-1.65+i*.15;put(x,2.02-h/2+.12,D-.1,.022,h,.012,steel);put(x,2.14,D-.1,.05,.045,.012,steel);put(x,2.02-h+.1,D-.1,.045,.04,.012,steel,cyl)}
 for(let i=0;i<4;i++){put(bu+.12+i*.16,2.0,D-.1,.02,.2,.02,steel,cyl);put(bu+.12+i*.16,1.84,D-.1,.032,.13,.032,[0xc9402f,0xd6a244,0x2f4b66,0xc9402f][i],cyl)}put(bu-1.3,1.42,D-.1,.3,.03,.02,0x8a5a34);put(bu-1.12,1.42,D-.1,.05,.1,.04,steel);put(bu-.55,1.4,D-.1,.42,.035,.015,steel);put(bu+.3,1.42,D-.1,.16,.16,.02,0x3a3a3a,cyl,0,PI/2);put(bu+.3,1.42,D-.115,.12,.12,.02,0xc9b48a,cyl,0,PI/2)
 // Tyres: a rack over the counter side and a stack by the door.
 const tyre=(u,y,v,R=.31,flat=false)=>{if(flat){put(u,y,v,R,.18,R,0x1d1f20,cyl);put(u,y+.092,v,R*.62,.006,R*.62,0x3b3f41,cyl)}else{put(u,y,v,R,.18,R,0x1d1f20,cyl,PI/2,PI/2);put(u+s*-.093,y,v,R*.62,.006,R*.62,steel,cyl,PI/2,PI/2)}}
 const tu=s*(W/2-.36);for(const y of [.98,1.72]){put(tu,y-.34,D-1.3,.5,.04,1.9,steel);for(let i=0;i<6;i++)put(tu,y,D-2.05+i*.27,.31,.2,.31,0x1d1f20,cyl,0,PI/2),put(tu,y,D-2.05+i*.27-.103,.18,.006,.18,0x3b3f41,cyl,0,PI/2)}for(const v of [D-2.25,D-.35])for(const e of [-.24,.24])put(tu+e,1.05,v,.04,2.1,.04,steel);solid(tu-.28,tu+.3,D-2.3,D,2.1)
 for(let i=0;i<4;i++)tyre(-s*(W/2-.5),.1+i*.19,.75,.32,true);solid(-s*(W/2-.5)-.3,-s*(W/2-.5)+.3,.45,1.05,.85)
 // The car being worked on: front end on stands, bonnet up, engine showing, one wheel off and lying beside it.
 {const p=turned(bay,D*.44,PI/2),c=0x7b3028,L=.34;p(0,.62+L*.3,0,1.45,.46,1.3,c);p(-.02,.86,0,1.1,.1,1.02,dark);p(-.05,.93,0,.5,.16,.46,0x6f7577);p(-.05,1.03,0,.42,.05,.34,0x9a3f2c);for(let i=0;i<4;i++)p(-.2+i*.1,1.06,.0,.022,.06,.022,0x1c1e20,cyl);p(.36,.94,.3,.24,.16,.18,0x22282c);p(.36,.94,-.3,.18,.2,.18,0xdfe6e4);p(-.42,.92,.34,.12,.12,.12,0xb0b5b4,cyl)
  p(.69,1.4,0,.04,.92,1.24,c,undefined,0);p(.67,1.4,0,.012,.8,1.1,0x4a2420);p(.5,1.15,.5,.015,.6,.015,steel,cyl)
  p(-.735,.72,0,.03,.16,.8,dark);for(const e of [-1,1]){p(-.74,.73,e*.52,.03,.09,.09,0xf0ead0,sphere);p(-.74,.5,e*.3,.03,.12,.6,0xa9aeae);for(const x of [-.55,.6])p(x,.2,e*.55,.05,.4,.05,0xc9402f,pine)}
  p(-.1,.36,.74,.05,.05,.12,steel,cyl,PI/2);p(-.1,.36,.69,.16,.02,.16,0x6f7577,cyl,PI/2);solid(bay-.72,bay+.72,D*.44-.78,D*.44+.8,1.1);tyre(bay+s*.98,.1,D*.44-.1,.3,true)}
 // Trolley jack, creeper board, compressor, oil drum with a hand pump, and a waste bin.
 put(bay-.1*s,.09,.62,.24,.1,.62,0xc9402f);put(bay-.1*s,.42,.36,.03,.7,.03,dark,cyl,0,.6);{const u=-s*(W/2-.42),v=D-1.25;put(u,.42,v,.2,.2,.72,0x3f5872);put(u,.74,v,.16,.18,.24,dark);put(u,.62,v+.25,.1,.12,.1,steel,cyl);for(const e of [-.28,.28])put(u,.1,v+e,.12,.1,.12,0x1d1f20,cyl,0,PI/2);solid(u-.25,u+.25,v-.4,v+.4,.85)
  put(u,.42,v-.85,.28,.84,.28,0x2f6f8c,cyl);for(const y of [.28,.56])put(u,y,v-.85,.29,.03,.29,0x265a72,cyl);put(u,1.02,v-.85,.025,.4,.025,steel,cyl);put(u+s*.12,1.18,v-.85,.26,.03,.03,steel);solid(u-.28,u+.28,v-1.13,v-.57,.9)}
 // Fluids and filters on the shelf above the bench, a work light and a fan belt or two.
 put(bu+bw/2-.75,1.55,D-.16,1.35,.03,.26,0x6b4d35);for(let i=0;i<9;i++){const c=[0xd6a244,0x2f6f8c,0xc9402f,0x3f7f4a][i%4];put(bu+bw/2-1.32+i*.145,1.68,D-.16,.1,.23,.13,c);put(bu+bw/2-1.32+i*.145,1.82,D-.16,.022,.05,.022,dark,cyl);put(bu+bw/2-1.32+i*.145,1.66,D-.228,.07,.09,.004,0xf4f0e4)}
 for(let i=0;i<3;i++){put(bu+bw/2-1.2+i*.3,1.3,D-.09,.11,.012,.11,0x1a1c1d,cyl,0,PI/2);put(bu+bw/2-1.2+i*.3,1.3,D-.1,.09,.014,.09,+r.store.tint,cyl,0,PI/2)}
 {const [x,z]=r.f.out(r.u-s*(W*.2),D-.07);w.sign('SERVICE  ·  BODYWORK  ·  TYRES  ·  BATTERIES',x,z,r.f.ang,'#22384c',3.2,r.y+2.47)}
 put(bay,H-.12,D*.45,.07,.05,1.2,0xfff6df);r.keeper=r.f.out(r.u+s*1.1,D-1.25);r.front=r.f.out(r.u+s*1.1,1.45);r.lamps=[[bay,D*.45]].map(([u,v])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+H-.4,z]});for(const l of r.lamps)w.lamp(...l,.4);void door
}
