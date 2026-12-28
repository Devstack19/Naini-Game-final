// The exercise ground at the Flats: a bar to hang from, a mat, room to squat. Movement and rules, no graphics.
import {train,body} from './body.js'
const {min,max,cos,PI,floor}=Math
// Bodies are placed by the hips; hands and feet are held where they belong. `k` runs 0 to 1 and back once a repetition.
export const MOVES={
 pull:{name:'Pull-ups',every:2.6,cost:9,gain:.10,by:'strength',most:s=>2+floor(s/7),pose:k=>({hip:[0,.92+.44*k,.05],yaw:0,pitch:.10*k-.02,roll:0,sit:0,feet:[[-.10,.10+.44*k,.17],[.10,.10+.44*k,.17]],hands:[{p:[-.27,2.13,-.02],w:1},{p:[.27,2.13,-.02],w:1}]})},
 push:{name:'Push-ups',every:1.9,cost:4.4,gain:.045,by:'strength',most:s=>6+floor(s/2.6),pose:k=>({hip:[0,.58-.30*k,.02],yaw:0,pitch:-1.24-.16*k,roll:0,sit:0,feet:[[-.09,.13,.92],[.09,.13,.92]],hands:[{p:[-.27,.08,-.50],w:1},{p:[.27,.08,-.50],w:1}]})},
 squat:{name:'Squats',every:2.0,cost:3.6,gain:.04,by:'fitness',most:s=>10+floor(s/2.2),pose:k=>({hip:[0,.93-.42*k,.02+.20*k],yaw:0,pitch:-.62*k-.03,roll:0,sit:0,feet:[[-.17,.09,.02],[.17,.09,.02]],hands:[{p:[-.10,1.32-.30*k,-.34-.10*k],w:1},{p:[.10,1.32-.30*k,-.34-.10*k],w:1}]})}}
export const phase=t=>(1-cos(t*2*PI))/2
export function session(S,id){const m=MOVES[id],b=body(S);return {id,t:0,reps:0,most:max(1,m.most(b[m.by])),air:min(100,b.stamina),done:false}}
// Runs one set. Arms give out before the count does if there is no breath left.
export function work(S,s,dt){
 const m=MOVES[s.id],was=floor(s.t);s.t+=dt/(m.every*(1+.7*s.reps/s.most));if(floor(s.t)>was){s.reps++;s.air-=m.cost*(1-.5*body(S).fitness/100);train(S,'gym',m.gain*10*.12);if(s.reps>=s.most||s.air<6)s.done=true}
 return phase(s.t%1)
}
