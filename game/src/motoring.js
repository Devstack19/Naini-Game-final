// The condition of a vehicle: what is in the tank, what is worn, and what that does to the drive. No graphics.
const {max,min,abs,round}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x))
// Tank in millilitres, so a litre is never lost to rounding. `idle` and `each` are ml a second and ml per kilojoule at the wheels.
export const TANKS={
 taxi:{cap:40000,fuel:'petrol',idle:.17,each:.10},suv:{cap:45000,fuel:'diesel',idle:.18,each:.085},sedan:{cap:42000,fuel:'petrol',idle:.17,each:.10},police:{cap:42000,fuel:'petrol',idle:.17,each:.10},
 pickup:{cap:45000,fuel:'diesel',idle:.2,each:.09},erick:{cap:30000,fuel:'battery',idle:.02,each:.08},bus:{cap:160000,fuel:'diesel',idle:.5,each:.08},bike:{cap:13000,fuel:'petrol',idle:.05,each:.095},scooter:{cap:5300,fuel:'petrol',idle:.04,each:.09}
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
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ((h>>>0)%10007)/10007}
// A vehicle nobody has looked at yet has an ordinary history, always the same one for the same id.
export function condition(id,model){
 const t=TANKS[model]||TANKS.suv,o={fuel:round(t.cap*(.35+.45*hash(id+'f'))/100)*100,km:round(18000+hash(id+'k')*64000),plate:'UK 04 '+'ABCDEFGHJK'[hash(id+'p')*10|0]+' '+String(1000+hash(id+'n')*8999|0)}
 for(const p of PARTS)o[p.id]=+(.45+.55*hash(id+p.id)).toFixed(3);return o
}
export const tank=model=>TANKS[model]||TANKS.suv
export const litres=ml=>ml/1000
export const poor=(c,id)=>c[id]<.3
// Work done at the wheels this step sets what is burned. Returns true when the tank has just run dry.
export function burn(c,model,{force=0,speed=0,on=true},dt){
 if(!on||c.fuel<=0)return false
 const t=tank(model),kj=max(0,force*speed)/1000*dt;c.owed=(c.owed||0)+(t.idle*dt+t.each*kj)*PACE
 const use=min(c.fuel,Math.floor(c.owed));c.owed-=use;c.fuel-=use;const metres=abs(speed)*dt;c.km+=metres/1000
 const wear=metres/1000;c.tyres=max(0,c.tyres-wear*.0016);c.oil=max(0,c.oil-wear*.0012);c.coolant=max(0,c.coolant-wear*.0008);c.belt=max(0,c.belt-wear*.0006)
 return c.fuel<=0
}
// What the condition does: pull, hold on the road, and whether the engine runs at all.
export function effect(c){
 const heat=poor(c,'coolant')?.72:1,oil=poor(c,'oil')?.86:1,belt=poor(c,'belt')?.94:1
 return {pull:heat*oil*belt,grip:poor(c,'tyres')?.86:1,dead:c.fuel<=0}
}
export const rangeKm=(c,model)=>c.fuel/tank(model).cap*(tank(model).cap/PACE/85)
export const estimate=(c,integrity=100)=>PARTS.filter(p=>poor(c,p.id)).reduce((n,p)=>n+p.cost,0)+(integrity<100?max(50,round((100-integrity)*12/10)*10):0)
export function service(c,id){c[id]=1}
// One visit to a pump. `want` is in ml; money and room in the tank both limit it. Nothing is charged until it ends.
export function pumping(c,model,{want,paise,rate=PRICE[tank(model).fuel],flow=1400}){
 const room=tank(model).cap-c.fuel,most=max(0,min(want,room,Math.floor(paise*1000/rate))),from=c.fuel
 const P={given:0,most,rate,from,room,done:most<=0,why:room<=0?'full':most<=0?'funds':'',
  get paise(){return round(P.given*rate/1000)},
  tick(dt){if(P.done)return;P.given=min(most,P.given+round(flow*dt));c.fuel=from+P.given;if(P.given>=most){P.done=true;P.why=most===room?'full':'served'}},
  cancel(){if(!P.done){P.done=true;P.why='stopped'}}}
 return P
}
