// Somebody who comes along: walks in the player's own footsteps, takes the free seat, waits when left behind and goes home when told.
const {hypot,min,max,atan2,sin,cos}=Math
export function createCompany(w){
 let F=null
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 function start(p,why='walk'){if(F)stop(true);p.walk=null;p.sit=false;F={p,why,trail:[],state:'walk',far:0,v:0,shared:0,since:0};return true}
 function off(){if(!F?.seat)return;w.unseat(F.p.g);F.seat=null}
 // `home` leaves the person standing where they are; the clock decides where they go next.
 function stop(){if(!F)return;off();const p=F.p;F=null;p.here=true;return p}
 function beside(a){const s=w.safe(a.x+1.1,a.z+.6,false);place(s.x,s.z)}
 function place(x,z){const p=F.p;p.x=x;p.z=z;w.park(p.g,x,z,p.turn)}
 return {
  get of(){return F?.p||null},get state(){return F?.state||null},get shared(){return F?.shared||0},start,stop,
  is:p=>F?.p===p,
  update(dt){
   if(!F)return null;const p=F.p,a=w.avatar(),r=w.ride(),v=w.vessel();F.since+=dt
   const seat=r||v
   if(seat){
    if(F.seat===seat){F.state='aboard';F.shared+=dt;p.x=a.x;p.z=a.z;return null}
    if(F.seat)off()
    if(v||gap(a,p)<11&&Math.abs(w.speed())<2.5){if(w.seat(p.g,seat)){F.seat=seat;F.trail.length=0;F.state='aboard';return 'aboard'}F.state='full'}
   }else if(F.seat){off();beside(a);F.trail.length=0;F.state='walk';return 'off'}
   if(w.wet()){F.state='wait';return stand(dt,a)}
   const T=F.trail,l=T[T.length-1];if(!seat&&(!l||gap(l,a)>.7)){T.push({x:a.x,z:a.z});if(T.length>140)T.shift()}
   const d=gap(a,p);if(d>75){F.far+=dt;F.state='wait';if(F.far>50)return 'lost';return stand(dt,a)}
   if(F.far&&d<30)F.far=0;if(seat&&d>11||F.far){F.state='wait';return stand(dt,a)}
   // Drop footprints already reached, and close up to a pace and a half.
   while(T.length>1&&(gap(T[0],p)<.5||gap(T[1],p)<gap(T[0],p)))T.shift()
   const go=d>1.9?T[0]||a:null,want=go?min(5.6,max(1.2,(d-1.5)*1.5)):0;F.v+=(want-F.v)*min(1,dt*5)
   if(go&&F.v>.05){const h=atan2(go.x-p.x,p.z-go.z),m=min(F.v*dt,gap(go,p));p.x+=sin(h)*m;p.z-=cos(h)*m;p.turn=h;F.state='walk';F.shared+=dt;p.t+=dt*(3.2+F.v*2.2);p.g.pose(p.t,min(.75,.2+F.v*.16),F.v>3,false,false);p.g.position.set(p.x,w.floorY(p.x,p.z),p.z);const now=-p.g.rotation.y;p.g.rotation.y=-(now+atan2(sin(h-now),cos(h-now))*min(1,dt*9))}
   else{F.shared+=dt;stand(dt,a)}
   return null
  }
 }
 function stand(dt,a){const p=F.p,h=atan2(a.x-p.x,p.z-a.z),now=-p.g.rotation.y;F.v=0;p.t+=dt*1.5;p.g.pose(p.t,.018,false,false,false);p.g.position.set(p.x,w.floorY(p.x,p.z),p.z);p.g.rotation.y=-(now+atan2(sin(h-now),cos(h-now))*min(1,dt*4));return null}
}
