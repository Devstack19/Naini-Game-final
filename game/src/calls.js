// One phone line. Every ring, conversation and missed call goes through here, so two can never overlap.
// `resolve(id)` says what the other person is doing: {answer,after,lines...} or {answer:false,why}.
export const LIVE=['dialling','incoming','connected']
export function createCalls({now,resolve,emit=()=>{},log}){
 let call=null
 const end=state=>{
  if(!call)return null
  const c=call;call=null;c.state=state;c.ended=now()
  const row={id:c.id,who:c.who,dir:c.dir,state,at:c.at,talk:Math.round(c.talk)};const rows=log();rows.unshift(row);if(rows.length>60)rows.length=60
  emit('ended',c,row);return row
 }
 const L={
  get call(){return call},get busy(){return !!call},
  dial(who,video=false){
   if(call)return false
   const r=resolve(who);call={id:'c'+Math.round(now()*1000)+who,who,dir:'out',state:'dialling',t:0,talk:0,at:now(),plan:r,mute:false,speaker:video,video};emit('dialling',call);return true
  },
  ring(who,plan={}){
   if(call){const row={id:'c'+Math.round(now()*1000)+who,who,dir:'in',state:'missed',at:now(),talk:0};log().unshift(row);emit('waiting',{who,plan},row);return false}
   call={id:'c'+Math.round(now()*1000)+who,who,dir:'in',state:'incoming',t:0,talk:0,at:now(),plan,mute:false,speaker:!!plan.video,video:!!plan.video};emit('incoming',call);return true
  },
  answer(){if(call?.state!=='incoming')return false;call.state='connected';call.t=0;emit('connected',call);return true},
  decline(){return call?.state==='incoming'?end('declined'):null},
  hang(){return !call?null:end(call.state==='connected'?'answered':call.dir==='out'?'cancelled':'declined')},
  // Losing the phone, falling in the lake or changing hands ends a conversation and turns a ring into a missed call.
  interrupt(){return !call?null:end(call.state==='connected'?'interrupted':call.dir==='in'?'missed':'cancelled')},
  toggle(k){if(call&&(k==='mute'||k==='speaker'||k==='video'))call[k]=!call[k]},
  tick(dt){
   if(!call)return;call.t+=dt
   if(call.state==='connected'){call.talk+=dt;return}
   if(call.state==='incoming'){if(call.t>18)end('missed');return}
   const r=call.plan
   if(r.answer){if(call.t>=(r.after??2.5)){call.state='connected';call.t=0;emit('connected',call)}}
   else if(call.t>=(r.why==='busy'?2:8))end(r.why==='busy'?'busy':r.voicemail?'voicemail':'unanswered')
  }
 }
 return L
}
