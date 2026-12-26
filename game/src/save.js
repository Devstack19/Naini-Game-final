// Versioned local save. Add a migration for every change of shape, never edit old ones.
export const VERSION=1,KEY='naini.save'
export const fresh=()=>({save_version:VERSION,player:null,health:100,money:0,items:{},rep:{town:0,districts:{}},rating:{sum:0,count:0},done:[],unlocked:[],active:null,hour:9,weather:'clear',found:[],vehicles:[],played:0})
const migrations={
 // 1:save=>({...save,save_version:2}),
}
export function parse(text){
 let s=JSON.parse(text)
 if(!s||!Number.isInteger(s.save_version))throw new Error('not a save')
 if(s.save_version>VERSION)throw new Error('save is from a newer version')
 while(s.save_version<VERSION)s=migrations[s.save_version](s)
 const base=fresh()
 s={...base,...s,rep:{...base.rep,...s.rep},rating:{...base.rating,...s.rating}}
 if(!Number.isFinite(s.money)||s.money<0||!Number.isFinite(s.hour)||!Array.isArray(s.done))throw new Error('damaged save')
 return s
}
export function load(storage){
 const text=storage[KEY]
 if(!text)return null
 try{return parse(text)}
 catch(e){storage[KEY+'.damaged']=text;console.error('Save unreadable, kept as '+KEY+'.damaged: '+e.message);return null}
}
export function store(storage,s){
 try{storage[KEY]=JSON.stringify(s);return true}catch(e){console.error('Save failed: '+e.message);return false}
}
