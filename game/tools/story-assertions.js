const objective=()=>S().active?.step
function walkAct(label){travelTo(()=>!!$act(),label);press('KeyE')}
const $act=()=>{let t=game.lead();return t&&t.left<2.4}
function stage(label){console.log('  '+label.padEnd(34)+(ticks/60|0)+' s played  ₹'+S().money+'  hp '+(health|0))}

for(const [id,p] of Object.entries(game.data.places)){
 const s=game.where(id);verify(dist(s,{x:p.at[0],z:p.at[1]})<8,id+' had to move '+dist(s,{x:p.at[0],z:p.at[1]}).toFixed(1)+' m');verify(!inside(s.x,s.z)&&!obstacle(s.x,s.z,.4),id+' is blocked')
}
verify(ground(...city.roads.find(r=>r[1].includes('Haldwani')&&r[2].length>100)[2][0])<-40,'Haldwani road descends')
console.log('Places are clear, valleys descend')
game.newGame();verify(S().active.id==='m01'&&S().weather==='rain')
walkAct('bag');verify(S().items.bag===1);stage('bag collected')
walkAct('Dev');verify(game.talking);talkThrough();verify(objective()===2)
walkAct('lodge');talkThrough();verify(S().done.includes('m01')&&S().money===1000);stage('The Last Bus Up')
const meet=(id,choice=0)=>{let p=game.people.find(p=>p.id===id);waypoint={x:p.x,z:p.z};travelTo(()=>dist(avatar,p)<2.6,id);waypoint=null;press('KeyE');verify(game.talking,id+' answers');talkThrough(choice)}
meet('dev');verify(S().active.id==='m02')
travelTo(()=>nearby()===vehicles[1]&&dist(avatar,vehicles[1].position)<2.2,'scooter');changeRide();verify(ride===vehicles[1])
for(let i=0;i<60*8;i++)if(objective()===0)one()
travelTo(()=>objective()>=2,'practice route');stage('practice route')
travelTo(()=>objective()>=3,'garage');for(let i=0;i<120;i++)one();changeRide();one();verify(!ride&&objective()===4)
walkAct('Kabir');talkThrough();verify(S().done.includes('m02'));stage('Borrowed Wheels')
meet('meera');verify(S().active.id==='m03');walkAct('milk');walkAct('bread');verify(S().items.milk&&S().items.bread);walkAct('Meera');talkThrough()
verify(objective()===3);let before=S().money;press('KeyE');verify(game.talking);talkThrough(0);verify(S().done.includes('m03')&&S().money===before-20+250);stage('Chai Before Work')
meet('dev');verify(S().active.id==='m04')
travelTo(()=>nearby()===vehicles[0]&&dist(avatar,vehicles[0].position)<3.2,'taxi');changeRide();verify(ride===vehicles[0])
travelTo(()=>objective()>=2,'pickup');talkThrough()
// A hard crash must fail the fare, and the retry must restore the checkpoint.
game.hit(200);one();verify(S().active.failed&&game.talking);press('Digit1');one();verify(!S().active.failed&&S().active.comfort===100&&ride===vehicles[0])
// Save in the middle of the mission, read it back.
game.save();const saved=JSON.parse(localStorage['naini.save']);verify(saved.active.id==='m04'&&saved.active.step===2&&saved.player.kind==='car')
travelTo(()=>!S().active||game.talking,'drive to Mallital');talkThrough();verify(S().done.length===4&&S().unlocked.includes('taxi'));stage('First Fare')
for(let i=0;i<60;i++)one();changeRide();verify(!ride)
game.job('taxi');verify(S().active.job);game.save();press('Escape');verify(screen==='pause')
for(const w of ['clear','cloudy','mist','rain','storm'])for(let h=0;h<24;h+=3){S().weather=w;S().hour=h;screen='hud';one();render();verify([sun.intensity,hemi.intensity,scene.fog.density,...sun.position.toArray()].every(Number.isFinite))}
// Setting the opening mission aside must not lose it.
if(S().active)game.story.abandon();S().done=[];game.newGame();game.story.abandon();screenMode('hud');$('journalBody').onclick;verify(game.story.available()[0].id==='m01')
console.log('Story, retry, shop, save and every weather at every hour OK in '+(ticks/60|0)+' simulated seconds')
