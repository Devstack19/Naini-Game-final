// "Thread": the little programming language on the town's computers. It can count, decide, repeat, draw a woven pattern,
// lay out a shop window and add up a bill. That is all it can do: the words below are the whole language, nothing typed
// here is ever handed to JavaScript, and every run has a fixed number of steps and values to spend.
export const LIMITS={steps:20000,values:2000,depth:24,text:200,lines:200}
const KEYS=new Set(['let','repeat','while','if','else','to','return','true','false','and','or','not'])
export const WORDS={
 say:'say(value) writes a line',colour:'colour("red") picks the yarn',cell:'cell(row, column) colours one square of the cloth',row:'row(n) colours a whole row',
 place:'place("item", x, y) puts something in the shop window',item:'item("name", count, price) adds a line to the bill',tax:'tax(percent) adds tax to the bill',
 min:'min(a, b)',max:'max(a, b)',round:'round(a)',floor:'floor(a)',random:'random(n) a whole number from 0 to n−1, the same on every run',length:'length(text)'}
export const YARN={red:'#b3372f',maroon:'#6e2430',orange:'#d8743a',gold:'#d9a92f',yellow:'#ecd34e',green:'#3f7f4c',teal:'#2f8a8a',blue:'#2f5f9a',indigo:'#33396e',purple:'#6f4a8c',pink:'#d77f9c',brown:'#7a5236',white:'#f2ede0',grey:'#8f9296',black:'#22242a'}
export const GOODS=['jacket','shawl','cap','candle','book','jar','basket','lamp','poster','flowers']
const own_=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
class Trouble extends Error{constructor(line,text){super(text);this.line=line}}
const stop=(line,text)=>{throw new Trouble(line,text)}
// Pieces of a program, each with the line it stands on. `kind` is what the editor colours by.
export function pieces(src){
 const out=[];let i=0,line=1
 while(i<src.length){
  const c=src[i];let j=i+1,kind
  if(c==='\n'){out.push({kind:'end',text:'\n',line,at:i});line++;i++;continue}
  if(/\s/.test(c)){i++;continue}
  if(c==='#'){while(j<src.length&&src[j]!=='\n')j++;kind='note'}
  else if(/[0-9]/.test(c)){while(j<src.length&&/[0-9.]/.test(src[j]))j++;kind='number'}
  else if(/[A-Za-z_]/.test(c)){while(j<src.length&&/[A-Za-z0-9_]/.test(src[j]))j++;const w=src.slice(i,j);kind=KEYS.has(w)?'key':own_(WORDS,w)?'word':'name'}
  else if(c==='"'){while(j<src.length&&src[j]!=='"'&&src[j]!=='\n')j++;if(src[j]!=='"'){out.push({kind:'bad',text:src.slice(i,j),line,at:i,why:'This text has no closing quote.'});i=j;continue}j++;kind='text'}
  else if('=!<>'.includes(c)&&src[j]==='='){j++;kind='sign'}
  else if('+-*/%=<>(){},'.includes(c))kind='sign'
  else kind='bad'
  out.push({kind,text:src.slice(i,j),line,at:i});i=j
 }
 return out
}
function parse(src){
 if(src.split('\n').length>LIMITS.lines)stop(LIMITS.lines,'Programs here can have '+LIMITS.lines+' lines.')
 const P=pieces(src).filter(p=>p.kind!=='note');let k=0,depth=0
 for(const p of P)if(p.kind==='bad')stop(p.line,p.why||'“'+p.text+'” means nothing here.')
 const last=P.length?P[P.length-1].line:1,look=()=>P[k]||{kind:'eof',text:'',line:last},next=()=>{const p=look();k++;return p}
 const is=t=>{const p=look();return p.kind!=='text'&&p.text===t},lines=()=>{while(look().kind==='end')k++}
 const need=(t,why)=>{if(!is(t))stop(look().line,why||'I expected “'+t+'” here'+(look().text.trim()?', not “'+look().text+'”.':'.'));return next()}
 const name=()=>{const p=next();if(p.kind!=='name')stop(p.line,p.kind==='key'||p.kind==='word'?'“'+p.text+'” already has a meaning. Pick another name.':'I expected a name here.');return p.text}
 const deeper=f=>{if(++depth>LIMITS.depth)stop(look().line,'This is nested too deeply.');const r=f();depth--;return r}
 const LEVEL=[['or'],['and'],['==','!='],['<','>','<=','>='],['+','-'],['*','/','%']]
 const expr=(l=0)=>deeper(()=>{if(l===LEVEL.length)return unary();let a=expr(l+1);while(LEVEL[l].some(is)){const o=next();a={t:'op',op:o.text,a,b:expr(l+1),line:o.line}}return a})
 const unary=()=>{if(is('-')||is('not')){const o=next();return {t:'un',op:o.text,a:deeper(unary),line:o.line}}return atom()}
 const list=()=>{const L=[];need('(');lines();if(!is(')'))for(;;){L.push(expr());lines();if(!is(','))break;next();lines()}need(')','This bracket was never closed.');return L}
 const atom=()=>{const p=next()
  if(p.kind==='number'){const v=Number(p.text);if(!Number.isFinite(v))stop(p.line,'“'+p.text+'” is not a number.');return {t:'v',v}}
  if(p.kind==='text')return {t:'v',v:p.text.slice(1,-1).slice(0,LIMITS.text)}
  if(p.text==='true'||p.text==='false')return {t:'v',v:p.text==='true'}
  if(p.text==='('&&p.kind==='sign'){const e=expr();need(')','This bracket was never closed.');return e}
  if(p.kind==='name'||p.kind==='word')return is('(')?{t:'call',f:p.text,a:list(),line:p.line}:{t:'get',n:p.text,line:p.line}
  stop(p.line,p.kind==='end'||p.kind==='eof'?'Something is missing at the end of this line.':'I did not expect “'+p.text+'” here.')}
 const block=()=>{lines();need('{','A block starts with “{”.');const L=[];for(;;){lines();if(look().kind==='eof')stop(last,'A block was never closed with “}”.');if(is('}')){next();return L}L.push(statement())}}
 const finish=s=>{if(!['end','eof'].includes(look().kind)&&!is('}'))stop(look().line,'One thing on each line, please. “'+look().text+'” belongs on the next.');return s}
 const statement=()=>deeper(()=>{const p=look(),line=p.line
  if(is('let')){next();const n=name();need('=');return finish({t:'let',n,e:expr(),line})}
  if(is('repeat')){next();const e=expr();return {t:'repeat',e,b:block(),line}}
  if(is('while')){next();const e=expr();return {t:'while',e,b:block(),line}}
  if(is('if')){next();const e=expr(),b=block();let o=null;const back=k;lines();if(is('else')){next();o=is('if')?[statement()]:block()}else k=back;return {t:'if',e,b,o,line}}
  if(is('to')){next();const n=name(),a=[];need('(');while(!is(')')){a.push(name());if(is(','))next();else break}need(')');return {t:'to',n,a,b:block(),line}}
  if(is('return')){next();return finish({t:'return',e:['end','eof'].includes(look().kind)||is('}')?{t:'v',v:0}:expr(),line})}
  if(p.kind==='name'&&P[k+1]?.text==='='&&P[k+1].kind==='sign'){next();next();return finish({t:'set',n:p.text,e:expr(),line})}
  return finish({t:'do',e:expr(),line})})
 const out=[];for(;;){lines();if(look().kind==='eof')return out;if(is('}'))stop(look().line,'There is one “}” too many.');out.push(statement())}
}
// Runs a program as a generator, so that the console can stop it between two steps. `yield` comes every 200 steps.
export function* steps(src){
 const out={lines:[],cloth:{},size:16,window:[],bill:[],tax:0,steps:0,error:null},base={},fns={};let line=1,yarn='red',seed=7,values=0,calls=0
 const tick=n=>{line=n||line;if(++out.steps>LIMITS.steps)stop(line,'This has run for '+LIMITS.steps+' steps without ending. Is a loop missing its way out?')}
 const num=(v,what='number')=>{if(typeof v!=='number'||!Number.isFinite(v))stop(line,'I need a '+what+' here, and got '+show(v)+'.');return v}
 const show=v=>typeof v==='string'?'“'+v+'”':String(v),plain=v=>typeof v==='number'?String(Math.round(v*1e6)/1e6):String(v)
 const whole=(v,lo,hi,what)=>{num(v);if(v!==Math.floor(v)||v<lo||v>hi)stop(line,what+' goes from '+lo+' to '+hi+', in whole steps.');return v}
 const text=v=>{if(typeof v!=='string')stop(line,'I need some text in quotes here.');return v}
 const DO={
  say:v=>{if(out.lines.length>=100)stop(line,'The console has room for 100 lines.');out.lines.push(plain(v??'').slice(0,LIMITS.text));return 0},
  colour:v=>{if(!own_(YARN,text(v)))stop(line,'There is no '+show(v)+' yarn. Try '+Object.keys(YARN).slice(0,8).join(', ')+'.');yarn=v;return 0},
  cell:(r,c)=>{whole(r,0,out.size-1,'A row');whole(c,0,out.size-1,'A column');out.cloth[r+','+c]=yarn;return 0},
  row:r=>{whole(r,0,out.size-1,'A row');for(let c=0;c<out.size;c++)out.cloth[r+','+c]=yarn;return 0},
  place:(n,x,y)=>{if(!GOODS.includes(text(n)))stop(line,'The shop has no '+show(n)+'. It has '+GOODS.join(', ')+'.');whole(x,0,9,'x');whole(y,0,4,'y');if(out.window.length>=50)stop(line,'The window is full.');out.window.push({n,x,y,c:yarn});return 0},
  item:(n,k,p)=>{text(n);whole(k,1,999,'A count');if(num(p,'price')<0)stop(line,'A price cannot be less than nothing.');if(out.bill.length>=40)stop(line,'The bill has room for 40 lines.');out.bill.push({n:n.slice(0,40),k,p:Math.round(p*100)/100});return k*p},
  tax:v=>{if(num(v)<0||v>100)stop(line,'Tax goes from 0 to 100.');out.tax=v;return 0},
  min:(a,b)=>Math.min(num(a),num(b)),max:(a,b)=>Math.max(num(a),num(b)),round:a=>Math.round(num(a)),floor:a=>Math.floor(num(a)),
  random:n=>{whole(n,1,1e6,'random');seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},length:v=>text(v).length}
 const find=(env,n)=>{for(let e=env;e;e=e.up)if(own_(e.v,n))return e.v;return null},keep=(o,n,v)=>{if(!own_(o,n)&&++values>LIMITS.values)stop(line,'Too many names are being kept at once.');o[n]=v}
 function* ev(e,env){tick(e.line);if(out.steps%200===0)yield out
  if(e.t==='v')return e.v
  if(e.t==='get'){const o=find(env,e.n);if(!o)stop(e.line,own_(WORDS,e.n)?'“'+e.n+'” needs brackets: '+WORDS[e.n].split(' ')[0]:'I do not know “'+e.n+'” yet. Start with: let '+e.n+' = 0');return o[e.n]}
  if(e.t==='un'){const a=yield* ev(e.a,env);return e.op==='not'?!a:-num(a)}
  if(e.t==='op'){const a=yield* ev(e.a,env);if(e.op==='and')return a?yield* ev(e.b,env):a;if(e.op==='or')return a?a:yield* ev(e.b,env);const b=yield* ev(e.b,env);line=e.line
   if(e.op==='+'&&(typeof a==='string'||typeof b==='string'))return (plain(a)+plain(b)).slice(0,LIMITS.text)
   if(e.op==='==')return a===b;if(e.op==='!=')return a!==b;num(a);num(b);if((e.op==='/'||e.op==='%')&&b===0)stop(e.line,'Nothing can be divided by zero.')
   return {'+':a+b,'-':a-b,'*':a*b,'/':a/b,'%':a%b,'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b}[e.op]}
  const args=[];for(const a of e.a)args.push(yield* ev(a,env));line=e.line
  if(own_(fns,e.f)){const f=fns[e.f];if(args.length!==f.a.length)stop(e.line,e.f+' takes '+f.a.length+' value'+(f.a.length===1?'':'s')+', not '+args.length+'.');if(++calls>LIMITS.depth*2)stop(e.line,e.f+' keeps calling itself.');const own={v:Object.create(null),up:base};values+=f.a.length;f.a.forEach((n,i)=>own.v[n]=args[i]);const r=yield* run(f.b,own);calls--;values-=Object.keys(own.v).length;return r?r.v:0}
  if(!own_(DO,e.f))stop(e.line,'Nobody here knows how to “'+e.f+'”.');const n=DO[e.f].length;if(args.length!==n)stop(e.line,WORDS[e.f]+'.');return DO[e.f](...args)}
 function* run(L,env){for(const s of L){tick(s.line)
   if(s.t==='let')keep(env.v,s.n,yield* ev(s.e,env))
   else if(s.t==='set'){const v=yield* ev(s.e,env),o=find(env,s.n);if(!o)stop(s.line,'I do not know “'+s.n+'” yet. Start with: let '+s.n+' = …');o[s.n]=v}
   else if(s.t==='do')yield* ev(s.e,env)
   else if(s.t==='if'){const r=yield* run((yield* ev(s.e,env))?s.b:s.o||[],env);if(r)return r}
   else if(s.t==='repeat'){const n=num(yield* ev(s.e,env));if(n<0||n>LIMITS.steps)stop(s.line,'That is not a number of times I can repeat.');for(let i=0;i<Math.floor(n);i++){tick(s.line);const r=yield* run(s.b,env);if(r)return r}}
   else if(s.t==='while'){while(yield* ev(s.e,env)){const r=yield* run(s.b,env);if(r)return r}}
   else if(s.t==='to'){if(Object.keys(fns).length>=40)stop(s.line,'Forty words of your own are the most.');fns[s.n]=s}
   else if(s.t==='return')return {v:yield* ev(s.e,env)}}return null}
 base.v=Object.create(null)
 try{yield* run(parse(String(src)),base)}catch(e){if(!(e instanceof Trouble))throw e;out.error={line:e.line,text:e.message}}
 return out
}
export function run(src){const g=steps(src);for(;;){const r=g.next();if(r.done)return r.value}}
export const total=b=>{const n=b.bill.reduce((a,i)=>a+i.k*i.p,0);return {net:Math.round(n*100)/100,tax:Math.round(n*b.tax)/100,sum:Math.round(n*(100+b.tax))/100}}
export const EXAMPLES=[
 {name:'Border',src:'# A shawl border: two stripes and a row of steps\ncolour("maroon")\nrow(0)\nrow(15)\ncolour("gold")\nlet c = 0\nrepeat 16 {\n  cell(2 + c % 3, c)\n  cell(13 - c % 3, c)\n  c = c + 1\n}\n'},
 {name:'Diamonds',src:'# Every square is asked how far it is from the middle\nlet r = 0\nrepeat 16 {\n  let c = 0\n  repeat 16 {\n    let d = max(r, 7) - min(r, 7) + max(c, 7) - min(c, 7)\n    if d % 4 == 0 { colour("indigo") } else { colour("white") }\n    if d == 6 { colour("red") }\n    cell(r, c)\n    c = c + 1\n  }\n  r = r + 1\n}\n'},
 {name:'Shop window',src:'# Three shelves, with something taller in the middle\ncolour("teal")\nlet x = 0\nrepeat 5 {\n  place("jar", x * 2, 3)\n  x = x + 1\n}\ncolour("red")\nplace("shawl", 2, 1)\nplace("shawl", 7, 1)\ncolour("gold")\nplace("lamp", 4, 0)\n'},
 {name:'Bill',src:'# What a morning at the wool shop comes to\nitem("Lambswool shawl", 2, 850)\nitem("Striped muffler", 3, 260)\nif 2 + 3 >= 5 { say("Five pieces: wrap them together") }\ntax(5)\n'}]
