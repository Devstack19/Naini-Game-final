// The condition of a vehicle: what is in the tank, what is worn, and what that does to the drive. No graphics.
const {max,min,abs,round}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x))
// Tank in millilitres, so a litre is never lost to rounding. `idle` and `each` are ml a second and ml per kilojoule at the wheels.
export const TANKS={
 taxi:{cap:40000,fuel:'petrol',idle:.17,each:.10},suv:{cap:45000,fuel:'diesel',idle:.18,each:.085},sedan:{cap:42000,fuel:'petrol',idle:.17,each:.10},police:{cap:42000,fuel:'petrol',idle:.17,each:.10},
 ev:{cap:36000,fuel:'battery',idle:.03,each:.075,back:.62},
 pickup:{cap:45000,fuel:'diesel',idle:.2,each:.09},erick:{cap:30000,fuel:'battery',idle:.02,each:.08},bus:{cap:160000,fuel:'diesel',idle:.5,each:.08},trail:{cap:21000,fuel:'petrol',idle:.06,each:.092},bike:{cap:13000,fuel:'petrol',idle:.05,each:.095},ridge:{cap:62000,fuel:'diesel',idle:.2,each:.09},naina:{cap:37000,fuel:'petrol',idle:.15,each:.092},himadri:{cap:58000,fuel:'diesel',idle:.21,each:.084},kingfisher:{cap:55000,fuel:'petrol',idle:.26,each:.112},racer:{cap:17000,fuel:'petrol',idle:.07,each:.098},cruiser:{cap:16000,fuel:'petrol',idle:.07,each:.095},
 scooter:{cap:5300,fuel:'petrol',idle:.04,each:.09}
}
// The clock runs sixty times faster than the road, so a tank empties faster too: about fifty kilometres to a full one.
export const PACE=9
export const PRICE={petrol:10000,diesel:9200,battery:2400} // paise a litre, fictional
export const PARTS=[
 {id:'oil',name:'Engine oil',good:'Clean, on the upper mark',low:'Dark and below the lower mark',cost:900,act:'Top up the oil'},
 {id:'coolant',name:'Coolant',good:'Bottle full to the line',low:'Bottle nearly dry, she will run hot',cost:350,act:'Fill the coolant'},
 {id:'battery',name:'Battery',good:'Terminals clean, 12.6 V',low:'White crust on the terminals, 11.8 V',cost:250,act:'Clean the terminals'},
 {id:'belt',name:'Drive belt',good:'Tight, no cracks',low:'Glazed and slipping',cost:650,act:'Fit a new belt'},
 {id:'washer',name:'Washer bottle',good:'Full',low:'Empty',cost:40,act:'Fill the washer bottle'},
 {id:'tyres',name:'Tyres',good:'Good tread, 33 psi',low:'Shoulders worn, 24 psi',cost:1800,act:'Swap the worn pair'}
]
// An electric car has no oil to change and no belt to slip.
const NONE={ev:['oil','belt'],erick:['oil','belt','washer']}
export const partsOf=model=>PARTS.filter(p=>!NONE[model]?.includes(p.id)).map(p=>model==='ev'&&p.id==='coolant'?{...p,name:'Battery coolant',low:'Bottle nearly dry, the pack will hold back power'}:p)
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ((h>>>0)%10007)/10007}
// A vehicle nobody has looked at yet has an ordinary history, always the same one for the same id.
export function condition(id,model){
 const t=TANKS[model]||TANKS.suv,o={fuel:round(t.cap*(.35+.45*hash(id+'f'))/100)*100,km:round(18000+hash(id+'k')*64000),plate:'UK 04 '+'ABCDEFGHJK'[hash(id+'p')*10|0]+' '+String(1000+hash(id+'n')*8999|0)}
 for(const p of PARTS)o[p.id]=+(NONE[model]?.includes(p.id)?1:.45+.55*hash(id+p.id)).toFixed(3);return o
}
export const tank=model=>TANKS[model]||TANKS.suv
export const litres=ml=>ml/1000
export const poor=(c,id)=>c[id]<.3
// Work done at the wheels this step sets what is burned. Returns true when the tank has just run dry.
export function burn(c,model,{force=0,speed=0,on=true,brake=0},dt){
 if(!on||c.fuel<=0)return false
 const t=tank(model);if(t.back&&brake>0&&abs(speed)>2){c.gain=(c.gain||0)+t.each*t.back*brake*abs(speed)/1000*dt*PACE;const put=min(t.cap-c.fuel,Math.floor(c.gain));if(put>0){c.fuel+=put;c.gain-=put}}
 const kj=max(0,force*speed)/1000*dt;c.owed=(c.owed||0)+(t.idle*dt+t.each*kj)*PACE
 const use=min(c.fuel,Math.floor(c.owed));c.owed-=use;c.fuel-=use;const metres=abs(speed)*dt;c.km+=metres/1000
 const wear=metres/1000,dry=NONE[model]?0:1;c.dirt=min(1,(c.dirt||0)+wear*.012);c.tyres=max(0,c.tyres-wear*.0016);c.oil=max(0,c.oil-wear*.0012*dry);c.coolant=max(0,c.coolant-wear*.0008);c.belt=max(0,c.belt-wear*.0006*dry)
 return c.fuel<=0
}
// What the condition does: pull, hold on the road, and whether the engine runs at all.
export function effect(c){
 const heat=poor(c,'coolant')?.72:1,oil=poor(c,'oil')?.86:1,belt=poor(c,'belt')?.94:1
 return {pull:heat*oil*belt*(1+Math.min(3,+c.tune||0)*.08),stop:c.stop?1.14:1,grip:(poor(c,'tyres')?.86:1)*(c.hill?1.06:1),dead:c.fuel<=0}
}
export const rangeKm=(c,model)=>c.fuel/tank(model).cap*(tank(model).cap/PACE/85)
export const estimate=(c,integrity=100)=>PARTS.filter(p=>poor(c,p.id)).reduce((n,p)=>n+p.cost,0)+(integrity<100?max(50,round((100-integrity)*12/10)*10):0)
export function service(c,id){c[id]=1}
// One visit to a pump. `want` is in ml; money and room in the tank both limit it. Nothing is charged until it ends.
export function pumping(c,model,{want,paise,rate=PRICE[tank(model).fuel],flow=1400}){
 const room=tank(model).cap-c.fuel,most=max(0,min(want,room,Math.floor(paise*1000/rate))),from=c.fuel
 const P={given:0,most,rate,from,room,done:most<=0,why:room<=0?'full':most<=0?'funds':'',
  get paise(){return round(P.given*rate/1000)},
  tick(dt){if(P.done)return;const k=tank(model).fuel==='battery'?((from+P.given)/tank(model).cap>.8?.25:.7):1;P.given=min(most,P.given+round(flow*k*dt));c.fuel=from+P.given;if(P.given>=most){P.done=true;P.why=most===room?'full':'served'}},
  cancel(){if(!P.done){P.done=true;P.why='stopped'}}}
 return P
}
