// Keys that can be changed, comfort and reading aids. Kept on the device, not in the save: they belong to the person, not the character.
export const ACTIONS=[['KeyW','Forward'],['KeyS','Back'],['KeyA','Left'],['KeyD','Right'],['ShiftLeft','Sprint'],['ControlLeft','Stroll'],['Space','Jump, handbrake'],['KeyE','Use, enter, leave'],['KeyR','Reload'],['KeyH','Horn'],['KeyP','Phone'],['KeyM','Map'],['KeyJ','Journal'],['KeyV','Through the eyes'],['KeyC','Camera distance'],['KeyI','Person'],['KeyL','Lamps or lock'],['Comma','Left indicator'],['Period','Right indicator'],['Backquote','Free the mouse'],['KeyN','Radio'],['AltLeft','Change person (hold)'],['KeyB','Pack'],['Tab','Things to hand (hold)'],['KeyG','Quick thing'],['KeyX','Put away'],['KeyF','Enter or leave a vehicle']]
const FIXED=/^(Escape|Enter|Digit\d|F\d+|Meta.*|Backspace)$/
export const keyName=c=>c.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift').replace('ControlLeft','Ctrl').replace('AltLeft','Left Alt').replace(/^Arrow/,'Arrow ').replace(/([a-z])([A-Z])/g,'$1 $2')
// `map` is action -> physical key, holding only what was changed. Two actions never share a key: they swap.
export function keymap(map={}){
 const ids=ACTIONS.map(a=>a[0]),at=id=>map[id]||id
 return {map,at,
  bind(id,code){if(!ids.includes(id)||FIXED.test(code))return false;const other=ids.find(k=>k!==id&&at(k)===code),old=at(id);if(other){if(old===other)delete map[other];else map[other]=old}if(code===id)delete map[id];else map[id]=code;return true},
  // A physical key becomes the action it is set to. A key whose own action moved away does nothing.
  read(code){const id=ids.find(k=>at(k)===code);return id||(ids.includes(code)?'':code)},
  reset(){for(const k of Object.keys(map))delete map[k]}}
}
const COMFORT=[['contrast','High contrast'],['calm','Less camera motion'],['noflash','No flashes of light'],['lefty','Swap the touch sides'],['safe','Colours that stay apart for colour-blind eyes'],['captions','Describe sounds in words'],['holdrun','Sprint stays on after one press'],['fastswap','Change person without the flight'],['needs','Hunger and tiredness']]
export function createSettings({$,storage,onchange=()=>{},needs}){
 const read=(k,d)=>{try{return JSON.parse(storage[k])??d}catch{return d}},keys=keymap(read('naini.keys',{})),opt=read('naini.comfort',null)||{calm:!!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches},vol={around:1,vehicles:1,radio:.6,...read('naini.volumes',{})};let waiting=null
 const keep=()=>{storage['naini.keys']=JSON.stringify(keys.map);storage['naini.comfort']=JSON.stringify(opt);storage['naini.volumes']=JSON.stringify(vol);apply()}
 function apply(){const d=document.body?.dataset;if(d){d.contrast=opt.contrast?'1':'';d.lefty=opt.lefty?'1':'';d.calm=opt.calm?'1':''}onchange(opt,vol)}
 function draw(){
  const b=$('bindings');if(!b)return
  b.innerHTML=ACTIONS.map(([id,name])=>'<button data-key="'+id+'"'+(waiting===id?' class="main"':'')+'><span>'+name+'</span><b>'+(waiting===id?'Press a key':keyName(keys.at(id)))+'</b></button>').join('')+'<button data-key="reset"><span>Put the keys back</span><b>↺</b></button>'
  $('comfort').innerHTML=COMFORT.map(([k,name])=>'<label><input type="checkbox" data-opt="'+k+'"'+((k==='needs'?needs?.():opt[k])?' checked':'')+'> '+name+'</label>').join('');$('vols').innerHTML=[['around','Town and weather'],['vehicles','Engines'],['radio','Radio']].map(([k,name])=>'<label>'+name+' <input type="range" min="0" max="1" step=".05" data-vol="'+k+'" value="'+vol[k]+'"></label>').join('')
 }
 if($('bindings')){
  $('bindings').onclick=e=>{const k=e.target.closest('button')?.dataset.key;if(!k)return;if(k==='reset'){keys.reset();waiting=null;keep()}else waiting=waiting===k?null:k;draw()}
  for(const id of ['comfort','vols'])$(id).onchange=$(id).oninput=e=>{const d=e.target.dataset;if(d.opt==='needs')needs?.(e.target.checked);else if(d.opt)opt[d.opt]=e.target.checked;else if(d.vol)vol[d.vol]=+e.target.value;keep()}
 }
 return {keys,opt,vol,draw,apply,keep,get waiting(){return waiting},
  // While a new key is awaited the next press is that key and nothing else.
  catch(code){if(!waiting)return false;if(code!=='Escape')keys.bind(waiting,code);waiting=null;keep();draw();return true}}
}
// Sounds put into words, for people who play without them.
export const CAPTION={horn:'A horn',crash:'A crash',gun:'A shot',thunder:'Thunder',door:'A door',splash:'Water',bell:'A temple bell',siren:'A siren',bark:'A dog barks'}
