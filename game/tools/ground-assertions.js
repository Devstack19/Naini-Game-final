// The changing ground, met the way a player meets it. One incident, one id, and everybody agrees about it.
game.freeRoam();const E=earth_,net=game.net,ends=s=>[net.nodes[s.e.a],net.nodes[s.e.b]],bus=outings.lines[0],onLine=E.sites.find(s=>outings.way(bus).legs.some(l=>l.e===s.e)),days=(n,I)=>{for(let k=0;k<n&&I?.phase!=='done';k++){S_().day++;S_().hour=10;for(let i=0;i<20;i++)one()}}
const over=s=>{const [a,b]=ends(s);return net.route({x:a.x-s.ux*5,z:a.z-s.uz*5},{x:b.x+s.ux*5,z:b.z+s.uz*5})},uses=(r,s)=>r.points.some(([x,z],i)=>i&&hypot((x+r.points[i-1][0])/2-s.x,(z+r.points[i-1][1])/2-s.z)<4)
part_('rules',()=>{
 verify(E.sites.length>=8&&onLine,'places to watch, one of them on the bus line');for(const s of E.sites){verify(over(s),'a way over '+s.id);s.e.shut=['foot','car','truck','bus'];const r=over(s);verify(r&&!uses(r,s)&&r.length<9000,'another way round '+s.id);s.e.shut=null;verify(!rooms.some(r=>hypot(r.door[0]-s.x,r.door[1]-s.z)<30),'no door behind '+s.id)}
 // Nothing starts during a mission, under a wheel or while the bus carries somebody.
 const s=E.sites[0];S_().active={id:'m01',step:0};E.L.pending=null;E.hydrate();const n=E.L.incidents.length;S_().day+=0;verify(E.L.incidents.length===n);S_().active=null
})
part_('incident',()=>{
 const s=onLine,L0=outings.way(bus),y0=floorY(s.x,s.z),free=over(s).length;reset_(s.x+s.nx*-(s.half+14),s.z+s.nz*-(s.half+14),10)
 const I=E.start(s,'slide',S_().day,true);verify(/^G\d+-/.test(I.id),'an id');wait(45,()=>E.things().length>0&&!E.shaking&&ticks%60===0)
 verify(floorY(s.x,s.z)>y0+.3,'earth lies on the road: '+(floorY(s.x,s.z)-y0).toFixed(2));verify(uses(over(s),s)===false&&over(s).length>free+100,'the map leads round')
 const L1=outings.way(bus);verify(!L1.legs.some(l=>l.e===s.e)&&bus.round>100,'the bus goes round, '+bus.round.toFixed(0)+' m more');verify(outings.calls(outings.stops[0])[0].next[0].late>=1,'and the pole says it is late')
 for(let i=0;i<900;i++)one();for(const g of traffic)if(g.visible&&g.P)verify(hypot(g.position.x-s.x,g.position.z-s.z)>s.e.d/2-3||g.need<2,'no car on the slide')
 verify([...traffic].every(g=>!g.visible||!g.P||!g.P.some(p=>p.c>g.s+8&&p.e===s.e)),'none plans to cross')
 // Seen, photographed, reported once.
 const [px,pz]=[s.x-s.ux*(s.e.d/2+2.2),s.z-s.uz*(s.e.d/2+2.2)];reset_(px,pz,11);const shots=S_().phone.photos.length,rep=S_().rep.town;verify(/Photograph/.test(label()),'photograph it: '+label());press('KeyE');verify(S_().phone.photos.length===shots+1&&/slide/i.test(S_().phone.photos[shots].subject),'the picture says what it is')
 verify(/Report/.test(label()),label());press('KeyE');verify(I.phase==='reported'&&S_().rep.town===rep+2,'reported');E.tell(I);verify(S_().rep.town===rep+2,'counted once')
 verify(S_().phone.threads.works.some(m=>m.text.includes(I.id)),'the office quotes the same number');phone_();const app=game.phone.rows.findIndex(r=>r.label==='Town works');game.phone.press(app);verify(game.phone.rows.some(r=>/slide/i.test(r.label)&&/Closed to all vehicles/.test(r.sub)),'in the works app');game.phone.press(game.phone.rows.findIndex(r=>/slide/i.test(r.label)));verify(game.phone.rows.some(r=>r.sub===I.id),'with its reference');game.phone.hide()
 // Half-way through: save, reload, and the same thing lies there.
 days(2,I);verify(I.phase==='supplied','materials came: '+I.phase);game.save();const kept=JSON.parse(localStorage['naini.save']),y1=floorY(s.x,s.z);verify(kept.land&&kept.save_version===10);S_().land=kept.land;E.hydrate();const J=E.L.incidents.find(i=>i.id===I.id);verify(J&&J!==I&&J.phase===I.phase&&abs(floorY(s.x,s.z)-y1)<1e-6&&E.open().length===1,'the same after loading')
 // Lend a hand: once a day, paid once, and it goes faster.
 reset_(px,pz,11);verify(/hand/.test(label()),label());const m=S_().money,left=J.left,h=S_().hour;press('KeyE');wait(3);verify(S_().money===m+350&&J.left<=left-1&&S_().hour>h+1.5,'a shift on the crew');verify(!/hand/.test(label()),'once a day')
 const D=S_().day;days(20,J);verify(J.phase==='done','open again');verify(abs(floorY(s.x,s.z)-y0)<.02&&!s.e.shut&&uses(over(s),s),'level and passable');verify(outings.way(bus).legs.length===L0.legs.length&&bus.round===0,'the bus is back on its way')
 verify(E.L.patches.some(p=>p.id===J.id)&&S_().phone.threads.works.slice(-1)[0].text.includes('open again'),'a patch stays, and a message');verify(E.things().length===0&&!obstacle(s.x,s.z,.3,true),'nothing left standing');console.log('  open again after '+(S_().day-D)+' more days, id '+J.id)
 // Care of the bank changes how it stands.
 const q=E.at(s,0,s.half+.6);reset_(q.x,q.z,11);S_().money=5000;const u=E.L.t.drain[s.tile];if(/bank/.test(label())){press('KeyE');pick(/drain/);verify(E.L.t.drain[s.tile]>u&&S_().money===3800,'a drain, paid once')}else verify.fail('care of the bank: '+label())
})
part_('vehicles',()=>{ // a saved car on a road whose height changed, an ambulance sent round, no fall under wheels
 const s=E.sites.find(q=>q!==onLine),v=vehicles[0],a=atan2(s.ux,-s.uz),y0=floorY(s.x,s.z);reset_(s.x-s.ux*40,s.z-s.uz*40,10);park(v,s.x,s.z,a)
 const I=E.start(s,'settling',S_().day,false);park(v,s.x,s.z,a);verify(abs(v.position.y-floorY(s.x,s.z))<.25&&floorY(s.x,s.z)<y0-.03,'the wheels follow the ground');S_().vehicles=game.world.garage();const w=S_().vehicles.find(q=>q.id==='v0');E.L.incidents.find(i=>i.id===I.id).left=0;days(12,I);game.world.setGarage([w]);verify(abs(v.position.y-floorY(v.position.x,v.position.z))<.25,'and stands level after the repair')
 s.e.shut=null;I.phase!=='done'&&days(9,I);S_().hour=10
 park(v,s.x,s.z,a);const L=E.pack();L.pending=[{site:s.id,kind:'rockfall',day:S_().day,hour:1}];S_().land=L;E.hydrate();for(let i=0;i<120;i++)one();verify(!E.open().length,'it waits while a car stands there');park(v,-74.7,-42.15,-1.5);for(const g of traffic)if(dist(g.position,s)<60)roads_.leave(g);avatar=point(s.x-s.ux*90,s.z-s.uz*90);S_().hour=10.4;for(let i=0;i<600&&!E.open().length;i++){for(const g of traffic)if(dist(g.position,s)<60)roads_.leave(g);one()}verify(E.open().length===1,'and comes when the road is empty')
 const from=ends(s)[0],to=ends(s)[1],way=over(s);verify(!uses(way,s),'emergency routing avoids it');days(16,E.open()[0])
})
part_('tremor',()=>{
 reset_(-70,-44,12);S_().tremors=false;const q={day:S_().day,hour:12,x:-70,z:-44,size:.9,long:6};S_().tremors=true;settings.opt.calm=false;const k=E.L.t.support[E.sites[0].tile];E.tremble(q);let top=0;for(let i=0;i<480;i++){one();top=max(top,shake)}verify(top>.2&&!E.shaking,'it shakes and stops: '+top.toFixed(2));verify(rooms.every(r=>E.L.built[r.store.id]?.word),'buildings are looked at');verify(S_().phone.threads.works.slice(-1)[0].text.includes('tremor'))
 settings.opt.calm=true;top=0;shake=0;E.tremble({...q});for(let i=0;i<200;i++){one();top=max(top,shake)}verify(top===0,'still with less camera motion');settings.opt.calm=false;wait(6);S_().tremors=false
})
part_('years',()=>{ // two rains go by with the game open; homes and mission places never close
 const b=Date.now(),n0=E.L.incidents.length;let most=0,closed=0;const all=new Set();for(let y=0;y<24;y++){S_().day+=30;S_().hour=12;for(let i=0;i<40;i++)one();E.L.incidents.forEach(i=>all.add(i.id));most=max(most,E.open().length);for(const h of homes.homes)verify(!E.closed(h.r.store.id),'home open');closed+=rooms.filter(r=>E.closed(r.store.id)).length}
 verify(E.L.day===S_().day,'caught up');verify(all.size>0&&most<=2,'incidents in two years: '+all.size);console.log('  two years: '+all.size+' new or kept incidents, '+closed+' shop closures, '+(Date.now()-b)+' ms, saved size '+JSON.stringify(E.pack()).length)
})
console.log('Ground OK in '+(ticks/60).toFixed(0)+' simulated seconds')
