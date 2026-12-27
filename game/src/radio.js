// Three stations of our own. The music is played note by note from small rules, so nothing recorded is needed and nobody else's song is used.
// The presenters speak in writing. What they say is what is true in the game: the weather, the buses and what is on tonight.
const {floor,pow}=Math
export const STATIONS=[
 {id:'lake',name:'Lake Radio 91',host:'Binita',bpm:76,scale:[0,2,4,7,9],root:57,beat:'soft',lines:['You are with Binita. The kettle is on and so is the lake.','That one was for the boatmen, who say they do not listen.']},
 {id:'ridge',name:'Ridge 102',host:'Farhan',bpm:94,scale:[0,3,5,7,10],root:50,beat:'steady',lines:['Farhan here, up on the ridge, where the signal is good and the tea is cold.','If you are driving, both hands. If you are walking, look up.']},
 {id:'attic',name:'Attic Hour',host:'Mrs Pant',bpm:62,scale:[0,2,3,7,8],root:52,beat:'waltz',lines:['Mrs Pant, from the attic. The roof leaks in E flat tonight.','Write to me. I read every letter, some of them twice.']}]
export const roll=(seed,n)=>{let h=Math.imul(seed^(n*374761393),668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
// Which notes sound on beat n. The same station and beat always give the same bar, so two listeners hear one programme.
export function bar(st,n){
 const per=st.beat==='waltz'?3:4,b=n%per,m=floor(n/per),seed=st.root*977,chord=[0,3,1,2][floor(m/2)%4],note=d=>st.root+12*floor(d/5)+st.scale[(d%5+5)%5],out=[]
 if(b===0)out.push({v:'bass',f:note(chord-5),len:per*.9,g:.5});if(b===floor(per/2)||st.beat==='waltz'&&b)out.push({v:'chord',f:note(chord),len:.8,g:.16},{v:'chord',f:note(chord+2),len:.8,g:.14})
 const phrase=m%8<6;if(phrase&&roll(seed,m%4*per+b+(m%16>7?64:0))<.72){const d=chord+floor(roll(seed+5,m%4*per+b)*6)+3;out.push({v:'lead',f:note(d),len:.4+roll(seed+9,n%32)*.9,g:.3})}
 if(st.beat==='steady')out.push({v:b%2?'brush':'thud',f:60,len:.1,g:.22});return out
}
export function createRadio(h){
 let on=-1,beat=0,next=0,lineIn=14,said=0
 const hz=m=>440*pow(2,(m-69)/12)
 function sound(ac,out,q,when,beatLen){
  const g=ac.createGain(),o=ac.createOscillator();if(q.v==='brush'||q.v==='thud'){o.type='triangle';o.frequency.setValueAtTime(q.v==='thud'?110:2400,when);o.frequency.exponentialRampToValueAtTime(q.v==='thud'?45:1500,when+.08);g.gain.setValueAtTime(q.v==='thud'?q.g:.03,when);g.gain.exponentialRampToValueAtTime(.0008,when+.12);o.connect(g);g.connect(out);o.start(when);o.stop(when+.14);return}
  o.type=q.v==='bass'?'sine':q.v==='lead'?'triangle':'sine';o.frequency.value=hz(q.f);const L=q.len*beatLen;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(q.g,when+(q.v==='lead'?.05:.02));g.gain.setTargetAtTime(.0001,when+L*.5,L*.35);o.connect(g);g.connect(out);o.start(when);o.stop(when+L*2.4)
 }
 return {STATIONS,get station(){return STATIONS[on]||null},
  tune(i){on=i>=STATIONS.length||i<-1?-1:i;beat=floor(h.time()*4)&~3;next=0;lineIn=10;h.say(on<0?'Radio off':STATIONS[on].name+' with '+STATIONS[on].host,2.5)},cycle(){this.tune(on+1)},
  // `can` is false when nobody can hear a set: on foot without the phone's radio, during a call or a talk.
  update(dt,{ac,out,can}){
   if(on<0||!can)return;const st=STATIONS[on],L=60/st.bpm
   if((lineIn-=dt)<0){lineIn=46;const L_=[...h.news(),...st.lines],t=L_[said++%L_.length];if(t)h.say(st.host+': '+t,5.5)}
   if(!ac||!out)return;if(next<ac.currentTime)next=ac.currentTime+.06;while(next<ac.currentTime+.25){for(const q of bar(st,beat))sound(ac,out,q,next,L);beat++;next+=L}
  }}
}
