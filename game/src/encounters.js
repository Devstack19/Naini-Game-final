import {heard} from './gossip.js'
// People met by chance. Two come up on any day, at different places and hours, and nobody is met again within a week.
// What the player did is kept in the save, and something comes of it a day or two later.
const luck=(a,b)=>{const t=Math.sin(a*91.7+b*47.3)*15731.743;return t-Math.floor(t)}
export const AGAIN=7
// job(): the errand as an ordinary mission, so targets, saving and giving up work as they do everywhere else.
export const MEET={
 tourist:{who:'mrs_rao',at:['boat_club','upper_mall','arrival'],from:9,to:18,ask:'Excuse me! We have walked past the same tea stall twice. Which way to the Naina Devi temple?',
  answer:[['Mallital, at the north end by The Flats',true,'North end, by The Flats. Bless you. The children have stopped believing me.'],['Tallital, past the bus stand',false,'Past the bus stand? Oh. All right. Come, children.'],['Up the hill to Snow View',false,'Up there? In these shoes? All right.']],
  later:{good:['mrs_rao','We found the temple, and the momos beside it. Thank you!'],bad:['mrs_rao','No temple at that end. We did find a very nice bench.']}},
 delivery:{who:'mr_joshi',at:['print_shop','flats'],from:10,to:17,ask:'You walk fast? These account books must reach the lodge before the rain gets into them. ₹220 if they arrive dry.',
  job:p=>({id:'job-books',title:'Books before the rain',district:'Mallital',reward:{money:220,rep:2},objectives:[{type:'use',at:p,label:'Take the parcel of books',gives:['parcel'],text:'Take the books',checkpoint:true},{type:'use',at:'lodge',label:'Hand over the books',takes:['parcel'],text:'Get the books to Negi Lodge, Tallital',checkpoint:true,time:{limit:420}}]}),
  later:{good:['mr_joshi','Every page dry. If you need a printer to like you, one does.']}},
 camera:{who:'hana',at:['boat_walk','lake_bend'],from:8,to:18,ask:'I put my camera down to tie my shoe, near the Mallital boat stand, I think. Two weeks of pictures are in it.',
  job:p=>({id:'job-camera',title:'A lost camera',district:'Mall Road',reward:{money:0,rep:3},objectives:[{type:'use',at:[-732,-1246],label:'Pick up the camera',gives:['camera'],text:'Look for the camera near the Mallital boat stand',checkpoint:true},{type:'talk',npc:'hana',text:'Take the camera back to its owner',lines:[['hana','You found it! And you did not even look inside, did you? You can look now.'],['you','That is the bridge at Tallital, in the fog. I walk past it every day.']],takes:['camera'],cast:{hana:p}}]}),
  later:{good:['hana','I am printing one for you: the fog one. Pick it up from the post some day.'],gift:'fogprint'}},
 ride:{who:'suresh',at:['school_lane','upper_mall'],from:8,to:19,ask:'My bus has a flat and I have thirty-one people going to Kathgodam. Can somebody drive me to the garage for a wheel?',
  job:p=>({id:'job-wheel',title:'A wheel for the bus',district:'Tallital',reward:{money:260,rep:2},cast:{suresh:p},objectives:[{type:'enter',vehicle:'car',text:'Get in a car',supply:0,checkpoint:true},{type:'goto',at:p,vehicle:'car',stop:true,r:9,text:'Pick up Suresh'},{type:'goto',at:'garage',vehicle:'car',stop:true,r:9,cast:{suresh:null},text:'Drive Suresh to Kabir\'s garage',checkpoint:true}]}),
  later:{good:['suresh','Rolling again. When you see bus 14, wave. I will stop.']}},
 missed:{who:'mr_dutt',at:['arrival','lodge'],from:18.5,to:22,ask:'The last bus went while I was buying peanuts. Is there anywhere a person can sleep that does not cost like a wedding?',
  answer:[['Leela at Negi Lodge will find you a room',true,'Negi Lodge. Leela. And she makes tea? Then I am glad I missed it.'],['The Grand Hotel is the only one open',false,'The Grand. I see. Goodbye, savings.'],['I am sorry, I do not know',null,'No, no. Thank you for stopping at least.']],
  later:{good:['mr_dutt','Best sleep in years. She would not take money for the tea.'],bad:['mr_dutt','I slept in a hotel lobby chair, for free, until six. It was a good chair.']}},
}
// Who is out there today: [id, place] by the hour.
export function today(S){
 const ids=Object.keys(MEET),out=[]
 for(let slot=0;slot<2;slot++){const open=ids.filter(id=>!(S.met[id]&&S.day-S.met[id].day<AGAIN)&&!out.some(o=>o.id===id));if(!open.length)break;const id=open[Math.floor(luck(S.day,slot+3)*open.length)],M=MEET[id];out.push({id,M,place:M.at[Math.floor(luck(S.day,slot+11)*M.at.length)]})}
 return out
}
export const waiting=S=>today(S).filter(o=>S.hour>=o.M.from&&S.hour<o.M.to)
export function settle(S,id,how){S.met[id]={day:S.day,how,told:false};if(how==='good')heard(S,'met')}
// Word that comes back after a day or two. Returns the ones that are due and marks them told.
export function news(S){const out=[];for(const [id,m] of Object.entries(S.met))if(!m.told&&S.day>m.day&&S.hour>10){m.told=true;const L=MEET[id]?.later[m.how];if(L)out.push({id,who:L[0],text:L[1],gift:m.how==='good'?MEET[id].later.gift:null})}return out}
