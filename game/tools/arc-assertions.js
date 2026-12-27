// The new arcs, played one mission at a time: the phone rings, the bot answers, and does what it was asked.
// node tools/check.cjs arcs fl1 lc2   plays those two. With no ids it plays all of them.
const ids=process.argv.slice(process.argv.indexOf('arcs')+1).filter(a=>!/^\d+\/\d+$/.test(a)),part=/^(\d+)\/(\d+)$/.exec(process.argv.at(-1))
const all=game.data.missions.filter(m=>m.caller),list=all.filter((m,i)=>ids.length?ids.includes(m.id):!part||i%part[2]==part[1]-1)
verify(list.length)
const run_=n=>{for(let i=0;i<n;i++)one()}
// Look towards a point through the phone's camera and take the picture.
function shoot(o){travelTo(()=>dist(avatar,game.where(o.at))<min(o.r-4,4),'to photograph '+o.at);game.lens=true;run_(4);const at=game.where(o.face);yaw=heading=atan2(at.x-avatar.x,avatar.z-at.z);one();press('KeyE');one()}
function doStep(m,o){
 const n=S().active.step,id=m.id,moved=()=>S().active?.id!==id||S().active.step!==n,vehicle=o.vehicle
 if(o.type==='enter'){travelTo(()=>{const v=nearby();return v&&!!v.userData.bike===(o.vehicle==='bike')&&dist(avatar,v.position)<3.2},'a vehicle');changeRide();run_(4)}
 else if(o.type==='exit')dismount()
 else if(o.type==='goto'){
  if(vehicle&&!ride){travelTo(()=>nearby()&&!!nearby().userData.bike===(vehicle==='bike'),'back to the vehicle');changeRide()}
  if(!vehicle&&ride)dismount()
  travelTo(moved,'to '+o.at,520);talkThrough()
 }else{
  if(ride)dismount()
  if(o.type==='use')walkAct(o.at)
  else if(o.type==='talk'){walkAct(o.npc);verify(game.talking,o.npc+' answers');talkThrough()}
  else if(o.type==='photo')shoot(o)
  else if(o.type==='call'){game.calls.dial(o.who);for(let i=0;i<400&&!game.talking;i++)one();verify(game.talking||moved(),o.who+' picks up');for(let i=0;i<8&&!moved();i++){talkThrough();run_(5)}game.phone.hide()}
  else if(o.type==='inspect'){const v=vehicles[o.supply||0],a=game_nose(v);goTo(a,'the bonnet');step_([a.x,a.z],'the bonnet');press('KeyE');run_(60);verify(lifted===v,'the bonnet is up');press('KeyE');verify(game.talking);talkThrough(game.talk?.choices?game.talk.choices.length-1:0);run_(60);verify(!lifted,'the bonnet is shut')}
  else if(o.type==='fuel'){const c=cond(vehicles.find(v=>dist(v.position,PUMP)<7)),was=c.fuel,paise=S().paise;meet('govind',0);for(let i=0;i<60*60&&game.fuelling;i++)one();verify(c.fuel>was&&S().paise<paise,'fuel went in and was paid for')}
 }
 run_(4);if(game.talking)talkThrough()
 if(moved())return
 verify(false,m.id+' step '+n+' ('+o.type+') did not finish')
}
const game_nose=v=>{const a=-v.rotation.y,h=(v.userData.half?.[1]||2.14)+.42;return {x:v.position.x+sin(a)*h,z:v.position.z-cos(a)*h}}
for(const m of list){
 const mark=ticks
 // Everything that has to come first is taken as done, and the right person is at the wheel.
 game.newGame();game.story.abandon();talkThrough();S().done=['m01','m02','m03','m04',...all.slice(0,all.indexOf(m)).map(x=>x.id)];S().hour=9;S().weather='clear'
 if(m.lead!==S().who){const why=game.switchTo(m.lead);verify(why==='',m.lead+': '+why);run_(120);verify(S().who===m.lead)}
 verify(game.story.available().includes(m),m.id+' is on offer')
 let n=0;while(game.calls.call?.state!=='incoming'&&n++<60*70)one();verify(game.calls.call?.who===m.caller,m.caller+' rings')
 press('KeyP');for(let i=0;i<60&&!game.talking;i++)one();verify(game.talk,'the call is answered');talkThrough(0);run_(4);game.phone.hide();verify(S().active?.id===m.id,m.id+' starts')
 const purse=S().paise;S().seen.length
 // A step back is only right after a failure, by way of the checkpoint the game offers. Two of those at most, and each is reported.
 let again=0
 for(let i=0;i<m.objectives.length;i++){
  if(S().active?.id!==m.id)break
  if(S().active.step<i&&S().active.step===S().active.checkpoint&&again<2){again++;console.log('  '+m.id+' failed at step '+(i-1)+', retried from step '+S().active.step);i=S().active.step}
  verify(S().active.step===i,m.id+' is at step '+S().active.step+', not '+i);doStep(m,m.objectives[i])
 }
 verify(S().done.includes(m.id)&&!S().active,m.id+' is done');verify(S().paise>purse-60000)
 game.save();const back=JSON.parse(localStorage['naini.save']);verify(back.done.includes(m.id)&&back.who===m.lead)
 if(ride)dismount()
 console.log(m.id.padEnd(4)+' '+m.title.padEnd(36)+((ticks-mark)/60|0)+' s  ₹'+S().paise/100)
}
