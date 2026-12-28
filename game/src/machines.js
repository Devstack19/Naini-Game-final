// Small machines one may work on a building site. Each is one button: hold it, let go, and see how well it went.
// The rules run on their own, without a picture. Nobody has to play them; the crew does the same work without help.
const {min,max,abs,sin}=Math
export const start=k=>({k,t:0,x:k==='hoist'?1:0,v:0,n:0,cut:[],still:0,ok:0,done:false,score:0})
export function step(m,dt,hold){
 if(m.done)return m;m.t+=dt;const end=s=>{m.done=true;m.score=+max(0,min(1,s)).toFixed(2)}
 if(m.k==='truck'){m.v=max(0,m.v+(hold?.16:-.34)*dt);m.x+=m.v*dt;m.still=m.v<.001&&m.x>.3?m.still+dt:0;if(m.x>1.03)end(0);else if(m.still>.5)end(1-abs(m.x-.82)*7)}
 else if(m.k==='digger'){m.x=max(0,min(1,m.x+(hold?.42:-.12)*dt));m.deep=max(m.deep||0,m.x);if(m.t-m.n*2.6>2.6){m.cut.push(m.deep);m.deep=0;m.x=0;if(++m.n===5)end(1-m.cut.reduce((s,d)=>s+abs(d-.6),0)/5*3.2)}}
 else if(m.k==='mixer'){m.x=max(0,m.x+(hold?.3:-.012)*dt);m.still=!hold&&m.x>.2?m.still+dt:0;if(m.x>1)end(.05);else if(m.still>1.1)end(1-abs(m.x-.64)*5)}
 else if(m.k==='hoist'){m.v=max(-.35,min(.9,m.v+(hold?-.62:.42)*dt));m.x=min(1.05,m.x-m.v*dt);if(m.x<=0)end(1.12-m.v*2.4);else if(m.t>16)end(.3)}
 else{m.v+=((hold?1.1:-1.1)+m.x*1.6+sin(m.t*2.3)*.7)*dt;m.v*=1-1.2*dt;m.x=max(-1,min(1,m.x+m.v*dt));if(abs(m.x)<.22)m.ok+=dt;if(m.t>7)end(m.ok/6.2)}
 return m
}
// What each machine looks like while it works, on a sheet of 100 by 56.
export function picture(m){
 const G='<rect width="100" height="56" fill="#bcd0d2"/><path d="M0 44L18 30 34 39 55 24 78 37 100 28V56H0z" fill="#7f9a8c"/><rect y="44" width="100" height="12" fill="#8d7f68"/>',R=(x,y,w,h,c,o='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+o+'/>',C=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 if(m.k==='truck'){const x=4+m.x*72;return G+R(76,43,2.4,5,'#d8b13a')+R(62,43,2.4,5,'#d8b13a')+R(x-4,32,15,9,'#a8705a')+R(x-4,39,24,4,'#5f6f76')+R(x+12,33,8,8,'#6f7f86')+R(x+15,34,4,4,'#d6e4e6')+C(x,44,2.6,'#22282a')+C(x+15,44,2.6,'#22282a')}
 if(m.k==='digger'){const x=16+m.n*15,y=44+m.x*11;return G+m.cut.map((d,i)=>R(12+i*15,44,12,d*11,'#5c4e3b')).join('')+R(x-4,44,12,(m.deep||0)*11,'#5c4e3b')+'<path d="M8 '+(44+.6*11)+'H92" stroke="#c8402f" stroke-width=".7" stroke-dasharray="2 1.4"/>'+R(80,34,14,8,'#d99a2b')+R(84,27,8,8,'#d99a2b')+R(78,42,18,3,'#2e3436')+'<path d="M84 32L'+(x+16)+' 20L'+(x+3)+' '+(y-4)+'" stroke="#d99a2b" stroke-width="2.6" fill="none"/><path d="M'+(x-3)+' '+(y-5)+'h9v3l-3 3h-6z" fill="#454c4e"/>'}
 if(m.k==='mixer'){const k=min(1,m.x/.64),c=k<.75?'#b3a284':m.x<.74?'#97958c':'#7d8b92';return G+'<g transform="rotate('+(m.t*70%360)+' 46 30)">'+C(46,30,12,'#c98a2b')+C(46,30,8,c)+R(45,22,2,16,'#8a5d18')+'</g>'+R(38,42,3,8,'#454c4e')+R(52,42,3,8,'#454c4e')+R(80,14,6,30,'#e9e4d6')+R(80,44-m.x*30,6,m.x*30,'#4f8aa3')+R(78,44-.7*30,10,.12*30,'#23705c88')}
 if(m.k==='hoist'){const y=8+(1-m.x)*28;return G+R(20,6,3,40,'#7d6a50')+R(20,6,46,2.4,'#7d6a50')+R(56,8,.6,y-8,'#2e3436')+R(50,y,13,7,'#a8705a')+R(42,43,28,2,'#d8b13a')+(m.v>.35?'<path d="M72 '+y+'l4 4 4-4" stroke="#c8402f" fill="none" stroke-width="1.2"/>':'')}
 return G+'<g transform="rotate('+(m.x*9)+' 50 30)">'+R(18,25,64,9,'#d8b13a')+R(38,27,24,5,'#d9ecc9')+R(45.6,27,.6,5,'#22333e')+R(53.8,27,.6,5,'#22333e')+'<ellipse cx="'+(50+m.x*10)+'" cy="29.5" rx="3" ry="1.8" fill="#8fbf5a"/></g>'
}
export function createMachines({$,live,machines,tone}){
 let m=null,hold=false,done=null,last=0,ended=0
 const el=()=>$('planner')
 function play(k,then){if(!live){const q=start(k);then(.6);return q}m=start(k);done=then;hold=false;ended=0;const M=machines[k];$('machine').innerHTML='<div><h3>'+M.name+'</h3><p>'+M.say+'</p><svg viewBox="0 0 100 56"></svg><button class="main" id="mHold">Hold  ·  space</button><button id="mLeave">Leave it to them</button></div>';$('machine').hidden=false;$('mLeave').onclick=()=>stop(null);const b=$('mHold');b.onpointerdown=e=>{e.preventDefault();hold=true};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{hold=false};last=performance.now();requestAnimationFrame(turn);return m}
 function stop(score){const f=done;m=null;done=null;hold=false;$('machine').hidden=true;$('machine').innerHTML='';if(score!=null)f?.(score)}
 function turn(now){if(!m)return;const dt=min(.05,(now-last)/1e3);last=now;step(m,dt,hold);const s=$('machine').querySelector?.('svg');if(s)s.innerHTML=picture(m);if(m.done&&!ended){ended=now;tone?.(m.score>.6?660:260,.15,m.score>.6?880:200)}if(ended&&now-ended>900)return stop(m.score);requestAnimationFrame(turn)}
 if(live){window.addEventListener('keydown',e=>{if(!m)return;e.stopPropagation();e.preventDefault();if(e.code==='Escape')stop(null);else if(['Space','KeyE','Enter'].includes(e.code))hold=true},true);window.addEventListener('keyup',e=>{if(!m)return;e.stopPropagation();hold=false},true)}
 return {play,stop,get on(){return !!m}}
}
