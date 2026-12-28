// Ways across a town on a slope: what makes a way good, how long it takes with the climb, and what to say at each turn.
const {hypot,abs,min,max,round,atan2,sin,cos}=Math
export const STYLES=[['fast','Fastest'],['short','Shortest'],['gentle','Avoid steep slopes'],['wide','Avoid narrow roads'],['level','Avoid steps'],['scenic','By the lake and the ridges'],['clear','Avoid anything shut']]
export const MODES=[['foot','On foot'],['bike','Motorcycle'],['car','Car']]
const SPEED={foot:1.45,bike:7.4,car:6.6}
export const slope=(e,H)=>(H(e.b)-H(e.a))/max(e.d,.5)
// Steps are not marked in the map: a way for feet alone that climbs harder than one in four has them.
export const steps=(e,H)=>e.w<2&&abs(slope(e,H))>.25
// The usual crowd of the hour. The Mall and the bazaars fill in the evening, the roads up are quiet early.
export function traffic(name='',hour,day){const busy=/mall|bazar|bazaar|tallital|nainital road/i.test(name)?1:.35,peak=hour>=17&&hour<20.5?1:hour>=10&&hour<13?.6:hour<7||hour>22?.05:.35,week=day%7===6||day%7===0?1.25:1;return min(1,busy*peak*week)}
export const crowd=k=>k>.72?'Heavy':k>.4?'Moderate':'Light'
export function pace(e,H,mode,hour=11,day=1){const g=slope(e,H),b=SPEED[mode]||1.45;if(mode==='foot')return b*(g>0?1/(1+3.2*g):1/(1+1.1*abs(g)))*(steps(e,H)?.72:1);return b*(e.w<3?.72:1)*(1-min(.45,abs(g)*1.4))*(1-.5*traffic(e.name,hour,day))}
const SCENE=/mall|thandi|snow ?view|ayarpatta|tiffin|lake|china peak|cheena|barapathar|zoo road/i
export function weigher(style,mode,H,hour,day){
 return e=>{const g=abs(slope(e,H));let k=1
  if(style!=='short'){const v=pace(e,H,mode,hour,day),b=SPEED[mode]*1.02;k=max(1,b/v)}
  if(style==='gentle')k*=1+(g>.08?(g-.08)*38:0);if(style==='wide')k*=e.w<4?3.2:1;if(style==='level'&&steps(e,H))k*=12;if(style==='scenic')k*=SCENE.test(e.name||'')?1:2.1;return k}
}
const climb=(P,h)=>{let up=0,down=0,steep=0,was=null;const line=[];let d=0;for(let i=1;i<P.length;i++){const [x0,z0]=P[i-1],[x1,z1]=P[i],L=hypot(x1-x0,z1-z0),n=max(1,round(L/12));for(let k=i===1?0:1;k<=n;k++){const t=k/n,y=h(x0+(x1-x0)*t,z0+(z1-z0)*t),s=d+L*t;if(was!=null){const e=y-was.y,g=e/max(1,s-was.s);if(e>0)up+=e;else down-=e;if(s-was.s>3)steep=abs(g)>abs(steep)?g:steep}was={y,s};line.push([s,y])}d+=L}return {up:round(up),down:round(down),steep,line,length:d}}
// A finished plan: the points, the length, the minutes with the climb in them, the turns, and what to beware of.
export function plan(net,from,to,{mode='foot',style='fast',h,hour=11,day=1}={}){
 const m=mode==='foot'?'foot':'car',cache=new Map(),H=n=>{let y=cache.get(n);if(y===undefined)cache.set(n,y=h(net.nodes[n].x,net.nodes[n].z));return y},r=net.route(from,to,m,weigher(style,mode,H,hour,day));if(!r)return null
 const c=climb(r.points,h),E=r.edges||[];let s=0,narrow=0,stair=0,jam=0;for(const e of E){s+=e.len/pace(e.e,H,mode,hour,day);if(e.e.w<3.2)narrow+=e.len;if(steps(e.e,H))stair+=e.len;jam=max(jam,traffic(e.e.name,hour,day))}
 const warn=[];if(abs(c.steep)>.2)warn.push('Steep: up to '+round(abs(c.steep)*100)+'%');if(mode!=='foot'&&narrow>60)warn.push('Narrow for '+round(narrow/10)*10+' m. Pass slowly');if(stair>8)warn.push(round(stair)+' m of steps');if(mode!=='foot'&&jam>.72)warn.push('Heavy traffic on the way')
 return {...r,...c,mode,style,seconds:s||r.length/SPEED[mode],turns:turns(r.points,E),warn,jam,narrow:round(narrow),stair:round(stair)}
}
// Turns: where the way bends at a junction, or the road changes its name.
export function turns(P,E){
 const out=[];let d=0;for(let i=1;i<P.length-1;i++){d+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const b=(j,k)=>{const a=P[max(0,j)],c=P[min(P.length-1,k)];return atan2(c[0]-a[0],a[1]-c[1])},a=b(i,i+1)-b(i-1,i),t=atan2(sin(a),cos(a)),n0=E[i-1]?.e.name||'',n1=E[i]?.e.name||'',fork=E[i]?.fork;if(fork&&(abs(t)>.6||n1&&n1!==n0&&abs(t)>.25))out.push({at:d,x:P[i][0],z:P[i][1],turn:abs(t)>2.3?'back':abs(t)<.6?(t<0?'bear-left':'bear-right'):t<0?'left':'right',road:n1})}
 let all=d;if(P.length>1)all+=hypot(P[P.length-1][0]-P[P.length-2][0],P[P.length-1][1]-P[P.length-2][1]);const o=out.filter((t,i)=>!i||t.at-out[i-1].at>14);const e=P[P.length-1];o.push({at:all,x:e[0],z:e[1],turn:'arrive',road:''});return o
}
const EN={left:'turn left',right:'turn right','bear-left':'keep left','bear-right':'keep right',back:'turn back sharply',arrive:'you have arrived'},HI={left:'बाएँ मुड़िए',right:'दाएँ मुड़िए','bear-left':'बाईं ओर रहिए','bear-right':'दाईं ओर रहिए',back:'पीछे की ओर मुड़िए',arrive:'आप पहुँच गए हैं'}
export const metres=m=>m>=950?(m/1000).toFixed(1)+' km':max(10,round(m/10)*10)+' m'
export function speak(t,left,lang='en'){const near=left<22,cap=s=>s[0].toUpperCase()+s.slice(1),hi=lang==='hi',m=round(left/10)*10,far=hi?(m>=1000?(m/1000).toFixed(1)+' किलोमीटर':m+' मीटर')+' आगे ':'In '+(m>=1000?(m/1000).toFixed(1)+' kilometres ':m+' metres ');if(t.turn==='arrive')return near?(hi?HI.arrive:cap(EN.arrive))+(hi?'।':'.'):hi?(far+'आपकी मंज़िल है।'):far+'is your destination.';return hi?(near?'':far)+HI[t.turn]+'।':(near?cap(EN[t.turn]):far+EN[t.turn])+(t.road?', '+t.road:'')+'.'}
export const ARROW={left:'↰',right:'↱','bear-left':'↖','bear-right':'↗',back:'↶',arrive:'⚑'}
// Which turn is next and how far it is, from how much of the way is left.
export function upcoming(p,left){const done=p.length-left,t=p.turns.find(t=>t.at>done+4)||p.turns[p.turns.length-1];return {t,left:max(0,t.at-done)}}
