// Six playable holes on the gentle eastern end of the mapped Raj Bhavan course.
// The outline and slopes are mapped. The holes, clubs and hut are invented: the real course has eighteen holes.
const {sin,cos,hypot,PI,atan2,max,min,abs,sqrt,round}=Math
export const HOLES=[
 {tee:[-628,515],pin:[-700,535],par:3},{tee:[-712,548],pin:[-783,565],par:3},{tee:[-800,572],pin:[-858,535],par:3},
 {tee:[-868,520],pin:[-860,458],par:3},{tee:[-845,452],pin:[-772,505],par:3},{tee:[-760,492],pin:[-650,478],par:4}]
// Name, longest shot on the flat in metres, launch angle.
export const CLUBS=[['putter',22,0],['wedge',42,.86],['9-iron',72,.76],['7-iron',100,.64],['3-wood',135,.46]]
export const LINKS={opens:7,closes:18}
const PAR=HOLES.reduce((n,h)=>n+h.par,0),LIMIT=10,G=9.8,SWEEP=1.5,FAR=1e6
// Turf: how much of a bounce survives, how much speed a landing keeps, and how fast a rolling ball slows.
const TURF={green:[.28,.5,1.3],tee:[.3,.5,2.6],fairway:[.32,.5,2.8],rough:[.22,.36,5],sand:[0,.12,11]}
export function golf(w){
 const {T,stamp,solid,ground,floorY,roadAt,obstacle,sign,scene,cube,cyl,sphere,cone,rock,chance,traders,stall,within,course,frame,sheet,$}=w
 const holes=HOLES.map((h,i)=>{
  const l=hypot(h.pin[0]-h.tee[0],h.pin[1]-h.tee[1]),dx=(h.pin[0]-h.tee[0])/l,dz=(h.pin[1]-h.tee[1])/l,a=atan2(dx,dz),at=(d,o)=>[h.tee[0]+dx*d-dz*o,h.tee[1]+dz*d+dx*o]
  return {...h,i,l,dx,dz,a,at,sand:[[l+1,i%2?12:-12,3.6,2.4],[l-10,i%2?-9:9,3,2.2]].map(([d,o,p,q])=>({c:at(d,o),p,q,a}))}
 })
 const inEllipse=(x,z,c,p,q,a)=>{const u=x-c[0],v=z-c[1];return ((u*cos(a)-v*sin(a))/p)**2+((u*sin(a)+v*cos(a))/q)**2<1}
 function turf(x,z){
  for(const h of holes){
   if(h.sand.some(s=>inEllipse(x,z,s.c,s.p,s.q,s.a)))return 'sand'
   if(hypot(x-h.pin[0],z-h.pin[1])<7.5)return 'green';if(hypot(x-h.tee[0],z-h.tee[1])<2.6)return 'tee'
   const u=x-h.tee[0],v=z-h.tee[1],d=u*h.dx+v*h.dz,o=abs(-u*h.dz+v*h.dx);if(d>9&&d<h.l+7&&o<7.5)return 'fairway'
  }
  return 'rough'
 }
 // ---- the course: mown stripes, greens, sand, tees and flags
 const cloth=[]
 for(const h of holes){
  sheet.ribbon([h.at(9,0),h.at(h.l+7,0)],s=>15*min(1,.45+5*min(s,1-s)),(i)=>(i>>2)&1?0x526438:0x5c6e3e,-.05)
  sheet.disc(...h.pin,7.5,7.5,0,(i,j)=>(j&1)?0x5f763e:0x677f44);for(const s of h.sand)sheet.disc(...s.c,s.p,s.q,s.a,0xd9c690,.01)
  sheet.rect(...h.tee,h.a,4.4,4.4,0x5a6d3d,.01)
  for(const s of h.sand)for(let k=0;k<9;k++){const t=k*2*PI/9,p=frame(...s.c,s.a)(sin(t)*(s.p+.25),cos(t)*(s.q+.25));stamp(p[0],floorY(...p)+.02,p[1],.5,.16,.5,k&1?0x557a38:0x4b6f33,k,rock)}
  for(const o of [-1.7,1.7]){const p=h.at(.6,o);stamp(p[0],floorY(...p)+.07,p[1],.09,.09,.09,0xd23b2f,0,sphere)}
  const y=floorY(...h.pin);stamp(h.pin[0],y+.012,h.pin[1],.13,.02,.13,0x11150f,0,cyl);stamp(h.pin[0],y+1.15,h.pin[1],.022,2.3,.022,0xf3f1e6,0,cyl)
  const g=new T.PlaneGeometry(.62,.4);g.translate(.32,0,0);const o=new T.Mesh(g,new T.MeshLambertMaterial({color:[0xd23b2f,0xe8c13c,0x2f6fb0][h.i%3],side:T.DoubleSide}));o.position.set(h.pin[0],y+2.08,h.pin[1]);scene.add(o);cloth.push(o)
  const q=h.at(-1.6,3.6),qy=floorY(...q);sign('HOLE '+(h.i+1)+'  ·  PAR '+h.par+'  ·  '+round(h.l)+' m',q[0],q[1],h.a+PI,'#2f5d33',2,qy+1.05).userData.reach=60;stamp(q[0],qy+.45,q[1],.08,1,.08,0x3b4442)
 }
 // Starter's pavilion beside the road, with a verandah
 {const x=-619,z=496,a=PI/2,at=frame(x,z,a),y=max(...[[-5,-3],[5,-3],[5,4],[-5,4]].map(p=>floorY(...at(...p))))+.1,low=min(...[[-5,-3],[5,-3],[5,4],[-5,4]].map(p=>floorY(...at(...p))))-.5,put=(u,h,v,W,H,D,c,g,t)=>{const [X,Z]=at(u,v);stamp(X,y+h,Z,W,H,D,c,a,g,t)}
  put(0,(low-y)/2,.6,10.6,y-low,7.6,0x8f8675);put(0,1.5,-.6,9.6,3,4.4,0xe9e2cf);solid(...at(0,-.6),9.6,4.4,a,4)
  for(const u of [-3.4,-1.6,1.6,3.4]){put(u,1.65,1.62,1.1,1.3,.08,0x26353a);put(u,1.65,1.66,.06,1.3,.06,0xe9e2cf);put(u,.92,1.68,1.3,.1,.16,0xcabda5)}put(0,1.15,1.62,1.2,2.3,.08,0x4a3324)
  for(const s of [-1,1])put(0,3.75,-.6+s*1.5,10.6,.14,3.5,0x4d6b52,cube,s*.45);put(0,4.42,-.6,10.7,.16,.3,0x3a524c);for(const u of [-4.75,4.75])put(u,3.5,-.6,.12,.9,2.4,0xe9e2cf)
  put(0,2.95,2.9,10.4,.1,2.8,0x4d6b52,cube,.14);for(const u of [-4.8,-1.6,1.6,4.8]){put(u,1.4,4,.12,2.8,.12,0xf1efe4);solid(...at(u,4),.2,.2,0,2.8)}
  for(const u of [-3,3]){put(u,.45,2.2,1.7,.07,.45,0x7b5233);for(const e of [-.7,.7])put(u+e,.22,2.2,.08,.44,.4,0x2f4a42)}
  const [X,Z]=at(0,4.35);sign('RAJ BHAVAN GOLF LINKS',X,Z,a,'#2f5d33',4.4,y+2.62).userData.reach=120}
 traders.filter(d=>d.place==='golf').forEach((d,i)=>stall(d,-612.6,507-i*21.5,PI/2))
 // ---- the ball
 const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0,mode:'off',time:0},mesh=new T.Mesh(new T.SphereGeometry(.055,10,8),new T.MeshLambertMaterial({color:0xffffff,emissive:0x555555}));mesh.visible=false;scene.add(mesh)
 const aimDots=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.8}),16);aimDots.visible=false;aimDots.frustumCulled=false;scene.add(aimDots)
 const club=new T.Group();{const m=c=>new T.MeshLambertMaterial({color:c}),s=new T.Mesh(new T.CylinderGeometry(.012,.012,.95,6),m(0xb9bfbd)),h=new T.Mesh(new T.BoxGeometry(.13,.06,.05),m(0x3b4442)),r=new T.Mesh(new T.CylinderGeometry(.018,.018,.26,6),m(0x22262b));s.position.y=-.62;h.position.set(-.05,-1.1,0);r.position.y=-.06;club.add(s,h,r)}club.visible=false
 function launch(b,yaw,[,reach,angle],power){
  const d=reach*power,v=angle?sqrt(d*.86*G/sin(2*angle)):sqrt(2*TURF.green[2]*d);b.time=0;b.putt=!angle
  Object.assign(b,{vx:sin(yaw)*v*cos(angle),vz:-cos(yaw)*v*cos(angle),vy:v*sin(angle),mode:angle?'air':'roll'})
 }
 // One step of flight, bounce or roll. Ends in 'rest' or 'in'.
 function fly(b,dt,pin){
  b.time+=dt;const x=b.x+b.vx*dt,z=b.z+b.vz*dt
  if(b.mode==='air'){
   b.vy-=G*dt;b.y+=b.vy*dt;const h=floorY(x,z)
   if(obstacle(x,z,.06,false,max(0,b.y-h))){b.vx*=-.25;b.vz*=-.25;return}
   b.x=x;b.z=z;if(b.y>h)return
   const [up,keep]=TURF[turf(x,z)];b.y=h;b.vx*=keep;b.vz*=keep;if(b.vy<-1.6&&up)b.vy*=-up;else{b.vy=0;b.mode='roll'}
   return
  }
  if(obstacle(x,z,.06)){b.vx*=-.3;b.vz*=-.3;return}
  b.x=x;b.z=z;b.y=floorY(x,z);const v=hypot(b.vx,b.vz),drag=TURF[turf(x,z)][2],sx=-(ground(x+.5,z)-ground(x-.5,z))*2,sz=-(ground(x,z+.5)-ground(x,z-.5))*2
  if(hypot(x-pin[0],z-pin[1])<.3&&v<(b.putt?3.8:1.5)){b.mode='in';return}
  const k=max(0,1-drag*dt/max(v,1e-6));b.vx=b.vx*k+sx*dt;b.vz=b.vz*k+sz*dt
  if(v<.12&&hypot(sx,sz)<drag||b.time>25)b.mode='rest'
 }
 // The power that would finish nearest the flag on this ground, for the mark on the meter.
 function ideal(c,pin){
  const yaw=atan2(pin[0]-ball.x,ball.z-pin[1]);let best=1,gap=1e9
  for(let p=.05;p<=1.001;p+=.05){const b={...ball};launch(b,yaw,c,p);while(b.mode==='air'||b.mode==='roll')fly(b,1/60,pin);const d=b.mode==='in'?0:hypot(b.x-pin[0],b.z-pin[1]);if(d<gap){gap=d;best=p}}
  return best
 }
 const play={on:false,hole:0,strokes:0,total:0,card:[],meter:null,mark:0,from:null,swing:0,look:0}
 const spot={x:FAR,z:FAR,r:1.8,golf:true,label:()=>play.meter!=null?'Swing':'Play the '+pickClub()[0]+'  ·  '+gap()+' m',run:g=>play.meter!=null?strike(g):address()}
 const flag=()=>holes[play.hole].pin,left=()=>hypot(ball.x-flag()[0],ball.z-flag()[1]),gap=()=>left()<10?left().toFixed(1):round(left())
 function pickClub(){const d=left(),t=turf(ball.x,ball.z);if(t==='green'||t==='fairway'&&d<11)return CLUBS[0];return CLUBS.slice(1).find(c=>c[1]*.95>=d+max(0,floorY(...flag())-ball.y))||CLUBS[4]}
 function place(x,z){Object.assign(ball,{x,z,y:floorY(x,z),vx:0,vy:0,vz:0,mode:'rest'});spot.x=x;spot.z=z}
 function tee(i){play.hole=i;play.strokes=0;place(...holes[i].tee)}
 function start(){play.on=true;play.total=0;play.card=[];play.meter=null;tee(0)}
 function stop(){play.on=false;play.meter=null;ball.mode='off';spot.x=spot.z=FAR}
 function address(){play.club=pickClub();play.mark=ideal(play.club,flag());play.meter=0;play.t=0}
 function strike(g){
  play.from=[ball.x,ball.z];play.strokes++;{const wild=play.club[2]?1:0,stray=()=>(Math.random()+Math.random()-1)*wild;launch(ball,play.look+stray()*.05,play.club,max(.04,play.meter)*(1+stray()*.07))} // full shots drift a little, putts run true
  play.meter=null;play.swing=.55;spot.x=spot.z=FAR
  g.tone(play.club[2]?880:520,.07,play.club[2]?220:400)
 }
 const versus=n=>n===0?'level par':n>0?n+' over par':-n+' under par'
 function holed(toast,tone,given){
  const h=holes[play.hole],n=play.strokes;play.card.push(n);play.total+=n;tone(660,.4,990)
  const name=given?'Picked up after '+n:n===1?'Hole in one!':['Eagle','Birdie','Par','Bogey','Double bogey'][n-h.par+2]||n+' strokes'
  if(play.hole===5){toast('Round finished: '+play.total+', '+versus(play.total-PAR),6);stop()}else{toast('Hole '+(h.i+1)+'  ·  '+name,3.5);tee(play.hole+1)}
 }
 const path=holes.flatMap(h=>[h.at(-2,5),h.at(h.l*.33,9.5),h.at(h.l*.66,9.5),h.at(h.l-6,10)]).map(([x,z])=>({x,z}))
 return {uses:[spot],holes,play,ball,start,stop,turf,path,club,
  keep:(x,z)=>holes.some(h=>{const u=x-h.tee[0],v=z-h.tee[1],d=u*h.dx+v*h.dz,o=abs(-u*h.dz+v*h.dx);return d>-7&&d<h.l+15&&o<13})||hypot(x+619,z-498)<17,
  // What the objective card and the guidance arrow show during a round.
  card(){
   if(!play.on)return null
   const h=holes[play.hole],moving=ball.mode!=='rest',t=turf(ball.x,ball.z)
   return {title:'Hole '+(h.i+1)+' of 6  ·  Par '+h.par,text:moving?'Ball in play':gap()+' m to the flag'+(t==='tee'?'':t==='green'?', on the green':', in the '+t).replace('in the fairway','on the fairway'),more:'Strokes '+play.strokes+'   ·   Round '+(play.total+play.strokes),atBall:play.near,ball:{x:ball.x,z:ball.z},pin:{x:h.pin[0],z:h.pin[1]}}
  },
  update(dt,p,{yaw,busy,ride,moving,toast,tone,player}){
   const time=(this.time=(this.time||0)+dt),d=hypot(p.x+750,p.z-510);cloth.forEach((o,i)=>{o.visible=d<330;o.rotation.y=.6+sin(time*1.3+i)*.35})
   const bar=$('swing');if(!play.on){if(this.shown){if(player.actor){player.actor.mood.swing=null;player.actor.root.position.set(0,0,0);player.actor.root.rotation.y=0}bar.hidden=true;this.shown=false;mesh.visible=aimDots.visible=club.visible=false}return}
   this.shown=true;play.look=yaw;play.near=hypot(ball.x-p.x,ball.z-p.z)<spot.r
   if(busy||d>420){stop();if(!busy)toast('You left the course. Round over');return}
   if(ball.mode==='air'||ball.mode==='roll'){
    fly(ball,dt,flag())
    if(ball.mode==='in'){ball.mode='rest';holed(toast,tone)}
    else if(ball.mode==='rest'){
     if(!within(ball.x,ball.z,course)||roadAt(ball.x,ball.z).gap<.3||obstacle(ball.x,ball.z,.2)){play.strokes++;toast('Out of bounds. One stroke penalty');place(...play.from)}else place(ball.x,ball.z)
     if(play.strokes>=LIMIT)holed(toast,tone,true)
    }
   }
   if(play.meter!=null){if(moving||ride||!play.near)play.meter=null;else{play.t+=dt/SWEEP;play.meter=1-abs(1-play.t%2)}}
   mesh.visible=ball.mode!=='off';mesh.position.set(ball.x,ball.y+.055,ball.z)
   bar.hidden=play.meter==null;if(play.meter!=null){bar.style.setProperty('--p',(play.meter*100).toFixed(1)+'%');bar.style.setProperty('--m',(play.mark*100).toFixed(1)+'%')}
   aimDots.visible=play.near&&ball.mode==='rest'&&!ride;if(aimDots.visible){const m=new T.Matrix4();for(let i=0;i<16;i++){const k=.5+i*.55,x=ball.x+sin(yaw)*k,z=ball.z-cos(yaw)*k;aimDots.setMatrixAt(i,m.makeTranslation(x,floorY(x,z)+.09,z))}aimDots.instanceMatrix.needsUpdate=true}
   // Club in hand beside the ball: back with the meter, through on the strike.
   const actor=player.actor;if(actor){
    play.swing=max(0,play.swing-dt);const ready=!ride&&!moving&&(play.near&&ball.mode==='rest'||play.swing>0);club.visible=ready;actor.mood.swing=null
    if(ready){ // side on to the target line, ball in front, club following the hands
     if(club.parent!==actor.root)actor.root.add(club);if(play.meter!=null)play.back=play.meter*1.5;else if(!play.swing)play.back=0
     const t=min(1,(1-play.swing/.55)*1.7),e=t*t*(3-2*t),a=play.swing>0?(play.back||0)*(1-e)-1.9*e:play.back,face=yaw+PI/2,o=play.swing>0&&play.from?{x:play.from[0],z:play.from[1]}:ball,X=o.x-sin(face)*1.06,Z=o.z+cos(face)*1.06
     actor.mood.swing=a;player.updateMatrixWorld();actor.root.position.copy(player.worldToLocal(new T.Vector3(X,floorY(X,Z),Z)));actor.root.rotation.y=-face-player.rotation.y;play.posed=true
     club.position.set(sin(a)*.5,.86+(1-cos(a))*.55,-.42*cos(a*.7));club.rotation.set(.62,0,a*1.35)
    }else if(play.posed){play.posed=false;actor.root.position.set(0,0,0);actor.root.rotation.y=0}
    return
   }
   if(!club.parent)player.add(club);play.swing=max(0,play.swing-dt);const ready=!ride&&!moving&&(play.near||play.swing>0);club.visible=ready
   if(ready){const back=play.meter!=null?play.meter*1.5:play.swing>0?-(1-play.swing/.55)*1.7:0;club.position.set(.05,1.02,-.3);club.rotation.set(-.32,0,back);for(const [i,a] of player.rig.arms.entries()){a.rotation.x=.62;a.rotation.z=(i?-.3:.3)+back*.35;a.elbow.rotation.x=.12}player.rig.torso.rotation.y=back*.35}
  }}
}
