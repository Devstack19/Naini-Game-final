// Two rooms furnished as places to stay in: the hall of Willow Cafe and the lobby and bedroom of Hotel Mall Crescent.
// `r` is a room cut by shops.js. u runs along the front wall, v into the building.
const {sin,cos,min,max,abs,PI}=Math
// Pieces shared by both. `put` takes room coordinates and heights above the floor.
export function kit(r,w,base=()=>0){
 const {f,u:U,y:Y}=r,{stamp,cyl,sphere,pine,oak}=w
 const put=(u,y,v,W,H,D,c,g,turn=0,tilt)=>{const [x,z]=f.out(U+u,v);stamp(x,Y+base(v)+y,z,W,H,D,w.bright(c),f.ang+turn,g,tilt)}
 const solid=(u0,u1,v0,v1,h)=>w.solid([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>f.out(U+u,v)),h)
 // Turned pieces: local x and z are swung by `t` before they are placed.
 const turned=(u,v,t)=>(x,y,z,W,H,D,c,g,tilt)=>put(u+x*cos(t)+z*sin(t),y,v+x*sin(t)-z*cos(t),W,H,D,c,g,t,tilt)
 // A modelled thing. Its front looks to the street at t=0, to +u at PI/2, to the back of the room at PI. The headless checks have no models.
 const prop=w.prop?(name,u,y,v,t=0,o)=>{const [x,z]=f.out(U+u,v);w.prop(name,x,Y+base(v)+y,z,f.ang+t,o)}:()=>{}
 // A board or wall between two corners, covered with a real surface.
 const slab=w.slab?(u0,u1,y0,y1,v0,v1,mat)=>{const [x,z]=f.out(U+(u0+u1)/2,(v0+v1)/2);w.slab(x,Y+base((v0+v1)/2)+(y0+y1)/2,z,abs(u1-u0),y1-y0,abs(v1-v0),f.ang,mat)}:()=>{}
 const chair=(u,v,t,name='chair_wood',color)=>prop(name,u,0,v,t,{color})
 const table=(u,v,R=.42)=>{prop('table_round',u,0,v,0,{k:[R/.42,1,R/.42]});solid(u-R*.7,u+R*.7,v-R*.7,v+R*.7,.75)}
 const cup=(u,y,v,t=u*9+v*5)=>prop('cup',u,y,v,t)
 const plate=(u,y,v,food)=>{prop('plate',u,y,v);if(food)prop(food,u,y+.012,v,u*7)}
 const plant=(u,v,k=1)=>prop(k>1.05?'plant_palm':'plant_rubber',u,0,v,u*3+v,{k:k>1.05?k*.85:k})
 const pendant=(u,v,H,color)=>prop('pendant',u,H,v,0,{color})
 // A picture: print number n in a frame W by H. side is the wall it hangs on, 0 for the back.
 const frame=(u,y,v,W,H,n=0,side=0)=>{const t=side?-side*PI/2:0,o=.012;prop('picture',u-side*.002,y,v-(side?0:.002),t,{k:[W/.84,H/.64,1]});prop('print_'+n,u-side*o,y,v-(side?0:o),t,{k:[W*.86,H*.82,1]})}
 const print=(n,u,y,v,W,H,side=0)=>prop('print_'+n,u-side*.006,y,v-(side?0:.006),side?-side*PI/2:0,{k:[W,H,1]})
 const boards=(v0,v1,W,c='8f6a46',y=.006)=>{const n=Math.round((v1-v0)/.15);for(let i=0;i<n;i++){const q=(v1-v0)/n,k=(i*7%5-2)*.035+1,t=[16,8,0].map(e=>Math.round(min(255,(parseInt(c,16)>>e&255)*k)).toString(16).padStart(2,'0')).join(''),cut=((i*.37)%1-.5)*W*.7;slab(-W/2,cut-.002,-.02,y+.008,v0+i*q,v0+(i+1)*q-.004,'teak:'+t+'/1.1');slab(cut+.002,W/2,-.02,y+.008,v0+i*q,v0+(i+1)*q-.004,'teak:'+t+'/1.1')}}
 // Plaster over the flat walls, a skirting and a tiled or boarded floor are laid by `lining`.
 const lining=(u0,u1,v0,v1,H,wall,skirt='5b4030')=>{const e=.004;slab(u0,u1,0,H,v1-e*2,v1-e,'plain:'+wall+'/1.4');for(const [u,s] of [[u0,1],[u1,-1]]){slab(u+s*e,u+s*e*2,0,H,v0,v1,'plain:'+wall+'/1.4');if(skirt)slab(u+s*e,u+s*.022,0,.11,v0,v1,'teak:'+skirt)}if(skirt)slab(u0,u1,0,.11,v1-.022,v1-e,'teak:'+skirt);slab(u0,u1,H-.056,H-.044,v0,v1,'plain:e6e0d2/1.5')}
 return {put,solid,chair,table,cup,plate,plant,pendant,frame,print,boards,turned,prop,slab,lining}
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
 const {W,D,H}=r,k=kit(r,w),{put,solid,chair,table,cup,plate,plant,pendant,frame,print,boards,prop,slab,lining}=k,far=-Math.sign(dU),{lo,hi}=face(r,k,w,door,dU,0x2c4a40)
 boards(.24,D-.05,W-.12,'8f6a46');lining(-W/2+.06,W/2-.06,.24,D-.06,H,'d8c9a6',null);r.seats=[]
 const seat=(u,v,t)=>{const [x,z]=r.f.out(r.u+u,v);r.seats.push({x,z,a:-r.f.ang-t+PI,y:r.y})}
 // Tongue-and-groove wainscot under a rail, and beams overhead.
 for(const e of [-1,1]){const n=Math.round((D-.3)/.14);for(let i=0;i<n;i++)slab(e*(W/2-.068),e*(W/2-.09),.1,1,.24+i*(D-.3)/n+.003,.24+(i+1)*(D-.3)/n-.003,'enamel:3c5a4e/3');slab(e*(W/2-.068),e*(W/2-.12),1,1.04,.24,D-.06,'teak:5b4030');slab(e*(W/2-.068),e*(W/2-.1),0,.12,.24,D-.06,'teak:5b4030')}
 for(let i=1;i<D/1.9;i++)slab(-W/2+.06,W/2-.06,H-.2,H-.02,i*1.9-.065,i*1.9+.065,'teak:5b4030')
 // Counter along the back: till, cake case, espresso machine, grinder, sink, and the board behind it.
 const cv=D-1.75,cw=W*.62,cu=-far*(W/2-cw/2-.06),cn=Math.round(cw/.6);for(let i=0;i<cn;i++)prop('counter_unit',cu-cw/2+(i+.5)*cw/cn,0,cv-.02,0,{k:[cw/cn/.6,1.01,1.1],color:0x46675a});prop('counter_top',cu,1.02,cv,0,{k:[cw+.08,1.2,1.1],color:0xc09a68});solid(cu-cw/2,cu+cw/2,cv-.32,cv+.32,1.04)
 prop('till',cu-.1,1.04,cv+.03,PI);prop('printer_bill',cu-far*.38,1.04,cv+.05,PI);prop('menu',cu+far*.3,1.04,cv-.18)
 {const u=cu+far*1.5;prop('case_glass',u,1.04,cv,0);for(const [i,n] of ['cakewhole','cake','cake_b','sandwich','cake'].entries())i?plate(u-.24+i*.16,1.075,cv+(i%2?.09:-.09),n):prop(n,u-.37,1.075,cv+.02);for(let i=0;i<4;i++)plate(u-.36+i*.24,1.275,cv+.04,['bun','sandwich','cake_b','bun'][i])}
 {const u=cu-far*1.35;prop('espresso',u,1.04,cv+.03);prop('grinder',u-far*.56,1.04,cv+.04);for(const a of [-.17,.17])cup(u+a,1.115,cv-.13);for(let i=0;i<5;i++)prop('cup',u-.26+i*.13,1.505,cv+.06,i)}
 {const n=Math.max(3,Math.round(cw/.55));for(let i=0;i<n;i++)prop(i%3===1?'drawers_base':'unit_base',cu-cw/2+(i+.5)*cw/n,0,D-.33,0,{k:[cw/n/.55,1.06,.85],color:0x57473a});prop('worktop',cu,.885,D-.32,0,{k:[cw,1,.86]});prop('sink',cu+far*.6,.9,D-.32,0,{k:.86});prop('dishrack',cu+far*1.25,.9,D-.3);prop('kettle',cu-far*.5,.9,D-.3);for(let i=0;i<3;i++)prop('canister',cu-far*(.8+i*.16),.9,D-.24)}
 slab(cu-cw/2,cu+cw/2,.9,1.36,D-.075,D-.066,'tile:dfe4dc')
 for(const y of [1.45,2.2])slab(cu+far*1.7-cw*.21,cu+far*1.7+cw*.21,y-.018,y+.018,D-.33,D-.07,'teak:6b472f');for(let i=0;i<8;i++){prop(i%4===3?'glass_tea':'cup',cu+far*1.7-1.05+i*.3,1.47,D-.2,i*2);prop(['jar','canister','bottle_syrup','jar'][i%4],cu+far*1.7-1.05+i*.3,2.22,D-.2,0,i%4===1?undefined:{k:1.15})}
 for(const [t,y] of [['FILTER COFFEE  ₹60   ·   HOT CHOCOLATE  ₹110',2.28],['CHAI  ₹30   ·   MASALA NOODLES  ₹80',1.98],['APPLE CAKE  ₹90   ·   GRILLED SANDWICH  ₹120',1.68]]){const [x,z]=r.f.out(r.u+cu-far*1.2,D-.09);w.sign(t,x,z,r.f.ang,'#1d2523',2.1,r.y+y)}
 r.keeper=r.f.out(r.u+cu,D-1.05);r.front=r.f.out(r.u+cu,cv-.8);r.work=Object.fromEntries([['machine',-1.35],['hatch',0],['case',1.5]].map(([k,e])=>{const [x,z]=r.f.out(r.u+cu+far*e,cv-.8);return [k,{x,z}]}))
 // Window table for two, then tables down the hall and a bench along the far wall.
 const spots=[[far*(W/2-1.5),1.65],[far*(W/2-3.9),1.65],[far*(W/2-1.15),4.05],[far*(W/2-1.15),6.2],[-far*(W/2-1.1),4.6]]
 for(const [i,[u,v]] of spots.entries()){
  if(v>cv-1.1||abs(u-dU)<1.35&&v<3)continue
  const across=i>1&&i<4;table(u,v);cup(u-.15,.742,v-.12);cup(u+.16,.742,v+.1);prop('vase',u,.742,v,i);prop('menu',u+.2,.742,v-.2,.4);if(i%2)plate(u-.02,.742,v+.24,'cake_b')
  if(across){chair(u-far*.72,v,far*PI/2,'chair_cafe');seat(u-far*.72,v,-far*PI/2)}else for(const e of [-1,1]){chair(u+e*.72,v,-e*PI/2,'chair_cafe');seat(u+e*.72,v,e*PI/2)}
  pendant(u,v,H-.02)
 }
 {const u=far*(W/2-.32);slab(u-.25,u+.25,.02,.4,3.15,7.05,'teak:5b4030');for(let i=0;i<4;i++){slab(u-.27,u+.25,.4,.5,3.17+i*.975,3.15+(i+1)*.975-.02,'leather:8a3c2e');slab(far*(W/2-.08),far*(W/2-.17),.55,1.0,3.17+i*.975,3.15+(i+1)*.975-.02,'leather:8a3c2e');if(i%2===0)prop('cushion',u+far*.05,.66,3.62+i*.98,-far*PI/2,{rx:1.1})}solid(u-.25,u+.25,3.15,7.05,.5)
  for(let i=0;i<4;i++)frame(far*(W/2-.075),1.72,3.6+i*1,.62,.5,[0,10,2,11][i],far)}
 // Reading corner, plants, coat hooks by the door.
 {const u=-far*(W/2-.24),t=far*PI/2;prop('bookcase',u,0,6.7,t);for(let j=0;j<4;j++)for(let i=0;i<3;i++)prop(i===1&&j%2?'book_stack':'books',u,[.064,.454,.834,1.214][j],6.2+i*.5,t);solid(-far*(W/2-.42)-.2,-far*(W/2-.42)+.4,5.95,7.45,2)}
 plant(lo+.45,.75,1.1);plant(far*(W/2-.5),2.85,1.2);prop('money_plant',-far*(W/2-1.2),1.95,D-.2);{const t=-Math.sign(dU)*PI/2,u=Math.sign(dU)*(W/2-.1);slab(Math.sign(dU)*(W/2-.07),Math.sign(dU)*(W/2-.09),1.71,1.79,1.9,3.2,'teak:5b4030');prop('coat',u,1.75,2.25,t);prop('umbrella',Math.sign(dU)*(W/2-.14),0,2.95,t,{rz:.1});prop('switches',u+Math.sign(dU)*.02,1.3,1.6,t)}
 prop('clock',cu+far*(cw/2+.5),2.1,D-.07);void hi;r.table=r.f.out(r.u+spots[0][0]-.72,spots[0][1]);r.across=r.f.out(r.u+spots[0][0]+.72,spots[0][1]);r.lamps=[[0,2],[0,5.4]].map(([u,v])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+H-.5,z]});for(const l of r.lamps)w.lamp(...l,.4)
}
// Reception and lounge at street level. Five steps lead up to the lake room at the back, with its own bathroom.
export const RISE=.9
export function hotel(r,w,dU,door){
 const {W,D,H}=r,far=-Math.sign(dU),wallV=5.2,top=7,su=-far*(W/2-.85)
 // Height of the floor: the stair runs from v=wallV-.2 to v=top against the door-side wall, the bedroom lies behind.
 r.level=(u,v)=>{const x=u-r.u;if(v<wallV)return 0;if(abs(x-su)<.8)return RISE*min(1,max(0,(v-wallV)/(top-wallV)));return RISE};r.ceil=(u,v)=>v<wallV?0:RISE
 const k=kit(r,w),{put,solid,chair,cup,plant,pendant,frame,boards,prop,slab}=k,b=kit(r,w,()=>RISE)
 face(r,k,w,door,dU,0x5a3d2a);k.lining(-W/2+.06,W/2-.06,.24,wallV-.06,H,'e6d9c2','4b3324');slab(-W/2+.06,W/2-.06,-.02,.012,.12,wallV,'botticino:e9dcc8/1');void boards
 const beam=o=>w.beam?.(o),P=H-.16,plate=(a,b_,c,d)=>slab(min(a,b_),max(a,b_),P,P+.012,c,d,'plain:ece3d6/1.7'),spot=(u,v,to,power=26,y=0)=>{const q=y?H-.06:P;(y?b:k).prop('downlight',u,q,v);beam({at:[u,y+q-.03,v],to:[to[0],y+to[1],to[2]],power,angle:62,k:2900})}
 // A lowered ceiling with an oval of hidden light over the sofas.
 prop('cove_oval',0,H,2.6);plate(-W/2+.06,-1.8,.2,wallV-.06);plate(1.8,W/2-.06,.2,wallV-.06);plate(-1.8,1.8,.2,.8);plate(-1.8,1.8,4.4,wallV-.06)
 prop('rug_maze',0,.012,1.85,0,{k:[1,1,.95]})
 // Desk of fluted walnut under a marble top, with a bell, a ledger, a lamp and the key rack behind.
 const cu=far*(W/2-1.7),cv=4.0;slab(cu-1.3,cu+1.3,.06,1.03,cv-.24,cv+.26,'walnut:6e4a32/1.1');slab(cu-1.26,cu+1.26,0,.06,cv-.2,cv+.2,'steel:26282b/1.2');for(const i of [-1,0,1])prop('panel_walnut',cu+i*.866,.06,cv-.24,0,{k:[.866,.37,1]});slab(cu-1.3,cu+1.3,1.03,1.045,cv-.27,cv-.25,'glow:ffd9a0/2');slab(cu-1.36,cu+1.36,1.045,1.085,cv-.36,cv+.32,'calacatta:efeae4/1.1');solid(cu-1.35,cu+1.35,cv-.34,cv+.34,1.1)
 prop('computer',cu-.65,1.085,cv+.05,PI);prop('book_lux',cu-.02,1.085,cv-.04,.2,{k:.8});prop('bell_brass',cu+.42,1.085,cv-.14);prop('lamp_table_lux',cu+1.05,1.085,cv,0,{k:.9});prop('menu',cu+.72,1.085,cv-.12);prop('vase_pampas',cu-1.12,1.085,cv,0,{k:.7})
 slab(cu-1.15,cu+1.15,1.15,2.15,wallV-.13,wallV-.08,'walnut:4b3324/1.1');slab(cu-1.15,cu+1.15,2.16,2.18,wallV-.12,wallV-.09,'glow:ffd9a0/2');for(let i=0;i<3;i++)for(let j=0;j<7;j++){put(cu-.9+j*.3,2-i*.3,wallV-.14,.012,.05,.03,0xd2a94a);if((i*3+j)%4)put(cu-.9+j*.3,1.92-i*.3,wallV-.15,.05,.1,.012,0x9d2f2b)}
 prop('panel_onyx',far*.92,0,wallV-.085,0,{k:[1,1,1]});for(const u of [-.1,-1.1,-2.1])prop('panel_walnut',far*u,0,wallV-.075,0,{k:[1,P/2.62,1]});prop('clock',-far*.6,1.95,wallV-.13)
 r.keeper=r.f.out(r.u+cu,4.62);r.front=r.f.out(r.u+cu,cv-.85)
 // Lounge: a deep sofa, two round chairs, a pebble of marble, art and trees in pots.
 const lu=0;prop('sofa_lux',lu,0,.86,PI);solid(lu-1.36,lu+1.36,.36,1.36,.75);prop('cushion_b',lu-1.0,.68,.74,PI,{rx:-1.25});prop('cushion_a',lu+1.0,.68,.74,PI,{rx:-1.2,color:0x7a4b3a});for(const e of [-1,1]){prop('chair_boucle',lu+e*1.62,.012,1.95,-e*(PI/2-.15));solid(lu+e*1.62-.40,lu+e*1.62+.40,1.55,2.35,.7)}
 prop('table_marble',lu,.024,1.95);prop('tray_brass',lu-.25,.432,1.95,.3,{k:.8});prop('book_lux',lu+.3,.432,2.0,.5,{k:.75});cup(lu+.05,.432,1.77);solid(lu-.72,lu+.72,1.6,2.3,.42)
 prop('art_ridges',far*(W/2-.075),1.6,1.75,-far*PI/2);prop('light_picture',far*(W/2-.075),2.32,1.75,-far*PI/2);prop('plant_olive',far*(W/2-.5),0,.85,1.1);prop('plant_olive',su+far*1.15,0,wallV-.5,.3,{k:.95});prop('switches',-far*(W/2-.07),1.3,2.2,far*PI/2)
 for(const [u,v,to] of [[cu-.7,4.2,[cu-.7,1,4.0]],[cu+.7,4.2,[cu+.7,1,4.0]],[far*3.6,1.75,[far*W/2,1.5,1.75]],[-far*3.2,1.6,[-far*3.2,0,1.6]],[-far*1.1,4.75,[-far*1.1,1.2,wallV]],[-far*3.4,4.4,[-far*3.4,0,4.4]],[far*.9,.5,[far*.9,0,.6]]])spot(u,v,to)
 // The wall between, open where the stair goes up, and the raised floor behind it.
 {const a=su+far*.82,z=far*(W/2-.06),c=(a+z)/2,L=abs(z-a);put(c,(H+RISE)/2,wallV,L,H+RISE,.12,0xe9dfca);solid(min(a,z),max(a,z),wallV-.08,wallV+.08,9);put(su,H+RISE/2-.08,wallV,1.7,RISE+.12,.12,0xe9dfca);slab(a,z,0,H,wallV-.07,wallV-.062,'plain:e2d2ae/1.4');b.slab(a,z,0,H,wallV+.062,wallV+.07,'plain:e6dcc4/1.4');slab(a,z,0,.11,wallV-.085,wallV-.062,'teak:5a3d2a');slab(a-far*.03,a+far*.03,0,H,wallV-.09,wallV+.09,'teak:5a3d2a')}
 for(let i=0;i<5;i++){const v0=wallV+i*(top-wallV)/5,v1=v0+(top-wallV)/5,y=RISE*(i+1)/5;put(su,y-.45-.02,(v0+v1)/2,1.6,.9,(top-wallV)/5+.01,0x8a5f3d);slab(su-.8,su+.8,y-.04,y,v0-.03,v1+.005,'teak:9a6a42');slab(su-.8,su+.8,y-RISE/5,y-.04,v0-.012,v0-.002,'teak:6b452c')}
 for(let i=0;i<=5;i++)slab(su+far*.8,su+far*.84,RISE*i/5,.96+RISE*i/5,wallV+i*(top-wallV)/5-.02,wallV+i*(top-wallV)/5+.02,'teak:4a3022');put(su+far*.82,.98+RISE/2,(wallV+top)/2,.06,.06,(top-wallV)*1.12,0x6b472f,undefined,0,Math.atan2(RISE,top-wallV));solid(su+far*.8,su+far*.86,wallV,top,1.2)
 put(far*.8,RISE-.12,(wallV+D)/2,W-1.6,.2,D-wallV,0x7a4f34);put(-far*(W/2-.8),RISE-.12,(top+D)/2,1.6,.2,D-top,0x7a4f34)
 {const n=Math.round((D-wallV-.1)/.15);for(let i=0;i<n;i++){const v0=wallV+.05+i*.15,m=v0<top;b.slab(m?-far*(W/2-1.67):-far*(W/2-.07),far*(W/2-.07),-.02,.012,v0,v0+.146,'walnut:'+['8a6548','7d5a40','946e50'][i*5%3]+'/1.1')}}
 for(const e of [-1,1])b.slab(e*(W/2-.064),e*(W/2-.068),0,H,wallV+.06,D-.06,'plain:e6dcc4/1.4');b.slab(-W/2+.06,W/2-.06,0,H,D-.07,D-.064,'plain:e6dcc4/1.4');b.slab(-W/2+.06,W/2-.06,0,.11,D-.09,D-.07,'teak:5a3d2a');b.slab(-W/2+.06,W/2-.06,H-.056,H-.044,wallV,D-.06,'plain:ece3d6/1.6')
 // Bathroom in the far corner: tiled, with basin, mirror, commode and shower.
 const bu=far*(W/2-1.05),bv=D-1.05,dw=1.05;b.slab(bu-1,bu+1,0,.018,bv-1,bv+1,'calacatta:efeae4/1.1');for(const [u0,u1,v0,v1] of [[bu+far*.97,bu+far*.985,D-2.04,D-.07],[bu-.98,bu+.98,D-.085,D-.07],[bu-far*.98,bu-far*.99,D-2.04,D-.07]])b.slab(u0,u1,0,H-.06,v0,v1,'calacatta:efeae4/1.1')
 b.slab(bu-far*1.0,bu-far*1.07,0,H,bv-.83,bv+1.0,'plain:e6dcc4/1.4');solid(bu-far*1.03-.05,bu-far*1.03+.05,D-2-.02,D,9);b.slab(bu+far*(dw/2)-(2.05-dw)/2,bu+far*(dw/2)+(2.05-dw)/2,0,H,D-2.12,D-2.05,'plain:e6dcc4/1.4');solid(min(bu+far*(dw-1),bu+far*1.05),max(bu+far*(dw-1),bu+far*1.05),D-2.13,D-2.03,9)
 b.prop('vanity_lux',bu+far*.35,0,D-.086);b.prop('mirror_lux',bu+far*.35,1.62,D-.09);b.prop('toiletries',bu+far*.78,.86,D-.2,0,{k:.8});b.prop('commode_lux',bu-far*.62,0,D-.086);solid(bu+far*.35-.6,bu+far*.35+.6,D-.55,D,.9);solid(bu-far*.62-.22,bu-far*.62+.22,D-.66,D,.5)
 b.prop('shower_lux',bu+far*.47,.018,bv-.47,-far*PI/2);solid(min(bu-far*.02,bu+far*.97),max(bu-far*.02,bu+far*.97),bv-.95,bv+.02,2.1);b.prop('towels_rail',bu-far*.975,1.5,bv+.05,far*PI/2);b.prop('switches',bu+far*.7,1.25,D-2.125)
 // Bed under a padded wall between fluted walnut, wide wardrobe, television over a stone ledge, a wing chair.
 const eu=-far*.7;b.prop('bed_lux',eu,.012,D-1.24);solid(eu-1.0,eu+1.0,D-2.42,D,.62);for(const i of [-1,0,1])b.prop('panel_linen',eu+i,0,D-.07);for(const i of [-1,1])b.prop('panel_walnut',eu+i*1.98,0,D-.07,0,{k:[.96,1,1]})
 for(const e of [-1,1]){const u=eu+e*1.4;b.prop('night_lux',u,.012,D-.34);b.prop('light_wall',u,1.4,D-.145);beam({at:[u,RISE+1.45,D-.32],to:[u,RISE+1.4,D],power:7,angle:160,k:2850});if(e>0)b.prop('book_lux',u-.02,.486,D-.32,.3,{k:.7});else b.prop('tumbler',u+.1,.486,D-.42);solid(u-.29,u+.29,D-.58,D-.1,.5)}
 b.prop('rug_plain',eu,.012,D-2.35,PI/2,{k:[.72,1,.95],color:0x9a8c78});b.prop('slippers',eu+far*1.25,.03,D-1.5,PI+.2);b.prop('ac_split',eu,2.3,D-.14)
 {const u=far*(W/2-.37),v=wallV+1.02;b.prop('wardrobe_lux',u,0,v,-far*PI/2);solid(u-.32,u+.32,v-.92,v+.92,2)}
 {const u=far*(W/2-2.75);b.prop('tv_lux',u,1.35,wallV+.072,PI,{k:.86});b.prop('console_tv',u,0,wallV+.072,PI,{k:[.72,1,1]});b.prop('vase_pampas',u-.75,.42,wallV+.28,0,{k:.75});b.prop('kettle',u+.7,.42,wallV+.26,1,{k:.8});b.prop('book_lux',u-.2,.42,wallV+.28,.2,{k:.8});solid(u-1.02,u+1.02,wallV+.06,wallV+.5,.45);r.tv={u,y:RISE+1.35,v:wallV+.072+.052,t:PI,w:1.38,h:.78}}
 b.prop('chair_wing',-far*1.75,.012,wallV+.72,PI+far*.5,{k:.86});solid(-far*1.75-.36,-far*1.75+.36,wallV+.36,wallV+1.08,.7);b.prop('art_aipan',-far*1.75,1.62,wallV+.072,PI,{k:.62})
 for(const [u,v,to] of [[eu-1.5,D-1.1,[eu-1.5,1.2,D]],[eu+1.5,D-1.1,[eu+1.5,1.2,D]],[eu,wallV+1.5,[eu,0,wallV+1.5]],[far*2.8,wallV+1.0,[far*W/2,1.1,wallV+1.0]],[bu,bv+.35,[bu,.8,D]],[bu+far*.3,bv-.45,[bu+far*.3,0,bv-.45]]])spot(u,v,to,24,RISE)
 b.prop('switches',su+far*1.0,1.25,D-.07);b.prop('fan_lux',eu,H-.05,D-2.6);r.bed=r.f.out(r.u+eu,D-2.8);r.upstairs=r.f.out(r.u+su,top+.4)
 r.lamps=[[0,2.6,0],[eu,D-2.4,RISE]].map(([u,v,y])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+y+H-.5,z]});for(const l of r.lamps)w.lamp(...l,.4)
}
// Kabir's workshop: open to the road, a car on stands with its wheel off, the bench along the back wall and tyres to the ceiling.
export function garage(r,w,dU,door){
 const {cyl,sphere,pine}=w,{W,D,H}=r,k=kit(r,w),{put,solid,turned,prop,slab,print}=k,s=Math.sign(dU)||1,steel=0x9fa6a8,dark=0x2b2f31
 for(const e of [-1,1]){put(e*(W/2-.1),H/2,.1,.2,H,.24,0x5e6361);solid(e*(W/2-.1)-.1,e*(W/2-.1)+.1,0,.22,9)}put(0,2.55,.1,W,.34,.24,0x3f5872)
 k.lining(-W/2+.06,W/2-.06,.24,D-.06,H,'b9b5a6',null);for(const e of [-1,1])slab(e*(W/2-.068),e*(W/2-.074),0,1.15,.24,D-.06,'enamel:4a6076/4');slab(-W/2+.07,W/2-.07,0,1.15,D-.078,D-.07,'enamel:4a6076/4')
 // Stained cement, a drain and yellow lines for the bay.
 slab(-W/2+.07,W/2-.07,-.02,.008,.1,D-.07,'granite:8a857b/1.6');for(let i=0;i<9;i++)put(-W*.38+w.chance(i,1,2)*W*.76,.011,.6+w.chance(i,2,3)*(D-1.6),.12+w.chance(i,3,1)*.22,.003,.1+w.chance(i,4,1)*.2,0x3a3632,cyl)
 const bay=-s*(W*.18);for(const e of [-1,1])put(bay+e*1.25,.012,D*.42,.07,.004,D*.68,0xd9a92e);put(0,.012,.42,W-.8,.004,.1,0x2f3233)
 // Bench: vice, a stripped carburettor, a radio, a charger, trays of nuts, a glass of tea.
 const bv=D-.42,bw=W-1.9,bu=-s*.72;prop('counter_top',bu,.86,bv,0,{k:[bw,1.9,1],color:0x7a5a3a});for(const e of [-1,0,1])slab(bu+e*(bw/2-.08)-.05,bu+e*(bw/2-.08)+.05,0,.83,bv-.28,bv+.28,'pine:6a5236');slab(bu-bw/2+.1,bu+bw/2-.1,.28,.32,bv-.25,bv+.25,'pine:7b6040');solid(bu-bw/2,bu+bw/2,bv-.35,D,.9)
 prop('vice',bu-bw/2+.4,.895,bv-.14);prop('toolbox',bu-.05,.895,bv+.08,.2);prop('newspaper',bu-.62,.897,bv-.06,.3);put(bu-.7,.95,bv-.05,.06,.1,.06,0xb0b5b4,cyl);put(bu-.62,.93,bv+.05,.045,.07,.045,0xb0b5b4,cyl);for(let i=0;i<10;i++)put(bu-.58+i%5*.045,.912,bv-.15+(i>4)*.07,.012,.018,.012,i%3?steel:0xb08d57,cyl)
 prop('radio',bu+.42,.895,bv+.12);prop('battery',bu+.85,.895,bv);prop('glass_tea',bu+1.16,.895,bv-.12);prop('battery',bu-bw/2+.95,.32,bv);for(let i=0;i<5;i++)prop('oil_can',bu+bw/2-.25-i*.2,.32,bv-.05,.1*(i%2),{color:[0xc9402f,0xd6a244,0x2f4b66,0x3f7f4a,0x9a9a92][i]})
 // Shadow boards: every tool has a place.
 prop('tools_wall',bu-1.15,1.72,D-.09);prop('tools_wall',bu+.12,1.72,D-.09,0);print(13,bu+1.05,1.95,D-.08,.46,.6)
 // Tyres: a rack over the counter side and a stack by the door.
 const tu=s*(W/2-.36);for(const y of [.98,1.72]){for(const e of [-.17,.17])slab(tu+e-.02,tu+e+.02,y-.36,y-.32,D-2.27,D-.33,'enamel:5e6a70');for(let i=0;i<8;i++)prop(i%4===2?'wheel_steel':'tyre',tu,y+.0,D-2.1+i*.215,0,{rx:PI/2})}for(const v of [D-2.25,D-.35])for(const e of [-.24,.24])slab(tu+e-.02,tu+e+.02,0,2.1,v-.02,v+.02,'enamel:5e6a70');solid(tu-.28,tu+.3,D-2.3,D,2.1)
 for(let i=0;i<4;i++)prop(i===3?'wheel_steel':'tyre',-s*(W/2-.5)+(i%2)*.02,i*.19,.75,i);solid(-s*(W/2-.5)-.3,-s*(W/2-.5)+.3,.45,1.05,.85)
 // The car being worked on: front end on stands, bonnet up, engine showing, one wheel off and lying beside it.
 {const p=turned(bay,D*.44,PI/2),c=0x7b3028,L=.34;p(0,.62+L*.3,0,1.45,.46,1.3,c);p(-.02,.86,0,1.1,.1,1.02,dark);p(-.05,.93,0,.5,.16,.46,0x6f7577);p(-.05,1.03,0,.42,.05,.34,0x9a3f2c);for(let i=0;i<4;i++)p(-.2+i*.1,1.06,.0,.022,.06,.022,0x1c1e20,cyl);p(.36,.94,.3,.24,.16,.18,0x22282c);p(.36,.94,-.3,.18,.2,.18,0xdfe6e4);p(-.42,.92,.34,.12,.12,.12,0xb0b5b4,cyl)
  p(.69,1.4,0,.04,.92,1.24,c,undefined,0);p(.67,1.4,0,.012,.8,1.1,0x4a2420);p(.5,1.15,.5,.015,.6,.015,steel,cyl)
  p(-.735,.72,0,.03,.16,.8,dark);for(const e of [-1,1]){p(-.74,.73,e*.52,.03,.09,.09,0xf0ead0,sphere);p(-.74,.5,e*.3,.03,.12,.6,0xa9aeae);for(const x of [-.55,.6])p(x,.2,e*.55,.05,.4,.05,0xc9402f,pine)}
  p(-.1,.36,.74,.05,.05,.12,steel,cyl,PI/2);p(-.1,.36,.69,.16,.02,.16,0x6f7577,cyl,PI/2);solid(bay-.72,bay+.72,D*.44-.78,D*.44+.8,1.1);prop('wheel_steel',bay+s*.98,.012,D*.44-.1,.4)}
 // Trolley jack, creeper board, compressor, oil drum with a hand pump, and a waste bin.
 prop('jack_trolley',bay-.1*s,.008,.8,PI);{const u=-s*(W/2-.42),v=D-1.25;prop('compressor',u,.008,v,0);solid(u-.25,u+.25,v-.4,v+.4,.85)
  prop('drum_oil',u,.008,v-.85,PI/2);solid(u-.28,u+.28,v-1.13,v-.57,.9)}
 // Fluids and filters on the shelf above the bench, a work light and a fan belt or two.
 slab(bu+bw/2-1.42,bu+bw/2-.08,1.535,1.565,D-.3,D-.08,'pine:8a6a46');for(let i=0;i<7;i++)prop(i%3===2?'pack_medicine':'oil_can',bu+bw/2-1.3+i*.18,1.565,D-.18,0,{color:[0xd6a244,0x2f6f8c,0xc9402f,0x3f7f4a][i%4]})
 for(let i=0;i<3;i++){put(bu+bw/2-1.2+i*.3,1.3,D-.09,.11,.012,.11,0x1a1c1d,cyl,0,PI/2);put(bu+bw/2-1.2+i*.3,1.3,D-.1,.09,.014,.09,0x4a6076,cyl,0,PI/2)}
 {const [x,z]=r.f.out(r.u-s*(W*.2),D-.07);w.sign('SERVICE  ·  BODYWORK  ·  TYRES  ·  BATTERIES',x,z,r.f.ang,'#22384c',3.2,r.y+2.47)}
 for(const v of [.3,.62])prop('batten',bay,H-.02,D*v,PI/2);prop('switches',s*(W/2-.075),1.35,1.1,-s*PI/2);r.keeper=r.f.out(r.u+s*1.1,D-1.25);r.front=r.f.out(r.u+s*1.1,1.45);r.lamps=[[bay,D*.45]].map(([u,v])=>{const [x,z]=r.f.out(r.u+u,v);return [x,r.y+H-.4,z]});for(const l of r.lamps)w.lamp(...l,.4);void door
}
