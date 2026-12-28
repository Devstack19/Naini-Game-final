// Errands that cross the whole town: a jacket and a poster at the wool shop, then one shut road that everybody has to live with.
{
screen='hud';game.newGame();game.story.abandon();S().money=9000;S().weather='rain';S().day=3;S().hour=15
const T=game.threads,D=game.cyber.D,store_=id=>game.shops.find(p=>p.id===id),cash=()=>S().paise+S().bank,ledger=id=>S().pending.concat(S().ledger).filter(l=>l.id===id).length
const letters_=(who,from)=>S().phone.threads[from]?.filter(m=>!m.me)||[],enter=id=>{const p=store_(id);travel(...p.room.inside);avatar=point(...p.room.inside);one()}
const toOwner=id=>{avatar=point(...store_(id).room.front);one();verify(new RegExp(store_(id).keeper.split(' ')[0]+'|'+store_(id).name).test(label()),id+': '+label());press('KeyE');end()},ask=re=>{end();if(!game.talk.choices.some(c=>re.test(c.label)))pick(/Something else/);pick(re)}
const reload_=()=>{game.save();const T_=load_(localStorage);verify(T_&&!T_.recovered,'the save opens');for(const k of Object.keys(S_()))delete S_()[k];Object.assign(S_(),T_);earth_.hydrate();one()}
let order=null
part_('jacket',()=>{
 enter('wool');toOwner('wool');let was=cash();ask(/A jacket cut to fit/);pick(/At the wrist/);hush();verify(was-cash()===90000,'paid once: '+(was-cash()));order=S().net.orders.at(-1);verify(order.item==='jacket'&&order.fit.want===2,'one order');verify(!T.order(2)&&S().net.orders.filter(o=>o.item==='jacket').length===1,'never two')
 verify(!T.near(point(...T.glass().at)),'nothing to try on today');S().day++;S().hour=10.2;wait(2.5);const M=letters_('ayaan','wool');verify(M.length===1&&/jacket is ready/.test(M[0].text),'she writes, once');wait(3);verify(letters_('ayaan','wool').length===1,'not again')
 avatar=point(...T.glass().at);one();verify(label()==='Try the jacket on',label());const worn=S().worn;press('KeyE');verify(S().worn!==worn,'it is on');const cm=order.fit.cm;pick(/Take the sleeves up/);verify(order.fit.cm===cm-2,'shorter');pick(/Let them down/);verify(order.fit.cm===cm,'and longer')
 pick(/Take the sleeves up/);pick(/Leave it for now/);hush();verify(S().worn===worn&&!S().items.jacket&&order.state==='placed','left, in the old clothes');reload_();order=S().net.orders.find(o=>o.id===order.id);verify(order.fit.cm===cm-2,'the pins are in the save')
 avatar=point(...T.glass().at);one();was=cash();press('KeyE');pick(/Take the sleeves up/);pick(/Take the sleeves up/);pick(/That is right/);hush();verify(S().items.jacket===1&&cash()===was,'sewn, nothing more to pay');verify(S().net.people.ayaan.fit===order.fit.cm&&order.state==='got','the cut is kept: '+order.fit.cm);verify(!T.near(avatar),'once')
 reload_();verify(S().items.jacket===1&&S().net.people.ayaan.fit===order.fit.cm,'after a reload too')
})
part_('poster',()=>{
 // The poster goes up through the desk check; here it already hangs and the shop has thanked for it.
 const f=D.make(S(),'ayaan',{name:'Shawls',kind:'design',in:'papers',data:{size:'poster',bg:'#234',els:[]}}).ok;S().net.asks_=[{id:'a900',kind:'poster',store:'wool',who:'ayaan',rs:420,state:'done',day:S().day}];S().items.sheet=1;S().net.sheets.push({id:'h900',who:'ayaan',file:f.id,name:'Shawls',doc:f.data,day:S().day});const h=D.hang(S(),'h900','wool');verify(D.onWall(S(),'wool'),'it hangs '+JSON.stringify(h)?.slice(0,80))
 wait(1.5);verify(!T.asking(),'nobody on the same day');S().day++;S().hour=10.5;enter('wool');wait(1.5);verify(T.caller,'somebody stands by the poster');verify(roomAt(T.caller.x,T.caller.z)?.store.id==='wool','inside the shop');verify(!obstacle(T.caller.x,T.caller.z,.2),'not in the furniture')
 const c=T.caller;let at=null;for(let k=0;k<16&&!at;k++){const q=point(c.x+sin(k*PI/8)*.95,c.z+cos(k*PI/8)*.95);if(!obstacle(q.x,q.z,.25)&&roomAt(q.x,q.z))at=q}verify(at,'room to stand');avatar=at;one();verify(label()==='Talk to the customer by the poster',label());press('KeyE');hush();one();verify(ledger('sale:a900')===1,'sold once');wait(1.5);verify(!T.caller,'and gone');S().hour=14;game.cyber.letters();game.cyber.letters();verify(ledger('sale:a900')===1,'the letter pays nothing more');verify(D.person(S(),'ayaan').mail.filter(m=>/asked about/.test(m.subject)).length===1,'one letter');reload_();verify(ledger('sale:a900')===1,'nor does a reload')
})
part_('clip',()=>{
 reset_(hub.x,hub.z+4,11);game.phone.show('gallery');const i=game.phone.rows.findIndex(r=>/Film a clip/.test(r.label));game.phone.press(i);one();verify(label()==='Film a clip',label());press('KeyE');wait(3.5);const p=S().phone.photos.at(-1);verify(p.frames?.length===6,'six pictures');verify(/^Clip: /.test(p.subject),p.subject);game.lens=false
 const n=D.unload(S(),'ayaan').n;verify(n>=1,'on the desk');const f=Object.values(D.person(S(),'ayaan').files).find(f=>f.kind==='clip');verify(f?.data.frames.length===6,'as a clip');verify(!D.unload(S(),'ayaan').n,'once')
})
part_('umbrella',()=>{
 S().items.umbrella=1;S().weather='rain';const c0=game.comfort;S().items.umbrella=0;verify(JSON.stringify(c0)!==JSON.stringify(game.comfort),'rain is easier under it')
})
part_('page',()=>{
 // A printed page can be given to somebody one knows. It leaves the hand once.
 const n=D.mine(S()).length;S().net.sheets.push({id:'h950',who:S().who,name:'Lake at dawn',doc:{size:'postcard',bg:'#345',els:[]},day:S().day});S().items.sheet=D.mine(S()).length;const h=D.hand(S(),'h950','dev');verify(h?.name==='Lake at dawn'&&D.mine(S()).length===n&&!D.hand(S(),'h950','dev'),'given once');verify(S().net.given.at(-1).to==='dev','and remembered')
})
part_('road',()=>{
 const E=earth_,H=game.holdings;hush();S().weather='clear';S().day=12;S().hour=9;one()
 const P=data.plots.find(p=>E.sites.some(s=>hypot(s.x-p.at[0],s.z-p.at[1])<690)),o=store_('post'),near=E.sites.filter(s=>hypot(s.x-o.x,s.z-o.z)<690);verify(P,'a plot by a watched road');verify(near.length,'the post office lies by a watched road')
 for(const I of E.open()){I.phase='done';I.shut=[]}E.hydrate()
 const s=near[0];S().post.push({id:'q901',who:'ayaan',due:S().day,item:'books',n:1,name:'A box of books',order:'o901'});S().net.orders.push({id:'o901',who:'ayaan',store:'post',item:'books',n:1,ship:'post',state:'placed',placed:S().day-1,due:S().day,name:'A box of books'})
 const I=E.start(s,'slide',S().day,true);wait(3);const q=S().post.find(q=>q.id==='q901');verify(q.due===S().day+1&&q.held[0]===I.id,'held a day for '+I.id);verify(S().net.orders.find(o=>o.id==='o901').due===q.due,'the order says the same');verify(letters_('ayaan','post').some(m=>/closed/.test(m.text)),'the post writes');wait(4);reload_();wait(3);const q2=S().post.find(q=>q.id==='q901');verify(q2.due===S().day+1&&q2.held.length===1,'held once, even after a reload')
 S().day++;S().hour=10;wait(3);verify(S().post.find(q=>q.id==='q901').due===S().day,'the next day it comes by the long way')
})
console.log('Threads OK')
}
