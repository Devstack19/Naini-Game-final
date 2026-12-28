// What free days are made of: three notice boards, three clubs with a task each week, eight picture postcards that somebody
// hid at the viewpoints, and small neighbourhood mysteries that wait until one has time. Kept for each person in `S.lore`.
const WEEK=7,week=day=>Math.floor((day-1)/WEEK)
export const BOARDS=[['arrival','Tallital notice board',[-8,8]],['boat_walk','Lakefront notice board',[6,-9]],['flats','The Flats notice board',[9,9]]]
export const CARDS=[
 ['c1','tiffin','Tiffin Top at breakfast','They said twenty minutes. They lied, and I would do it again.'],
 ['c2','peak','Above the clouds','You cannot see the town from here today. It can still hear me.'],
 ['c3','snow','Snow View, no snow','A man sold me tea and an opinion. Both were strong.'],
 ['c4','lands','Where the road gives up','I dropped a stone and stopped counting at six.'],
 ['c5','hanuman','Bells before sunset','Everyone goes quiet at the same moment. Nobody arranged it.'],
 ['c6','eco','The smallest cave','I am not stuck. I am resting.'],
 ['c7','sariya','The second lake','They will tell you there is only one. Tell nobody.'],
 ['c8','francis','A door that is always open','Rain outside, one candle inside, and nobody asked my name.']
].map(([id,site,title,text])=>({id,site,title,text}))
const shot=(ph,k)=>ph.filter(p=>!p.frames&&k(p))
// Each club asks one thing a week. `count` reads how far one has come from what the game already knows.
export const CLUBS={
 walk:{name:'Ridge Walkers',fee:200,pay:250,badge:'badge_walk',says:'We meet where the bus does not go.',tasks:[['Walk four kilometres on your own feet',4000],['Walk six kilometres on your own feet',6000],['Walk three kilometres, rain or not',3000]],count:(S,C)=>C.walked||0,unit:n=>(n/1000).toFixed(1)+' km'},
 lens:{name:'The Fog Circle',fee:250,pay:300,badge:'badge_lens',says:'Photographs, tea, and unkind silence.',tasks:[['Three photographs before nine in the morning',3,p=>p.hour<9],['Three photographs of the lake',3,p=>/lake/i.test(p.subject)],['Two photographs in rain or fog',2,p=>['rain','storm','fog'].includes(p.weather)],['Three photographs after sunset',3,p=>p.hour>=18]],count:(S,C,t)=>shot(S.phone.photos,p=>week(p.day)===week(S.day)&&p.day>=C.since&&t[2](p)).length,unit:n=>n+''},
 oar:{name:'Blue Oar Rowing Club',fee:300,pay:350,badge:'badge_oar',says:'Row badly, but row.',tasks:[['Row five hundred metres',500],['Row eight hundred metres',800]],count:(S,C)=>C.rowed||0,unit:n=>Math.round(n)+' m'}
}
// A mystery is a few places, each with its hour. `end` holds what one may do about it, and what comes of it two days later.
export const TALES={
 bell:{title:'Who rings in the fog?',lead:'On the lakefront board, in pencil: "Somebody rang a handbell on the water again. Six in the morning. I counted twelve."',steps:[
   {at:'lake_bend',from:5,to:10,label:'Stand still and listen',text:[['you','A bell. Small, brass, far out. Eleven. Twelve.'],['you','It comes from the Mallital side.']],clue:'Heard from the Lake View bend between five and ten: twelve strokes, from the Mallital side.',hint:'Sound carries over water early in the day. The Lake View bend on the Mall Road is the quiet place.'},
   {at:'boat_club',from:6,to:19,photo:true,label:'Photograph the rope',text:[['you','A rope with a brass ring, polished by one hand. And chalk marks. Twelve in a row, for every foggy day.']],clue:'At the Mallital boat stand: a polished ring and rows of twelve chalk marks. One row for each foggy day.',hint:'Whoever rings must tie something up. Look at the Mallital boat stand by day, and take a photograph.'},
   {at:'boat_walk',from:6,to:20,label:'Ask at the boats about the bell',text:[['imran','Twelve boats went out in the fog, the year I was nine. My aunt rang until all twelve were in.'],['imran','She is eighty-one. She still counts. We let her.']],clue:'Imran’s aunt rings for twelve boats that all came home, long ago.',hint:'Imran works the boats at the Mallital lakefront. He would know the ring.'}],
  end:[['Write on the board that it is nothing','quiet',['imran','I saw what you wrote on the board. Thank you. She rang this morning.'],3],['Offer to ring when her hands are cold','ring',['imran','She says you ring too fast. She says come again.'],5],['Tell everybody who it is','tell',['imran','There were people with telephones at the jetty. She did not ring today.'],-2]]},
 umbrella:{title:'The red umbrella',lead:'On the board: "To the person who leaves a red umbrella at the bus stand whenever it rains: my daughter got home dry. Who are you?"',steps:[
   {at:'arrival',wet:true,label:'Look at the umbrella',text:[['you','Red, mended twice, with a paper tag. "Bring it back to nobody."'],['you','The mending is neat. Bookbinder’s thread.']],clue:'The umbrella has a paper tag and is mended with bookbinder’s thread.',hint:'It only appears when it rains. If the sky stays clear for two days, it will have been forgotten at the stand.'},
   {at:'print_shop',from:9,to:19,label:'Ask about waxed thread',text:[['priya','That thread? I sell it to one person. He binds account books and never has an umbrella himself.']],clue:'Priya Lohani sells that thread to one customer, a binder of account books.',hint:'Thread like that comes from a printer or a binder. There is a print shop in Bada Bazar.'},
   {at:'lodge',from:17,to:22,label:'Sit by the stove and wait',text:[['mr_joshi','You found the thread. Yes. Somebody once left one for me, the day my mother was in the hospital.'],['mr_joshi','I never learned who. So I pay it to everyone.']],clue:'Girish Joshi leaves them. Somebody once did it for him.',hint:'Girish Joshi drinks his tea at Negi Lodge in the evening.'}],
  end:[['Keep his secret','quiet',['mr_joshi','There is an umbrella for you at the stand. Bring it back to nobody.'],3,'umbrella'],['Leave one of your own next to it  ·  ₹220','give',['mr_joshi','There were two at the stand today. I walked home smiling and wet.'],5],['Thank him on the board, by name','tell',['mr_joshi','Everybody greets me now. It is very tiring. The umbrellas will stop for a while.'],-1]]},
 clock:{title:'Twelve minutes fast',lead:'On the board: "The clock at the Grand Hotel is twelve minutes fast. I missed nothing, but I should like to know why."',steps:[
   {at:'grand_steps',from:7,to:22,label:'Compare the clock with your phone',text:[['you','Twelve minutes, exactly. A broken clock is not exact.'],['you','Somebody wound it this way. The dust on the case has fingermarks.']],clue:'The clock is exactly twelve minutes fast and has been set by hand.',hint:'The hotel is on the Mall Road, near the Mallital end.'},
   {at:'arrival',from:20,to:23.5,label:'Ask when the last bus leaves',text:[['dev','Half past nine. And every night the porter’s boy comes running from the Mall with two minutes to spare.']],clue:'The night porter’s son catches the last bus with two minutes to spare, every night.',hint:'What needs twelve minutes, every day? Try the bus stand late in the evening.'},
   {at:'grand_steps',from:21,to:24,photo:true,label:'Photograph the clock at night',text:[['you','There he goes, bag on his back. Behind the desk a man looks at the clock, and then away.']],clue:'The night porter keeps the clock fast so that his son leaves in time.',hint:'Come back to the hotel steps after nine.'}],
  end:[['Leave the clock alone','quiet',['dev','The porter’s boy asked me to say thank you. He did not say for what.'],3],['Give the boy a lift tonight','ride',['dev','He told his whole class he came home in your car. It has grown four more seats since.'],4],['Tell the manager','tell',['dev','The clock is right again. The boy missed the bus. I drove him, free, since you ask.'],-3]]}
}
export function createLore(g){
 const {S,data,w,say,pay,save,inr}=g,{T}=w,nameless={cards:{},clubs:{},tales:{},log:[]}
 const mine=()=>{const L=(S.lore??={})[S.who]??={...JSON.parse(JSON.stringify(nameless))};return L},spots=new Map(),things=[]
 const note=t=>{const L=mine();L.log.push([S.day,t]);if(L.log.length>24)L.log.shift()}
 // ---- what stands outside
 const wood=new T.MeshStandardMaterial({color:0x5a3d28,roughness:.8}),tin=new T.MeshStandardMaterial({color:0x37584a,roughness:.55,metalness:.3}),steel=new T.MeshStandardMaterial({color:0x8b9296,roughness:.4,metalness:.7})
 const box=(G,m,x,y,z,a,b,c)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o}
 function paper(W,H,draw){if(!w.live)return new T.MeshStandardMaterial({color:0xc9a06a});const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'),W,H);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshStandardMaterial({map,roughness:.9})}
 const wrap=(c,t,x,y,W,h)=>{let l='';for(const q of t.split(' ')){if(c.measureText(l+q).width>W&&l){c.fillText(l,x,y);y+=h;l=''}l+=q+' '}c.fillText(l,x,y);return y+h}
 function board(id,name,off){
  const p=g.where(id),q=w.nook(p.x+off[0],p.z+off[1],1.1),G=new T.Group(),a=q.a;G.position.set(q.x,w.floorY(q.x,q.z),q.z);G.rotation.y=a
  for(const u of [-1,1])box(G,wood,u*.82,1.05,0,.09,2.5,.09);box(G,wood,0,1.5,0,1.62,1.1,.05);box(G,wood,0,2.08,.02,1.72,.07,.10);box(G,wood,0,.93,.03,1.72,.07,.12);const r=box(G,tin,0,2.36,.04,2.0,.03,.62);r.rotation.x=.24
  const m=paper(1024,672,(c,W,H)=>{c.fillStyle='#b98d5a';c.fillRect(0,0,W,H);for(let i=0;i<5000;i++){c.fillStyle=i%2?'rgba(70,42,20,.20)':'rgba(240,205,150,.18)';c.fillRect(Math.random()*W,Math.random()*H,3,2)}
   const P=[[40,40,290,330,-.03,'#f4eeda',TALES.bell.title,'Somebody rang a handbell on the water again. Six in the morning. I counted twelve.'],[370,30,270,300,.02,'#e6eef0',TALES.umbrella.title,'My daughter got home dry. Who are you?'],[690,56,290,300,-.015,'#f3e2b8',TALES.clock.title,'I missed nothing, but I should like to know why.'],[60,410,270,220,.03,'#dfe8d4',CLUBS.walk.name,CLUBS.walk.says],[370,370,280,250,-.02,'#e9dcec',CLUBS.lens.name,CLUBS.lens.says],[700,400,270,220,.018,'#d6e6f0',CLUBS.oar.name,CLUBS.oar.says]]
   for(const [x,y,W_,H_,t,bg,h,b] of P){c.save();c.translate(x+W_/2,y+H_/2);c.rotate(t);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(-W_/2+5,-H_/2+6,W_,H_);c.fillStyle=bg;c.fillRect(-W_/2,-H_/2,W_,H_);c.fillStyle='#2a2622';c.font='700 32px Lato,Arial,sans-serif';const y2=wrap(c,h,-W_/2+20,-H_/2+48,W_-40,36);c.font='24px Lato,Arial,sans-serif';wrap(c,b,-W_/2+20,y2+10,W_-40,31);c.fillStyle='#a8322d';c.beginPath();c.arc(0,-H_/2+12,7,0,7);c.fill();c.restore()}})
  const s=new T.Mesh(new T.PlaneGeometry(1.52,1.0),m);s.position.set(0,1.5,.029);s.receiveShadow=true;G.add(s);G.userData.keep=true;w.scene.add(G);w.wall(q.x,q.z,1.8,.22,a,2.3);things.push({G,at:q});spots.set('b:'+id,{x:q.x+Math.sin(a)*.9,z:q.z+Math.cos(a)*.9,name})
 }
 function card(c){
  const s=w.marks.find(s=>s.id===c.site),q=w.nook(s.x+5,s.z+4,.5),G=new T.Group();G.position.set(q.x,w.floorY(q.x,q.z),q.z);G.rotation.y=q.a;box(G,wood,0,.5,0,.07,1.1,.07);const h=box(G,steel,0,1.1,.0,.27,.20,.012);h.rotation.x=-.45
  const f=new T.Mesh(new T.PlaneGeometry(.235,.165),paper(512,360,(c2,W,H)=>picture(c2,W,H,c)));f.position.set(0,1.104,.008);f.rotation.x=-.45;G.add(f);G.userData.keep=true;w.scene.add(G);things.push({G,at:q,card:c.id,f});spots.set(c.id,{x:q.x,z:q.z})
 }
 // Every card is drawn, no two hills alike.
 function picture(c,W,H,k){const n=+k.id[1],sky=[['#f2c9a0','#7fa3b8'],['#dfe9ee','#8fb0c4'],['#a9cde0','#e8efe9'],['#e9a77c','#5f6f92'],['#f0b05e','#8a4a4a'],['#6f7f6a','#2f3b36'],['#bfe0d8','#4f8f98'],['#8b93a3','#c9b48f']][n-1],G=c.createLinearGradient(0,0,0,H);G.addColorStop(0,sky[0]);G.addColorStop(1,sky[1]);c.fillStyle='#f7f1e2';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(16,16,W-32,H-76);c.clip();c.fillStyle=G;c.fillRect(0,0,W,H)
  for(let l=0;l<4;l++){c.fillStyle=['#8ea3a6','#6d8a7c','#4d6f5a','#2f4a3c'][l];c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=8)c.lineTo(x,120+l*38-Math.sin(x*.011*(1+l*.4)+n*1.7+l)*30-Math.sin(x*.031+n*l)*9);c.lineTo(W,H);c.fill()}if(n%2){c.fillStyle='rgba(225,240,245,.75)';c.beginPath();c.ellipse(W*.5,H*.72,W*.33,20,0,0,7);c.fill()}c.restore();c.fillStyle='#3a332b';c.font='italic 700 27px Georgia,serif';c.fillText(k.title,22,H-24)}
 function build(){for(const b of BOARDS)board(...b);for(const c of CARDS)card(c)}
 // ---- clubs
 const task=id=>{const L=CLUBS[id].tasks;return L[week(S.day)%L.length]},state=id=>{const C=mine().clubs[id];if(!C)return null;const t=task(id),n=CLUBS[id].count(S,C,t);return {C,t,n:Math.min(n,t[1]),done:C.done.includes(week(S.day)),ready:n>=t[1]}}
 function join(id){const K=CLUBS[id];if(mine().clubs[id]||!pay(K.fee,'Joined '+K.name,K.name))return false;mine().clubs[id]={since:S.day,done:[],week:week(S.day)};note('Joined '+K.name);save();return true}
 function claim(id){const q=state(id),K=CLUBS[id];if(!q||q.done||!q.ready)return false;const W=week(S.day);q.C.done.push(W);g.owe({id:'club:'+S.who+':'+id+':'+W,paise:K.pay*100,why:'Prize of the week: '+K.name,day:S.day,hour:S.hour});S.rep.town+=1;note(K.name+': '+q.t[0].toLowerCase());if(q.C.done.length===3){S.items[K.badge]=1;note('Badge of '+K.name);w.toast('Three good weeks. '+data.items[K.badge]+' is yours',4)}else w.toast('Done for this week  ·  '+inr(K.pay)+' to your bank',3.5);save();return true}
 // ---- mysteries
 const tale=id=>mine().tales[id],step=id=>{const t=tale(id);return t&&!t.how?TALES[id].steps[t.step]:null}
 function begin(id){if(tale(id))return;mine().tales[id]={step:0,day:S.day,clues:[]};save();w.toast('Noted. Your phone keeps the clues, under Town',3.5)}
 const open=(id,s)=>{const t=tale(id);if(s.wet)return ['rain','storm'].includes(S.weather)||S.day>=t.day+2;return S.hour>=s.from&&S.hour<s.to}
 function find(id){const s=step(id),t=tale(id);say(s.text,()=>{t.clues.push(s.clue);t.step++;t.day=S.day;save();if(t.step<TALES[id].steps.length)return w.toast('A clue, and time to think. Town, on your phone',3.5);choose(id)})}
 function choose(id){const K=TALES[id],t=tale(id);say([['you','So that is how it is. What now?']],null,[...K.end.map(([label,how,later,rep,gift])=>({label,run(){if(t.how)return;if(how==='give'){if(S.items.umbrella>0){S.items.umbrella--;if(!S.items.umbrella)delete S.items.umbrella}else if(!pay(220,'A red umbrella'))return choose(id)}t.how=how;t.end=S.day;S.rep.town+=rep;note(K.title.replace(/[?]$/,'')+': '+label.replace(/ {2}·.*/,'').toLowerCase());save()}})),{label:'Think about it until tomorrow'}])}
 function near(a){
  if(S.active)return null
  for(const [id] of BOARDS){const q=spots.get('b:'+id);if(q&&g.dist(a,q)<1.5)return {label:'Read the notice board',run:()=>read(q)}}
  for(const c of CARDS){const q=spots.get(c.id);if(q&&!mine().cards[c.id]&&g.dist(a,q)<1.7)return {label:'Take the postcard',run:()=>take(c)}}
  for(const id in TALES){const t=tale(id);if(!t||t.how)continue;const s=step(id);if(!s){const L=TALES[id].steps.at(-1);if(g.dist(a,g.where(L.at))<3.2)return {label:'Decide: '+TALES[id].title,run:()=>choose(id)};continue}if(!s.photo&&open(id,s)&&g.dist(a,g.where(s.at))<3.2)return {label:s.label,run:()=>find(id)}}
  return null}
 function take(c){const L=mine();L.cards[c.id]=S.day;const n=Object.keys(L.cards).length;note('Found the postcard "'+c.title+'"');if(n===4)S.items.postcards=(S.items.postcards||0)+1;if(n===CARDS.length)S.items.card_set=1;save();say([['you',c.title+'. On the back: "'+c.text+'"']],()=>w.toast(n===CARDS.length?'All eight. Framed, they are quite something':n+' of '+CARDS.length+' postcards',3.5))}
 // A photograph taken in the right place is evidence.
 function photo(a){for(const id in TALES){const s=step(id);if(s?.photo&&open(id,s)&&g.dist(a,g.where(s.at))<14){g.later(()=>find(id));return true}}return false}
 function read(q){say([['you',q.name+'. Paper on paper, and one drawing pin too few.']],null,[...Object.keys(TALES).filter(id=>!tale(id)).map(id=>({label:TALES[id].title,run:()=>say([['you',TALES[id].lead]],null,[{label:'I will look into it',run:()=>begin(id)},{label:'Not my business'}])})),...Object.keys(CLUBS).map(id=>{const s=state(id),K=CLUBS[id];return !s?{label:'Join '+K.name+'  ·  '+inr(K.fee),run(){if(join(id))say([['you',K.says+' This week: '+task(id)[0].toLowerCase()+'.']])}}:s.ready&&!s.done?{label:'Sign the list of '+K.name,run:()=>claim(id)}:null}).filter(Boolean),{label:'Walk on'}])}
 let last=null
 function tick(dt,a){
  const L=S.lore?.[S.who]
  for(const o of things){const d=g.dist(a,o.at);o.G.visible=d<(o.card?120:220);if(o.card){const got=!!L?.cards[o.card];o.f.visible=!got}}
  if(L){const W=week(S.day);for(const id in L.clubs){const C=L.clubs[id];if(C.week!==W){C.week=W;C.walked=C.rowed=0}}
   if(last){const d=g.dist(a,last);if(d<3*Math.max(dt,.02)+3&&d<8){const boat=w.vessel?.()&&!w.aboardBus?.();if(boat&&L.clubs.oar)L.clubs.oar.rowed=+((L.clubs.oar.rowed||0)+d).toFixed(2);else if(!w.ride&&!w.wet&&!boat&&L.clubs.walk)L.clubs.walk.walked=+((L.clubs.walk.walked||0)+d).toFixed(2)}}
   for(const id in L.tales){const t=L.tales[id];if(t.how&&!t.told&&S.day>=t.end+2&&S.hour>=9){t.told=true;const e=TALES[id].end.find(e=>e[1]===t.how);g.text(...e[2]);if(e[4]){S.items[e[4]]=(S.items[e[4]]||0)+1}save()}}
   // Whoever offered to help hears the bell again.
   if(L.tales.bell?.how&&L.tales.bell.how!=='tell'&&S.weather==='fog'&&S.hour>=6&&S.hour<6.4&&L.tales.bell.rang!==S.day&&g.dist(a,g.where('boat_walk'))<500){L.tales.bell.rang=S.day;for(let i=0;i<3;i++)g.later(()=>w.tone(1180,1.4,1176),i*1.6)}
  }
  last={x:a.x,z:a.z}
 }
 // ---- the page on the phone
 const screens={
  town(){const L=mine(),line=g.line,when=s=>s.wet?'When it rains':g.clock(s.from)+' to '+g.clock(s.to===24?23.98:s.to);return {title:'Town',lead:Object.keys(L.cards).length+' of '+CARDS.length+' postcards · standing '+S.rep.town,rows:[
   ...Object.keys(TALES).filter(tale).map(id=>{const t=tale(id),s=step(id);return line(TALES[id].title,t.how?'Settled':s?'Next: '+when(s):'Decide what to do',()=>g.show('tale',id),{dot:!!t.how})}),
   ...Object.keys(CLUBS).filter(id=>L.clubs[id]).map(id=>{const s=state(id);return line(CLUBS[id].name,s.t[0],()=>g.show('club',id),{tag:s.done?'Done':CLUBS[id].unit(s.n)+' / '+CLUBS[id].unit(s.t[1])})}),
   line('Notice boards','Tallital, the lakefront and The Flats',()=>g.guide(BOARDS.map(([id])=>spots.get('b:'+id)).sort((a,b)=>g.dist(a,w.avatar)-g.dist(b,w.avatar))[0]),{}),line('Postcards','The ones you found',()=>g.show('cards')),line('What was said and done','',()=>g.show('townlog'))]}},
  tale(id){const K=TALES[id],t=tale(id);if(!t)return {title:'Town',rows:[]};const s=step(id),L=t.how?K.steps.at(-1):s||K.steps.at(-1);return {title:K.title,lead:t.how?'Settled. '+K.end.find(e=>e[1]===t.how)[0].replace(/ {2}·.*/,'')+'.':K.lead.replace(/^On the.*?: /,''),rows:[...t.clues.map(c=>g.line(c,'',null,{quiet:true})),...(t.how?[]:[t.hint===t.step&&s?g.line(s.hint,'',()=>g.guide(g.where(L.at)),{main:true}):s?g.line('Give me a hint','',()=>{t.hint=t.step;save();g.draw()}):g.line('Show the way','To decide',()=>g.guide(g.where(L.at)),{main:true})])]}},
  club(id){const s=state(id),K=CLUBS[id];if(!s)return {title:'Town',rows:[]};return {title:K.name,lead:K.says,rows:[g.line(s.t[0],s.done?'Done for this week':CLUBS[id].unit(s.n)+' of '+CLUBS[id].unit(s.t[1]),null,{quiet:true}),g.line('Sign the list',s.done?'Come back next week':s.ready?inr(K.pay)+' to your bank':'Not yet',s.ready&&!s.done?()=>{claim(id);g.draw()}:null,{main:s.ready&&!s.done}),g.line('Good weeks',s.C.done.length>=3?'Badge earned':'Three earn the badge',null,{tag:String(s.C.done.length),quiet:true})]}},
  cards(){const L=mine();return {title:'Postcards',lead:'Somebody left them at the viewpoints.',rows:CARDS.map(c=>L.cards[c.id]?g.line(c.title,c.text,null,{quiet:true}):g.line('Not found yet','Somewhere near '+w.marks.find(s=>s.id===c.site).name,()=>g.guide(w.marks.find(s=>s.id===c.site))))}},
  townlog(){const L=mine();return {title:'Said and done',lead:L.log.length?'':'Nothing yet.',rows:L.log.slice().reverse().map(([d,t])=>g.line(t,'Day '+d,null,{quiet:true}))}}
 }
 return {build,near,tick,photo,screens,begin,choose,join,claim,state,tale,step,spots,mine}
}
