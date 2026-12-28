// The offices people of the town need: police post, post office, bank, visitor centre, service centre, cyber cafe,
// fire station, gallery and a vehicle showroom. Each is a room cut by shops.js; the furniture is in blender/props-office.blend.
import {face} from './interiors.js'
import {sided} from './civic.js'
const {abs,PI}=Math,R=PI/2
// Shell shared by all: plaster, skirting, floor, a dado if asked, square lamps in the ceiling. X counts towards the side of the street door.
function shell(r,w,dU,door,{wall='e4dcc8',floor='marble:c9c4b6/1.3',dado,timber=0x5b4030,open,lamps=[],k=.3,skirt='5b4030'}){
 const {W,D,H}=r,h=W/2,q=sided(r,w,dU),{k:K,slab,prop}=q
 if(open){for(const e of [-1,1]){K.put(e*(h-.1),H/2,.1,.2,H,.24,timber);K.solid(e*(h-.1)-.1,e*(h-.1)+.1,0,.22,9)}K.put(0,2.55,.1,W,.34,.24,timber)}else face(r,K,w,door,dU,timber)
 K.lining(-h+.06,h-.06,.24,D-.06,H,wall,skirt);slab(-h+.06,h-.06,-.02,.012,.1,D-.06,floor)
 if(dado){for(const e of [-1,1]){slab(e*(h-.068),e*(h-.074),0,1.15,.24,D-.06,dado);slab(e*(h-.068),e*(h-.09),1.15,1.19,.24,D-.06,'teak:5b4030')}slab(-h+.07,h-.07,0,1.15,D-.078,D-.07,dado);slab(-h+.07,h-.07,1.15,1.19,D-.094,D-.07,'teak:5b4030')}
 for(const [X,v] of lamps){prop('panel_led',X,H-.056,v);q.lamp(X,v,H-.3,k)}
 r.seats=[];r.roam=true
 // A chair turned by t, and how somebody sits on it.
 q.sit=(X,v,t,o)=>{const [x,z]=q.at(X,v);r.seats.push({x,z,a:-r.f.ang-q.s*t+PI,y:r.y,...o})}
 q.chair=(X,v,t,name='chair_wood',o)=>{prop(name,X,0,v,t,o);q.sit(X,v,t)}
 q.wait=(X,v,t,color)=>{prop('bench_wait',X,0,v,t,{color});const c=Math.cos(t),s=Math.sin(t);for(const i of [-1,0,1])q.sit(X+i*.58*c,v+i*.58*s,t);const a=abs(c)>.5?.87:.25,b=abs(c)>.5?.25:.87;q.solid(X-a,X+a,v-b,v+b,.44)}
 // n places of a public counter from X0 to the right; people are served at `at`.
 q.counter=(X0,n,v,color,glass=0)=>{for(let i=0;i<n;i++){prop('desk_public',X0+.6+i*1.2,0,v,0,{color});if(i<glass)prop('screen_teller',X0+.6+i*1.2,1.092,v+(-.16))}q.solid(X0,X0+n*1.2,v-.36,v+.34,1.12)}
 q.serve=(X,back,front)=>{r.keeper=q.at(X,back);r.front=q.at(X,front)}
 q.box=(X,v,a,b,H_)=>q.solid(X-a,X+a,v-b,v+b,H_)
 q.frame=(X,y,v,a,b,n,side=0)=>K.frame(q.s*X,y,v,a,b,n,q.s*side)
 q.h=h;return q
}
// ---- Mallital police post: charge desk, wireless table, a cell with a plank bed, staves on the wall
export function police(r,w,dU,door){
 const {W,D,H}=r,h=W/2,q=shell(r,w,dU,door,{wall:'e6dfc8',dado:'enamel:7d6a4a/2.6',floor:'tile:a89f8c/1.2',timber:0x3a4a5e,lamps:[[h*.45,2.2],[-h*.45,2.2],[h*.4,D-2.4],[-h*.4,D-2.0]]}),{prop,slab,word,solid}=q
 w.fine(r,()=>{
 q.wait(-h+1.4,1.35,PI,0x3f5a78);q.wait(-h+.42,3.1,R,0x3f5a78);prop('cooler_water',h-.35,0,2.3,-R);prop('plant_rubber',-h+.5,0,.75,.4)
 // Charge desk with its ledger, a telephone and the visitors' chairs.
 const cv=D*.5;q.counter(-.5,3,cv,0x6b5238);prop('files_heap',-.15,1.092,cv+.02,.1,{k:.8});prop('phone_desk',2.7,1.092,cv,PI);prop('stamps',.75,1.092,cv+.03,PI);prop('newspaper',1.35,1.094,cv-.05,.1,{k:.9});prop('bell_brass',1.9,1.092,cv-.1);prop('computer',2.15,.77,cv+.28,PI,{k:.9});prop('chair_doctor',1.3,0,cv+1.1,0)
 // Behind: the officer's table, steel cupboards, the wireless.
 const tv=D-1.35;prop('desk_office',h-1.35,0,tv,0);q.box(h-1.35,tv,.72,.36,.78);prop('wireless_set',h-1.75,.75,tv+.05,0);prop('files_heap',h-.85,.75,tv,.2,{k:.8});prop('lamp_table',h-1.25,.75,tv+.1,0,{k:.8});prop('chair_doctor',h-1.35,0,D-.62,0);for(const e of [-.4,.4])q.chair(h-1.35+e,tv-.75,PI,'chair_wood',{color:0x4a5a6a})
 for(let i=0;i<2;i++)prop('almirah',.55+i*.95,0,D-.32);solid(.06,2.0,D-.56,D,1.95)
 prop('rack_lathi',h-.075,.0,cv+1.05,-R);prop('pegs_caps',h-.075,1.78,2.9+.3,-R,{k:.8})
 word('MOST WANTED: YOUR SEAT BELT',h-1.35,D-.08,2.25,2.3,'#7a2f2c');word('CHARGE DESK  ·  शिकायत',1.3,cv+.42,2.3,2.4,'#24405e')
 // The cell: grille front and side, plank bed, a bucket, a small high window.
 const c0=-h+.06,c1=-.75,v0=D-2.7;slab(c1-.05,c1+.05,0,H-.05,v0,D-.06,'plain:d9d0b6/1.5');solid(c1-.05,c1+.05,v0,D,9);const n=Math.round(c1-c0),kw=(c1-c0)/n;for(let i=0;i<n;i++)prop('bars_cell',c0+(i+.5)*kw,0,v0,0,{k:[kw,H/2.43,1]});solid(c0,c1,v0-.05,v0+.05,9)
 slab(c0+.05,c0+.75,.40,.46,v0+.5,D-.15,'pine:7b6040/1.2');for(const v of [v0+.6,D-.3])slab(c0+.1,c0+.7,0,.40,v-.04,v+.04,'plain:b9b0a0/1.5');solid(c0,c0+.78,v0+.45,D-.1,.46);prop('shawl_fold',c0+.4,.46,D-.5,.1,{color:0x6b6a5a});prop('bucket',c1-.4,0,D-.4,.4)
 slab(-h*.55-.35,-h*.55+.35,1.9,2.3,D-.09,D-.07,'glow:cfe0ea/.7');for(let i=0;i<5;i++)slab(-h*.55-.3+i*.15-.008,-h*.55-.3+i*.15+.008,1.9,2.3,D-.11,D-.095,'enamel:3b4a50/2')
 q.frame(-h+.07,1.75,1.5,.5,.66,9,-1);prop('print_5',-h+.075,1.75,2.4,R,{k:[.5,.66,1]});prop('clock',1.3,2.35,D-.075);prop('extinguisher',h-.07,1.35,1.55,-R);prop('switches',h-.075,1.3,.95,-R)
 })
 {const cv=D*.5;q.serve(1.3,cv+.95,cv-.95)}
}
// ---- Post office: two windows, the sorting rack, sacks and parcels, a writing shelf with a pen on a string
export function post(r,w,dU,door){
 const {D}=r,h=r.W/2,cv=D*.56,q=shell(r,w,dU,door,{wall:'ead9b0',dado:'enamel:9a3a2c/2.6',floor:'tile:b3a288/1.2',timber:0x8a2f26,lamps:[[h*.4,2.1],[-h*.45,2.1],[0,D-1.7]]}),{prop,slab,word,solid}=q
 w.fine(r,()=>{
 q.counter(-h+.1,Math.floor((2*h-1.4)/1.2),cv,0xa06a3a,2);
 word('STAMPS  ·  टिकट',-h+.75,cv+.1,2.28,1.1,'#8a2f26');word('PARCELS  ·  पार्सल',-h+2.6,cv+.1,2.28,1.7,'#8a2f26')
 prop('stamps',-h+.75,1.092,cv+.12,PI);prop('scale_post',-h+3.1,1.092,cv,0);prop('stamps',-h+4.0,1.092,cv+.02,PI);prop('computer',-h+1.6,.77,cv+.28,PI,{k:.9});prop('printer_bill',-h+2.4,1.092,cv+.05,PI);prop('chair_doctor',-h+1.1,0,cv+1.0,0)
 // Sorting table and rack against the back wall.
 slab(-h+.35,-h+2.15,.76,.80,D-.72,D-.08,'pine:a97c50/1.2');for(const X of [-h+.42,-h+2.08])for(const v of [D-.66,D-.14])slab(X-.03,X+.03,0,.76,v-.03,v+.03,'pine:8f6f4c');prop('pigeonholes',-h+1.25,.80,D-.075);solid(-h+.3,-h+2.2,D-.75,D,1.9);prop('files_heap',-h+.7,.80,D-.55,.3,{k:.7});prop('newspaper',-h+1.7,.80,D-.55,.2,{k:.8})
 prop('mail_sack',-h+2.7,0,D-.5);prop('mail_sack',-h+3.2,0,D-.42,1.1,{k:.92});prop('mail_sack',-h+2.95,0,D-.95,2.3,{k:.85});q.box(-h+2.95,D-.6,.55,.55,.6);prop('parcels',h-1.7,0,D-.55);q.box(h-1.7,D-.5,.65,.35,.6);prop('almirah',h-.62,0,D-.32);q.box(h-.62,D-.3,.48,.26,1.95)
 slab(h-3.6,h-1.2,1.5,1.53,D-.34,D-.08,'pine:a97c50');for(let i=0;i<2;i++)prop('parcels',h-3.1+i*1.2,1.53,D-.21,0,{k:.62})
 // Public side: the red box, a writing shelf, a bench, the clock that everyone checks.
 prop('post_box',h-.45,0,2.7,-R);q.box(h-.45,2.7,.27,.27,1.4);slab(-h+.07,-h+.47,1.0,1.03,1.3,3.1,'pine:a97c50');for(const v of [1.45,2.95])slab(-h+.07,-h+.42,.86,1.0,v-.015,v+.015,'pine:8f6f4c');solid(-h,-h+.5,1.3,3.1,1.05);prop('stamps',-h+.27,1.03,1.8,R);prop('newspaper',-h+.28,1.03,2.5,R,{k:.7});q.frame(-h+.07,1.72,1.7,.5,.4,1,-1);q.frame(-h+.07,1.72,2.6,.5,.4,2,-1)
 q.wait(-.6,1.15,PI,0x9a5a3a);prop('notice_stand',.9,0,cv-1.0,.15);prop('clock',-h+3.4,2.3,D-.075);prop('extinguisher',h-.07,1.35,1.7,-R);prop('switches',h-.075,1.3,.95,-R);prop('plant_small',-h+.27,1.03,2.95)
 })
 q.serve(-h+2.9,cv+.9,cv-.95)
}
// ---- Lake Town Bank: three windows behind a rope queue, the manager's glass room, the strongroom door, a cash machine by the street
export function bank(r,w,dU,door){
 const {D,H}=r,h=r.W/2,cv=D*.6,q=shell(r,w,dU,door,{wall:'e6e4dc',floor:'botticino:e4dccb/1',timber:0x24405e,skirt:'3a4a56',lamps:[[h*.5,2.2],[-h*.1,2.2],[-h*.6,2.6],[h*.35,D-1.8],[-h*.55,D-1.8]]}),{prop,slab,word,solid}=q
 w.fine(r,()=>{
 const X0=h-3.95;q.counter(X0,3,cv,0x33566f,3);for(let i=0;i<3;i++){word('WINDOW '+(i+1),X0+.6+i*1.2,cv+.1,2.28,.8,'#24405e');prop('computer',X0+.3+i*1.2,.77,cv+.28,PI,{k:.85});prop('chair_doctor',X0+.7+i*1.2,0,cv+1.0,0)}prop('notes_counter',X0+1.85,1.092,cv+.12,PI);prop('stamps',X0+3.0,1.092,cv+.12,PI);prop('files_heap',X0+.95,.77,cv+.3,.2,{k:.6})
 slab(h-.35,h-.07,0,1.1,cv-.03,cv+.03,'pine:33566f/1.2');solid(h-.35,h,cv-.05,cv+.05,1.1)
 prop('token_board',X0+1.8,2.05,D-.075);prop('safe_vault',h-1.0,0,D-.075,0);for(let i=0;i<2;i++)prop('almirah',X0+.2+i*.95,0,D-.32);solid(X0-.3,X0+1.65,D-.56,D,1.95)
 // Queue ropes in two lanes.
 for(const v of [cv-1.75,cv-.95])for(let i=0;i<2;i++)prop('queue_post',X0+.1+i*1.3,0,v,0,{color:0x24405e});for(const v of [cv-1.75])prop('queue_post',X0+2.7,0,v,R,{color:0x24405e,k:[.62,1,1]})
 // Manager's room: glass on two sides, desk, a safe photograph of the founder.
 const gx=X0-.55,gv=cv-.55;slab(gx-.02,gx+.02,0,.9,gv,D-.06,'walnut:5a4634/1.2');slab(-h+.06,gx,0,.9,gv-.02,gv+.02,'walnut:5a4634/1.2');for(const X of [-h+.1,(-h+gx)/2,gx])slab(X-.02,X+.02,.9,2.2,gv-.02,gv+.02,'steel:3a4146');slab(-h+.06,gx,2.2,2.25,gv-.025,gv+.025,'steel:3a4146');slab(gx-.025,gx+.025,2.2,2.25,gv,D-.9,'steel:3a4146');solid(gx-.04,gx+.04,gv,D-1.0,9);solid(-h,gx,gv-.04,gv+.04,9)
 {const [x,z]=q.at((-h+gx)/2,gv);w.glass(x,r.y+1.55,z,gx+h-.1,1.3,r.f.ang);const [a,b]=q.at(gx,(gv+D-1)/2);w.glass(a,r.y+1.55,b,D-1-gv,1.3,r.f.ang+R)}
 const mx=(-h+gx)/2;prop('desk_teacher',mx,0,D-1.45,0);q.box(mx,D-1.45,.72,.36,.78);prop('computer',mx-.35,.76,D-1.4,PI,{k:.9});prop('phone_desk',mx+.45,.76,D-1.4,PI);prop('chair_doctor',mx,0,D-.65,0);q.chair(mx-.35,D-2.25,PI);q.chair(mx+.4,D-2.25,PI);q.frame(mx,1.72,D-.07,.6,.75,8);word('MANAGER',mx,gv-.04,2.05,.8,'#24405e');prop('plant_rubber',-h+.45,0,D-.5)
 // Waiting seats, forms, and the cash machine.
 q.wait(-h+1.6,1.25,PI,0x3f6f8a);q.wait(-h+.42,2.9,R,0x3f6f8a);prop('atm',h-.075,0,2.75,-R,{color:0x24506e});q.box(h-.35,2.75,.32,.36,1.6);word('CASH  ·  24 HOURS',h-.08,2.75,1.85,.95,'#24506e',-R*q.s);slab(-.4,.4,1.0,1.03,.95,1.3,'granite:4a4c4e/.6');slab(-.03,.03,0,1.0,1.09,1.16,'steel:8f9799');prop('stamps',0,1.03,1.12);q.box(0,1.12,.42,.2,1.03);prop('notice_stand',X0-.25,0,cv-1.35,.2)
 q.frame(-h+.07,1.75,1.5,.7,.5,0,-1);q.frame(-h+.07,1.75,4.2,.7,.5,2,-1);prop('extinguisher',h-.07,1.35,1.75,-R);prop('switches',h-.075,1.3,.95,-R);prop('ac_split',-h+2.6,2.35,D-.075)
 })
 q.serve(h-3.95+1.8,cv+.9,cv-.8)
}
// ---- Lake Visitor Centre: a round of leaflets, a big picture map, the telescope that looks at the lake, a sofa for planning
export function visitors(r,w,dU,door){
 const {D}=r,h=r.W/2,cv=D-2.1,q=shell(r,w,dU,door,{wall:'dfe6dc',floor:'pine:a9855c/1.1',timber:0x2c5a4a,skirt:'3f5a4c',lamps:[[h*.45,2.1],[-h*.45,2.1],[h*.4,D-2.4],[-h*.4,D-2.4]]}),{prop,slab,word,solid,print}=q
 w.fine(r,()=>{
 q.counter(-1.2,2,cv,0x3f6b58);prop('computer',-.7,.77,cv+.28,PI,{k:.9});prop('globe_school',.8,1.092,cv,0,{k:.8});prop('bell_brass',.1,1.092,cv-.08);prop('phone_desk',.4,1.092,cv+.04,PI);prop('chair_doctor',0,0,cv+1.05,0)
 for(const [i,n] of [0,2,1,10,11].entries())q.frame(-1.7+i*.85,1.75,D-.07,.72,.54,n);word('LAKE VISITOR CENTRE  ·  पर्यटन',0,D-.08,2.35,3.4,'#2c5a4a')
 for(const v of [2.2,3.4])prop('rack_leaflets',-h+.075,0,v,R);solid(-h,-h+.22,1.7,3.9,1.9)
 // The wall map, drawn large over a pinboard rail.
 slab(h-.1,h-.075,.75,2.25,2.3,4.7,'teak:5b4030');slab(h-.104,h-.1,.8,2.2,2.35,4.65,'paper:e9e2cc');print(3,h-.106,1.5,3.5,2.2,1.3,1);prop('extinguisher',h-.07,1.35,1.65,-R)
 prop('rug_b',0,.014,3.0);prop('table_low',0,.012,3.0,R);q.box(0,3.0,.35,.55,.42);prop('newspaper',.02,.41,3.15,.4);prop('book_stack',-.05,.41,2.75,.2);for(const e of [-1,1]){prop('armchair',e*1.35,0,3.0,-e*R,{color:0x5a7a68});q.box(e*1.35,3.0,.38,.4,.7);q.sit(e*1.3,3.0,-e*R)}
 prop('telescope_brass',-h+1.1,0,1.15,.35);q.box(-h+1.1,1.15,.3,.3,1.3);prop('camera_plate',-h+.75,0,D-.9,PI*.8);q.box(-h+.75,D-.9,.3,.3,1.3);prop('boat_model',1.05,1.092,cv+.05,.5);prop('plant_palm',h-.55,0,D-.6,1,{k:1.05});prop('plant_olive',-h+.5,0,4.7,.3);prop('notice_stand',1.75,0,cv-.7,-.2);prop('switches',h-.075,1.3,.95,-R)
 })
 q.serve(0,cv+.95,cv-.95)
}
// ---- Citizen Service Centre: tokens, three clerks, files to the ceiling
export function service(r,w,dU,door){
 const {D}=r,h=r.W/2,cv=D*.6,q=shell(r,w,dU,door,{wall:'e2e6dc',dado:'enamel:6f8a80/2.6',floor:'tile:b4b0a0/1.1',timber:0x4a5a52,lamps:[[h*.5,2.1],[-h*.5,2.1],[h*.5,D-2.0],[-h*.5,D-2.0]]}),{prop,slab,word,solid}=q
 w.fine(r,()=>{
 const X0=-h+.75;q.counter(X0,4,cv,0x7a8f86);for(const [i,t] of ['LAND & HOUSE','CERTIFICATES','WATER & LIGHT','ENQUIRY'].entries()){word(t,X0+.6+i*1.2,cv+.42,2.28,1.08,'#33544a');prop('computer',X0+.35+i*1.2,.77,cv+.28,PI,{k:.88});prop('chair_doctor',X0+.6+i*1.2,0,cv+1.0,i*.2-.3)}
 prop('stamps',X0+.75,1.092,cv+.04,PI);prop('files_heap',X0+2.05,1.092,cv+.06,.15,{k:.75});prop('phone_desk',X0+3.2,1.092,cv+.02,PI);prop('files_heap',X0+4.35,1.092,cv+.05,-.2,{k:.7});prop('bell_brass',X0+1.4,1.092,cv-.08)
 const n=Math.floor((2*h-2.2)/.94);for(let i=0;i<n;i++){prop('almirah',-h+.6+i*.94,0,D-.32);if(i%2)prop('files_heap',-h+.55+i*.94,1.92,D-.3,.2*i,{k:.9});else prop('files_box',-h+.6+i*.94,1.92,D-.3)}solid(-h,-h+.13+n*.94,D-.56,D,1.95);prop('printer_big',h-.65,0,D-.45);q.box(h-.65,D-.45,.33,.32,1.05)
 for(const v of [1.5,2.8])for(const X of [-h+1.4,-h+3.4])q.wait(X,v,PI,0x4f7f74);prop('token_board',0,2.05,D-.075);prop('scanner_flat',X0+2.8,.77,cv+.3,PI);prop('reams',h-1.3,0,D-.3);q.box(h-1.3,D-.3,.17,.12,.3)
 prop('cooler_water',h-.35,0,3.4,-R);q.box(h-.35,3.4,.18,.18,1.2);q.frame(-h+.07,1.75,1.7,.5,.66,9,-1);q.frame(-h+.07,1.75,2.6,.5,.66,4,-1);prop('print_5',h-.076,1.75,2.4,-R,{k:[.5,.66,1]});prop('notice_stand',h-1.35,0,cv-1.1,-.2);prop('extinguisher',h-.07,1.35,1.65,-R);prop('switches',h-.075,1.3,.95,-R);prop('clock',h-1.9,2.3,D-.075);prop('fan',0,r.H-.05,3.0,.6)
 })
 q.serve(-h+.75+4.2-.6,cv+.95,cv-.95)
}
// ---- Pahad Desk: eight terminals in cubicles, the attendant, print and scan, a cable tray and batteries for power cuts
export const SEATS=[[-1,1.75],[-1,2.95],[-1,4.15],[-1,5.35],[1,3.25],[1,4.45],[1,5.65],[1,6.85]]
export function cyber(r,w,dU,door){
 const {D,H}=r,h=r.W/2,q=shell(r,w,dU,door,{wall:'d5dde0',floor:'tile:8a9296/1.1',timber:0x2f4a5e,skirt:'2b3238',lamps:[[0,1.9],[-h*.4,4.4],[h*.4,4.4],[0,D-1.5]],k:.26}),{prop,slab,word,solid}=q
 r.terminals=[]
 for(const [i,[e,v]] of SEATS.entries()){const X=e*(h-.42);if(v>D-1.4)continue
  const [x,z]=q.at(X-e*.78,v),t=e>0?-R:R;r.terminals.push({n:i+1,x,z,a:-r.f.ang-q.s*(t+PI)+PI,screen:{u:q.s*(X+e*.10),y:1.036,v,t:q.s*t,w:.49,h:.28}});q.box(X,v,.36,.56,1.2)}
 w.fine(r,()=>{
 for(const [i,[e,v]] of SEATS.entries()){const X=e*(h-.42),t=e>0?-R:R;if(v>D-1.4)continue
  prop('station_pc',X,0,v,t,{color:[0x5d7a86,0x7a6a86][i%2]});prop('chair_doctor',X-e*.82,0,v+.05,t+PI+.2*(i%3-1),{k:.94});q.sit(X-e*.78,v,t+PI)
  word(''+(i+1),e*(h-.08),v,1.42,.22,'#2f4a5e',-e*R*q.s)}
 // Reception near the back, with print and scan beside it.
 const cv=D-2.0;q.counter(-1.2,2,cv,0x4a6a7a);prop('computer',-.6,.77,cv+.28,PI,{k:.9});prop('till',.55,1.092,cv+.02,PI);prop('printer_bill',.95,1.092,cv+.02,PI);prop('keyrings',-1.0,1.092,cv,PI);prop('chair_doctor',0,0,cv+1.0,0);prop('bottle_water',-.2,1.092,cv+.1)
 prop('printer_big',-h+.5,0,D-.45);q.box(-h+.5,D-.45,.34,.32,1.05);slab(-h+.95,-h+2.1,.72,.75,D-.62,D-.08,'pine:c2b49a/1.2');for(const X of [-h+1.0,-h+2.05])slab(X-.02,X+.02,0,.72,D-.6,D-.1,'steel:5a6062');solid(-h+.9,-h+2.15,D-.65,D,.8);prop('scanner_flat',-h+1.3,.75,D-.36);prop('reams',-h+1.82,.75,D-.34);prop('reams',-h+1.5,0,D-.32,1)
 for(let i=0;i<3;i++)prop('ups_box',h-.45-i*.22,0,D-.3);q.box(h-.67,D-.3,.32,.2,.3);prop('router',h-.8,1.9,D-.075);prop('cooler_water',h-1.5,0,D-.35);q.box(h-1.5,D-.35,.18,.2,1.2)
 slab(-h+.075,-h+.13,1.30,1.36,1.2,D-.7,'plastic:3a4146');slab(h-.13,h-.075,1.30,1.36,2.7,D-.7,'plastic:3a4146')
 word('PAHAD DESK  ·  ₹30 AN HOUR  ·  PRINT ₹5  ·  COLOUR ₹15',0,D-.08,2.3,3.6,'#22333e');word('RESUMES · TICKETS · PHOTOS · GAMES',0,D-.08,1.98,2.4,'#5a3d6b');prop('fan',0,H-.05,3.4,.3);prop('clock',1.9,2.1,D-.075);prop('extinguisher',h-.07,1.35,1.9,-R);prop('plant_small',1.05,1.092,cv+.1);prop('switches',h-.075,1.3,.95,-R);q.frame(-h+.07,2.0,3.5,.6,.45,10,-1);prop('notice_stand',-h+.4,0,.95,.3)
 })
 {const cv=D-2.0;q.serve(0,cv+.95,cv-.95)}
}
// ---- Fire station: the engine nose out, coats and boots ready, hoses, sand buckets, the watch desk
export function fire(r,w,dU,door){
 const {D,H}=r,h=r.W/2,q=shell(r,w,dU,door,{open:true,wall:'e0dccf',dado:'enamel:9a2f26/2.6',floor:'granite:8f8b82/1.6',timber:0x8f241c,lamps:[[-h*.35,2.2],[-h*.35,D-2.2],[h*.55,2.4],[h*.55,D-2.2]],k:.32,skirt:null}),{prop,slab,word,solid}=q
 const ex=-h*.36
 q.box(ex,3.75,.98,2.85,2.3)
 w.fine(r,()=>{
 prop('engine_fire',ex,.012,3.75,0,{k:.88});for(const e of [-1,1])slab(ex+e*1.35-.05,ex+e*1.35+.05,.012,.016,.3,D-1.6,'plain:d9a92e/2');for(let i=0;i<6;i++)slab(ex-1.2+i*.44,ex-1.0+i*.44,.012,.016,.35,.75,'plain:d9a92e/2')
 for(const v of [2.0,4.0])prop('rack_fire',h-.075,0,v,-R);solid(h-.36,h,1.1,4.9,2);prop('hose_rolls',-h+.32,0,4.6,R);q.box(-h+.3,4.6,.2,.64,1.3);prop('buckets_sand',-h+.075,0,2.4,R);prop('buckets_sand',ex,0,D-.075);for(const i of [0,1,2])prop('extinguisher',ex+1.6+i*.35,1.1,D-.07)
 // Watch desk with the bell and the wireless.
 const tv=D-1.3,tx=h-1.35;prop('desk_teacher',tx,0,tv,0);q.box(tx,tv,.72,.36,.78);prop('wireless_set',tx-.4,.76,tv+.04);prop('phone_desk',tx+.4,.76,tv,PI);prop('newspaper',tx+.02,.76,tv-.1,PI,{k:.8});prop('chair_doctor',tx,0,D-.6,0);q.chair(tx-.1,tv-.85,PI);prop('bell_school',tx-1.05,1.9,D-.08);prop('almirah',.55,0,D-.32);q.box(.55,D-.3,.48,.26,1.95);prop('clock',tx,2.15,D-.075);word('WATCH ROOM  ·  DIAL 101',tx,D-.08,1.75,1.9,'#8f241c');q.frame(h-.07,1.75,5.6,.6,.45,2,1)
 for(const e of [-.25,.25])slab(-h+.42+e-.02,-h+.42+e+.02,.0,2.1,D-.5,D-.46,'pine:b98d5c');prop('jack_trolley',-h+.6,.012,1.0,R);prop('bucket',-h+.5,0,D-1.0,.4);prop('switches',h-.075,1.3,.75,-R)
 })
 q.serve(h-1.35,D-.62,D-2.3)
}
// ---- Lake Heritage Gallery: the valley in relief, boats, stones, cameras and pictures under lamps
export function gallery(r,w,dU,door){
 const {D,H}=r,h=r.W/2,cv=2.2,q=shell(r,w,dU,door,{wall:'e4ddd0',floor:'walnut:8a6548/1.1',timber:0x3a3330,skirt:'3a3330',lamps:[],k:.2}),{prop,slab,word,solid}=q
 const spot=(X,v,to,power=30,angle=58)=>{prop('downlight',X,H-.056,v);w.beam?.({at:[q.s*X,H-.09,v],to:[q.s*to[0],to[1],to[2]],power,angle,k:3100})}
 for(const [X,v] of [[0,D*.5],[h*.6,D*.3],[-h*.6,D*.7]])q.lamp(X,v,H-.3,.22)
 w.fine(r,()=>{
 // The relief stands in the middle; ropes keep elbows off the glass.
 const mv=D*.52;prop('relief_map',0,0,mv);q.box(0,mv,.93,.84,1.5);for(const e of [-1,1]){prop('rope_brass',-.7,0,mv+e*1.35);prop('rope_brass',e*1.45,0,mv-.7,R)}
 for(const e of [-1,1])for(const f of [-1,1])spot(e*.8,mv+f*.75,[0,.95,mv],34)
 // Cases along the left wall: boats, stones, cups of the yacht club, instruments.
 const cases=[[2.3,'boat_model',.95],[4.1,'stones',1],[5.9,'trophy',.8],[7.7,'microscope',.9]];for(const [v,n,k] of cases){if(v>D-1)continue;prop('case_show',-h+.36,0,v,R,{color:0x4a3a4a});q.box(-h+.36,v,.27,.46,1.5);prop(n,-h+.36,.868,v,R,{k});if(n==='trophy')prop('trophy_b',-h+.36,.868,v+.27,R,{k:.8});spot(-h+1.0,v,[-h+.36,1.0,v],20)}
 // Pictures: the back wall and the right one, each under a lamp.
 for(const [i,X] of [-4.2,-2.5,-.8,.9,2.6,4.3].entries()){if(abs(X)>h-.7)continue;q.frame(X,1.62,D-.07,1.05,.8,[0,2,3,1,10,11][i]);prop('light_picture',X,2.16,D-.072);spot(X,D-1.0,[X,1.5,D],24)}
 for(const [i,v] of [3.6,5.2,6.8].entries()){if(v>D-1.4)continue;q.frame(h-.07,1.62,v,.95,.72,[7,4,5][i],1);prop('light_picture',h-.072,2.12,v,-R);spot(h-1.0,v,[h,1.5,v],24)}
 prop('camera_plate',h-1.0,0,D-1.1,-2.4);q.box(h-1.0,D-1.1,.3,.3,1.35);prop('telescope_brass',-h+1.0,0,D-1.1,2.6);q.box(-h+1.0,D-1.1,.3,.3,1.35)
 for(const X of [-2.6,2.6]){prop('bench_bed',X,0,mv+2.75);q.box(X,mv+2.75,.75,.24,.45);q.sit(X,mv+2.75,PI)}
 // Ticket desk just inside, books and cards to take home.
 const dx=-.6;q.counter(dx-1.2,2,cv,0x5a4634);prop('till',dx-.3,1.092,cv,PI);prop('book_stack',dx+.7,1.092,cv,.3);prop('photo_2',dx+.35,1.1,cv,0,{k:.5});prop('bell_brass',dx+.05,1.092,cv-.1);word('LAKE HERITAGE GALLERY',dx,cv+.36,2.3,2.4,'#3a3330');prop('chair_doctor',dx,0,cv+.8,0);prop('plant_olive',h-.55,0,2.4);prop('switches',h-.075,1.3,.95,-R);prop('extinguisher',h-.07,1.35,1.5,-R);prop('sculpture_ring',h-.55,0,D-2.9,-R,{k:1.2})
 })
 q.serve(-.6,cv+.72,cv-.85)
}
// ---- Lakeview Motors: two cars on lit discs, a two-wheeler rail, a desk where papers are signed
export function showroom(r,w,dU,door){
 const {D,H}=r,h=r.W/2,q=shell(r,w,dU,door,{wall:'e9e8e3',floor:'marble:c4c4be/.6',timber:0x26282b,skirt:'26282b',lamps:[[h*.45,2.4],[-h*.45,2.4],[0,5.2],[h*.45,D-2.3],[-h*.45,D-2.3]],k:.3}),{prop,slab,word,solid}=q
 const show=[['kingfisher',0x12627e,-h*.5,3.1,.5],['ridge',0x4c5a34,h*.36,5.5,-.65]]
 for(const [m,c,X,v,t] of show){const [x,z]=q.at(X,v);w.display?.(m,c,x,r.y+.112,z,r.f.ang+q.s*t+PI);q.box(X,v,1.15,1.7,1.5)}
 for(const [i,[m,c]] of [['cruiser',0x4a0f14],['racer',0xa8161a],['scooter',0xe9e7de]].entries()){const X=-h+1.0+i*1.05,v=D-1.3,[x,z]=q.at(X,v);w.display?.(m,c,x,r.y+.012,z,r.f.ang+PI+q.s*.35);q.box(X,v,.36,.85,1.1)}
 w.fine(r,()=>{
 for(const [,,X,v] of show){prop('disc_floor',X,.0,v,0,{k:[.93,1,.93]});for(const e of [-1,1]){prop('downlight',X+e*1.1,H-.056,v);w.beam?.({at:[q.s*(X+e*1.1),H-.09,v],to:[q.s*X,.6,v],power:44,angle:70,k:4200})}}
 prop('stand_price',-h*.5+1.75,0,1.6,.3);prop('stand_price',h*.36-1.9,0,4.4,-.2);slab(-h+.3,-h+3.7,.012,.02,D-2.3,D-.25,'rug:4a4e52/1')
 const tv=D-1.7,tx=h-2.1;prop('desk_teacher',tx,0,tv,0);q.box(tx,tv,.72,.36,.78);prop('computer',tx-.35,.76,tv+.03,PI,{k:.9});prop('files_heap',tx+.4,.76,tv,.2,{k:.6});prop('keyrings',tx+.05,.76,tv-.05,PI);prop('chair_doctor',tx,0,D-.85,0);for(const e of [-.42,.42])q.chair(tx+e,tv-.85,PI,'chair_cafe')
 prop('sofa_low',h-.62,0,4.6,-R);q.box(h-.62,4.6,.5,1.35,.72);for(const v of [3.8,5.3])q.sit(h-.8,v,-R);prop('table_low',h-.5,.012,6.4,0,{k:[.55,.95,.6]});q.box(h-.5,6.4,.32,.24,.42);prop('newspaper',h-.55,.4,6.4,.3);prop('cup',h-.36,.4,6.5)
 word('LAKEVIEW MOTORS',tx,D-.08,2.2,2.2,'#26282b');word('HIRE  ·  BUY  ·  EXCHANGE',-h+2.05,D-.08,2.2,2.6,'#7a2f2c');for(const [i,n] of [0,2].entries())q.frame(tx-.75+i*1.5,1.55,D-.07,.8,.6,n);prop('almirah',.2,0,D-.32,0,{color:0x9aa3a6});q.box(.2,D-.3,.48,.26,1.95);prop('tyre',h-.42,.2,D-.45,0,{});prop('tyre',h-.42,.0,D-.45);prop('tyre',h-.42,.39,D-.45);q.box(h-.42,D-.45,.34,.34,.6);prop('plant_palm',-h+.55,0,.8,.4,{k:1.05});prop('plant_olive',.55,0,D-1.1);prop('extinguisher',h-.07,1.35,2.4,-R);prop('switches',h-.075,1.3,.85,-R)
 })
 q.serve(h-2.1,D-.85,D-3.1)
}
