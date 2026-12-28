// Synthesised sound for the live game: engines, tyres, wind, rain on the road, footsteps, lapping water and thunder.
const {max,min,exp,random,abs}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x))
// `air` carries what happens out in the street, so walls and closed windows can muffle it.
export function createSound(ac,out,air=out,veh=out){
 const sr=ac.sampleRate,noise=(sec,shape=()=>1)=>{const b=ac.createBuffer(1,sr*sec|0,sr),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(random()*2-1)*shape(i/sr);return b}
 const white=noise(2),filter=(type,f,q=.7)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n},gain=v=>{const n=ac.createGain();n.gain.value=v;return n}
 const loop=(...chain)=>{const s=ac.createBufferSource();s.buffer=white;s.loop=true;s.playbackRate.value=.9+random()*.2;let n=s;for(const c of chain){n.connect(c);n=c}n.connect(air);s.start();return chain}
 // Engine: a firing pulse rich in low harmonics, opened up by the throttle, over intake noise.
 const pulse=(h,odd)=>{const re=new Float32Array(h),im=new Float32Array(h);for(let i=1;i<h;i++){im[i]=(i%2?1:odd)/i**.85;re[i]=.25/i}return ac.createPeriodicWave(re,im)}
 const waves={car:pulse(24,.8),bike:pulse(28,1.15)},eng=ac.createOscillator(),sub=ac.createOscillator(),muffler=filter('lowpass',420,1.1),engVol=gain(0),wobble=gain(0)
 eng.setPeriodicWave(waves.car);sub.type='sine';for(const o of [eng,sub])o.connect(muffler);muffler.connect(engVol);engVol.connect(veh);eng.start();sub.start()
 const [intakeF,intake]=loop(filter('bandpass',900,.6),gain(0)),[tyreF,tyre]=loop(filter('bandpass',1450,5),gain(0)),[roadF,road]=loop(filter('lowpass',500),gain(0)),[windF,wind]=loop(filter('bandpass',420,.5),gain(0)),[,,rainV]=loop(filter('highpass',900),filter('lowpass',7200),gain(0)),[,lap]=loop(filter('lowpass',340),gain(0));void wobble
 let kind='',rpm=800,t=0
 const ease=(p,v,k=.08)=>Number.isFinite(v)&&p.setTargetAtTime(v,ac.currentTime,k)
 const shot=(buffer,vol,chain=[],rate=1,when=0)=>{const s=ac.createBufferSource(),g=gain(vol);s.buffer=buffer;s.playbackRate.value=rate;let n=s;for(const c of chain){n.connect(c);n=c}n.connect(g);g.connect(out);s.start(ac.currentTime+when)}
 const heel=noise(.16,s=>exp(-s*52)),scuff=noise(.22,s=>min(1,s*60)*exp(-s*24)),slosh=noise(.5,s=>min(1,s*22)*exp(-s*8))
 // Everything around the listener that is not their own: the nearest engines, people talking, birds, and a police siren.
 const [passF,pass]=loop(filter('lowpass',520),gain(0)),buzz=ac.createOscillator(),buzzF=filter('lowpass',360,1.2),buzzVol=gain(0),murmur=[[330,2.6],[680,3.2],[1250,3]].map(([f,q])=>loop(filter('bandpass',f,q),gain(0))[1])
 buzz.setPeriodicWave(waves.car);buzz.connect(buzzF);buzzF.connect(buzzVol);buzzVol.connect(air);buzz.start()
 let wail=null,birdIn=2,bellIn=20
 const chirp=(f,g,s,l,vol,when)=>{const o=ac.createOscillator(),v=gain(0),t=ac.currentTime+when;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+l*s);o.frequency.exponentialRampToValueAtTime(f*.96,t+l);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+l*.2);v.gain.exponentialRampToValueAtTime(1e-4,t+l);o.connect(v);v.connect(air);o.start(t);o.stop(t+l+.02)}
 return {
  around(dt,{car=0,rate=0,big=false,crowd=0,birds=0,bell=0,siren=0}){
   ease(pass.gain,car*(.045+.10*rate),.12);ease(passF.frequency,360+rate*1300,.15);ease(buzz.frequency,(big?34:58)*(1+rate*1.5),.12);ease(buzzVol.gain,car*(.035+.03*rate),.12)
   murmur.forEach((g,i)=>ease(g.gain,crowd*[.030,.024,.010][i]*(.75+.35*Math.sin(t*(2.3+i*1.7)+i)*Math.sin(t*.9+i*2)),.09))
   // A whistling thrush by the water, sparrows, and now and then a crow.
   if((birdIn-=dt)<0){birdIn=2.5+random()*7;if(birds>.05){const k=random(),v=birds*(.012+random()*.018);if(k<.45){let at=0;for(let i=0,n=3+random()*4|0;i<n;i++){const f=2300+random()*1700;chirp(f,f*(1.12+random()*.25),.5,.10+random()*.12,v,at);at+=.13+random()*.16}}else if(k<.8)for(let i=0,n=4+random()*6|0;i<n;i++)chirp(4300+random()*600,5200,.4,.05,v*.7,i*.095+random()*.03);else for(let i=0;i<2+random()*2;i++)shot(noise(.24,s=>min(1,s*30)*exp(-s*9)*(.4+.6*Math.sin(s*1500))),v*3.2,[filter('bandpass',1250,2.5)],1,i*.36)}}
   if((bellIn-=dt)<0){bellIn=14+random()*26;if(bell>.03)for(const [f,a] of [[540,1],[1110,.5],[1640,.3],[2390,.16]]){const o=ac.createOscillator(),g=gain(.05*bell*a);o.frequency.value=f;g.gain.setTargetAtTime(0,ac.currentTime+.02,.9-f/4000);o.connect(g);g.connect(out);o.start();o.stop(ac.currentTime+3.5)}}
   if(siren>.01&&!wail){const o=ac.createOscillator(),l=ac.createOscillator(),d=gain(330),f=filter('bandpass',1050,.8),g=gain(0);o.type='sawtooth';o.frequency.value=930;l.frequency.value=.42;l.connect(d);d.connect(o.frequency);o.connect(f);f.connect(g);g.connect(out);o.start();l.start();wail={o,l,g}}
   if(wail){ease(wail.g.gain,siren*.085,.1);if(siren<=.01&&(wail.t=(wail.t||0)+dt)>1){wail.o.stop();wail.l.stop();wail=null}else if(siren>.01)wail.t=0}
  },
  // A car door: latch, then the thud of it closing.
  door(k=1){shot(noise(.05,s=>exp(-s*90)),.10,[filter('highpass',1800)],1);if(k>.8){shot(noise(.22,s=>exp(-s*26)),.55*k,[filter('lowpass',300)],1,.02);shot(noise(.06,s=>exp(-s*70)),.14*k,[filter('bandpass',900,1)],1,.03)}else shot(noise(.12,s=>exp(-s*30)),.10*k,[filter('lowpass',700)],1,.03)},
  // Every frame: riding {model,speed,gas,slip} or null, plus the weather and how close the lake is.
  update(dt,{ride,rain=0,gale=0,shore=0,wet=0,quiet=false}){
   t+=dt;const on=ride&&!quiet?1:0
   if(on){
    const v=abs(ride.speed),two=ride.model==='scooter'||ride.model==='bike'||ride.model==='trail',quietly=ride.model==='erick'?.28:ride.model==='ev'?.2:1;if(kind!==(two?'bike':'car')){kind=two?'bike':'car';eng.setPeriodicWave(waves[kind])}
    // Four or five gears: revs climb with speed and fall back on each change up.
    const tops=two?[5,9,14,20,30]:ride.model==='bus'?[4,7,11,16,24]:[7,13,20,28,42],g=max(0,tops.findIndex(s=>v<s)),low=g?tops[g-1]*.55:0,k=ride.model==='scooter'?clamp(v/16)*.8+.12*ride.gas:clamp((v-low)/(tops[g]-low))
    const want=(ride.model==='bus'?560:two?1150:820)+(two?5400:ride.model==='bus'?1500:3900)*(k*.85+.12*ride.gas);rpm+=(want-rpm)*min(1,dt*7);const f=rpm/60*(ride.model==='bus'?3:two?.5*2:2)
    ease(eng.frequency,f*(1+.012*Math.sin(t*31)),.02);ease(sub.frequency,f*.5,.02);ease(muffler.frequency,220+f*2.2+900*ride.gas,.06);ease(engVol.gain,(.050+.075*ride.gas)*(two?.8:1)*quietly,.06);ease(intakeF.frequency,500+f*4,.05);ease(intake.gain,.010+.05*ride.gas*clamp(rpm/4000),.06)
    ease(tyre.gain,clamp((ride.slip-1.6)/7)*.16*(1-wet*.8),.04);ease(tyreF.frequency,1150+ride.slip*45,.05);ease(road.gain,clamp(v/26)*(.13+wet*.16),.1);ease(roadF.frequency,320+v*26+wet*1500,.1)
   }else for(const n of [engVol,intake,tyre,road])ease(n.gain,0,.12)
   const gust=.65+.35*Math.sin(t*.37)+.2*Math.sin(t*1.13);ease(wind.gain,quiet?0:(.012+.055*gale)*gust+(on?clamp(abs(ride.speed)/30)*.05:0),.3);ease(windF.frequency,300+260*gust+(on?abs(ride.speed)*14:0),.4)
   ease(rainV.gain,quiet?0:rain*.15,.4);ease(lap.gain,quiet?0:shore*(.05+.035*Math.sin(t*1.9)*Math.sin(t*.53)),.25)
  },
  step(run,ground){const r=.85+random()*.3;if(ground==='water')shot(slosh,.10+.08*run,[filter('lowpass',1500)],r);else{shot(heel,.09+.12*run,[filter('lowpass',ground==='soil'?700:1700)],r);shot(scuff,ground==='soil'||ground==='snow'?.09:.03,[filter('bandpass',ground==='snow'?2600:1800,.8)],r*(ground==='snow'?.7:1),.02)}},
  gun(k=1){shot(noise(.32,s=>exp(-s*20)),.75*k,[filter('lowpass',4200)],1);shot(noise(1.5,s=>exp(-s*3.2)*min(1,s*8)),.10*k,[filter('lowpass',700)],1,.05);const o=ac.createOscillator(),g=gain(.55*k);o.frequency.value=170;o.frequency.exponentialRampToValueAtTime(42,ac.currentTime+.10);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.16);o.connect(g);g.connect(out);o.start();o.stop(ac.currentTime+.18)},
  // Two reeds a third apart for cars, one thin one for scooters, a deep pair for the bus.
  // A voice too small to follow: syllables with a pitch, two formants and gaps for breath.
  murmur(sec,seed=0){const t0=ac.currentTime+.05,f0=[118,205,104,132,188][seed%5]*(1+((seed*7)%5-2)*.03),o=ac.createOscillator(),a=ac.createBiquadFilter(),b=ac.createBiquadFilter(),g=gain(0),lp=filter('lowpass',2600);o.type='sawtooth';a.type=b.type='bandpass';a.Q.value=6;b.Q.value=9;o.connect(a);o.connect(b);a.connect(g);b.connect(g);g.connect(lp);lp.connect(out)
   let t=t0;while(t<t0+sec){const d=.09+random()*.13,F=[[700,1200],[420,2000],[320,900],[520,1700]][random()*4|0];o.frequency.linearRampToValueAtTime(f0*(1.12-.22*(t-t0)/sec+random()*.12),t);a.frequency.linearRampToValueAtTime(F[0],t+.03);b.frequency.linearRampToValueAtTime(F[1],t+.03);g.gain.linearRampToValueAtTime(.16,t+.03);g.gain.linearRampToValueAtTime(.02,t+d);t+=d;if(random()<.14)t+=.18}
   g.gain.linearRampToValueAtTime(0,t+.05);o.start(t0);o.stop(t+.1)},
  horn(kind,k=1){if(k<=.02)return;const two=kind==='scooter'||kind==='bike'||kind==='trail',f=kind==='bus'?[233,311]:two?[620]:[415,523],len=random()<.35?.55:.18+random()*.15,g=gain(0),lp=filter('lowpass',two?2600:1900),t=ac.currentTime;g.connect(out);lp.connect(g);for(const h of f){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h*(.99+random()*.02);o.connect(lp);o.start(t);o.stop(t+len*2+.3)}
   const v=k*.10;for(const s of random()<.4?[0,len+.09]:[0]){g.gain.setTargetAtTime(v,t+s,.008);g.gain.setTargetAtTime(0,t+s+len,.02)}},
  splash(k=1){shot(slosh,.3*k,[filter('lowpass',1900)],.8)},
  // A wheel dropping into a hole or over a hump: a dull knock through the body, and a rattle.
  thump(k=1){shot(noise(.16,s=>exp(-s*34)),.55*k,[filter('lowpass',210)],.8);if(k>.45)shot(noise(.22,s=>exp(-s*22)*(random()<.05?3:.3)),.10*k,[filter('bandpass',2100,1.4)],1.1,.03)},
  crash(k=1){shot(noise(.5,s=>exp(-s*9)),.5*k,[filter('lowpass',900)],.8);shot(noise(.9,s=>exp(-s*6)*(random()<.04?3:.25)),.26*k,[filter('highpass',2400)],1.1,.02);const o=ac.createOscillator(),g=gain(.35*k);o.frequency.value=85;o.frequency.exponentialRampToValueAtTime(30,ac.currentTime+.35);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.4);o.connect(g);g.connect(out);o.start();o.stop(ac.currentTime+.42)},
  // Near strikes crack first; far ones only roll round the valley.
  thunder(near){if(near>.75)shot(noise(.5,s=>exp(-s*12)),.7*near,[filter('highpass',500)],1);const len=5+random()*3,rolls=Array.from({length:6},(_,i)=>[random()*.5+i*.75,.35+random()*.65]);shot(noise(len,s=>rolls.reduce((a,[at,k])=>a+(s>at?k*min(1,(s-at)*9)*exp(-(s-at)*1.7):0),0)*max(0,1-s/len)),.8*near,[filter('lowpass',70+170*near),filter('lowpass',240)],1)}
 }
}
