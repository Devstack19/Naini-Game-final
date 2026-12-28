// Vehicle dynamics. A planar body on slipping tyres, sprung at every wheel, with impulses for whatever it hits.
// Nothing here draws: the same code runs in the game, on the phone and in the bot tests.
// Heading 0 faces north (-z) and grows clockwise; "right" is therefore (cos, sin).
const {sin,cos,abs,min,max,hypot,atan,atan2,exp,sqrt,sign}=Math,clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,G=9.81
export const SPECS={
 car:{m:980,front:1.24,rear:1.22,track:.74,yaw:1.35,power:60e3,pull:6.2,brake:10.2,steer:.74,rate:3.4,mu:1.08,drag:.40,hcg:.52,w:8.6,damp:.42,pitch:1.15,roll:.36,circles:[-1.27,0,1.27],r:.93,drive:'front'},
 bike:{m:265,front:.69,rear:.69,track:0,yaw:.42,power:20e3,pull:6.2,brake:8.6,steer:.62,rate:4.2,mu:1.04,drag:.34,hcg:.55,w:11,damp:.45,pitch:.36,roll:.1,circles:[-.67,0,.67],r:.38,drive:'rear'}
}
export const newState=()=>({x:0,z:0,h:0,vx:0,vz:0,w:0,steer:0,y:0,vy:0,pitch:0,vp:0,roll:0,vr:0,lean:0,spin:[0,0],travel:[0,0,0,0],ground:[0,0,0,0],load:[1,1],slip:0,skid:[0,0],ax:0,ay:0,air:0,rpm:800,gear:1,gas:0,brake:0,hand:false,hits:[],kind:'car'})
export function place(s,kind,x,z,h,speed,floorY){Object.assign(s,newState(),{kind,x,z,h,vx:sin(h)*speed,vz:-cos(h)*speed});seat(s,floorY);return s}
SPECS.bus={...SPECS.car,m:7400,front:2.35,rear:2.25,track:1.0}
const wheelsOf=S=>S.track?[[-S.track,S.front],[S.track,S.front],[-S.track,-S.rear],[S.track,-S.rear]]:[[0,S.front],[0,-S.rear]]
const HOLD={}
function layout(kind){return HOLD[kind]||(HOLD[kind]=wheelsOf(SPECS[kind]))}
// Rest height, pitch and roll of a body standing on uneven ground.
export function stance(kind,x,z,h,floorY){
 const S=SPECS[kind],f=sin(h),g=-cos(h),at=(a,b)=>floorY(x+cos(h)*a+f*b,z+sin(h)*a+g*b)
 if(!S.track){const a=at(0,S.front),b=at(0,-S.rear);return {y:(a+b)/2,pitch:clamp(atan2(a-b,S.front+S.rear),-.62,.62),roll:0}}
 const a=at(-S.track,S.front),b=at(S.track,S.front),c=at(-S.track,-S.rear),d=at(S.track,-S.rear)
 return {y:(a+b+c+d)/4,pitch:clamp(atan2((a+b-c-d)/2,S.front+S.rear),-.62,.62),roll:clamp(atan2((b+d-a-c)/2,2*S.track),-.4,.4)}
}
function seat(s,floorY){const q=stance(s.kind,s.x,s.z,s.h,floorY);s.y=q.y;s.pitch=q.pitch;s.roll=q.roll;s.vy=s.vp=s.vr=0;s.rates=s.bite=null;s.ground=layout(s.kind).map(([a,b])=>floorY(s.x+cos(s.h)*a+sin(s.h)*b,s.z+sin(s.h)*a-cos(s.h)*b))}
const grab=(a,b=9.5,c=1.45)=>sin(c*atan(b*a)) // tyre force against slip angle: rises, peaks near 9 degrees, then fades
// env: floorY(x,z), contact(x,z,r) -> {nx,nz,depth,other,soft}
export function drive(s,dt,input,env){
 const S=SPECS[s.kind],W=layout(s.kind),n=W.length,base=S.front+S.rear,m=S.m,I=m*S.yaw,health=.5+.5*(input.health??1),grip=input.grip??1
 s.hits.length=0
 const u0=s.vx*sin(s.h)-s.vz*cos(s.h),gas=clamp(input.gas,-1,1),back=gas<0&&u0<.7||gas===0&&u0<-.05
 const want=clamp(input.steer,-1,1),lock=min(S.steer,atan(base*8.4*grip/max(4,u0*u0))*1.18+.03)
 s.steer+=clamp(want*lock-s.steer,-S.rate*dt*(want?1:1.6),S.rate*dt*(want?1:1.6))
 const braking=gas<0&&u0>=.7?-gas:gas>0&&u0<-.7?gas:0,pull=braking||input.dead?0:gas;s.hand=!!input.hand
 s.gas=mix(s.gas,max(0,back?-pull:pull),1-exp(-dt*9));s.brake=mix(s.brake,braking||(s.hand?.7:0),1-exp(-dt*12))
 // ---- suspension
 const c=cos(s.h),f=sin(s.h),was=s.ground,now=W.map(([a,b])=>env.floorY(s.x+c*a+f*b,s.z+f*a-c*b)),K=m*S.w*S.w/n,D=2*S.damp*S.w*m/n,rate=now.map((g,i)=>clamp((g-(was[i]??g))/dt,-4,4)),steps=4,h=dt/steps
 s.knock=0;for(let i=0;i<n;i++)s.knock=max(s.knock,abs(rate[i]-(s.rates?.[i]??rate[i])));s.rates=rate // how hard the road just struck a wheel, m/s
 let loads=[0,0],touch=0;const held=[0,0]
 for(let k=0;k<steps;k++){
  let F=0,P=0,R=0;loads=[0,0]
  for(let i=0;i<n;i++){
   const [a,b]=W[i],squash=now[i]-(s.y+s.pitch*b+s.roll*a),rush=rate[i]-(s.vy+s.vp*b+s.vr*a);let N=squash<-.16?0:m*G/n+K*squash+D*rush;if(squash>.13)N+=K*(squash-.13)*7
   N=clamp(N,0,m*G*5/n);F+=N;P+=N*b;R+=N*a;loads[b>0?0:1]+=N;s.travel[i]=clamp(squash,-.12,.12)
  }
  touch=F;held[0]+=loads[0]/steps;held[1]+=loads[1]/steps
  s.vy+=(F/m-G)*h;s.vp+=(P/m+s.ax*S.hcg*(F>0))/S.pitch*h;if(S.track)s.vr+=(R/m+s.ay*S.hcg*(F>0))/S.roll*h
  if(!F){s.vp*=1-h*.6;s.vr*=1-h*.6}
  s.y+=s.vy*h;s.pitch+=s.vp*h;s.roll+=s.vr*h
 }
 s.pitch=clamp(s.pitch,-.75,.75);s.roll=clamp(s.roll,-.7,.7)
 // Never sink through the road, however hard the landing.
 let deep=0;for(let i=0;i<n;i++)deep=max(deep,now[i]-(s.y+s.pitch*W[i][1]+s.roll*W[i][0])-.20)
 if(deep>0){if(s.vy<-6.5&&s.air>.45)s.hits.push({power:-s.vy*.8,landing:true,nx:0,nz:0,x:s.x,z:s.z});s.y+=deep;s.vy=max(s.vy,max(0,...rate)*.25)}
 s.ground=now;s.air=touch>0?0:s.air+dt
 const mean=now.reduce((a,b)=>a+b)/n;if(s.y<mean-.35)seat(s,env.floorY)
 // Rubber takes a little rolling to answer: the grip follows the load over about a tenth of a second, and is gone at once in the air.
 if(touch){const k=1-exp(-dt*16),old=s.bite||held;loads=[mix(old[0],held[0],k),mix(old[1],held[1],k)]}
 s.bite=loads;s.load=[loads[0]/(m*G/2),loads[1]/(m*G/2)]
 const slopeF=clamp((S.track?(now[0]+now[1]-now[2]-now[3])/2:now[0]-now[1])/base,-.65,.65),slopeR=S.track?clamp((now[1]+now[3]-now[0]-now[2])/4/S.track,-.4,.4):0
 // ---- tyres
 const vx0=s.vx,vz0=s.vz,sub=2,q=dt/sub;let slipMax=0;s.skid[0]=s.skid[1]=0
 for(let k=0;k<sub;k++){
  const C=cos(s.h),F=sin(s.h);let u=s.vx*F-s.vz*C,v=s.vx*C+s.vz*F
  const cd=cos(s.steer),sd=sin(s.steer),Nf=loads[0],Nr=loads[1],mu=S.mu*grip
  const vf=v+S.front*s.w,vr=v-S.rear*s.w,longF=u*cd+vf*sd,latF=vf*cd-u*sd
  // Pull, brakes and rolling drag, each within what the axle can hold.
  const engine=pull*(pull>0?min(S.pull*m,S.power/max(abs(u),2)):S.pull*.62*m*clamp((8-abs(u))/2,0,1))*health
  let fx=S.drive==='front'?engine:S.drive==='all'?engine*.45:0,rx=S.drive==='rear'?engine:S.drive==='all'?engine*.55:0
  const stop=braking*S.brake*(input.bite??1)*m,dir=sign(u)||1,coast=pull?0:abs(u)>.05?1.7*m:0
  fx-=dir*(stop*.64+coast*.5);rx-=dir*(stop*.36+coast*.5);if(s.hand)rx=-dir*mu*Nr*.92
  const cap=m*abs(u)/q*.5;if(!pull||braking||s.hand){fx=clamp(fx,-cap,cap);rx=clamp(rx,-cap,cap)}
  fx=clamp(fx,-mu*Nf*.96,mu*Nf*.96);rx=clamp(rx,-mu*Nr*.96,mu*Nr*.96)
  const roomF=sqrt(max(0,(mu*Nf)**2-fx*fx)),roomR=sqrt(max(0,(mu*Nr)**2-rx*rx))*(s.hand&&abs(u)>2?.42:1),aF=atan2(latF,abs(longF)+.25),aR=atan2(vr,abs(u)+.25)
  // A tyre can stop the sideways motion of its share of the mass, never reverse it.
  let yf=-clamp(roomF*grab(aF),-abs(latF)*m*S.rear/base/q*.8,abs(latF)*m*S.rear/base/q*.8),yr=-clamp(roomR*grab(aR),-abs(vr)*m*S.front/base/q*.8,abs(vr)*m*S.front/base/q*.8)
  const Fu=fx*cd-yf*sd+rx-S.drag*u*abs(u)-(touch?m*G*slopeF/sqrt(1+slopeF*slopeF)*.62:0),Fv=fx*sd+yf*cd+yr-(touch&&abs(slopeR)>.02?m*G*slopeR*.6:0)
  u+=Fu/m*q;v+=Fv/m*q;s.w+=(S.front*(yf*cd+fx*sd)-S.rear*yr)/I*q;s.w*=1-min(1,q*(touch?.35:.05))
  if(!pull&&touch&&abs(u)<.35&&abs(v)<.5&&abs(slopeF)<.5){u*=.6;v*=.5;s.w*=.5;if(abs(u)<.02)u=v=s.w=0} // held by the brakes at a standstill
  s.vx=F*u+C*v;s.vz=-C*u+F*v
  const sf=abs(latF)*(Nf>0),sr=(s.hand&&abs(u)>1?abs(u):0)+abs(vr)*(Nr>0);s.skid[0]=max(s.skid[0],abs(aF)>.13&&abs(u)>3?sf:0,braking>.85&&u>6?1.5:0);s.skid[1]=max(s.skid[1],abs(aR)>.13&&abs(u)>3||s.hand?sr:0,braking>.85&&u>6?1.2:0,pull>.9&&abs(u)<4&&S.drive==='rear'?1:0)
  slipMax=max(slipMax,abs(v))
  s.h+=s.w*q;s.x+=s.vx*q;s.z+=s.vz*q
  strike(s,S,m,I,env)
 }
 const F=sin(s.h),C=cos(s.h),u=s.vx*F-s.vz*C,v=s.vx*C+s.vz*F
 s.ax=mix(s.ax,clamp(((s.vx-vx0)*F-(s.vz-vz0)*C)/dt,-14,14),1-exp(-dt*22));s.ay=mix(s.ay,clamp(((s.vx-vx0)*C+(s.vz-vz0)*F)/dt,-14,14),1-exp(-dt*22));s.slip=slipMax;s.u=u;s.v=v
 // A two-wheeler balances its cornering force by leaning into the bend.
 const bank=S.track?0:clamp(atan2(u*s.w,G),-.92,.92)*min(1,abs(u)/3);s.lean=mix(s.lean,bank,1-exp(-dt*8))
 s.spin[0]+=(braking>.97&&abs(u)>9?.6:1)*u*dt;s.spin[1]+=(s.hand?0:u)*dt
 // Five gears and an engine note.
 const ratio=[0,3.6,2.05,1.35,1,.8],top=[0,6.5,12,18.5,26,60];if(abs(u)>top[s.gear]&&s.gear<5)s.gear++;else if(s.gear>1&&abs(u)<top[s.gear-1]*.72)s.gear--
 const rpm=850+abs(u)*ratio[s.gear]*(S.track?245:300)+s.gas*550;s.rpm=mix(s.rpm,min(rpm,7200),1-exp(-dt*9));return s
}
function strike(s,S,m,I,env){
 for(let pass=0;pass<2;pass++){
  let hit=false
  for(const t of S.circles){
   const x=s.x+sin(s.h)*t,z=s.z-cos(s.h)*t,c=env.contact(x,z,S.r,s);if(!c)continue;hit=true
   const {nx,nz}=c,ox=x-nx*S.r-s.x,oz=z-nz*S.r-s.z,o=c.other,ov=o?.push,M=o?o.mass:Infinity,J=M*1.4
   s.x+=nx*c.depth;s.z+=nz*c.depth
   let vx=s.vx-s.w*oz,vz=s.vz+s.w*ox,px=0,pz=0;if(o){px=x-nx*S.r-o.x;pz=z-nz*S.r-o.z;vx-=o.vx+(ov?-ov.w*pz:0);vz-=o.vz+(ov?ov.w*px:0)}
   const vn=vx*nx+vz*nz;if(vn>=0)continue
   const arm=ox*nz-oz*nx,far=px*nz-pz*nx,inv=1/m+arm*arm/I+(o&&ov?1/M+far*far/J:0),j=-(1+(vn<-2?.16:0))*vn/inv
   // Scraping: friction along the wall, as far as the contact pressure allows.
   const tx=-nz,tz=nx,vt=vx*tx+vz*tz,armT=ox*tz-oz*tx,k=clamp(-vt/(1/m+armT*armT/I),-j*.32,j*.32),jx=nx*j+tx*k,jz=nz*j+tz*k
   s.vx+=jx/m;s.vz+=jz/m;s.w=clamp(s.w+(ox*jz-oz*jx)/I,-7,7)
   if(o&&ov){ov.vx-=jx/M;ov.vz-=jz/M;ov.w=clamp(ov.w-(px*jz-pz*jx)/J,-5,5)}
   s.hits.push({power:-vn,scrape:abs(vt),x:x-nx*S.r,z:z-nz*S.r,nx,nz,other:o,along:t})
  }
  if(!hit)break
 }
}
// A shunted or fallen vehicle slides, spins and rubs to a halt.
export function slide(p,dt,mu,blocked){
 const v=hypot(p.vx,p.vz),k=max(0,v-mu*G*dt)/(v||1);p.vx*=k;p.vz*=k;p.w-=clamp(p.w,-dt*mu*7,dt*mu*7)
 const x=p.x+p.vx*dt,z=p.z+p.vz*dt;if(blocked(x,z)){p.vx*=-.25;p.vz*=-.25;p.w*=.5}else{p.x=x;p.z=z}p.h+=p.w*dt
 return v>.03||abs(p.w)>.03
}
