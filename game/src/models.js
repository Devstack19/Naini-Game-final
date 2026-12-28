// Every vehicle a person can sit in: what it is called, how big it is, what it costs and what can be done to it. No graphics.
import {SPECS} from './drive.js'
const {round,min,max}=Math
export const TWO=new Set(['scooter','bike','trail','racer','cruiser'])
export const TITLE={ev:'Electric saloon',taxi:'Hill taxi',suv:'Hill car',sedan:'Saloon',scooter:'Scooter',bike:'Motorcycle',trail:'Adventure motorcycle',pickup:'Pickup',erick:'E-rickshaw',police:'Patrol car',bus:'Bus',
 ridge:'Ridge 4x4',naina:'Naina hatchback',himadri:'Himadri seven-seater',kingfisher:'Kingfisher GT',racer:'Garuda racer',cruiser:'Deodar cruiser'}
export const HALF={suv:[.915,2],taxi:[.85,1.85],sedan:[.89,2.05],bike:[.38,1.03],trail:[.42,1.06],scooter:[.36,.92],bus:[1.18,4.2],police:[.915,2.05],erick:[.54,1.3],pickup:[.77,1.94],ev:[.89,2.05],
 ridge:[1,2.18],naina:[.885,1.9],himadri:[.97,2.37],kingfisher:[.945,2.18],racer:[.36,1.04],cruiser:[.44,1.2]}
// The way each one pulls, stops and holds. What is not listed drives like the plain car or the plain motorcycle.
const like=(kind,o)=>({...SPECS[kind],...o})
Object.assign(SPECS,{
 scooter:like('bike',{m:195,front:.64,rear:.60,power:11.5e3,pull:5.2,brake:7.6,steer:.68,rate:4.8,mu:1,drag:.44}),
 trail:like('bike',{m:285,power:25e3,mu:1.09,drag:.42,w:9.8}),
 suv:like('car',{m:1180,power:72e3,mu:1.10,drag:.62,w:8.2}),
 ev:like('car',{m:1190,power:82e3,pull:7,drag:.60,hcg:.44}),
 ridge:like('car',{m:1650,front:1.23,rear:1.21,track:.78,power:104e3,pull:6.1,brake:9.6,mu:1.13,drag:1.0,hcg:.62,w:7.8,drive:'all'}),
 naina:like('car',{m:980,front:1.225,rear:1.225,power:80e3,pull:6.9,mu:1.13,drag:.55,w:9.6,steer:.76,rate:3.9}),
 himadri:like('car',{m:1890,front:1.44,rear:1.42,track:.80,power:138e3,pull:6.2,brake:9.8,drag:1.1,hcg:.58,w:7.8,circles:[-1.42,0,1.42],r:.95}),
 kingfisher:like('car',{m:1390,front:1.31,rear:1.27,track:.78,power:186e3,pull:8.2,brake:11.8,mu:1.24,drag:.92,hcg:.42,w:10.6,rate:4,drive:'all'}),
 racer:like('bike',{m:245,power:54e3,pull:8.4,brake:9.6,mu:1.15,drag:.50}),
 cruiser:like('bike',{m:340,front:.90,rear:.74,power:40e3,pull:6,brake:8,steer:.54,rate:3.6,drag:.58,w:9.6,circles:[-.78,0,.82]})
})
export const specOf=(model,bike)=>SPECS[model]?model:bike?'bike':'car'
// `made` is where the thing is sold: the garage keeps the older six, the showroom has them all.
export const LOT=[
 {id:'scooter',model:'scooter',name:'Scooter',color:0x2f5f86,rent:250,buy:38000,text:'Goes where the cars cannot. Room for a bag under the seat.'},
 {id:'bike',model:'bike',name:'Motorcycle',color:0x7a1f1c,rent:350,buy:52000,text:'One big cylinder and a sound people turn round for.'},
 {id:'trail',model:'trail',name:'Adventure motorcycle',color:0xb4551f,rent:600,buy:96000,text:'Two metal boxes, long legs. It likes a road that has washed away.'},
 {id:'sedan',model:'sedan',name:'Saloon',color:0x656c7d,rent:900,buy:160000,text:'Quiet, thrifty and easy to park by the lake.'},
 {id:'suv',model:'suv',name:'Hill car',color:0x33566f,rent:1200,buy:220000,text:'Sits high and pulls well on a steep start.'},
 {id:'ev',model:'ev',name:'Electric saloon',color:0xdfe6e4,rent:1000,buy:190000,text:'Charges itself a little on every way down.'},
 {id:'naina',model:'naina',name:'Naina hatchback',color:0xa3231c,rent:950,buy:185000,fresh:true,text:'Small, light and quick to turn. The one for hairpins.'},
 {id:'ridge',model:'ridge',name:'Ridge 4x4',color:0x4c5a34,rent:1800,buy:340000,fresh:true,text:'All four wheels pull. Roof rack, winch bumper, spare on the back.'},
 {id:'himadri',model:'himadri',name:'Himadri seven-seater',color:0x1d2c40,rent:2000,buy:420000,fresh:true,text:'Three rows and a long bonnet. Everybody comes along.'},
 {id:'kingfisher',model:'kingfisher',name:'Kingfisher GT',color:0x12627e,rent:4500,buy:980000,fresh:true,text:'Low, wide and very fast. Mind the speed bumps.'},
 {id:'cruiser',model:'cruiser',name:'Deodar cruiser',color:0x4a0f14,rent:800,buy:140000,fresh:true,text:'Leather bags, wide bars, feet forward. No hurry at all.'},
 {id:'racer',model:'racer',name:'Garuda racer',color:0xa8161a,rent:1100,buy:175000,fresh:true,text:'Weighs nothing and leaps. Keep it upright in the wet.'}
]
export const soldAt=kind=>kind==='showroom'?LOT:LOT.filter(l=>!l.fresh)
/** What the numbers on the card say, 0 to 1. They come from the same figures the vehicle drives with. */
export function card(model,c={}){
 const S=SPECS[specOf(model,TWO.has(model))],k=1+tuned(c)*.08,top=min(S.track?61:50,Math.cbrt(S.power*k/S.drag)),q=S.power*k/S.m
 return {top:round(top*3.6),speed:min(1,top/62),pull:min(1,(min(S.pull*k,9.5)*.6+min(q,240)/240*4)/9.2),grip:min(1,(S.mu*(c.hill?1.06:1)-.8)/.55),brakes:min(1,S.brake*(c.stop?1.14:1)/14),weight:S.m}
}
// ---- what the workshop can do
export const tuned=c=>min(3,max(0,+c.tune||0))
export const PAINTS=[['Lake blue',0x2f5f86],['Post-box red',0x9d2f2b],['Deodar green',0x27503c],['Cloud white',0xe9e7de],['Slate',0x4a5057],['Marigold',0xd8912c],['Midnight',0x10192b],['Oak black',0x16171a],['Rhododendron',0x9a1f4b],['Kingfisher',0x0e7f8f],['Silver mist',0xa9afb3],['Copper',0x9a4d22],['Sand',0xb8a377],['Plum',0x43244f]]
export const FINISH=[['Gloss',0],['Metallic',1],['Matt',2]]
export const TINT=[['Clear',0],['Smoked',1],['Dark',2]]
export const WORK={paint:2400,finish:1800,tint:900,hill:3200,stop:3800,tune:[4500,9500,18000]}
