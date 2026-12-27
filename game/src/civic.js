// Public buildings that can be walked through: the Tallital hospital with its lift and ward, and the lakeside school.
// `hospital` and `school` furnish rooms cut by shops.js. `createCivic` runs the lift, the staff, the patients and the pupils.
import {kit,face} from './interiors.js'
import {createLift} from './lift.js'
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math
export const STOREY=3.1
const LIFT={x0:1.7,x1:3.5,v0:7.6,v1:9.5,x:2.6},STAIR={x0:4.1,v0:4.4,v1:9.5}
const steel=0xb4babb,white=0xf1f1ec,dark=0x26292b,teal=0x4f8a86
// Room helpers with X counted from the middle towards the side where the street door is.
function sided(r,w,dU,base){
 const k=kit(r,w,base),s=Math.sign(dU)||1
 return {s,k,p:(X,y,v,W,h,d,c,g,t=0,tilt)=>k.put(s*X,y,v,W,h,d,c,g,s*t,tilt),solid:(a,b,c,d,h)=>k.solid(min(s*a,s*b),max(s*a,s*b),c,d,h),at:(X,v)=>r.f.out(r.u+s*X,v),
  word(t,X,v,y,W,c,turn=0){const [x,z]=r.f.out(r.u+s*X,v);w.sign(t,x,z,r.f.ang+turn,c,W,r.y+y)},lamp(X,v,y,q=.3){const [x,z]=r.f.out(r.u+s*X,v);(r.lamps||=[]).push([x,r.y+y,z]);w.lamp(x,r.y+y,z,q)}}
}
const seat=(r,q,X,v,h,y=0)=>{const [x,z]=q.at(X,v);(r.seats||=[]).push({x,z,a:h-r.f.ang,y:r.y+y})}
export function hospital(r,w,dU,door){
 const {W,D,H}=r,{cyl,sphere,pine}=w,L=LIFT,S=STAIR,q=sided(r,w,dU),{p,solid,word,lamp,at}=q,U=STOREY,top=U+H,up=sided(r,w,dU,()=>U),P=up.p,h=W/2
 r.lift=createLift([0,U]);r.side=q.s;r.seats=[];r.lamps=[]
 r.level=(u,v)=>{const X=(u-r.u)*q.s;if(X>S.x0&&v>S.v0&&v<S.v1)return U*(v-S.v0)/(S.v1-S.v0);if(X>L.x0&&X<L.x1&&v>L.v0&&v<L.v1)return r.lift.y;return v>=L.v0?U:0}
 r.ceil=(u,v)=>{const X=(u-r.u)*q.s;return X>S.x0&&v>S.v0?U:X>L.x0&&X<L.x1&&v>L.v0&&v<L.v1?r.lift.y:v>=L.v0?U:0}
 face(r,q.k,w,door,dU,0x3f6f74)
 const wall=0xe3e8e1,dado=0x8fb3ad
 // ---- shell: ceilings on two levels, the wall under the ward, the lift shaft and the well of the stair
 p(-.7,H+.02,L.v0/2,W-1.4,.06,L.v0,0xe9ece7);p((S.x0+h)/2,H+.02,S.v0/2,h-S.x0,.06,S.v0,0xe9ece7);p(0,top,(S.v0+D)/2,W,.08,D-S.v0,0xe9ece7)
 p((-h+L.x0)/2,H/2+.2,L.v0,L.x0+h,H+.4,.12,wall);solid(-h,L.x0+.45,L.v0-.06,L.v0+.06,9);p((L.x1+S.x0)/2,U/2,L.v0,S.x0-L.x1,U,.12,wall);solid(L.x1-.45,S.x0,L.v0-.06,L.v0+.06,9)
 for(const X of [L.x0+.225,L.x1-.225])p(X,1.36,L.v0,.45,2.72,.14,0xaab6b4);p(L.x,2.42,L.v0,L.x1-L.x0,.66,.14,0xaab6b4)
 p((S.x0+h)/2,(H+top)/2,S.v0,h-S.x0,U,.1,wall);p(S.x0,(H+top)/2,(S.v0+L.v0)/2,.1,U,L.v0-S.v0,wall);P((-h+S.x0)/2,H/2,L.v0,S.x0+h,H,.12,wall) // above the lobby ceiling
 solid(L.x1,S.x0,L.v0,L.v1,9);solid(L.x0-.06,L.x0,L.v0,L.v1,9);p((L.x1+S.x0)/2,top/2,(L.v0+L.v1)/2,S.x0-L.x1,top,L.v1-L.v0,wall);p(L.x0-.04,top/2,(L.v0+L.v1)/2,.1,top,L.v1-L.v0,wall)
 for(const X of [L.x0+.225,L.x1-.225]){P(X,1.36,L.v1,.45,2.72,.14,0xaab6b4)}P(L.x,2.42,L.v1,L.x1-L.x0,.66,.14,0xaab6b4);solid(L.x0,L.x0+.45,L.v1-.06,L.v1+.06,9);solid(L.x1-.45,S.x0,L.v1-.06,L.v1+.06,9)
 // The stair along the side wall, with a rail.
 {const n=17,run=S.v1-S.v0;for(let i=0;i<n;i++)p((S.x0+h)/2,U*(i+1)/n-.12,S.v0+(i+.5)*run/n,h-S.x0-.08,.24,run/n+.03,i%2?0xb9bdb6:0xb1b5ae);p(S.x0+.03,.95+U*.31,S.v0+run*.31,.06,.05,run*.62*1.17,0x5f7f86,undefined,0,-atan2(U,run));for(let i=0;i<=6;i++)p(S.x0+.03,U*i*.0886+.5,S.v0+run*i*.0886,.03,.95,.03,0x5f7f86);solid(S.x0-.03,S.x0+.05,S.v0,L.v0,1.1);p((S.x0+h)/2,-.05,S.v0-.2,h-S.x0,.12,.34,0xd9b93a)}
 P((-h+L.x0)/2,-.1,(L.v0+D)/2,L.x0+h,.2,D-L.v0,0x9aa7a2);P((L.x0+h)/2,-.1,(L.v1+D)/2,h-L.x0,.2,D-L.v1,0x9aa7a2)
 // ---- floors and dados
 w.fine(r,()=>{
 for(let i=0;i<W/.6;i++)for(let j=0;j<L.v0/.6;j++)if((i+j)%2)p(-h+.3+i*.6,.004,.3+j*.6,.59,.006,.59,0xc6cfc9)
 for(let i=0;i<W/.6;i++)for(let j=0;j<(D-L.v0)/.6;j++){const X=-h+.3+i*.6,v=L.v0+.3+j*.6;if((i+j)%2&&(v>L.v1||X<L.x0))P(X,.004,v,.59,.006,.59,0xb9c7c2)}
 for(const e of [-1,1]){p(e*(h-.07),.6,S.v0/2,.02,1.2,S.v0,dado);p(-h+.07,.6,L.v0/2,.02,1.2,L.v0,dado);P(e*(h-.07),.6,(L.v1+D)/2,.02,1.2,D-L.v1,dado)}P(0,.6,D-.07,W,1.2,.02,dado)
 // ---- waiting hall: two rows of seats, a water cooler, posters, wayfinding
 for(const [v,n] of [[1.35,2],[2.75,2]])for(let b=0;b<n;b++)for(let i=0;i<3;i++){const X=-3.9+b*2.35+i*.58;p(X,.43,v,.5,.05,.44,0x3d6f8a);p(X,.68,v-.22,.5,.42,.04,0x3d6f8a);if(i===1){p(X,.36,v,1.7,.05,.06,steel);for(const e of [-1,1])p(X+e*.7,.18,v,.05,.36,.4,steel)}}
 p(h-.35,.55,2.4,.36,1.1,.36,white);p(h-.35,1.28,2.4,.26,.38,.26,0x7fb6d6,cyl);p(h-.55,.98,2.4,.05,.06,.12,0xc9402f);p(h-.35,.2,3.0,.17,.4,.17,0x5f6b6e,cyl)
 for(let i=0;i<4;i++){const v=.9+i*.8;p(-h+.09,1.65,v,.02,.62,.46,[0xf4efe0,0xdbe9e4,0xf3e2c8,0xe2e6f1][i]);p(-h+.105,1.8,v,.012,.12,.34,[0xc9402f,0x2f6f8a,0x8a5a2f,0x3f7a4a][i]);for(let j=0;j<4;j++)p(-h+.105,1.66-j*.06,v,.01,.018,.34-.05*(j%2),0x6a7472)}
 // ---- reception
 p(.25,.55,6.1,2.3,1.1,.55,0x5f8f8c);p(.25,1.12,6.05,2.45,.05,.72,0xe6e2d6);for(let i=0;i<4;i++)p(-.65+i*.6,.55,5.815,.5,.8,.02,0x6fa09c)
 p(-.35,1.33,6.05,.44,.3,.03,dark);p(-.35,1.33,6.068,.4,.26,.006,0x8fc3d0);p(-.35,1.17,6.05,.05,.08,.05,dark);p(-.35,1.155,6.24,.4,.015,.14,0x33383b);p(.5,1.165,6.0,.3,.03,.22,0xf2ead6);p(.9,1.2,6.1,.1,.1,.16,0x33383b);p(.9,1.17,5.9,.05,.04,.05,0xd6b04c,sphere);p(1.2,1.25,6.05,.1,.2,.1,0xd9e6e4,cyl)
 p(.25,1.3,L.v0-.2,2.2,.04,.26,0xc9d2cc);p(.25,1.75,L.v0-.2,2.2,.04,.26,0xc9d2cc);for(let i=0;i<14;i++)p(-.72+i*.145,1.47+(i%5?0:.02),L.v0-.2,.11,.3,.22,[0xc9a24a,0x7a9ab0,0xb0584a,0x7f9a6a][i%4])
 // ---- consulting room: desk, couch behind a curtain, eye chart, cabinet, scales
 p((-h-2.6)/2,H/2,S.v0,h-2.6,H,.1,wall);p((-1.7-1.5)/2,H/2,S.v0,.2,H,.1,wall);p(-2.15,2.4,S.v0,.9,.66,.1,wall);p(-1.5,H/2,(S.v0+L.v0)/2,.1,H,L.v0-S.v0,wall);for(const X of [-2.6,-1.7])p(X,1.03,S.v0,.06,2.06,.15,0x6f8f92)
 {const l=q.k.turned(q.s*-1.72,S.v0+.42,0);l(0,1.02,0,.05,2.02,.82,0xc9b48a);l(-q.s*.03,1.02,.3,.03,.12,.03,steel)}
 p(-3.35,.74,6.05,1.4,.05,.68,0xb08d5c);for(const e of [-1,1])p(-3.35+e*.6,.36,6.05,.1,.72,.6,0x8d9a98);p(-3.75,.92,6.1,.4,.27,.03,dark);p(-3.75,.92,6.115,.36,.23,.006,0x9fcad2);p(-3.1,.775,5.95,.3,.015,.22,white);p(-2.85,.84,6.2,.05,.14,.05,0x2f4f6a,cyl);p(-3.4,.79,6.2,.14,.03,.05,0xb8322a)
 q.k.chair(q.s*-3.35,5.2,PI,0x7f8a8c,0x3d6f8a);p(-3.35,.45,6.85,.46,.08,.46,0x2b2f31);p(-3.35,.22,6.85,.05,.4,.05,steel,cyl);p(-3.35,.8,7.06,.44,.56,.06,0x2b2f31)
 p(-5.0,.36,5.9,.62,.1,1.8,0x9aa7a8);p(-5.0,.46,5.9,.6,.1,1.76,0x4f7f8a);p(-5.0,.53,6.55,.5,.08,.36,white);for(const a of [-1,1])for(const b of [-1,1])p(-5.0+a*.26,.17,5.9+b*.8,.04,.34,.04,steel);p(-4.62,2.2,5.9,.02,.02,2.2,steel);for(let i=0;i<8;i++)p(-4.62,1.3,6.35+i*.075,.03+(i%2)*.03,1.75,.07,i%2?0x9fc9bd:0xb3d6cb)
 p(-3.2,1.6,L.v0-.08,.42,.72,.015,white);for(let i=0;i<5;i++)for(let j=0;j<=i;j++)p(-3.2+(j-i/2)*.07,1.86-i*.12,L.v0-.092,.05-.007*i,.06-.008*i,.004,dark);p(-2.1,1.0,L.v0-.24,.8,2.0,.36,0xc3ccca);p(-2.1,1.2,L.v0-.425,.68,1.3,.01,0x9fb9bd);for(let i=0;i<9;i++)p(-2.36+i%3*.26,.85+(i/3|0)*.42,L.v0-.43,.1,.16,.02,[0xc97f3f,0x7fa0b8,0xe8e0c8][i%3])
 // ---- signs: big, bilingual and lit
 word('RECEPTION  ·  स्वागत',.25,L.v0-.1,2.28,2.2,'#2f6f74');word('LIFT  ·  WARD ↑',L.x,L.v0-.09,2.42,1.3,'#24555a');word('STAIRS  ·  WARD ↑',(S.x0+h)/2,S.v0-.07,2.4,1.25,'#24555a');word('CONSULTING ROOM  ·  परामर्श',-3.7,S.v0-.07,2.3,2.4,'#2f6f74')
 // ---- upstairs: four beds with curtains, lockers and drips, the nurses' desk, armchairs for getting better in
 for(let i=0;i<3;i++){
  const X=BEDS[i],v=D-1.2;P(X,.42,v,.94,.08,2.02,0x9aa7a8);P(X,.54,v,.9,.16,1.96,white);P(X,.645,v-.32,.93,.05,1.3,[0x7fa9b8,0x8fb08a,0xb8a27f][i]);P(X,.67,v+.7,.6,.13,.36,0xf8f8f4);for(const b of [-1,1]){P(X,.72,v+b*1.02,.94,.62-(b<0?.16:0),.04,0xd9dedb);for(const a of [-1,1])P(X+a*.42,.2,v+b*.9,.05,.4,.05,steel,cyl)}
  P(X+.8,.38,D-.38,.4,.76,.42,0xc8d2ce);P(X+.8,.6,D-.6,.34,.02,.02,steel);P(X+.75,.82,D-.4,.035,.12,.035,0xbfe0ea,cyl);P(X+.88,.78,D-.35,.1,.03,.14,[0xb8322a,0x2f5a8a,0xc9a24a][i])
  P(X-.68,.95,D-.45,.02,1.9,.02,steel,cyl);P(X-.68,.03,D-.45,.18,.03,.18,steel,cyl);P(X-.6,1.72,D-.45,.09,.17,.03,0xdff0f2);P(X-.6,1.35,D-.45,.006,.6,.006,0xdff0f2)
  P(X,1.7,D-.08,.5,.32,.02,white);for(let j=0;j<3;j++)P(X,1.78-j*.08,D-.095,.36,.015,.006,0x6a7472);P(X+1.18,2.1,D-1.3,.02,.02,2.4,steel);for(let j=0;j<9;j++)P(X+1.18,1.28,D-.2-j*.075,.03+(j%2)*.03,1.6,.07,j%2?0x9fc9bd:0xb3d6cb)}
 P(4.4,.52,11.6,.6,1.04,1.6,0x5f8f8c);P(4.4,1.06,11.6,.72,.05,1.75,0xe6e2d6);P(4.3,1.25,11.4,.03,.28,.42,dark);P(4.45,1.11,12.05,.24,.03,.3,0xf2ead6);P(4.95,.45,12.7,.7,.9,.5,0xc3ccca);for(let i=0;i<6;i++)P(4.72+i%3*.2,.98,12.6+(i/3|0)*.2,.05,.14,.05,[0xc97f3f,0xe8e0c8,0x7fa0b8][i%3],cyl)
 for(const [X,v] of [[-4.6,8.35],[-3.3,8.35]]){P(X,.26,v,.72,.3,.66,0x7f9a8a);P(X,.62,v-.28,.72,.6,.14,0x7f9a8a);for(const e of [-1,1])P(X+e*.32,.46,v,.1,.28,.62,0x708b7b)}P(-3.95,.22,8.3,.34,.42,.34,0xb08d5c);P(-3.95,.46,8.3,.2,.02,.26,0xc9503f)
 P(-1.4,.82,8.0,.9,.1,.48,white);P(-1.4,.4,8.0,.8,.76,.42,0xc3ccca);P(-1.4,1.05,7.82,.03,.36,.03,steel,cyl);P(-1.4,1.55,7.7,.7,.55,.02,0xaec4c8)
 {const X=1.0,v=8.4;P(X,.42,v,.46,.06,.46,0x2b2f31);P(X,.72,v-.24,.46,.56,.04,0x2b2f31);for(const e of [-1,1]){P(X+e*.3,.32,v-.05,.03,.32,.32,0x202325,cyl,0,0);P(X+e*.26,.64,v,.04,.03,.4,steel)}} // a wheelchair
 up.word('WARD 1  ·  RECOVERY  ·  विश्राम',-2,D-.07,2.38,2.6,'#2f6f74');up.word('LIFT  ·  RECEPTION ↓',L.x,L.v1+.09,2.42,1.4,'#24555a',PI);up.word('STAIRS ↓',(S.x0+h)/2,D-.08,2.2,.9,'#24555a')
 })
 for(const v of [1.35,2.75]){for(let i=0;i<6;i++)seat(r,q,-3.9+(i>2?2.35:0)+(i%3)*.58,v,0)
  for(const b of [0,1])solid(-3.9+b*2.35-.27,-3.9+b*2.35+1.43,v-.24,v+.2,.44)}
 solid(h-.55,h-.17,2.2,3.2,1.2);solid(-1,1.5,5.8,6.4,1.14);solid(-h,-2.6,S.v0-.05,S.v0+.05,9);solid(-1.7,-1.5,S.v0-.05,S.v0+.05,9);solid(-1.55,-1.45,S.v0,L.v0,9);solid(-1.76,-1.5,S.v0,S.v0+.85,2);solid(-4.08,-2.62,5.68,6.4,.78);solid(-5.35,-4.66,4.98,6.8,.5);solid(-2.5,-1.7,L.v0-.45,L.v0,2)
 for(const X of BEDS){solid(X-.48,X+.48,D-2.24,D,.7);solid(X+.6,X+1,D-.6,D,.8)}solid(4.05,4.78,10.75,12.45,1.1);solid(4.6,h,12.45,D,1);solid(-4.98,-2.92,7.7,8.68,.6);solid(-1.86,-.94,7.6,8.26,.9);solid(.72,1.3,8.1,8.7,.8)
 // The way through, and where people are found.
 r.keeper=at(.25,6.85);r.front=at(.25,5.3);r.doctor=at(-3.35,6.88);r.couch=at(-3.35,4.95);r.nurse=at(5.05,11.6);r.wake=at(BEDS[2]+1.45,D-2.7)
 r.points={hall:at(2.6,4.0),lift0:at(L.x,6.9),cab:at(L.x,8.55),lift1:at(L.x,10.2),stair0:at(4.78,3.95),stair1:at(4.78,10.0),consult:at(-2.15,3.9),consultIn:at(-2.15,4.95),ward:at(-.6,9.9),bed:at(BEDS[1]+.0,D-2.7)}
 for(const [X,v,y,k] of [[-2.6,2.1,H-.3,.34],[2.8,3.2,H-.3,.34],[-3.4,5.8,H-.35,.26],[-3.2,10.4,U+H-.4,.32],[.8,10.6,U+H-.4,.3],[4.3,8.4,U+H-.4,.22]]){lamp(X,v,y,k);p(X,y+.24,v,1.2,.05,.24,0xf4fbff)}
 r.lamp=r.lamps[0]
}
export const BEDS=[-4.6,-2.1,.35]
export function school(r,w,dU,door){
 const {W,D,H}=r,{cyl,sphere,pine}=w,q=sided(r,w,dU),{p,solid,word,lamp,at}=q,h=W/2,cx=3.1,b=2.7,m=9.3,wall=0xe8dfc4,dado=0x5f7f6a,wood=0x8a6038,X0=(-h+cx)/2,WX=cx+h
 r.side=q.s;r.seats=[];r.lamps=[];face(r,q.k,w,door,dU,0x7a3f2f)
 const part=(a,c,v,y0=0,y1=H)=>p((a+c)/2,(y0+y1)/2,v,c-a,y1-y0,.12,wall),side=(v0,v1,y0=0,y1=H)=>p(cx,(y0+y1)/2,(v0+v1)/2,.12,y1-y0,v1-v0,wall)
 part(-h,cx,b);solid(-h,cx,b-.06,b+.06,9);part(-h,cx,m);solid(-h,cx,m-.06,m+.06,9)
 side(b,7.55);side(8.85,9.8);side(11.1,D);side(7.55,8.85,2.1);side(9.8,11.1,2.1);solid(cx-.06,cx+.06,b,7.55,9);solid(cx-.06,cx+.06,8.85,9.8,9);solid(cx-.06,cx+.06,11.1,D,9)
 w.fine(r,()=>{
 for(let i=0;i<D/.5;i++)p(0,.004,.25+i*.5,W-.12,.006,.485,i%2?0xa8674a:0xa0614a) // red cement floor
 for(const e of [-1,1])p(e*(h-.07),.55,D/2,.02,1.1,D-.2,dado);p(cx-.07,.55,(b+7.55)/2,.02,1.1,7.55-b,dado);p(X0,.55,b+.07,WX,1.1,.02,dado);p(X0,.55,m-.07,WX,1.1,.02,dado);p(X0,.55,m+.07,WX,1.1,.02,dado);p(0,.55,D-.07,W,1.1,.02,dado)
 for(const v of [7.55,8.85,9.8,11.1])p(cx,1.05,v,.18,2.1,.07,0x6a4a2f)
 // ---- hall: cups, the bell, the notice board, umbrellas
 p(-3.9,1.05,b-.28,2.2,2.1,.4,wood);p(-3.9,1.2,b-.49,2.05,1.5,.01,0xaec4c8);for(let i=0;i<8;i++){const X=-4.7+i%4*.53,y=.75+(i>>2)*.7;p(X,y,b-.3,.05,.12,.05,0xd6ad42,cyl);p(X,y+.13,b-.3,.09,.12,.09,i%3?0xd6ad42:0xc3c9cb,sphere);p(X,y-.08,b-.3,.09,.04,.09,0x3a2a20,cyl)}for(const y of [.62,1.32])p(-3.9,y,b-.3,2.05,.03,.34,0x6a4a2f)
 p(-.6,1.55,b-.075,2.6,1.1,.03,0x3a5a46);p(-.6,1.55,b-.07,2.7,1.2,.02,wood);for(let i=0;i<9;i++)p(-1.6+i%5*.5,1.8-(i/5|0)*.5,b-.1,.36,.36+(i%3)*.05,.006,[0xf4efe0,0xf6d9b0,0xd6e6ef,0xe9f0d2,0xf3cdd0][i%5]);p(1.9,2.1,b-.12,.16,.16,.05,0xb08d57,cyl,0,0);p(1.9,1.9,b-.12,.02,.3,.02,0x6a4a2f)
 for(let i=0;i<5;i++)p(h-.25,.5,1.6+i*.12,.03,.9,.03,[0x2b2f31,0xb8322a,0x2f4f8a,0x2b2f31,0x3f7a4a][i],cyl)
 // ---- classroom: the board, the platform, nine double desks, a clock, maps and pictures
 p(X0,.08,b+.85,WX-1.4,.16,1.3,wood);p(X0,1.6,b+.1,3.4,1.2,.05,0x22372e);for(const e of [-1,1])p(X0+e*1.72,1.6,b+.11,.07,1.3,.07,wood);for(const e of [-1,1])p(X0,1.6+e*.62,b+.11,3.5,.07,.08,wood);p(X0+.6,1.0,b+.2,.3,.03,.08,0xe9e4d6)
 for(let i=0;i<4;i++)p(X0-1.1+i*.1,1.86-i*.2,b+.13,1.2-(i%2)*.3,.022,.004,0xdfe5da);p(X0+.85,1.55,b+.13,.9,.02,.004,0xdfe5da);{const K=[[.45,1.55],[.7,1.86],[.85,1.7],[1.05,1.95],[1.3,1.55]];for(let i=0;i<4;i++){const [a,c]=K[i],[e,f]=K[i+1],l=hypot(e-a,f-c);for(let j=0;j<6;j++)p(X0+a+(e-a)*(j+.5)/6,c+(f-c)*(j+.5)/6,b+.13,l/6,.022,.004,0xf4e2a0)}}
 p(1.75,.55,b+1.0,1.0,1.1,.5,wood);p(1.75,1.12,b+1.0,1.08,.04,.58,0xa9794c);p(1.6,1.16,b+.95,.28,.04,.2,0x7a2f2b);p(2.05,1.24,b+1,.17,.17,.17,0x3f7f9a,sphere);p(2.05,1.15,b+1,.09,.03,.09,0x6a4a2f,cyl)
 for(const v of ROWS)for(const X of COLS){p(X,.62,v-.42,1.3,.04,.42,0xa9794c,undefined,0,.1);p(X,.36,v-.36,1.24,.46,.03,wood);for(const e of [-1,1]){p(X+e*.62,.31,v-.2,.05,.62,.72,0x4a4f50)}p(X,.36,v+.1,1.26,.05,.3,wood);p(X-.3,.66,v-.44,.3,.02,.2,[0xf2ead6,0x9fc0d0,0xe8c9a0][(v*10+X*3|0)%3]);p(X+.35,.66,v-.4,.24,.025,.17,[0x7a2f2b,0x2f4b66,0x3f6146][(v*7+X|0)%3]);p(X+.05,.66,v-.55,.15,.012,.012,0xd9a92e)}
 p(-h+.09,1.65,4.6,.02,1.0,1.4,0xd8e6ea);p(-h+.1,1.62,4.6,.012,.62,.5,0xd9b56a);p(-h+.1,1.72,4.9,.012,.3,.4,0x8fb06a);p(-h+.09,1.65,6.4,.02,.8,1.1,0xf4efe0);for(let i=0;i<6;i++)p(-h+.105,1.85-(i/3|0)*.34,6.05+i%3*.34,.01,.24,.24,[0xc9503f,0x3f7f9a,0xd9a92e,0x4f8a5a,0x7a5a86,0xc97f3f][i]);p(X0,2.3,m-.09,.2,.2,.03,white,cyl);p(X0,2.3,m-.11,.012,.1,.01,dark)
 for(let i=0;i<6;i++){p(X0-2.4+i*.95,1.55,m-.09,.62,.46,.015,[0xbfd8e6,0xf3dcb0,0xcfe6c6,0xf0c9c0,0xdcd3ea,0xf6ecc0][i]);p(X0-2.4+i*.95,1.5,m-.1,.3,.16,.008,[0x3f7a4a,0x2f6f8a,0xc9503f,0x3f6146,0xd9a92e,0x7a5a86][i])}
 // ---- laboratory: benches with microscopes and glassware, sink, specimen shelf, the table of elements, a plant in flower
 for(const v of [11.2,12.9]){const X=X0-.5;p(X,.84,v,4.6,.06,.8,0x33403c);p(X,.42,v,4.4,.8,.6,0xb9a57c);for(let i=0;i<3;i++){const x=X-1.6+i*1.5;p(x,.9,v,.2,.03,.16,dark);p(x,1.02,v-.05,.04,.26,.05,dark);p(x,1.17,v+.03,.045,.18,.045,steel,cyl,0,.35);p(x,.98,v+.02,.12,.02,.12,steel);p(x+.5,.96,v+.1,.05,.16,.05,[0x7fc0d8,0xc97fb0,0x9fd08a][i],cyl);p(x+.66,.93,v+.05,.07,.09,.07,0xd9e9ec,pine);p(x+.35,.885,v-.15,.22,.012,.3,0xf2ead6)}for(let i=0;i<5;i++){p(X-1.9+i*.95,.52,v+.72,.17,.04,.17,wood,cyl);p(X-1.9+i*.95,.26,v+.72,.035,.5,.035,steel,cyl)}}
 for(const y of [1.35,1.85])p(X0-.5,y,D-.22,4.4,.04,.28,wood);for(let i=0;i<20;i++){const y=i<10?1.35:1.85,X=X0-2.5+(i%10)*.44;p(X,y+.13,D-.22,.055,.2,.055,[0xc97f3f,0x7fa0b8,0x9fd08a,0xe8e0c8,0xb0584a][i*3%5],cyl);p(X,y+.245,D-.22,.05,.03,.05,dark,cyl)}
 p(-.9,1.75,m+.09,2.0,1.1,.02,white);for(let i=0;i<9;i++)for(let j=0;j<5;j++)if(j||i<1||i>7)p(-1.76+i*.215,2.12-j*.18,m+.105,.19,.15,.006,[0xf0c060,0xe08060,0x80b0d0,0xa0c880,0xc8a0d0][(i+j*2)%5])
 p(-h+.4,.45,m+.8,.6,.9,1.0,0xb9a57c);p(-h+.4,.92,m+.8,.5,.04,.8,steel);p(-h+.15,1.15,m+.8,.03,.36,.03,steel,cyl)
 // ---- corridor: hooks and satchels, a bench, a water filter, the head's door at the end
 for(let i=0;i<12;i++){p(h-.1,1.35,3.4+i*.42,.08,.03,.03,0xb08d57);if(i%4!==2)p(h-.17,1.08,3.4+i*.42,.14,.36,.28,[0x2f4f8a,0xb8322a,0x3f7a4a,0xd9a92e,0x7a4a86][i%5])}p(h-.3,.44,10.8,.36,.05,2.4,wood);for(const v of [9.8,11.8])p(h-.3,.22,v,.3,.42,.06,0x4a4f50)
 p((cx+h)/2,1.03,D-.1,.95,2.06,.06,0x6a4a2f);p((cx+h)/2+.38,1.02,D-.15,.05,.05,.05,0xd6ad42,sphere)
 word('CLASS 7  ·  कक्षा ७',cx+.09,8.2,2.32,1.1,'#7a3f2f',PI/2*-q.s);word('LABORATORY  ·  प्रयोगशाला',cx+.09,10.4,2.32,1.5,'#7a3f2f',PI/2*-q.s);word('HEAD TEACHER',(cx+h)/2,D-.14,2.25,1,'#7a3f2f');word('NOTICES  ·  सूचना',-.6,b-.1,2.35,1.4,'#3a5a46')
 })
 solid(-5.05,-2.75,b-.5,b,2);solid(h-.32,h,1.45,2.25,.9);solid(1.2,2.3,b+.7,b+1.3,1.1);for(const v of ROWS)for(const X of COLS)solid(X-.65,X+.65,v-.64,v+.24,.62)
 for(const v of [11.2,12.9]){solid(X0-2.8,X0+1.8,v-.4,v+.4,.9)}solid(X0-2.7,X0+1.8,D-.38,D,2);solid(-h,-h+.7,m+.3,m+1.3,.9);solid(h-.5,h,9.6,12,.5)
 r.desks=[];for(const v of ROWS)for(const X of COLS)for(const e of [-.3,.3]){const [x,z]=at(X+e,v+.1);r.desks.push({x,z,a:PI-r.f.ang,y:r.y})}
 // Visitors sit on the last bench and in the corridor.
 for(let i=0;i<3;i++)seat(r,q,h-.3,10.1+i*.7,-q.s*PI/2)
 r.keeper=at(X0-.3,b+1.0);r.turn=-r.f.ang;r.front=at(X0-.3,b+2.0);r.raise=.16
 r.points={hall:at(2.4,1.5),corridor:at(4.0,3.4),class0:at(4.0,8.2),class1:at(2.3,8.3),aisle:at(-h+.55,8.5),front:at(X0-.3,b+2.0),lab0:at(4.0,10.4),lab1:at(2.3,10.4),lab2:at(1.95,12.0),end:at(4.0,13.9)}
 for(const [X,v,k] of [[-1,1.3,.3],[-3.2,5.6,.3],[1,5.6,.3],[-1.6,11.8,.32],[4.3,6,.24],[4.3,11.6,.24]]){lamp(X,v,H-.35,k);p(X,H-.06,v,.16,.07,.16,0xfff3d6,cyl)}r.lamp=r.lamps[1]
}
const ROWS=[5.7,6.85,8.0],COLS=[-3.9,-1.9,.1]
// ---- what moves
export function createCivic(w){
 const {part,cube,cyl,rooms}=w,H=rooms.find(r=>r.store.layout==='hospital'),C=rooms.find(r=>r.store.layout==='school'),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),xz=([x,z])=>({x,z}),L=H?.lift
 const uses=[],gates=[];let cab=null,leaves=[],staff=[],pupils=[],said='',powerDay=-1
 const X=(q)=>{const [u,v]=H.f.in(q.x,q.z);return [(u-H.u)*H.side,v]},within=q=>{const [x,v]=X(q);return x>LIFT.x0&&x<LIFT.x1&&v>LIFT.v0+.05&&v<LIFT.v1-.05}
 if(H){
  const place=(g,x,y,v,W,h,d,c,q=cube)=>part(g,q,c,H.side*x,y,-v,W,h,d) // -v: the group faces like the frontage
  const at=H.f.out(H.u,0);cab=w.group();cab.position.set(at[0],H.y,at[1]);cab.rotation.y=H.f.ang
  const m=(LIFT.v0+LIFT.v1)/2,l=LIFT.v1-LIFT.v0-.2,b=LIFT.x1-LIFT.x0-.12
  place(cab,LIFT.x,-.04,m,b,.09,l,0x6f7a7a);place(cab,LIFT.x,2.3,m,b,.08,l,0xd8dedc);for(const e of [-1,1]){place(cab,LIFT.x+e*(b/2-.02),1.15,m,.05,2.3,l,0xaab6b4);place(cab,LIFT.x+e*(b/2-.07),.95,m,.03,.05,l-.3,0xd6dcda)}
  place(cab,LIFT.x+b/2-.06,1.35,m-.5,.03,.5,.22,0x3a4446);for(const i of [0,1])place(cab,LIFT.x+b/2-.08,1.24+i*.18,m-.5,.02,.07,.07,0xf0d79a);place(cab,LIFT.x,2.25,m,.7,.03,.3,0xf6fbff);w.weld(cab)
  leaves=[LIFT.v0,LIFT.v1].map((v,i)=>[-1,1].map(e=>{const g=w.group();place(g,0,1.05,0,.46,2.08,.045,0x9fb0b0);place(g,-e*.19,1.05,.03,.02,1.9,.02,0x7a8a8a);w.weld(g);g.rotation.y=H.f.ang;g.e=e;g.v=v;g.i=i;return g}))
  const ring=(v)=>[[LIFT.x-.46,v-.05],[LIFT.x+.46,v-.05],[LIFT.x+.46,v+.05],[LIFT.x-.46,v+.05]].map(([x,v])=>H.f.out(H.u+H.side*x,v))
  for(const v of [LIFT.v0,LIFT.v1])gates.push(w.area(ring(v),9))
  const p=H.points,call=i=>({label:()=>!L.power?'The lift is off  ·  take the stairs':L.at===i&&L.state!=='moving'?L.doors[i]>.9?'':'Open the lift':'Call the lift',run(g){if(!L.power)return g.toast('Power cut. The stairs are beside the lift');L.call(i);g.tone(660,.08,660)}})
  uses.push({...xz(p.lift0),r:1.0,...call(0)},{...xz(p.lift1),r:.95,...call(1)},{...xz(p.cab),r:.72,label:()=>L.state==='moving'?'':!L.power?'':L.at===0?'Up to the ward':'Down to reception',run(g){L.call(1-L.at);L.shut();g.tone(660,.08,660)}})
 }
 function put(g,x,y,z,a){g.visible=true;g.position.set(x,y,z);g.rotation.y=-a}
 function person(who,coat,q,y,a,o={}){const g=w.human(false,coat,who);g.visible=false;return Object.assign({g,x:q[0],z:q[1],y,a,t:Math.random()*6},o)}
 function hire(){
  if(H&&!staff.length){staff.push(person('singh',0xf0f0ea,H.doctor,H.y,PI-H.f.ang,{id:'doctor',sit:false}),person('lhamo',0x7fb0b4,H.nurse,H.y+STOREY,-H.f.ang-H.side*PI/2,{id:'nurse'}))
   for(const [i,k] of [[1,0],[4,1]]){const s=H.seats[i+k*5];staff.push(person(null,null,[s.x,s.z],H.y,s.a,{id:'visitor',sit:true}))}}
  if(C&&!pupils.length)for(let i=0;i<C.desks.length;i+=w.few?3:1){if(i%7===5)continue;const d=C.desks[i],g=w.human(false,0x35506e,null);g.child=true;g.visible=false;pupils.push({g,...d,a:d.a})}
 }
 // Patients keep their own bodies: the very person who was hurt in the street lies here.
 const lying=(g,i)=>{const [x,z]=H.f.out(H.u+H.side*BEDS[i],H.D-.62);g.position.set(x,H.y+STOREY,z);g.rotation.y=H.f.ang;g.visible=true;if(g.actor)g.actor.mood.board=BED}
 const BED={hip:[0,.76,-.55],yaw:0,pitch:.5,roll:0,sit:1,feet:[[-.13,.76,-1.36],[.13,.76,-1.36]],hands:[{p:[-.24,.80,-.72],w:.9},{p:[.24,.80,-.72],w:.9}]}
 let held=[]
 function update(dt,a,S){
  if(H){
   const d=hypot(a.x-H.keeper[0],a.z-H.keeper[1]),near=d<34
   // Storms take the power with them now and then, the same hour for everyone who asks.
   const k=S.day*24+Math.floor(S.hour);if(k!==powerDay){powerDay=k;const t=sin(k*12.9898)*43758.5453,luck=t-Math.floor(t);if(S.weather==='storm'&&luck<.3)L.cut();else L.restore()}
   const [x,v]=X(a),on=w.roomAt(a.x,a.z)===H,stands=i=>on&&abs(x-LIFT.x)<.62&&abs(v-(i?LIFT.v1:LIFT.v0))<.42
   const what=L.tick(dt,stands);if(near&&what==='arrive')w.tone(880,.2,660);if(what==='arrive')said=''
   if(near){cab.position.y=H.y+L.y;for(const pair of leaves)for(const g of pair){const o=.225+L.doors[g.i]*.43,[X_,Z]=H.f.out(H.u+H.side*(LIFT.x+g.e*o),g.v);g.position.set(X_,H.y+(g.i?STOREY:0),Z)}}
   for(const [i,g] of gates.entries())g.h=L.doors[i]>.75&&(L.state!=='moving')?-9:9
   cab.visible=near;for(const pair of leaves)for(const g of pair)g.visible=near
   if(w.live&&near)hire()
   for(const q of staff){q.g.visible=near;if(!near)continue;q.t+=dt*1.5;let turn=q.a;if(!q.sit&&hypot(a.x-q.x,a.z-q.z)<4)turn=atan2(a.x-q.x,q.z-a.z);const now=-q.g.rotation.y;put(q.g,q.x,q.y,q.z,q.sit?q.a:now+atan2(sin(turn-now),cos(turn-now))*min(1,dt*5));q.g.pose(q.t,.018,false,false,false);if(q.g.actor)q.g.actor.mood.sit=!!q.sit}
   const inside=S.patients.map(p=>({p,q:w.folk()[p.i]})).filter(e=>e.q),now=new Set(inside.map(e=>e.q))
   for(const q of held)if(!now.has(q)){q.ward=false;q.g.visible=false;if(q.g.actor)q.g.actor.mood.board=null}
   held=[...now];inside.forEach(({p,q},i)=>{if(q.on&&!q.ward)w.leave(q);q.ward=true;if(i>2){q.g.visible=false;return}if(near)lying(q.g,p.bed);else q.g.visible=false})
  }
  if(C){const near=hypot(a.x-C.keeper[0],a.z-C.keeper[1])<34;if(w.live&&near)hire();for(const q of pupils){q.g.visible=near&&C.open&&S.day%7!==0;if(!q.g.visible)continue;put(q.g,q.x,q.y-.05,q.z,q.a);q.g.pose(0,.018,false,false,false);if(q.g.actor)q.g.actor.mood.sit=true}}
 }
 for(const u of uses)u.first=true // nearer to hand than the desk on the other side of a wall
 return {uses,update,hospital:H,school:C,lift:L,within,get staff(){return staff}}
}
