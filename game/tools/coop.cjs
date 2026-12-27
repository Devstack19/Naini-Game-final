// The server for playing together. It keeps the rules, the money, the seats and the clock. Nothing is stored after it stops.
// Usage: node tools/coop.cjs [port] [--lan]     It answers this computer only, unless --lan is given.
const http=require('http'),crypto=require('crypto'),path=require('path'),esbuild=require('esbuild')
const args=process.argv.slice(2),lan=args.includes('--lan'),port=+args.find(a=>/^\d+$/.test(a))||5190
const code=esbuild.buildSync({entryPoints:[path.join(__dirname,'../src/room.js')],bundle:true,write:false,format:'cjs'}).outputFiles[0].text,m={exports:{}};new Function('module','exports',code)(m,m.exports);const {createRoom,delta}=m.exports
const rooms=new Map(),now=()=>performance.now()/1000,LETTERS='ABCDEFGHJKMNPQRSTVWXYZ23456789',MOST=40
const fresh=()=>{let c;do c=Array.from(crypto.randomBytes(6),b=>LETTERS[b%LETTERS.length]).join('');while(rooms.has(c));return c}
const server=http.createServer((q,r)=>{r.writeHead(q.url==='/'?200:404,{'content-type':'text/plain'}).end('Nainital, together. '+rooms.size+' open')})
const frame=text=>{const b=Buffer.from(text),n=b.length,h=n<126?Buffer.from([129,n]):n<65536?Buffer.from([129,126,n>>8,n&255]):null;if(!h)throw new Error('too long');return Buffer.concat([h,b])}
server.on('upgrade',(req,sock)=>{
 const key=req.headers['sec-websocket-key'],from=req.headers.origin||'';let ok=!!key;try{if(from&&from!=='null'&&from!=='file://'){const h=new URL(from).hostname;ok&&=['localhost','127.0.0.1','::1','[::1]'].includes(h)||lan&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)}}catch{ok=false}
 if(!ok)return sock.end('HTTP/1.1 403 Forbidden\r\n\r\n')
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n')
 const C={sock,room:null,id:null,was:null,tokens:60,at:now()};let buf=Buffer.alloc(0),parts=[]
 const send=C.send=o=>{if(!sock.destroyed&&sock.writableLength<1e6)sock.write(frame(JSON.stringify(o)))},shut=()=>{if(C.room&&C.id&&C.room.clients.get(C.id)===C){C.room.clients.delete(C.id);C.room.gone(C.id,now())}C.room=null;sock.destroy()}
 sock.on('error',shut);sock.on('close',shut)
 sock.on('data',d=>{
  buf=Buffer.concat([buf,d]);if(buf.length>70000)return shut()
  for(;;){
   if(buf.length<2)return;const op=buf[0]&15,fin=buf[0]>>7,masked=buf[1]>>7;let n=buf[1]&127,at=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);at=4}else if(n===127)return shut();if(!masked||n>8192)return shut();if(buf.length<at+4+n)return
   const mask=buf.subarray(at,at+4),body=Buffer.from(buf.subarray(at+4,at+4+n));for(let i=0;i<n;i++)body[i]^=mask[i&3];buf=buf.subarray(at+4+n)
   if(op===8)return shut();if(op===9){sock.write(Buffer.concat([Buffer.from([138,body.length]),body]));continue}if(op===10)continue;if(op!==1&&op!==0)return shut();parts.push(body);if(!fin){if(parts.length>8)return shut();continue}
   const text=Buffer.concat(parts).toString();parts=[];const t=now();C.tokens=Math.min(60,C.tokens+(t-C.at)*40);C.at=t;if(--C.tokens<0){if(C.tokens<-200)return shut();continue}
   let q;try{q=JSON.parse(text)}catch{continue}if(q&&typeof q==='object')handle(q,t)
  }})
 function handle(q,t){
  if(q.k==='open'||q.k==='join'){
   if(C.room)return;let R;if(q.k==='open'){if(rooms.size>=MOST)return send({k:'no',why:'busy'});const c=fresh();R=createRoom(c,{now:t,token:()=>crypto.randomBytes(12).toString('hex')});R.clients=new Map();rooms.set(c,R)}else R=rooms.get(String(q.code||'').toUpperCase().trim());if(!R)return send({k:'no',why:'no such outing'})
   const a=R.join({name:q.name,face:q.face,key:q.key},t);if(!a.ok)return send({k:'no',why:a.why});const old=R.clients.get(a.id);if(old&&old!==C){old.room=null;old.sock.destroy()}C.room=R;C.id=a.id;R.clients.set(a.id,C);return send({k:'in',code:R.code,id:a.id,key:a.key,again:!!a.again})
  }
  if(q.k==='time')return send({k:'time',a:q.a,t});if(!C.room)return
  const a=C.room.ask(C.id,q,t);if(q.k!=='move'||!a.ok)send({k:'re',n:q.n??null,of:q.k,...a})
  if(a.removed){const o=C.room.clients.get(a.removed);if(o){o.send({k:'no',why:'removed by the host'});o.room=null;C.room.clients.delete(a.removed);o.sock.end()}}if(a.left){C.room.clients.delete(C.id);C.room=null;sock.end()}
 }
})
setInterval(()=>{const t=now();for(const [c,R] of rooms){R.tick(t);if(!R.people.size&&t-R.born>30){rooms.delete(c);continue}for(const [id,C] of R.clients){const s=R.seen(id,t);if(!s)continue;const d=delta(C.was,s);C.was=JSON.parse(JSON.stringify(s));C.send({k:'st',...d})}}},66)
server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>console.log('Playing together on port '+port+(lan?', open to this network':', this computer only')))
