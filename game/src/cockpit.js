// What the driver minds besides the wheel: how hot the engine runs, the indicators, the belt and the lamps. Rules only.
const {min,max,abs,exp}=Math
export const HOT=112,LAMPS=['auto','on','off']
export const cockpit=(heat=24)=>({heat,signal:0,turned:0,belt:false,sat:0,lamps:'auto',warned:false})
// One step. Returns what happened, for a sound or a line on the screen: 'belt', 'hot', 'cool', 'tick'.
export function mind(c,{rpm=0,gas=0,speed=0,steer=0,turn=0,coolant=1,electric=false,bike=false,running=true,air=12},dt){
 const out=[],load=min(1,max(0,gas)*.6+rpm/9000),low=max(0,1-coolant/.3)
 const to=!running?air:electric?34+load*18:(bike?82:88)+load*8+low*(16+34*load)-min(6,abs(speed)*.25)
 c.heat+=(to-c.heat)*(1-exp(-dt*(to>c.heat?.022:running?.03:.008)))
 if(c.heat>HOT&&!c.warned){c.warned=true;out.push('hot')}else if(c.heat<HOT-10&&c.warned){c.warned=false;out.push('cool')}
 // Strapped in a moment after sitting down. Two wheels have no belt.
 c.sat+=dt;if(!bike&&!c.belt&&c.sat>1.6){c.belt=true;out.push('belt')}
 // An indicator goes off by itself once the corner is behind.
 if(c.signal){c.turned+=turn*c.signal;c.on=(c.on||0)+dt;if(c.turned>.7&&abs(steer)<.2||c.turned<-.5){c.signal=0;c.turned=0;out.push('off')}}
 return out
}
export function signal(c,side){c.signal=c.signal===side?0:side;c.turned=0;return c.signal}
export const leave=c=>{c.belt=false;c.sat=0;c.signal=0;c.turned=0}
// An overheated engine pulls less and less; it never seizes for good.
export const spare=c=>c.heat<=HOT?1:max(.45,1-(c.heat-HOT)/26)
// The part of a crash that reaches the driver.
export const harm=(c,bike,helmet)=>bike?(helmet?.44:.55):c?.belt?.40:.72
// The lamps the driver asked for, against what the dark asks for.
export const beams=(c,dark)=>c.lamps==='on'?max(dark,.85):c.lamps==='off'?0:dark
export const nextLamps=c=>c.lamps=LAMPS[(LAMPS.indexOf(c.lamps)+1)%3]
