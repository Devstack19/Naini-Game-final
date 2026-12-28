// What stands on the screen while the town is played. Nothing here decides anything: it is told, and shows only what matters now.
import {inr} from './wallet.js'
const {min,max,abs,PI,cos,sin,round,ceil}=Math
export const PALETTE={plain:{good:'#81deb1',warn:'#f3b65a',bad:'#ff7965',wind:'#f3d38a',cool:'#8fd3ff',up:'#a9ecc6',down:'#ffb3a0'},safe:{good:'#6fb7ff',warn:'#ffd23f',bad:'#ff8a1f',wind:'#e9e9e9',cool:'#b9d8ff',up:'#9ccdff',down:'#ffc07a'}}
// Money that moved is shown once, added up while it keeps moving.
export function flow(){let was=null,sum=0,left=0;return {step(v,who,dt){if(was==null||was.who!==who){was={v,who};sum=left=0}else if(v!==was.v){sum=(left>0?sum:0)+v-was.v;was.v=v;left=3.2}else left=max(0,left-dt);return left>0&&sum?sum:0}}}
export const today=S=>{let up=0,down=0;for(const l of S.ledger)if(l.day===S.day){if(l.paise>0)up+=l.paise;else down-=l.paise}return {up,down}}
const COMPASS=['N','NE','E','SE','S','SW','W','NW'],compass=a=>COMPASS[((round(a/(PI/4))%8)+8)%8]
export function createHud({$,dpr=1}){
 const F=flow(),cv=$('dial');let last={},shown=0,place='',held=0,arrive=0,seen={},needs=false,key='',purse=0
 const txt=(id,v)=>{const e=$(id);if(e&&last[id]!==v){last[id]=v;e.textContent=v}},hide=(id,v)=>{const e=$(id);if(e&&last['h'+id]!==v){last['h'+id]=v;e.hidden=v}},bar=(id,v,c)=>{const e=$(id);if(!e)return;v=round(v);if(last[id]!==v){last[id]=v;e.style.width=v+'%'}if(c&&last['c'+id]!==c){last['c'+id]=c;e.style.background=c}}
 const flip=(id,k,v)=>{const e=$(id);if(e&&last[id+k]!==!!v){last[id+k]=!!v;e.classList?.toggle(k,!!v)}}
 function dial(d,P){
  const c=cv?.getContext?.('2d');if(!c)return;const W=cv.width,H=cv.height,x=W*.5,y=H*.56,R=H*.43,A0=PI*.78,A1=PI*2.22,at=t=>A0+(A1-A0)*min(1,max(0,t))
  c.clearRect(0,0,W,H);c.lineCap='round';const arc=(r,a,b,w,s)=>{c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=s;c.stroke()},say=(t,X,Y,s,col,al='center',w=600)=>{c.font='600 '+s*(w<600?1.12:1.22)+'px Khand,Arial,sans-serif';c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,X,Y)}
  c.beginPath();c.arc(x,y,R*1.12,0,PI*2);c.fillStyle='#17302bc8';c.fill()
  if(d.boat){
   for(let i=0;i<8;i++){const a=i*PI/4-d.h-PI/2;say(COMPASS[i],x+cos(a)*R*.93,y+sin(a)*R*.93,i%2?13:19,i?'#dbe6e4':P.bad)}
   say(d.kmh.toFixed(1),x,y-R*.18,50,'#fff');say('km/h  '+compass(d.h),x,y+R*.14,17,'#dbe6e4','center',500);say('shore '+round(d.shore)+' m',x,y+R*.38,17,'#dbe6e4','center',500)
   const a=d.windTo-d.h-PI/2;c.save();c.translate(x,y+R*.68);c.rotate(a);c.beginPath();c.moveTo(-13,0);c.lineTo(11,0);c.moveTo(4,-6);c.lineTo(12,0);c.lineTo(4,6);c.lineWidth=3;c.strokeStyle=P.cool;c.stroke();c.restore();say(d.wind,x,y+R*.91,14,'#dbe6e4','center',500)
   arc(R*1.12,A0,A1,7,'#ffffff24');if(d.stamina>1)arc(R*1.12,A0,at(d.stamina/100),7,P.wind);return}
  const top=d.top;arc(R,A0,A1,9,'#ffffff24');if(d.kmh>.6)arc(R,A0,at(d.kmh/top),9,'#f4f1e4')
  for(let v=0;v<=top;v+=20){const a=at(v/top);say(String(v),x+cos(a)*R*.80,y+sin(a)*R*.80,13,'#c9d6d4','center',500)}
  if(d.rpm!=null){const k=d.rpm/7200;arc(R*1.12,A0,A1,4,'#ffffff1c');arc(R*1.12,A0,at(k),4,k>.86?P.bad:P.wind)}
  say(String(round(d.kmh)),x,y-R*.10,58,'#fff');say('km/h',x,y+R*.20,16,'#dbe6e4','center',500);say(d.gear,x,y+R*.46,30,P.wind)
  const small=(X,name,v,col)=>{c.fillStyle='#ffffff24';c.fillRect(X-26,y+R*.80,52,6);c.fillStyle=col;c.fillRect(X-26,y+R*.80,52*min(1,max(0,v)),6);say(name,X,y+R*.68,13,'#dbe6e4','center',500)}
  small(x-34,d.electric?'charge':'fuel',d.fuel,d.fuel<.12?P.bad:P.good);small(x+34,round(d.heat)+'°',(d.heat-20)/110,d.heat>112?P.bad:P.cool)
  c.fillStyle='#ffffff24';c.fillRect(x-60,y+R*.98,120,5);c.fillStyle=d.body<35?P.bad:P.good;c.fillRect(x-60,y+R*.98,1.2*d.body,5)
 }
 return {PALETTE,
  // o: {S, dt, on, health, stamina, winded, needs, place, driving, boating, safe, busy, digital}
  update(o){
   const {S,dt}=o,P=PALETTE[o.safe?'safe':'plain'],b=S?.body||{},n=S?.needs
   // ---- bottom left, under the map: the body
   bar('hp',o.health,o.health<32?P.bad:P.good);bar('hpWas',o.health);bar('wind',o.stamina,o.winded?P.bad:P.wind);flip('breath','calm',o.stamina>99);flip('life','low',o.health<32)
   hide('armour',!(b.armour>0));bar('vest',b.armour||0,P.cool)
   const food=n?.food??100,water=b.water??100,edge=needs?60:46;needs=o.on&&(food<edge||water<edge);hide('hungry',!(o.on&&food<edge));hide('thirsty',!(o.on&&water<edge))
   if(needs){bar('foodBar',food,food<22?P.bad:P.warn);bar('waterBar',water,water<22?P.bad:P.cool)}
   // ---- top right: money, and where it went
   if(S){const d=F.step(S.paise+o.digital,S.who,dt);if(d)purse=5.5;else purse=max(0,purse-dt)
    const k=d?(d>0?'+':'−')+inr(abs(d)/100):'';txt('delta',k);flip('delta','up',d>0);flip('delta','on',!!d)
    const open=purse>0||o.busy;flip('purse','open',open);if(open){const t=today(S);txt('cash','Cash '+inr(S.paise/100)+'    Phone and bank '+inr(o.digital/100));txt('spent','Today  +'+inr(t.up/100)+'   −'+inr(t.down/100))}}
   // ---- top left: a place is named when it is reached, then steps back
   if(o.place!==place){held+=dt;if(held>.9||!place){place=o.place;held=0;const e=$('place');if(e)e.textContent=place;shown+=dt;if(!(seen[place]>shown-150))arrive=4.2;seen[place]=shown}}else held=0
   shown+=dt;arrive=max(0,arrive-dt);flip('loc','fresh',arrive>0)
   // ---- bottom right: what is being driven
   const d=o.driving,B=o.boating;hide('dials',!d&&!B);hide('lights',!d)
   if(d){flip('sigL','lit',d.signal<0&&d.blink);flip('sigR','lit',d.signal>0&&d.blink);flip('sigL','set',d.signal<0);flip('sigR','set',d.signal>0);flip('lampBtn','lit',d.beam>.05);txt('lampBtn',d.lamps==='auto'?'Lamps auto':d.lamps==='on'?'Lamps on':'Lamps off');txt('beltIs',d.bike?(d.helmet?'Helmet on':'No helmet'):d.belt?'Belt on':'Belt off');flip('beltIs','lit',d.bike?d.helmet:d.belt)}
   if(d||B){const v=d||{...B,boat:true,stamina:o.stamina};const k=[round(v.kmh*(v.boat?5:1)),round((v.rpm||0)/120),v.gear,round((v.fuel||0)*100),round(v.heat||0),round(v.body||0),round((v.h||0)*20),round(v.shore||0),v.wind,round(o.stamina/2),o.safe].join();if(k!==key){key=k;dial(v,P)}}
  },
  reset(){place='';arrive=0;purse=0;seen={}}}
}
