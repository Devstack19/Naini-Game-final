// What the town says about you. A deed goes round for three days; every shopkeeper who has heard of it brings it up once.
const DAYS=3,MOST=8
export const TALK={
 struck:{bad:true,say:['You are the one who drove into somebody. Slower past my door, please.','My cousin saw you hit that person on the road. Is the hospital bill paid?','People are saying your name today, and not kindly. Watch the road.']},
 crash:{bad:true,say:['That bang on the road was you, no? The whole bazaar put its cups down.','I hear you are collecting other people\'s bumpers.','There is still glass on the road from your last visit.']},
 fine:{bad:true,say:['The police post had a guest, I hear. No credit today, then.','You paid a fine. We all did once. Do not make it a habit.','The constable was in here earlier. He described your shoes very well.']},
 mission:{say:['Good work with that "%". News walks downhill quickly here.','I heard how "%" ended. You kept your word.','So it was you, "%". My wife told me before you did.']},
 bought:{say:['New vehicle, I hear. % ! Sweets are customary, you know.','The %, no? Naveen has been telling everybody he sold it.','They say you drive a % now. Mind my shutters with it.']},
 met:{say:['You stopped for somebody who needed it. That gets about, here.','I heard you helped a stranger. Most people look at their phones.','Somebody was in here speaking well of you.']},
}
/** Something the town will talk about. The same thing twice in a day is one story. */
export function heard(S,k,name=''){
 if(!TALK[k])return;const L=S.deeds||=[];const same=L.find(d=>d.k===k&&d.day===S.day&&d.who===S.who);if(same){if(name)same.name=String(name).slice(0,60);return}
 L.push({k,name:String(name).slice(0,60),day:S.day,who:S.who,n:L.length?L[L.length-1].n+1:1,told:[]});while(L.length>MOST)L.shift()
}
/** What this shopkeeper has to say about it, or null. Newest first, and never the same story twice from one mouth. */
export function gossip(S,shop){
 const d=[...S.deeds||[]].reverse().find(d=>d.who===S.who&&S.day-d.day<DAYS&&d.told.length<12&&!d.told.includes(shop));if(!d||!TALK[d.k])return null
 const L=TALK[d.k].say,text=L[(d.n+d.told.length)%L.length].replace(' % !',' '+(d.name||'Your own')+'!').replace('%',d.name||'vehicle');d.told.push(shop);return text
}
