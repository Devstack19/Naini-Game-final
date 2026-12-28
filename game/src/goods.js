// What stands on the shelves, counters and floors of the ordinary shops. One dresser per trade.
// The things themselves are models from blender/props-shop.blend and props-home.blend. No real product is copied. Prices on the boards come from missions.json.
import {kit} from './interiors.js'
const {sin,cos,min,max,abs,floor,round,PI}=Math
export const TRADES=['candles','sweets','wool','books','hotel','chemist','kirana','cafe','bakery','fruit','gifts']
export function stock(r,w,{side,door,bU,bW,dU}){
 const {store:s,W,D,H}=r,{cyl}=w,k=kit(r,w),{put,solid,chair,table,cup,plate,plant,frame,print,boards,turned,prop,slab,lining}=k,cv=D-1.55,cw=W-.14,e=-side,hall=s.kind==='cafe'||s.kind==='hotel',R=PI/2,hex=n=>(+n).toString(16).padStart(6,'0')
 let seed=0;const rnd=()=>w.chance(r.f.x+r.u+ ++seed*1.37,r.f.z-seed*.71,seed),pick=a=>a[floor(rnd()*a.length)]
 lining(-W/2+.06,W/2-.06,.2,D-.06,H,hex(s.tint),'5b4030')
 // A surface to stand things on: x runs along it from its left end as the customer sees it, z comes towards the customer.
 const on=(u,v,t,y,L)=>({L,at:(name,x,h,z,a=0,o)=>{x-=L/2;prop(name,u+x*cos(t)+z*sin(t),y+h,v+x*sin(t)-z*cos(t),t+a,o)}})
 const bays=round((W-.16)/1),bay=(W-.16)/bays,ft=-e*R,fv0=D*.17,fn=max(1,round(D*.5)),fw=D*.5/fn
 const back=[1.045,1.545,2.045].map(y=>on(0,D-.27,0,y,W-.3)),flank=[.55,1.05,1.55,2.05].map(y=>on(e*(W/2-.25),D*.42,ft,y,D*.48)),bench=on(bU,.32,0,.865,bW-.1),counter=on(0,cv,0,1.045,cw-1.1)
 // Fill a surface from one end to the other: [name, width, options] for each thing, made up as it goes.
 const fill=(q,make,gap=.025,from=.04,to=q.L-.04)=>{let x=from,i=0;while(x<to-.05){const [n,d,o={}]=make(i++);if(x+d>to+.03)break;q.at(n,x+d/2,o.y||0,o.z||0,o.a??(rnd()-.5)*.12,o);x+=d+gap}}
 const shelves=(color=0x7a5236)=>{for(let i=0;i<bays;i++)prop('shelf_bay',-W/2+.08+(i+.5)*bay,0,D-.26,0,{k:[bay,1,1],color})}
 const rack=()=>{for(let i=0;i<fn;i++)prop('rack_bay',e*(W/2-.25),0,fv0+(i+.5)*fw,ft,{k:[fw,1,1]});solid(e*(W/2-.2)-.18,e*(W/2-.2)+.18,D*.17,D*.67,2.2)}
 const tiles=c=>slab(-W/2+.06,W/2-.06,-.02,.012,.12,D-.06,'tile:'+c)
 const front=(c=0x72513a,top=0xb39468,stone)=>{const n=round(cw/.6);for(let i=0;i<n;i++)prop('counter_unit',-cw/2+(i+.5)*cw/n,0,cv-.02,0,{k:[cw/n/.6,1.01,1.08],color:c});prop(stone?'counter_stone':'counter_top',0,1.025,cv,0,{k:[cw+.06,1.2,1.02],color:stone?undefined:top})}
 {const n=max(1,round(bW/.6));for(let i=0;i<n;i++)prop('display_bench',bU+((i+.5)/n-.5)*(bW+.02),0,.32,0,{k:[(bW+.02)/n/.6,1,1],color:0x7b5b3e})}
 // ---- what every shop has: a till, a price board, a calendar, a clock, a fan, a tube light and a stool for the keeper
 const till=(x=cw/2-.42)=>{prop('till',x,1.045,cv+.02,PI);prop('printer_bill',x-.34,1.045,cv+.06,PI)}
 {const [x,z]=r.f.out(r.u-side*(W*.23),D-.075),list=s.items.slice(0,2).map(i=>i.name.toUpperCase()+' ₹'+i.price).join('  ·  ');if(!hall)w.sign(list,x,z,r.f.ang,'#1d2523',min(W*.46,2.5),r.y+2.42)}
 {const x=side*(W/2-.066),v=D-1.05;print(14,x,1.6,v,.36,.5,side);prop('clock',x,2.18,v,-side*R);prop('switches',x,1.3,v-.6,-side*R)}
 prop('fan',0,H-.02,D*.34,rnd()*6);for(const v of D>5?[.22,.6]:[.55])prop('batten',0,H-.02,D*v);prop('chair_wood',cw/2-.55,0,D-.8,.3,{k:.85,color:0x8a4a3a});prop('bucket',-cw/2+.35,0,D*.2+.75,0,{color:0x4c6b74})
 // ---- the trades
 const wax=[0xd9534a,0xe8b84c,0x5a9a8a,0xf0e6cf,0x8a5aa0,0xe58fa0,0xf3efe2],yarn=[0x8e2f3c,0x2f5070,0xc08a3a,0x4d6b45,0x7b4a78,0xc9b79a,0xb35b33,0x3a3f55]
 const candle=()=>{const t=rnd(),color=pick(wax);return t<.34?['candle_pillar',.09,{color,k:.7+rnd()*.6}]:t<.5?['candle_swirl',.08,{color,k:.9+rnd()*.4}]:t<.64?['candle_cone',.1]:t<.82?['candle_jar',.1,{color}]:t<.94?['candle_tapers',.13]:['candle_floats',.24]}
 const wool=i=>i%6===4?['cap_wool',.21,{color:pick(yarn)}]:i%6===2?['shawl_fold',.31,{color:pick(yarn)}]:['sweater_fold',.33,{color:pick(yarn),a:0}]
 const heapOf=(q,n,make)=>{fill(q,make,.03);for(let j=1;j<n;j++){let x=.04;for(;x<q.L-.36;x+=.355)if(rnd()<.8)q.at('sweater_fold',x+.165,j*.07,0,0,{color:pick(yarn)})}}
 const book=()=>rnd()<.16?['book_stack',.21,{k:1+rnd()*.3}]:['books',.45,{a:0,k:.95+rnd()*.08}]
 const pack=()=>pick([['pack_medicine',.14],['pack_medicine',.14,{k:.85}],['bottle_syrup',.065],['bottle_syrup',.075,{k:1.15}],['pack_soap',.11],['bottle_water',.08]])
 const ration=i=>[['pack_tea',.105],['pack_tea',.105],['tin_ghee',.125],['pouch_masala',.115],['pouch_masala',.115],['bottle_oil',.09],['bottle_oil',.09],['pack_soap',.11],['pouch_namkeen',.145],['pouch_namkeen',.145],['bottle_squash',.085],['pack_incense',.09],['pack_biscuit',.19],['jar',.11]][(i+floor(rnd()*3))%14]
 const loaf=i=>[['loaf',.25],['tray_bun',.41,{a:0}],['loaf',.25],['jar_namkeen',.18,{color:0xb87a3a}]][i%4]
 const curio=i=>[['boat_model',.21],['bell_brass',.09],['photo_'+pick([0,1,2,10,11]),.17],['globe_snow',.1],['vase_paint',.11,{color:pick([0xc9503a,0x3f7f5a,0x7b4a78,0x2f5070])}],['box_walnut',.16],['dolls',.19]][i%7]
 const SWEET=['tray_bal','tray_singori','tray_laddu','tray_barfi','tray_katli','tray_choco','tray_peda','tray_jalebi'],hot=['tray_samosa','tray_kachori','tray_jalebi','bowl_gulab','bowl_rasgulla']
 const row=(q,names,step,o)=>{const n=max(1,floor(q.L/step));for(let i=0;i<n;i++)q.at(names[i%names.length],(i+.5)*q.L/n,0,0,0,o)}
 // A run of lit glass counter: two tiers of trays behind curved glass, a marble shelf for the scale and the till on top.
 const sweetCounter=(names,upper)=>{const warm=[1.6,1.2,.92],L=cw-1.0,n=max(1,round(L/1.2)),q=L/n,x0=-cw/2;for(let i=0;i<n;i++){const x=x0+(i+.5)*q;prop('counter_sweet',x,0,cv+.02,0,{k:[q/1.2,1,1],color:+s.color?undefined:0x8d2038});for(let j=0;j<3;j++){prop(names[(i*3+j)%names.length],x+(j-1)*q*.315,.702,cv+.03,0,{k:[.98*q/1.2,1,.98],warm});prop(upper[(i*3+j)%upper.length],x+(j-1)*q*.315,.971,cv+.13,0,{k:[.95*q/1.2,.8,.95],warm})}}
  prop('counter_unit',cw/2-.5,0,cv,0,{k:[1.6,1.01,1.05],color:0x72513a});prop('counter_stone',cw/2-.5,1.025,cv,0,{k:[1,1.2,1]});return L}
 ;({
  candles(){boards(.14,D-.05,W-.1,'8f6a46');front();shelves();rack();for(const q of [...back,...flank])fill(q,candle,.035);fill(bench,candle,.05);fill(counter,candle,.09)
   // Dipping frame with rows of tapers drying.
   if(W<5.5)return;const x=-side*(W*.06);for(const a of [-.5,.5])slab(x+a-.02,x+a+.02,0,1.2,D*.45-.02,D*.45+.02,'pine:9a7048');for(const h of [.7,1.18]){slab(x-.52,x+.52,h-.018,h+.018,D*.45-.018,D*.45+.018,'pine:9a7048');for(let i=0;i<7;i++)prop('candle_tapers',x-.42+i*.14,h-.27,D*.45)}solid(x-.55,x+.55,D*.45-.08,D*.45+.08,1.2)},
  sweets(){tiles('e6dfcd');sweetCounter(SWEET,['tray_barfi','tray_katli','tray_peda','tray_choco']);shelves(0x8a5a3a);rack();for(const [i,q] of back.entries())i?row(q,['sweetbox_stack','sweetbox_b','sweetbox_stack','sweetbox'],.27):fill(q,j=>['jar_namkeen',.18,{color:pick([0xdca03a,0xc9702a,0xe8c86a,0x8a9a3a])}],.03);for(const q of flank)fill(q,ration)
   row(bench,hot,.44);prop('scale',cw/2-.95,1.045,cv-.02);prop('sweetbox',-cw/2+.5,1.33,cv+.17);prop('bags_paper',-cw/2+.95,1.33,cv+.17);prop('tongs',-cw/2+1.3,1.33,cv+.18,1);prop('bowl_gulab',-cw/2+1.75,1.33,cv+.17,0,{k:.95})
   // Milk pan on the burner by the counter.
   {const x=side*(W/2-.42),v=D-2.35;slab(x-.3,x+.3,0,.62,v-.26,v+.26,'steel:b9bfc0/1.4');prop('hob',x,.62,v,0,{k:.92});prop('kadhai',x,.73,v,.4);put(x,.835,v,.215,.008,.215,0xf2ead6,cyl);solid(x-.28,x+.28,D-2.56,D-2.04,.75)}},
  wool(){boards(.14,D-.05,W-.1,'86603f');front();shelves();rack();for(const q of [...back,...flank])heapOf(q,3,wool);fill(bench,i=>i%3===2?['cap_wool',.21,{color:pick(yarn)}]:i%3?['ball_yarn',.13,{color:pick(yarn)}]:['shawl_fold',.31,{color:pick(yarn)}],.04);fill(counter,wool,.1)
   // Sweaters on a rail along the open wall.
   const x=side*(W/2-.3);prop('rod',x,2.0,D*.27+.7,R,{k:[1.9,1.4,1.4]});for(let i=0;i<9;i++){const v=D*.27-.15+i*.21;if(v>D-1.95)break;prop('sweater_hang',x,1.97,v,(rnd()-.5)*.16,{color:yarn[(i*3+floor(abs(r.f.x)))%8]})}
   // Dressed bust and a mirror.
   const m=bU;put(m,1.0,.8,.025,.3,.025,0x4a3324,cyl);prop('sweater_hang',m,1.82,.8,0,{color:0xb35b33});prop('cap_wool',m,1.8,.8,0,{color:0x2f5070});prop('counter_top',m,.9,.8,0,{k:[.36,.8,.5]});prop('mirror',side*(W/2-.07),1.55,D-1.75,-side*R,{k:1.3});{const [x,z]=r.f.out(r.u+side*(W/2-1.15),D-1.75),[p,q]=r.f.out(r.u+side*(W/2-.1),D-1.75);r.glass={at:[x,z],eye:[p,q],y:r.y+1.5,room:r}}solid(m-.18,m+.18,.6,.96,1.7)},
  books(){boards(.14,D-.05,W-.1,'7a5638');front();shelves(0x5b3d2a);rack();for(const q of [...back,...flank])fill(q,book,.004);fill(bench,()=>['book_stack',.21,{k:1.05+rnd()*.3}],.05);fill(counter,book,.02,cw*.25)
   // Card spinner, a reading chair under the lamp and maps rolled in a bin.
   const x=-side*.35,v=1.35;put(x,.8,v,.014,1.6,.014,0x5e6361,cyl);put(x,.03,v,.2,.04,.2,0x3a3f41,cyl);for(let j=0;j<4;j++)for(let i=0;i<4;i++)prop('photo_'+[0,1,2,10,11][(i+j)%5],x+sin(i*R+.3)*.1,.62+j*.24,v-cos(i*R+.3)*.1,i*R+.3,{k:.95});solid(x-.2,x+.2,v-.2,v+.2,1.6)
   if(D>5){prop('armchair',-side*(W/2-1.1),0,D*.36,side*R*.8,{color:0x5a6a4a});prop('lamp_floor',-side*(W/2-1.75),0,D*.36+.45)}for(let i=0;i<5;i++)put(side*(W/2-.3)+(i%3-1)*.05,.42,D-2.1+(i%2)*.06,.02,.72,.02,[0xefe3c4,0xd9d0ba][i%2],cyl,0,(i-2)*.05);prop('bucket',side*(W/2-.3),0,D-2.08,0,{color:0x6b5a44})},
  chemist(){tiles('e3ece8');front(0xe8ece8,0,true);shelves(0xd9ded8);rack();for(const q of [...back,...flank])fill(q,pack,.012);fill(bench,pack,.025);fill(counter,pack,.06,cw*.35);prop('computer',-cw/2+.6,1.045,cv+.04,PI)
   for(const a of [[.34,.1],[.1,.34]])put(side*(W*.2),2.42,D-.08,a[0],a[1],.02,0x2f9a5a)
   // Medicine fridge, weighing machine and a chair for whoever is waiting.
   {const x=side*(W/2-.36),v=D-2.2;prop('fridge',x,0,v,0,{k:[1.05,1.22,1]});solid(x-.3,x+.3,D-2.5,D-1.92,1.7)}
   {const x=-side*(W*.1);put(x,.05,1.7,.34,.09,.42,0x3a4a5a);put(x,.6,1.86,.045,1.1,.045,0xb9bfc0);prop('clock',x,1.18,1.84,0,{k:.95})}chair(-side*(W/2-.95),1.15,side*R,'chair_wood',0x3f8f74);print(6,side*(W/2-.066),1.65,D*.33,.42,.6,side)},
  kirana(){tiles('a79c8a');front();shelves();rack();for(const q of [...back,...flank])fill(q,ration,.012);fill(bench,ration,.03);fill(counter,()=>['jar_namkeen',.18,{color:pick([0xd9402f,0xe8b84c,0x8a9a3a,0xe58fa0])}],.04,0,cw*.42);prop('scale',cw*.12,1.045,cv)
   // Open sacks with a scoop, and strips of sachets hanging above the counter.
   for(let i=0;i<4;i++){const v=1.55+i*.56,x=side*(W/2-.4);if(v>D-2.05)break;prop(['sack_rice','sack_dal','sack_rajma','sack_chilli'][i],x,0,v,rnd()*6);solid(x-.22,x+.22,v-.22,v+.22,.55)}
   prop('rod',0,H-.28,cv-.12,0,{k:[W*.7,1,1]});for(let i=0;i<11;i++)for(let j=0;j<4;j++)prop(i%3?'pouch_masala':'pouch_namkeen',-W*.3+i*W*.06,H-.45-j*.15,cv-.12,(rnd()-.5)*.3,{k:i%3?.8:.68})},
  bakery(){tiles('f0e2c6');sweetCounter(['tray_pastry','tray_bun','tray_pastry'],['tray_pastry','tray_bun']);shelves(0xa9794c);rack();for(const q of [...back,...flank])fill(q,loaf,.04);row(bench,['loaf','cakewhole','loaf','tray_bun'],.36);for(const x of [.5,1.0])prop('cakewhole',-cw/2+x,1.33,cv+.17)
   // The oven, with a peel leaning on it, and trays cooling on a trolley.
   const x=side*(W/2-.5),v=D-2.35;slab(x-.43,x+.43,0,1.24,v-.35,v+.35,'steel:a9afb0/1.8');slab(x-.33,x+.33,.6,1.05,v-.366,v-.35,'enamel:1c1a19');slab(x-.27,x+.27,.68,.92,v-.369,v-.366,'enamel:c9642a');slab(x-.3,x+.3,1.08,1.105,v-.4,v-.375,'steel:c9cdce');prop('hob',x,1.24,v);put(x-side*.5,.9,v-.25,.018,1.7,.018,0xb08a5c,cyl,0,.12);solid(x-.45,x+.45,D-2.75,D-1.98,1.3)
   if(D>5.2){const q=-side*.1,v=D*.42;for(const a of [-.32,.32])for(const b of [-.22,.22])slab(q+a-.013,q+a+.013,0,1.2,v+b-.013,v+b+.013,'steel:9fa6a8');for(let j=0;j<4;j++){slab(q-.33,q+.33,.24+j*.3,.25+j*.3,v-.23,v+.23,'steel:b9bfc0');for(const a of [-.16,.16])prop('tray_bun',q+a,.25+j*.3,v,R,{k:[1.05,1,1]})}solid(q-.35,q+.35,v-.25,v+.25,1.2)}},
  fruit(){tiles('9c917f');front();shelves();for(const q of back)fill(q,ration);const C=['crate_apple','crate_orange','crate_plum','crate_mango','crate_peach','crate_tomato'],m=floor(bW/.53);for(let i=0;i<m;i++)prop(C[(i*2)%6],bU-bW/2+(i+.5)*bW/m,.87,.32,0,{rx:.12})
   // Stepped stand along the wall: four crates long, three high.
   for(let j=0;j<3;j++){for(let i=0;i<4;i++){const v=1.35+i*.6;if(v>D-2)break;const x=e*(W/2-.95+j*.32),y=.18+j*.3;slab(x-.17,x+.17,0,y,v-.29,v+.29,'pine:8a6a46');prop(C[(i*5+j*2)%6],x,y,v,-e*R,{k:[1.04,1,.9],rx:.16})}}solid(min(e*(W/2-1.12),e*(W/2)),max(e*(W/2-1.12),e*(W/2)),1.05,min(D-2,3.5),.7)
   prop('rod',0,H-.28,cv-.25,0,{k:[W*.5,1,1]});for(let i=0;i<6;i++){put(-W*.2+i*W*.08,H-.34,cv-.25,.003,.12,.003,0xb99a5a,cyl);prop('bananas',-W*.2+i*W*.08,H-.52,cv-.25,rnd()*6)}prop('scale',-cw*.1,1.045,cv);prop('basket',-cw/2+.45,1.045,cv);for(let i=0;i<3;i++)prop('cauliflower',-cw/2+.95+i*.19,1.045,cv+(i%2)*.1);prop('basket',cw*.2,1.045,cv,2)},
  gifts(){boards(.14,D-.05,W-.1,'86603f');front();shelves(0x6b452c);rack();for(const q of [...back,...flank])fill(q,curio,.05);fill(bench,curio,.07);fill(counter,curio,.1);prop('keyrings',cw*.18,1.045,cv)
   {const x=side*(W/2-.07),v=D*.36;for(let i=0;i<3;i++)frame(x,1.35+(i%2)*.55,v-.45+i*.42,.4,.32,[0,2,11][i],side)}},
  cafe(){tiles('b8745a');front(0x6b4a34);shelves();for(const [i,q] of back.entries())fill(q,n=>i===1?[n%5===4?'kettle':'cup',n%5===4?.28:.15]:i?['tin_ghee',.13]:['jar',.12,{k:1.1}],.04)
   // Kitchen end of the counter: steamers, a kettle on the flame, plates and a chutney pot.
   for(let j=0;j<4;j++)put(-cw/2+.45,1.1+j*.11,cv,.21,.095,.21,j%2?0xd9dcd8:0xb4b8b6,cyl);prop('hob',-cw/2+1.1,1.045,cv,PI);prop('cooker',-cw/2+.95,1.15,cv,0,{k:.9});prop('pan_tea',-cw/2+1.26,1.15,cv,1)
   for(let i=0;i<7;i++)prop('plate',-cw/2+1.75,1.045+i*.016,cv);for(let i=0;i<3;i++){prop('thali',-cw/2+2.15+i*.32,1.045,cv-.05);prop(['samosa','bun','samosa'][i],-cw/2+2.15+i*.32,1.06,cv-.05)}prop('sauce',-cw/2+1.98,1.045,cv-.16)
   frame(e*(W/2-.07),1.75,D*.3,.6,.45,0,e);frame(e*(W/2-.07),1.75,D*.3+.8,.5,.4,10,e)
   for(const a of [-1,1])for(const [i,v] of [1.65,3.15].entries()){const x=a*(W/2-.85),q=v+(a===side?.35:0);if(q>cv-1||W<4.4&&a===side)continue;table(x,q,.38);chair(x,q-.6,PI);chair(x,q+.6,0);cup(x-.1,.742,q-.08);if(i)plate(x+.12,.742,q+.1,'samosa');prop('sauce',x+.14,.742,q-.12);r.seats=[...r.seats||[],...[-1,1].map(b=>{const [X,Z]=r.f.out(r.u+x,q+b*.6);return {x:X,z:Z,a:-r.f.ang+(b<0?0:PI),y:r.y}})]}},
  hotel(){boards(.14,D-.05,W-.1,'7a4f34');front(0x6b472f,0xa9794c);slab(-1.15,1.15,1.12,2.12,D-.1,D-.066,'teak:4a3022')
   for(let i=0;i<4;i++)for(let j=0;j<7;j++){put(-.9+j*.3,1.98-i*.25,D-.12,.012,.05,.03,0xd2a94a);if(rnd()>.4)put(-.9+j*.3,1.9-i*.25,D-.13,.05,.1,.012,0x9d2f2b)}
   for(const [i,t] of [0,1].entries()){const x=(t?1:-1)*(W/2-.62);if(W<5)break;frame(x,1.75,D-.07,.7,.5,[0,2][i])}
   prop('rug_a',0,.016,D*.42,R,{k:[1.25,1,min(3,W-1.4)/1.95]})
   {const x=e*(W/2-.55);prop('sofa_two',x,0,D*.4,ft,{color:0x567468});solid(x-.42,x+.42,D*.4-.87,D*.4+.87,.8)}
   {const x=e*(W/2-1.45);prop('table_low',x,0,D*.4);prop('newspaper',x,.41,D*.4-.15,.3);cup(x,.41,D*.4+.22);solid(x-.25,x+.25,D*.4-.43,D*.4+.43,.42)}
   plant(side*(W/2-.42),D-2.2,1.2);prop('newspaper',-.1,1.045,cv);prop('bell_brass',.45,1.045,cv-.1);prop('lamp_table',-.8,1.045,cv);for(let i=0;i<3;i++)prop('menu',-1.45+i*.18,1.045,cv-.06)
   // Two cases waiting for the porter.
   prop('trunk',side*(W/2-.42),0,1.75,-side*R,{k:[.75,.95,.8],color:0x6a4a30});prop('trunk',side*(W/2-.42),0,2.38,-side*R,{k:[.55,.8,.7],color:0x2f4b66});solid(side*(W/2-.4)-.15,side*(W/2-.4)+.15,1.44,2.6,.55)}
 }[s.kind])()
 if(!hall)till();else till(cw/2-.45);void door;void dU;void turned
}
