// What hands do. Every movement is a short list of moments: where the thing in the hand is, which way the palm and the
// fingers look, how far the hand is closed. Between moments the arm is solved to get there, so the same movement fits
// everybody. Positions are metres from an anchor: h head, m mouth, c chest, p hips. x is to the right hand's side, -z ahead.
import * as T from 'three'
const {min,max,sin,cos,abs,PI,exp}=Math,mix=(a,b,t)=>a+(b-a)*t,V=(a=[0,0,0])=>new T.Vector3(...a)
// anchor, place, palm looks, fingers point, closed 0..1, thumb 0..1, how the thing sits in the hand
const POSE={
 pocket:['p',[.185,.035,-.035],[-1,0,.1],[-.12,-1,-.12],.35,.2,'bare'],inpocket:['p',[.200,.020,-.050],[-1,.05,.05],[-.18,-1,-.22],.30,.1,'bare'],
 read:['h',[.035,-.175,-.300],[-.08,.42,.90],[-.76,.60,-.24],.40,.30,'phone'],tap:['h',[.035,-.176,-.300],[-.08,.42,.90],[-.76,.60,-.24],.40,.55,'phone'],
 lapread:['h',[.030,-.300,-.300],[-.05,.72,.70],[-.80,.42,-.42],.62,.55,'phone'],
 ear:['h',[.083,.010,-.015],[-1,.02,-.12],[-.10,.78,-.62],.55,.25,'phone'],speak:['h',[.030,-.125,-.215],[-.05,.75,.65],[-.85,.30,-.40],.62,.35,'phone'],
 selfie:['h',[.200,.075,-.520],[-.32,-.08,1],[-.80,.60,-.2],.62,.60,'phone'],film:['h',[.010,-.060,-.390],[0,.05,1],[-.10,.99,.0],.62,.55,'phone'],filmhold:['h',[.055,-.070,-.390],[-.2,.1,1],[-.35,.93,-.1],.55,.6,'bare'],
 hold:['c',[.130,.020,-.300],[-1,0,.12],[-.30,.05,-1],.62,.55,'cup'],holdlow:['p',[.250,.060,-.260],[-1,0,.10],[-.20,-.10,-1],.62,.55,'cup'],blow:['m',[.010,-.045,-.090],[-1,0,.05],[-.12,.12,-1],.62,.55,'cup'],
 sip:['m',[0,-.036,-.030],[-1,0,.05],[-.05,.58,-.80],.62,.55,'cup'],mug:['m',[0,-.038,-.036],[-1,0,.05],[-.05,.52,-.85],.80,.60,'mug'],mughold:['c',[.130,.020,-.300],[-1,0,.12],[-.30,.05,-1],.80,.60,'mug'],
 swig:['m',[0,-.028,-.102],[-1,0,.02],[0,1,-.22],.62,.55,'cup'],bottle:['c',[.090,-.010,-.280],[-1,0,.12],[-.30,.05,-1],.62,.55,'cup'],cap:['c',[.090,.110,-.285],[-.1,-1,.05],[-.75,-.05,-.65],.70,.80,'pinch'],capoff:['c',[.170,.060,-.300],[-.3,-.8,.3],[-.75,-.05,-.65],.70,.80,'pinch'],
 bite:['m',[0,-.014,-.030],[-.05,.18,1],[-.50,.84,.10],.48,.55,'food'],food:['c',[.070,.030,-.300],[-.20,1,.30],[-.70,.0,-.70],.45,.55,'food'],feast:['c',[-.040,.045,-.290],[-.10,-1,.10],[-.72,-.30,-.62],.55,.70,'pinch'],
 bowl:['c',[.030,-.010,-.285],[-.05,1,.02],[-.85,0,-.50],.22,.25,'plate'],spoon:['m',[.012,-.052,-.095],[-.28,.40,.86],[-.90,.25,-.20],.70,.80,'spoon'],dip:['c',[-.005,.075,-.285],[-.45,-.70,-.40],[-.80,-.45,-.30],.70,.80,'spoon'],
 give:['c',[.080,.040,-.480],[-.10,1,.10],[-.10,.05,-1],.40,.50,'food'],wipe:['m',[.004,.004,-.012],[-.10,.05,1],[-.95,.30,0],.35,.35,'pinch'],bin:['p',[.250,.020,-.300],[-.3,-1,0],[-.1,-.35,-1],.15,.10,'pinch'],
 tear:['c',[.050,.030,-.300],[-.6,-.4,.6],[-.75,.20,-.55],.75,.85,'pinch'],torn:['c',[.120,.070,-.310],[-.6,-.4,.6],[-.75,.20,-.55],.75,.85,'pinch'],
 wrist:['h',[-.020,-.250,-.265],[.25,-.85,-.45],[.97,.15,-.15],.35,.3,'bare'],lapel:['c',[.075,.130,-.150],[-.2,-.1,1],[-.70,.55,.35],.60,.55,'bare'],hem:['p',[.110,.140,-.170],[-.2,.1,1],[-.60,-.70,.1],.60,.55,'bare'],
 strap:['c',[.105,.120,-.165],[-.15,.0,1],[-.80,.55,.10],.80,.60,'bare'],strapup:['c',[.105,.170,-.165],[-.15,.0,1],[-.80,.55,.10],.80,.60,'bare'],
 scratch:['h',[.080,.130,.020],[-.85,-.35,.15],[-.40,.70,.45],.45,.2,'bare'],scratch2:['h',[.085,.105,.035],[-.85,-.35,.15],[-.40,.70,.45],.62,.2,'bare'],stretch:['h',[.170,.420,-.020],[.1,.2,-1],[-.35,.93,.05],.55,.4,'bare'],stretch2:['h',[.330,.330,.100],[.3,.1,-1],[.50,.85,.10],.70,.5,'bare'],
 rubA:['c',[.022,.045,-.265],[-1,.05,.05],[-.15,.62,-.76],.18,.2,'bare'],rubB:['c',[.022,.085,-.275],[-1,.05,.05],[-.15,.62,-.76],.18,.2,'bare'],breath:['m',[.030,-.050,-.075],[-.75,.10,.65],[-.35,.90,.0],.35,.3,'bare'],brow:['h',[.040,.090,-.150],[-.1,-.1,1],[-.95,.25,.05],.15,.1,'bare'],brow2:['h',[-.040,.085,-.150],[-.1,-.1,1],[-.95,.25,.05],.15,.1,'bare'],cheek:['m',[-.030,.015,-.020],[-.1,-.1,1],[-.95,.25,.05],.15,.1,'bare'],
 shoulder:['c',[.150,.235,.020],[-.1,-.6,.7],[-.25,.62,.72],.70,.55,'bare'],packfront:['c',[.130,-.050,-.340],[-1,0,.25],[-.25,-.35,-.90],.55,.4,'bare'],packtop:['c',[-.060,.190,-.360],[-.1,-.95,.2],[-.70,-.45,-.55],.80,.85,'bare'],packside:['c',[.110,.190,-.345],[-.2,-.95,.2],[-.70,-.45,-.55],.80,.85,'bare'],dig:['c',[.020,.050,-.345],[-.7,-.2,.4],[-.25,-.95,-.15],.35,.4,'pinch'],dig2:['c',[-.040,.020,-.355],[-.7,-.2,.4],[-.10,-.98,-.15],.55,.5,'pinch'],lifted:['c',[.060,.200,-.330],[-.6,.4,.6],[-.55,.75,-.35],.55,.6,'pinch'],
 belt:['p',[.205,.115,.030],[-1,0,.05],[-.05,-1,-.10],.60,.4,'bare'],back:['h',[.150,-.020,.130],[-.35,-.3,-.85],[-.15,.30,.94],.70,.5,'bare'],torch:['p',[.260,.150,-.330],[-1,.02,.02],[-.02,1,-.18],.80,.60,'fist'],staff:['p',[.290,.110,-.180],[-1,0,0],[0,-.15,-1],.85,.70,'fist'],spray:['c',[.140,.110,-.440],[-1,0,.1],[-.12,.05,-1],.70,.45,'cup'],lens:['h',[.060,.020,-.165],[-.6,.1,.8],[-.55,.80,-.1],.55,.45,'bare'],
 plug:['p',[.140,-.060,-.420],[-.8,-.3,.2],[-.20,-.35,-.92],.70,.85,'pinch'],phonecharge:['c',[.020,-.040,-.330],[-.08,.70,.70],[-.80,.40,-.45],.62,.55,'phone'],
 wrapA:['c',[.060,.010,-.250],[-.6,.0,.8],[-.75,-.25,-.55],.60,.7,'pinch'],wrapB:['c',[.030,-.080,-.300],[-.3,.9,.2],[-.75,-.25,-.55],.60,.7,'pinch'],arm:['c',[.060,-.035,-.290],[-.1,1,.1],[-.70,.10,-.70],.30,.3,'bare'],
 crown:['h',[.110,.090,-.010],[-1,-.1,0],[-.10,.35,-.85],.25,.2,'bare'],crownup:['h',[.135,.330,-.030],[-1,-.1,0],[-.10,.35,-.85],.25,.2,'bare'],temple:['h',[.082,.048,-.075],[-.9,0,.3],[-.25,.35,-.85],.40,.55,'bare'],
 low:['p',[.262,-.020,-.075],[-1,0,.10],[-.03,-1,-.32],.86,.60,'bare'],port:['c',[.150,-.150,-.200],[-1,.10,.10],[-.42,-.42,-.80],.85,.60,'gun'],under:['c',[.020,-.290,-.440],[.20,.95,-.05],[-.75,-.05,-.55],.62,.35,'bare'],shoulderR:['c',[.090,.205,-.215],[-1,0,.05],[0,-.02,-1],.85,.60,'gun'],under2:['c',[-.075,.180,-.520],[.10,1,0],[-.62,.05,-.78],.62,.35,'bare'],
 chestcam:['c',[.070,-.060,-.255],[-1,.15,.10],[-.30,.45,-.80],.55,.40,'lens'],staffup:['h',[.250,.260,.050],[-.6,-.1,-.7],[-.10,.75,.60],.85,.70,'fist'],staffhit:['c',[-.020,.060,-.560],[-.75,-.55,.1],[-.35,-.30,-.90],.85,.70,'fist'],mag:['c',[.070,.030,-.290],[-1,0,.10],[-.30,.25,-.92],.86,.60,'bare'],magL:['c',[-.010,-.055,-.285],[-.2,.95,.1],[-.80,.25,-.50],.70,.80,'pinch'],
 scrubA:['m',[.062,-.025,-.022],[-1,.06,.05],[-.06,.97,-.18],.62,.75,'spoon'],scrubB:['m',[.094,-.023,-.020],[-1,.06,.05],[-.06,.97,-.18],.62,.75,'spoon'],scrubC:['m',[.078,-.012,-.022],[-.97,.20,.05],[.10,.96,-.18],.62,.75,'spoon'],
 scoop:['p',[.050,.130,-.360],[-.25,.95,.15],[-.35,-.10,-.93],.32,.2,'bare'],splash:['m',[.048,.002,-.052],[-.20,.05,.98],[-.22,.96,.05],.24,.2,'bare'],splash2:['m',[.050,.026,-.050],[-.20,.05,.98],[-.22,.96,.05],.24,.2,'bare'],
 keyA:['p',[.110,.090,-.430],[-1,.05,.15],[-.12,.05,-.99],.66,.85,'pinch'],keyB:['p',[.110,.090,-.430],[-.15,1,.05],[-.12,.05,-.99],.66,.85,'pinch'],snz:['m',[.030,-.012,-.050],[-.25,.10,.95],[-.88,.46,.05],.55,.45,'bare'],press:['c',[.180,.060,-.420],[-.8,-.45,.1],[-.12,.15,-.98],.60,.9,'pinch'],
 bag:['p',[.285,-.060,-.015],[-1,0,0],[0,-1,-.05],.90,.70,'fist'],
}
export const GRIP={ // along the fingers, out of the palm, toward the thumb; then the thing's own x and y in those terms
 bare:[.080,.020,0],gun:[.085,.030,0,'-N','A'],lens:[.090,.066,.004,'-N','A'],lens2:[.090,.050,.004,'-N','F'],phone:[.082,.030,.014,'-F','A',.48],cup:[.082,.044,.010,'-F','A'],mug:[.070,.062,.010,'-F','A'],pinch:[.150,.040,.020,'F','N'],food:[.128,.046,.018,'F','N'],spoon:[.120,.045,.020,'F','N'],plate:[.095,.048,0,'F','N'],fist:[.082,.032,0,'-F','A'],
}
// time, right hand, left hand, head down, what happens
const K=(t,r,l=null,head=0,ev=null)=>({t,r,l,head,ev})
const eat=(n,o={})=>{const L=[K(0,null),K(.5,o.hold||'food',o.left,.12,'take')];let t=.9;for(let i=0;i<n;i++){L.push(K(t,o.scoop||o.hold||'food',o.left,.16,o.scoop?'scoop':null),K(t+.5,o.mouth||'bite',o.left,.02),K(t+.72,o.mouth||'bite',o.left,.05,'bite'),K(t+1.15,o.hold||'food',o.left,.10,'chew'),K(t+2.0,o.hold||'food',o.left,.06));t+=2.1}return {L,t}}
const wipeUp=(t,l)=>[K(t,'food',l,.1,'empty'),K(t+.35,'pocket',l,.1,'napkin'),K(t+.85,'wipe',null,.02),K(t+1.05,'cheek',null,.02),K(t+1.3,'wipe',null,.02),K(t+1.8,'bin',null,.15),K(t+2.0,'bin',null,.15,'drop'),K(t+2.5,null)]
const meal=(n,o={})=>{const e=eat(n,o);return [...e.L,...wipeUp(e.t,o.left)]}
const drink=(n,o)=>{const L=[K(0,null),K(.5,o.hold,null,.05,'take')];let t=.8;if(o.open){L.push(K(t,o.hold,'cap',.20),K(t+.35,o.hold,'capoff',.20),K(t+.6,o.hold,'cap',.20),K(t+.95,o.hold,'capoff',.2,'open'),K(t+1.35,o.hold,'pocket',.05,'capaway'),K(t+1.7,o.hold,null));t+=1.8}if(o.blow){L.push(K(t,'blow',null,.10),K(t+.9,'blow',null,.12,'blow'));t+=1}for(let i=0;i<n;i++){L.push(K(t+.5,o.sip,null,-.10-(o.back||0)*i),K(t+1.25,o.sip,null,-.16-(o.back||0)*i,'sip'),K(t+1.8,o.hold,null,.02,'swallow'),K(t+2.5,o.hold,null,.04));t+=2.6}L.push(K(t,o.hold),K(t+.4,'bin',null,.12),K(t+.6,'bin',null,.12,'drop'),K(t+1.1,null));return L}
export const ACTS={
 samosa:meal(4),sweet:meal(3),sandwich:[K(0,null),K(.5,'food',null,.1,'take'),K(.9,'food','tear',.2),K(1.25,'food','torn',.2,'unwrap'),K(1.6,'food','tear',.2),K(1.95,'food','torn',.2,'unwrap'),...eat(5,{left:null}).L.slice(2).map(k=>({...k,t:k.t+1.4})),...wipeUp(eat(5).t+1.4)],
 packet:[K(0,null),K(.5,null,'food',.1,'take'),K(.9,'tear','food',.2),K(1.25,'torn','food',.2),K(1.6,'tear','food',.2),K(1.95,'torn','food',.2,'unwrap'),...eat(4,{left:'food'}).L.slice(2).map(k=>({...k,t:k.t+1.4})),...wipeUp(eat(4).t+1.4)],
 spoon:meal(6,{left:'bowl',scoop:'dip',mouth:'spoon',hold:'dip'}),hands:meal(6,{left:'bowl',scoop:'feast',mouth:'bite',hold:'food'}),
 tea:drink(4,{hold:'hold',sip:'sip',blow:true,back:.04}),coffee:drink(4,{hold:'mughold',sip:'mug',blow:true,back:.04}),water:drink(4,{hold:'bottle',sip:'swig',open:true,back:.05}),
 share:[K(0,null),K(.45,'food',null,.1,'take'),K(1.0,'give'),K(1.9,'give',null,0,'given'),K(2.4,null)],
 pay:[K(0,null),K(.35,'pocket'),K(.9,'give',null,.1,'cash'),K(1.5,'give',null,.05,'given'),K(2.0,null)],
 watch:[K(0,null),K(.45,null,'wrist',.36),K(1.5,null,'wrist',.40),K(2.0,null)],jacket:[K(0,null),K(.45,'lapel','lapel',.16),K(.8,'hem','hem',.24),K(1.15,'lapel','lapel',.10),K(1.7,null)],
 packup:[K(0,null),K(.4,'strap','strap'),K(.65,'strapup','strapup'),K(.95,'strap','strap'),K(1.25,'strapup','strapup'),K(1.8,null)],stretch:[K(0,null),K(.8,'stretch','stretch',-.20),K(1.7,'stretch','stretch',-.26),K(2.4,'stretch2','stretch2',-.10),K(3.1,null)],
 scratch:[K(0,null),K(.45,'scratch',null,.10),K(.6,'scratch2',null,.1),K(.75,'scratch',null,.1),K(.9,'scratch2',null,.1),K(1.05,'scratch',null,.1),K(1.6,null)],pockets:[K(0,null),K(.6,'inpocket','inpocket'),K(7,'inpocket','inpocket'),K(7.6,null)],
 rub:[K(0,null),K(.4,'rubA','rubB',.14),...[...Array(8)].map((_,i)=>K(.55+i*.15,i%2?'rubA':'rubB',i%2?'rubB':'rubA',.14)),K(2.1,'breath','breath',.16,'breath'),K(2.9,'breath','breath',.16),K(3.4,null)],rain:[K(0,null),K(.35,'brow',null,.06),K(.65,'brow2',null,.06),K(.9,'cheek',null,.04),K(1.4,null)],
 packopen:[K(0,null),K(.45,'shoulder','strap',.05),K(.95,'packfront','packfront',.22,'packoff'),K(1.3,'packside','packfront',.34),K(1.75,'packtop','packfront',.36,'zip'),K(2.0,'packfront','packfront',.34)],packdig:[K(0,'packfront','packfront',.34),K(.35,'dig','packfront',.42),K(.6,'dig2','packfront',.42),K(.85,'dig','packfront',.42),K(1.15,'dig2','packfront',.42,'found'),K(1.5,'lifted','packfront',.24),K(1.9,'lifted','packfront',.22)],
 packshut:[K(0,'packfront','packfront',.34),K(.3,'packtop','packfront',.36),K(.7,'packside','packfront',.36,'zip'),K(1.0,'packfront','packfront',.2),K(1.45,'shoulder','strap',.05,'packon'),K(1.9,'strapup','strapup'),K(2.3,null)],
 draw:[K(0,null),K(.28,'belt'),K(.36,'belt',null,0,'swap'),K(.62,null)],sling:[K(0,null),K(.38,'back'),K(.48,'back',null,0,'swap'),K(.95,null)],
 aid:[K(0,null),K(.5,'pocket','arm',.3),K(1.0,'wrapA','arm',.35,'take'),...[...Array(6)].map((_,i)=>K(1.25+i*.28,i%2?'wrapA':'wrapB','arm',.36)),K(3.1,'wrapA','arm',.3,'mended'),K(3.6,null)],
 reload:[K(0,null),K(.25,'mag',null,.15),K(.55,'mag','pocket',.18,'magout'),K(.85,'mag','pocket',.18),K(1.15,'mag','magL',.22),K(1.3,'mag','magL',.22,'magin'),K(1.6,null)],swing:[K(0,null),K(.24,'staffup'),K(.40,'staffhit',null,.08,'hit'),K(.55,'staffhit',null,.08),K(.95,null)],setdown:[K(0,null),K(.40,'bin',null,.25),K(.6,'bin',null,.3,'drop'),K(1.0,null)],
 brush:[K(0,null),K(.5,'pocket',null,.10,'brush'),K(1.0,'scrubA',null,.12),...[...Array(26)].map((_,i)=>K(1.16+i*.16,i<9||i>17?i%2?'scrubA':'scrubB':i%2?'scrubC':'scrubA',null,.12,i%2?'scrub':null)),K(5.7,'scoop',null,.42,'spit'),K(6.3,'scoop',null,.46,'rinse'),K(7.0,'pocket',null,.10,'away'),K(7.5,null)],
 washface:[K(0,null),...[0,1,2].flatMap(i=>[K(.55+i*1.35,'scoop','scoop',.44,'tap'),K(.95+i*1.35,'splash','splash',.40,'splash'),K(1.15+i*1.35,'splash2','splash2',.36),K(1.4+i*1.35,'splash','splash',.38)]),K(4.7,'rubA','rubB',.2),K(4.9,'rubB','rubA',.2),K(5.1,'rubA','rubB',.2),K(5.6,null)],
 turnkey:[K(0,null),K(.35,'pocket',null,.08),K(.85,'keyA',null,.20,'key'),K(1.1,'keyB',null,.22,'turn'),K(1.4,'keyA',null,.18),K(1.8,'pocket',null,.05,'nokey'),K(2.2,null)],
 remote:[K(0,null),K(.3,'pocket'),K(.65,'press',null,0,'key'),K(.85,'press',null,0,'turn'),K(1.2,'pocket',null,0,'nokey'),K(1.55,null)],
 sneeze:[K(0,null),K(.45,null,null,-.16),K(.75,'snz',null,-.22),K(.92,'snz',null,.40,'sneeze'),K(1.35,'snz',null,.26),K(1.9,null)],
 plug:[K(0,null),K(.4,'pocket','read'),K(.95,'phonecharge','read',.3,'cable'),K(1.5,'plug',null,.25),K(1.9,'plug',null,.25,'plugged'),K(2.4,null)],
 crown:[K(0,null),K(.5,'crownup','crownup',.10,'lift'),K(1.0,'crown','crown',.16,'worn'),K(1.5,'crown','crown',.05),K(2.0,null)],shades:[K(0,null),K(.35,'pocket'),K(.9,'temple','temple',.10,'worn'),K(1.3,'temple','temple'),K(1.8,null)],watchon:[K(0,null),K(.4,'pocket','arm',.3),K(1.0,'wrapA','arm',.34,'worn'),K(1.7,'wrapB','arm',.34),K(2.2,null)],
}
export const lengthOf=n=>ACTS[n]?ACTS[n][ACTS[n].length-1].t:0
export {POSE}
const S=t=>t*t*(3-2*t)
export function createActs(A,{make,event=()=>{}}={}){
 // One hand as it is now: numbers that can be mixed.
 const hand=()=>({w:0,a:'c',p:V(),n:V([0,1,0]),d:V([0,0,-1]),c:0,th:0,g:'bare',tap:0}),now={r:hand(),l:hand(),head:0},from={r:hand(),l:hand(),head:0},goal=hand()
 let act=null,t=0,k=0,done=null,loop=null,phone=null,phoneK=0,tapT=0,hold_=null,base={r:null,l:null}
 const copy=(a,b)=>{a.w=b.w;a.a=b.a;a.p.copy(b.p);a.n.copy(b.n);a.d.copy(b.d);a.c=b.c;a.th=b.th;a.g=b.g}
 const set=(h,name,s)=>{const q=POSE[name];if(!q){h.w=0;return h}const m=s==='l'?-1:1;h.w=1;h.a=q[0];h.p.set(q[1][0]*m,q[1][1],q[1][2]);h.n.set(q[2][0]*m,q[2][1],q[2][2]).normalize();h.d.set(q[3][0]*m,q[3][1],q[3][2]).normalize();h.c=q[4];h.th=q[5];h.g=q[6];return h}
 // Anchors differ between moments, so places are mixed after they are put into the body.
 const blend=(o,a,b,u,s)=>{if(a.w<=0&&b.w>0){copy(o,b);o.w=u;return}if(b.w<=0){copy(o,a);o.w=a.w*(1-u);return}o.w=mix(a.w,b.w,u);o.p.copy(A.spot(a.a,a.p,s)).lerp(A.spot(b.a,b.p,s),u);o.a='body';o.n.copy(a.n).lerp(b.n,u).normalize();o.d.copy(a.d).lerp(b.d,u).normalize();o.c=mix(a.c,b.c,u);o.th=mix(a.th,b.th,u);o.g=u>.5?b.g:a.g}
 const L={now,get on(){return act},get t(){return t},held:{},
  play(name,o={}){if(!ACTS[name])return false;act=name;t=0;k=0;done=o.done||null;loop=o.stay?name:null;L.o=o;for(const s of ['r','l'])copy(from[s],now[s]);from.head=now.head;return true},
  skip(ev){const i=act?ACTS[act].findIndex(q=>q.ev===ev):-1;if(i>0&&i-1>k){for(const s of ['r','l'])copy(from[s],now[s]);from.head=now.head;k=i-1;t=ACTS[act][k].t}},
  stop(){if(!act)return;act=null;const d=done;done=null;loop=null;d?.(false)},
  // The telephone comes and goes by itself: 'read', 'ear', 'speak', 'selfie', 'film', 'lap' or nothing.
  phone(mode){if(mode!==phone){if(!phone&&mode)phoneK=max(0,phoneK);phone=mode}},get phoneOut(){return phoneK>.34},get phoneLit(){return phoneK>.72},
  // Something simply held while walking about.
  carry(r=null,l=null){base.r=r;base.l=l},
  update(dt){
   if(act){t+=dt;const list=ACTS[act],end=list[list.length-1].t;while(k<list.length-1&&t>=list[k+1].t){k++;for(const s of ['r','l'])set(from[s],list[k][s],s);from.head=list[k].head||0;const ev=list[k].ev;if(ev)event(ev,L.o,act,L);if(!act)break}
    if(act&&t>=end){if(loop){t=end;k=list.length-1}else{const d=done;act=null;done=null;d?.(true)}}
    if(act){const a=list[k],b=list[min(k+1,list.length-1)],u=b===a?1:S(min(1,max(0,(t-a.t)/(b.t-a.t))));for(const s of ['r','l']){set(goal,b[s],s);if(k===0&&a.r==null&&a.l==null&&from[s].w<=0)from[s].w=0;blend(now[s],from[s],goal,u,s)}now.head=mix(from.head,b.head||0,u)}}
   else{
    const want={r:base.r,l:base.l};let head=0
    phoneK=min(1,max(0,phoneK+dt*(phone?1.05:-1.25)))
    if(phoneK>0){const q=phoneK,M=phone||L.last||'read';L.last=M
     if(q<.34){want.r='pocket'}else{tapT-=dt;if(tapT<-.22)tapT=.12+((sin(q*91+tapT*37+dt*9e3)+1)*.4);want.r=M==='ear'?'ear':M==='speak'?'speak':M==='selfie'?'selfie':M==='film'?'film':M==='lap'?'lapread':tapT<0?'tap':'read';if(M==='film')want.l='filmhold';if(M==='read'||M==='lap')head=.30*min(1,(q-.34)*2.2)}}
    const r=1-exp(-dt*(phoneK>0&&phoneK<1?9:11));for(const s of ['r','l']){set(goal,want[s],s);const n=now[s];if(goal.w>0&&n.w<.02){const w=n.w;copy(n,goal);n.w=w}if(goal.w>0){n.p.copy(A.spot(n.a,n.p,s)).lerp(A.spot(goal.a,goal.p,s),r);n.a='body';n.n.lerp(goal.n,r).normalize();n.d.lerp(goal.d,r).normalize();n.c=mix(n.c,goal.c,r);n.th=mix(n.th,goal.th,1-exp(-dt*26));n.g=goal.g}n.w=mix(n.w,goal.w,r);if(n.w<.004)n.w=0}
    now.head=mix(now.head,head,r)}
   return now
  }}
 return L
}
