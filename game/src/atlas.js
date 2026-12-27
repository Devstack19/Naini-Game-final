// Finding things on the map: one list of everything with a name, searched by what is typed, nearest first among equals.
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'')
export function rank(list,text,from){
 const q=fold(text).trim(),words=q.split(/\s+/).filter(Boolean);const far=o=>Math.hypot(o.x-from.x,o.z-from.z)
 return list.map(o=>{const n=fold(o.name),t=fold(o.kind+' '+(o.tags||''));let s=0;if(!q)s=o.pin?3:0;else{if(n===q)s=9;else if(n.startsWith(q))s=7;else if(words.every(w=>n.split(' ').some(k=>k.startsWith(w))))s=6;else if(words.every(w=>n.includes(w)))s=5;else if(words.every(w=>n.includes(w)||t.includes(w)))s=3}return {...o,s,far:far(o)}}).filter(o=>q?o.s>0:true).sort((a,b)=>b.s-a.s||a.far-b.far)
}
export const minutes=(m,how)=>Math.max(1,Math.round(m/({car:6.2,bike:7,foot:1.55}[how]||1.55)/60))
export function createAtlas({$,places,shops,extra,S,from,net,clock,go,esc}){
 function all(){
  const pins=S.marks||[],out=[...pins.map(p=>({...p,kind:'Saved place',pin:true})),...shops().map(p=>({name:p.name,kind:({cafe:'Cafe',garage:'Workshop',hotel:'Hotel',hospital:'Hospital',school:'School',cinema:'Cinema'}[p.layout||p.kind]||'Shop'),tags:(p.items||[]).map(i=>i.name).join(' ')+' '+p.kind,x:p.room.door[0],z:p.room.door[1],opens:p.opens,closes:p.closes})),...extra(),...places.map(([name,x,z])=>({name,x,z,kind:'Place'}))]
  const seen=new Set();return out.filter(o=>{const k=o.name+Math.round(o.x/30)+','+Math.round(o.z/30);if(seen.has(k))return false;seen.add(k);return true})
 }
 const open=o=>o.opens==null?'':o.closes-o.opens>=24?'Open day and night':(S.hour>=o.opens&&S.hour<o.closes?'Open until '+clock(o.closes):'Closed, opens '+clock(o.opens))
 const find=text=>rank(all(),text,from()).slice(0,8)
 let hits=[]
 function draw(){const text=$('seek').value;hits=find(text);$('found').innerHTML=hits.map((o,i)=>'<button data-i="'+i+'"><b>'+(o.pin?'★ ':'')+esc(o.name)+'</b><span>'+esc([o.kind,Math.round(o.far)+' m',open(o)].filter(Boolean).join(' · '))+'</span></button>').join('')||'<p>Nothing here has that name.</p>'}
 // How long it takes, by road for a vehicle and on foot, and why not when there is no way.
 function trip(to){const a=from(),out=[];for(const [how,name] of [['foot','On foot'],['car','By car']]){const r=net()?.route(a,to,how);out.push(r?name+' '+minutes(r.length,how)+' min':name+': no way through')}return out.join(' · ')}
 const pinned=q=>(S.marks||[]).findIndex(p=>Math.hypot(p.x-q.x,p.z-q.z)<12)
 function pin(q,name){S.marks??=[];const i=pinned(q);if(i>=0){S.marks.splice(i,1);return false}S.marks.push({name:name.slice(0,40),x:Math.round(q.x),z:Math.round(q.z)});if(S.marks.length>20)S.marks.shift();return true}
 if($('seek')){$('seek').oninput=$('seek').onfocus=draw;$('seek').onkeydown=e=>{e.stopPropagation?.();if(e.key==='Enter'&&hits[0]){go(hits[0]);$('seek').blur()}if(e.key==='Escape')$('seek').blur()};$('seek').onkeyup=e=>e.stopPropagation?.();$('found').onclick=e=>{const o=hits[+e.target.closest('button')?.dataset.i];if(o){go(o);$('found').innerHTML=''}}}
 return {all,find,trip,pin,pinned,draw,clear(){if($('found')){$('found').innerHTML='';$('seek').value=''}}}
}
