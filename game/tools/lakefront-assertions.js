// Bhotia Market, Naina Devi temple court and Thandi Sadak, used on foot.
screen='hud';game.newGame();game.story.abandon();S().weather='clear'
const walk=(to,label,limit=20,near_=.45,pace=.8)=>{let n=0;while(hypot(to[0]-avatar.x,to[1]-avatar.z)>near_){verify(n++<limit*60,label+' stuck at '+[avatar.x,avatar.z].map(v=>v.toFixed(1))+' going to '+to.map(v=>v.toFixed(1))+' by '+JSON.stringify(obstacle(avatar.x+sin(yaw)*.3,avatar.z-cos(yaw)*.3,.3)?.p));yaw=atan2(to[0]-avatar.x,avatar.z-to[1]);joy.y=pace;one()}joy.y=0;one()}
const sellers=game.shops.filter(s=>s.room.stall&&s.kind!=='booking');verify(sellers.length===data.stalls.length,'stalls built: '+sellers.map(s=>s.id))
const luck=Math.random
for(const p of sellers){
 const r=p.room,mid=(p.opens+p.closes)/2;S().hour=mid;S().money=9000
 verify(!obstacle(...r.front,.32),p.id+' customer side is blocked');verify(!inside(...r.keeper)&&roadAt(...r.keeper).gap>0,p.id+' stands badly')
 avatar=point(...r.front);one();one();verify(r.open&&p.g.visible,p.id+' open');verify(game.reach()?.label.includes(p.kind==='offerings'?'priest':p.ask?p.ask:p.kind==='tickets'?'ticket':p.name),p.id+' reach '+game.reach()?.label)
 p.items.forEach((item,k)=>{for(const k in S().items)if(!/^(phone|ring|idcard|key)/.test(k))delete S().items[k];if(item.pack){S().bag.size=item.pack==='sling'?'day':'sling';S().bag.own=[];S().money=9000}S().hour=mid;health=40;const m=S().money,h=S().items[item.id]||0,lit=front.lit;press('KeyE');talkThrough(k);one();verify(S().money===m-item.price,item.id+' charged');if(item.keep)verify(S().items[item.id]===h+1);if(item.heal){for(let t=0;t<1600&&(game.bag.meal||hands_.busy);t++)one();verify(!game.bag.meal&&health>40,item.id+' heals')};if(item.lamp)verify(front.lit===lit+1,'lamp lit')})
 if(p.haggle){for(const [roll,cut] of [[.1,true],[.9,false]]){p.asked=p.deal=false;S().stock={};if(S().daily)S().daily.receipts=[];Math.random=()=>roll;press('KeyE');talkThrough(p.items.length);Math.random=luck;const m=S().money;if(!game.talking)press('KeyE');talkThrough(0);const paid=m-S().money;verify(cut?paid<p.items[0].price&&paid>=p.items[0].price*.7:paid===p.items[0].price,p.id+' bargain '+paid)}p.asked=p.deal=false}
 S().hour=(p.closes+.5)%24;one();verify(!r.open&&!p.g.visible,p.id+' packs up');if(p.kind!=='offerings')verify(r.shutter.visible,p.id+' covered')
}
console.log('  '+sellers.length+' stalls sell, bargain and close: '+sellers.map(s=>s.name).join(', '))
// Walk the market aisle, then from the footway through the gate and round the court.
S().hour=12;avatar=point(-1003,-1077.5);walk([-980,-1077.5],'market aisle')
const act_=label=>{const r=game.reach();verify(r?.label===label,'expected '+label+', got '+r?.label);press('KeyE');one()}
avatar=point(-968,-1037);walk([-956,-1036],'temple gate');act_('Ring the gate bell');walk([-947.5,-1034.3],'court');walk([-938,-1033],'north side');walk([-933.5,-1030.4],'north-east');walk([-929,-1029.4],'lakeside corner');walk([-929.4,-1025.2],'priest',20,.25);verify(game.reach().label==='Speak to the priest');walk([-928.6,-1015.6],'lakeside');walk([-934,-1015.4],'bell rail');act_('Ring the bells');walk([-941,-1015.6],'south side')
S().hour=18.5;one();verify(front.lit>front.ledge.length,'aarti lamps');S().hour=20;one();verify(front.lit<front.ledge.length,'aarti ends')
console.log('  Temple court walked, '+front.ledge.length+' lakeside lamps, aarti at six')
// Thandi Sadak end to end on foot, then a car must stop at the bollards while a scooter passes.
S().hour=11;let p=front.along(front.start-8);avatar=point(p.x,p.z);const mark=ticks;let wetAt=0
for(let d=front.start-4;d<front.end+6;d+=4){const q=front.along(d);walk([q.x+q.dz*.65,q.z-q.dx*.65],'Thandi Sadak at '+(d|0)+' m',12,.9,1);if(wet)wetAt++}
verify(!wetAt,'walk stays dry');console.log('  Thandi Sadak walked, '+(front.end-front.start|0)+' m in '+((ticks-mark)/60|0)+' s, '+front.benches+' benches, '+front.shelters.length+' shelters')
verify(front.benches>=12&&front.shelters.length===2,'furniture placed')
const seats=front.uses.filter(u=>u.seat);for(const u of seats){avatar=safe(u.x,u.z,false);one();verify(dist(avatar,u)<u.r&&!wet,'bench reach '+[u.x,u.z].map(Math.round))}
const h0=S().hour;act_('Sit and watch the lake');verify(abs(S().hour-h0-.5)<.02,'time passes')
for(const [i,passes] of [[0,false],[1,true]]){const at=front.along(front.start-14),to=front.along(front.start);travel(at.x,at.z);ride=repair(i);avatar=point(at.x,at.z);heading=yaw=atan2(to.x-at.x,at.z-to.z);speed=0
 let through=false;for(let n=0;n<60*9;n++){const b=front.along(front.start+6),mid_=front.along(front.start-.0),off=.65,tx=dist(avatar,mid_)<5||through?mid_.x+mid_.dz*off+mid_.dx*8:mid_.x+mid_.dz*off,tz=dist(avatar,mid_)<5||through?mid_.z-mid_.dx*off+mid_.dz*8:mid_.z-mid_.dx*off;joy.x=clamp(wrapA(atan2(tx-avatar.x,avatar.z-tz)-heading)*2.5,-1,1);fire.y=.25;one();if((avatar.x-mid_.x)*mid_.dx+(avatar.z-mid_.z)*mid_.dz>2){through=true;break}}
 joy.x=fire.y=0;verify(through===passes,(i?'scooter':'car')+(through?' got':' did not get')+' through the bollards');ride=null;park(vehicles[i],at.x-40,at.z-40,0)} // clear the way for the next one
console.log('Lakefront OK in '+(ticks/60|0)+' simulated seconds')
