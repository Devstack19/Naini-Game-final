// Free days: the notice boards, the clubs, the postcards and the three small mysteries, played by walking to them.
{
screen='hud';game.newGame();game.story.abandon();S().money=5000;S().weather='clear';S().day=3;S().hour=12
const L=game.lore,me=()=>L.mine(),bank=()=>S().paise+S().bank,sales=id=>S().pending.concat(S().ledger).filter(l=>l.id===id).length
const go_=(q,h)=>{hush();travel(q.x,q.z);avatar=point(q.x,q.z);if(h!=null)S().hour=h;one();one()},place=id=>data.places[id].at,near_=id=>{const [x,z]=place(id);go_({x,z})}
const again=()=>{game.save();const T_=load_(localStorage);for(const k of Object.keys(S_()))delete S_()[k];Object.assign(S_(),T_);one()}
part_('places',()=>{
 for(const [k,q] of L.spots){verify(!inside(q.x,q.z),k+' in the lake');verify(roadAt(q.x,q.z).gap>-.2||/^b:/.test(k),k+' stands on a road '+roadAt(q.x,q.z).gap);let ok=false;for(let i=0;i<16&&!ok;i++){const x=q.x+sin(i*PI/8)*1.1,z=q.z+cos(i*PI/8)*1.1;ok=!obstacle(x,z,.25)}verify(ok,k+' can be reached')}
})
part_('clubs',()=>{
 const q=L.spots.get('b:arrival');go_(q);verify(/Read the notice board/.test(label()),label());press('KeyE');const was=bank();pick(/Join Ridge Walkers/);hush();verify(was-bank()===20000,'the fee, once');verify(!L.join('walk'),'not twice')
 const s=L.state('walk'),C=me().clubs.walk;verify(s.n===0,'nothing walked');const p0={...avatar};keys.KeyW=1;wait(8);keys.KeyW=0;const d=dist(p0,avatar);verify(C.walked>d*.8&&C.walked<d*1.3+2,'steps count: '+C.walked+' for '+d.toFixed(1));travel(-1000,-1200);one();one();const w0=C.walked;verify(w0<d*1.3+8,'a jump does not: '+w0)
 C.walked=s.t[1];go_(q);press('KeyE');pick(/Sign the list of Ridge/);hush();const W=Math.floor((S().day-1)/7);verify(sales('club:ayaan:walk:'+W)===1&&!L.claim('walk'),'paid once a week');again();verify(!L.claim('walk'),'nor after a reload')
 for(let i=0;i<2;i++){S().day+=7;one();wait(.1);verify(me().clubs.walk.walked<5,'a new week starts at nought');me().clubs.walk.walked=9000;verify(L.claim('walk'),'week '+i)}verify(S().items.badge_walk===1,'the badge')
 L.join('lens');const t=L.state('lens').t;for(let i=0;i<3;i++)S().phone.photos.push({subject:'The lake from here',day:S().day,hour:t[0].includes('sunset')?19:7,weather:'fog',x:i,z:0});verify(L.state('lens').ready,'three pictures: '+t[0])
})
part_('cards',()=>{
 let n=0;for(const [k,q] of L.spots)if(/^c\d/.test(k)){go_(q);verify(label()==='Take the postcard',k+' '+label());press('KeyE');hush();n++;verify(Object.keys(me().cards).length===n,'card '+n);one();verify(label()!=='Take the postcard','once')}verify(n===8&&S().items.card_set===1&&S().items.postcards>=1,'a set of eight')
})
const END={bell:/hands are cold/,umbrella:/Leave one/,clock:/Leave the clock/}
for(const id of ['bell','umbrella','clock'])part_(id,()=>{
 const K=data_tales[id];go_(L.spots.get('b:flats'),12);press('KeyE');pick(new RegExp(K.title.replace('?','.')));pick(/I will look/);hush();verify(L.tale(id),'begun')
 for(let i=0;i<K.steps.length;i++){const s=K.steps[i];near_(s.at)
  if(s.wet){S().weather='clear';one();verify(!/umbrella/.test(label()),'not while it is dry');S().weather='rain';one()}else{S().hour=s.from>3?s.from-1:s.to+1;one();verify(label()!==s.label,'too early');S().hour=s.from+.2;one()}
  if(i===1){game.phone.show('tale',id);const k=game.phone.rows.findIndex(r=>/hint/.test(r.label));verify(k>=0,'a hint is offered');game.phone.press(k);verify(game.phone.rows.some(r=>r.label===s.hint),'and given');game.phone.hide();again()}
  if(s.photo){game.lens=true;one();press('KeyE');game.lens=false;wait(.4)}else{verify(label()===s.label,s.label+' / '+label());press('KeyE')}
  verify(game.talk,'something is said at '+s.at);if(i<K.steps.length-1){hush();verify(L.tale(id).step===i+1&&L.tale(id).clues.length===i+1,'step '+(i+1))}else{press('Backspace');end();pick(/Think about it/);hush();verify(!L.tale(id).how,'undecided');S().day++;near_(s.at);one();verify(/^Decide/.test(label()),label());const c=S().rep.town;press('KeyE');pick(END[id]);hush();verify(L.tale(id).how&&S().rep.town>c,'settled')}}
 const who=K.end.find(e=>e[1]===L.tale(id).how)[2][0],n=(S().phone.threads[who]||[]).length;S().day+=2;S().hour=12;S().weather='clear';wait(.3);verify((S().phone.threads[who]||[]).length===n+1,'a message comes of it');wait(.3);again();wait(.3);verify((S().phone.threads[who]||[]).length===n+1,'once')
})
part_('talk',()=>{
 // Conversations are framed line by line, and the camera always comes back.
 settings.opt.calm=false;hush();const p=game.people.find(p=>p.id==='meera')||game.people.find(p=>p.here);verify(p,'somebody to talk to');S().hour=12;S().day++;one();travel(p.x+1.2,p.z+1.2);avatar=point(p.x+1.2,p.z+1.2);one();const s0=staged();verify(!s0,'no staging without talk')
 game.say([[p.id,'One.'],['you','Two.'],[p.id,'Three.'],[p.id,'Four.']],null,[{label:'Good'}]);let n=0;verify(game.talk.with===p,'the one who stands here');for(let i=0;i<4;i++){const s=staged();if(s){n++;verify(!obstacle(s.p[0],s.p[2],.15)&&s.pitch>-1&&s.pitch<1,'a clear view')}if(i<3)press('KeyE')}verify(n>=2,'framed '+n);press('Digit1');one();verify(!game.talk&&!staged(),'and the camera is back')
 console.log('   framed with '+p.name)
})
console.log('Lore OK')
}
