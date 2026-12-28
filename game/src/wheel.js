// A ring of choices held open with a key, a stick or a finger. Used for the four people and for what is in hand.
// Point at a piece and let go to take it. Letting go in the middle, or Escape, leaves things as they are.
const {atan2,PI,sin,cos,hypot,min}=Math
export function createWheel({$,tone=()=>{}}){
 const box=$('wheel');let spec=null,at=-1,x=0,y=0,moved=false
 const arc=(a,b,r0,r1)=>{const p=(a,r)=>(sin(a)*r).toFixed(2)+' '+(-cos(a)*r).toFixed(2),big=b-a>PI?1:0;return 'M'+p(a,r1)+'A'+r1+' '+r1+' 0 '+big+' 1 '+p(b,r1)+'L'+p(b,r0)+'A'+r0+' '+r0+' 0 '+big+' 0 '+p(a,r0)+'Z'}
 function draw(){
  if(!spec||!box?.classList)return;const n=spec.items.length,w=PI*2/n,it=spec.items[at]||spec.items[spec.here]||null
  box.hidden=false;box.className=spec.kind
  box.innerHTML='<div class="ring"><svg viewBox="-100 -100 200 200" aria-hidden="true">'+spec.items.map((o,i)=>'<path class="'+(i===at?'on ':'')+(o.off?'off ':'')+(i===spec.here?'here':'')+'" d="'+arc(i*w-w/2+.02,i*w+w/2-.02,56,98)+'"/>').join('')+'</svg>'+
   spec.items.map((o,i)=>'<button data-i="'+i+'" class="'+(i===at?'on ':'')+(o.off?'off':'')+'" style="left:'+(50+sin(i*w)*38.5).toFixed(2)+'%;top:'+(50-cos(i*w)*38.5).toFixed(2)+'%">'+o.icon+'<span>'+o.name+'</span></button>').join('')+
   '<div class="hub">'+(it?spec.detail(it):'')+'</div></div><div class="hint">'+(spec.hint||'')+'</div>'
 }
 function choose(i){if(i===at)return;at=i;if(i>=0)tone(620+i*40,.02,900);draw()}
 const aim=(u,v,dead=.3)=>{const l=hypot(u,v);if(l<dead)return;const n=spec.items.length;moved=true;choose(((Math.round(atan2(u,-v)/(PI*2/n))%n)+n)%n)}
 if(box?.addEventListener){
  box.addEventListener('pointermove',e=>{if(!spec||document.pointerLockElement)return;const r=box.getBoundingClientRect(),s=min(r.width,r.height)/2;aim((e.clientX-r.left-r.width/2)/s,(e.clientY-r.top-r.height/2)/s)})
  box.addEventListener('pointerup',e=>{if(!spec||!spec.sticky)return;const b=e.target.closest?.('button');if(b){choose(+b.dataset.i);moved=true}close(!!b)})
 }
 function open(s,sticky=false){spec={...s,sticky};at=-1;x=y=0;moved=false;draw()}
 function close(take=true){if(!spec)return;const s=spec,o=s.items[at];spec=null;if(box?.classList){box.hidden=true;box.innerHTML=''}if(take&&o&&moved)s.pick(o)}
 return {open,close,aim,draw,get on(){return !!spec},get kind(){return spec?.kind},get at(){return at},
  // The mouse is captured during play, so its movements push a pointer about inside the ring.
  push(dx,dy){x+=dx;y+=dy;const l=hypot(x,y);if(l>90){x*=90/l;y*=90/l}aim(x/90,y/90)},
  quick(){const o=spec?.items[at<0?spec.here:at];if(o&&spec.quick){spec.quick(o);draw()}},
  step(d){const n=spec.items.length;moved=true;choose(((at<0?spec.here??0:at)+d+n)%n)},
  number(i){if(!spec?.items[i])return false;moved=true;choose(i);close(true);return true}}
}
