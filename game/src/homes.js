// The homes of Ayaan, Kabir, Meera and Arjun: a living room with a kitchen along one wall, a bedroom and a bathroom behind it.
// `flat` furnishes the rooms that shops.js cuts, `createHomes` runs the front door and the furniture that can be moved.
import {kit} from './interiors.js'
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math,TAU_=PI*2
export const LEAF=1.06
// What each of them owns, wears and has on the walls. Names of clothes go with the colour of the jacket, the thing one must own, and the figure when it is a different cut altogether.
export const WARDROBE={
 ayaan:[['Black T-shirt and jeans',null],['Leather jacket',null,,'hero_coat'],['Maroon T-shirt',0x6a2530],['Navy raincoat',0x24374f,,'hero_coat'],['Fitted hill jacket',0x33396e,'jacket','hero_coat'],['Gym vest',null,,'hero_vest']],
 meera:[['Rose kurta',null],['Teal kurta',0x1f6a68],['Mustard kurta',0xb0802a],['Indigo kurta',0x39427f],['Fitted hill jacket',0x33396e,'jacket']],
 arjun:[['Mountain jacket',null],['Black T-shirt and jeans',null,,'arjun_tee'],['Winter down jacket',null,,'arjun_down'],['Raincoat',null,,'arjun_rain'],['Fitted hill jacket',0x33396e,'jacket']],
 kabir:[['Work blues',null],['Brown leather jacket',0x5b3a28],['Grey fleece',0x6d7074],['Green sweater',0x35563f],['Fitted hill jacket',0x33396e,'jacket']],
}
// Light pieces that one person can carry. [along the front away from the door, into the room, turned]
export const PIECES={
 chair:{name:'chair',at:[.35,1.25,2.6],r:.25,h:.5},
 table:{name:'side table',at:[.55,2.75,0],r:.24,h:.6},
 plant:{name:'plant',at:[2.75,.62,0],r:.2,h:.7},
 lamp:{name:'floor lamp',at:[.35,3.55,0],r:.16,h:1.5},
}
export function flat(r,w,dU){
 const {W,D,H,store}=r,{cyl,sphere,pine}=w,k=kit(r,w),{put,solid,cup,plate,frame,print,boards,prop,slab}=k,s=Math.sign(dU)||1,far=-s,who=store.home,wall=+store.tint,plaster=[16,8,0].reduce((n,k)=>n|Math.round((wall>>k&255)*.84)<<k,0) // the street side gets daylight, not the lamp
 const P=D-2.75,B=W/2-1.75,steel=0xb4babb,wood={ayaan:0x7a5236,meera:0x8a5d38,kabir:0x5f4630,arjun:0x6e4a2c}[who],cloth={ayaan:0x2f4a5c,meera:0x8a3848,kabir:0x3f5a44,arjun:0x4a4f3a}[who],white=0xf1eee4,dark=0x26292b
 const at=(u,v)=>r.f.out(r.u+u,v),flush=(u0,u1,v0,v1,h)=>solid(min(u0,u1),max(u0,u1),v0,v1,h),word=(t,u,v,y,W,c,turn=0)=>{const [x,z]=at(u,v);w.sign(t,x,z,r.f.ang+turn,c,W,r.y+y)}
 r.side=s;r.lamps=[];const lamp=(u,v,y=H-.45,p=.25)=>{const [x,z]=at(u,v);r.lamps.push([x,r.y+y,z]);w.lamp(x,r.y+y,z,p)}
 // ---- street wall: a door on one side, a window with bars and curtains on the other
 {const a=dU-s*LEAF/2,b=dU+s*LEAF/2,wu=far*(W/2-1.75),ww=1.7,e0=wu-far*ww/2,e1=wu+far*ww/2,seg=(u0,u1,y0,y1)=>put((u0+u1)/2,(y0+y1)/2,.09,abs(u1-u0),y1-y0,.18,plaster)
  seg(b,s*W/2,0,H);seg(a,e0,0,H);seg(e1,far*W/2,0,H);seg(e0,e1,0,.92);seg(e0,e1,2.12,H);seg(a,b,2.08,H);flush(b,s*W/2,0,.2,9);flush(a,far*W/2,0,.2,9)
  for(const y of [.94,2.1])put(wu,y,.08,ww+.1,.07,.26,white);for(const i of [-1,0,1])put(wu+i*ww/2,1.52,.09,.06,1.16,.1,white);for(let i=0;i<9;i++)put(wu-ww/2+.1+i*.188,1.52,.015,.014,1.14,.014,0x394246,cyl)
  {const [x,z]=at(wu,.1);w.glass(x,r.y+1.52,z,ww,1.14,r.f.ang)}
  for(const e of [-1,1])prop('curtain_tied',wu+e*(ww/2-.1),.2,.3,PI,{k:[e*.95,1,1],color:cloth});prop('rod',wu,2.24,.3,0,{k:[ww+.6,1,1]});for(const e of [-1,1])prop('finial',wu+e*(ww/2+.3),2.24,.3,PI);prop('money_plant',wu-ww*.3,1.0,.2,PI,{k:.9})
  for(const u of [a,b])put(u,1.04,.09,.07,2.08,.24,wood);put(dU,2.1,.09,LEAF+.1,.08,.24,wood);put(dU,.012,.72,.86,.022,.5,0x6d5b42)
  word(store.sign,dU,-.03,2.34,.95,store.color)}
 w.fine(r,()=>{
// ---- floors, skirting, plaster and the walls between the rooms
 const hex=n=>n.toString(16).padStart(6,'0'),wash=hex(wall),timber=hex(wood),R=PI/2
 if(who==='kabir')slab(-W/2+.06,W/2-.06,-.02,.012,.2,D-.06,'granite:8f938a/1.3');else boards(.2,D-.05,W-.12,who==='meera'?'94683f':'7f5a3c')
 k.lining(-W/2+.06,W/2-.06,.19,D-.06,H,wash,timber)
 const partition=(u0,u1,y0,y1,v,skin=true)=>{slab(u0,u1,y0,y1,v-.05,v+.05,'plain:'+wash+'/1.4');if(skin&&y0===0){slab(u0,u1,0,.11,v-.068,v-.05,'teak:'+timber);slab(u0,u1,0,.11,v+.05,v+.068,'teak:'+timber)}},jamb=(u,y0,y1,v,c)=>slab(u-.03,u+.03,y0,y1,v-.075,v+.075,c)
 const g0=s*(B-1.05),g1=s*(B-.06) // the way through to the bedroom, beside the bathroom
 partition(far*W/2,g0,0,H,P);partition(g0,g1,2.04,H,P);for(const u of [g0,g1])jamb(u,0,2.07,P,'teak:'+timber);slab(g0,g1,2.01,2.07,P-.075,P+.075,'teak:'+timber)
 prop('curtain_bunch',g0+(g1-g0)*.17,.03,P-.1,0,{color:cloth});prop('rod',(g0+g1)/2,1.99,P-.1,0,{k:[abs(g1-g0)+.1,1,1]})
 const t0=s*(B+.2),t1=s*(B+.95);slab(s*B-.05,s*B+.05,0,H,P-.05,D-.06,'plain:'+wash+'/1.4');partition(s*(B),s*(B+.2),0,H,P);partition(t1,s*W/2,0,H,P);partition(t0,t1,2.04,H,P);for(const u of [t0,t1])jamb(u,0,2.05,P,'enamel:e9e6dc');slab(t0,t1,2.0,2.05,P-.07,P+.07,'enamel:e9e6dc')
 // ---- kitchen along the door side: units under a stone top, tiles, a hob on its cylinder, shelves of masala
 const ku=s*(W/2-.33),k0=1.75,k1=P-.42,km=(k0+k1)/2,kl=k1-k0,kn=Math.round(kl/.55),kt=-s*R,paintwork={ayaan:0x6b858f,meera:0xcdb98d,kabir:0x7e8074,arjun:0x55665a}[who]
 for(let i=0;i<kn;i++)prop(i%3===1?'drawers_base':'unit_base',ku,0,k0+(i+.5)*kl/kn,kt,{k:[kl/kn/.55,1.04,1],color:paintwork});prop('worktop',ku-s*.01,.862,km,kt,{k:[kl+.04,1.2,1]});slab(s*(W/2-.066),s*(W/2-.078),.88,1.58,k0-.02,k1+.02,'tile:'+{ayaan:'cfdcdc',meera:'eadfc6',kabir:'d6d8cc',arjun:'d9cdb4'}[who])
 {const v=k0+.62;prop('hob',ku,.88,v,kt);prop('pan_tea',ku+s*.02,.985,v-.16,kt+.7);prop(who==='meera'?'kadhai':'cooker',ku+s*.02,.985,v+.16,kt-.4,{k:who==='meera'?.6:.85})}
 {const v=k1-.42;prop('sink',ku-s*.0,.88,v,kt);prop('dishrack',ku,.88,v-.52,kt,{k:.9})}prop('board_veg',ku-s*.08,.88,k0+1.12,kt+.15);prop('canister',ku+s*.16,.88,k0+.14,0);prop('kettle',ku+s*.08,.88,k0+1.42,kt)
 for(const y of [1.72,2.12]){slab(s*(W/2-.07),s*(W/2-.29),y-.015,y+.015,k0,k1,'teak:'+timber);for(let i=0;i<Math.floor(kl/.17);i++){const v=k0+.12+i*.17,t=w.chance(i,y*3,r.u);if(y>2){prop(i%3===2?'tin_ghee':i%3?'canister':'thali',s*(W/2-.18),y+.015,v,kt+t,i%3?undefined:{k:.7})}else prop(i%5===3?'pouch_masala':i%5===4?'pack_tea':'jar',s*(W/2-.18),y+.015,v,kt)}}
 prop('rail_tools',s*(W/2-.08),1.5,k0+.62,kt,{k:[.9,.9,1]});prop('cylinder_gas',s*(W/2-.28),0,k0-.24,kt);if(P-.42-k0<2.9||who!=='kabir')prop('bucket',s*(W/2-.3),0,k0-.66,0,{k:.8,color:0xb5482f})
 flush(s*(W/2-.62),s*W/2,k0-.45,k1+.02,1);lamp(s*(W/2-1.2),km);prop('batten',s*(W/2-1.0),H-.02,km,R)
 // ---- living side: a divan along the wall, a low table, a cabinet with the television or its like, a rug
 const lu=far*(W/2-.46),lv=2.35,lt=-far*R;prop('divan',lu,0,lv,lt,{color:{ayaan:0x3f6a80,meera:0x9a4a5a,kabir:0x5a7a5c,arjun:0x7a5a34}[who]});flush(far*(W/2-.86),far*W/2,lv-.98,lv+.98,.5)
 prop(who==='meera'?'rug_a':'rug_b',far*(W/2-1.62),.014,lv);prop('table_low',far*(W/2-1.55),.014,lv);cup(far*(W/2-1.62),.424,lv-.22);prop('newspaper',far*(W/2-1.52),.424,lv+.16,.2);if(who==='meera')prop('vase',far*(W/2-1.5),.424,lv-.02);prop('slippers',far*(W/2-1.0),.02,lv+.72,lt+.3);flush(far*(W/2-1.8),far*(W/2-1.3),lv-.43,lv+.43,.4)
 for(let i=0;i<2;i++){const c=[(lu-far*.12),lv-.45+i*.9],[x,z]=at(...c);(r.seats||=[]).push({x,z,a:-r.f.ang+(far>0?-PI/2:PI/2),y:r.y})}
 // An old laptop on the low table, open towards the divan. It is a loose thing, so the light of the room does not know it.
 {const v=lv+.2,u=far*(W/2-1.47),[x,z]=at(u,v),[sx,sz]=at(lu-far*.12,v);r.laptop={x:sx-(sx-x)*.55,z:sz-(sz-z)*.55,r:.95,at:[x,r.y+.434,z],turn:r.f.ang+lt+PI,seat:{x:sx,z:sz,a:-r.f.ang+(far>0?-PI/2:PI/2),y:r.y},screen:{w:.306,h:.18,y:.115,z:.0066,base:[.026,-.119],tilt:-.30}}}
 {const u=far*1.5,v=P-.3;prop('cabinet_low',u,0,v,0);flush(u-.68,u+.68,v-.22,P,.66)
  if(who==='kabir'){prop('tv_old',u+.2,.65,v);r.tv={u:u+.15,y:.915,v:v-.178,t:0,w:.45,h:.33};prop('radio',u-.45,.65,v+.02);}
  else if(who==='arjun'){prop('camera',u-.45,.65,v-.06,.3);prop('radio',u+.42,.65,v+.02);prop('books',u-.02,.65,v+.03);prop('photo_10',u-.24,.65,v+.04,-.15,{k:1.2})}
  else if(who==='meera'){prop('camera',u-.45,.65,v-.06,.3);prop('books',u+.4,.65,v+.02);prop('photo_0',u-.12,.65,v+.04,-.15,{k:1.3});prop('candle_jar',u+.1,.65,v-.08)}
  else{for(const e of [-1,1])prop('speaker',u+e*.5,.65,v);prop('tv_flat',u,.65,v+.04,0,{k:.62});r.tv={u,y:.65+.365*.62,v:v+.04-.0185*.62,t:0,w:.573,h:.322}}}
 // ---- bathroom: tiles, basin, mirror, commode, a bucket and a mug
 const bu=s*(W/2-.87),tile={ayaan:'dfe8e6',meera:'e8e0d4',kabir:'d9dfd6',arjun:'cfd6d2'}[who];slab(s*(B+.05),s*(W/2-.06),-.02,.016,P+.05,D-.06,'tile:9fb0ae');for(const q of [[s*(W/2-.066),s*(W/2-.08),P+.05,D-.06],[s*(B+.05),s*(W/2-.06),D-.08,D-.066],[s*(B+.05),s*(B+.064),P+.05,D-.06]])slab(q[0],q[1],0,1.8,q[2],q[3],'tile:'+tile)
 prop('basin',bu+s*.35,0,D-.31);prop('mirror',bu+s*.35,1.5,D-.082);prop('toiletries',bu+s*.55,.86,D-.17,0,{k:.7});prop('commode',bu-s*.42,0,D-.4);flush(bu-s*.42-.2,bu-s*.42+.2,D-.7,D,.5);flush(bu+s*.35-.25,bu+s*.35+.25,D-.48,D,.9)
 prop('bucket',s*(W/2-.34),.016,P+.58,.6);prop('shower',s*(W/2-.08),0,P+.62,-s*R);prop('geyser',s*(W/2-.08),2.2,P+1.3,-s*R);prop('towel',s*(B+.065),0,P+1.4,s*R);lamp(bu,(P+D)/2,H-.4,.22);prop('bulkhead',bu,H-.02,(P+D)/2);prop('switches',s*(B+.12),1.25,P-.052)
 // ---- bedroom: bed along the back wall, wardrobe, steel trunk
 const eu=far*(W/2-1.12),ev=D-.7;prop({ayaan:'bed_single',meera:'bed_single_c',kabir:'bed_single_b',arjun:'bed_single_b'}[who],eu,0,ev,-far*R);flush(eu-1.03,eu+1.03,D-1.17,D,.6)
 const du=s*(B-.72);prop('wardrobe',du,0,D-.38,0,{k:[.96,.95,.95]});flush(du-.6,du+.6,D-.62,D,2)
 const tu=far*(W/2-.78);prop('trunk',tu,0,P+.32,PI,{color:{ayaan:0x3f5a6b,meera:0x6b3f58,kabir:0x47604f,arjun:0x5a4a34}[who]});flush(tu-.5,tu+.5,P+.05,P+.48,.5)
 lamp(eu-far*.7,P+1.3);prop('pendant',eu-far*.7,H-.02,P+1.3,0,{k:.9,color:{ayaan:0x2c5a4a,meera:0xc98a3a,kabir:0x6b7074,arjun:0xb4551f}[who]});prop('rug_c',eu,.014,P+1.0);prop('slippers',eu-far*.5,.03,P+1.1,PI-.3)
 lamp(far*1.2,1.9);prop('fan',far*1.2,H-.02,2.0,.4);prop('batten',0,H-.02,.75);prop('switches',g1+s*.0-far*-.14,1.25,P-.052);prop('switches',s*(W/2-.066),1.25,1.0,-s*R)
 // ---- what makes it theirs
 const side=far*(W/2-.066)
 if(who==='meera'){ // prints drying on a line, a tripod, pictures of the lake
  for(let i=0;i<6;i++){slab(far*.55+far*i*.36-.13,far*.55+far*i*.36+.13,1.79-.03*sin(i/5*PI),2.13-.03*sin(i/5*PI),P-.079,P-.071,'paper:f4f1e8');prop('print_'+[0,1,2,3,10,11][i],far*.55+far*i*.36,1.97-.03*sin(i/5*PI),P-.081,0,{k:[.22,.25,1]});put(far*.55+far*i*.36,2.15,P-.085,.014,.05,.012,0xb98d57)}put(far*1.45,2.16,P-.075,2.2,.006,.006,dark)
  frame(side,1.62,1.75,.7,.5,0,far);frame(side,1.62,2.6,.7,.5,2,far);frame(side,1.7,3.35,.42,.5,11,far)
  prop('tripod',far*(W/2-2.75),0,.72,.4);prop('camera',far*(W/2-2.75),1.24,.72,.4);flush(far*(W/2-2.95),far*(W/2-2.55),.5,.92,1.2)
  slab(tu-.45,tu+.45,1.335,1.365,P+.05,P+.32,'teak:'+timber);for(let i=0;i<2;i++)prop('books',tu-.24+i*.48,1.365,P+.18,PI);prop('photo_1',tu+.02,1.365,P+.14,PI,{k:.9})
 }else if(who==='kabir'){ // tyre, helmet, tool bag, the family portrait with a garland, a calendar
  prop('tyre',far*(W/2-.42),.0,.62);prop('helmet',far*(W/2-.42),.19,.62,PI*.8);prop('toolbox',s*.55,0,P-.3,.3);flush(s*.55-.24,s*.55+.24,P-.45,P-.05,.4)
  frame(side,1.7,lv,.62,.78,10,far);for(let i=0;i<15;i++){const t=i/14*2-1;put(side-far*.045,2.02-.42*(1-t*t),lv+t*.36,.026,.026,.026,i%2?0xf08a1c:0xf6b81e,sphere)}
  frame(side,1.65,lv+.95,.4,.5,1,far);print(14,far*.45,1.6,P-.052,.38,.52);prop('coat',far*2.0,1.75,P-.055)
  put(far*2.75,1.75,P-.06,.7,.34,.02,0x22384c);word('SHAH & SON  ·  1974',far*2.75,P-.075,1.75,.66,'#22384c')
 }else if(who==='arjun'){ // boots by the door, the helmet, ropes and a pack on pegs, the high ridges in frames, flags over the bed
  prop('helmet',far*(W/2-.42),.44,.62,PI*.8);prop('trunk',far*(W/2-.42),0,.62,0,{k:.62,color:0x5a4a34});flush(far*(W/2-.72),far*(W/2-.12),.42,.82,.6);prop('slippers',far*(W/2-.95),.02,.62,.2)
  frame(side,1.66,1.75,.78,.54,3,far);frame(side,1.66,2.62,.78,.54,10,far);frame(side,1.7,3.35,.42,.56,11,far)
  slab(far*1.5-.72,far*1.5+.72,1.86,1.90,P-.11,P-.05,'teak:'+timber);for(let i=0;i<5;i++)put(far*1.5+(i-2)*.32,1.83,P-.11,.022,.06,.07,0xb98d57,cyl)
  const coil=(u,y,c,R)=>{for(let k=0;k<3;k++)for(let i=0;i<22;i++){const a=i/22*TAU_;put(u+Math.sin(a)*R*(.62+k*.03),y-R*1.05+Math.cos(a)*R*1.15,P-.10-k*.018,.024,.024,.03,c,sphere)}put(u,y-.10,P-.12,.05,.10,.05,c)}
  coil(far*1.5-.64,1.80,0xc8402f,.17);coil(far*1.5-.32,1.80,0x2f6f9c,.15);prop('satchel_b',far*1.5+.02,1.30,P-.14,PI);prop('coat',far*1.5+.52,1.80,P-.055)
  prop('tripod',far*(W/2-2.75),0,.72,.4);flush(far*(W/2-2.95),far*(W/2-2.55),.5,.92,1.2);prop('bag_duffel',far*2.75,0,P-.34,.1);flush(far*2.75-.4,far*2.75+.4,P-.6,P-.05,.4)
  for(let i=0;i<11;i++){const t=i/10*2-1;slab(eu+t*.92-.065,eu+t*.92+.065,2.02+.12*t*t,2.17+.12*t*t,D-.082,D-.074,'plain:'+['2f5fa8','f0ece0','c23a2e','3f8a4a','e0b030'][i%5])}
 }else{ // guitar, posters for the lakeside evening, the week on a board, a flatmate's rolled mattress
  prop('guitar',far*(W/2-.3),0,.72,lt+.5,{rx:-.16});
  for(const [v,n] of [[1.75,12],[2.45,2],[3.15,15]])print(n,side,1.62,v,.5,.72,far)
  slab(far*1.5-.66,far*1.5+.66,1.35,2.09,P-.064,P-.05,'pine:b98d57');print(4,far*1.25,1.72,P-.064,.55,.68);print(5,far*1.82,1.78,P-.064,.36,.46)
  prop('trunk',far*2.75,0,P-.32,0,{k:.72,color:0x7f93a0});prop('cushion',far*2.75,.36,P-.3);flush(far*2.75-.4,far*2.75+.4,P-.6,P-.05,.5)
 }
 void white;void steel;void dark
 })
 // Where one stands to use things, and where the owner is found when somebody else is being played.
 const face=(u,v,a)=>{const [x,z]=at(u,v);return {x,z,a}}
 // The socket over the trunk by the bed, and where the telephone lies while it charges.
 {const t=far*(W/2-.78);r.cord={plug:at(t+far*.26,P+.052),phone:at(t+far*.05,P+.34)};const a=at(t,P),b=at(t,P+1);r.cord.ang=Math.atan2(b[0]-a[0],b[1]-a[1])}
 // Where one lies: the middle of the bed, looking at its foot.
 {const c=at(far*(W/2-1.12),D-.7),q=at(far*(W/2-2.12),D-.7);r.lie={x:c[0],z:c[1],a:Math.atan2(q[0]-c[0],c[1]-q[1]),lie:true}}
 r.spots={bed:face(far*(W/2-1.9),P+1.04),wardrobe:face(s*(B-.72),D-.95),trunk:face(far*(W/2-.62),P+1.04),stove:face(s*(W/2-.95),1.75+.62),light:face(s*(W/2-.85),1.5),basin:face(s*(W/2-.52),D-.80),shower:face(s*(W/2-.62),P+.62)}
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
  const r=h.r,{part,cube,sphere}=w,wood={ayaan:0x7a5236,meera:0x8a5d38,kabir:0x5f4630,arjun:0x6e4a2c}[h.id],whole=[[-r.W/2,0],[r.W/2,0],[r.W/2,r.D],[-r.W/2,r.D]].map(([u,v])=>r.f.out(r.u+u,v))
  for(const [id,P] of Object.entries(PIECES)){
   const g=w.group(),[name,o]={chair:['chair_wood',{a:PI,color:0xb0553f}],table:['table_round',{k:[.55,.8,.55]}],plant:['plant_rubber',{k:.75}],lamp:['lamp_floor',{}]}[id];w.piece?.(g,name,o.color,o)
   const e=w.area(whole,P.h);h.pieces.push({id,g,e,P,u:0,v:0,t:0})
  }
  {const q=r.laptop,g=q&&w.group();if(q){w.piece?.(g,'laptop');g.position.set(...q.at);g.rotation.y=q.turn}}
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
  shut(h){if(h.want){h.want=0;w.door()}},click(){w.door()},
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
   const walk=[r.spots.bed,r.spots.wardrobe,r.spots.trunk,r.spots.stove,r.spots.basin,{x:r.inside[0],z:r.inside[1]},...r.ways]
   held.ok=w.roomAt(x,z)===r&&v>.3&&!w.obstacle(x,z,p.P.r+.02)&&walk.every(q=>Math.hypot(q.x-x,q.z-z)>p.P.r+.45)
  }}
}
