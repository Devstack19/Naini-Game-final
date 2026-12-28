// What is carried and where it is kept. Rules only: weights, room, and moves that either happen whole or not at all.
// Things stay counted in S.items, as they always were. S.bag says which pack it is, what is marked and how the list is sorted.
const {min,max,round}=Math
export const PACKS={sling:{name:'Small sling bag',kg:5,l:9,price:450},day:{name:'Everyday backpack',kg:12,l:24,price:1400},travel:{name:'Travel backpack',kg:25,l:48,price:3200},trek:{name:'Trekking backpack',kg:40,l:70,price:6800}}
export const FIRST={ayaan:'day',meera:'sling',kabir:'day',arjun:'trek'}
export const KINDS={food:'Food',drink:'Drinks',tech:'Electronics',medic:'Medical',wear:'Clothing',paper:'Documents',tool:'Tools',gear:'Equipment',arms:'Weapons',ammo:'Ammunition',own:'Personal',job:'Mission items'}
// kg, litres, kind, then what it does. `m` is the model shown while it turns in the list and used in the hand.
const T={
 // things to eat: food, water, warmth, bites
 samosa:['Samosa',.09,.2,'food',{eat:'samosa',food:14,bites:4,m:'food_samosa',price:20}],balmithai:['Bal mithai',.12,.2,'food',{eat:'sweet',food:16,bites:3,m:'food_balmithai',price:40}],
 sandwich:['Grilled sandwich',.22,.4,'food',{eat:'sandwich',food:24,bites:5,m:'food_sandwich',price:120,wrap:1}],tiffin:['Rice and dal tiffin',.65,1,'food',{eat:'spoon',food:44,bites:6,m:'food_ricedal',price:140}],thali:['Leaf plate of puri and aloo',.4,.8,'food',{eat:'hands',food:36,bites:6,m:'food_puri',price:80}],
 apple:['Hill apple',.17,.2,'food',{eat:'sandwich',food:9,water:5,bites:4,m:'food_apple',price:15}],biscuits:['Packet of biscuits',.1,.3,'food',{eat:'samosa',food:12,bites:4,m:'food_biscuit',price:30,wrap:1}],
 tea:['Cup of tea',.22,.3,'drink',{drink:'cup',water:10,warm:1,bites:4,m:'cup_tea',price:20,hot:1}],coffee:['Cup of coffee',.24,.3,'drink',{drink:'cup',water:9,rest:7,warm:1,bites:4,m:'cup_coffee',price:60,hot:1}],water:['Bottle of water',1.03,1,'drink',{drink:'bottle',water:45,bites:4,m:'drink_water',price:20,cap:1}],juice:['Bottle of buransh juice',.36,.4,'drink',{drink:'bottle',water:22,food:4,bites:3,m:'drink_juice',price:50,cap:1}],
 soup:['Bowl of thukpa',.5,.8,'food',{eat:'spoon',food:34,water:14,warm:1,bites:6,m:'food_ricedal',price:90}],noodles:['Plate of noodles',.4,.8,'food',{eat:'spoon',food:32,bites:6,m:'food_ricedal',price:60}],momos:['Plate of momos',.35,.8,'food',{eat:'hands',food:32,bites:6,m:'food_puri',price:60}],corn:['Roast corn',.25,.4,'food',{eat:'sandwich',food:18,bites:5,m:'food_corn',price:40}],bun:['Bun with butter',.12,.4,'food',{eat:'sandwich',food:16,bites:4,m:'food_bun',price:30}],
 // things that work
 camera_:['Camera',.72,1.2,'tech',{hold:'camera',m:'life_camera'}],powerbank:['Power bank',.34,.3,'tech',{use:'charge',m:'life_powerbank',price:1100}],cable:['Charging cable',.05,.1,'tech',{m:'life_cable',price:200}],
 bandage:['Bandage roll',.06,.1,'medic',{use:'aid',m:'life_bandage',price:40}],toolroll:['Roll of tools',1.9,1.6,'tool',{hold:'wrench',m:'life_toolroll',price:650}],binoculars:['Binoculars',.62,1.1,'gear',{hold:'look',m:'life_binoculars',price:1800}],
 pistol:['Old service pistol',.95,.5,'arms',{hold:'pistol',m:'life_pistol'}],rifle:['Long rifle',3.6,6,'arms',{hold:'rifle',m:'life_rifle',price:14000}],lathi:['Bamboo staff',1.1,3,'arms',{hold:'staff',m:'life_lathi',price:180}],spray:['Chilli spray',.12,.1,'arms',{hold:'spray',m:'life_spray',price:240}],vest:['Padded vest',2.6,5,'wear',{wear:'vest',armour:60,m:'life_vest',price:3600}],
 rounds:['Pistol rounds',.012,.004,'ammo',{m:'life_rounds',price:12}],cartridges:['Rifle cartridges',.022,.008,'ammo',{m:'life_rounds',price:25}],
 shades:['Sunglasses',.03,.2,'wear',{wear:'shades',m:'life_shades',price:350}],watch:['Wristwatch',.07,.1,'wear',{wear:'watch',m:'life_watch',price:900}],helmet:['Motorcycle helmet',1.45,9,'wear',{wear:'helmet',m:'life_helmet',price:1600}],raincoat:['Raincoat',.5,1.5,'wear',{wear:'rain',m:'coat',price:700}],
 idcard:['Town identity card',.01,.01,'paper',{m:'life_card'}],licence:['Driving licence',.01,.01,'paper',{m:'life_card'}],
 housekey:['House keys',.05,.05,'own',{m:'life_keys'}],sparekey:['Spare house key',.02,.02,'own',{m:'life_keys'}],vehkeys:['Vehicle keys',.06,.05,'own',{m:'life_keys'}],
}
export const NEW=Object.fromEntries(Object.entries(T).map(([id,t])=>[id,t[0]]))
// What was in the game before: kg, litres, kind.
const OLD={umbrella:[.45,1,'gear',{hold:'umbrella'}],jacket:[.9,4,'wear'],bangles:[.1,.2,'own'],inland:[.01,.02,'paper'],stamps:[.01,.01,'paper'],camera:[.8,1.2,'job'],fogprint:[.05,.4,'own'],drawing:[.02,.1,'own'],popcorn:[.08,1,'food',{eat:'samosa',food:8,bites:5,m:'food_popcorn'}],bag:[6,30,'job'],room_key:[.06,.05,'own'],map:[.05,.1,'paper'],scooter_key:[.04,.05,'job'],milk:[9,22,'job'],bread:[5,26,'job'],parcel:[2.4,12,'job'],candle:[.2,.3,'own'],candle_set:[.7,1.4,'own'],sweetbox:[.5,1.2,'food',{eat:'sweet',food:22,bites:4,m:'food_balmithai'}],cap:[.08,.4,'wear',{wear:'cap',m:'life_cap'}],shawl:[.4,1.6,'wear'],postcards:[.05,.1,'paper'],trailbook:[.25,.3,'paper'],pahadi_salt:[.2,.2,'food'],plumcake:[.6,1.2,'food',{eat:'sweet',food:30,bites:5,m:'food_cake'}],torch:[.25,.3,'tool',{hold:'torch',m:'torch_life'}],towrope:[1.8,3,'tool'],bulbs:[.4,2,'job'],woodboat:[.3,.6,'own'],keyring:[.03,.03,'own'],muffler:[.2,.8,'wear'],gloves:[.09,.3,'wear',{wear:'gloves'}],corbett:[.3,.4,'paper'],lakemap:[.08,.2,'paper'],sweater:[.6,3,'wear'],socks:[.1,.3,'wear'],boots:[1.3,5,'wear'],laces:[.02,.03,'own'],rug:[2.2,9,'own'],gagar:[1.6,7,'own'],prayerflags:[.1,.3,'own'],stole:[.2,.7,'wear'],whistle:[.03,.03,'gear'],firstaid:[.7,1.4,'medic',{use:'aid',kit:1,m:'pack_medicine'}],beans:[10,16,'job'],chairs:[7,40,'job'],lanterns:[1.2,14,'job'],coilpart:[.4,.4,'job'],radio:[.5,.7,'job'],ropes:[4,9,'job'],negatives:[.6,1.2,'job'],prints:[1.4,6,'job'],projector:[4.5,16,'job'],coconut:[.6,1,'own'],buransh_bottle:[.75,.8,'drink',{drink:'bottle',water:20,food:5,bites:4,m:'drink_juice',cap:1}],peakcap:[.08,.4,'wear'],golfcap:[.08,.4,'wear'],earmuffs:[.06,.4,'wear'],snowglobe:[.4,.4,'own'],copper_cup:[.15,.3,'own'],chilli:[.1,.2,'food'],jambu:[.05,.1,'food'],badge_walk:[.01,.01,'own'],badge_lens:[.01,.01,'own'],badge_oar:[.01,.01,'own'],sheet:[.005,.02,'paper']}
// What each of the older things looks like when it is turned over in the pack.
const LOOK={umbrella:'umbrella',jacket:'coat',bangles:'keyrings',inland:'reams',stamps:'stamps',camera:'camera',fogprint:'print_3',drawing:'print_7',bag:'bag_duffel',room_key:'life_keys',map:'newspaper',scooter_key:'life_keys',milk:'crate_tomato',bread:'loaf',parcel:'parcels',candle:'candle_cone',candle_set:'candle_tapers',shawl:'shawl_fold',postcards:'photo_4',trailbook:'book_lux',pahadi_salt:'pouch_masala',towrope:'hose_rolls',bulbs:'pack_soap',woodboat:'boat_model',keyring:'keyrings',muffler:'shawl_fold',corbett:'book_lux',lakemap:'newspaper',floating:'candle_floats',swan:'candle_swirl',sweater:'sweater_fold',socks:'ball_yarn',boots:'slippers',laces:'ball_yarn',beads:'keyrings',prayerflags:'towel',stole:'shawl_fold',rug:'shawl_fold',gagar:'vase_paint',copper_cup:'tumbler',jambu:'pouch_masala',chilli:'pouch_masala',whistle:'keyrings',toytaxi:'boat_model',garland:'candle_floats',coconut:'food_apple',rope_postcard:'photo_7',minicabin:'box_walnut',snowglobe:'globe_snow',peakcap:'cap_wool',earmuffs:'cap_wool',dressphoto:'photo_9',golfcap:'cap_wool',beans:'sack_rajma',chairs:'chair_wood',lanterns:'candle_jar',coilpart:'battery',radio:'radio',ropes:'hose_rolls',negatives:'files_box',prints:'photo_2',projector:'camera',sheet:'reams',badge_walk:'trophy_b',badge_lens:'trophy_b',badge_oar:'trophy_b',card_set:'picture',gloves:'life_gloves',cable:'life_cable'}
// What a counter hands over ready to eat, and which of the things above it is in the hand.
const SERVED={club_tea:'tea',club_sandwich:'sandwich',club_soup:'soup',popcorn:'popcorn',samosa:'samosa',balmithai:'balmithai',biscuits:'biscuits',buransh:'juice',coffee:'coffee',momos:'momos',bunmaska:'bun',patty:'samosa',dalrice:'tiffin',thali2:'thali',plums:'apple',apples:'apple',peanuts:'popcorn',juice:'juice',hotchoc:'coffee',maggi:'noodles',applecake:'plumcake',pastry:'plumcake',puff:'samosa',veg_momo:'momos',thukpa:'soup',prasad:'balmithai',bhutta:'corn',ginger_tea:'tea',rusk:'tea',rope_tea:'tea',egg_maggi:'noodles',buransh_glass:'juice',sunrise_tea:'tea',bunomelette:'bun',limca:'juice',golf_tea:'tea'}
export const served=id=>SERVED[id]||null
export function thing(id,names){const q=thing_(id,names);if(!q.m)q.m=LOOK[id]||null;return q}
function thing_(id,names){const t=T[id],o=OLD[id];return t?{id,name:t[0],kg:t[1],l:t[2],kind:t[3],...t[4]}:o?{id,name:names?.[id]||id,kg:o[0],l:o[1],kind:o[2],...o[3]}:{id,name:names?.[id]||id,kg:.2,l:.4,kind:'own'}}
export const has=(S,id)=>(S.items[id]||0)>0
export const pack=S=>PACKS[S.bag.size||=FIRST[S.who]||'day']
const sum=(o,k)=>Object.entries(o||{}).reduce((n,[id,c])=>c>0?n+c*thing(id)[k]:n,0)
export const weight=o=>round(sum(o,'kg')*100)/100
export const volume=o=>round(sum(o,'l')*10)/10
// What is on the back and in the pockets, the pack itself included.
export const load=S=>weight(S.items)+weight(S.daily?.sack)+({sling:.4,day:.8,travel:1.4,trek:2.1}[S.bag.size||'day'])
// Places a thing can be put. A boot is roomy, a scooter has what fits under the seat.
export const HOLD={home:{name:'Trunk at home',kg:200,l:400},pantry:{name:'Kitchen shelf',kg:40,l:90,only:'food drink'},wardrobe:{name:'Wardrobe',kg:80,l:260,only:'wear'},car:{name:'Boot',kg:90,l:260},glove:{name:'Glove box',kg:3,l:6},scooter:{name:'Under the seat',kg:10,l:22},bike:{name:'Panniers',kg:4,l:8},trail:{name:'Panniers',kg:30,l:70}}
// Mission things always fit, and so does the last bit of an over-full pack only if it weighs next to nothing.
export function fits(S,id,n=1){const t=thing(id),p=pack(S);if(t.kind==='job')return '';if(weight(S.items)+t.kg*n>p.kg)return 'Too heavy for the '+p.name.toLowerCase();if(volume(S.items)+t.l*n>p.l)return 'No room in the '+p.name.toLowerCase();return ''}
export function put(o,id,n=1){o[id]=(o[id]||0)+n;if(o[id]<=0)delete o[id]}
// From one place to another. `to` is {box, kg, l, only}. Nothing is ever in two places or in none.
export function move(from,to,id,n=1){
 n=min(n,from[id]||0);if(!(n>0))return 'There is none';const t=thing(id);if(to.only&&!to.only.split(' ').includes(t.kind))return 'Not for here'
 if(to.kg!=null&&weight(to.box)+t.kg*n>to.kg+1e-9)return 'Too heavy';if(to.l!=null&&volume(to.box)+t.l*n>to.l+1e-9)return 'No room'
 put(from,id,-n);put(to.box,id,n);return ''
}
export const ORDER=[['kind','By kind'],['name','By name'],['weight','Heaviest first'],['new','As it was packed']]
// The rows of the list: one for every stack, marked things first.
export function rows(S,names,kind=''){
 const kinds=Object.keys(KINDS),out=[]
 Object.entries(S.items).forEach(([id,n],i)=>{if(!(n>0))return;const t=thing(id,names);if(kind&&t.kind!==kind)return;const cut=(S.bag.piles?.[id]||[]).filter(v=>v>0);let left=n;for(const c of cut)if(c<left){out.push({...t,n:c,i,pile:true});left-=c}out.push({...t,n:left,i})})
 const by=S.bag.sort||'kind',fav=S.bag.fav||{}
 return out.sort((a,b)=>(fav[b.id]?1:0)-(fav[a.id]?1:0)||(by==='name'?a.name<b.name?-1:1:by==='weight'?b.kg*b.n-a.kg*a.n:by==='new'?b.i-a.i:kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||(a.name<b.name?-1:1)))
}
export function split(S,id,n){const all=S.items[id]||0;if(!(n>0&&n<all))return false;const P=(S.bag.piles||={})[id]||=[];if(P.reduce((a,b)=>a+b,0)+n>=all)return false;P.push(n);return true}
export function join(S,id){if(S.bag.piles)delete S.bag.piles[id]}
// ---- what is ready to hand. Condition and rounds belong to the thing and to its owner.
export const SLOTS=[['none','Empty hands'],['pistol','Sidearm'],['rifle','Long weapon'],['calm','Non-lethal'],['torch','Torch'],['tool','Tools'],['medic','First aid'],['camera','Camera'],['food','Food and drink']]
export const ARMS={pistol:{mag:12,ammo:'rounds',harm:1,gap:.16,reload:1.25,range:70},rifle:{mag:5,ammo:'cartridges',harm:2.4,gap:.9,reload:2.1,range:140},spray:{mag:8,ammo:null,harm:0,gap:.5,reload:0,range:4},lathi:{mag:0,ammo:null,harm:.7,gap:.8,reload:0,range:1.9}}
export function kit(S){const k=S.kit;if(!k.cond){Object.assign(k,{hand:'none',quick:'torch',mag:{pistol:12,rifle:5,spray:8},cond:{}})}return k}
export const condition=(S,id)=>kit(S).cond[id]??1
export const wearOut=(S,id,n)=>{const k=kit(S);k.cond[id]=max(0,round((condition(S,id)-n)*1e4)/1e4)}
export function choices(S,names){
 const own=ids=>ids.filter(id=>has(S,id)),eat=Object.keys(S.items).filter(id=>has(S,id)&&(thing(id).eat||thing(id).drink))
 const L=[['none',null],['pistol',own(['pistol'])[0]],['rifle',own(['rifle'])[0]],['calm',own(['spray'])[0]],['calm',own(['lathi'])[0]],['torch',own(['torch'])[0]],['tool',own(['toolroll'])[0]],['medic',own(['firstaid','bandage'])[0]],['camera',own(['camera_'])[0]],['tool',own(['binoculars'])[0]],['food',eat.sort((a,b)=>(S.bag.fav?.[b]?1:0)-(S.bag.fav?.[a]?1:0))[0]]]
 return L.filter(([s,id])=>s==='none'||id).map(([slot,id])=>({slot,id:id||'none',name:id?thing(id,names).name:'Empty hands',thing:id?thing(id,names):null}))
}
// Rounds go from the pack into the weapon, never more than there are.
export function refill(S,id){const a=ARMS[id];if(!a?.ammo)return 0;const k=kit(S),n=min(a.mag-(k.mag[id]||0),S.items[a.ammo]||0);if(n<=0)return 0;k.mag[id]=(k.mag[id]||0)+n;put(S.items,a.ammo,-n);return n}
// What each person has from the first day. Given once, and never in place of something they own.
export const BEGIN={ayaan:{pistol:1,rounds:48,torch:1,housekey:1,idcard:1,water:1,watch:1},meera:{camera_:1,housekey:1,idcard:1,water:1,spray:1,powerbank:1,cable:1,pistol:1,rounds:24},kabir:{pistol:1,rounds:36,toolroll:1,housekey:1,idcard:1,licence:1,water:1},arjun:{pistol:1,rounds:24,camera_:1,binoculars:1,shades:1,watch:1,helmet:1,raincoat:1,water:2,powerbank:1,cable:1,housekey:1,idcard:1,licence:1}}
export function begin(S){if(S.bag.begun)return false;S.bag.begun=1;pack(S);for(const id in BEGIN[S.who]||{})if(!has(S,id))put(S.items,id,BEGIN[S.who][id]);kit(S);return true}
