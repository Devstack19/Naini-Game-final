// Four people with lives of their own: the ring, the flight, the body, the pack, what is in hand and the telephone.
const run_=n=>{for(let i=0;i<n;i++)one()},near_=(a,b,e=.01)=>Math.abs(a-b)<=e
game.newGame();game.story.abandon();S().done.push('m01');S().weather='clear';S().hour=10;run_(30)
part_('ring',()=>{
 const L=game.phone_.leads();verify(L.length===4&&L.every(l=>l.name&&l.place&&l.doing&&l.outfit&&l.health>0&&l.stamina>0&&l.strength>0&&l.money>=0),'every portrait has its facts '+JSON.stringify(L))
 verify(L.find(l=>l.id==='arjun').money===18500,'Arjun starts with 18,500')
 const key=(code,up)=>(up?onkeyup:onkeydown)({code,preventDefault(){}})
 key('AltLeft');verify(wheel.on&&wheel.kind==='people','the ring opens');key('Escape');verify(!wheel.on&&S().who==='ayaan','Escape leaves things as they are')
 key('AltLeft');key('AltLeft',true);verify(!wheel.on&&S().who==='ayaan','letting go in the middle changes nothing')
 const bike=vehicles.find(v=>v.userData.model==='trail'),at={x:bike.position.x,z:bike.position.z};verify(bike,'Arjun has his motorcycle')
 globalThis.FLY=1;const items=JSON.stringify(S().items);S().paise=43210
 for(const [n,id] of [[4,'arjun'],[2,'meera'],[1,'ayaan']]){
  key('AltLeft');key('Digit'+n);verify(flight,'the flight starts for '+id);let i=0,top=0;while(flight&&i++<900){one();top=max(top,flight?aloft({p:[avatar.x,3,avatar.z],yaw:0,pitch:0,fov:55}).p[1]:0)}
  verify(S().who===id&&i>200&&i<560,'lands as '+id+' after '+i);verify(top>70,'rises over the roofs, '+top);verify(!inside(avatar.x,avatar.z)&&!obstacle(avatar.x,avatar.z,.2),'stands clear')
  if(id==='arjun'){verify(S().paise===1850000&&S().items.binoculars===1,'his own money and things');S().paise-=5000;health=61;stamina=40}
 }
 verify(S().paise===43210&&JSON.stringify(S().items)===items,'Ayaan has what he had');verify(health===100)
 const o=game.phone_.leads().find(l=>l.id==='arjun');verify(o.money===18450&&o.health===61&&o.stamina===40&&/left/.test(o.doing),'Arjun is as he was left '+JSON.stringify(o));verify(near_(bike.position.x,at.x)&&near_(bike.position.z,at.z),'the motorcycle has not moved')
 game.save();const back=JSON.parse(localStorage['naini.save']);verify(back.people.arjun.paise===1845000&&back.vehicles.some(v=>v.id===bike.userData.vid&&near_(v.x,at.x)),'and the save says so');globalThis.FLY=0
 S().hour=23;verify(/Asleep/.test(game.phone_.leads().find(l=>l.id==='kabir').doing));S().hour=10
 settings.opt.fastswap=true;globalThis.FLY=1;game.switchTo('arjun');verify(!flight,'the quick way has no flight');run_(120);verify(S().who==='arjun');settings.opt.fastswap=false;globalThis.FLY=0;game.switchTo('ayaan');run_(120)
})
console.log('Life OK in '+(ticks/60|0)+' simulated seconds')
