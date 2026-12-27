// The week and what happens in it. Day 1 is a Monday. Pure rules, shared by the streets, the events and the phone.
export const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export const weekday=day=>DAYS[day%7]
export const EVENTS=[
 {id:'nets',name:'Morning football on The Flats',days:[1,2,3,4,5,6,0],from:6.5,to:9,at:[-955,-1195],crowd:14,draw:.25},
 {id:'cleanup',name:'Lakeside clean-up',days:[2],from:7,to:10.5,at:[-157,-655],crowd:30,draw:.35,line:'Clean-up at Lake View bend this morning. Sacks and gloves are provided.'},
 {id:'photos',name:'Lake photograph exhibition',days:[3,4],from:11,to:18,at:[-985,-1225],crowd:26,draw:.5,line:'Photographs of the lake on show at The Flats. Bring one of your own.'},
 {id:'concert',name:'Evening of hill songs',days:[5],from:17,to:21,at:[-950,-1235],crowd:36,draw:1.1,line:'Hill songs on The Flats from five. Come early, it fills up.'},
 {id:'fair',name:'Weekend fair',days:[6,0],from:12,to:21.5,at:[-955,-1240],crowd:44,draw:1.4,line:'The fair is on The Flats today. The ring stall has the good prizes.'},
]
export const calm=weather=>!['rain','storm','snow'].includes(weather)
export const happening=(day,hour,weather='clear')=>EVENTS.filter(e=>e.days.includes(day%7)&&hour>=e.from&&hour<e.to&&calm(weather))
// The next few events from now, for the phone.
export function ahead(day,hour,n=4){const out=[];for(let d=day;d<day+8&&out.length<n;d++)for(const e of EVENTS)if(e.id!=='nets'&&e.days.includes(d%7)&&(d>day||hour<e.to)&&out.length<n)out.push({...e,day:d});return out}
// How busy a street is by the hour, by what kind of street it is: 1 is ordinary.
export function bustle(kind,hour,day){
 const h=hour,end=day%7===6||day%7===0?1.2:1
 if(kind==='lake')return end*(h>=6&&h<9?1.35:h>=17&&h<21?1.5:h>=12&&h<17?1.2:1)
 if(kind==='market')return end*(h>=9&&h<12?1.4:h>=17&&h<20?1.25:h<9?.6:1)
 return h>=13.5&&h<15&&day%7?1.2:1
}
// Where a townsperson is at an hour: `list` is [[from hour, place or null], ...] in order. Before the first entry it is still last night.
export function whereabouts(list,hour){let at=list[list.length-1][1];for(const [h,p] of list)if(hour>=h)at=p;return at}
