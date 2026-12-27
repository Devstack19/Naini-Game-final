// Public buildings that can be walked through: the Tallital hospital with its lift and ward, and the lakeside school.
// `hospital` and `school` furnish rooms cut by shops.js. `createCivic` runs the lift, the staff, the patients and the pupils.
import {kit,face} from './interiors.js'
import {createLift} from './lift.js'
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math
export const STOREY=3.1
const LIFT={x0:1.7,x1:3.5,v0:7.6,v1:9.5,x:2.6},STAIR={x0:4.1,v0:4.4,v1:9.5}
const steel=0xb4babb,white=0xf1f1ec,dark=0x26292b,teal=0x4f8a86
// Room helpers with X counted from the middle towards the side where the street door is.
export function sided(r,w,dU,base){
 const k=kit(r,w,base),s=Math.sign(dU)||1
 return {s,k,prop:(n,X,y,v,t=0,o)=>k.prop(n,s*X,y,v,s*t,o),slab:(a,b,y0,y1,v0,v1,m)=>k.slab(s*a,s*b,y0,y1,v0,v1,m),print:(n,X,y,v,W,h,side=0)=>k.print(n,s*X,y,v,W,h,s*side),p:(X,y,v,W,h,d,c,g,t=0,tilt)=>k.put(s*X,y,v,W,h,d,c,g,s*t,tilt),solid:(a,b,c,d,h)=>k.solid(min(s*a,s*b),max(s*a,s*b),c,d,h),at:(X,v)=>r.f.out(r.u+s*X,v),
  word(t,X,v,y,W,c,turn=0){const [x,z]=r.f.out(r.u+s*X,v);w.sign(t,x,z,r.f.ang+turn,c,W,r.y+y)},lamp(X,v,y,q=.3){const [x,z]=r.f.out(r.u+s*X,v);(r.lamps||=[]).push([x,r.y+y,z]);w.lamp(x,r.y+y,z,q)}}
}
const seat=(r,q,X,v,h,y=0)=>{const [x,z]=q.at(X,v);(r.seats||=[]).push({x,z,a:h-r.f.ang,y:r.y+y})}
export function hospital(r,w,dU,door){
 const {W,D,H}=r,{cyl,sphere,pine}=w,L=LIFT,S=STAIR,q=sided(r,w,dU),{p,solid,word,lamp,at,prop,slab,print}=q,U=STOREY,top=U+H,up=sided(r,w,dU,()=>U),P=up.p,h=W/2,R=PI/2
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
 slab(-h+.06,h-.06,-.02,.012,.12,L.v0-.06,'marble:cfd6d0/1.2');up.slab(-h+.06,L.x0-.09,-.02,.012,L.v0,D-.06,'marble:c3cec9/1.2');up.slab(L.x0-.09,h-.06,-.02,.012,L.v1,D-.06,'marble:c3cec9/1.2')
 // Ceilings, and the walls round the consulting room and the lift, so that they take the baked light too.
 {const white='plain:eceee9/1.5',paint='plain:e6ebe3/1.4',tile='tile:a9c6c0',two=(q,a,b,v0,v1)=>{q.slab(a,b,1.2,H-.02,v0,v1,paint);q.slab(a,b,0,1.2,v0,v1,tile)}
  slab(-h+.06,S.x0,H-.022,H-.013,.2,L.v0-.06,white);slab(S.x0,h-.06,H-.022,H-.013,.2,S.v0-.05,white);up.slab(-h+.06,S.x0,H-.05,H-.042,L.v0+.06,D-.06,white);up.slab(S.x0,h-.06,H-.05,H-.042,S.v0+.05,D-.06,white)
  two(q,-1.449,-1.442,S.v0-.05,L.v0-.07);two(q,-1.7,-1.449,S.v0-.058,S.v0-.052);slab(-2.6,-1.7,2.07,H-.02,S.v0-.058,S.v0-.052,paint);two(q,L.x1,S.x0,L.v0-.072,L.v0-.062);two(up,-h+.06,L.x0,L.v0+.062,L.v0+.070)}
 // Paint above, a tiled dado below and a rail where trolleys would knock the wall.
 const e0=.066,lined=(q,a,b,v0,v1,X,side)=>{q.slab(X,X-side*.006,1.2,H,v0,v1,'plain:e6ebe3/1.4');q.slab(X,X-side*.012,0,1.2,v0,v1,'tile:a9c6c0');q.slab(X,X-side*.04,.84,.98,v0,v1,'plastic:5f8f8c/2');void a;void b}
 for(const e of [-1,1]){lined(q,0,0,.24,e>0?S.v0-.05:L.v0-.06,e*(h-e0),e);lined(up,0,0,e>0?L.v1:L.v0+.06,D-.06,e*(h-e0),e)}
 up.slab(-h+.06,h-.06,1.2,H,D-.072,D-.066,'plain:e6ebe3/1.4');up.slab(-h+.06,h-.06,0,1.2,D-.078,D-.066,'tile:a9c6c0');slab(-1.45,L.x0,1.2,H,L.v0-.072,L.v0-.066,'plain:e6ebe3/1.4');slab(-1.45,L.x0,0,1.2,L.v0-.078,L.v0-.066,'tile:a9c6c0');slab(-h+.06,-2.63,0,1.2,S.v0-.062,S.v0-.052,'tile:a9c6c0');slab(-h+.06,-2.63,1.2,H,S.v0-.058,S.v0-.052,'plain:e6ebe3/1.4');slab(-h+.06,-1.55,0,H,L.v0-.072,L.v0-.066,'plain:e2e8e6/1.4')
 // ---- waiting hall: two rows of seats, a water cooler, posters, wayfinding
 for(const v of [1.35,2.75])for(let b=0;b<2;b++)prop('bench_wait',-3.32+b*2.35,0,v,PI,{color:[0x3d6f8a,0x4f8a86][b]})
 prop('cooler_water',h-.35,0,2.4,-R);prop('bin_pedal',h-.35,0,3.0,-R);prop('extinguisher',h-.07,1.35,3.55,-R);prop('plant_palm',h-.5,0,1.2,1,{k:1.05});prop('newspaper',-3.0,.46,1.35,.4)
 for(let i=0;i<4;i++){const v=.9+i*.8;q.k.frame(q.s*(-h+.07),1.68,v,.5,.66,[9,6,2,0][i],-q.s)}
 // ---- reception
 for(const X of [-.35,.85])prop('counter_ward',X,0,6.12,0,{color:0x7fa5a2});prop('computer',-.35,.785,6.33,PI);prop('phone_desk',.55,1.108,6.05,PI);prop('newspaper',.25,1.108,6.0,.1,{k:.8});prop('bell_brass',.95,1.108,5.95);prop('sanitizer',1.25,1.108,6.0);prop('plant_small',-.8,1.108,6.05,0,{k:.8});prop('chair_doctor',.1,0,6.95,.3)
 for(const y of [1.28,1.73])slab(-.85,1.35,y,y+.03,L.v0-.34,L.v0-.07,'teak:a9794c');for(const y of [1.31,1.76])for(let i=0;i<4;i++)prop('files_box',-.58+i*.53,y,L.v0-.2);prop('clock',L.x0-.2,2.3,L.v0-.08)
 // ---- consulting room: desk, couch behind a curtain, eye chart, cabinet, scales
 p((-h-2.6)/2,H/2,S.v0,h-2.6,H,.1,wall);p((-1.7-1.5)/2,H/2,S.v0,.2,H,.1,wall);p(-2.15,2.4,S.v0,.9,.66,.1,wall);p(-1.5,H/2,(S.v0+L.v0)/2,.1,H,L.v0-S.v0,wall);for(const X of [-2.6,-1.7])slab(X-.03,X+.03,0,2.06,S.v0-.075,S.v0+.075,'enamel:6f8f92/2')
 {const l=q.k.turned(q.s*-1.72,S.v0+.42,0);slab(-1.745,-1.695,0,2.02,S.v0+.02,S.v0+.82,'teak:c9a57a');l(-q.s*.03,1.02,.3,.03,.12,.03,steel)}
 prop('desk_office',-3.35,0,6.05,PI);prop('computer',-3.75,.75,6.12,PI);prop('newspaper',-3.15,.752,5.95,PI+.1,{k:.75});prop('sanitizer',-2.82,.75,6.2);prop('microscope',-2.9,.75,5.9,PI,{k:.9})
 prop('chair_wood',-3.35,0,5.2,PI,{color:0x3d6f8a});prop('chair_doctor',-3.35,0,6.88,0)
 prop('couch_exam',-5.0,0,5.9,0);prop('rod',-4.62,2.2,5.9,R,{k:[2.2,1,1]});prop('curtain_ward',-4.62,.52,6.55,R,{k:[.42,1,1.2]})
 q.k.print(6,q.s*-3.2,1.62,L.v0-.074,.44,.66);prop('cabinet_med',-2.05,0,L.v0-.28);prop('basin',-h+.36,0,4.75,R);prop('extinguisher',-2.75,1.3,S.v0-.066)
 // ---- signs: big, bilingual and lit
 word('RECEPTION  ·  स्वागत',.25,L.v0-.1,2.28,2.2,'#2f6f74');word('LIFT  ·  WARD ↑',L.x,L.v0-.09,2.42,1.3,'#24555a');word('STAIRS  ·  WARD ↑',(S.x0+h)/2,S.v0-.07,2.4,1.25,'#24555a');word('CONSULTING ROOM  ·  परामर्श',-3.7,S.v0-.07,2.3,2.4,'#2f6f74')
 // ---- upstairs: beds with curtains, lockers and drips, the nurses' desk, armchairs for getting better in
 const U_=up.prop
 for(let i=0;i<3;i++){
  const X=BEDS[i],v=D-1.18;U_('bed_hospital',X,0,v,0,{color:0xc9d2d0});U_('locker_bed',X+.82,0,D-.36);U_('tumbler',X+.75,.8,D-.42);U_(['toiletries','book_stack','vase'][i],X+.9,.8,D-.32,.2,{k:.8});U_('drip_stand',X-.68,0,D-.5,i);U_('monitor_ward',X+.48,1.62,D-.07);U_('switches',X-.35,1.35,D-.075)
  U_('rod',X+1.24,2.12,D-1.3,R,{k:[2.4,1,1]});U_('curtain_ward',X+1.24,.46,D-.72,R,{k:[.52,1,1.3]})}
 for(const v of [11.1,12.15])U_('counter_ward',4.4,0,v,-R,{k:[.9,1,1],color:0x7fa5a2});U_('computer',4.6,.785,11.35,R);U_('files_box',4.55,.785,12.2,R);U_('chair_doctor',5.15,0,11.3,-R);U_('cabinet_med',4.95,0,12.72,0,{k:[.9,1,.9]});U_('phone_desk',4.4,1.108,11.7,R)
 for(const X of [-4.6,-3.3])U_('armchair',X,0,8.4,PI,{k:.92,color:0x7f9a8a});U_('table_low',-3.95,0,8.3,R,{k:[.7,.95,.7]});U_('newspaper',-3.95,.4,8.3,.4,{k:.9});U_('plant_rubber',-2.5,0,7.95,0)
 U_('basin',-1.4,0,7.93,PI);U_('mirror',-1.4,1.55,7.67,PI);U_('trolley_ward',1.45,0,D-.45);U_('bin_pedal',-2.0,0,7.9);U_('sanitizer',-1.05,.86,7.85)
 U_('wheelchair',1.0,0,8.42,.3)
 up.word('WARD 1  ·  RECOVERY  ·  विश्राम',-2,D-.07,2.38,2.6,'#2f6f74');up.word('LIFT  ·  RECEPTION ↓',L.x,L.v1+.09,2.42,1.4,'#24555a',PI);up.word('STAIRS ↓',(S.x0+h)/2,D-.08,2.2,.9,'#24555a')
 })
 for(const v of [1.35,2.75]){for(let i=0;i<6;i++)seat(r,q,-3.9+(i>2?2.35:0)+(i%3)*.58,v,0)
  for(const b of [0,1])solid(-3.9+b*2.35-.27,-3.9+b*2.35+1.43,v-.24,v+.2,.44)}
 solid(h-.55,h-.17,2.2,3.2,1.2);solid(-1,1.5,5.8,6.4,1.14);solid(-h,-2.6,S.v0-.05,S.v0+.05,9);solid(-1.7,-1.5,S.v0-.05,S.v0+.05,9);solid(-1.55,-1.45,S.v0,L.v0,9);solid(-1.76,-1.5,S.v0,S.v0+.85,2);solid(-4.08,-2.62,5.68,6.4,.78);solid(-5.35,-4.66,4.98,6.8,.5);solid(-2.5,-1.7,L.v0-.45,L.v0,2)
 for(const X of BEDS){solid(X-.48,X+.48,D-2.24,D,.7);solid(X+.6,X+1,D-.6,D,.8)}solid(4.05,4.78,10.75,12.45,1.1);solid(4.6,h,12.45,D,1);solid(-4.98,-2.92,7.7,8.68,.6);solid(-1.86,-.94,7.6,8.26,.9);solid(.72,1.3,8.1,8.7,.8)
 // The way through, and where people are found.
 r.keeper=at(.25,6.85);r.front=at(.25,5.3);r.doctor=at(-3.35,6.88);r.couch=at(-3.35,4.95);r.nurse=at(5.05,11.6);r.wake=at(BEDS[2]+1.45,D-2.7)
 r.points={hall:at(2.6,4.0),lift0:at(L.x,6.9),cab:at(L.x,8.55),lift1:at(L.x,10.2),stair0:at(4.78,3.95),stair1:at(4.78,10.0),consult:at(-2.15,3.9),consultIn:at(-2.15,4.95),ward:at(-.6,9.9),bed:at(BEDS[1]+.0,D-2.7)}
 for(const [X,v,y,k] of [[-2.6,2.1,H-.3,.34],[2.8,3.2,H-.3,.34],[-3.4,5.8,H-.35,.26],[-3.2,10.4,U+H-.4,.32],[.8,10.6,U+H-.4,.3],[4.3,8.4,U+H-.4,.22]]){lamp(X,v,y,k);(y>H?up:q).prop('batten',X,(y>H?y-U:y)+.32,v,0)}
 r.lamp=r.lamps[0]
}
export const BEDS=[-4.6,-2.1,.35]
export function school(r,w,dU,door){
 const {W,D,H}=r,{cyl,sphere,pine}=w,q=sided(r,w,dU),{p,solid,word,lamp,at,prop,slab,print}=q,R=PI/2,h=W/2,cx=3.1,b=2.7,m=9.3,wall=0xe8dfc4,dado=0x5f7f6a,wood=0x8a6038,X0=(-h+cx)/2,WX=cx+h
 r.side=q.s;r.seats=[];r.lamps=[];face(r,q.k,w,door,dU,0x7a3f2f)
 const part=(a,c,v,y0=0,y1=H)=>p((a+c)/2,(y0+y1)/2,v,c-a,y1-y0,.12,wall),side=(v0,v1,y0=0,y1=H)=>p(cx,(y0+y1)/2,(v0+v1)/2,.12,y1-y0,v1-v0,wall)
 part(-h,cx,b);solid(-h,cx,b-.06,b+.06,9);part(-h,cx,m);solid(-h,cx,m-.06,m+.06,9)
 side(b,7.55);side(8.85,9.8);side(11.1,D);side(7.55,8.85,2.1);side(9.8,11.1,2.1);solid(cx-.06,cx+.06,b,7.55,9);solid(cx-.06,cx+.06,8.85,9.8,9);solid(cx-.06,cx+.06,11.1,D,9)
 w.fine(r,()=>{
 slab(-h+.06,h-.06,-.02,.01,.12,D-.06,'marble:9c5b45/1.4') // red cement floor
 // Cream wash above a painted dado, on every wall of the three rooms.
 const wash=(a,c,v0,v1)=>{slab(a,c,1.1,H,v0,v1,'plain:ebe2c8/1.4');slab(a,c,0,1.1,v0,v1,'enamel:5f7f6a/5');slab(a,c,1.08,1.12,v0-(v1-v0<.02?.006:0),v1+(v1-v0<.02?.006:0),'teak:6a4a2f')}
 for(const e of [-1,1])wash(e*(h-.066),e*(h-.074),.24,D-.06);wash(cx-.075,cx-.067,b,7.52);wash(cx+.067,cx+.075,b,7.52);wash(cx+.067,cx+.075,11.13,D-.06);wash(-h+.06,cx-.06,b+.067,b+.075);wash(-h+.06,cx,b-.075,b-.067);wash(-h+.06,cx-.06,m-.075,m-.067);wash(-h+.06,cx-.06,m+.067,m+.075);wash(-h+.06,h-.06,D-.075,D-.067)
 slab(-h+.06,h-.06,H-.056,H-.046,.2,D-.06,'plain:eceade/1.5')
 for(const v of [7.55,8.85,9.8,11.1])slab(cx-.09,cx+.09,0,2.1,v-.035,v+.035,'teak:6a4a2f')
 // ---- hall: cups, the bell, the notice board, umbrellas
 for(const X of [-4.45,-3.35]){prop('cabinet_glass',X,0,b-.3,0,{k:[.99,1,.95]});for(const [j,y] of [.117,.673,1.193].entries())for(let i=0;i<3;i++)prop(j===0?'books':(i+j)%2?'trophy_b':'trophy',X-.32+i*.32,y,b-.3,.2*i,j===0?{k:.72}:{k:j===2?1:1.12})}
 slab(-1.95,.75,.98,2.12,b-.095,b-.07,'pine:b98d57');for(let i=0;i<8;i++)print([5,4,7,9,15,12,2,8][i],-1.62+(i%5)*.52,1.82-(i/5|0)*.52,b-.092,.36,.44);prop('bell_school',1.9,2.0,b-.07)
 for(let i=0;i<4;i++)prop('umbrella',h-.2,0,1.6+i*.13,-R,{rz:.08});prop('extinguisher',h-.07,1.35,2.5,-R)
 // ---- classroom: the board, the platform, nine double desks, a clock, maps and pictures
 slab(X0-(WX-1.4)/2,X0+(WX-1.4)/2,0,.16,b+.2,b+1.5,'teak:8a6038/1.3');prop('blackboard',X0,1.6,b+.075,0,{k:[q.s,1,1]})
 prop('desk_teacher',1.75,.16,b+1.0,0,{k:[.86,1,.85]});prop('globe_school',2.08,.92,b+1.0,.4);prop('book_stack',1.5,.92,b+.95);prop('newspaper',1.78,.92,b+1.05,.1,{k:.7})
 for(const v of ROWS)for(const X of COLS){prop('desk_school',X,0,v-.2,0);const n=v*7+X*3|0;prop('book_stack',X-.34,.69,v-.42,.1,{k:.75});prop(n%2?'books':'newspaper',X+.3,.69,v-.42,0,{k:.42});if(n%3)prop('satchel_'+'abcd'[n%4],X+.35,.0,v-.18,.3,{k:.8})}
 print(9,-h+.075,1.75,4.6,1.4,1.0,-1);for(let i=0;i<3;i++)print([0,2,11][i],-h+.075,1.75,6.0+i*.62,.5,.5,-1);prop('clock',X0,2.3,m-.08);for(let i=0;i<6;i++)print([10,1,3,11,0,2][i],X0-2.4+i*.95,1.6,m-.08,.6,.46)
 // ---- laboratory: benches with microscopes and glassware, sink, specimen shelf, the table of elements, a plant in flower
 for(const v of [11.2,12.9]){const X=X0-.5;for(let i=0;i<4;i++)prop('lab_bench',X-1.725+i*1.15,0,v);for(let i=0;i<3;i++){const x=X-1.6+i*1.5;prop('microscope',x,.895,v+.05,PI,{k:1.1});prop(i%2?'flasks':'rack_tubes',x+.55,.895,v+.12,.1);prop('burner',x+.95,.895,v-.1);prop('newspaper',x+.32,.897,v-.15,PI,{k:.6})}for(let i=0;i<5;i++)prop('stool_lab',X-1.9+i*.95,0,v+.72,i)}
 for(const y of [1.33,1.83])slab(X0-2.7,X0+1.7,y,y+.03,D-.36,D-.08,'teak:8a6038');for(let i=0;i<18;i++)prop(['jar','bottle_syrup','flasks','canister'][i%4],X0-2.45+(i%9)*.48,i<9?1.36:1.86,D-.22,0,{k:i%4===1?1.4:i%4===2?.8:1.05})
 p(-.9,1.75,m+.082,2.0,1.1,.01,white);for(let i=0;i<9;i++)for(let j=0;j<5;j++)if(j||i<1||i>7)p(-1.76+i*.215,2.12-j*.18,m+.09,.19,.15,.004,[0xf0c060,0xe08060,0x80b0d0,0xa0c880,0xc8a0d0][(i+j*2)%5])
 prop('unit_base',-h+.36,0,m+.55,R,{color:0xb9a57c,k:[.95,1.08,1]});prop('unit_base',-h+.36,0,m+1.07,R,{color:0xb9a57c,k:[.95,1.08,1]});prop('worktop',-h+.37,.89,m+.8,R,{k:[1.06,1,1]});prop('sink',-h+.36,.905,m+.8,R,{k:.9});prop('plant_small',-h+.3,.905,m+1.22)
 // ---- corridor: hooks and satchels, a bench, a water filter, the head's door at the end
 slab(h-.075,h-.1,1.36,1.46,3.2,8.3,'teak:6a4a2f');for(let i=0;i<12;i++){p(h-.12,1.4,3.4+i*.42,.06,.02,.02,0xb08d57);if(i%4!==2)prop('satchel_'+'abcd'[i%4],h-.18,1.02,3.4+i*.42,-R)}slab(h-.48,h-.12,.42,.46,9.6,12,'pine:a8703e');for(const v of [9.8,10.8,11.8])slab(h-.45,h-.15,0,.42,v-.03,v+.03,'pine:8a5f34')
 slab((cx+h)/2-.475,(cx+h)/2+.475,0,2.06,D-.13,D-.075,'teak:6a4a2f');for(const y of [.55,1.5])slab((cx+h)/2-.36,(cx+h)/2+.36,y-.38,y+.38,D-.14,D-.125,'teak:7a5636');p((cx+h)/2+.38,1.02,D-.16,.05,.05,.05,0xd6ad42,sphere)
 word('CLASS 7  ·  कक्षा ७',cx+.09,8.2,2.32,1.1,'#7a3f2f',PI/2*-q.s);word('LABORATORY  ·  प्रयोगशाला',cx+.09,10.4,2.32,1.5,'#7a3f2f',PI/2*-q.s);word('HEAD TEACHER',(cx+h)/2,D-.14,2.25,1,'#7a3f2f');word('NOTICES  ·  सूचना',-.6,b-.1,2.35,1.4,'#3a5a46')
 })
 solid(-5.05,-2.75,b-.5,b,2);solid(h-.32,h,1.45,2.25,.9);solid(1.2,2.3,b+.7,b+1.3,1.1);for(const v of ROWS)for(const X of COLS)solid(X-.65,X+.65,v-.64,v+.24,.62)
 for(const v of [11.2,12.9]){solid(X0-2.8,X0+1.8,v-.4,v+.4,.9)}solid(X0-2.7,X0+1.8,D-.38,D,2);solid(-h,-h+.7,m+.3,m+1.3,.9);solid(h-.5,h,9.6,12,.5)
 r.desks=[];for(const v of ROWS)for(const X of COLS)for(const e of [-.3,.3]){const [x,z]=at(X+e,v+.1);r.desks.push({x,z,a:PI-r.f.ang,y:r.y})}
 // Visitors sit on the last bench and in the corridor.
 for(let i=0;i<3;i++)seat(r,q,h-.3,10.1+i*.7,-q.s*PI/2)
 r.keeper=at(X0-.3,b+1.0);r.turn=-r.f.ang;r.front=at(X0-.3,b+2.0);r.raise=.16
 r.points={hall:at(2.4,1.5),corridor:at(4.0,3.4),class0:at(4.0,8.2),class1:at(2.3,8.3),aisle:at(-h+.55,8.5),front:at(X0-.3,b+2.0),lab0:at(4.0,10.4),lab1:at(2.3,10.4),lab2:at(1.95,12.0),end:at(4.0,13.9)}
 for(const [X,v,k] of [[-1,1.3,.3],[-3.2,5.6,.3],[1,5.6,.3],[-1.6,11.8,.32],[4.3,6,.24],[4.3,11.6,.24]]){lamp(X,v,H-.35,k);prop('batten',X,H-.02,v,X>cx?R:0)}for(const X of [-3.2,1])prop('fan',X,H-.02,6.9,X);r.lamp=r.lamps[1]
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
