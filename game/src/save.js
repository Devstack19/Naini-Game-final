// Versioned local save. Add a migration for every change of shape, never edit old ones.
import {purse} from './wallet.js'
export const VERSION=10,KEY='naini.save'
export const LEADS=['ayaan','meera','kabir','arjun']
// What belongs to one person. Everything else in the save is the town's and stays put when the player changes hands.
export const OWN=['paise','health','items','unlocked','rating','active','player','ledger','diary','phone','rel','worn','home','ticket','bank','pending','bonds','gear','fleet','needs','skill','body','bag','kit','os','daily']
const phone=()=>({log:[],threads:{},photos:[],muted:false})
// What is kept at home: things put away, and furniture that was moved, by its name: [along the front, into the room, turned].
export const house=()=>({stash:{},set:{}})
// A bank balance, money on its way, how friendships came about, what is worn, vehicles hired or owned, and what was learned at work.
const means=()=>({bank:0,pending:[],bonds:{},gear:{},fleet:[],needs:{on:false,food:90,rest:90},skill:{}})
// The body beyond its health, what the pack is and what is marked in it, what is ready to hand, and how the telephone is set up.
const self=()=>({body:{},bag:{},kit:{},os:{},daily:{}})
// The ground, tremors on or off, plots of land, the post, and everything kept on the town's computers.
const town=()=>({land:null,tremors:false,plots:[],post:[],net:null,begun:[],dropped:[]})
export const personal=()=>({paise:0,health:100,items:{},unlocked:[],rating:{sum:0,count:0},active:null,player:null,ledger:[],diary:[],phone:phone(),rel:{},worn:0,home:house(),ticket:null,...means(),...self()})
export const fresh=()=>purse({save_version:VERSION,...personal(),who:'ayaan',people:{},rep:{town:0,districts:{}},done:[],day:1,hour:9,weather:'clear',found:[],vehicles:[],stock:{},folk:[],hurt:{},played:0,free:false,looks:{},deeds:[],serial:0,seen:[],record:{arrests:0,fines:0},patients:[],incident:null,met:{},credit:{},biz:null,lease:null,...town()})
const migrations={
 // 2: free roam, the people nearby and the police record
 1:s=>({...s,save_version:2,free:false,folk:[],record:{arrests:0,fines:0}}),
 // 3: exact paise with receipts, three people to play, vehicle condition and the phone. The old traveller becomes Ayaan.
 2:({money,...s})=>({...s,save_version:3,paise:Math.round(money*100),who:'ayaan',people:{},ledger:[],seen:[],serial:0,day:1,diary:[],phone:phone(),rel:{},stock:{},hurt:{},vehicles:(s.vehicles||[]).map((v,i)=>({...v,id:'v'+i}))}),
 // 4: homes with a trunk and movable furniture, clothes, and a bus ticket
 3:s=>{const own=o=>({...o,worn:0,home:house(),ticket:null});return {...own(s),save_version:4,people:Object.fromEntries(Object.entries(s.people||{}).map(([id,o])=>[id,own(o)]))}},
 // 5: who lies in the ward, an ambulance on its way, people met by chance, and what was done for the town
 4:s=>({...s,save_version:5,patients:[],incident:null,met:{},credit:{}}),
 // 6: the bank, friendships with a record, vehicles of one's own, a share in the cafe and a flat to let
 5:s=>({...s,...means(),save_version:6,biz:null,lease:null,people:Object.fromEntries(Object.entries(s.people||{}).map(([id,o])=>[id,{...o,...means()}]))}),
 // 7: the ground that changes, land that can be built on, parcels and the computers
 6:s=>({...s,...town(),save_version:7}),
 // 8: a fourth person to play, a body with more to it than health, a pack, things ready to hand and the telephone's own settings
 7:s=>({...s,...self(),begun:[],dropped:[],save_version:8,people:Object.fromEntries(Object.entries(s.people||{}).map(([id,o])=>[id,{...o,...self()}]))}),
 // 9: colours of clothes and hair, for each of the four
 8:s=>({...s,looks:{},save_version:9}),
 // 10: what the town has heard about each of them
 9:s=>({...s,deeds:[],save_version:10}),
}
export function parse(text){
 let s=JSON.parse(text)
 if(!s||!Number.isInteger(s.save_version))throw new Error('not a save')
 if(s.save_version>VERSION)throw new Error('save is from a newer version')
 while(s.save_version<VERSION)s=migrations[s.save_version](s)
 const base=fresh()
 s=purse({...base,...s,rep:{...base.rep,...s.rep},rating:{...base.rating,...s.rating},record:{...base.record,...s.record},phone:{...base.phone,...s.phone},home:{...base.home,...s.home}})
 if(!Number.isSafeInteger(s.paise)||s.paise<0||!Number.isFinite(s.hour)||!Array.isArray(s.done)||!LEADS.includes(s.who)||!s.looks||typeof s.looks!=='object'||!Array.isArray(s.deeds))throw new Error('damaged save')
 return s
}
const read=(storage,key)=>{const text=storage[key];if(!text)return null;try{return parse(text)}catch{return null}}
// The current save, or the last good one when it cannot be read. The unreadable text is kept either way.
export function load(storage,say=console.error){
 const text=storage[KEY]
 if(!text)return null
 try{return parse(text)}
 catch(e){
  storage[KEY+'.damaged']=text;const newer=/newer/.test(e.message);say('Save unreadable, kept as '+KEY+'.damaged: '+e.message)
  const back=newer?null:read(storage,KEY+'.backup');if(back)back.recovered=true;return back
 }
}
// The new text is read back before the previous one is let go, so an interrupted write never costs both.
export function store(storage,s,pack){
 try{
  const text=JSON.stringify(s,pack),old=storage[KEY];if(old&&old!==text&&read(storage,KEY))storage[KEY+'.backup']=old
  storage[KEY]=text;if(storage[KEY]!==text)throw new Error('storage did not keep it');return true
 }catch(e){console.error('Save failed: '+e.message);return false}
}
// Three slots kept by hand, apart from the automatic one.
export const SLOTS=[1,2,3]
export const slotKey=n=>KEY+'.slot'+n
export const peek=(storage,n)=>read(storage,slotKey(n))
export function keep(storage,n,s,pack){try{storage[slotKey(n)]=JSON.stringify(s,pack);return !!peek(storage,n)}catch(e){console.error('Slot failed: '+e.message);return false}}
// Hand the save over to somebody else: put the leaver's things away, take the newcomer's out.
export function swap(s,who,start){
 if(who===s.who||!LEADS.includes(who))return false
 const out={};for(const k of OWN)out[k]=s[k];s.people[s.who]=out
 const next=s.people[who]||{...personal(),...start};delete s.people[who];for(const k of OWN)s[k]=next[k]??personal()[k]
 s.who=who;return true
}
