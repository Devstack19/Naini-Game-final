// Pictures are too big for the save itself. Each is kept once, under a name made from what is in it, in a store of its own;
// the save holds the name. A picture stays inside the save until the store has it for certain, so nothing hangs on a write that failed.
const MARK='@img:',LONG=1500
export const isPicture=v=>typeof v==='string'&&v.length>LONG&&v.startsWith('data:image/')
export function nameOf(text){let a=2166136261,b=5381;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)+c)>>>0}return a.toString(36)+'-'+b.toString(36)+'-'+text.length.toString(36)}
// Every name mentioned in a saved text.
export const mentions=text=>(text||'').match(/@img:[0-9a-z-]+/g)?.map(m=>m.slice(MARK.length))||[]
export function createAlbum(store,{limit=48e6}={}){
 const have=new Map(),sure=new Set(),going=new Map();let size=0,full=false,open=false
 const ready=(async()=>{if(!store)return false;try{for(const [k,v] of await store.all()){have.set(k,v);sure.add(k);size+=v.length}open=true;return true}catch{return false}})()
 function put(text){
  const k=nameOf(text);if(sure.has(k)||going.has(k)||!open)return k;if(size+text.length>limit){full=true;return k}
  size+=text.length;have.set(k,text);going.set(k,store.put(k,text).then(()=>{sure.add(k)},()=>{full=true;size-=text.length;have.delete(k)}).then(()=>going.delete(k)));return k
 }
 // For JSON.stringify: the name if the store has the picture, the picture itself if it has not (yet).
 const pack=(key,v)=>{if(!isPicture(v)||!open)return v;const k=put(v);return sure.has(k)?MARK+k:v}
 function hydrate(o,depth=0){if(!o||typeof o!=='object'||depth>12)return o;for(const k in o){const v=o[k];if(typeof v==='string'){if(v.startsWith(MARK)){const t=have.get(v.slice(MARK.length));if(t)o[k]=t}}else if(v&&typeof v==='object')hydrate(v,depth+1)}return o}
 // Pictures no save speaks of any more are let go.
 async function tidy(texts){if(!open)return 0;const keep=new Set(texts.flatMap(mentions));let n=0;for(const k of [...sure])if(!keep.has(k)){try{await store.del(k);sure.delete(k);size-=have.get(k)?.length||0;have.delete(k);n++;full=false}catch{}}return n}
 return {ready,put,pack,hydrate,tidy,settled:()=>Promise.all([...going.values()]),get open(){return open},get room(){return open&&!full},get size(){return size},get count(){return sure.size}}
}
// The browser's own store.
export function pictures(db=globalThis.indexedDB,name='naini.pictures'){
 if(!db)return null
 const base=new Promise((yes,no)=>{let r;try{r=db.open(name,1)}catch(e){return no(e)}r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'))});base.catch(()=>{})
 const act=async(mode,run)=>{const d=await base;return new Promise((yes,no)=>{const t=d.transaction('p',mode),out=run(t.objectStore('p'));t.oncomplete=()=>yes(out);t.onerror=t.onabort=()=>no(t.error)})}
 return {put:(k,v)=>act('readwrite',s=>s.put(v,k)),del:k=>act('readwrite',s=>s.delete(k)),all:async()=>{const L=[];await act('readonly',s=>{s.openCursor().onsuccess=e=>{const c=e.target.result;if(c){L.push([c.key,c.value]);c.continue()}}});return L}}
}
