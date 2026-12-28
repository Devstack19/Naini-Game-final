// One line of help, at the moment it is of use, and never twice. `at` looks at what is going on; `say` gets the
// words for a control, which differ between a keyboard and a touch screen.
export const HINTS=[
 ['wallet',s=>s.fresh>8&&!s.riding,k=>k('KeyB')+' opens your pack. What you carry is really in it.'],
 ['ride',s=>s.near&&!s.riding,k=>k('KeyF')+' gets you into a vehicle. Some of them belong to somebody.'],
 ['belt',s=>s.riding&&s.v>2,k=>'Ease off before a hairpin. '+k('Space')+' is the handbrake.'],
 ['lamps',s=>s.riding&&(s.hour>18.4||s.hour<5.6),k=>'It is dark. '+k('KeyL')+' works the lamps, though they come on by themselves.'],
 ['wet',s=>s.riding&&s.v>6&&s.rain,()=>'Wet road. Brake earlier than you think you need to.'],
 ['food',s=>s.food<35,k=>'You are getting hungry. Tea stalls, momos and the cafe are marked on the map, '+k('KeyM')+'.'],
 ['rest',s=>s.rest<25,()=>'You are tired. Your own bed is the best cure, and it saves the day too.'],
 ['police',s=>s.stars>0,()=>'The police are looking for you. Get out of sight, or stop and pay the fine.'],
 ['phone',s=>s.unread>0&&!s.riding,k=>'Somebody has written to you. '+k('KeyP')+' takes out the phone.'],
]
export const GAP=40
/** The hint for this moment, or null. Marks it as given. */
export function hint(S,s,now,last=-Infinity){
 if(now-last<GAP||s.busy)return null
 const h=HINTS.find(([id,at])=>!S.seen.includes('hint.'+id)&&at(s));if(!h)return null
 S.seen.push('hint.'+h[0]);return h
}
/** What was left open, told once on coming back: the next piece of the story, or else a wish of their own. */
export const leftOff=(S,mission,wish)=>'Day '+S.day+'. '+(mission?'Still waiting: '+mission.title+'.':wish?'You wanted: '+wish.name[0].toLowerCase()+wish.name.slice(1)+'.':'The town is yours.')
