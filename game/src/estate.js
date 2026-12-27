// Raj Bhavan gate and gardens, and the grounds of the four ridge schools. Golf is in golf.js.
// The sites and buildings are mapped. Gate, garden plan, yards, uniforms, hours and timetables are invented.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {works} from './works.js'
import {strollers} from './folk.js'
import {golf} from './golf.js'
const {sin,cos,hypot,PI,atan2,max,min,abs,floor,random}=Math
export const RAJ={opens:8,closes:18},rajOpen=h=>h>=RAJ.opens&&h<RAJ.closes,flagUp=h=>h>=6&&h<18
const GATE={x:-640,z:573.5}
const BOUNDS=[[-640,578.6],[-628,583],[-610,577],[-585,572],[-583,640],[-583,692],[-600,712],[-612,720],[-690,722],[-778,722],[-778,586],[-714,568],[-680,558],[-662,561],[-640,568.4]]
// The garden walk, from the forecourt round both lawns and back to the gate.
const TOUR=[[-703,592],[-727,600],[-750,606],[-750,630.5],[-757.5,640],[-750,649.5],[-750,676],[-742,692],[-720,700],[-680,704],[-652,704],[-630,707],[-606,699],[-596,680],[-596,632],[-606,606],[-628,589],[-646,580]]
// yard: centre, angle, length, width. road: where the path leaves the mapped road.
export const SCHOOLS=[
 {id:'joseph',name:"ST JOSEPH'S COLLEGE",yard:[-433.6,504.3,PI/4,22,12],road:[-426.2,487.7,2.2],game:'hoops',coat:0x24344f,floor:0x4f6f78,color:'#24344f'},
 {id:'saints',name:"ALL SAINTS' COLLEGE",yard:[-533.4,127.9,PI*5/8,22,12],road:[-521.1,120.7,3.1],game:'hoops',coat:0x5a6f8c,floor:0x7a5548,color:'#3f5678'},
 {id:'mary',name:"ST MARY'S CONVENT",yard:[-190.7,369.5,PI*5/8,20,11],road:[-177.4,368.3,3.1],game:'hoops',coat:0x2f5d46,floor:0x55705a,color:'#2f5d46'},
 {id:'sherwood',name:'SHERWOOD COLLEGE',yard:[-922.5,-415.3,PI/2,26,14],road:[-906.3,-416.9,2.2],game:'goals',coat:0x6b2a34,floor:0x9a8058,color:'#6b2a34'}]
export const lesson=h=>h>=7.5&&h<8?'assembly':h>=8&&h<15.5?'games':null
const timetable=h=>h<7.5||h>=15.5?'The school day runs from 07:30 to 15:30':h<8?'Morning assembly until 08:00':'Games on the yard until 15:30'
export function estate(w){
 const {T,stamp,solid,ground,floorY,obstacle,roadAt,sign,scene,mat,cube,cyl,sphere,cone,rock,chance,lamp,traders,stall,deck,deckAt,within}=w
 const build=works(w),{frame,way,rim,finish,fence}=build,sheet=build.sheets(),uses=[],seats=[],crowd=strollers(),stone=0xb0a894,trim=0xd9cfb6
 const inside=(x,z)=>within(x,z,BOUNDS)
 const bench=(x,z,a,label='Sit in the garden')=>{const y=floorY(x,z);for(const e of [-.45,.45])seats.push({x:x+Math.cos(a)*e,z:z-Math.sin(a)*e,a:PI-a,y});const at=frame(x,z,a),put=(u,h,v,W,H,D,c)=>{const [X,Z]=at(u,v);stamp(X,y+h,Z,W,H,D,c,a)};if(w.piece)w.piece('bench_park',x,y,z,a);else{put(0,.46,0,1.8,.07,.46,0x7b5233);put(0,.8,-.24,1.8,.4,.06,0x7b5233);for(const e of [-.7,.7])put(e,.4,0,.08,.8,.5,0x2f4a42)}solid(x,z,1.8,.5,a,.9)
  uses.push({x,z,r:1.6,seat:true,label,run:g=>{if(g.busy)return g.toast('No time to sit just now');g.pass(.5);g.toast('Half an hour goes by')}})}
 const post=(x,z)=>{const y=floorY(x,z);stamp(x,y+1.75,z,.055,3.5,.055,0x1b332f,0,cyl);stamp(x,y+3.6,z,.2,.4,.2,0xffebbc);stamp(x,y+3.9,z,.3,.22,.3,0x183533,0,cone);solid(x,z,.2,.2,0,3);lamp(x,y+3.6,z)}
 // ---- main gate: stone piers, an arch over the drive and two iron leaves
 const gy=max(floorY(GATE.x,GATE.z),floorY(GATE.x,GATE.z-4),floorY(GATE.x,GATE.z+4)),gate=solid(GATE.x,GATE.z,.4,7.4,0,-9)
 for(const s of [-1,1]){const z=GATE.z+s*4.35;stamp(GATE.x,gy+2.5,z,1.3,6,1.3,stone);for(const h of [.6,2.2,3.8])stamp(GATE.x,gy+h,z,1.42,.16,1.42,trim);stamp(GATE.x,gy+5.6,z,1.6,.24,1.6,trim);stamp(GATE.x,gy+6.5,z,.75,1.7,.75,0x4d5553,PI/8,cone);stamp(GATE.x,gy+7.5,z,.12,.3,.12,0xc9a551,0,sphere);solid(GATE.x,z,1.35,1.35,0,6)
  // Sentry box, painted, on the road side
  const X=GATE.x+3.4,Z=GATE.z+s*4.9,y=floorY(X,Z);for(const [u,v,W,D] of [[-.5,0,.08,1.1],[0,-.5,1.1,.08],[0,.5,1.1,.08]])stamp(X+u,y+1.15,Z+v,W,2.5,D,0xeee6d2);for(let k=0;k<3;k++)for(const v of [-.55,.55])stamp(X,y+.5+k*.8,Z+v,1.12,.22,.03,0xa8322a);stamp(X,y+2.75,Z,.85,.8,.85,0x7a2f2a,PI/4,cone);solid(X-.45,Z,.2,1.1,0,2.4);for(const v of [-.5,.5])solid(X,Z+v,1.1,.12,0,2.4)}
 for(let i=0;i<=16;i++){const t=i/16*PI;stamp(GATE.x,gy+5.7+sin(t)*1.1,GATE.z+cos(t)*3.8,.7,.5,.62+.5*sin(t),stone,0,cube,atan2(cos(t)*1.1,sin(t)*3.8))}
 stamp(GATE.x,gy+5.75,GATE.z,.5,.7,7.4,trim);for(const s of [-1,1])sign('राज भवन  ·  RAJ BHAVAN',GATE.x+s*.3,GATE.z,s*PI/2,'#23483f',5.2,gy+5.76).userData.reach=150
 const leaf=mergeGeometries([[0,.2,1.8,.07,.1,3.5],[0,1.3,1.8,.07,.08,3.5],[0,2.5,1.8,.07,.1,3.5],...Array.from({length:12},(_,i)=>[0,1.5,.12+i*.305,.045,2.7,.045])].map(([x,y,z,a,b,c])=>new T.BoxGeometry(a,b,c).translate(x,y,z))),leaves=[-1,1].map(s=>{const o=new T.Mesh(leaf,mat(0x26332e));o.position.set(GATE.x,gy+.05,GATE.z+s*3.7);o.castShadow=true;scene.add(o);return o})
 sign('VISITORS 08:00 TO 18:00',GATE.x+1.2,GATE.z+7.2,PI/2,'#23483f',2.6,floorY(GATE.x+1.2,GATE.z+7.2)+1.5);stamp(GATE.x+1.15,floorY(GATE.x+1.2,GATE.z+7.2)+.65,GATE.z+7.2,.08,1.4,.08,0x3b4442)
 fence(BOUNDS,{post:0x26332e,bar:0x3b4a44,bars:[.25,.8,1.35,1.9],height:2.2,clear:(x,z)=>roadAt(x,z).gap>.4})
 const guards=[-1,1].map(s=>({x:GATE.x+4.6,z:GATE.z+s*4.9}))
 for(const g of guards)uses.push({...g,r:2.2,guard:true,label:'Speak to the guard',run:q=>q.toast(rajOpen(q.hour)?'Keep to the drive and the garden walk, please':'Closed to visitors. Come between 08:00 and 18:00')})
 // ---- forecourt and garden walk
 const gravel=(i,j)=>[0xb9ab90,0xb2a489,0xc0b297][(i*7+j*3)%3]
 sheet.ribbon(TOUR,2.6,gravel);sheet.disc(-712,587,11,8,0,gravel,-.015);sheet.disc(-750,640,9.4,9.4,0,gravel,-.015)
 // The national flag flies from sunrise until sunset.
 const FLAG={x:-716,z:586},fy=floorY(FLAG.x,FLAG.z);stamp(FLAG.x,fy+.15,FLAG.z,1.5,.3,1.5,trim,PI/8,cyl);stamp(FLAG.x,fy+.4,FLAG.z,.9,.3,.9,stone,PI/8,cyl);stamp(FLAG.x,fy+7,FLAG.z,.07,13.4,.07,0xe6e6e0,0,cyl);stamp(FLAG.x,fy+13.8,FLAG.z,.12,.12,.12,0xc9a551,0,sphere);solid(FLAG.x,FLAG.z,2.4,2.4,0,.6)
 const flag=new T.Group();for(const [i,c] of [0xe98a2f,0xf5f3ea,0x2e7d45].entries()){const o=new T.Mesh(new T.PlaneGeometry(2.4,.53),new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));o.position.set(1.25,.53-i*.53,0);flag.add(o)}
 {const o=new T.Mesh(new T.CylinderGeometry(.2,.2,.03,20),mat(0x24418a));o.rotation.x=PI/2;o.position.set(1.25,0,0);flag.add(o)}flag.position.set(FLAG.x,fy+1.6,FLAG.z);scene.add(flag)
 const blooms=[[0xc7446a,0xe8879f,0xf3d9dd],[0xe9c13f,0xe98a2f,0xf5e9b8],[0xb03038,0xd8534a,0xf0ead8],[0x7a5aa8,0xa88ac8,0xe6e0f0]]
 // A flower bed: dark soil with blooms set in a spiral.
 const bed=(x,z,r,k,n=r*r*16)=>{const y=floorY(x,z);stamp(x,y+.05,z,r,.16,r,0x4d3a28,0,cyl);for(let i=0;i<n;i++){const a=i*2.4,d=r*.92*Math.sqrt(i/n),X=x+cos(a)*d,Z=z+sin(a)*d,h=floorY(X,Z);stamp(X,h+.17,Z,.13,.12,.13,0x47703a,i,rock);if(i%4)stamp(X,h+.32,Z,.095,.08,.095,blooms[k%4][i%3],i,rock)}}
 // ---- west lawn: four hedged quarters round a fountain
 const C={x:-750,z:640}
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=C.x+s*11.5,z=C.z+t*21,W=15,D=23;sheet.rect(x,z,0,W+1,D+1,(i,j)=>(j>>1)&1?0x5f8a3c:0x68933f,-.03)
  // Hedges on all sides, open for three metres towards the centre walk
  const run=(X,Z,l,a)=>{const n=max(1,Math.round(l/1.5));for(let i=0;i<n;i++){const k=((i+.5)/n-.5)*l,U=X+sin(a)*k,V=Z+cos(a)*k,y=floorY(U,V);stamp(U,y+.34,V,.62,.8,l/n+.04,[0x33592f,0x3a6334,0x2f5230][i%3],a)}solid(X,Z,.62,l,a,.74)}
  run(x+s*W/2,z,D,0);for(const e of [-1,1]){run(x,z+e*D/2,W,PI/2);run(x-s*W/2,z+e*(D/4+.75),D/2-1.5,0)}
  for(const u of [-1,1])for(const v of [-1,1])bed(x+u*4.3,z+v*7,1.7,(u+v*2+s+t*2+8)|0)
  const y=floorY(x,z);stamp(x,y+.1,z,1.9,.2,1.9,0x4d3a28,0,cyl);stamp(x,y+2.1,z,1,4,1,0x2b4f30,0,cone);stamp(x,y+.3,z,.14,.5,.14,0x5a4030,0,cyl);solid(x,z,1.5,1.5,0,3)
 }
 // Fountain
 const wy=floorY(C.x,C.z);{const low=min(...[0,1,2,3].map(i=>floorY(C.x+cos(i*PI/2)*3,C.z+sin(i*PI/2)*3)))-.3;stamp(C.x,(wy+.62+low)/2,C.z,3.2,wy+.62-low,3.2,stone,PI/8,cyl);stamp(C.x,wy+.64,C.z,3.3,.1,3.3,trim,PI/8,cyl);stamp(C.x,wy+.7,C.z,2.85,.03,2.85,0x3f7f8c,PI/8,cyl)
  stamp(C.x,wy+1.2,C.z,.32,1.2,.32,stone,0,cyl);stamp(C.x,wy+1.85,C.z,1.35,.16,1.35,trim,0,cyl);stamp(C.x,wy+1.95,C.z,1.2,.03,1.2,0x4f93a0,0,cyl);stamp(C.x,wy+2.35,C.z,.2,.8,.2,stone,0,cyl);stamp(C.x,wy+2.8,C.z,.6,.12,.6,trim,0,cyl)
  for(const a of [0,PI/4])solid(C.x,C.z,5.9,5.9,a,1.1);solid(C.x,C.z,1.6,1.6,0,2.8)}
 const drops=new T.InstancedMesh(new T.SphereGeometry(.05,5,4),new T.MeshBasicMaterial({color:0xe6f4f7,transparent:true,opacity:.75}),110);drops.frustumCulled=false;drops.visible=false;scene.add(drops)
 for(const [x,z,a] of [[-758.6,633,PI*.3],[-741.6,633,-PI*.3],[-758.6,647.5,PI*.7],[-741.6,647.5,-PI*.7]])bench(x,z,a)
 // ---- rose walk along the south lawn: arches with climbing roses
 const arches=[];for(let i=0;i<9;i++){const t=i/8,x=-717+t*34,z=700.3+t*3.4,a=atan2(34,3.4),at=frame(x,z,a),y=max(floorY(...at(-1.7,0)),floorY(...at(1.7,0)));arches.push([x,z])
  for(const s of [-1,1]){const [X,Z]=at(s*1.75,0),g=floorY(X,Z);stamp(X,(y+2.5+g)/2,Z,.1,y+2.6-g,.1,0x3b5a48);solid(X,Z,.2,.2,0,2.5);for(let k=0;k<9;k++){const q=at(s*(1.75+.1*sin(k*2)),.16*cos(k*3));stamp(q[0],g+.2+k*.29,q[1],.2,.18,.2,k%3?0x3f6a38:blooms[0][k%2],k,rock)}}
  for(let k=0;k<11;k++){const u=-1.75+k*.35,q=at(u,.1*sin(k*2));stamp(q[0],y+2.62+.35*(1-(u/1.75)**2),q[1],.22,.17,.24,k%3===1?blooms[(i%2)*2][k%2]:0x3f6a38,k,rock)}}
 for(const [x,z,k] of [[-712,706,0],[-704,707,2],[-696,708,1],[-688,708.6,0],[-712,695,2],[-704,696,1],[-696,697.4,3]])bed(x,z,1.5,k)
 sheet.rect(-690,700.5,0,62,17,(i,j)=>(i>>1)&1?0x5f8a3c:0x68933f,-.035);bench(-673,701.6,0);bench(-664,701.6,0);bench(-592.6,652,-PI/2)
 for(const [x,z,title,text] of [[-731.5,603,'RAJ BHAVAN','Built around 1900 as a summer residence for the governor of the province'],[-745.6,672,'THE WEST GARDEN','The garden is planned round one fountain, with a hedge for each season'],[-722.5,697.2,'THE ROSE WALK','Roses at this height flower from May until the first frost']]){const y=floorY(x,z);stamp(x,y+.5,z,.07,1.1,.07,0x3b4442);sign(title,x,z,PI*.15,'#23483f',1.7,y+1.2).userData.reach=45;uses.push({x,z,r:1.7,board:true,label:'Read the board',run:g=>g.toast(text,4)})}
 for(const [x,z] of [[-722,594],[-745,612],[-745,668],[-738,699],[-660,707],[-625,710],[-592.5,690],[-592.5,625],[-617,601],[-652,582.5]])post(x,z)
 // ---- school yards: level ground, a path from the road, an arch, equipment
 const torus=new T.TorusGeometry(.27,.022,6,16);torus.rotateX(PI/2)
 const yards=SCHOOLS.map((s,n)=>{
  const [x,z,a,W,D]=s.yard,at=frame(x,z,a);let level=-9,low=1e9;for(let u=-W/2;u<=W/2;u+=1)for(let v=-D/2;v<=D/2;v+=1){const y=floorY(...at(u,v));level=max(level,y);low=min(low,y)}level+=.06
  const put=(u,h,v,X,Y,Z,c,g,t)=>{const [p,q]=at(u,v);stamp(p,level+h,q,X,Y,Z,c,a,g,t)}
  deck(x,z,a,W,D,level,level);put(0,(low-level-.5)/2-.05,0,W+.2,level-low+.5,D+.2,0x958b7b);put(0,-.03,0,W+.1,.06,D+.1,s.floor);rim(x,z,a,W,D,level)
  const line=(u,v,X,Z)=>put(u,.006,v,X,.012,Z,0xece6d6);for(const e of [-1,1]){line(0,e*(D/2-1),W-2,.07);line(e*(W/2-1),0,.07,D-2);if(s.game==='hoops'){line(e*(W/2-3.4),-1.3,4.8,.07);line(e*(W/2-3.4),1.3,4.8,.07);line(e*(W/2-5.8),0,.07,2.6)}else{line(e*(W/2-2.5),-3,3,.07);line(e*(W/2-2.5),3,3,.07);line(e*(W/2-4),0,.07,6)}}line(0,0,.07,D-2)
  for(let i=0;i<16;i++){const t=i*PI/8;put(cos(t)*1.6,.006,sin(t)*1.6,.3,.012,.07,0xece6d6)}
  for(const e of [-1,1]){
   if(s.game==='hoops'){put(e*(W/2-.45),1.7,0,.14,3.4,.14,0x4a5a60);solid(...at(e*(W/2-.45),0),.3,.3,a,3.4);put(e*(W/2-.85),3.35,0,.9,.08,.08,0x4a5a60);put(e*(W/2-1.3),3.4,0,.05,1.05,1.7,0xf1efe4);put(e*(W/2-1.27-.06),3.25,0,.02,.45,.6,0xc9402f);put(e*(W/2-1.66),3.05,0,1,1,1,0xe0661c,torus)}
   else{for(const v of [-2,2]){put(e*(W/2-1),1.1,v,.1,2.2,.1,0xf1efe4);solid(...at(e*(W/2-1),v),.2,.2,a,2.2)}put(e*(W/2-1),2.2,0,.1,.1,4.1,0xf1efe4)}}
  // Path up from the road through the school arch
  const [rx,rz,rw]=s.road,l=hypot(x-rx,z-rz),ux=(x-rx)/l,uz=(z-rz)/l,g=[rx+ux*(rw+1.1),rz+uz*(rw+1.1)];let d=l;while(d>1){const X=rx+ux*(l-d),Z=rz+uz*(l-d),u=(X-x)*cos(a)-(Z-z)*sin(a),v=(X-x)*sin(a)+(Z-z)*cos(a);if(abs(u)<W/2-.3&&abs(v)<D/2-.3)break;d-=.2}
  const end=[rx+ux*(l-d),rz+uz*(l-d)],kerb=[rx+ux*(rw+.05),rz+uz*(rw+.05)],path=way([kerb,end],{width:2.4,first:floorY(...kerb)+.03,last:level}),ga=atan2(-ux,-uz),gt=frame(g[0]+ux*.4,g[1]+uz*.4,ga),h=floorY(...gt(0,0))
  for(const e of [-1,1]){const [X,Z]=gt(e*1.9,0),b=min(floorY(X,Z),h)-.4;stamp(X,(b+h+3)/2,Z,.62,h+3-b,.62,0xc7bda6,ga);stamp(X,h+3.08,Z,.8,.16,.8,trim,ga);solid(X,Z,.65,.65,ga,h+3-floorY(X,Z))
   const wing=[];for(let k=0;k<3;k++)wing.push(gt(e*(2.2+k*2.2),0));fence(wing,{step:2.2,post:0x26332e,bar:0x3b4a44,bars:[.3,.8,1.3],height:1.6,clear:(X,Z)=>roadAt(X,Z).gap>.5&&!obstacle(X,Z,.5)&&deckAt(X,Z)==null})}
  {const [X,Z]=gt(0,0),b=gt(0,.14),c=gt(0,-.14);stamp(X,h+3.3,Z,4.6,.6,.2,0x6b5a44,ga);sign(s.name,b[0],b[1],ga,s.color,4.2,h+3.3).userData.reach=110;sign('LEARN  ·  SERVE  ·  PLAY',c[0],c[1],ga+PI,s.color,3.4,h+3.3).userData.reach=60}
  // Bell, bench and notice board on whichever side is away from the path
  const e=(end[0]-x)*sin(a)+(end[1]-z)*cos(a)>0?-1:1,side=e*(D/2-.45);for(const u of [-W/4,W/4]){put(u,.44,side,2.4,.07,.4,0x7b5233);for(const k of [-.9,.9])put(u+k,.22,side,.08,.44,.36,0x2f4a42);solid(...at(u,side),2.4,.45,a,.6)}
  uses.push({x:at(W/4,side)[0],z:at(W/4,side)[1],r:1.7,seat:true,label:'Watch the game',run:g=>{if(g.busy)return g.toast('No time to sit just now');g.pass(.5);g.toast('Half an hour goes by')}})
  put(0,1.5,side,.12,3,.12,0x4a5a60);put(0,2.9,side-e*.3,.08,.08,.7,0x4a5a60);put(0,2.55,side-e*.55,.2,.36,.2,0xd6a244,cone);solid(...at(0,side),.2,.2,a,3)
  uses.push({x:at(0,side)[0],z:at(0,side)[1],r:1.7,board:s.id,label:h=>'Read the timetable',run:g=>g.toast(timetable(g.hour))})
  const ball=new T.Mesh(new T.SphereGeometry(s.game==='hoops'?.13:.12,12,9),new T.MeshLambertMaterial({color:s.game==='hoops'?0xc9682c:0xf1efe4}));ball.visible=false;scene.add(ball)
  const y={...s,n,x,z,a,W,D,at,level,path,gate:g,end,ball,kids:[],u:0,v:0,h:0,from:[0,0],to:[0,0],t:1,dur:1,arc:.6,wait:1,score:0,shot:null}
  uses.push({kick:y,r:1.9,get x(){return y.ball.visible?at(y.u,y.v)[0]:1e6},get z(){return y.ball.visible?at(y.u,y.v)[1]:1e6},label:()=>y.t<1?null:s.game==='hoops'?'Throw at the hoop':'Kick the ball',run:()=>shoot(y)})
  return y
 })
 // The player's shot goes where they are looking. A straight one at the hoop or goal counts.
 let look=0
 function shoot(y){
  const dx=sin(look),dz=-cos(look),du=dx*cos(y.a)-dz*sin(y.a),dv=dx*sin(y.a)+dz*cos(y.a),e=du<0?-1:1,reach=y.W/2-(y.game==='hoops'?1.66:1),k=(e*reach-y.u)/(du||1e-6),v=y.v+dv*k,dist=hypot(e*reach-y.u,y.v),hit=y.game==='hoops'?abs(v)<.55&&k<9:abs(v)<1.9&&k<20
  const lim=min(hit?k:1e9,y.game==='hoops'?7:15,abs(du)>.02?((du>0?1:-1)*(y.W/2-.8)-y.u)/du:1e9,abs(dv)>.02?((dv>0?1:-1)*(y.D/2-.8)-y.v)/dv:1e9)
  y.from=[y.u,y.v];y.to=[y.u+du*lim,y.v+dv*lim];y.t=0;y.dur=.45+lim*.07;y.arc=y.game==='hoops'?1.3+lim*.12:.5;y.shot=hit?'in':dist<9?'miss':null;y.wait=3
 }
 const links=golf({...w,frame,sheet,course:w.course})
 for(const u of links.uses)uses.unshift(u)
 sheet.lay();finish()
 // ---- people
 let closing=false,time=0,raise=1,sentries=[],shut=false
 function populate({human,park}){
  sentries=guards.map((g,i)=>{const o=human(false,0x8a7a4a);park(o,g.x,g.z,PI/2);o.visible=false;return {...g,o,i}})
  crowd.add({human,park},TOUR.map(([x,z])=>({x,z})),6,rajOpen);crowd.add({human,park},links.path,4,h=>h>=7.5&&h<17.5)
  for(const y of yards)for(let i=0;i<6;i++){const g=human(false,y.coat);g.scale.setScalar(.8+.02*i);g.visible=false;y.kids.push({g,park,u:-4+i*1.6,v:0,t:i,i,face:0})}
 }
 function play(y,dt,p,hour,toast,tone){
  const now=lesson(hour),far=hypot(y.x-p.x,y.z-p.z)>95;if(far||!now){y.ball.visible=false;for(const k of y.kids)k.g.visible=false;return}
  const [px,pz]=[(p.x-y.x)*cos(y.a)-(p.z-y.z)*sin(y.a),(p.x-y.x)*sin(y.a)+(p.z-y.z)*cos(y.a)]
  y.ball.visible=now==='games'
  if(now==='games'){
   if(y.t<1){y.t=min(1,y.t+dt/y.dur);y.u=y.from[0]+(y.to[0]-y.from[0])*y.t;y.v=y.from[1]+(y.to[1]-y.from[1])*y.t;y.h=y.arc*4*y.t*(1-y.t)+(y.shot==='in'&&y.game==='hoops'?y.t*2.9:0)
    if(y.t===1&&y.shot){if(y.shot==='in'){y.score++;toast(y.game==='hoops'?'Basket! That is '+y.score:'Goal! That is '+y.score);tone(660,.3,990)}else toast(y.game==='hoops'?'Off the rim':'Wide');y.shot=null;if(y.game==='hoops')y.u*=.86}}
   else{y.h=max(0,y.h-dt*5);const near=hypot(px-y.u,pz-y.v)<3.2;y.wait-=dt;if(y.wait<=0&&!near){y.wait=1.2+random()*1.8;y.from=[y.u,y.v];y.to=[(random()-.5)*(y.W-6),(random()-.5)*(y.D-3.4)];y.t=0;y.dur=.6+hypot(y.to[0]-y.u,y.to[1]-y.v)*.1;y.arc=y.game==='hoops'?1.6:.35}}
   const [bx,bz]=y.at(y.u,y.v);y.ball.position.set(bx,y.level+.13+y.h+(y.game==='hoops'&&y.t===1&&y.h===0?abs(sin(time*6))*.5:0),bz)
  }
  for(const k of y.kids){
   let gu,gv,run=0;if(now==='assembly'){gu=-4+(k.i%3)*4;gv=k.i<3?-1:1.2}else{const r=k.i*PI/3+time*.15,d=1.3+k.i*.75;gu=max(-y.W/2+1,min(y.W/2-1,y.u+cos(r)*d));gv=max(-y.D/2+1.2,min(y.D/2-1.2,y.v+sin(r)*d))}
   const du=gu-k.u,dv=gv-k.v,d=hypot(du,dv),off=hypot(k.u-px,k.v-pz)
   if(d>.25){run=min(1,d/2);const step=min(d,dt*(1+run*2.4));let U=k.u+du/d*step,V=k.v+dv/d*step;if(hypot(U-px,V-pz)<.7&&hypot(U-px,V-pz)<off)run=0;else{k.u=U;k.v=V}}
   const [x,z]=y.at(k.u,k.v),dir=run>.12?[du,dv]:now==='assembly'?[0,1]:[y.u-k.u,y.v-k.v],dx=dir[0]*cos(y.a)+dir[1]*sin(y.a),dz=-dir[0]*sin(y.a)+dir[1]*cos(y.a),want=atan2(dx,-dz);k.face+=atan2(sin(want-k.face),cos(want-k.face))*min(1,dt*8)
   k.t+=dt*(run>.12?9:1.5);k.x=x;k.z=z;k.g.visible=true;k.park(k.g,x,z,k.face);k.g.pose(k.t,run>.12?.35+run*.6:.018,false,false,false)
  }
 }
 const near=(x,z,points,r)=>points.some((q,i)=>{if(!i)return false;const p=points[i-1],u=q[0]-p[0],v=q[1]-p[1],t=min(1,max(0,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v)));return hypot(p[0]+u*t-x,p[1]+v*t-z)<r})
 return {uses,seats,links,yards,tour:TOUR.map(([x,z])=>({x,z})),guards,arches,bounds:BOUNDS,gateAt:GATE,gate,inside,populate,folk:crowd.folk,flag,flagBase:fy,get open(){return !shut},
  // Trees stay off the lawns, paths, fairways, yards and the views down to them.
  keep:(x,z)=>links.keep(x,z)||x>-775&&x<-725&&z>596&&z<692||x>-726&&x<-655&&z>690&&z<716||near(x,z,TOUR,3.4)||hypot(x+712,z-587)<14||hypot(x-GATE.x,z-GATE.z)<14||yards.some(y=>hypot(x-y.x,z-y.z)<y.W/2+3||near(x,z,[y.gate,y.end],4)||hypot(x-y.gate[0],z-y.gate[1])<8),
  update(dt,p,{hour,yaw,busy,ride,moving,playing,toast,tone,player}){
   time+=dt;look=yaw;const here=inside(p.x,p.z),d=hypot(p.x-GATE.x,p.z-GATE.z),open=rajOpen(hour)||here||!!busy||!shut&&d<4
   if(shut===open){shut=!open;gate.h=open?-9:3.2}
   for(const [i,o] of leaves.entries()){const s=i?1:-1,goal=open?PI/2:0;o.userData.k=(o.userData.k??goal)+(goal-(o.userData.k??goal))*min(1,dt*2.5);o.rotation.y=s>0?PI+o.userData.k:-o.userData.k}
   if(here&&playing){if(!rajOpen(hour)&&!closing&&!busy)toast('The grounds are closed. The guard will let you out');closing=!rajOpen(hour)}else closing=false
   raise+=max(-dt*.12,min(dt*.12,(flagUp(hour)?1:0)-raise));flag.position.y=fy+1.6+raise*11;flag.visible=raise>.02&&hypot(p.x-FLAG.x,p.z-FLAG.z)<450;flag.rotation.y=.5+sin(time*.7)*.25;flag.children.forEach((o,i)=>{o.rotation.y=i<3?sin(time*2.6+i*.4)*.12:0})
   for(const g of sentries){g.o.visible=hypot(g.x-p.x,g.z-p.z)<85;if(g.o.visible)g.o.pose(time*1.3+g.i,.012,false,false,false)}
   drops.visible=here&&hypot(p.x-C.x,p.z-C.z)<85&&hour>=7&&hour<20
   if(drops.visible){const m=new T.Matrix4();for(let i=0;i<110;i++){const top=i<40,q=(time*.75+chance(i,1.7))%1,a=chance(i,5.3)*2*PI,r=top?.12+q*.95:1.25+q*1.25,y=top?2.9+3.2*q-4.2*q*q:1.95+.9*q-2.1*q*q;drops.setMatrixAt(i,m.makeTranslation(C.x+cos(a)*r,wy+y,C.z+sin(a)*r))}drops.instanceMatrix.needsUpdate=true}
   crowd.update(dt,p,hour);for(const y of yards)play(y,dt,p,hour,toast,tone)
   links.update(dt,p,{yaw,busy,ride,moving,toast,tone,player})
  }}
}
