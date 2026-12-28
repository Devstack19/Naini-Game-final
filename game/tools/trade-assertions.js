// Money and what it buys: the shelf, the bank, gifts, hiring and owning a vehicle, a friend who comes along, work, and the cafe.
game.newGame();game.story.abandon();S_().free=true;S_().done.push('m01','fl3');S_().money=9000;S_().unlocked=['taxi','parcel'];wait(.5);S_().os.pay.shop='cash'
const shop=id=>game.shops.find(s=>s.id===id),D_=game.dealings,enter=(s,h=11)=>{reset_(...s.room.door,h);wait(1.2);walk(s.room.threshold,s.id+' threshold');walk(s.room.inside,s.id+' inside');walk(s.room.front,s.id+' counter',.5)},open_=s=>{hush();press('KeyE');end();verify(game.talk?.choices,'talking at '+s.id+' '+label())},opts=()=>game.talk?.choices?.map(c=>c.label)||[]
const friend=id=>{const p=game.people.find(p=>p.id===id);return p}
part_('shelf',()=>{
 const s=shop('t_kirana'),i=s.items.find(i=>i.keep);enter(s);const have=Com.shelf(S_(),s,i),had=S_().items[i.id]||0;verify(have>=2&&have<9,'a plausible shelf '+have)
 for(let n=0;n<have;n++){open_(s);pick(new RegExp('^'+i.name))}hush();verify(Com.shelf(S_(),s,i)===0&&S_().items[i.id]===have+had,'the shelf is empty');open_(s);verify(opts().some(l=>/sold out/.test(l)),'marked sold out');const m=S_().paise;pick(new RegExp('^'+i.name));verify(/last of it/.test(game.talk.lines[0][1])&&S_().paise===m,'nothing taken, nothing paid');hush()
 open_(s);(end(),game.talk.choices.some(c=>/Sell something/.test(c.label))||pick(/Something else/),pick(/Sell something/));pick(new RegExp('^'+i.name));verify(S_().paise===m+Com.fetches(i.price)*100&&S_().items[i.id]===have+had-1&&Com.shelf(S_(),s,i)===1,'sold back once');hush()
 S_().day++;verify(Com.shelf(S_(),s,i)>=2,'restocked the next day');S_().day--
 S_().items.boots=1;D_.gear('boots');verify(game.comfort.tire<.8,'boots save breath');delete S_().items.boots;verify(game.comfort.tire===1,'given away, no longer worn')
 S_().bank=100000;S_().paise=1000;open_(s);pick(new RegExp('^'+i.name));verify(S_().bank===100000-i.price*100&&S_().paise===1000&&S_().ledger.at(-1).bank,'paid from the bank when the pocket is short');hush();S_().money=9000
})
part_('bank',()=>{
 S_().bank=0;S_().money=1300;phone_();game.phone.show('bank');const row=re=>{const i=game.phone.rows.findIndex(r=>re.test(r.label));verify(i>=0,'row '+re);game.phone.press(i)};row(/Pay in ₹500/);verify(S_().bank===50000&&S_().paise===80000,'paid in');row(/Take out everything/);verify(S_().bank===0&&S_().paise===130000,'taken out');row(/Pay in ₹500/);row(/Pay in ₹500/);row(/Pay in ₹500/);verify(S_().bank===100000&&S_().paise===30000,'never below nought');game.phone.hide()
 Com.owe(S_(),{id:'x1',paise:4000,why:'test'});Com.owe(S_(),{id:'x1',paise:4000,why:'test'});S_().day++;S_().hour=9.5;wait(3);verify(S_().bank===104000&&!S_().pending.length,'arrives once');verify(!Com.owe(S_(),{id:'x1',paise:4000,why:'test'}),'and never again');S_().money=9000
})
part_('gift',()=>{
 reset_(-71,-43);const p=friend('kabir')?.here?friend('kabir'):friend('dev');wait(2);S_().items.towrope=1;S_().items.torch=1;const id=p.id,was=S_().rel[id]||0;avatar=point(p.x+1.1,p.z);one();press('KeyE');pick(/something for you/);pick(id==='kabir'?/Tow rope/:/torch/i);verify(S_().rel[id]>was&&!S_().items[id==='kabir'?'towrope':'torch'],'given and remembered');hush()
 press('KeyE');end();if(opts().some(l=>/something/.test(l))){pick(/something for you/);press('Digit1');verify(/already given/.test(game.talk.lines[0][1]),'one a day')}hush();const n=S_().bonds[id].known;for(let i=0;i<4;i++){press('KeyE');hush()}verify(S_().bonds[id].known===n,'saying hello again and again is one hello');verify(S_().bonds[id].log.length>=2,'and there is a record')
})
part_('garage',()=>{
 const s=shop('t_garage');enter(s);S_().paise=3000000;open_(s);pick(/Hire or buy/);pick(/by the day/);const m=S_().paise;pick(/Electric/);hush();verify(S_().fleet.length===1&&S_().paise===m-150000,'hired, deposit held '+(m-S_().paise)/100);const f=S_().fleet[0],v=vehicles.find(v=>v.userData.vid===f.vid);verify(v?.visible&&v.userData.model==='ev','it is at the door')
 open_(s);pick(/Hire or buy/);pick(/by the day/);pick(/Scooter/);verify(S_().fleet.length===1,'one hire at a time');hush()
 S_().items.shawl=1;const t=game.dealings.near;{const h=-v.rotation.y,q=[v.position.x-sin(h)*2.5,v.position.z+cos(h)*2.5];walk(s.room.inside,'inside');walk(s.room.threshold,'out');avatar=point(...q);one();verify(label()==='Open the boot','the boot: '+label());press('KeyE');{const B=game.bag;verify(B.shown&&B.other.name==='Boot','the boot next to the pack');B.sel='shawl';B.press({do:'store'});B.hide()}verify(f.boot.shawl===1&&!S_().items.shawl,'in the boot')}
 getIn(v);const c=cond(v),full=c.fuel,q0={...avatar};{const net=game.net;keys.KeyW=1;joy.y=1;for(let i=0;i<150;i++)one();joy.y=0;keys.KeyW=0;const low=c.fuel,u=speed;verify(u>5,'pulls away '+u);keys.KeyS=1;joy.y=-1;let best=c.fuel;for(let i=0;i<70&&speed>2;i++){one();best=max(best,c.fuel)}joy.y=0;keys.KeyS=0;verify(low<full&&best>low,'braking puts charge back '+[full,low,best])}
 game.save();const saved=JSON.parse(localStorage['naini.save']);verify(saved.fleet[0].boot.shawl===1&&saved.vehicles.some(x=>x.id===f.vid&&x.kept),'saved with its boot');dismount()
 v.userData.integrity=100;avatar=point(...s.room.door);speed=0;park(v,...bay(...s.room.door));enter(s);open_(s);pick(/Hire or buy/);const m2=S_().paise;pick(/Hand back/);verify(S_().fleet.length===0&&S_().paise>m2&&S_().paise<=m2+50000&&S_().items.shawl===1&&!vehicles.includes(v),'handed back, deposit and shawl returned '+(S_().paise-m2));hush()
 S_().paise=9000000;open_(s);pick(/Hire or buy/);pick(/Buy one/);pick(/Scooter/);hush();const g=S_().fleet[0];verify(g?.kind==='own','bought');open_(s);pick(/Hire or buy/);pick(/Wash, paint/);pick(/New paint/);pick(/Marigold/);hush();verify(vehicles.find(v=>v.userData.vid===g.vid).userData.color===0xd8912c&&vehicles.filter(v=>v.userData.vid===g.vid).length===1,'painted, still one of it')
 open_(s);pick(/Hire or buy/);pick(/Wash, paint/);pick(/Hill tyres/);hush();verify(cond(vehicles.find(v=>v.userData.vid===g.vid)).hill===1,'hill tyres')
 reset_(-160,-640);game.phone.show('vehicle',g.vid);const i=game.phone.rows.findIndex(r=>/brought/.test(r.label));game.phone.press(i);hush();verify(dist(vehicles.find(v=>v.userData.vid===g.vid).position,avatar)<50,'brought over');game.phone.hide()
 enter(s);park(vehicles.find(v=>v.userData.vid===g.vid),...bay(...s.room.door));open_(s);pick(/Hire or buy/);const m3=S_().paise;pick(/^Sell the/);pick(/Sell for/);hush();verify(!S_().fleet.length&&S_().paise>m3&&S_().paise<m3+3800000*.65,'sold for less than it cost')
})
part_('friend',()=>{
 reset_(-71,-43,10);S_().weather='clear';wait(2);const p=friend('meera');verify(p.here,'Meera is about');avatar=point(p.x+1.2,p.z);one();press('KeyE');pick(/Come along/);end();hush();const C_=D_.company;verify(C_.is(p),'comes along')
 const a0={...avatar};goTo({x:-60,z:-41},'a stroll');let far=0;for(let i=0;i<240;i++){one();far=max(far,dist(p,avatar))}verify(dist(p,avatar)<4&&far<30,'keeps up '+dist(p,avatar).toFixed(1))
 const v=vehicles.find(v=>!v.userData.bike&&dist(v.position,avatar)<60)||vehicles[0];getIn(v);wait(.3);verify(C_.state==='aboard'&&p.g.parent===v,'takes the other seat: '+C_.state);dismount();wait(.4);verify(p.g.parent===scene&&dist(p,avatar)<4,'gets out too '+dist(p,avatar))
 const e=outings.piers[0].end;travel(e.x-4,e.z);avatar=point(e.x,e.z);p.x=e.x-1.5;p.z=e.z;wait(1);const boat_=game.reach();press('KeyE');pick(/Row yourself/);wait(1);verify(outings.boating&&C_.state==='aboard'&&p.g.parent===outings.hull,'sits in the stern');joy.y=1;wait(4);joy.y=0
 {const pier=outings.piers[0];outings.state.boat.x=pier.out.x;outings.state.boat.z=pier.out.z;outings.state.boat.u=outings.state.boat.v=0;wait(.1);verify(/Tie|ashore|up/i.test(label()),'at the pier: '+label());press('KeyE');wait(.5)}verify(!outings.boating&&p.g.parent===scene,'back on the pier '+[outings.boating,C_.state,p.g.parent===scene])
 while(C_.shared<80)wait(5);avatar=point(p.x+1,p.z);const r=S_().rel.meera||0;for(let i=0;i<8&&!/Meera/.test(label());i++)wait(.3);press('KeyE');if(!game.talk)D_.along(p);pick(/stop here/);hush();verify(!C_.of&&S_().rel.meera===r+1&&S_().bonds.meera.shared===1,'an outing together is remembered')
})
part_('work',()=>{
 const s=shop('m_cafe');enter(s);S_().day=8;const m=S_().paise;open_(s);pick(/Ask about work/);pick(/rush/);hush();const J=D_.shift;verify(J.on&&J.state.tables.length===3,'guests at the tables');let guard=0
 const near=(q,l)=>walk([q.x,q.z],l,1.05)
 while(J.on&&guard++<90){const T=J.state;if(T.making){wait(.4);continue}
  const serve=T.tables.find(g=>T.hands.includes(g.kind)&&g.phase==='wait'),ask=T.tables.find(g=>g.phase==='ask'),make=T.tables.find(g=>g.phase==='wait'&&!T.hands.includes(g.kind));let q=null
  if(serve)q=serve.q;else if(ask)q=ask.q;else if(make)q=T.r.work[{coffee:'machine',chai:'machine',chocolate:'machine',cake:'case',noodles:'hatch',sandwich:'hatch'}[make.kind]];if(!q){wait(1);continue}
  near(q,'to work');if(J.on&&!/Shop|Sit/.test(label()))press('KeyE');wait(.2)}
 verify(!J.on,'the rush ends');const L=S_().ledger.filter(l=>l.why==='Cafe shift');console.log('   served '+S_().skill.cafe+' for ₹'+L.map(l=>l.paise/100));verify(L.length===1&&S_().skill.cafe>=5,'paid once for five or more');hush();walk(s.room.front,'counter again',.5)
 open_(s);pick(/Ask about work/);pick(/rush/);verify(!J.on,'once a day');hush()
 const g=shop('t_garage');enter(g);open_(g);pick(/Ask about work/);pick(/Find the fault/);for(let i=0;i<3;i++){end();press('Digit1');end();press('KeyE')}hush();verify(S_().ledger.filter(l=>l.why==='Workshop hours').length===1,'workshop pays')
 S_().paise=0;S_().bank=0;const c=shop('cafe');enter(c);open_(c);pick(/Ask about work/);pick(/Wash up/);wait(2.5);verify(S_().paise===12000,'a way to earn with nothing in the purse '+S_().paise)
 S_().phone.photos.push({subject:'Naina Devi Temple',img:'',day:8,hour:7,weather:'fog',x:0,z:0,yaw:0});const b=shop('m_books');enter(b);open_(b);pick(/photographs/);pick(/Naina/);hush();verify(S_().pending.length===1,'paid in the morning');open_(b);pick(/photographs/);verify(!opts().some(l=>/Naina/.test(l)),'a picture sells once');hush();S_().day++;S_().hour=9.2;wait(3);verify(S_().bank>15000,'and it came')
})
part_('cafe',()=>{
 S_().weather='clear';S_().money=9000;S_().day=2;const s=shop('m_cafe');enter(s,10);open_(s);pick(/buy a share/);pick(/^Pay/);hush();const B=S_().biz;verify(B&&B.cash===50000&&Com.balanced(B),'the till is counted');S_().hour=15;wait(3);verify(B.today.sold>5&&Com.balanced(B),'serves by itself '+B.today.sold)
 phone_();game.phone.show('bizstock');const o=game.phone.rows.findIndex(r=>r.label==='Milk');const cash=B.cash;game.phone.press(o);verify(B.orders.length===1&&B.cash===cash-36000,'ordered from the till');game.phone.hide();const milk=B.stock.milk;S_().hour=19;wait(3);verify(!B.orders.length&&B.stock.milk>milk-40,'delivered once')
 S_().hour=22;wait(3);verify(B.books.length===1&&Com.balanced(B),'the day is closed');game.save();const t=JSON.parse(localStorage['naini.save']);verify(t.biz.books.length===1&&t.biz.cash===B.cash,'in the save');S_().hour=11
})
console.log('Trade OK')
