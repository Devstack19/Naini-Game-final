// What stands on the shelves, counters and floors of the ordinary shops. One dresser per trade.
// Every pack, spine and label is plain colour and shape: no real product is copied. Prices on the boards come from missions.json.
import {kit} from './interiors.js'
const {sin,cos,min,max,abs,floor,PI}=Math
export const TRADES=['candles','sweets','wool','books','hotel','chemist','kirana','cafe','bakery','fruit','gifts']
export function stock(r,w,{side,door,bU,bW,dU}){
 const {store:s,W,D,H}=r,{cyl,pine,oak,bead}=w,k=kit(r,w),{put,solid,chair,table,cup,plate,plant,frame,boards,turned}=k,cv=D-1.55,cw=W-.14,e=-side,hall=s.kind==='cafe'||s.kind==='hotel'
 let seed=0;const rnd=()=>w.chance(r.f.x+r.u+ ++seed*1.37,r.f.z-seed*.71,seed),pick=a=>a[floor(rnd()*a.length)]
 // A surface to stand things on: x runs along it from its middle, z comes towards the customer.
 const on=(u,v,t,y,L)=>{const p=turned(u,v,t);return {L,at:(x,h,z,W,H,D,c,g,tilt)=>p(x-L/2,y+h,z,W,H,D,c,g,tilt)}}
 const back=[1.07,1.57,2.07].map(y=>on(0,D-.2,0,y,W-.3)),flank=[.57,1.07,1.57,2.07].map(y=>on(e*(W/2-.2),D*.42,-e*PI/2,y,D*.48)),bench=on(bU,.32,0,.885,bW-.1),counter=on(0,cv,0,1.045,cw-1.1)
 // Fill a surface from one end to the other. A maker draws one thing and says how wide it was.
 const fill=(q,make,gap=.03,from=.04,to=q.L-.04)=>{let x=from,i=0;while(x<to-.05){const d=make((X,...a)=>q.at(x+X,...a),i++);x+=d+gap}}
 const planks=()=>{for(const y of [1.05,1.55,2.05])put(0,y,D-.2,W-.2,.035,.34,0x6b4d35)
  put(0,.45,D-.24,W-.2,.86,.4,0x5b4030);for(let i=0;i<W/.62-1;i++){put(-W/2+.42+i*.62,.45,D-.445,.56,.76,.015,0x75513a);put(-W/2+.64+i*.62,.5,D-.46,.03,.1,.02,0xb08d57)}
  for(const x of [-W/2+.13,0,W/2-.13])put(x,1.5,D-.19,.04,1.2,.32,0x5b4030)}
 const rack=()=>{for(let i=0;i<4;i++)put(e*(W/2-.2),.55+i*.5,D*.42,.34,.035,D*.5,0x6b4d35);for(const v of [.17,.42,.67])put(e*(W/2-.2),1.15,D*v,.33,2.1,.04,0x5b4030);solid(e*(W/2-.2)-.18,e*(W/2-.2)+.18,D*.17,D*.67,2.2)}
 const tiles=(a,b,q=.45)=>{const n=floor(W/q),m=floor((D-.2)/q);for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2)put(-W/2+(i+.5)*W/n,.005,.14+(j+.5)*(D-.24)/m,W/n-.012,.01,(D-.24)/m-.012,a);put(0,.002,D/2,W-.1,.008,D-.2,b)}
 // ---- what every shop has: a till, a price board, a calendar, a clock, a fan and a stool for the keeper
 const till=(x=cw/2-.42)=>{put(x,1.12,cv,.36,.14,.32,0x2f3436);put(x,1.235,cv+.07,.32,.1,.05,0x1c2224);for(let i=0;i<3;i++)for(let j=0;j<4;j++)put(x-.09+j*.06,1.195,cv-.12+i*.055,.045,.014,.04,[0xe9e3d2,0xe9e3d2,0xc9503f][i])}
 const scale=x=>{put(x,1.09,cv,.3,.09,.26,0xb9bfc0);put(x,1.15,cv,.32,.02,.28,0xdfe3e2);put(x,1.1,cv-.14,.16,.045,.01,0x15241c)}
 {const [x,z]=r.f.out(r.u-side*(W*.23),D-.075),list=s.items.slice(0,2).map(i=>i.name.toUpperCase()+' ₹'+i.price).join('  ·  ');if(!hall)w.sign(list,x,z,r.f.ang,'#1d2523',min(W*.46,2.5),r.y+2.42)}
 {const x=side*(W/2-.07),v=D-1.05;put(x,1.55,v,.012,.52,.36,0xf3eee0);put(x-side*.008,1.7,v,.01,.2,.33,0x3f6f7f);for(let i=0;i<4;i++)for(let j=0;j<6;j++)put(x-side*.008,1.53-i*.055,v-.13+j*.052,.008,.022,.026,j===5?0xc9402f:0x4a4a4a)
  put(x-side*.01,2.18,v,.03,.26,.26,0x3a2a20);put(x-side*.028,2.18,v,.01,.21,.21,0xf4f0e4);put(x-side*.036,2.21,v,.006,.08,.012,0x15181a);put(x-side*.036,2.18,v+.03,.006,.012,.07,0x15181a)}
 put(0,H-.2,D*.34,.02,.3,.02,0x8d9496,cyl);put(0,H-.36,D*.34,.09,.1,.09,0xd8d6cc,cyl);for(let i=0;i<3;i++)put(sin(i*PI*2/3)*.36,H-.38,D*.34+cos(i*PI*2/3)*.36,.13,.012,.6,0xcfcabb,undefined,-i*PI*2/3)
 put(cw/2-.55,.5,D-.75,.17,.04,.17,0x8a5a3a,cyl);put(cw/2-.55,.25,D-.75,.035,.5,.035,0x3a3a3a,cyl);put(-cw/2+.35,.16,D*.2+.75,.13,.32,.13,0x4c6b74,cyl)
 // ---- the trades
 const wax=[0xd9534a,0xe8b84c,0x5a9a8a,0xf0e6cf,0x8a5aa0,0xe58fa0,0xf3efe2]
 const candle=(p,i)=>{const t=rnd(),c=pick(wax);if(t<.45){const R=.035+rnd()*.03,h=.1+rnd()*.2;p(R,h/2,0,R,h,R,c,cyl);p(R,h+.008,0,.004,.022,.004,0x2a2420,cyl);if(rnd()<.4)p(R,h*.45,0,R*1.03,.02,R*1.03,0xd6a244,cyl);return R*2}
  if(t<.65){for(let j=0;j<5;j++)p(.06,.022+j*.036,0,.062-j*.011,.05,.062-j*.011,0x6a4a30,pine);p(.06,.21,0,.004,.02,.004,0x2a2420,cyl);return .12}
  if(t<.82){p(.055,.055,0,.055,.11,.055,0xcfe0dc,cyl);p(.055,.05,0,.047,.08,.047,c,cyl);p(.055,.115,0,.057,.012,.057,0xb08d57,cyl);return .11}
  for(let j=0;j<4;j++){p(.03+j*.045,.1,0,.012,.2,.012,c,cyl);p(.03+j*.045,.205,0,.003,.014,.003,0x2a2420,cyl)}p(.1,.045,.03,.2,.07,.012,0xefe3c4);return .2}
 const fold=(p,i)=>{const n=2+floor(rnd()*3),c=pick(yarn);for(let j=0;j<n;j++){const q=j?pick(yarn):c;p(.18,.032+j*.062,0,.33,.056,.27,q);p(.18,.032+j*.062,.137,.335,.018,.01,[0xf0e6cf,0xd6a244,0x2a2a35][j%3])}return .36}
 const yarn=[0x8e2f3c,0x2f5070,0xc08a3a,0x4d6b45,0x7b4a78,0xc9b79a,0xb35b33,0x3a3f55]
 const ball=(p,i)=>{const c=pick(yarn);p(.06,.055,0,.06,.055,.06,c,bead);for(let j=0;j<3;j++)p(.06,.055,0,.062,.006,.062,[0xefe6d4,c,c][j],cyl,j*.8);return .12}
 const cap=(p,i)=>{const c=pick(yarn);p(.1,.02,0,.1,.05,.1,pick(yarn),cyl);p(.1,.045,0,.095,.1,.095,c,bead);p(.1,.15,0,.032,.032,.032,0xf0e6cf,bead);return .2}
 const spine=[0x7a2f2b,0x2f4b66,0x3f6146,0xc4a35a,0x59405f,0xb8b0a0,0x8a5a34,0x22333f]
 const book=(p,i)=>{const t=rnd();if(t<.07){p(.09,.115,.05,.16,.23,.025,pick(spine),undefined,-.12);p(.09,.15,.067,.1,.06,.004,0xefe3c4,undefined,-.12);return .19}
  if(t<.12){for(let j=0;j<4;j++)p(.1,.018+j*.034,0,.2-rnd()*.03,.03,.15,pick(spine));return .21}
  const a=.022+rnd()*.03,h=.17+rnd()*.09,c=pick(spine);p(a/2,h/2,.02,a,h,.16,c);p(a/2,h*.78,.101,a,.012,.002,0xe0c98a);if(rnd()<.5)p(a/2,h*.3,.101,a*.7,.04,.002,0xefe3c4);return a}
 const pack=(p,i)=>{const t=rnd();if(t<.5){const a=.05+rnd()*.07,h=.05+rnd()*.09,c=pick([0x3f8f74,0xc94f4a,0x5b86b8,0xe0a13a,0x7a5aa0]);p(a/2,h/2,0,a,h,.06,0xf4f5f2);p(a/2,h*.3,.031,a,h*.28,.003,c);p(a*.22,h*.72,.031,a*.25,h*.12,.003,c);return a}
  if(t<.8){const R=.024+rnd()*.014,h=.09+rnd()*.06;p(R,h/2,0,R,h,R,pick([0x7a4420,0xe9ecea,0x3f6f8c]),cyl);p(R,h+.013,0,R*.62,.03,R*.62,0xf4f5f2,cyl);p(R,h*.45,0,R*1.03,h*.45,R*1.03,0xefe9d8,cyl);return R*2}
  p(.09,.02,0,.17,.035,.11,pick([0xf2d36a,0xbfe0d2,0xe8b0a8]));p(.09,.055,0,.17,.03,.11,0xf4f5f2);return .18}
 const tin=[0xc93f2c,0xe0a92e,0x3f7f4a,0x2f5c9a,0xe8e0cc,0x8a5a34,0x9a3f6a]
 const ration=(p,i)=>{const t=i%7/7+rnd()*.1,c=pick(tin);if(t<.35){const n=2+floor(rnd()*3);for(let j=0;j<n;j++){p(.05,.026+j*.052,0,.1,.046,.16,c);p(.05,.026+j*.052,.081,.055,.03,.002,0xf6efda)}return .11}
  if(t<.62){const h=.11+rnd()*.05;p(.045,h/2,0,.045,h,.045,0xc7ccca,cyl);p(.045,h/2,0,.0465,h*.62,.0465,c,cyl);p(.045,h+.004,0,.04,.006,.04,0xe4e7e5,cyl);return .09}
  if(t<.85){p(.06,.075,0,.058,.15,.058,pick([0xe7d6a4,0xc58a2c,0x8d3b22,0x5d6b2f,0xefe6d2]),cyl);p(.06,.165,0,.062,.035,.062,0xb8402f,cyl);return .125}
  p(.08,.12,0,.15,.24,.1,c);p(.08,.13,.052,.11,.09,.003,0xf6efda);p(.08,.245,0,.15,.02,.04,c);return .165}
 const loaf=(p,i)=>{const t=(i%5)/5;if(t<.4){const c=pick([0xb9772f,0xc98d45]);p(.12,.05,0,.22,.09,.12,c);p(.12,.1,0,.112,.035,.062,0x8f5522,bead);for(let j=0;j<3;j++)p(.05+j*.07,.132,0,.012,.008,.07,0xe3b878);return .24}
  if(t<.8){for(let j=0;j<6;j++)p(.045+j%3*.08,.032,j>2?.05:-.05,.04,.036,.04,j%2?0xc07d33:0xcf9148,bead);p(.125,.006,0,.27,.012,.2,0xd8dad6);return .27}
  p(.09,.11,0,.08,.2,.08,0xdfe9e6,cyl);for(let j=0;j<6;j++)p(.06+j%2*.06,.05+floor(j/2)*.055,0,.03,.02,.03,0xb87a3a,cyl);p(.09,.22,0,.083,.03,.083,0xa3501f,cyl);return .18}
 const curio=(p,i)=>{const t=(i%6);if(t===0){for(const q of [-1,1])p(.11,.045,q*.028,.2,.05,.014,0x8a5a34);p(.11,.026,0,.17,.014,.05,0x6b4326);p(.11,.12,0,.006,.15,.006,0x4a3022,cyl);p(.14,.13,0,.05,.1,.004,0xefe3c4);return .23}
  if(t===1){p(.045,.05,0,.04,.09,.04,0xd6a244,pine);p(.045,.105,0,.012,.02,.012,0xb08d57,bead);return .09}
  if(t===2){p(.08,.09,0,.14,.17,.018,0x5b3a26,undefined,-.14);p(.08,.092,.012,.11,.13,.004,pick([0x5b8fa8,0x7f9f6a,0xc98f5a]),undefined,-.14);p(.08,.062,.015,.11,.05,.004,0x3f6f7f,undefined,-.14);return .17}
  if(t===3){p(.05,.02,0,.045,.04,.045,0x4a3022,cyl);p(.05,.08,0,.044,.044,.044,0xcfe2ea,bead);return .1}
  if(t===4){const c=pick([0xc9503a,0x3f7f5a,0x7b4a78]);p(.055,.06,0,.05,.12,.05,c,bead);p(.055,.13,0,.022,.05,.022,c,cyl);p(.055,.06,0,.052,.012,.052,0xe8c96a,cyl);return .11}
  for(let j=0;j<3;j++)p(.04,.03+j*.052,0,.045-j*.008,.05,.045-j*.008,[0xc9503a,0xf0dfc0,0x2f5070][j],bead);return .09}
 const FRUIT=[[0xb5252c,.042],[0x5a2340,.028],[0xe0852a,.045],[0x7f9f3a,.044],[0xe8c24a,.036],[0xd9a441,.05],[0x8a2f33,.02]]
 const crate=(x,y,v,n,tilt=.28)=>{const [c,R]=FRUIT[n%7],g=.54;put(x,y+.06,v,g,.1,.4,0xa9804f,undefined,0,-tilt);for(const q of [-1,1])put(x+q*g/2,y+.1,v,.018,.17,.42,0x8a6540,undefined,0,-tilt)
  const a=floor(g/(R*2.05)),b=floor(.38/(R*2.05));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const z=-.19+(j+.5)*.38/b,q=rnd();put(x-g/2+(i+.5)*g/a,y+.125+z*tilt+q*.012,v+z,R,R*.95,R,q<.12?0x9a8a3a:c,bead)}put(x,y+.02,v-.215,.2,.1,.008,0xf6efda)}
 const tray=(p,kind,L=.3)=>{p(L/2,.008,0,L,.016,.34,0xc9cecc);for(const q of [-1,1])p(L/2,.02,q*.17,L,.03,.008,0xdfe3e1)
  if(kind==='bal'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){p(.045+i*.07,.035,-.12+j*.08,.05,.036,.055,0x4f2c1a);for(let m=0;m<3;m++)p(.03+i*.07+m*.015,.056,-.13+j*.08+m%2*.02,.008,.008,.008,0xf6f1e4,oak)}}
  else if(kind==='laddoo')for(let y=0;y<3;y++)for(let i=0;i<4-y;i++)for(let j=0;j<4-y;j++)p(.045+(i+y/2)*.07,.045+y*.05,-.12+(j+y/2)*.08,.033,.033,.033,0xe0962e,bead)
  else if(kind==='barfi')for(let i=0;i<5;i++)for(let j=0;j<4;j++){p(.035+i*.058,.035,-.12+j*.08,.046,.034,.06,0xeee0c4);p(.035+i*.058,.053,-.12+j*.08,.03,.003,.03,0xd2d6d4)}
  else if(kind==='jalebi')for(let i=0;i<9;i++)p(.05+i%3*.1,.03+floor(i/3)*.012,-.1+floor(i/3)*.1,.046,.018,.046,0xe07a1c,cyl)
  else for(let i=0;i<6;i++)p(.06+i%3*.09,.055,-.08+floor(i/3)*.16,.05,.085,.05,0xc58a3e,pine);return L}
 const caseOf=(L,u)=>{put(u,1.05,cv,L,.02,.5,0xe9e2d2);put(u,1.43,cv,L,.02,.46,0xe9e2d2);for(const a of [-1,1])for(const b of [-1,1])put(u+a*(L/2-.01),1.24,cv+b*.22,.02,.4,.02,0xb9b0a0)}
 ;({
  candles(){boards(.14,D-.05,W-.1,0x8f6a46);planks();rack();for(const q of [...back,...flank])fill(q,candle);fill(bench,candle,.05);fill(counter,candle,.07)
   // Dipping frame with rows of tapers drying.
   if(W<5.5)return;const x=-side*(W*.06);for(const a of [-.5,.5])put(x+a,.6,D*.45,.04,1.2,.04,0x6b472f);for(const h of [.7,1.18]){put(x,h,D*.45,1.04,.035,.035,0x6b472f);for(let i=0;i<11;i++)put(x-.45+i*.09,h-.15,D*.45,.011,.24,.011,wax[i%5],cyl)}solid(x-.55,x+.55,D*.45-.08,D*.45+.08,1.2)},
  sweets(){tiles(0xc9bfa8,0xe6dfcd);planks();rack();for(const q of back)fill(q,(p,i)=>{p(.08,.08,0,.14,.16,.12,pick([0xc9402f,0xd6a244,0x9a2f4a]));p(.08,.085,.061,.09,.05,.003,0xf6e6b8);return .15},.02);for(const q of flank)fill(q,ration)
   caseOf(cw-1.3,-.45);const kinds=['bal','laddoo','barfi','jalebi','samosa'];let i=0;for(const y of [.02,.4])fill(on(-.45,cv,0,1.045+y,cw-1.4),p=>tray(p,kinds[i++%5]),.05);fill(bench,p=>tray(p,kinds[i++%5]),.07)
   // Milk pan on the burner by the counter.
   put(side*(W/2-.42),.3,D-2.3,.55,.6,.5,0x6f6a62);put(side*(W/2-.42),.66,D-2.3,.25,.12,.25,0x4a4c4c,cyl);put(side*(W/2-.42),.73,D-2.3,.225,.01,.225,0xf2ead6,cyl);solid(side*(W/2-.42)-.28,side*(W/2-.42)+.28,D-2.56,D-2.04,.75)},
  wool(){boards(.14,D-.05,W-.1,0x86603f);planks();rack();for(const q of [...back,...flank])fill(q,(p,i)=>i%5===4?cap(p,i):fold(p,i));fill(bench,(p,i)=>i%3===2?cap(p,i):i%3?ball(p,i):fold(p,i));fill(counter,fold,.08)
   // Shawls over a rail along the open wall: field, woven borders and a fringe.
   const x=side*(W/2-.13);put(x,2.05,D*.42,.03,.03,D*.42,0x4a3324);for(let i=0;i<4;i++){const v=D*.27+i*.48,c=yarn[(i*3+floor(abs(r.f.x)))%8],b=yarn[(i*3+5)%8];if(v>D-1.95)break;put(x,1.42,v,.035,1.26,.42,c);for(const y of [.86,.93,1.0,1.9])put(x-side*.02,y,v,.008,.028,.42,b);for(let j=0;j<6;j++)put(x-side*.02,1.12,v-.17+j*.068,.008,.07,.034,[b,0xe8dcc0][j%2]);for(let j=0;j<11;j++)put(x,.755,v-.2+j*.04,.02,.08,.008,c)}
   // Dressed bust and a mirror.
   const m=bU;put(m,1.16,.78,.03,.6,.03,0x4a3324,cyl);put(m,1.45,.78,.2,.26,.13,0xb35b33,bead);put(m,1.7,.78,.05,.1,.05,0xe3d3b8,cyl);put(m,1.62,.78,.15,.06,.12,0x2f5070,bead);put(m,.9,.78,.16,.03,.16,0x4a3324,cyl);solid(m-.18,m+.18,.6,.96,1.7)},
  books(){boards(.14,D-.05,W-.1,0x7a5638);planks();rack();for(const q of [...back,...flank])fill(q,book,.003);fill(bench,(p,i)=>{const n=2+floor(rnd()*4);for(let j=0;j<n;j++)p(.1,.018+j*.034,0,.17-rnd()*.02,.03,.24,pick(spine));p(.1,.02+n*.034,0,.11,.003,.08,0xefe3c4);return .2},.05);fill(counter,(p,i)=>book(p,i),.004,cw*.25)
   // Card spinner, a reading chair under the lamp and maps rolled in a bin.
   const x=-side*.35,v=1.35;put(x,.8,v,.018,1.6,.018,0x5e6361,cyl);put(x,.03,v,.2,.04,.2,0x3a3f41,cyl);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const a=i*PI/2+.3;put(x+sin(a)*.13,.7+j*.24,v+cos(a)*.13,.14,.18,.01,[0x5b8fa8,0xc98f5a,0x7f9f6a,0xd9d0ba][(i+j)%4],undefined,-a)}solid(x-.2,x+.2,v-.2,v+.2,1.6)
   if(D>5)chair(-side*(W/2-1.1),D*.36,side*PI/2+PI);for(let i=0;i<5;i++)put(side*(W/2-.24)+(i%3-1)*.05,.42,D-2.1+(i%2)*.06,.022,.72,.022,[0xefe3c4,0xd9d0ba][i%2],cyl,0,(i-2)*.05);put(side*(W/2-.24),.18,D-2.08,.14,.36,.14,0x6b5a44,cyl)},
  chemist(){tiles(0xb9cfca,0xe9efec,.4);planks();rack();for(const q of [...back,...flank])fill(q,pack,.008);fill(bench,pack,.02);fill(counter,pack,.05,cw*.35)
   for(let i=0;i<cw/.8-1;i++)put(-cw/2+.45+i*.8,.52,cv-.285,.72,.8,.012,0xf2f4f1)
   for(const a of [[.34,.1],[.1,.34]])put(side*(W*.2),2.42,D-.08,a[0],a[1],.02,0x2f9a5a)
   // Medicine fridge, weighing machine and a chair for whoever is waiting.
   put(side*(W/2-.36),.85,D-2.2,.6,1.7,.55,0xe9ecea);put(side*(W/2-.36),.95,D-2.48,.5,1.4,.012,0x9fbfc4);put(side*(W/2-.62),1,D-2.5,.02,.4,.03,0x8d9496);for(let j=0;j<4;j++)for(let i=0;i<5;i++)put(side*(W/2-.36)-.2+i*.1,.42+j*.34,D-2.492,.06,.11,.004,pick([0xf4f5f2,0xc94f4a,0x5b86b8,0xe0a13a]));solid(side*(W/2-.36)-.3,side*(W/2-.36)+.3,D-2.5,D-1.92,1.7)
   {const x=-side*(W*.1);put(x,.05,1.7,.34,.09,.42,0x3a4a5a);put(x,.6,1.86,.06,1.1,.06,0xb9bfc0);put(x,1.18,1.84,.16,.16,.06,0xf4f0e4,cyl)}chair(-side*(W/2-.95),1.15,side*PI/2+PI,0x8d9496,0x3f8f74)},
  kirana(){tiles(0x8f8573,0xa79c8a,.6);planks();rack();for(const q of [...back,...flank])fill(q,ration);fill(bench,ration,.04);fill(counter,(p,i)=>{p(.07,.1,0,.068,.2,.068,0xdfe9e6,cyl);for(let j=0;j<7;j++)p(.04+j%3*.03,.03+floor(j/3)*.05,(j%2-.5)*.05,.02,.02,.02,[0xd9402f,0xe8b84c,0x5a9a4a,0xe58fa0][(i+j)%4],oak);p(.07,.21,0,.072,.03,.072,0xc93f2c,cyl);return .14},.05,0,cw*.42);scale(cw*.12)
   // Open sacks with a scoop, and strips of sachets hanging above the counter.
   for(let i=0;i<4;i++){const v=1.55+i*.56,x=side*(W/2-.4);if(v>D-2.05)break;const c=[0xf0e8d2,0xc58a2c,0x8d3b22,0xe3cf7a][i];put(x,.24,v,.23,.48,.23,0xb79f74,cyl);put(x,.48,v,.25,.07,.25,0xc9b48a,cyl);put(x,.51,v,.215,.055,.215,c,bead);put(x+.05,.58,v-.04,.05,.02,.13,0xb9bfc0,undefined,.5,.3);solid(x-.22,x+.22,v-.22,v+.22,.55)}
   put(0,H-.28,cv-.12,W*.7,.02,.02,0x5e6361);for(let i=0;i<9;i++)for(let j=0;j<6;j++)put(-W*.3+i*W*.075,H-.35-j*.075,cv-.12,.07,.068,.006,tin[(i*2)%7])},
  bakery(){tiles(0xd9b88a,0xf0e2c6,.4);planks();rack();for(const q of [...back,...flank])fill(q,loaf,.04);fill(bench,loaf,.05);caseOf(cw-1.3,-.45)
   for(const y of [.02,.4]){let i=0;fill(on(-.45,cv,0,1.045+y,cw-1.5),p=>{const c=[0xf3e6cf,0xe58fa0,0x5b3420,0xf0d27a][(i+(y>.1?2:0))%4];if(i++%3===2){p(.13,.05,0,.12,.1,.12,c,cyl);p(.13,.107,0,.11,.014,.11,0xf8f2e6,cyl);for(let j=0;j<6;j++)p(.13+sin(j*1.05)*.08,.125,cos(j*1.05)*.08,.017,.017,.017,0xc9303a,oak);return .26}for(let j=0;j<4;j++){p(.05+j%2*.1,.035,j>1?.08:-.08,.075,.06,.11,c);p(.05+j%2*.1,.072,j>1?.08:-.08,.078,.014,.112,0xf8f2e6);p(.05+j%2*.1,.088,j>1?.08:-.08,.015,.015,.015,0xc9303a,oak)}return .22},.06)}
   // The oven, with a peel leaning on it, and trays cooling on a trolley.
   const x=side*(W/2-.5);put(x,.62,D-2.35,.86,1.24,.7,0x8f8573);put(x,.85,D-2.71,.6,.36,.02,0x26201c);put(x,.8,D-2.722,.5,.1,.006,0xe0702a);put(x,1.02,D-2.74,.5,.03,.03,0xb9bfc0);put(x-side*.5,.9,D-2.6,.03,1.7,.03,0xb08a5c,cyl,0,.12);solid(x-.45,x+.45,D-2.75,D-1.98,1.3)
   if(D>5.2){const q=-side*.1,v=D*.42;for(const a of [-.32,.32])for(const b of [-.22,.22])put(q+a,.6,v+b,.03,1.2,.03,0x9fa6a8);for(let j=0;j<4;j++){put(q,.25+j*.3,v,.66,.015,.46,0xb9bfc0);for(let i=0;i<8;i++)put(q-.24+i%4*.16,.29+j*.3,v+(i>3?.1:-.1),.05,.035,.05,j%2?0xc07d33:0xd9a35a,bead)}solid(q-.35,q+.35,v-.25,v+.25,1.2)}},
  fruit(){tiles(0x8f8573,0x9c917f,.6);planks();for(const q of back)fill(q,ration);let n=0;const m=floor(bW/.58);for(let i=0;i<m;i++)crate(bU-bW/2+(i+.5)*bW/m,.89,.32,n++)
   // Stepped stand along the wall: four crates long, three high.
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){const v=1.35+i*.6;if(v>D-2)break;const [c,R]=FRUIT[(i*3+j*2)%7],x=e*(W/2-.95+j*.32),y=.18+j*.3;put(x,y-.09,v,.34,.18,.56,0x7a5a3a);put(x,y+.02,v,.32,.05,.54,0xa9804f);const a=floor(.3/(R*2.05)),b=floor(.5/(R*2.05));for(let p=0;p<a;p++)for(let q=0;q<b;q++)put(x-.15+(p+.5)*.3/a,y+.075+rnd()*.012,v-.25+(q+.5)*.5/b,R,R*.95,R,rnd()<.1?0x9a8a3a:c,bead);put(x-e*.17,y+.0,v,.008,.09,.16,0xf6efda)}solid(min(e*(W/2-1.12),e*(W/2)),max(e*(W/2-1.12),e*(W/2)),1.05,min(D-2,3.5),.7)
   put(0,H-.28,cv-.25,W*.5,.02,.02,0x5e6361);for(let i=0;i<4;i++)for(let j=0;j<11;j++){const a=j*.9;put(-W*.2+i*W*.13+sin(a)*.06,H-.42-j*.028,cv-.25+cos(a)*.06,.024,.078,.024,0xe8c23a,oak,0,.5)}scale(-cw*.1);for(let i=0;i<5;i++)put(-cw/2+.35+i*.2,1.12,cv,.06,.075,.06,[0xd9b24a,0xc9402f,0x7f9f3a][i%3],bead);for(let i=0;i<14;i++)put(cw*.18+i%5*.09,1.08+floor(i/5)*.045,cv-.1+i%3*.08,.034,.034,.034,0xc9402f,bead)},
  gifts(){boards(.14,D-.05,W-.1,0x86603f);planks();rack();for(const q of [...back,...flank])fill(q,curio,.035);fill(bench,curio,.06);fill(counter,curio,.09)
   // Board of keyrings, and wind chimes over the aisle.
   {const x=side*(W/2-.07),v=D*.36;put(x,1.45,v,.02,.8,1,0x7a5a3a);for(let i=0;i<8;i++)for(let j=0;j<5;j++){put(x-side*.022,1.77-j*.16,v-.42+i*.12,.006,.03,.006,0xb9bfc0);put(x-side*.024,1.72-j*.16,v-.42+i*.12,.012,.05,.04,[0xc9503a,0x2f6f8c,0xe0a92e,0x3f7f5a][(i+j)%4])}}
   for(const x of [-.7,.5])for(let i=0;i<6;i++)put(x+sin(i*1.05)*.07,H-.5-(i%3)*.03,D*.5+cos(i*1.05)*.07,.008,.28,.008,0xc9ccca,cyl)},
  cafe(){tiles(0x9a5a44,0xb8745a,.5);planks();for(const [i,q] of back.entries())fill(q,(p,n)=>{if(i===1){cupOn(p);return .1}p(.06,.075,0,.055,.15,.055,[0xc58a2c,0x7a3a22,0xe7d6a4,0x5d6b2f][n%4],cyl);p(.06,.16,0,.058,.025,.058,0x9a4c32,cyl);return .115},.04)
   // Kitchen end of the counter: steamers, a kettle on the flame, plates and a chutney pot.
   for(let j=0;j<4;j++){put(-cw/2+.45,1.1+j*.11,cv,.21,.095,.21,j%2?0xd9dcd8:0xb4b8b6,cyl)}put(-cw/2+.45,1.55,cv,.2,.05,.2,0xc9ccca,bead);put(-cw/2+1.05,1.09,cv,.42,.08,.36,0x2f3233);put(-cw/2+1.05,1.23,cv,.12,.17,.12,0x9fa6a8,cyl);put(-cw/2+1.05,1.34,cv,.1,.05,.1,0x8d9496,bead);put(-cw/2+1.2,1.26,cv-.02,.12,.025,.03,0x9fa6a8,undefined,0,0)
   for(let i=0;i<7;i++)put(-cw/2+1.65,1.055+i*.014,cv,.12,.01,.12,0xe9e6da,cyl);for(let i=0;i<4;i++)plate(-cw/2+2.05+i*.27,1.045,cv-.05,[0xf2ece0,0xe0962e,0xc98d45,0xd9c58a][i])
   frame(e*(W/2-.075),1.75,D*.3,.6,.45,0x4f7f8f,e);frame(e*(W/2-.075),1.75,D*.3+.8,.5,.4,0x86684a,e)
   for(const a of [-1,1])for(const [i,v] of [1.65,3.15].entries()){const x=a*(W/2-.85),q=v+(a===side?.35:0);if(q>cv-1||W<4.4&&a===side)continue;table(x,q,.36);chair(x,q-.6,PI);chair(x,q+.6,0);cup(x-.1,.752,q-.08);if(i)plate(x+.1,.752,q+.08,0xe0962e);put(x+.14,.80,q-.12,.03,.1,.03,0xc9402f,cyl);r.seats=[...r.seats||[],...[-1,1].map(b=>{const [X,Z]=r.f.out(r.u+x,q+b*.6);return {x:X,z:Z,a:-r.f.ang+(b<0?0:PI),y:r.y}})]}},
  hotel(){boards(.14,D-.05,W-.1,0x7a4f34);put(0,1.62,D-.09,2.3,1,.05,0x4a3022)
   for(let i=0;i<4;i++)for(let j=0;j<7;j++){put(-.9+j*.3,1.98-i*.25,D-.14,.03,.09,.03,0xd2a94a);if(rnd()>.4)put(-.9+j*.3,1.9-i*.25,D-.15,.06,.1,.02,0x9d2f2b)}
   for(const [i,t] of [0,1].entries()){const x=(t?1:-1)*(W/2-.62);if(W<5)break;frame(x,1.75,D-.075,.7,.5,[0x54788a,0x7d8a62][i])}
   put(0,.018,D*.42,min(3,W-1.4),.012,1.7,0x7b2f35);put(0,.024,D*.42,min(2.7,W-1.7),.012,1.4,0xb98d57);put(0,.03,D*.42,min(2.3,W-2.1),.012,1.0,0x7b2f35)
   {const q=turned(e*(W/2-.55),D*.4,-e*PI/2);q(0,.22,0,1.7,.28,.78,0x3f5b52);for(const a of [-1,1]){q(a*.4,.42,.02,.76,.14,.62,0x567468);q(a*.4,.66,-.26,.74,.4,.14,0x567468);q(a*.82,.4,0,.13,.42,.78,0x34504a);q(a*.55,.62,-.12,.3,.28,.1,0xc9a86a)}q(0,.6,-.34,1.7,.62,.12,0x3f5b52);solid(e*(W/2-.55)-.42,e*(W/2-.55)+.42,D*.4-.87,D*.4+.87,.8)}
   put(e*(W/2-1.45),.36,D*.4,.5,.04,.85,0x8a5f3d);for(const a of [-1,1])for(const b of [-1,1])put(e*(W/2-1.45)+a*.2,.17,D*.4+b*.36,.04,.34,.04,0x4a3022);put(e*(W/2-1.45),.39,D*.4-.15,.24,.015,.32,0xe6e0d0);cup(e*(W/2-1.45),.38,D*.4+.22);solid(e*(W/2-1.45)-.25,e*(W/2-1.45)+.25,D*.4-.43,D*.4+.43,.42)
   plant(side*(W/2-.42),D-2.2,1.2);put(-.1,1.055,cv,.42,.03,.28,0xe9e3d2);put(-.1,1.073,cv,.005,.006,.27,0x8d8776);put(.45,1.075,cv-.1,.045,.035,.045,0xd6b04c,bead);put(-.8,1.15,cv,.05,.2,.05,0xb08d57,cyl);put(-.8,1.33,cv,.15,.16,.15,0xf0dcae,pine);for(let i=0;i<3;i++)put(-1.4+i*.2,1.12,cv-.06,.14,.17,.02,[0x5b8fa8,0xc98f5a,0x7f9f6a][i],undefined,0,-.2)
   // Two cases waiting for the porter.
   put(side*(W/2-.4),.27,1.75,.24,.5,.62,0x6a4a30);put(side*(W/2-.4),.54,1.75,.03,.04,.16,0x2a2420);put(side*(W/2-.42),.2,2.35,.22,.38,.5,0x2f4b66);solid(side*(W/2-.4)-.15,side*(W/2-.4)+.15,1.44,2.6,.55)}
 }[s.kind])()
 function cupOn(p){p(.05,.008,0,.05,.01,.05,0xf4efe4,cyl);p(.05,.05,0,.036,.075,.036,0xf4efe4,cyl);p(.05,.06,0,.0365,.015,.0365,0x9a4c32,cyl)}
 if(!hall)till();else till(cw/2-.45);void door;void dU
}
