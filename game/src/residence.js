// Naini Crest: a furnished lakeside residence let by the night. One floor of a house on the lake road, sixteen metres wide:
// living room with a swing, dining kitchen, library, bedroom, dressing room and bath. The furniture is in blender/props-lux.blend.
import {kit} from './interiors.js'
const {sin,cos,min,max,abs,PI}=Math
export const RES_H=2.8
export function residence(r,w,dU,door){
 const {W,D}=r,H=RES_H,k=kit(r,w),{put,solid,prop,slab}=k,s=Math.sign(dU)||1,R=PI/2,beam=o=>w.beam?.(o),P=2.64 // underside of the lowered ceiling
 r.seats=[];r.lamps=[]
 // Everything is drawn for a door on the right; x is u with that side turned the right way round.
 const X=W/2,F=d=>d*s*R // facing right (1) or left (-1)
 const p=(n,x,y,v,t=0,o)=>prop(n,s*x,y,v,t,o),sl=(x0,x1,y0,y1,v0,v1,m)=>slab(s*x0,s*x1,y0,y1,v0,v1,m),so=(x0,x1,v0,v1,h)=>solid(min(s*x0,s*x1),max(s*x0,s*x1),v0,v1,h)
 // How somebody sits: dir 1 looks right, -1 left, 0 into the house, 2 to the lake.
 const seat=(x,v,dir,o)=>{const [X,Z]=r.f.out(r.u+s*x,v);r.seats.push({x:X,z:Z,a:-r.f.ang+(dir===0?0:dir===2?PI:dir*s*R),y:r.y,...o})}
 const spot=(x,v,to=[x,0,v],power=30,angle=62,k_=3000)=>{p('downlight',x,P,v);beam({at:[s*x,P-.03,v],to:[s*to[0],to[1],to[2]],power,angle,k:k_})}
 const wall='stucco:eadfce/1.1',warm='stucco:dccbb2/1.1',stone='botticino:e9dcc8/1',trim='botticino:d9c7ad/1.2'
 // ---- floors: polished stone through the rooms, walnut in the bedroom, white marble in the bath
 const L=-2.25,B1=6.05,B2=9.45,K=7.1,Q=-4.5,T=3.45 // the walls: beside the bedroom, behind it, before the bath, behind the living room, kitchen's two ends
 sl(L,X-.06,-.02,.012,.06,K,stone);sl(Q,X-.06,-.02,.012,K,D-.06,stone);sl(-X+.06,Q,-.02,.012,B1,B2,stone);sl(-X+.06,Q,-.02,.013,B2,D-.06,'calacatta:efeae4/1.1')
 for(let i=0;i<29;i++){const x=-X+.06+i*.1965;sl(x,x+.1945,-.02,.012,.06,B1,'walnut:'+['8a6548','7d5a40','946e50','856046'][i*7%4]+'/1.1')}
 // ---- walls. A partition is a slab .1 thick with openings; every room has a stone skirting.
 const across=(x0,x1,v,m=wall,y0=0,y1=H)=>{sl(x0,x1,y0,y1,v-.05,v+.05,m);if(!y0){sl(x0,x1,0,.08,v-.062,v-.05,trim);sl(x0,x1,0,.08,v+.05,v+.062,trim);so(x0,x1,v-.05,v+.05,9)}},along=(x,v0,v1,m=wall,y0=0,y1=H)=>{sl(x-.05,x+.05,y0,y1,v0,v1,m);if(!y0){sl(x-.062,x-.05,0,.08,v0,v1,trim);sl(x+.05,x+.062,0,.08,v0,v1,trim);so(x-.05,x+.05,v0,v1,9)}}
 for(const [e,v0,v1] of [[-1,.1,D-.06],[1,.1,D-.06]]){sl(e*(X-.066),e*(X-.072),0,H,v0,v1,wall);sl(e*(X-.066),e*(X-.085),0,.08,v0,v1,trim)}sl(-X+.06,X-.06,0,H,D-.074,D-.066,wall);sl(-X+.06,X-.06,0,.08,D-.09,D-.066,trim)
 along(L,.1,4.85);along(L,5.85,K);along(L,4.85,5.85,wall,2.2) // bedroom door
 across(-X+.06,-6.75,B1);across(-5.75,L,B1);across(-6.75,-5.75,B1,wall,2.2) // dressing room
 across(-X+.06,-6.65,B2);across(-5.75,Q,B2);across(-6.65,-5.75,B2,wall,2.2) // bath
 along(Q,B1,D-.06);across(Q,L,K) // kitchen's left end
 across(L,-1.75,K);across(2.35,4.55,K);across(6.35,X-.06,K);across(-1.75,2.35,K,wall,2.42);across(4.55,6.35,K,wall,2.42)
 along(T,K,D-.06)
 // Dark timber reveals round the openings.
 const reveal=(x0,x1,v,h)=>{for(const x of [x0,x1])sl(x-.02,x+.02,0,h,v-.07,v+.07,'walnut:4b3324/1.1');sl(x0,x1,h-.03,h,v-.07,v+.07,'walnut:4b3324/1.1')},revealV=(x,v0,v1,h)=>{for(const v of [v0,v1])sl(x-.07,x+.07,0,h,v-.02,v+.02,'walnut:4b3324/1.1');sl(x-.07,x+.07,h-.03,h,v0,v1,'walnut:4b3324/1.1')}
 reveal(-1.75,2.35,K,2.42);reveal(4.55,6.35,K,2.42);reveal(-6.75,-5.75,B1,2.2);reveal(-6.65,-5.75,B2,2.2);revealV(L,4.85,5.85,2.2)
 // ---- ceilings: a lowered plate all through, with shaped openings where hidden light washes the ceiling above
 const plate='plain:ece3d6/1.7',ceil=(x0,x1,v0,v1,hole)=>{const q=(a,b,c,d)=>b-a>.01&&d-c>.01&&sl(a,b,P,P+.012,c,d,plate);if(!hole)return q(x0,x1,v0,v1);const [a,b,c,d]=hole;q(x0,a,v0,v1);q(b,x1,v0,v1);q(a,b,v0,c);q(a,b,d,v1)}
 const hole=(n,x,v,W_,D_)=>{p(n,x,H,v);return [x-W_/2,x+W_/2,v-D_/2,v+D_/2]}
 ceil(L,X-.06,.06,K,hole('cove_blob',1.2,3.0,6,5));ceil(-X+.06,L,.06,B1,hole('cove_rect',-5.1,3.1,4.4,4.2));ceil(Q,T,K,D-.06,hole('cove_oval',-.7,9.0,3.6,3.6));ceil(-X+.06,Q,B1,D-.06);ceil(T,X-.06,K,D-.06)
 put(0,H+.04,D/2,W,.08,D,0xe9e2d6)
 // ---- the lake side: glass from floor to ceiling in dark frames, sheers and heavy curtains
 const g0=-X+.2,g1=dU*s-door/2,dark='steel:26282b/1.3'
 for(const e of [-1,1]){put(e*(X-.1),H/2,.1,.2,H,.24,0xd8ccb8);solid(e*(X-.1)-.1,e*(X-.1)+.1,0,.22,9)}put(0,2.70,.1,W,.2,.24,0xd8ccb8)
 sl(g0,g1,0,.07,.05,.17,dark);sl(g0,X-.2,2.56,2.62,.05,.17,dark);{const n=8;for(let i=0;i<=n;i++){const x=g0+(g1-g0)*i/n;sl(x-.028,x+.028,.07,2.56,.055,.165,dark)}}sl(L-.12,L+.12,0,H,.02,.22,'stucco:d8ccb8/1.1');so(g0,g1,0,.24,9)
 {const [x,z]=r.f.out(r.u+s*(g0+g1)/2,.11);w.glass(x,r.y+1.31,z,g1-g0,2.5,r.f.ang)}
 // k<1 gathers the folds, as when a curtain is drawn aside.
 const cloth=(n,x0,x1,v=.33,o)=>{const m=max(1,Math.round((x1-x0)/1.0));for(let i=0;i<m;i++)p(n,x0+(i+.5)*(x1-x0)/m,2.62,v,PI,{k:[(x1-x0)/m,1.012,1],...o})}
 cloth('curtain_lux',L+.14,L+.72);cloth('curtain_lux',5.42,5.98);cloth('curtain_sheer',-1.5,.1,.26);cloth('curtain_sheer',3.9,5.4,.26);cloth('curtain_lux',-7.86,-7.2,.33,{color:0x6f655b});cloth('curtain_lux',-2.95,-2.4,.33,{color:0x6f655b});cloth('curtain_sheer',-7.2,-5.6,.26);cloth('curtain_sheer',-4.3,-2.95,.26)
 // ---- living room: marble and walnut round the television, the long sofa, round chairs, a carved carpet
 p('wall_tv',L+.05,0,2.45,F(1));p('console_tv',L+.13,0,2.45,F(1));p('tv_lux',L+.135,1.22,2.45,F(1));so(L,L+.6,1.0,3.9,.5);p('sculpture_ring',L+.36,.42,1.4,F(1),{k:.8});p('book_lux',L+.36,.42,3.45,F(1)+.2);r.tv={u:s*(L+.189),y:1.22,v:2.45,t:F(1),w:1.6,h:.9}
 p('rug_maze',.75,.012,2.6,R);p('table_marble',.62,.026,2.55,R);so(.2,1.05,1.95,3.15,.4);p('tray_brass',.7,.434,2.85,.4);p('book_lux',.52,.434,2.25,1.2,{k:.8})
 p('sofa_lux',2.62,0,2.6,F(-1));so(2.12,3.13,1.25,3.95,.75);seat(2.42,2.08,-1);seat(2.42,3.12,-1);p('cushion_b',2.74,.68,1.65,F(-1),{rx:-1.25});p('cushion_a',2.76,.68,3.62,F(-1),{rx:-1.2,color:0x7a6a58});p('cushion_a',2.62,.66,3.36,F(-1)+.12,{rx:-1.1,color:0xb9ab98});p('throw_sofa',2.62,0,2.98,F(-1))
 for(const [x,t] of [[.02,.22],[1.32,-.2]]){p('chair_boucle',x,.02,4.78,t*s);so(x-.36,x+.36,4.44,5.12,.7);seat(x,4.72,2)}p('table_round',.67,0,5.0,0,{k:[.42,.72,.42]});p('lamp_table_lux',.67,.53,5.0,0,{k:.82});p('pouf',.1,.02,.82);p('pouf',.78,.02,.72,1,{color:0x5a2a2a});so(-.2,1.1,.45,1.12,.4)
 p('plant_olive',L+.5,0,.72,1.2);so(L+.3,L+.72,.5,.95,1.4);p('fan_lux',1.2,H-.078,3.0)
 // The swing hangs before the glass, with its back to the lake.
 {const x=4.35,v=1.55;if(w.swing)r.swing=w.swing({at:r.f.out(r.u+s*x,v),y:r.y+P,a:r.f.ang-PI,r});p('rug_plain',x,.012,v+.15,0,{k:[.9,1,.95],color:0x9a8c78});so(x-.95,x+.95,v-.32,v+.32,.4);for(const e of [-.42,.42])seat(x+e,v+.12,0,{swing:true})
  p('plant_rubber',x+1.25,0,.75,.4,{k:1.05});so(x+1.05,x+1.45,.55,.95,.8)}
 // Entrance: a screen of walnut boxes, fluted walnut and a lit mirror over a stone ledge.
 p('screen_grid',6.0,0,3.35,R);so(5.88,6.12,2.4,4.28,9);for(let i=0;i<3;i++)p('panel_walnut',X-.072,0,1.5+i,F(-1));p('mirror_lux',X-.13,1.62,2.5,F(-1));sl(X-.5,X-.13,.82,.86,1.75,3.25,'calacatta:26262a/1.2');sl(X-.46,X-.14,.70,.82,1.8,3.2,'walnut:4b3324');so(X-.5,X,1.75,3.25,.9);p('vase_pampas',X-.3,.86,3.0);p('book_lux',X-.3,.86,2.05,1.4,{k:.8});p('panel_onyx',X-.075,0,4.75,F(-1),{k:[1,1.04,1]});p('door_lux_wide',X-.09,0,.66,F(-1))
 sl(5.6,X-.35,.012,.02,.42,1.35,'rug:4a4238/1')
 // The long wall behind: two paintings under picture lights and a low bench.
 for(const [n,x] of [['art_ridges',2.92],['art_aipan',3.98]]){p(n,x,1.62,K-.052);p('light_picture',x,2.42,K-.052)}p('wall_petals',7.2,1.7,K-.055,0,{k:.9});p('bench_bed',3.45,0,K-.36);so(2.7,4.2,K-.62,K,.45);seat(3.2,K-.42,2)
 for(const [x,v,to,pw] of [[L+.55,1.1,[L+.1,.9,1.1],24],[L+.55,3.8,[L+.1,.9,3.8],24],[2.92,K-.75,[2.92,1.5,K],30],[3.98,K-.75,[3.98,1.5,K],30],[5.1,5.2,[5.1,0,5.2],34],[6.9,2.5,[X,1.2,2.5],28],[6.9,5.6,[6.9,0,5.6],34],[4.35,2.3,[4.35,0,1.8],32],[-1.6,6.2,[-1.6,0,6.2],28],[.4,6.35,[.4,0,6.35],28],[5.3,3.6,[5.3,0,3.6],24]])spot(x,v,to,pw)
 // ---- kitchen: handleless units, marble between them, an island, and the dining table
 const kv=D-.375;p('kitchen_tall',Q+.36,0,kv);p('fridge_lux',Q+1.14,0,kv-.01);p('kitchen_wall',Q+.98,1.86,D-.075,0,{k:[.78,.84,1.4]});p('kitchen_wall',Q+1.40,1.86,D-.075,0,{k:[.62,.84,1.4]})
 const u0=Q+1.63;for(let i=0;i<7;i++){const x=u0+.3+i*.6;p(i===2||i===4?'kitchen_door':'kitchen_base',x,0,kv);if(i!==2)p(i>4?'kitchen_glass':'kitchen_wall',x,1.48,D-.075)}for(const e of [0,1])p('kitchen_tall',u0+4.5+e*.6,0,kv);p('top_stone',u0+2.1,.866,kv-.01,0,{k:[4.2,1,1]});sl(u0,u0+4.2,.88,1.48,D-.082,D-.074,'botticino:cfb892/1.3');so(Q,u0+5.4,D-.72,D,1)
 p('hood_lux',u0+1.5,1.62,D-.075,0,{k:[.66,1.2,1]});sl(u0+1.32,u0+1.68,1.68,P,D-.34,D-.08,'enamel:16171a/3');p('hob_lux',u0+1.5,.882,kv);p('pan_tea',u0+1.40,.926,kv+.13);p('sink_lux',u0+2.9,.882,kv+.0);p('pot_herbs',u0+3.7,.882,kv+.12);p('kettle',u0+.5,.882,kv+.08,.4);p('board_veg',u0+2.1,.882,kv-.05,.1);p('canister',u0+.95,.882,kv+.16)
 beam({at:[s*(u0+2.7),1.46,D-.25],to:[s*(u0+2.7),.8,D-.25],power:14,sx:2.6,sy:.05,k:3400});beam({at:[s*(u0+.6),1.46,D-.25],to:[s*(u0+.6),.8,D-.25],power:7,sx:1.1,sy:.05,k:3400})
 const iv=10.85;sl(-1.95,.55,.86,.90,iv-.46,iv+.46,'calacatta:efeae4/1.1');for(const x of [-1.95,.51])sl(x,x+.04,.012,.86,iv-.46,iv+.46,'calacatta:efeae4/1.1');for(let i=0;i<4;i++)p('kitchen_base',-1.61+i*.605,.0,iv+.12,PI,{k:[1,.985,.9]});so(-1.95,.55,iv-.46,iv+.46,.9);p('vase_pampas',-1.45,.9,iv-.05,0,{k:.72});p('book_lux',.1,.9,iv-.1,.4,{k:.85});p('plate',-.7,.9,iv+.1);for(const x of [-1.35,-.05]){p('pendant_three',x,P,iv,x,{k:.95});for(const e of [-.1,.1])w.lamp(...lift(s*x+e,1.7,iv),.02)}
 p('table_dining',-.7,0,8.75);so(-1.85,.45,8.22,9.28,.75);for(const i of [-1,0,1]){p('chair_dining',-.7+i*.72,0,8.0,PI);p('chair_dining',-.7+i*.72,0,9.5,0);so(-.7+i*.72-.24,-.7+i*.72+.24,7.8,8.2,.6);seat(-.7+i*.72,8.0,0);if(i)seat(-.7+i*.72,9.5,2);for(const e of [-1,1]){p('plate',-.7+i*.72,.758,8.75+e*.34);p('tumbler',-.7+i*.72+.18,.758,8.75+e*.24)}}p('vase',-.7,.758,8.75,0,{k:1.2});p('lamp_line',-.7,H-.075,8.75);for(const e of [-.65,.65])w.lamp(...lift(s*(-.7+e),1.75,8.75),.03)
 p('panel_onyx',T-.055,0,8.5,F(-1),{k:[1.1,1.02,1]});p('art_ridges',Q+.052,1.6,8.6,F(1));for(const [x,v,to,pw] of [[-3.4,8.3,[Q,1.3,8.6],28],[2.5,8.2,[2.5,0,8.2],30],[2.4,11.0,[2.4,0,11.0],30],[-3.3,11.3,[-3.3,0,11.3],28],[-.7,11.9,[-.7,.8,12.3],22]])spot(x,v,to,pw,62,3300)
 // ---- library: shelves with light under every board, a deep sofa, a desk by the wall
 for(let i=0;i<4;i++)p('shelf_lux',T+.62+i*.97,0,D-.076);so(T+.1,T+4.1,D-.42,D,2);p('sofa_low',X-.62,0,9.6,F(-1));so(X-1.12,X-.1,8.2,11.0,.75);for(const v of [8.75,9.6,10.45])seat(X-.86,v,-1);p('cushion_b',X-.42,.72,8.55,F(-1),{rx:-1.2});p('cushion_a',X-.4,.72,10.6,F(-1),{rx:-1.2,color:0xa04a35});p('rug_plain',5.85,.012,9.6,R,{k:[1,1,.95],color:0x6f7a78});p('table_marble',6.0,.024,9.6,R,{k:[.72,.9,.72]});so(5.65,6.35,9.1,10.1,.36);p('tray_brass',6.0,.394,9.45,0,{k:.8})
 sl(T+.06,T+.68,.72,.76,8.35,9.95,'walnut:6e4a32/1.1');for(const v of [8.4,9.86])sl(T+.08,T+.66,.012,.72,v,v+.04,'steel:26282b/1.2');so(T,T+.7,8.3,10,.76);p('computer',T+.3,.76,9.15,F(1));p('lamp_table_lux',T+.3,.76,8.55,0,{k:.8});p('chair_wing',T+1.12,0,9.15,F(-1),{k:.86});so(T+.85,T+1.4,8.85,9.45,.7);seat(T+1.06,9.15,-1);p('art_aipan',T+.052,1.72,9.15,F(1),{k:[.8,.72,1]});p('plant_olive',T+.5,0,K+.55,0,{k:.95});so(T+.3,T+.7,K+.35,K+.75,1.4)
 for(const [x,v,to,pw] of [[5.4,8.2,[5.4,0,8.2],30],[5.75,9.7,[5.75,0,9.7],34],[X-.9,9.6,[X,1.3,9.6],26],[T+.9,9.15,[T,1.3,9.15],24],[5.2,D-1.1,[5.2,1.2,D],26],[6.9,D-1.1,[6.9,1.2,D],26]])spot(x,v,to,pw)
 // ---- bedroom: a padded wall, the wide bed looking at the television, a chair in the window
 for(let i=0;i<3;i++)p('panel_linen',-X+.072,0,1.94+i*1.0,F(1));for(const v of [.95,4.95])p('panel_walnut',-X+.072,0,v,F(1),{k:[.96,1,1]});p('bed_lux',-X+1.32,0,2.94,F(1));so(-X,-X+2.45,1.95,3.93,.6);for(const v of [1.62,4.26]){p('night_lux',-X+.35,0,v,F(1));p('light_wall',-X+.13,1.42,v,F(1));beam({at:[s*(-X+.3),1.45,v],to:[s*(-X),1.4,v],power:7,angle:160,k:2850})}so(-X,-X+.6,1.3,1.95,.5);so(-X,-X+.6,3.94,4.6,.5);p('lamp_table_lux',-X+.33,.474,4.3);w.lamp(...lift(s*(-X+.36),.85,4.3),.012);p('book_lux',-X+.36,.474,1.62,1.5,{k:.7})
 p('rug_plain',-5.55,.012,2.94,R,{k:[1.1,1,1.05]});p('bench_bed',-5.02,.012,2.94,F(1));so(-5.28,-4.76,2.2,3.68,.42);p('tv_lux',L-.05,1.3,2.6,F(-1),{k:.86});sl(L-.42,L-.05,.36,.52,1.5,3.7,'walnut:6e4a32');sl(L-.43,L-.05,.52,.545,1.48,3.72,'calacatta:26262a/1.2');so(L-.44,L,1.48,3.72,.55);p('vase_pampas',L-.24,.545,3.45,0,{k:.8});p('chair_wing',-3.35,0,1.15,-PI*.78*s);so(-3.7,-3.0,.8,1.5,.7);seat(-3.35,1.2,-1,{a:PI-r.f.ang+PI*.78*s});p('pouf',-3.95,0,1.75,0,{k:.85,color:0x8f8576});p('ac_split',-5.1,2.28,B1-.05);p('door_lux',L-.56,0,B1-.055);p('fan_lux',-5.1,H-.078,3.1)
 for(const [x,v,to,pw] of [[-7.35,1.05,[-X,1.2,1.05],22],[-7.35,4.85,[-X,1.2,4.85],22],[-2.85,2.6,[L,1.2,2.6],20],[-4.0,5.5,[-4.0,0,5.5],28],[-6.3,5.5,[-6.3,0,5.6],26]])spot(x,v,to,pw,62,2900)
 // ---- dressing room and bath
 p('wardrobe_lux',Q-.36,0,7.65,F(-1));so(Q-.68,Q,6.7,8.6,2);p('dresser_lux',-X+.075,0,7.75,F(1));so(-X,-X+.5,7.1,8.4,.8);p('pouf',-X+.95,0,7.75,0,{color:0x8f8576});seat(-X+.95,7.75,-1);p('ac_ceiling',-6.2,P,8.6);for(const v of [6.9,8.5])spot(-6.1,v,[-6.1,0,v],26,70,3200);beam({at:[s*(Q-.5),2.05,7.65],to:[s*(Q-.4),1,7.65],power:7,sx:1.6,sy:.05,k:3000})
 const tile='botticino:dccab0/1.3';sl(-X+.072,-X+.08,0,P,B2+.05,D-.074,tile);sl(-X+.07,Q-.05,0,P,D-.082,D-.074,'calacatta:efeae4/1.1');sl(Q-.058,Q-.05,0,P,B2+.05,D-.074,tile)
 p('vanity_lux',-X+.08,0,11.1,F(1));so(-X,-X+.52,10.5,11.7,.85);p('mirror_lux',-X+.08,1.62,11.1,F(1));p('shower_lux',Q-.62,0,D-.6);p('commode_lux',Q-.055,0,10.45,F(-1));so(Q-.65,Q,10.2,10.7,.5);p('towels_rail',-6.9,1.35,D-.082);p('plant_rubber',-X+.42,0,D-.45,0,{k:.7});p('toiletries',-X+.25,.826,11.5,F(1),{k:.8});for(const [x,v] of [[-7.2,11.1],[-5.7,10.4],[-5.15,12.3]])spot(x,v,[x,0,v],30,75,3400)
 function lift(u,y,v){const [x,z]=r.f.out(r.u+u,v);return [x,r.y+y,z]}
 // Where the housekeeper waits, and where the guest sleeps.
 r.keeper=r.f.out(r.u+s*5.4,6.35);r.front=r.f.out(r.u+s*5.4,5.2);r.bed=r.f.out(r.u+s*-5.3,4.45)
 // A way through every room, from the bed to the door. The bot walks it.
 r.tour=[[-6.25,5.45],[-6.25,7],[-6.2,9.1],[-6.2,10.1],[-6.2,7],[-6.25,5.45],[-3.1,5.35],[-1.4,5.4],[-.6,6.45],[.3,6.45],[2.1,7.6],[2.1,9.6],[2.1,6.6],[5.4,6.1],[5.25,8],[5.25,11.6],[5.25,8],[5.4,6.2]].map(([x,v])=>r.f.out(r.u+s*x,v))
 r.lamp=lift(s*1.2,2.4,3);r.kelvin=3000;r.H=H
}
// The swing: a pendulum of its own length that a sitter sets going. It is pushed by whoever sits down on it and by leaning.
export function createSwing({group,at,y,a,L=2.2}){
 const s={g:group,at,y,a,q:0,w:0,L,near:false,rest:0}
 return Object.assign(s,{
  shove(v){s.w+=v},
  // `lean` is -1..1; a pair of sitters raises the centre of gravity a little, which quickens the swing.
  step(dt,lean=0,people=0){
   const L=s.L-.18*people;for(let t=dt;t>0;t-=1/120){const h=min(t,1/120);s.w+=(-9.81/L*sin(s.q)-(.10+.05*people)*s.w-.25*Math.abs(s.w)*s.w+lean*.55*cos(s.q))*h;s.q+=s.w*h}
   if(abs(s.q)>.52){s.q=Math.sign(s.q)*.52;s.w*=-.2}if(!lean&&abs(s.q)<.0006&&abs(s.w)<.0006)s.q=s.w=0
   if(s.g){s.g.rotation.x=s.q}
  },
  // Where the sitter has been carried from the resting seat, and how far they lean.
  carry(h=1.9){const d=-sin(s.q)*h;return {x:sin(s.a)*d,z:cos(s.a)*d,y:h*(1-cos(s.q)),tilt:s.q}}
 })
}
