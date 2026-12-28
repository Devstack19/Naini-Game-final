// Eating and drinking with the thing in the hand: bites that stay bitten, drink that goes down, steam, caps, wrappers and a napkin.
// The movements are in acts.js. This file only looks after the things.
import * as T from 'three'
const {min,max,sin,cos,sqrt,PI,abs}=Math
// What is under the crust, by height in the bite: linear colours.
const INSIDE={food_samosa:[[.72,.50,.13],[.60,.40,.10],[.16,.30,.05]],food_balmithai:[[.16,.055,.025],[.12,.040,.018],[.20,.075,.035]],food_sandwich:null,food_apple:[[.92,.86,.62],[.88,.80,.52],[.95,.90,.70]],food_biscuit:[[.62,.36,.13],[.52,.29,.10],[.66,.40,.16]],food_cake:[[.13,.045,.02],[.10,.032,.014],[.34,.10,.05]],food_popcorn:null,food_corn:[[.62,.36,.08],[.70,.45,.12],[.55,.30,.06]],food_bun:[[.80,.66,.40],[.74,.58,.33],[.84,.72,.48]]}
// Takes a mouthful out of the top (+y). Every corner inside the round of the mouth is pushed down onto its edge, which carries the marks of teeth.
export function biteOut(group,name,k,n){
 const hue=INSIDE[name]
 for(const m of group.children){
  const P=m.geometry.attributes.position,C=m.geometry.attributes.color,S=m.geometry.attributes.skin;let top=-1e9,low=1e9,wide=0;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>top)top=y;if(y<low)low=y}
  if(m.userData.tall==null){m.userData.tall=top-low;m.userData.low=low;m.userData.top=top}
  // The next bite sits a little to one side of the last, and goes deep enough that `n` of them finish the piece.
  const L=m.userData,line=L.top-(k-.35)/n*L.tall,x0=((k%2)*2-1)*L.tall*.10*(k<n?1:0);for(let i=0;i<P.count;i++)if(abs(P.getY(i)-line)<L.tall*.2)wide=max(wide,abs(P.getX(i)))
  const r=max(.013,min(.026,wide*.62)),passes=wide>r*1.5?[x0-r*.9,x0+r*.9]:[x0]
  for(const cx of passes){const cy=line+r*.55
   for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),dx=x-cx,dy=y-cy;if(abs(dx)>=r||dy<-r*1.2)continue
    const tooth=.0011*abs(sin(dx*620))+.0007*sin(z*900+dx*300),edge=cy-sqrt(max(0,r*r-dx*dx))+tooth;if(y<=edge)continue
    P.setY(i,edge+.0004*sin(x*2100+z*1700));P.setZ(i,z*.97);if(hue&&C){const c=hue[(Math.floor(abs(sin(x*911+z*577))*7))%3],f=65535*(.86+.14*sin(x*1500+z*2300));C.setXYZ(i,c[0]*f/65535,c[1]*f/65535,c[2]*f/65535);if(S)S.setY(i,200/255)}}
  }
  P.needsUpdate=true;if(C)C.needsUpdate=true;if(S)S.needsUpdate=true
  const N=m.geometry.attributes.normal,g=new T.BufferGeometry();g.setAttribute('position',P);g.setIndex(m.geometry.index);g.computeVertexNormals();for(let i=0;i<P.count;i++)N.setXYZ(i,g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i));N.needsUpdate=true
 }
}
const FILL={cup_tea:['fill_tea',-.0345,.0565],cup_coffee:['fill_coffee',-.0395,.0695],drink_water:['fill_water',-.103,.133],drink_juice:['fill_juice',-.086,.114]}
const DISH={soup:{dish:'food_ricedal',fill:'fill_soup',tool:'spoon_steel',load:'spoon_rice'},noodles:{dish:'food_ricedal',fill:'fill_noodles',tool:'spoon_steel',load:'spoon_rice'},momos:{dish:'food_puri',fill:'fill_momo',bit:'morsel_momo'},tiffin:{dish:'food_ricedal',fill:'fill_ricedal',tool:'spoon_steel',load:'spoon_rice'},thali:{dish:'food_puri',fill:'fill_puri',bit:'morsel_puri'}}
export const actOf=t=>DISH[t.id]?(DISH[t.id].tool?'spoon':'hands'):t.drink?(t.cap?'water':t.id==='coffee'?'coffee':'tea'):t.id==='biscuits'?'packet':t.eat==='sandwich'&&t.wrap?'sandwich':t.eat==='sweet'?'sweet':'samosa'
export function createMeals({make,scene}){
 const open=new Set();let puff=null
 const steam=()=>{if(!puff){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);puff=new T.CanvasTexture(c)}const G=new T.Group();for(let i=0;i<6;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:0}));s.userData.t=i/6;G.add(s)}scene.add(G);return G}
 const group=(...n)=>{const g=new T.Group();for(const o of n)if(o){o.matrixAutoUpdate=false;g.add(o)}return g}
 // Serves `t` (a thing from bag.js) to actor A. `tell` hears take, bite, sip, open, chew and end.
 function serve(A,t,tell=()=>{},{from=0}={}){
  if(!make||!A.acts)return null
  const d=DISH[t.id],drink=t.drink,act=actOf(t),n=t.bites||4
  const M={A,t,act,level:1-from/n,bites:from,jaw:0,steam:null,cup:null,over:false};let main=null,fill=null,extra=null,cap=null
  const lower=()=>{if(!fill)return;const f=FILL[t.m];if(f){const k=max(.02,M.level);fill.matrix.makeScale(1-.12*(1-k),k,1-.12*(1-k));fill.matrix.elements[13]=f[1]*(1-k);fill.visible=M.level>.03}else{const k=max(.05,M.level);fill.matrix.makeScale(.55+.45*k,k,.55+.45*k);fill.matrix.elements[13]=(1-k)*-.004;fill.visible=M.level>.04}}
  const end=ok=>{if(M.over)return;M.over=true;A.take('r',null);A.take('l',null);if(M.steam){scene.remove(M.steam);M.steam.children.forEach(s=>s.material.dispose())}open.delete(M);tell('end',ok)}
  const on=ev=>{
   if(ev==='take'){
    if(d){main=make(d.dish);fill=make(d.fill,{own:true});A.take('l',group(main,fill));extra=make(d.tool||d.bit);const heap=d.load&&make(d.load);if(heap)heap.visible=false;A.take('r',group(extra,heap));if(heap)heap.matrix.makeRotationX(PI/2).setPosition(0,.076,.001);M.heap=heap;if(!d.tool)extra.visible=false}
    else if(drink){main=make(t.m);fill=make(FILL[t.m][0],{own:true});cap=t.cap?make('bottle_cap',{color:t.id==='juice'?0x7a1730:null}):null;if(cap){cap.matrixAutoUpdate=false;cap.matrix.makeTranslation(0,t.m==='drink_juice'?.0865:.1035,0);if(t.m==='drink_juice')cap.matrix.scale(new T.Vector3(.88,1,.88))}M.cup=group(main,fill,cap);A.take('r',M.cup);if(t.hot)M.steam=steam()}
    else{main=make(t.m,{own:true});extra=t.id==='sandwich'?make('food_wrap'):null;A.take('r',group(main,extra));if(act==='packet'){main.visible=false;A.take('l',group(make('pack_biscuit')))}}
   }else if(ev==='open'){if(cap){cap.parent.remove(cap);cap.matrix.identity();A.take('l',group(cap))}}
   else if(ev==='capaway')A.take('l',null)
   else if(ev==='unwrap'){if(act==='packet'){if(main)main.visible=true}else if(extra){M.un=(M.un||0)+1;extra.matrix.makeTranslation(0,-.016*M.un,0)}}
   else if(ev==='scoop'){if(M.heap)M.heap.visible=true;else if(extra)extra.visible=true;M.level=max(0,1-(M.bites+1)/n);lower()}
   else if(ev==='bite'){M.bites++;if(M.heap)M.heap.visible=false;else if(d)extra.visible=false;else if(main){if(M.bites>=n)main.visible=false;else biteOut(main,t.m,M.bites,n)}M.jaw=1.5}
   else if(ev==='sip'){M.bites++;M.level=max(0,1-M.bites/n);lower();M.jaw=.25}
   else if(ev==='empty'){A.take('r',null);A.take('l',null)}
   else if(ev==='napkin')A.take('r',make('napkin'))
   else if(ev==='drop'){A.take('r',null)}
   if(ev==='take'&&from){if(!d&&!drink)for(let i=1;i<=from&&i<n;i++)biteOut(main,t.m,i,n);lower()}
   tell(ev,M.bites)
   if((ev==='chew'||ev==='swallow')&&M.bites>=n)A.acts.skip(drink?'drop':'empty')
  }
  const was=A.onAct;A.onAct=(e,o,name)=>{if(name===act)on(e);else was?.(e,o,name)};if(!A.acts.play(act,{done:ok=>{A.onAct=was;end(ok)}})){A.onAct=was;return null}
  M.stop=()=>A.acts.stop();open.add(M);return M
 }
 const w=new T.Vector3()
 return {serve,get busy(){return open.size>0},of:A=>[...open].find(m=>m.A===A),update(dt){
  for(const m of open){m.jaw=max(0,m.jaw-dt);m.A.jaw=m.jaw>0?.0042*(1+sin(m.jaw*17)):0
   if(m.steam&&m.cup){m.cup.updateWorldMatrix(true,false);w.set(0,.03,0).applyMatrix4(m.cup.matrixWorld);for(const s of m.steam.children){s.userData.t+=dt*.42;if(s.userData.t>=1){s.userData.t-=1;s.userData.o=null}const q=s.userData.o||=[w.x+(Math.random()-.5)*.022,w.y,w.z+(Math.random()-.5)*.022],u=s.userData.t;s.position.set(q[0]+sin(u*5+q[0]*90)*.012*u,q[1]+u*.16,q[2]);s.scale.setScalar(.022+.07*u);s.material.opacity=sin(u*PI)*.26*(m.level>.05?1:.2);s.material.rotation=u*2}}}
 }}
}
