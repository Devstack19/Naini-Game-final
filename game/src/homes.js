// The homes of Ayaan, Kabir and Meera: a living room with a kitchen along one wall, a bedroom and a bathroom behind it.
// `flat` furnishes the rooms that shops.js cuts, `createHomes` runs the front door and the furniture that can be moved.
import {kit} from './interiors.js'
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math
export const LEAF=1.06
// What each of them owns, wears and has on the walls. Names of clothes go with the colour of the jacket.
export const WARDROBE={
 ayaan:[['Slate jacket',null],['Olive field jacket',0x4a5236],['Maroon pullover',0x6a2530],['Navy raincoat',0x24374f]],
 meera:[['Rose kurta',null],['Teal kurta',0x1f6a68],['Mustard kurta',0xb0802a],['Indigo kurta',0x39427f]],
 kabir:[['Work blues',null],['Brown leather jacket',0x5b3a28],['Grey fleece',0x6d7074],['Green sweater',0x35563f]],
}
// Light pieces that one person can carry. [along the front away from the door, into the room, turned]
export const PIECES={
 chair:{name:'chair',at:[.35,1.25,2.6],r:.25,h:.5},
 table:{name:'side table',at:[.55,2.75,0],r:.24,h:.6},
 plant:{name:'plant',at:[2.75,.62,0],r:.2,h:.7},
 lamp:{name:'floor lamp',at:[.35,3.55,0],r:.16,h:1.5},
}
export function flat(r,w,dU){
 const {W,D,H,store}=r,{cyl,sphere,pine}=w,k=kit(r,w),{put,solid,cup,plate,plant,frame,boards,turned}=k,s=Math.sign(dU)||1,far=-s,who=store.home,wall=+store.tint,plaster=[16,8,0].reduce((n,k)=>n|Math.round((wall>>k&255)*.84)<<k,0) // the street side gets daylight, not the lamp
 const P=D-2.75,B=W/2-1.75,steel=0xb4babb,wood={ayaan:0x7a5236,meera:0x8a5d38,kabir:0x5f4630}[who],cloth={ayaan:0x2f4a5c,meera:0x8a3848,kabir:0x3f5a44}[who],white=0xf1eee4,dark=0x26292b
 const at=(u,v)=>r.f.out(r.u+u,v),flush=(u0,u1,v0,v1,h)=>solid(min(u0,u1),max(u0,u1),v0,v1,h),word=(t,u,v,y,W,c,turn=0)=>{const [x,z]=at(u,v);w.sign(t,x,z,r.f.ang+turn,c,W,r.y+y)}
 r.side=s;r.lamps=[];const lamp=(u,v,y=H-.45,p=.25)=>{const [x,z]=at(u,v);r.lamps.push([x,r.y+y,z]);w.lamp(x,r.y+y,z,p)}
 // ---- street wall: a door on one side, a window with bars and curtains on the other
 {const a=dU-s*LEAF/2,b=dU+s*LEAF/2,wu=far*(W/2-1.75),ww=1.7,e0=wu-far*ww/2,e1=wu+far*ww/2,seg=(u0,u1,y0,y1)=>put((u0+u1)/2,(y0+y1)/2,.09,abs(u1-u0),y1-y0,.18,plaster)
  seg(b,s*W/2,0,H);seg(a,e0,0,H);seg(e1,far*W/2,0,H);seg(e0,e1,0,.92);seg(e0,e1,2.12,H);seg(a,b,2.08,H);flush(b,s*W/2,0,.2,9);flush(a,far*W/2,0,.2,9)
  for(const y of [.94,2.1])put(wu,y,.08,ww+.1,.07,.26,white);for(const i of [-1,0,1])put(wu+i*ww/2,1.52,.09,.06,1.16,.1,white);for(let i=0;i<9;i++)put(wu-ww/2+.1+i*.188,1.52,.015,.014,1.14,.014,0x394246,cyl)
  {const [x,z]=at(wu,.1);w.glass(x,r.y+1.52,z,ww,1.14,r.f.ang)}
  for(const e of [-1,1])for(let i=0;i<5;i++)put(wu+e*(ww/2+.06-i*.085),1.5,.27+(i%2)*.03,.085,1.42,.035,i%2?cloth:cloth+0x0a0a0a);put(wu,2.24,.29,ww+.5,.03,.03,0x8a6a45,cyl,0,0)
  for(const u of [a,b])put(u,1.04,.09,.07,2.08,.24,wood);put(dU,2.1,.09,LEAF+.1,.08,.24,wood);put(dU,.012,.72,.86,.022,.5,0x6d5b42)
  word(store.sign,dU,-.03,2.34,.95,store.color)}
 w.fine(r,()=>{
 // ---- floors, skirting and the walls between the rooms
 if(who==='kabir'){put(0,.004,D/2,W-.1,.012,D-.1,0x7c8078);for(let i=1;i<W/.6;i++)put(-W/2+i*.6,.011,D/2,.008,.004,D-.1,0x666a63);for(let i=1;i<D/.6;i++)put(0,.011,i*.6,W-.1,.004,.008,0x666a63)}else boards(.2,D-.05,W-.12,who==='meera'?0x94683f:0x7f5a3c)
 for(const e of [-1,1])put(e*(W/2-.07),.06,D/2,.02,.12,D-.2,wood);put(0,.06,D-.07,W-.1,.12,.02,wood)
 const g0=s*(B-1.05),g1=s*(B-.06) // the way through to the bedroom, beside the bathroom
 put((far*W/2+g0)/2,H/2,P,abs(far*W/2-g0),H,.1,wall);put((g0+g1)/2,2.38,P,abs(g1-g0),H-2.04,.1,wall);for(const u of [g0,g1])put(u,1.02,P,.06,2.04,.14,wood);put((g0+g1)/2,2.05,P,abs(g1-g0)+.06,.06,.14,wood)
 for(let i=0;i<5;i++)put(g0+(g1-g0)*(i+.25)/12,1.0,P-.09-(i%2)*.025,.075,1.96,.03,i%2?cloth:0xcfb98a) // curtain, drawn aside
 const t0=s*(B+.2),t1=s*(B+.95);put(s*B,H/2,(P+D)/2,.1,H,D-P,wall);put(s*(B+.1),H/2,P,.2,H,.1,wall);put((t1+s*W/2)/2,H/2,P,W/2-abs(t1),H,.1,wall);put((t0+t1)/2,2.38,P,.75,H-2.04,.1,wall);for(const u of [t0,t1])put(u,1.02,P,.05,2.04,.13,white)
 // ---- kitchen along the door side
 const ku=s*(W/2-.33),k0=1.75,k1=P-.42,km=(k0+k1)/2,kl=k1-k0;put(ku,.42,km,.56,.84,kl,who==='ayaan'?0x59707a:who==='meera'?0xb9a57c:0x6d6f64);put(ku,.86,km,.62,.05,kl+.04,0x4c4f50)
 for(let i=0;i<Math.round(kl/.55);i++){put(ku-s*.285,.42,k0+(i+.5)*kl/Math.round(kl/.55),.012,.7,kl/Math.round(kl/.55)-.05,who==='ayaan'?0x6b858f:who==='meera'?0xcdb98d:0x7e8074);put(ku-s*.297,.66,k0+(i+.5)*kl/Math.round(kl/.55)+.14,.014,.09,.014,steel)}
 for(let i=0;i<kl/.2;i++)for(let j=0;j<3;j++)put(s*(W/2-.065),1.0+j*.2,k0+.1+i*.2,.012,.19,.19,(i+j)%4===1?cloth:white)
 {const v=k0+.62;put(ku,.93,v,.5,.09,.62,0x2c2f31);for(const e of [-1,1]){put(ku,.985,v+e*.16,.1,.012,.1,0x15171a,cyl);put(ku-s*.262,.94,v+e*.12,.02,.045,.045,steel)}
  put(ku,1.07,v-.16,.105,.15,.105,steel,cyl);put(ku,1.155,v-.16,.112,.014,.112,0x8d9496,cyl);put(ku-s*.17,1.1,v-.16,.12,.02,.03,dark) // the tea pan
  put(ku,1.04,v+.16,.14,.1,.14,0x2b2c2e,cyl);put(ku,1.1,v+.16,.145,.015,.145,steel,cyl);}
 {const v=k1-.42;put(ku,.885,v,.42,.02,.5,steel);put(ku,.87,v,.34,.03,.42,0x7f878a);put(s*(W/2-.12),1.08,v,.025,.36,.025,steel,cyl);put(s*(W/2-.2),1.26,v,.18,.025,.025,steel);for(let i=0;i<3;i++)put(ku-s*.05,.92+i*.022,v+.0,.11-i*.012,.018,.11-i*.012,steel,cyl)}
 for(const y of [1.72,2.12]){put(s*(W/2-.17),y,km,.24,.03,kl,wood);for(let i=0;i<Math.floor(kl/.17);i++){const v=k0+.12+i*.17,t=w.chance(i,y*3,r.u);if(y>2){put(s*(W/2-.17),y+.1,v,.06+t*.02,.18,.06+t*.02,i%3?steel:0xb5673a,cyl)}else{put(s*(W/2-.17),y+.085,v,.048,.14,.048,[0xc93f1c,0xe0a92e,0x7a8a3a,0xe8d8a8,0x6b3a22][(i+(t*3|0))%5],cyl);put(s*(W/2-.17),y+.165,v,.05,.02,.05,0x33383a,cyl)}}}
 put(s*(W/2-.075),1.52,km,.02,.03,kl*.8,steel);for(let i=0;i<5;i++){put(s*(W/2-.1),1.38,k0+.4+i*.24,.012,.26,.02,steel);put(s*(W/2-.1),1.25,k0+.4+i*.24,.02,.06,.07,steel,sphere)}
 put(s*(W/2-.27),.33,k0-.28,.15,.56,.15,0xb8332a,cyl);put(s*(W/2-.27),.65,k0-.28,.07,.08,.07,0x8d2720,cyl);put(ku-s*.1,.905,k0+1.15,.26,.022,.2,0xb98d5c);put(ku-s*.1,.93,k0+1.12,.045,.035,.045,0xc9402f,sphere);put(ku-s*.04,.93,k0+1.2,.04,.03,.04,0x6f8f3a,sphere)
 flush(s*(W/2-.62),s*W/2,k0-.45,k1+.02,1);lamp(s*(W/2-1.2),km);put(s*(W/2-1.2),H-.05,km,.13,.05,.13,0xfff3d6,cyl)
 // ---- living side: a divan along the wall, a low table, a cabinet with the television or its like, a rug
 const lu=far*(W/2-.46),lv=2.35;put(lu,.2,lv,.8,.3,1.95,wood);put(lu,.4,lv,.78,.14,1.9,cloth);put(lu,.475,lv,.79,.02,1.5,{ayaan:0xb98a4a,meera:0xd6b070,kabir:0x8a6a4a}[who]);for(let i=0;i<3;i++)put(far*(W/2-.17),.63,lv-.62+i*.62,.16,.34,.5,[0xc9a25a,white,0x7d9aa0][(i+who.length)%3],undefined,0,0);flush(far*(W/2-.86),far*W/2,lv-.98,lv+.98,.5)
 put(far*(W/2-1.62),.018,lv,1.35,.02,1.9,{ayaan:0x5a3a34,meera:0x7b2f45,kabir:0x4a5560}[who]);put(far*(W/2-1.62),.024,lv,1.1,.02,1.62,0xc4a66c);put(far*(W/2-1.62),.03,lv,.8,.02,1.3,{ayaan:0x34505c,meera:0x2f5f66,kabir:0x7a3a2c}[who])
 {const u=far*(W/2-1.55);put(u,.36,lv,.5,.04,.86,wood);for(const a of [-1,1])for(const b of [-1,1])put(u+a*.2,.17,lv+b*.37,.045,.34,.045,wood);cup(u+.08,.38,lv-.2);put(u-.05,.395,lv+.18,.22,.02,.3,0xe5ddc8);put(u-.05,.41,lv+.18,.2,.014,.27,0x7f9db0);flush(u-.25,u+.25,lv-.43,lv+.43,.4)}
 for(let i=0;i<2;i++){const c=[(lu-far*.12),lv-.45+i*.9],[x,z]=at(...c);(r.seats||=[]).push({x,z,a:-r.f.ang+(far>0?-PI/2:PI/2),y:r.y})}
 {const u=far*1.5,v=P-.28;put(u,.32,v,1.35,.62,.42,wood);for(const e of [-1,1]){put(u+e*.33,.32,v-.216,.62,.54,.012,wood+0x0e0a06);put(u+e*.07,.36,v-.23,.02,.1,.02,steel)}flush(u-.68,u+.68,v-.22,P,.66)
  if(who==='kabir'){put(u+.15,.93,v,.72,.5,.34,dark);put(u+.12,.94,v-.175,.56,.4,.01,0x39474c);put(u+.46,.94,v-.175,.07,.34,.012,0x15181a);put(u-.45,.72,v,.2,.16,.12,0x8a3f33);put(u-.45,.72,v-.065,.12,.09,.01,0xefe3c4)}
  else if(who==='meera'){for(let i=0;i<3;i++){put(u-.42+i*.42,.7+(i%2)*.02,v,.3,.12+(i%2)*.04,.26,[0x2b2b2d,0x7a5236,0x31363a][i]);}put(u-.42,.8,v-.04,.1,.09,.1,0x1a1b1d,cyl,0,PI/2);put(u-.42,.8,v-.15,.07,.02,.07,0x4a6a80,cyl,0,PI/2);put(u+.42,.86,v,.2,.2,.03,0xf2ead6)}
  else{for(const e of [-1,1]){put(u+e*.46,.9,v,.3,.54,.28,0x1f2224);put(u+e*.46,.84,v-.145,.11,.012,.11,0x4a4f52,cyl,0,PI/2);put(u+e*.46,1.04,v-.145,.05,.012,.05,0x6a7074,cyl,0,PI/2)}put(u,.7,v,.4,.1,.28,0x33383b);put(u,.76,v,.14,.01,.14,0x101213,cyl)}}
 // ---- bathroom: tiles, basin, mirror, commode, a bucket and a mug
 const bu=s*(W/2-.87),tile=0xc6d4d2;put(bu,.013,(P+D)/2,1.66,.012,D-P-.1,0xaebdbb);for(const [u,v,a,b] of [[s*(W/2-.07),(P+D)/2,.02,D-P],[bu,D-.07,1.7,.02],[s*(B+.06),(P+D)/2,.02,D-P]])put(u,.8,v,a,1.6,b,tile);for(let i=1;i<8;i++)put(bu,i*.2,D-.083,1.66,.006,.004,0x9fb0ae)
 put(bu+s*.35,.8,D-.3,.5,.12,.38,white);put(bu+s*.35,.4,D-.24,.09,.78,.09,white,cyl);put(bu+s*.35,1,D-.14,.03,.14,.03,steel,cyl);put(bu+s*.35,1.5,D-.09,.42,.55,.02,0xaec4c8);put(bu+s*.62,1.02,D-.15,.05,.12,.05,0x5f9ab0,cyl)
 put(bu-s*.42,.2,D-.42,.17,.4,.2,white,cyl);put(bu-s*.42,.42,D-.45,.2,.05,.25,white,cyl);put(bu-s*.42,.64,D-.17,.38,.42,.16,white);flush(bu-s*.42-.2,bu-s*.42+.2,D-.7,D,.5);flush(bu+s*.35-.25,bu+s*.35+.25,D-.48,D,.9)
 put(s*(W/2-.32),.16,P+.55,.16,.32,.16,0x2f6fa0,cyl);put(s*(W/2-.32),.36,P+.5,.06,.1,.06,0xd6512f,cyl);put(s*(W/2-.1),1.95,P+.6,.05,.05,.3,steel);put(s*(W/2-.1),.9,P+.6,.05,.1,.12,steel);put(s*(B+.1),1.35,P+1.4,.03,.6,.4,0xe0c9a0);lamp(bu,(P+D)/2,H-.4,.22);put(bu,H-.05,(P+D)/2,.11,.05,.11,0xfff3d6,cyl)
 // ---- bedroom: bed along the back wall, wardrobe, steel trunk
 const eu=far*(W/2-1.08),ev=D-.63;put(eu,.2,ev,2.05,.26,1.05,wood);put(eu,.41,ev,2,.2,1,white);put(eu-far*.28,.53,ev,1.42,.07,1.07,cloth);put(eu+far*.34,.57,ev,.24,.05,1.07,0xe6dcc2);put(eu+far*.74,.57,ev,.36,.13,.6,white);put(far*(W/2-.1),.72,ev,.06,.95,1.09,wood);flush(eu-1.03,eu+1.03,D-1.17,D,.6)
 const du=s*(B-.72);put(du,1.0,D-.33,1.2,2,.54,wood);put(du,1.02,D-.605,.012,1.9,.012,dark);for(const e of [-1,1]){put(du+e*.3,1.02,D-.603,.54,1.82,.014,wood+0x100c08);put(du+e*.07,1.05,D-.62,.02,.16,.02,0xc0a060)}put(du-.3,1.2,D-.612,.4,1.1,.006,0xaec4c8);put(du,2.1,D-.35,.7,.2,.4,0x5b4a3a);flush(du-.6,du+.6,D-.62,D,2)
 const tu=far*(W/2-.78);put(tu,.25,P+.27,.98,.44,.38,{ayaan:0x3f5a6b,meera:0x6b3f58,kabir:0x47604f}[who]);put(tu,.49,P+.27,1.02,.05,.42,0x8d979a);for(const e of [-.36,.36]){put(tu+e,.27,P+.467,.05,.44,.012,0x8d979a)}put(tu,.42,P+.47,.09,.09,.02,0xc0a060);flush(tu-.5,tu+.5,P+.05,P+.48,.5)
 lamp(eu-far*.7,P+1.3);put(eu-far*.7,H-.05,P+1.3,.13,.05,.13,0xfff3d6,cyl);put(eu,.018,P+1.02,1.5,.02,.55,{ayaan:0x34505c,meera:0x7b2f45,kabir:0x5f4a3a}[who])
 lamp(far*1.2,1.9);put(far*1.2,H-.05,1.9,.15,.05,.15,0xfff3d6,cyl)
 // ---- what makes it theirs
 const side=far*(W/2-.075)
 if(who==='meera'){ // prints drying on a line, a tripod, trays and an enlarger by the bed, pictures of the lake
  for(let i=0;i<6;i++){put(far*.55+far*i*.36,1.96-.03*sin(i/5*PI),P-.075,.26,.34,.008,white);put(far*.55+far*i*.36,1.97-.03*sin(i/5*PI),P-.081,.21,.24,.006,[0x5f7f8f,0x7a8a72,0x9aa4a8,0x4f6a80,0x8a7a62,0x6a7f8a][i]);put(far*.55+far*i*.36,2.15,P-.085,.02,.06,.014,0xb98d57)}put(far*1.45,2.16,P-.075,2.2,.008,.008,dark)
  frame(side,1.62,1.75,.7,.5,0x54788a,far);frame(side,1.62,2.6,.7,.5,0x8a9a72,far);frame(side,1.7,3.35,.4,.5,0xa38a6a,far)
  const p=turned(far*(W/2-2.75),.72,.4);flush(far*(W/2-2.95),far*(W/2-2.55),.5,.92,1.2);for(const a of [0,2.09,4.19])p(sin(a)*.16,.55,cos(a)*.16,.022,1.12,.022,dark,cyl);p(0,1.18,0,.16,.11,.09,dark);p(0,1.18,-.08,.05,.09,.05,0x1a1b1d,cyl,PI/2)
  put(tu,1.35,P+.2,.9,.03,.26,wood);for(let i=0;i<8;i++)put(tu-.36+i*.1,1.49,P+.2,.07,.24,.2,[0x2f4b66,0x7a2f2b,0xc4a35a,0x3f6146][i%4])
 }else if(who==='kabir'){ // tyre, helmet, tool bag, the family portrait with a garland, a calendar
  put(far*(W/2-.4),.3,.62,.3,.16,.3,0x1d1f20,cyl);put(far*(W/2-.4),.385,.62,.17,.02,.17,steel,cyl);put(far*(W/2-.4),.52,.62,.15,.14,.17,0xb8322a,sphere);put(far*(W/2-.4),.5,.5,.1,.06,.07,dark)
  const p=turned(s*.55,P-.3,.3);p(0,.17,0,.5,.26,.24,0x6b4a2c);p(0,.33,0,.44,.05,.05,dark);for(let i=0;i<4;i++)p(-.15+i*.1,.36,.02,.02,.2,.02,i%2?steel:0xc9402f,cyl);flush(s*.55-.24,s*.55+.24,P-.45,P-.05,.4)
  frame(side,1.7,lv,.62,.78,0x7d6a55,far);for(let i=0;i<11;i++){const t=i/10*2-1;put(side-far*.04,1.98-.42*(1-t*t),lv+t*.34,.035,.035,.035,i%2?0xf08a1c:0xf6b81e,sphere)}
  frame(side,1.65,lv+.95,.4,.5,0x54788a,far);put(far*.45,1.6,P-.06,.36,.5,.012,white);put(far*.45,1.74,P-.07,.32,.2,.01,0xb8322a);for(let i=0;i<4;i++)put(far*.45,1.58-i*.05,P-.07,.28,.014,.008,0x59635e)
  put(far*2.3,1.75,P-.06,.7,.34,.02,0x22384c);word('SHAH & SON  ·  1974',far*2.3,P-.075,1.75,.66,'#22384c')
 }else{ // guitar, posters for the lakeside evening, the week on a board, a flatmate's rolled mattress
  const p=turned(far*(W/2-.35),.7,.5);p(0,.32,0,.2,.1,.2,0xb5743a,cyl,PI/2);p(0,.58,0,.15,.1,.15,0xb5743a,cyl,PI/2);p(0,.46,-.055,.05,.005,.05,dark,cyl,PI/2);p(0,.98,-.02,.05,.62,.035,0x3a2a20);p(0,1.32,-.02,.08,.14,.03,0x2a1e18)
  for(const [v,c,t] of [[1.75,0x2f4a6b,0xf2c14a],[2.45,0x7a2f3a,0xf2ead6],[3.15,0x2f5a4a,0xf08a5a]]){put(side,1.62,v,.012,.72,.5,c);put(side-far*.008,1.76,v,.01,.12,.38,t);put(side-far*.008,1.56,v,.01,.2,.3,t===0xf2c14a?0x7fa0b8:0xc9a25a);for(let i=0;i<3;i++)put(side-far*.008,1.40-i*.05,v,.01,.018,.36-.06*i,white)}
  put(far*1.5,1.72,P-.065,1.3,.72,.02,white);for(let i=0;i<7;i++)put(far*1.5-.6+i*.2,1.72,P-.08,.008,.66,.004,0x8a9490);for(let i=0;i<9;i++)put(far*1.5-.5+(i%6)*.2,1.92-(i*5%4)*.13,P-.08,.14,.05,.004,[0xc9402f,0x2f6fb0,0x3f8a4a][i%3])
  put(far*2.75,.24,P-.3,.62,.42,.42,0x7f93a0,cyl,0,0);flush(far*2.75-.4,far*2.75+.4,P-.6,P-.05,.5);put(far*2.75,.24,P-.3,.64,.06,.44,0xb08a5a,cyl)
 }
 })
 // Where one stands to use things, and where the owner is found when somebody else is being played.
 const face=(u,v,a)=>{const [x,z]=at(u,v);return {x,z,a}}
 r.spots={bed:face(far*(W/2-1.9),P+1.04),wardrobe:face(s*(B-.72),D-.95),trunk:face(far*(W/2-.62),P+1.04),stove:face(s*(W/2-.95),1.75+.62)}
 {const [a,b]=[at(s*(B-.55),P),at(s*(B+.58),P)];r.ways=[{x:a[0],z:a[1]},{x:b[0],z:b[1]}]}
 {const [x,z]=at(far*.35,P+.95);r.rest=[x,z,PI-r.f.ang]}
 r.keeper=r.rest;r.front=at(0,1.6)
 r.lamp=r.lamps[r.lamps.length-1]
}
// The front doors, and the pieces that can be carried about.
export function createHomes(w){
 const {rooms}=w,homes=rooms.filter(r=>r.store.home).map(r=>({r,id:r.store.home,name:r.store.name,swing:0,want:0,hold:0,pieces:[]})),V=(h,u,v)=>h.r.f.out(h.r.u-h.r.side*u,v)
 let held=null
 const ring=(x,z,q)=>[0,1,2,3,4,5].map(i=>[x+q*cos(i*PI/3),z+q*sin(i*PI/3)])
 for(const h of homes){
  const r=h.r,{part,cube,cyl,pine,sphere}=w,wood={ayaan:0x7a5236,meera:0x8a5d38,kabir:0x5f4630}[h.id],whole=[[-r.W/2,0],[r.W/2,0],[r.W/2,r.D],[-r.W/2,r.D]].map(([u,v])=>r.f.out(r.u+u,v))
  for(const [id,P] of Object.entries(PIECES)){
   const g=w.group(),b=(c,x,y,z,W,H,D,q=cube)=>part(g,q,c,x,y,z,W,H,D)
   if(id==='chair'){b(wood,0,.44,0,.42,.045,.42);b(0xb0553f,0,.475,0,.37,.04,.37);for(const a of [-1,1])for(const e of [-1,1])b(wood,a*.18,e>0?.45:.22,e*.18,.04,e>0?.9:.44,.04);for(const y of [.62,.76,.88])b(wood,0,y,.185,.36,.055,.025)}
   if(id==='table'){b(wood,0,.55,0,.23,.03,.23,cyl);b(wood,0,.28,0,.03,.54,.03,cyl);b(wood,0,.02,0,.15,.03,.15,cyl);b(0xe5ddc8,.03,.575,.02,.17,.02,.12);b(0x7a2f2b,.03,.592,.02,.16,.016,.11)}
   if(id==='plant'){b(0xa65f3d,0,.16,0,.15,.32,.15,cyl);for(let i=0;i<8;i++)b([0x3f6f3c,0x2f5a34,0x557f45][i%3],sin(i*2.4)*.13,.46+i%3*.12,cos(i*2.4)*.13,.1,.19,.1,sphere)}
   if(id==='lamp'){b(0x2f3436,0,.015,0,.15,.03,.15,cyl);b(0x9a7b46,0,.72,0,.014,1.4,.014,cyl);b(0xf0dcae,0,1.48,0,.17,.26,.17,pine)}
   w.weld(g);const e=w.area(whole,P.h);h.pieces.push({id,g,e,P,u:0,v:0,t:0})
  }
  // The leaf hangs on the wall side and opens into the room.
  const d=r.doorway,leaf=h.leaf=w.group(),[x,z]=r.f.out(d.u+r.side*.53,.12);leaf.position.set(x,r.y,z);const q=(c,X,y,Z,W,H,D,g=cube)=>part(leaf,g,c,-r.side*X,y,Z,W,H,D)
  q(wood,.52,1.03,0,1.02,2.04,.045);for(const y of [.5,1.48])for(const X of [.28,.76])q(wood+0x100c08,X,y,0,.36,y<1?.7:.86,.06);for(const Z of [-.045,.045]){q(0xc0a060,.95,1.0,Z,.03,.12,.02);q(0xc0a060,.95,1.03,Z*1.4,.022,.022,.05,sphere)}w.weld(leaf);turnLeaf(h)
  dress(h,null)
 }
 function turnLeaf(h){h.leaf.rotation.y=h.r.f.ang+h.r.side*-h.swing*1.45}
 function lay(h,p,u,v,t){p.u=u;p.v=v;p.t=t;const [x,z]=V(h,u,v);p.x=x;p.z=z;p.g.position.set(x,h.r.y+.012,z);p.g.rotation.y=h.r.f.ang+t;p.e.p=ring(x,z,p.P.r);p.e.h=p.P.h}
 // Put the pieces where this person left them.
 function dress(h,home){for(const p of h.pieces)if(p!==held?.p)lay(h,p,...(home?.set?.[p.id]||p.P.at))}
 const here=(a,q)=>hypot(a.x-q.x,a.z-q.z)
 return {homes,dress,of:id=>homes.find(h=>h.id===id),get held(){return held},
  at(a){const r=w.roomAt(a.x,a.z);return homes.find(h=>h.r===r)||null},
  door:a=>homes.find(h=>Math.hypot(a.x-h.r.door[0],a.z-h.r.door[1])<1.7||Math.hypot(a.x-h.r.threshold[0],a.z-h.r.threshold[1])<.9),
  open(h,s=6){if(!h.want)w.door();h.want=1;h.hold=s},
  spot:(h,a)=>Object.entries(h.r.spots).filter(([,q])=>here(a,q)<.8).sort((x,y)=>here(a,x[1])-here(a,y[1]))[0]?.[0],
  piece:(h,a)=>h.pieces.filter(p=>here(a,p)<p.P.r+.75).sort((x,y)=>here(a,x)-here(a,y))[0],
  lift(h,p){held={h,p,from:[p.u,p.v,p.t]};p.e.h=-9},
  // Down where it stands, if there is room for it and nobody is shut in. Gives back whether it went.
  drop(){if(!held)return null;const {h,p}=held;if(!held.ok)return null;lay(h,p,p.u,p.v,p.t);held=null;return {h,p}},
  putBack(){if(!held)return;const {h,p,from}=held;held=null;lay(h,p,...from)},
  update(dt,a,yaw){
   for(const h of homes){
    const d=Math.hypot(a.x-h.r.door[0],a.z-h.r.door[1]),inside=w.roomAt(a.x,a.z,1)===h.r,clear=!inside||h.r.f.in(a.x,a.z)[1]>2.1
    if(h.want&&clear&&d>1.9&&(h.hold-=dt)<0){h.want=0;w.door()}
    if(abs(h.want-h.swing)>.001){h.swing+=(h.want-h.swing)*min(1,dt*7);if(abs(h.want-h.swing)<.01)h.swing=h.want;turnLeaf(h)}
    if(h.r.open!==!!h.want)h.r.gate(!!h.want)
    const near=d<30;h.leaf.visible=d<170;for(const p of h.pieces)p.g.visible=near
   }
   if(!held)return
   const {h,p}=held,r=h.r;if(w.roomAt(a.x,a.z)!==r)return this.putBack()
   const x=a.x+sin(yaw)*.82,z=a.z-cos(yaw)*.82,[u,v]=r.f.in(x,z);p.u=(u-r.u)*-r.side;p.v=v;p.t=-yaw-r.f.ang;p.x=x;p.z=z;p.g.position.set(x,r.y+.2,z);p.g.rotation.y=-yaw
   const walk=[r.spots.bed,r.spots.wardrobe,r.spots.trunk,r.spots.stove,{x:r.inside[0],z:r.inside[1]},...r.ways]
   held.ok=w.roomAt(x,z)===r&&v>.3&&!w.obstacle(x,z,p.P.r+.02)&&walk.every(q=>Math.hypot(q.x-x,q.z-z)>p.P.r+.45)
  }}
}
