// The computers of the town, used the way a player uses them: walk in, book, sit, press what is on the screen, stand up, walk out.
{
screen='hud';game.newGame();game.story.abandon();S().money=6000;S().weather='clear';S().day=3
const desk_=game.cyber,D=desk_.D,pc=desk_.pahad,store_=id=>game.shops.find(p=>p.id===id),app=n=>pc.windows.find(w=>w.app===n),on=(a,b,w)=>{verify(pc.act(a,b,w)!==false,'no action '+a);one()},has_=re=>re.test(pc.html),cash=()=>S().paise
const enter=id=>{const p=store_(id);travel(...p.room.inside);avatar=point(...p.room.inside);one()},hours_=h=>{S().hour=h;one()}
const freeNow=(need=1)=>{for(let h=S().hour;h<20.5;h+=.25){S().hour=h;const t=desk_.room.terminals.find(t=>D.seat(S(),t.n).state==='free'&&!D.sitter(S(),t.n,D.now(S())+need-.05)&&!D.sitter(S(),t.n,D.now(S())+need/2));if(t)return t}return null}
hours_(10);enter('cyber');wait(3);verify(desk_.room,'the cafe is there');verify(desk_.room.terminals.length>=6,'terminals '+desk_.room.terminals.length)
part_('book',()=>{
 const p=store_('cyber');walk(p.room.front,'to the counter');verify(/attendant/.test(label()),label());press('KeyE');pick(/seat for later/);pick(/Number \d/);end();const s=D.net(S()).sits.at(-1);verify(s?.state==='booked','booked ahead');verify(D.board(S()).seats,'board');hush()
 const was=cash();D.net(S()).sits.length=0;void was
})
let poster=null,jobId=null
part_('first',()=>{
 enter('cyber');const t=freeNow(1);verify(t,'a free terminal today');const was=cash();walk(t,'to terminal '+t.n,.45);verify(/Use terminal/.test(label()),label());press('KeyE');pick(/An hour  /);wait(1);verify(pc.open&&pc.account==='ayaan','signed in as oneself');verify(was-cash()===3000,'an hour paid once');verify(game.talking,'the town waits while one types')
 const at_={...avatar};keys.KeyW=1;wait(1);keys.KeyW=0;verify(dist(at_,avatar)<.05,'typing does not walk')
 on('app','pages');on('design','poster');on('el','2');pc.input('words','Winter jackets are here');one();poster=app('pages').file;verify(D.person(S(),'ayaan').files[poster].data.els[2].text==='Winter jackets are here','the words are on the sheet');verify(has_(/Winter jackets/),'and on the screen');on('undo','');verify(D.person(S(),'ayaan').files[poster].data.els[2].text==='New jackets','undo');on('el','2');pc.input('words','Winter jackets are here')
 on('toprint',poster);const c=cash();on('print','');jobId=D.net(S()).jobs.at(-1).id;verify(cash()===c,'nothing paid yet');wait(8,()=>D.tray(S()).length);verify(D.tray(S()).length===1&&c-cash()===1500,'one colour page, paid once: '+(c-cash()))
 on('app','thread');pc.input('src','say("mine")\nrepeat 40 { say(1) }');on('runcode','');wait(3);verify(app('thread').out.lines[0]==='mine','it ran');on('savecode','')
 on('app','web');on('go','search/jacket');verify(has_(/Results for/),'search');on('go','market');verify(has_(/On the shelves today/),'market')
 on('app','files');on('app','ridge');on('drive','wait');const steps=app('ridge').g.s.t;verify(steps>0,'the game moved')
 S().hour=D.net(S()).sits.at(-1).until%24-.1;wait(2);verify(has_(/min left/),'the time shows');S().hour=D.net(S()).sits.at(-1).until%24+.01;wait(1);verify(!pc.open,'time is up and the screen closes');verify(!seated,'and one stands up');verify(!game.talking,'and can walk')
})
part_('second',()=>{
 S().who='kabir';S().money=2000;const t=freeNow(1);verify(t,'free again');avatar=point(t.x,t.z);desk_.start(D.book(S(),{seat:t.n,from:D.now(S()),hours:1}).ok);wait(1);verify(pc.open&&pc.account==='kabir','the second person');const all=JSON.stringify(D.person(S(),'kabir'));verify(!/Winter jackets|mine/.test(all),'nothing of the first');verify(!pc.windows.length,'no windows of the first')
 on('app','files');for(const f of ['designs','programs','papers','pictures']){on('open',f);verify(!has_(/Winter|My program/),'nothing in '+f)}on('app','mail');on('app','scan');verify(!has_(/Winter/)&&!has_(/Poster/),'no pages of the first');verify(pc.act('open',poster)!==undefined&&!has_(/Winter/),'another account opens nothing')
 on('menu','');on('end','');verify(!pc.open,'left');verify(D.tray(S()).length===0,'the tray is not theirs');S().who='ayaan'
})
part_('again',()=>{
 const t=freeNow(1);verify(t,'free a third time');avatar=point(t.x,t.z);desk_.start(D.book(S(),{seat:t.n,from:D.now(S()),hours:1}).ok);wait(1);verify(pc.windows.length>=4,'the windows are as they were: '+pc.windows.length);on('app','files');on('open','designs');verify(has_(/Poster/),'and the files');on('app','ridge');verify(app('ridge').g.s.t>0,'the paused game goes on');on('stand','');verify(!pc.open,'stood up')
 const tray=desk_.uses.find(u=>u.label()==='Take your pages');verify(tray,'a tray');walk(tray,'to the tray',.6);verify(label()==='Take your pages',label());press('KeyE');one();verify(S().items.sheet===1,'one sheet in the hand');verify(S().ledger.filter(l=>l.id==='print:'+jobId).length===1,'one charge')
})
part_('wall',()=>{
 S().hour=max(10.2,S().hour);desk_.letters();const M=()=>D.person(S(),'ayaan').mail,ask=M().find(m=>m.key==='wool-poster');verify(ask,'the wool shop has written');avatar=point(...store_('wool').room.front);travel(...store_('wool').room.front);avatar=point(...store_('wool').room.front);one()
 desk_.pahad.start({who:'ayaan',role:'home'});on('app','mail');on('read',ask.id);on('yes',ask.id);on('stand','')
 verify(/Kumaon Woollens/.test(label()),label());press('KeyE');end();const c=()=>game.talk.choices.findIndex(q=>/Put up a poster/.test(q.label));if(c()<0)pick(/Something else/);pick(/Put up a poster/);pick(/Poster/);hush();one();verify(D.onWall(S(),'wool')?.name,'it hangs');verify(!S().items.sheet,'and is no longer carried');verify(M().some(m=>m.subject==='The poster is up'),'the shop thanks');const n=S().pending.filter(q=>q.id.startsWith('job:')).length;desk_.letters();verify(n===1&&S().pending.filter(q=>q.id.startsWith('job:')).length===1,'paid once')
 S().day++;S().hour=13.5;desk_.letters();desk_.letters();verify(M().filter(m=>/asked about/.test(m.subject)).length===1,'next morning somebody asked, once');const j=M().find(m=>m.key==='jacket');verify(j,'a jacket to measure')
 const was=cash();desk_.pahad.start({who:'ayaan',role:'home'});on('app','mail');on('read',j.id);on('yes',j.id);on('stand','');verify(was-cash()===90000,'paid '+(was-cash()));S().day++;S().hour=11;one();avatar=point(...game.threads.glass().at);one();verify(label()==='Try the jacket on',label());press('KeyE');pick(/That is right/);hush();verify(S().items.jacket===1,'the jacket');verify(!game.threads.near(avatar),'once')
})
part_('save',()=>{
 game.save();const T=JSON.parse(localStorage['naini.save']||Object.entries(localStorage).find(([k,v])=>/^naini/.test(k)&&/"net"/.test(v))[1]);verify(D.onWall(T,'wool')?.name,'the poster is in the save');verify(Object.values(T.net.people.ayaan.files).some(f=>/Poster/.test(f.name)),'and the draft')
})
part_('market',()=>{
 pc.start({who:'ayaan',role:'home'});const c=D.catalogue(S(),game.data.stores).find(q=>q.stock>1&&q.price<900),was=cash();on('go','market');on('buy',c.key+'|post');verify(was-cash()===(c.price+40)*100,'paid with postage');const o=D.net(S()).orders.at(-1);on('stand','');S().day=o.due;S().hour=11;const p=store_('post');travel(...p.room.front);avatar=point(...p.room.front);one();press('KeyE');pick(/Anything for me/);end();hush();verify(o.state==='got'&&S().items[o.item]>=1,'the parcel came: '+o.state)
 pc.start({who:'ayaan',role:'home'});on('sell','item|'+o.item);const f=D.net(S()).offers.at(-1);verify(f.state==='open','offered');on('stand','');let d=0;while(f.state==='open'&&d++<40){S().day++;wait(2.2)}verify(f.state==='sold','sold after '+d+' days');verify(S().pending.concat(S().ledger).filter(q=>q.id==='sale:'+f.id).length===1,'paid once')
})
part_('counter',()=>{
 S().hour=11;enter('cyber');const p=store_('cyber');walk(p.room.front,'to the counter');press('KeyE');end();if(!game.talk.choices.some(q=>/Mind the desk/.test(q.label)))pick(/Something else/);pick(/Mind the desk/);wait(.5);verify(pc.open&&pc.role==='attendant','behind the desk');on('onduty','');const was=cash();let done=0;for(let i=0;i<32;i++){S().hour+=.07;wait(.3);for(const a of D.asks(S()).slice())while(D.net(S()).asks.includes(a)&&a.todo.length)on('serve',a.id);done=D.net(S()).shop.served.length}verify(done>=3,'served '+done);on('offduty','');verify(cash()>was,'a share of the till');on('mend','4');verify(D.seat(S(),4).state!=='faulty','number four works');on('stand','')
})
part_('home',()=>{
 const h=homes.homes.find(h=>h.id==='ayaan');verify(h.r.laptop,'a laptop at home');avatar=point(h.r.laptop.x,h.r.laptop.z);travel(avatar.x,avatar.z);avatar=point(h.r.laptop.x,h.r.laptop.z);one();const u=desk_.near(avatar);verify(u?.label==='Sit down','divan: '+u?.label+' reach '+label());u.run();wait(.5);verify(seated&&!pc.open&&label()==='Use the laptop','seated: '+label());joy.y=1;wait(.3);joy.y=0;verify(!seated,'walking off gets up');one();desk_.near(avatar).run();wait(.3);press('KeyE');wait(.5);verify(pc.open&&pc.role==='home','open');on('app','loom');const L=app('loom').g;verify(L,'loom');on('stand','');verify(!pc.open&&!seated,'up again')
})
part_('detour',()=>{
 const E=earth_;pc.start({who:'ayaan',role:'home'});on('go','works');verify(has_(/Nothing on the list today|·/),'works page');on('go','buses');verify(has_(/Up the lake/),'timetable');on('go','no such place');verify(has_(/Results for|No such/),'unknown address');on('stand','');void E
})
console.log('Pahad Desk: seats, files, printing, posters, letters, orders, counter and laptop OK')
}
