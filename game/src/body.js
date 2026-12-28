// The body: what it can do today, what it needs, what hurts, and how it slowly changes. Rules only, no graphics and no clock of its own.
// Food, rest and the switch for the realistic setting live in S.needs, as before. Everything else is in S.body.
const {min,max,abs,round,exp}=Math,clip=(v,a=0,b=100)=>v<a?a:v>b?b:v
// Where each person starts: strength, fitness, swimming, driving.
export const BUILD={ayaan:[40,44,38,36],meera:[36,55,46,40],kabir:[64,48,30,74],arjun:[68,80,58,60]}
export const PARTS={leg:{name:'Leg',says:'Sprained ankle'},arm:{name:'Arm',says:'Bruised arm'},head:{name:'Head',says:'Knock on the head'},rib:{name:'Ribs',says:'Bruised ribs'}}
export function body(S){
 const b=S.body;if(b.strength==null){const [s,f,w,d]=BUILD[S.who]||BUILD.ayaan;Object.assign(b,{strength:s,fitness:f,swim:w,drive:d,water:90,stress:18,clean:92,temp:36.8,armour:0,stamina:100,hurts:{},walked:0,ran:0,swam:0,rowed:0,climbed:0,drove:0,trained:{day:0,n:0}})}
 return b
}
export const real=S=>!!S.needs.on
// How far from the start: a body that is worked grows broader and stands straighter, slowly.
export const shape=S=>{const b=body(S),[s,f]=BUILD[S.who]||BUILD.ayaan;return {bulk:clip((b.strength-s)/40,-.4,1),lean:clip((b.fitness-f)/40,-.6,1)}}
// Every kind of work trains something. A day only teaches so much, and the last points are the slowest.
const TRAIN={gym:{strength:1.1,fitness:.25},run:{fitness:.55},walk:{fitness:.06},climb:{fitness:.5,strength:.12},swim:{fitness:.4,swim:1.2,strength:.15},row:{strength:.35,fitness:.35},carry:{strength:.35},labour:{strength:.7,fitness:.2},drive:{drive:.9},cycle:{fitness:.6}}
export function train(S,kind,amount=1){
 const b=body(S),t=TRAIN[kind];if(!t||!(amount>0))return {};if(b.trained.day!==S.day)b.trained={day:S.day,n:0}
 const left=max(0,1-b.trained.n/6),out={};b.trained.n+=amount*left
 for(const k in t){const was=b[k];b[k]=min(100,b[k]+t[k]*amount*left*max(.06,1-b[k]/104));out[k]=b[k]-was}return out
}
// ---- time. `hours` of town time; metres covered on foot, uphill, in the water, at the oars; what is worn and the weather.
export function live(S,hours,x={}){
 const b=body(S),n=S.needs,k=real(S)?1:.4,floor=real(S)?0:35,work=(x.run||0)/900+(x.climb||0)/90+(x.swim||0)/260+(x.row||0)/500+(x.walk||0)/5000
 const down=(v,d)=>v<=floor?v:max(floor,v-d*k)
 // Food and rest keep their old pace on the realistic setting; the gentle setting only lets them sag.
 if(!real(S)){n.food=down(n.food,hours*4);n.rest=down(n.rest,hours*3)}
 n.food=down(n.food,work*2.2);n.rest=down(n.rest,work*1.8);b.water=down(b.water,hours*(x.hot?7:4.6)+work*3.4)
 b.clean=max(real(S)?0:30,b.clean-(hours*1.1+work*3+(x.mud||0)*hours*6)*k);if(x.swim)b.clean=min(100,b.clean+x.swim*.12)
 b.stress=clip(b.stress-hours*(x.calm?9:2.4)+(x.fright||0));
 // Air on skin: rain and snow take heat, wool and walls give it back, moving helps.
 const air=x.inside?21:x.weather==='snow'?-2:x.weather==='storm'?8:x.weather==='rain'?11:x.night?7:15,chill=(20-air)/20*(x.soaked?1.7:1)*max(.12,1-(x.warm||0)*.34),want=36.9-max(0,chill-.55)*(real(S)?2.6:1)+min(.7,work*6);b.temp+=(want-b.temp)*(1-exp(-hours*1.6))
 b.walked+=x.walk||0;b.ran+=x.run||0;b.swam+=x.swim||0;b.rowed+=x.row||0;b.climbed+=x.climb||0;b.drove+=x.drive||0
 if(x.run)train(S,'run',x.run/1200);if(x.walk)train(S,'walk',x.walk/1500);if(x.climb)train(S,'climb',x.climb/60);if(x.swim)train(S,'swim',x.swim/180);if(x.row)train(S,'row',x.row/300);if(x.drive)train(S,'drive',x.drive/9000);if(x.load>8&&x.walk)train(S,'carry',x.walk/900)
 // What hurts mends by itself in a day or two, faster in bed.
 for(const p in b.hurts){b.hurts[p]-=hours*(x.asleep?7:1.6);if(b.hurts[p]<=0)delete b.hurts[p]}
 return b
}
// A knock lands somewhere. Falls find the legs, crashes the ribs and head.
export function knock(S,amount,how,luck=Math.random){
 const b=body(S);let n=amount;if(b.armour>0&&how!=='fall'){const soak=min(b.armour,n*.6);b.armour-=soak;n-=soak}
 b.stress=clip(b.stress+n*.35);if(amount>=14){const t=how==='fall'?['leg','leg','arm']:how==='crash'?['rib','head','arm','leg']:['arm','rib'],p=t[min(t.length-1,luck()*t.length|0)];b.hurts[p]=min(100,(b.hurts[p]||0)+amount*1.3)}
 return n
}
export function firstAid(S,k=45){const b=body(S),worst=Object.keys(b.hurts).sort((a,c)=>b.hurts[c]-b.hurts[a])[0];if(worst){b.hurts[worst]-=k;if(b.hurts[worst]<=0)delete b.hurts[worst]}b.stress=clip(b.stress-6);return worst||null}
export const slept=(S,hours)=>{const b=body(S);b.stress=clip(b.stress-hours*9);live(S,hours,{inside:true,asleep:true});S.needs.rest=min(100,S.needs.rest+hours*14);b.stamina=100}
export const washed=S=>{body(S).clean=100}
export const drank=(S,n)=>{const b=body(S);b.water=min(100,b.water+n)}
export const cured=S=>{const b=body(S);b.hurts={};b.temp=36.8;b.stress=min(b.stress,20)}
// ---- what it comes to. `load` is kilograms carried against `room`, what the pack is made for; `slope` is rise over run.
export function able(S,{load=0,slope=0}={}){
 const b=body(S),n=S.needs,R=real(S),weak=R?min(1,min(n.food,n.rest,b.water)/28):1,cold=R?clip((36-b.temp)*.5,0,1):0,leg=(b.hurts.leg||0)/100,rib=(b.hurts.rib||0)/100
 const easy=8+b.strength*.14,over=max(0,load-easy)/easy,fit=b.fitness/100
 const top=max(.45,(1-leg*.42)*(.72+.28*weak)*(1-min(.34,over*.22))*(1-cold*.15)*(slope>.08?1-min(.28,slope*.5)*(1.15-fit):1))
 return {walk:max(.5,top),sprint:max(.4,top*(.93+.12*fit)),
  tire:(1.38-.72*fit)*(1+over*.9+load*.008)*(1+max(0,slope)*2.2)*(1.6-.6*weak)*(1+rib*.6),rest:(.72+.5*fit)*(.55+.45*weak)*(1-rib*.3),jump:max(.55,1-over*.35-leg*.4),limp:leg>.12?min(1,leg*1.4):0,
  bow:min(1,load/(easy*2.4)),swim:1.45-.75*b.swim/100,grip:.96+.08*b.drive/100,shaky:clip((b.stress-60)/40,0,1),breathless:weak<.5}
}
export const easyLoad=S=>8+body(S).strength*.14
export const mostLoad=S=>18+body(S).strength*.34
// What is worth saying, worst first. Nothing at all most of the time.
export function complaints(S){
 const b=body(S),n=S.needs,o=[];for(const p in b.hurts)if(b.hurts[p]>12)o.push({id:p,k:b.hurts[p],text:PARTS[p].says})
 if(real(S)){for(const [id,v,t,u] of [['food',n.food,'Hungry','Very hungry'],['water',b.water,'Thirsty','Very thirsty'],['rest',n.rest,'Tired','Worn out'],['clean',b.clean,'Could do with a wash','Could do with a wash']])if(v<30)o.push({id,k:100-v,text:v<14?u:t});if(b.temp<35.9)o.push({id:'cold',k:90,text:b.temp<35.2?'Shivering':'Cold'})}
 if(b.stress>70)o.push({id:'stress',k:b.stress,text:'On edge'})
 return o.sort((a,c)=>c.k-a.k)
}
export const word=v=>v>84?'excellent':v>64?'good':v>44?'fair':v>24?'low':'poor'
export const summary=(S,health,stamina)=>{const b=body(S);return {health:round(health??S.health),stamina:round(stamina??b.stamina),strength:round(b.strength),fitness:round(b.fitness),food:round(S.needs.food),water:round(b.water),rest:round(S.needs.rest),clean:round(b.clean),stress:round(b.stress),armour:round(b.armour),temp:+b.temp.toFixed(1),drive:round(b.drive),swim:round(b.swim)}}
