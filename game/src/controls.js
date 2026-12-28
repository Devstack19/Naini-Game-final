// Mouse, gamepad, camera distance and the settings panel for computers, plus the sprint and handbrake button for touch.
const {hypot,min,max,abs}=Math
export const ZOOMS=[.72,1,1.45]
export function createControls(h){
 const {$,keys,joy,fire,prefs,stage}=h,mouse={fire:0,aim:0,free:false},hud=$('hud');let pad=null,was=[],held=false,held_=0
 prefs.zoom=+(localStorage.zoom||1)
 const zoom=z=>{prefs.zoom=localStorage.zoom=min(1.7,max(.6,z))}
 // ---- mouse: click once to capture it, then left fires, right aims, the wheel moves the camera
 // Where the browser refuses to capture it, the plain cursor steers instead and turns further at the screen's edge.
 const refused=()=>{mouse.free=true}
 function lock(){if(mouse.free)return;try{if(!hud.requestPointerLock)return refused();hud.requestPointerLock()?.catch?.(refused)}catch{refused()}}
 document.addEventListener('pointerlockerror',refused)
 // Browsers send one pointerdown for the first button only. mousedown comes for every button, so aiming and firing work together.
 const engaged=()=>h.playing()&&!h.talking()&&(document.pointerLockElement||mouse.free)
 hud.addEventListener('mousedown',e=>{if(engaged()&&!e.target.closest('button,#mini,#talk'))mouse[e.button===2?'aim':'fire']=1})
 addEventListener('mouseup',e=>{mouse[e.button===2?'aim':'fire']=0})
 hud.addEventListener('wheel',e=>{if(!h.playing())return;zoom(prefs.zoom*(e.deltaY>0?1.1:1/1.1))},{passive:true})
 hud.addEventListener('contextmenu',e=>e.preventDefault())
 // ---- gamepad, standard layout
 const live=(v,d=.16)=>abs(v)<d?0:(v-Math.sign(v)*d)/(1-d)
 function poll(dt){
  const g=[...(navigator.getGamepads?.()||[])].find(g=>g?.connected&&g.mapping==='standard');if(!g){if(held)letGo();pad=null;return}
  pad=g;const b=g.buttons.map(b=>b.value),hit=i=>b[i]>.5&&!(was[i]>.5),x=live(g.axes[0]),y=live(g.axes[1]),u=live(g.axes[2]),v=live(g.axes[3]),busy=x||y||u||v||b.some(k=>k>.1)
  if(busy)h.desk(true)
  // A ring stays open for as long as its side of the cross is held. Either stick points.
  const ring=h.wheel;if(ring.on&&held_){const far=hypot(x,y)>hypot(u,v)?[x,y]:[u,v];ring.aim(...far);if(hit(1)){ring.close(false);held_=0}else if(b[held_]<.5){ring.close(true);held_=0}was=b;return}
  held_=0;if(h.playing()&&!h.phone().open&&!h.talking())for(const [i,k] of [[14,'people'],[15,'kit']])if(hit(i)&&h.ring(k)){held_=i;letGo();was=b;return}
  const phone=h.phone(),pack=h.pack();if(h.playing()&&pack.open){const all=[...$('pack').querySelectorAll('button:not([disabled])')],i=all.indexOf(document.activeElement);if(hit(13)||hit(15))all[(i+1)%all.length]?.focus();if(hit(12)||hit(14))all[(i-1+all.length)%all.length]?.focus();if(hit(0)){(all[i]||all[0])?.click();setTimeout(()=>[...$('pack').querySelectorAll('button:not([disabled])')][max(0,i)]?.focus(),0)}if(hit(1))pack.hide()}
  else if(h.playing()&&hit(13)&&!phone.open&&!h.talking())pack.show()
  else if(h.playing()&&hit(12)&&!phone.open){$('phoneBtn').onclick()}
  else if(h.playing()&&phone.open){
   const all=[...$('phone').querySelectorAll('button:not([disabled])')],i=all.indexOf(document.activeElement);if(hit(13)||hit(15))all[(i+1)%all.length]?.focus();if(hit(12)||hit(14))all[(i-1+all.length)%all.length]?.focus();if(hit(0))(all[i]||all[0])?.click();if(hit(1))phone.back()
  }else if(h.playing()){
   if(busy||held){
    held=!!busy;const r=h.riding();joy.x=x;joy.y=r?0:-y;fire.x=0;fire.y=r?b[7]-b[6]:0
    keys.hand=r&&b[0]>.5?1:0;keys.sprint=!r&&(b[4]>.5||b[10]>.5||b[5]>.5)?1:0;mouse.fire=!r&&b[7]>.4?1:0;mouse.aim=!r&&b[6]>.4?1:0
    if(u||v)h.look(u*abs(u)*dt*3.4,v*abs(v)*dt*2.1)
   }
   if(hit(10)&&h.riding())h.hoot()
   if(hit(0)&&!h.riding())h.talking()?h.act():h.jump()
   if(hit(1)&&h.talking())h.act();if(hit(2)&&!h.act())h.reload();if(hit(3))h.enter();if(hit(11))zoom(ZOOMS[(ZOOMS.findIndex(z=>z>prefs.zoom+.01)+3)%3]);if(hit(8))h.mode('atlas');if(hit(9))h.mode('pause')
  }else if(h.front().up)h.front().pad(hit);else if(hit(9)||hit(1))h.mode('hud');was=b
 }
 function letGo(){held=false;joy.x=joy.y=fire.x=fire.y=0;keys.hand=keys.sprint=mouse.fire=mouse.aim=0}
 const rumble=k=>{try{pad?.vibrationActuator?.playEffect?.('dual-rumble',{duration:120+k*260,strongMagnitude:min(1,k),weakMagnitude:min(1,k*.6)})?.catch?.(()=>{})}catch{}}
 // ---- touch: one button that sprints on foot and pulls the handbrake at the wheel
 const dash=$('dash'),RUN='<svg viewBox="0 0 24 24"><path d="M4 6l6 6-6 6M12 6l6 6-6 6"/></svg>',STOP='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 9v4M12 15.6h.1M4 6a10 10 0 0 0 0 12M20 6a10 10 0 0 1 0 12"/></svg>'
 dash.onpointerdown=e=>{e.preventDefault();if(h.riding())keys.hand=1;else{armed=!armed;ran=false;keys.sprint=armed?1:0}};dash.onpointerup=dash.onpointercancel=dash.onpointerleave=()=>{keys.hand=0}
 let face='',armed=false,ran=false // stays armed until the stick is let go
 function refresh(){const r=h.riding(),f=r?'stop':'run';if(f!==face){face=f;dash.innerHTML=r?STOP:RUN;dash.setAttribute('aria-label',r?'Handbrake':'Sprint')}if(r)armed=ran=false;else if(!pad&&armed){keys.sprint=1;if(hypot(joy.x,joy.y)>.3)ran=true;else if(ran)armed=ran=false,keys.sprint=0}dash.classList.toggle('on',!!(r?keys.hand:keys.sprint))}
 // ---- settings
 const pickQ=$('quality'),{want,auto,q}=stage
 for(const o of pickQ.options)if(o.value==='auto')o.textContent='Auto ('+auto[0].toUpperCase()+auto.slice(1)+')'
 pickQ.value=want;pickQ.onchange=()=>{h.save();localStorage.gfx=pickQ.value;sessionStorage['naini.again']='1';location.reload()}
 const hudMode=$('hudmode');hudMode.value=localStorage.hudmode||'full';document.body.dataset.hud=hudMode.value;hudMode.onchange=()=>{document.body.dataset.hud=localStorage.hudmode=hudMode.value}
 const size=$('hudsize'),grow=()=>$('hud')?.style.setProperty?.('--k',size.value);if(size){size.value=localStorage.hudsize||1;grow();size.oninput=()=>{localStorage.hudsize=size.value;grow()}}
 const big=$('bigtext');big.checked=localStorage.bigtext==='1';document.body.dataset.big=big.checked?'1':'';big.onchange=()=>{localStorage.bigtext=big.checked?'1':'0';document.body.dataset.big=big.checked?'1':''}
 $('wholeScreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
 let count=0,since=performance.now();const meter=$('fps'),box=$('showfps');box.checked=localStorage.fps==='1';meter.hidden=!box.checked;box.onchange=()=>{localStorage.fps=box.checked?'1':'0';meter.hidden=!box.checked}
 function tick(){count++;const t=performance.now();if(t-since>500){if(!meter.hidden){const c=stage.renderer.domElement;meter.textContent=Math.round(count*1000/(t-since))+' fps · '+q.label+' · '+c.width+'×'+c.height}count=0;since=t}}
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)h.desk(true)
 return {mouse,lock,poll,rumble,refresh,tick,zoom,cycle(){prefs.eyes=false;zoom(ZOOMS[(ZOOMS.findIndex(z=>z>prefs.zoom+.01)+3)%3])}}
}
