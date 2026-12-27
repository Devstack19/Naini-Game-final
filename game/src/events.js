// What stands on The Flats and by the lake while an event is on, and what can be done there.
import {EVENTS,happening} from './calendar.js'
const {sin,cos,hypot,atan2,PI,min,max,floor}=Math
export function createEvents(w){
 const {T,part,cube,cyl,sphere,pine}=w,sets=new Map(),uses=[],people=[]
 let live=null,ball=null,kick=0,from=0,to=1,tuneIn=0,note=0,walls=[],litter=[],panels=[],wheel=null
 const at=e=>{const [x,z]=e.at;return w.safe(x,z,false)}
 const make=id=>{
  const e=EVENTS.find(q=>q.id===id),o=at(e),g=w.group(),y=w.floorY(o.x,o.z),b=(c,x,h,z,W,H,D,q=cube)=>{part(g,q,c,x,h,z,W,H,D)},S={id,e,o,g,y,seats:[],solids:[],lamps:[]}
  g.position.set(o.x,y,o.z);const wall=(x,z,W,D,h=2)=>{const a=w.area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[o.x+x+u*W/2,o.z+z+v*D/2]),h);a.full=h;a.h=-9;S.solids.push(a)}
  const lift=(x,z)=>w.floorY(o.x+x,o.z+z)-y,tent=(x,z,c,d)=>{const h=lift(x,z);for(const u of [-1,1])for(const v of [-1,1])b(0x8a6a45,x+u*1.4,h+1.15,z+v*1.1,.07,2.3,.07);b(c,x,h+2.42,z,3.1,.08,2.5);b(d,x,h+2.62,z,2.2,.34,1.7);for(let i=0;i<8;i++)b(i%2?c:d,x-1.36+i*.39,h+2.24,z+1.24,.38,.3,.03);b(0x7a5a38,x,h+.45,z+.55,2.7,.9,.7);wall(x,z+.55,2.8,.8,.95)}
  const line=(x0,z0,x1,z1,n,h=3.2)=>{for(const [x,z] of [[x0,z0],[x1,z1]])b(0x5a4a3a,x,h/2,z,.09,h,.09,cyl);for(let i=0;i<=n;i++){const t=i/n,m=part(g,sphere,w.glow([0xffd080,0xff8060,0x90d0ff,0xa0ff90][i%4]),x0+(x1-x0)*t,h-.9*sin(t*PI)*.6,z0+(z1-z0)*t,.055,.07,.055);m.castShadow=false}}
  if(id==='fair'){
   const T_=[[-7,-5,0xc9402f,0xf3e6c4],[-3,-5,0x2f6f8a,0xf3e6c4],[1,-5,0xd9a02e,0xb0402f],[5,-5,0x3f7a4a,0xf3e6c4]];T_.forEach(q=>tent(...q));line(-9,-2.6,7,-2.6,22);line(-9,6,7,6,22);line(-9,-2.6,-9,6,10);line(7,-2.6,7,6,10)
   // Rings on pegs, sweets, balloons, bangles.
   for(let i=0;i<9;i++){const x=-7.9+i%5*.45,z=-4.7+(i/5|0)*.4;b(0x3a2a20,x,1.0,z,.025,.22,.025,cyl);b([0xc9a04a,0xb0b4b6,0x7a5a86][i%3],x,.95,z,.07,.06,.07,sphere)}for(let i=0;i<18;i++)b([0xe8a13c,0xf3d9a0,0xc9643c][i%3],-4+i%6*.36,.96+(i/6|0)*.0,-4.7+(i/6|0)*.22,.12,.08,.09,sphere);for(let i=0;i<16;i++)b([0xe0503c,0x3f8ad0,0xf3c14a,0x50b060][i%4],-.1+(i%5)*.42,2.9+(i%3)*.32,-4.2+(i%2)*.3,.19,.24,.19,sphere);for(let i=0;i<14;i++)b([0xb0304a,0xd9a92e,0x3f7a4a,0x7a4a9a][i%4],4+i%7*.33,1+(i/7|0)*.12,-4.6,.09,.07,.09,cyl)
   // The hand-turned wheel, for children.
   wheel=w.group();g.add(wheel);wheel.position.set(4.2,2.75,2.6);for(let i=0;i<4;i++)for(const s of [-1,1]){const arm=w.group();wheel.add(arm);arm.rotation.z=i*PI/4;part(arm,cube,0x2f6f8a,0,0,s*.45,4.3,.07,.05)}for(let i=0;i<16;i++)for(const s of [-1,1]){const a=(i+.5)*PI/8;part(wheel,cube,0xd9a02e,cos(a)*2.12,sin(a)*2.12,s*.45,.07,.86,.05).rotation.z=a}w.weld(wheel);wheel.cars=[];for(let i=0;i<8;i++){const c=w.group();g.add(c);part(c,cube,[0xc9402f,0xd9a02e,0x3f7a4a,0x7a4a9a][i%4],0,-.35,0,.62,.34,.66);part(c,cube,0x3a3a3a,0,.0,.3,.03,.6,.03);part(c,cube,0x3a3a3a,0,.0,-.3,.03,.6,.03);w.weld(c);c.a=i*PI/4;wheel.cars.push(c)}for(const s of [-1,1]){b(0x5a4a3a,3.6,1.35,2.6+s*.7,.1,2.9,.1);b(0x5a4a3a,4.8,1.35,2.6+s*.7,.1,2.9,.1)}wall(4.2,2.6,4.6,1.6,3)
   S.tint=[[-1.5,.4],[1.6,1],[-4,2.8]];S.keep=[[-7,-5.6,'ring'],[-3,-5.6],[1,-5.6],[5,-5.6],[4.2,4.1]]
   uses.push(use(S,-7,-3.4,1.3,'Throw rings  ₹20',rings),use(S,-3,-3.4,1.3,'Hot jalebi  ₹40',g=>{if(g.pay(40,'Jalebi')){g.pass(.05);g.toast('Too hot, too sweet, gone at once')}}),use(S,5,-3.4,1.3,'Glass bangles  ₹80',g=>{if(g.pay(80,'Glass bangles')){g.give('bangles');g.toast('Wrapped in newspaper, twelve of them')}}))
  }
  if(id==='concert'){
   b(0x6a4a30,0,.3,-4,6.4,.6,3.4);b(0x8a2f3a,0,.62,-4,6.2,.04,3.2);wall(0,-4,6.5,3.5,1);for(const u of [-1,1]){b(0x5a4a3a,u*3.1,1.9,-5.5,.1,3.2,.1);b(0x5a4a3a,u*3.1,1.9,-2.5,.1,3.2,.1);b(0x22272a,u*3.9,.8,-2.9,.7,1.6,.6);b(0x3a4246,u*3.9,1.1,-2.58,.44,.44,.03,cyl)}b(0x2f4f6a,0,2.1,-5.62,6.2,2.8,.05);b(0xf0c860,0,2.6,-5.58,1.6,.5,.02);b(0xc9402f,0,3.5,-4,6.6,.08,3.4)
   line(-5,-2,-5,7,12);line(5,-2,5,7,12);b(0x9a6a40,-1.2,.95,-3.9,.22,.2,.22,cyl);b(0xe8dcc0,-1.2,1.06,-3.9,.21,.03,.21,cyl);b(0x7a4a2a,1.4,.95,-3.9,.5,.3,.34)
   for(let r=0;r<3;r++)for(let i=0;i<6;i++){const x=-2.75+i*1.1,z=.6+r*1.5,h=lift(x,z);b(0x3d6f8a,x,h+.44,z,.44,.05,.42);b(0x3d6f8a,x,h+.72,z+.2,.44,.42,.04);for(const u of [-1,1])b(0x9aa3a6,x+u*.19,h+.22,z,.03,.44,.36);S.seats.push({x:o.x+x,z:o.z+z,a:0,y:y+h});wall(x,z+.05,.4,.4,.45)}
   S.keep=[[-1.2,-4.5,'sit'],[1.4,-4.5,'sit'],[0,-3.5,'sing']];S.tint=[];S.deck=.62;for(let i=0;i<18;i++)if(i%3!==1)S.keep.push(null)
   uses.push({live:()=>live===S,...near(S,0,3.6),r:4.2,label:()=>live===S?'Take a seat and listen':'',run(g){const q=S.seats.filter(q=>!q.by).sort((a,b)=>hypot(a.x-g.x,a.z-g.z)-hypot(b.x-g.x,b.z-g.z))[0];if(q)g.sit(q)}})
  }
  if(id==='photos'){
   for(let i=0;i<6;i++){const x=-5+i*2,z=i%2?-.6:.6,h=lift(x,z);for(const u of [-1,1])b(0x4a3324,x+u*.72,h+.95,z,.06,1.9,.06);b(0xefe7d6,x,h+1.45,z,1.44,1.05,.04);b(0x4a3324,x,h+1.99,z,1.5,.05,.07);const m=new T.Mesh(new T.PlaneGeometry(1.24,.86),new T.MeshLambertMaterial({color:[0x7f9fae,0x8a9a72,0xc09a7a,0x5f7f9a,0x9aa7ae,0x6f8a7a][i]}));m.position.set(x,h+1.45,z+.03);m.userData.keep=true;panels.push(m);wall(x,z,1.5,.16,2)}
   b(0x7a5a38,5.9,.4,2.6,1.4,.8,.6);b(0xf2ead6,5.9,.82,2.6,.5,.03,.36);wall(5.9,2.6,1.4,.6,.9);S.keep=[[5.9,2.0]];S.tint=[[-3,2],[1,2.2]]
   uses.push(use(S,5.9,3.7,1.3,'Put up a photograph',show))
  }
  if(id==='cleanup'){
   b(0x7a5a38,0,.4,0,1.6,.8,.7);b(0x3f7a4a,0,.83,0,1.62,.03,.72);wall(0,0,1.6,.7,.9);for(let i=0;i<3;i++)b(0x2f5f3f,-1.4,.3,-.4+i*.5,.26,.6,.26,sphere);b(0x2f5a4a,0,1.7,-.5,2,.6,.04);for(const u of [-1,1])b(0x4a3324,u*.95,.95,-.5,.05,1.9,.05);S.keep=[[0,-.85],null,null]
   for(let k=0,a=0;k<40&&litter.length<8;k++,a+=2.4){const r=4+k*.75,q=w.verge(o.x+cos(a)*r,o.z+sin(a)*r);if(litter.some(p=>hypot(p.x-q.x,p.z-q.z)<2.4)||hypot(q.x-o.x,q.z-o.z)<2)continue;const m=w.group();part(m,cube,[0xe8e4da,0x3f8ad0,0xc9402f][k%3],0,.05,0,.2,.08,.13);part(m,cyl,0xdfe9ea,.16,.05,.08,.04,.16,.04);w.weld(m);m.position.set(q.x,w.floorY(q.x,q.z),q.z);m.visible=false;const l={x:q.x,z:q.z,m,got:-1};litter.push(l);uses.push({x:q.x,z:q.z,r:1.15,label:()=>live===S&&l.got!==w.day()?'Pick it up':'',run(g){l.got=w.day();m.visible=false;g.tone(520,.06,700);const n=litter.filter(q=>q.got===w.day()).length;if(n===litter.length){g.credit(S.e.id,2);g.toast('The bend is clean. Tea is on the organisers',4)}else g.toast(n+' of '+litter.length+' picked up',1.6)}})}
  }
  if(id==='nets'){for(const u of [-1,1])for(const [x,h,W,H] of [[-1.5,1,.09,2],[1.5,1,.09,2],[0,2,3.1,.09]])b(0xf0f0ea,x,h,u*9,W,H,.09);S.keep=[[-3,-4],[3,-5],[-4,3],[4,4],[0,0],[1,7]].map(q=>[...q,'play']);ball=w.group();part(ball,sphere,0xf4f1e6,0,.11,0,.11,.11,.11);w.scene.add(ball);ball.visible=false}
 
  // Lamps are parked far away while nothing is on, so they take no light from the street.
  for(const [x,h,z,k] of {fair:[[-7,2.2,-4,.5],[-3,2.2,-4,.5],[1,2.2,-4,.5],[5,2.2,-4,.5],[-4,3,1.5,.4],[3,3.2,1,.5]],concert:[[-1.6,3.2,-2.6,.6],[1.6,3.2,-2.6,.6],[-5,3,2,.3],[5,3,2,.3]],photos:[[0,2.6,2,.4]]}[id]||[]){const l=[1e6,y+h,1e6,k];l.at=[o.x+x,o.z+z];S.lamps.push(l);w.lamps.push(l)}
  w.weld(g);for(const m of panels)if(id==='photos')g.add(m);w.scene.add(g);g.visible=false;return S
 }
 const near=(S,x,z)=>({x:S.o.x+x,z:S.o.z+z}),use=(S,x,z,r,label,run)=>({...near(S,x,z),r,label:()=>live===S?label:'',run})
 // Three rings: the far pegs hold the better prize and are harder.
 function rings(g){
  if(!g.pay(20,'Three rings'))return;let left=3,won=null
  const go=()=>g.say([['Ring stall',left===3?'Three rings. The far row is worth more.':won?'A hit! '+left+(left>1?' rings':' ring')+' left.':'Close. '+left+(left>1?' rings':' ring')+' left.']],null,[['Near row',.62,'garland'],['Middle row',.36,'whistle'],['Far row',.17,'swan']].map(([label,k,prize],i)=>({label,run(){left--;if(Math.random()<k){if(!won||i>won.i)won={i,prize};g.tone(784,.12,1046)}else g.tone(240,.1,200);if(left)go();else if(won){g.give(won.prize);g.say([['Ring stall','Well thrown. This is yours.']])}else g.say([['Ring stall','The wind took them. It always does.']])}})))
  go()
 }
 function show(g){
  const P=g.photos;if(!P.length)return g.say([['Exhibition desk','Bring us a picture from your phone and it goes on the wall.']])
  if(g.shown===w.day())return g.say([['Exhibition desk','Yours is up. Stand near it and listen to what people say.']])
  const p=P[P.length-1];g.say([['Exhibition desk','"'+p.subject+'". Oh, that is lovely. May we hang it?']],null,[{label:'Hang it up',run(){g.shown=w.day();g.credit('photos',2);dress(g.photos);g.toast('Your photograph is on the wall',4)}},{label:'Not that one'}])
 }
 function dress(P){if(!w.live)return;P.slice(-panels.length).forEach((p,i)=>{if(!p.img||panels[i].shows===p.img)return;panels[i].shows=p.img;new T.TextureLoader().load(p.img,t=>{t.colorSpace=T.SRGBColorSpace;panels[i].material.map=t;panels[i].material.color.set(0xffffff);panels[i].material.needsUpdate=true})})}
 function hire(S){
  if(S.crew)return;S.crew=[];if(!w.live)return
  for(const k of S.keep||[]){if(!k)continue;const g=w.human(false,null,null);const [x,z,do_]=k,h=w.floorY(S.o.x+x,S.o.z+z);S.crew.push({g,x:S.o.x+x,z:S.o.z+z,y:h+(S.deck&&z<-2?S.deck:0),do_,t:Math.random()*6,a:do_==='play'?atan2(-x,z):S.id==='concert'?PI:PI})}
  if(S.seats.length)for(let i=0;i<S.seats.length;i++)if(i%3!==1&&S.crew.length<(w.few?8:15)){const q=S.seats[i],g=w.human(false,null,null);q.by=1;S.crew.push({g,x:q.x,z:q.z,y:q.y,a:q.a,sit:true,t:0})}
 }
 function put(S,on){S.g.visible=on;for(const l of S.lamps){l[0]=on?l.at[0]:1e6;l[2]=on?l.at[1]:1e6}for(const a of S.solids)a.h=on?a.full:-9;if(!on)for(const q of S.crew||[]){q.g.visible=false}for(const l of litter)l.m.visible=on&&S.id==='cleanup'&&l.got!==w.day();if(ball&&S.id==='nets')ball.visible=on}
 let lookIn=0
 function update(dt,a,S){
  if((lookIn-=dt)<0){lookIn=.5
   const now=happening(S.day,S.hour,S.weather).find(e=>hypot(e.at[0]-a.x,e.at[1]-a.z)<260)
   // Nothing is put up or taken down while somebody stands in it.
   const inIt=live&&hypot(a.x-live.o.x,a.z-live.o.z)<12
   if(live&&live.id!==now?.id&&!inIt){put(live,false);live=null}
   if(now&&!live){const s=sets.get(now.id)||sets.set(now.id,make(now.id)).get(now.id);if(hypot(a.x-s.o.x,a.z-s.o.z)>9||!s.solids.length){hire(s);put(s,true);live=s;if(now.id==='photos')dress(S.phone.photos)}}
  }
  if(!live)return;const d=hypot(a.x-live.o.x,a.z-live.o.z)
  for(const q of live.crew||[]){q.g.visible=d<110;if(!q.g.visible)continue;q.t+=dt*1.5;q.g.position.set(q.x,q.y,q.z);let h=q.a;if(!q.sit&&!q.do_&&hypot(a.x-q.x,a.z-q.z)<4)h=atan2(a.x-q.x,q.z-a.z);if(q.do_==='play'&&ball)h=atan2(ball.position.x-q.x,q.z-ball.position.z);q.g.rotation.y=-h;q.g.pose(q.t,.018,false,false,false);const m=q.g.actor?.mood;if(m){m.sit=!!q.sit;m.talk=q.do_==='sing'}}
  if(wheel&&live.id==='fair'){const t=w.clock()*.35;wheel.rotation.z=t;for(const c of wheel.cars)c.position.set(4.2+cos(c.a+t)*2.15,2.75+sin(c.a+t)*2.15,2.6)}
  if(live.id==='nets'&&live.crew?.length>1){kick+=dt/1.6;if(kick>=1){kick=0;from=to;to=(from+1+floor(Math.random()*(live.crew.length-1)))%live.crew.length}const p=live.crew[from],q=live.crew[to],k=min(1,kick*1.5);ball.position.set(p.x+(q.x-p.x)*k,p.y+sin(k*PI)*.8,p.z+(q.z-p.z)*k)}
  // A slow tune in five notes, never quite the same twice.
  if(live.id==='concert'&&d<75&&(tuneIn-=dt)<0){const N=[0,2,4,7,9,12,14],k=max(.0,1-d/75);note=max(0,min(N.length-1,note+floor(Math.random()*4)-1-(note>4?1:0)));const f=220*2**(N[note]/12);if(k>.15)w.tone(f,.5+Math.random()*.5,f);tuneIn=[.3,.6,.6,.9][floor(Math.random()*4)]}
 }
 return {uses,update,list:EVENTS,get live(){return live?.id||null},get site(){return live&&live.o},crowd:(x,z)=>live&&hypot(x-live.o.x,z-live.o.z)<live.e.crowd+14,draw:p=>live&&hypot(p.x-live.o.x,p.z-live.o.z)<130?live.e.draw:0,sets,force(id){const s=sets.get(id)||sets.set(id,make(id)).get(id);return s}}
}
