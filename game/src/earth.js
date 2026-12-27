// How the ground changes, day by day and year by year: rain soaks in, loose soil creeps and washes down, bare rock weathers,
// roads settle. A made-up model for a made-up town. It says nothing about real slopes, real weather or real safety.
// Pure rules on a coarse grid laid over the untouched survey. The survey is never rewritten: only the difference is kept.
const {min,max,abs,floor,round,exp,sin,cos,hypot,PI,sqrt}=Math,clip=(v,a=0,b=1)=>max(a,min(b,v))
export const REV=1,TILE=120,GX=-1740,GZ=-2220,NX=22,NZ=26,N=NX*NZ,YEAR=360
export const MONTHS=['October','November','December','January','February','March','April','May','June','July','August','September']
// The first day of the game is the tenth of June, a little before the rains.
export const OPENS=249
const into=day=>((day-1+OPENS)%YEAR+YEAR)%YEAR
export const month=day=>floor(into(day)/30)
export const dateOf=day=>1+into(day)%30+' '+MONTHS[month(day)]
export const yearOf=day=>1+floor((day-1)/YEAR)
export const SEASON=['autumn','autumn','winter','winter','winter','spring','spring','summer','monsoon','monsoon','monsoon','monsoon']
// The same day and seed always give the same number, so nothing has to be stored about chance.
export const luck=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483647);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return (h>>>0)/4294967296}
// Wet days and millimetres by the month: a dry autumn, winter showers, and most of the year's rain from July to September.
const WET=[.08,.04,.1,.18,.2,.18,.14,.2,.5,.86,.86,.6],MM=[14,9,14,20,20,18,16,18,32,58,56,40]
export const rainOf=(day,seed)=>{const m=month(day);return luck(day,seed,11)<WET[m]?MM[m]*(.25-1.05*Math.log(1-luck(day,seed,12)*.985)):0}
// What a played hour of weather is worth, for days the player lived through.
export const HOURLY={rain:5,storm:15,snow:1.5,drizzle:2}
// How each kind of ground answers to water. Fictional values, chosen so that they behave differently from one another.
export const GROUND={
 soil:{name:'loose soil',take:.62,drain:.055,creep:1,wash:1,hold:.92,weather:.7},
 clay:{name:'heavy clay',take:.4,drain:.022,creep:1.5,wash:.55,hold:.86,weather:.5},
 shale:{name:'broken shale',take:.5,drain:.075,creep:.7,wash:.7,hold:.97,weather:1.6},
 stone:{name:'old limestone',take:.22,drain:.12,creep:.12,wash:.3,hold:1.35,weather:.35}
}
export const KINDS=Object.keys(GROUND)
// What is kept for every tile, how finely it is written down, and what it starts from.
export const FIELDS={lift:[100,0],soil:[100,120],damp:[1e4,.25],rock:[1e4,.1],drain:[1e4,.5],green:[1e4,.7],sunk:[100,0],support:[1e4,1]}
const KEYS=Object.keys(FIELDS)
export const tileAt=(x,z)=>{const i=floor((x-GX)/TILE),j=floor((z-GZ)/TILE);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i}
export const centre=k=>({x:GX+(k%NX+.5)*TILE,z:GZ+(floor(k/NX)+.5)*TILE})
// The unchanging part: slope, which neighbour lies downhill, and the rock beneath, read from the survey once.
export function survey(height,inLake=()=>false,seed=7){
 const h=new Float64Array(N),down=new Int32Array(N).fill(-1),slope=new Float64Array(N),kind=[],lake=new Uint8Array(N)
 for(let k=0;k<N;k++){const c=centre(k);h[k]=height(c.x,c.z);lake[k]=inLake(c.x,c.z)?1:0}
 for(let k=0;k<N;k++){
  const i=k%NX,j=floor(k/NX);let best=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const q=v*NX+u,g=(h[k]-h[q])/(TILE*hypot(a,b));if(g>best){best=g;down[k]=q}}
  slope[k]=best;const r=luck(k,seed,3);kind[k]=best>.62?(r<.6?'stone':'shale'):best>.3?(r<.45?'shale':r<.8?'soil':'stone'):r<.55?'soil':'clay'
 }
 // Uphill first, so that what moves today is passed on once and never twice.
 return {h,down,slope,kind,lake,order:Array.from({length:N},(_,k)=>k).sort((a,b)=>h[b]-h[a])}
}
export function freshLand(seed=7,day=1){const L={rev:REV,seed,day,t:{},toLake:0,made:0,wet:{},state:{},incidents:[],patches:[],built:{},care:{},shake:null,serial:0};for(const k of KEYS)L.t[k]=new Float64Array(N).fill(FIELDS[k][1]);return L}
// ---- writing it down: whole numbers, only where a tile has left its starting value
export function pack(L){const t={};for(const k of KEYS){const [q,d]=FIELDS[k],o=[];let last=-1;L.t[k].forEach((v,i)=>{const n=round((v-d)*q);if(n){o.push(i-last,n);last=i}});t[k]=o}return {...L,t,toLake:+L.toLake.toFixed(3),made:+L.made.toFixed(3)}}
export function unpack(p){
 const L=freshLand(p?.seed??7,p?.day??1);if(!p||typeof p!=='object')return L
 for(const k in L)if(k!=='t'&&p[k]!=null)L[k]=p[k];if(p.rev!==REV)L.rev=REV
 for(const k of KEYS){const [q,d]=FIELDS[k];let at=-1;const o=p.t?.[k]||[];for(let i=0;i+1<o.length;i+=2){at+=o[i];if(at>=0&&at<N&&Number.isFinite(o[i+1]))L.t[k][at]=d+o[i+1]/q}}
 return L
}
// How near a tile is to moving: above 1 the ground pushes harder than it holds.
export const unrest=(S,L,k)=>{const t=L.t,G=GROUND[S.kind[k]];return clip(S.slope[k]*1.55,0,1.5)*(.42+.95*t.damp[k])*(.55+.45*min(1.6,t.soil[k]/120))/(G.hold*(.52+.34*t.green[k]+.22*t.drain[k]))/(.55+.45*t.support[k])}
// Two different marks for getting worse and getting better, so that a slope on the edge does not flicker.
export const LEVELS=[['calm',0,0],['damp',.62,.5],['creeping',.82,.7],['loose',1,.86]]
export function settleState(now,u){let i=max(0,LEVELS.findIndex(l=>l[0]===now));while(i<LEVELS.length-1&&u>=LEVELS[i+1][1])i++;while(i>0&&u<LEVELS[i][2])i--;return LEVELS[i][0]}
export function dayOfRain(L,day){const w=L.wet[day];return w==null?rainOf(day,L.seed):w}
// One day over every tile. `heard` is told of tiles that changed state.
export function step(S,L,heard){
 const {soil,damp,rock,drain,green,lift,sunk,support}=L.t,day=L.day,mm=dayOfRain(L,day),m=month(day),grow=[.5,.2,.05,.05,.15,.5,.6,.6,.9,1,1,.8][m],dryness=[.02,.014,.01,.01,.014,.022,.034,.04,.022,.012,.012,.016][m]
 for(const k of S.order){
  if(S.lake[k])continue
  const G=GROUND[S.kind[k]],s=S.slope[k],d0=damp[k],took=mm/260*G.take*(1-d0*.6);let d=clip(d0+took,0,1.15);const spill=max(0,d-1);d=min(1,d);d-=d*(G.drain*(.4+1.2*drain[k])+dryness);damp[k]=clip(d,.02,1)
  // Soil goes downhill with the water, less of it under a good cover of plants.
  const run=mm/100*(1-G.take*.8)+spill*1.4,q=run*s*G.wash*(1-.86*green[k])*min(1,soil[k]/40)*.075+s*G.creep*d*d*(1-.5*green[k])*min(1,soil[k]/60)*.006,go=min(soil[k]*.2,q)
  if(go>1e-7){soil[k]-=go;lift[k]-=go;const to=S.down[k];if(to<0||S.lake[to])L.toLake+=go;else{soil[to]+=go;lift[to]+=go}}
  // Bare rock slowly breaks up. The surface stays where it is; some of what was rock is now soil.
  const bare=exp(-soil[k]/38),w=G.weather*bare*(.00035+.0009*(m>1&&m<5?1:0)+.00002*mm);soil[k]+=w;L.made+=w;rock[k]=clip(bare,0,1)
  green[k]=clip(green[k]+(clip(.25+soil[k]/140,.1,.94)-green[k])*.0055*grow*(d>.1?1:.3)-max(0,go-.05)*.02,0,1)
  drain[k]=clip(drain[k]-.00022-go*.004,L.care[k]?.35:.12,1)
  const soft=max(0,d-.6)*(1-drain[k]*.75)*G.creep;sunk[k]+=soft*.022;support[k]=clip(support[k]-soft*.0042+(d<.45?.0018:0)*(1-support[k]),.3,1)
 }
 L.day++;for(const w in L.wet)if(+w<L.day-40)delete L.wet[w];heard?.(L.day-1,mm)
}
export const advance=(S,L,to,heard)=>{let n=0;while(L.day<to&&n<40000){step(S,L,heard);n++}return n}
// Everything that left somewhere arrived somewhere: this stays at nought.
export function balance(L){let b=0;for(let k=0;k<N;k++)b+=L.t.soil[k]-120;return b+L.toLake-L.made}
// ---- places by a road where something may happen
export const CLASSES=['foot','scooter','car','truck','bus']
export const HAPPEN={
 settling:{name:'Sunken road',shut:['truck','bus'],gone:3,depth:.34,cue:'A crack runs along the road and the outer edge has dropped a hand\'s width.',need:{stone:6,tar:4}},
 stones:{name:'Loose stones',shut:[],gone:1,depth:.12,cue:'Small stones keep rolling out of the bank.',need:{stone:1}},
 rockfall:{name:'Fallen rocks',shut:['car','truck','bus'],gone:2,depth:.25,cue:'Rocks have come down across one side of the road.',need:{stone:2,mesh:3}},
 slide:{name:'Shallow slide',shut:['scooter','car','truck','bus'],gone:4,depth:.9,cue:'Mud and torn grass lie right across the road.',need:{stone:5,mesh:2,tar:2}},
 landslide:{name:'Landslide',shut:['foot','scooter','car','truck','bus'],gone:7,depth:1.9,cue:'The slope has let go. The road is gone under earth and broken trees.',need:{stone:12,mesh:6,tar:6}}
}
export const severity=(kind,u)=>kind==='stone'?(u>.95?'rockfall':'stones'):kind==='shale'?(u>1.18?'rockfall':'stones'):u>1.42?'landslide':u>1.14?'slide':'settling'
// One day at every watched place. Returns the incident that began, if any. At most two are open at a time, so the town always works.
export function watch(S,L,sites,day,opt={}){
 const out=[];for(const s of sites){
  const k=s.tile,u=unrest(S,L,k)+(L.shake&&day-L.shake.day<3?.12:0),was=L.state[s.id]?.[0]||'calm',now=settleState(was,u);if(now!==was)L.state[s.id]=[now,day]
  if(now!=='loose'||L.incidents.some(i=>i.site===s.id&&i.phase!=='done')||L.incidents.filter(i=>i.phase!=='done').length>=(opt.most??2))continue
  const last=L.incidents.filter(i=>i.site===s.id).pop();if(last&&day-last.done<45)continue
  if(luck(day,L.seed,k+901)<.05*(u-.86)/.14)out.push(begin(S,L,s,severity(S.kind[k],u),day))
 }
 return out
}
export function begin(S,L,s,kind,day){
 const I={id:'G'+(++L.serial)+'-'+s.id,site:s.id,kind,day,phase:'open',shut:[...HAPPEN[kind].shut],told:0,photo:false,by:null,left:HAPPEN[kind].gone,got:{},log:[[day,HAPPEN[kind].name]]},t=L.t,k=s.tile
 const move=min(t.soil[k]*.5,{settling:2,stones:1,rockfall:4,slide:22,landslide:48}[kind]);t.soil[k]-=move;t.lift[k]-=move;const to=S.down[k];if(to<0||S.lake[to])L.toLake+=move;else{t.soil[to]+=move;t.lift[to]+=move}
 t.green[k]=max(0,t.green[k]-{settling:.02,stones:.02,rockfall:.05,slide:.25,landslide:.5}[kind]);t.support[k]=max(.3,t.support[k]-.12);t.sunk[k]+={settling:9,stones:0,rockfall:1,slide:3,landslide:5}[kind];t.damp[k]*=.75
 L.incidents.push(I);while(L.incidents.length>40)L.incidents.splice(L.incidents.findIndex(i=>i.phase==='done'),1);return I
}
// ---- the works order: seen, checked, supplied, cleared, mended, looked over, open again
export const PHASES=['open','reported','checked','supplied','cleared','mended','done']
export const PHASE_TEXT={open:'Not reported yet',reported:'Reported. An inspector is on the way',checked:'Checked. Waiting for materials',supplied:'Materials are here. Clearing',cleared:'Cleared. Laying the surface',mended:'Finished. Last look over',done:'Open again'}
// What a morning brings. The town finds out by itself after a day or two, so nothing stays shut for ever.
export function works(L,day,{supply=true}={}){
 const out=[];for(const I of L.incidents){if(I.phase==='done')continue
  const age=day-I.day;if(I.phase==='open'){if(age>=2){I.by='resident';go(L,I,'reported',day);out.push([I,'reported'])}continue}
  if(I.phase==='reported'){go(L,I,'checked',day);out.push([I,'checked']);continue}
  if(I.phase==='checked'){if(!supply||day-I.told<1)continue;I.got={...HAPPEN[I.kind].need};go(L,I,'supplied',day);out.push([I,'supplied']);continue}
  if(I.phase==='supplied'||I.phase==='cleared'){if(dayOfRain(L,day)>70)continue;labour(L,I,1,day);out.push([I,I.phase]);continue}
  if(I.phase==='mended'){finish(L,I,day);out.push([I,'done'])}
 }
 return out
}
function go(L,I,phase,day){I.phase=phase;I.told=day;I.log.push([day,PHASE_TEXT[phase]])}
export const report=(L,id,day,by='player')=>{const I=L.incidents.find(i=>i.id===id);if(!I||I.phase!=='open')return false;I.by=by;go(L,I,'reported',day);return true}
// A shift of work, by the crew overnight or by the player. The same shift is never counted twice.
export function labour(L,I,n,day){if(!['supplied','cleared'].includes(I.phase))return false;I.left=max(0,I.left-n);const whole=HAPPEN[I.kind].gone;if(I.phase==='supplied'&&I.left<=whole/2){go(L,I,'cleared',day);I.shut=I.shut.filter(c=>c!=='foot'&&c!=='scooter')}if(!I.left&&I.phase==='cleared')go(L,I,'mended',day);return true}
export function finish(L,I,day){go(L,I,'done',day);I.done=day;I.shut=[];L.patches.push({id:I.id,site:I.site,kind:I.kind,day});if(L.patches.length>60)L.patches.shift();const k=L.sites?.[I.site];if(k!=null){L.t.support[k]=min(1,L.t.support[k]+.3);L.t.sunk[k]*=.35}}
// Care that lasts: a drain, a netted bank, or saplings. It changes how the next rains go.
export const CARE={drain:{name:'Clear and line the drain',cost:1200,does:'Water leaves faster'},plants:{name:'Plant deodar saplings',cost:600,does:'Roots hold the bank'},net:{name:'Net the loose bank',cost:1800,does:'Stones stay where they are'}}
export function tend(L,k,what){const c=L.care[k]||=[];if(c.includes(what))return false;c.push(what);const t=L.t;if(what==='drain')t.drain[k]=min(1,t.drain[k]+.45);if(what==='plants')t.green[k]=min(1,t.green[k]+.3);if(what==='net'){t.support[k]=min(1,t.support[k]+.25);t.soil[k]*=.92}return true}
// ---- tremors, made up from a seed. Off when the player says so.
export function tremor(day,seed){if(luck(day,seed,71)>.012)return null;return {day,hour:7+luck(day,seed,72)*13,x:GX+luck(day,seed,73)*NX*TILE,z:GZ+luck(day,seed,74)*NZ*TILE,size:.35+luck(day,seed,75)*.65,long:7+luck(day,seed,76)*7}}
// How hard it shakes at a place, `t` seconds in: nothing, a rise, and a slow end. Farther off it is weaker and slower.
export function shaking(q,p,t){if(!q||t<0||t>q.long)return 0;const far=hypot(p.x-q.x,p.z-q.z)/900,k=t/q.long;return q.size*min(1,k*6)*(1-k)**1.3/(1+far*far)}
// ---- buildings: an abstract mark of condition for the game, not a judgement of any real structure
export function weigh(b,{damp,sunk,support,shake=0,load=.5},days=1){
 b.c??=.86;b.age=(b.age||0)+days;b.sunk=+(sunk||0).toFixed(2);const wear=days*(.00006+.00022*max(0,damp-.4)+.0002*(1-support)+.00005*load)+shake*(.05+.12*(1-support));b.c=clip(b.c-wear,.2,1);const was=b.word;b.word=b.c<(was==='needs work'||was==='poor'?.62:.55)?(b.c<.4?'poor':'needs work'):b.c<.78?'worn':'sound';return b
}
export const mendCost=b=>round((1-b.c)*9000/50)*50
export const mend=(b,day)=>{b.c=.96;b.word='sound';b.fixed=day}
// ---- the shape of what happened, in metres from the middle of a place: u along the road, v across it, uphill positive.
const bump=(a,r)=>{const k=abs(a)/r;return k>=1?0:(1+cos(PI*k))/2}
export function shape(kind,u,v,half,done=1){
 if(kind==='settling')return -.34*done*bump(u,13)*clip((half*.35-v)/(half*1.1))
 if(kind==='stones')return .05*done*bump(u,7)*bump(v-half,3)
 if(kind==='rockfall')return .16*done*bump(u,6)*bump(v-half*.6,half*1.3)
 const big=kind==='landslide'?1:.5;return done*(1.9*big*bump(u+sin(v*.7)*1.1,11*sqrt(big)+3)*bump(v-half*.9,half*2.2+5)-(1.5*big)*bump(u,8)*bump(v-half*2-13,9))
}
// Stones that come down: a few bodies with weight, bounce, rolling and rest. When they lie still they become part of the scene.
export function rocks(seed,site,n){return Array.from({length:n},(_,i)=>({u:(luck(i,seed,1)-.5)*9,v:site.half+7+luck(i,seed,2)*7,y:5+luck(i,seed,3)*4,r:.16+luck(i,seed,4)**2*.5,du:(luck(i,seed,5)-.5)*2,dv:-2.4-luck(i,seed,6)*2.6,dy:0,spin:0,turn:luck(i,seed,7)*6,rest:false,wait:luck(i,seed,8)*2.5}))}
export function tumble(R,dt,floor_){
 let moving=0,dust=0;for(const r of R){if(r.rest)continue;if((r.wait-=dt)>0){moving++;continue}
  r.dy-=9.8*dt;r.u+=r.du*dt;r.v+=r.dv*dt;r.y+=r.dy*dt;const f=floor_(r.u,r.v)+r.r;if(r.y<f){r.y=f;const e=.02,gu=(floor_(r.u+e,r.v)-floor_(r.u-e,r.v))/(2*e),gv=(floor_(r.u,r.v+e)-floor_(r.u,r.v-e))/(2*e);if(r.dy<-1.2){dust+=r.r*-r.dy;r.dy*=-.32}else r.dy=0;const grip=r.r>.35?2.1:3;r.du+=(-gu*6-r.du*grip*.6)*dt;r.dv+=(-gv*6-r.dv*grip*.6)*dt;if(hypot(r.du,r.dv)<.22&&abs(gu)+abs(gv)<.5&&abs(r.dy)<.3){r.rest=true;r.du=r.dv=r.dy=0}}
  r.spin=hypot(r.du,r.dv)/r.r;r.turn+=r.spin*dt;moving+=!r.rest}
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a.wait>0||b.wait>0||a.rest&&b.rest)continue;const x=b.u-a.u,y=b.y-a.y,z=b.v-a.v,d=hypot(x,y,z)||1e-3,o=a.r+b.r-d;if(o<=0)continue;const m=a.r**3/(a.r**3+b.r**3),nx=x/d,ny=y/d,nz=z/d;if(!a.rest){a.u-=nx*o*(1-m);a.v-=nz*o*(1-m);a.y-=ny*o*(1-m)}if(!b.rest){b.u+=nx*o*m;b.v+=nz*o*m;b.y+=ny*o*m}const v=(b.du-a.du)*nx+(b.dv-a.dv)*nz+(b.dy-a.dy)*ny;if(v<0){const k=v*-.55;if(!a.rest){a.du-=nx*k*(1-m);a.dv-=nz*k*(1-m)}if(!b.rest){b.du+=nx*k*m;b.dv+=nz*k*m}}}
 return {moving,dust}
}
// ---- which places are watched: road pieces on a slope that the town can do without. Every one has another way round.
export function choose(net,S,{want=8,near=[],must=[],avoid=()=>false,seed=7,round=()=>true}={}){
 const node=net.nodes,mid=e=>({x:(node[e.a].x+node[e.b].x)/2,z:(node[e.a].z+node[e.b].z)/2}),out=[]
 const spare=e=>{const s=new Set([e.a]),q=[e.a];while(q.length){const n=q.pop();if(n===e.b)return true;for(const f of node[n].out)if(f!==e&&f.w>=2){const m=f.a===n?f.b:f.a;if(!s.has(m)){s.add(m);q.push(m)}}}return false}
 const L=net.edges.map((e,i)=>({e,i,...mid(e)})).filter(q=>q.e.w>=2.1&&q.e.d>16&&net.main.car.has(q.e.a)).map(q=>({...q,k:tileAt(q.x,q.z)})).filter(q=>q.k>=0&&!S.lake[q.k]&&S.slope[q.k]>.16&&!avoid(q)).map(q=>({...q,score:S.slope[q.k]*(q.e.w>3?1.5:1)*(1.2-min(1,min(...near.map(n=>hypot(n.x-q.x,n.z-q.z)),4000)/2200))*(must.includes(q.e)?3:1)*(.7+luck(q.i,seed,5)*.6)})).sort((a,b)=>b.score-a.score)
 for(const q of L){if(out.length>=want)break;if(out.some(o=>hypot(o.x-q.x,o.z-q.z)<230||o.tile===q.k)||!spare(q.e)||!round(q.e))continue;const a=node[q.e.a],b=node[q.e.b];out.push({id:'s'+q.i,edge:q.i,e:q.e,x:q.x,z:q.z,ux:(b.x-a.x)/q.e.d,uz:(b.z-a.z)/q.e.d,half:q.e.w,tile:q.k,road:q.e.name||'the hill road',kind:S.kind[q.k]})}
 return out
}
export const wraps=(k)=>k>=0&&k<N
