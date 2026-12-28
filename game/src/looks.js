// Colours a person can choose for what they wear and for their hair. No graphics here: the figures read the answer.
import {WARDROBE} from './homes.js'
export const DYES=[['Soft black',0x0d0b0b],['Dark brown',0x2b1a11],['Chestnut',0x552a15],['Copper',0x97431b],['Honey',0xb07a35],['Ash blond',0xc2ab84],['Silver',0xb4b8bd],['Burgundy',0x5c1224],['Deep blue',0x1b3a72],['Lake teal',0x12686b]]
export const CLOTHS=[['Black',0x1b1c1f],['Charcoal',0x44484c],['Rice white',0xe4dfd2],['Sand',0xb59b6c],['Olive',0x59603a],['Deodar green',0x21473c],['Lake teal',0x23707a],['Navy',0x22335a],['Indigo',0x443f86],['Geru red',0x9c2f24],['Marigold',0xd58a1c],['Rose',0xb0486a]]
// Which parts of a figure's clothes take a colour: [slot, name].
const COAT=[[0,'Jacket'],[1,'Shirt'],[2,'Trousers']],TEE=[[0,'Top'],[2,'Trousers']],KURTA=[[0,'Kurta'],[1,'Shawl'],[2,'Trousers']],SHIRT=[[0,'Shirt'],[1,'Waistcoat and cap'],[2,'Trousers']]
export const partsOf=(id,suit=0)=>id==='meera'?KURTA:id==='kabir'?SHIRT:id==='ayaan'?(WARDROBE.ayaan[suit]?.[3]==='hero_coat'?COAT:TEE):suit?TEE:COAT
const colour=v=>Number.isInteger(v)&&v>=0&&v<=0xffffff?v:null
/** What a figure is drawn with: null as it was made, a number for the coat alone, or every part and the hair. */
export function wearOf(id,suit=0,look){
 const base=WARDROBE[id]?.[suit]?.[1]??null,own=look?.suits?.[suit],hair=colour(look?.hair);if(!own&&hair==null)return base
 const mine=[0,1,2].map(k=>colour(own?.[k]));if(hair==null&&mine.every(v=>v==null))return base
 return [mine[0]??base,mine[1],mine[2],hair]
}
// Small things over the clothes, for whoever owns them: [what it is in the pack, its name].
export const EXTRAS=[['shades','Sunglasses'],['watch','Wristwatch'],['cap','Cap'],['gloves','Gloves']]
/** What of those somebody has, and whether it is on. `o` holds that person's things. */
export const extrasOf=(o,worn=[])=>o?EXTRAS.filter(([k])=>(o.items?.[k]||0)>0).map(([k,name])=>({k,name,on:k==='shades'||k==='watch'?!!o.bag?.on?.[k]:worn.includes(k)})):[]
export const sameWear=(a,b)=>String(a)===String(b)
/** Changes one thing about how somebody looks. `v` null puts everything back. */
export function restyle(looks,id,v){
 if(v===null){delete looks[id];return looks}
 const L=looks[id]||={};if('suit'in v)L.worn=v.suit;if('hair'in v)v.hair==null?delete L.hair:L.hair=v.hair
 if('slot'in v){const s=(L.suits||={})[L.worn||0]||=[null,null,null];s[v.slot]=v.colour;if(s.every(c=>c==null))delete L.suits[L.worn||0];if(!Object.keys(L.suits).length)delete L.suits}
 return looks
}
