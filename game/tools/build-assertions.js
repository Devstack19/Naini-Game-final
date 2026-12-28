// Land and houses, used the way a player uses them: look at a slope, buy it, draw, pay, wait, take the keys, live, let, change, take down.
{
screen='hud';game.newGame();game.story.abandon();S().money=9000;S().weather='clear';S().day=3
const H=game.holdings,G=sites_,plotOf_=id=>data.plots.find(p=>p.id===id),h=()=>H.of('snowview'),st=()=>G.byId.snowview,cash=()=>S().paise+S().bank
const sitesPlan=(k,id)=>so_(ST_[k](plotOf_(id)),plotOf_(id))
const stand_=(id='snowview')=>{const s=G.byId[id];travel(...s.board);avatar=point(...s.board);one()},rows=()=>game.phone.rows,tap=re=>{const i=rows().findIndex(r=>re.test(r.label));verify(i>=0,'no row '+re+' in '+JSON.stringify(rows().map(r=>r.label)));game.phone.press(i);one()}
const draw=()=>planner_.drawing,pen=(tool,a,b)=>{const D=draw();D.tool=tool;D.press(...a);if(b){D.drag(...b);D.release()}else D.release?.();planner_.draw()},near_=(o,u,v)=>hypot(o.u-u,o.v-v)<.3
const day_=(n=1)=>{for(let i=0;i<n;i++){S().day++;S().hour=10;S().weather='clear';wait(.7)}},until=(f,n,what)=>{let k=0;while(!f()){verify(k++<n,what+' took more than '+n+' days');day_()}return k}
part_('land',()=>{
 for(const p of data.plots){const s=G.byId[p.id];verify(!inside(...p.at),p.id+' is on land');verify(!PREMISES.some(q=>hypot(q.at[0]-p.at[0],q.at[1]-p.at[1])<14),p.id+' is no shop');for(const [u,v] of p.edge){const [x,z]=s.f.out(u,v);verify(!inside(x,z),p.id+' in the lake');if(v>1)verify(roadAt(x,z).gap>.3,p.id+' lies on a road at '+[u,v]+' gap '+roadAt(x,z).gap.toFixed(1))}
  let blocked=0;for(let u=p.u0+1;u<p.u1;u+=1)for(let v=1;v<p.d-1;v+=1)if(obstacle(...s.f.out(u,v),.3))blocked++;verify(!blocked,p.id+' is not empty: '+blocked);verify(roadAt(...s.f.out(0,-1.8)).gap<4,p.id+' has a road, gap '+roadAt(...s.f.out(0,-1.8)).gap.toFixed(1))}
 phone_();tap(/^Land$/);tap(/Snowview/);verify(rows().find(r=>r.label==='Buy').off,'nobody buys unseen land');game.phone.hide();one()
 stand_();verify(label()==='Look at the land',label());press('KeyE');one();const c=cash();tap(/^Buy$/);verify(!h()&&cash()===c,'too poor to buy');S().money=600000;tap(/^Buy$/);verify(h()?.how==='own'&&c+60000000-900000-cash()===11500000,'paid once: '+(600000*100-cash()));verify(!H.buy('snowview','own'),'not twice');game.phone.hide();one();verify(label()==='Your land: draw a plan',label())
})
part_('plan',()=>{
 press('KeyE');one();tap(/Draw a plan/);verify(planner_.on&&game.talking,'the board is open');const D=draw();planner_.act('starter','stay');verify(!planner_.faults.length,JSON.stringify(planner_.faults));verify(D.plan.levels.length===2,'two storeys')
 const at_={...avatar};keys.KeyW=1;wait(1);keys.KeyW=0;verify(dist(at_,avatar)<.05,'the pen does not walk')
 // a window made wider and lower, by measure and by hand
 const w=D.plan.levels[0].windows[0];D.go(0);pen('pick',[w.u,w.v]);verify(D.sel===w.id,'the window is in hand: '+D.sel);D.size('w',2);D.size('sill',.6);verify(D.find(w.id)[1].w===2,'wider');planner_.draw();verify(!planner_.faults.length,JSON.stringify(planner_.faults))
 // the upstairs bathroom goes, a guest room is drawn in its place
 D.go(1);const b=D.plan.levels[1].rooms.find(r=>r.use==='bath'),B_={...b};D.sel=b.id;D.remove();for(const o of [...D.plan.levels[1].windows,...D.plan.levels[1].doors].filter(o=>o.u>b.u-.1&&o.v<b.v+b.d-.1&&o.u>b.u-.05))D.remove(o.id);planner_.draw();verify(!planner_.faults.length,'without it: '+JSON.stringify(planner_.faults))
 D.use='guest';pen('room',[B_.u,B_.v],[B_.u+B_.w,B_.v+B_.d]);const r=D.plan.levels[1].rooms.find(r=>near_(r,B_.u,B_.v));verify(r?.use==='guest'&&r.w===B_.w,'the room is drawn');verify(planner_.faults.some(f=>/Nobody can get into/.test(f.text)&&f.id===r.id),'a room without a door is refused')
 pen('door',[B_.u,B_.v+1.5]);pen('window',[B_.u+B_.w,B_.v+1.5]);verify(!planner_.faults.length,JSON.stringify(planner_.faults))
 // stairs turned into a wall are refused where they stand, and undone
 D.go(0);const s=D.plan.stairs[0];D.sel=s.id;D.turn();D.size('v',s.v+2.5);planner_.draw();const f=planner_.faults.find(f=>/stairs/i.test(f.text));verify(f&&f.id===s.id&&f.at.every(Number.isFinite),'blocked stairs are shown: '+JSON.stringify(planner_.faults));D.undo();D.undo();planner_.draw();verify(!planner_.faults.length,'undone');D.redo();planner_.draw();verify(planner_.faults.length,'redone');D.undo();planner_.draw()
 // a room too near the boundary, and one that hangs in the air
 D.go(1);const g=D.plan.levels[1].rooms[2];D.sel=g.id;D.size('d',9);planner_.draw();verify(planner_.faults.length,'nothing holds it up');D.undo();planner_.draw()
 planner_.act('save');verify(h().plans.length===1,'one plan kept');planner_.act('plan','1');planner_.act('starter','cottage');planner_.act('save');verify(h().plans.length===2,'and another to compare');planner_.act('plan','0');verify(draw().plan.levels.length===2);planner_.act('close');verify(!planner_.on&&h().pick===0,'closed');game.phone.hide();one()
})
let paid=0
part_('order',()=>{
 game.phone.show('plot','snowview');tap(/^Prices/);verify(rows().length===4,'three firms and the yard');const L=rows().slice(1).map(r=>+r.tag.replace(/\D/g,''));verify(new Set(L).size===3&&L.every(n=>n>5e4),'three prices '+L);tap(/Bisht/);const c=cash();pick(/Let me think/);verify(cash()===c&&!h().job,'nothing is ordered yet')
 game.phone.show('quotes','snowview');tap(/Bisht/);pick(/Agreed/);hush();const j=h().job;verify(j&&c-cash()===(j.quote.goods+j.deposit)*100,'goods and deposit once');paid=c;verify(!H.begin(h(),'bisht'),'no second job');verify(S().phone.threads.firm_bisht?.length,'the firm writes')
 const s=st();wait(1);verify(!s.room,'no house on the first day');day_(1);verify(j.trucks.length>2,'lorries '+j.trucks.length)
})
part_('build',()=>{
 const seen=new Set(),j=h().job;let k=0;while(fr(j)<.45){verify(k++<60,'half built');day_();for(const s of j.stages)if(s.done>0)seen.add(s.id)}
 verify(j.wages>0&&j.state==='on','wages '+j.wages);stand_();S().hour=11;wait(1);verify(/foreman/.test(label()),label());press('KeyE');end();const n=game.talk.choices.map(c=>c.label);pick(/Goods and lorries/);verify(rows().some(r=>/Brick|stone/i.test(r.label)&&/Ordered/.test(r.sub)),'the list of goods');game.phone.hide();one()
 const m=n.find(l=>/^Let me: /.test(l));if(m){press('KeyE');const was=fr(j);pick(/^Let me: /);hush();verify(fr(j)>=was,'a hand lent');press('KeyE');end();verify(!game.talk.choices.some(c=>c.label===m),'once a day');hush()}
 // a wet day: walls wait, money does not run
 const wages=j.wages,p=fr(j);S().day++;S().hour=8;S().weather='rain';wait(.7);for(const x of [9,10,11,12]){S().hour=x;S().weather='rain';wait(.7)}verify(j.wages-wages<=j.quote.wages,'wages');console.log('   half built '+(p*100).toFixed(0)+'%, after rain '+(fr(j)*100).toFixed(0)+'%, seen '+[...seen].join(' '))
 // half built, saved and opened again
 game.save();const T=JSON.parse(localStorage['naini.save']);verify(T.plots.length===1&&T.plots[0].job.id===j.id,'in the save');const copy=JSON.stringify(T.plots[0]);S().plots=[JSON.parse(copy)];wait(1);verify(JSON.stringify(h().job.stages)===JSON.stringify(j.stages)&&h().job!==j,'the same work after loading');const c=cash();wait(1);verify(cash()===c,'nothing is paid again for loading')
})
part_('finish',()=>{
 const n=until(()=>h().job.state==='ready',60,'the house');const j=h().job;console.log('   '+n+' more days, wages '+j.wages+', whole cost '+Math.round((paid-cash())/100));for(const k in j.stock){const s=j.stock[k];verify(s.used<=s.delivered+s.reclaimed+1e-3,'more '+k+' used than came')}verify(new Set(S().ledger.map(l=>l.id)).size===S().ledger.length,'no receipt twice')
 stand_();const X=st().X;walk(st().f.out(...(X.way[0]||[X.o.u,-1])),'to the gate',.5);verify(label()==='Take the keys',label());press('KeyE');wait(2);hush();verify(h().house&&!h().job&&h().furn.length>5,'the keys, and furniture: '+h().furn?.length);wait(.5);verify(st().room,'there is a room to walk into')
})
// The way through the rooms of one storey, a quarter of a metre at a time, clear of walls, furniture and the stairwell.
const way_=(u,v)=>{const s=st(),P=h().house.plan,l=s.storey,q0=s.f.in(avatar.x,avatar.z),K=(a,b)=>a+','+b,c=.25,r=x=>Math.round(x/c),free=(a,b)=>s.room.holds(a*c,b*c)&&!obstacle(...s.f.out(a*c,b*c),.35)&&(!P.stairs.some(q=>onF(q,a*c,b*c,.3)!=null)),S0=[r(q0[0]),r(q0[1])],E=[r(u),r(v)],from=new Map([[K(...S0),null]]),Q=[S0];while(Q.length){const [a,b]=Q.shift();if(a===E[0]&&b===E[1])break;for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=K(a+x,b+y);if(!from.has(k)&&(free(a+x,b+y)||a+x===E[0]&&b+y===E[1])){from.set(k,[a,b]);Q.push([a+x,b+y])}}}if(!from.has(K(...E)))for(let b=48;b>4;b--)console.log('MAP '+Array.from({length:50},(_,i)=>{const a=i-22;return from.has(K(a,b))?'.':!s.room.holds(a*c,b*c)?' ':obstacle(...s.f.out(a*c,b*c),.35)?'#':'o'}).join('')+' '+(b*c));verify(from.has(K(...E)),'no way on storey '+l+' from '+q0.map(x=>x.toFixed(1))+' to '+[u,v].map(x=>x.toFixed(1)));const L=[];for(let k=E;k;k=from.get(K(...k)))L.unshift([k[0]*c,k[1]*c]);return L}
const go_=(u,v,near=.3)=>{for(const q of way_(u,v).slice(1,-1))inn(...q,.3);inn(u,v,near)},inn=(u,v,near)=>walk(st().f.out(u,v),'to '+[u,v].map(x=>x.toFixed(1)),near)
part_('walk',()=>{
 const s=st(),X=s.X,P=h().house.plan,f=P.stairs[0];const [du,dv]=[X.o.u-X.n[0]*.8,X.o.v-X.n[1]*.8];inn(du,dv,.35);verify(roomAt(avatar.x,avatar.z)===s.room&&s.storey===0,'inside');verify(abs(floorY(avatar.x,avatar.z)-X.y0)<.01,'on the floor')
 const F={u:f.u,v0:f.v-1.8-.6,v1:f.v+1.8+.55};go_(F.u,F.v0);inn(F.u,f.v,.35);verify(abs(floorY(avatar.x,avatar.z)-X.y0-1.45)<.35,'half way up '+(floorY(avatar.x,avatar.z)-X.y0).toFixed(2));inn(F.u,F.v1,.3);verify(s.storey===1&&abs(floorY(avatar.x,avatar.z)-X.y0-2.9)<.05,'upstairs: '+s.storey+' '+(floorY(avatar.x,avatar.z)-X.y0))
 for(const r of P.levels[1].rooms){let c=null;for(let a=.5;a<r.w&&!c;a+=.25)for(let b=.5;b<r.d&&!c;b+=.25)if(!obstacle(...s.f.out(r.u+a,r.v+b),.36)&&!P.stairs.some(q=>onF(q,r.u+a,r.v+b,.5)!=null))c=[r.u+a,r.v+b];go_(...c);verify(s.room.holds(...s.f.in(avatar.x,avatar.z)),'stands on '+r.use)}
 // saved upstairs, back upstairs
 game.save();const p={...S().player};verify(p.up===1,'which storey is saved');travel(-60,-120);one();verify(s.storey===0,'reset '+s.storey);game.world.upstairs(p);travel(p.x,p.z);one();verify(s.storey===1&&hypot(avatar.x-p.x,avatar.z-p.z)<.5,'back upstairs')
 go_(F.u,F.v1);inn(F.u,f.v,.35);inn(F.u,F.v0,.35);verify(s.storey===0,'down again');go_(du,dv);inn(X.o.u+X.n[0]*(X.st.len+.1),X.o.v+X.n[1]*(X.st.len+.1),.4)
})
part_('post',()=>{
 S().post.push({id:'post_t1',who:'ayaan',due:S().day,item:'blanket',n:1,name:'Wool blanket',order:'t1'});const n=S().items.blanket||0;avatar=point(...st().box);wait(.2);verify(/Open the letter box/.test(label()),label());press('KeyE');one();verify((S().items.blanket||0)===n+1&&!S().post.some(q=>q.id==='post_t1'),'the parcel came to the house');hush();verify(/Your house/.test(label()),label())
})
part_('guests',()=>{
 game.phone.show('uses','snowview');tap(/homestay|paying guests/i);verify(h().house.use==='stay','a homestay: '+h().house.use);game.phone.hide();let c=0,n=0;while(!(h().house.nights>0)){verify(n++<25,'no guest in 25 days');day_();const G_=h().house.guest;if(G_?.day===S().day&&!c){c=cash();const bed=h().furn.find(q=>q.name==='bed'&&h().house.plan.levels[q.level].rooms.find(r=>r.id===q.room).use==='guest');G.enter('snowview',bed.level);let ok=false;for(const [x,y] of [[0,1.3],[1.05,0],[-1.05,0],[0,-1.3]]){avatar=point(...st().f.out(bed.u+x,bed.v+y));G.enter('snowview',bed.level);one();if(/Make up/.test(label())){ok=true;break}}verify(ok,'the guest bed can be made: '+label());press('KeyE');one();hush();verify(h().house.made===S().day,'made up')}}
 const paidFor=S().ledger.filter(l=>/Room for one night/.test(l.why));verify(paidFor.length>=1&&new Set(paidFor.map(l=>l.id)).size===paidFor.length,'the first guests paid once');console.log('   first guests after '+n+' days, '+paidFor[0].paise/100+' rupees')
})
part_('late',()=>{
 // A road that shuts while a guest is on the way: one incident, and the guest quotes it.
 const E=earth_,P=plotOf_('snowview'),s=E.sites.find(s=>hypot(s.x-P.at[0],s.z-P.at[1])<700);if(!s)return console.log('   no watched road near this plot')
 for(const I of E.open()){I.phase='done';I.shut=[]}E.hydrate();S().hour=9;h().house.guest={id:'gx1',day:S().day,name:'Asha Verma',pay:900,room:0,eta:15};const G_=h().house.guest,I=E.start(s,'slide',S().day,true),said=()=>(S().phone.threads.guests||[]).filter(m=>/Asha Verma writes/.test(m.text));wait(3);verify(G_.why===I.id&&G_.eta===18,'later, because of '+I.id);verify(said().length===1&&said()[0].text.includes(s.road),'one message');wait(3);verify(said().length===1,'only one')
 I.shut=[];I.phase='done';E.hydrate();S().hour=10.2;wait(3);verify(G_.eta===15&&said().length===2,'and again when it opens: '+G_.eta);h().house.guest=null
})
part_('renovate',()=>{
 const old=h().furn.map(q=>({...q})),rev=h().house.rev;game.phone.show('plot','snowview');tap(/Change the house/);const D=draw();D.finish('paint','sky');D.go(0);const k=D.plan.levels[0].windows.at(-1);D.sel=k.id;D.size('w',1);planner_.act('save');planner_.act('close');h().pick=h().plans.length-1;const c=cash();verify(H.begin(h(),'himgiri'),'the works begin');verify(!h().house.use||h().house.use==='home','no guests on a building site');until(()=>h().job.state==='ready',40,'the works');verify(st().room,'the house stands during the works');H.keys(h());wait(1);verify(h().house.rev>rev&&h().house.plan.finish.paint==='sky','changed');for(const q of old)verify(h().furn.concat(h().store).some(r=>r.id===q.id&&(h().store.includes(r)||r.u===q.u&&r.v===q.v)),q.id+' is still there');console.log('   works cost '+Math.round((c-cash())/100))
})
part_('other',()=>{
 {S().done.push('m01');phone_();game.phone.show('people');const i=rows().findIndex(r=>/Meera/.test(r.label));game.phone.press(i);wait(3)}verify(S().who==='meera','Meera is here: '+S().who);verify(h()&&h().who==='ayaan'&&st().room,'the same house');stand_();avatar=point(...st().box);one();verify(/House of Ayaan/.test(label()),label());const c=cash();day_(8);verify(cash()>=c,'Meera pays none of Ayaan’s bills');game.phone.show('people');const i=rows().findIndex(r=>/Ayaan/.test(r.label));game.phone.press(i);wait(3);verify(S().who==='ayaan','and back')
})
part_('raze',()=>{
 const s=st(),inside_=s.f.out(s.X.o.u,s.X.o.v+2),n=h().furn.length;verify(roomAt(...inside_)===s.room,'a roof there');H.raze(h());pick(/Take it down/);until(()=>!h().house&&!h().job,20,'the demolition');wait(1);verify(!s.room&&!roomAt(...inside_)&&!s.walls.length,'nothing is left to bump into');verify(!lamps.some(l=>l[4]==='plot_snowview'),'no lamp burns in the air');verify(h().store.length>=n-1,'the furniture is kept: '+h().store.length);verify(h().history.length>6,'the plot remembers');avatar=point(...inside_);one();verify(abs(floorY(avatar.x,avatar.z)-streetY(avatar.x,avatar.z))<.01,'bare ground again')
})
part_('lease',()=>{
 stand_('bhawali');game.reach();const c=cash();verify(H.buy('bhawali','lease'),'leased');verify(c-cash()===160000,'thirty days paid');const L=H.of('bhawali');day_(31);verify(L.until>S().day,'renewed itself');L.plans.push(sitesPlan('shop','bhawali'));verify(H.begin(L,'himgiri'),'a shop is ordered');day_(4);game.phone.hide();H.off(L);pick(/Call the job off/);hush();verify(!L.job,'called off');const m=S().ledger.at(-1);verify(m.paise>0&&/returned/.test(m.why),'goods paid back '+m.why)
})
console.log('land and houses OK')
}
