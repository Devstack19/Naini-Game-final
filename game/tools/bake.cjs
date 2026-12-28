// Writes down every furnished room exactly as the game builds it, for tools/blender/bake.py to light.
// Usage: node tools/bake.cjs <work dir> [room ids...]   options: --port 5178 --full (surfaces too, for tools/blender/still.py)   Then: python tools/blender/bake.py <work dir> [ids...]
// node tools/bake.cjs --check [ids...] writes nothing and fails when the light of a room no longer fits its layout.
// Run it again after moving furniture or walls: the game checks the layout and falls back to plain light when it no longer fits.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process')
const args=process.argv.slice(2),i=args.indexOf('--port'),port=i<0?5178:+args.splice(i,2)[1],full=args.includes('--full')&&!!args.splice(args.indexOf('--full'),1),check=args.includes('--check')&&!!args.splice(args.indexOf('--check'),1),out=check?null:args.shift()||'bake',stored=check?require('../src/lights.json'):null,stale=[]
;(async()=>{
 const {chromium}=require('playwright');if(out)fs.mkdirSync(out,{recursive:true})
 const server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 try{
  const page=await browser.newPage({viewport:{width:160,height:90}});page.setDefaultTimeout(200000);page.on('pageerror',e=>console.log('ERROR '+e.message))
  await page.addInitScript(()=>{localStorage.gfx='low';const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?0:raf(f)})
  await page.goto('http://127.0.0.1:'+port+'/');await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.props?.ready);await page.evaluate(()=>{held=true})
  for(const id of await page.evaluate(()=>dev.props.rooms.filter(r=>r.box).map(r=>r.box.id))){
   if(args.length&&!args.includes(id))continue
   const d=await page.evaluate(async ([id,full])=>{
    const r=dev.props.rooms.find(r=>r.box?.id===id),b=r.box,R=dev.rooms.find(r=>r.store.id===id);dev.travel(...b.f.out(b.u,b.D/2));dev.settle(2,3)
    if(!r.items.length)return null
    const d=dev.props.dump(r,full),{T}=dev,m=new T.Matrix4(),box=(R.boxes||[]).map(([x,y,z,w,h,k,c,a=0,g,t=0])=>{const [u,v]=b.f.in(x,z);return [u-b.u,y-b.y,v,w,h,k,a-b.f.ang,t,c.getHex?.()??c]}),lit=([x,y,z,k])=>{const [u,v]=b.f.in(x,z);return [u-b.u,y-b.y,v,k]}
    const pack=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}
    return {id,hash:d.hash,size:d.size,rects:d.rects,W:b.W,H:b.H,D:b.D,kind:R.store.kind,layout:R.store.layout||'',boxes:box,lamps:(R.lights||[]).map(lit),beams:R.beams||[],pos:pack(d.pos),col:pack(d.col),skin:pack(d.skin),lm:pack(d.lm),idx:pack(d.idx),...Object.fromEntries(['uv','nor','gpos','gcol','gidx'].filter(k=>d[k]).map(k=>[k,pack(d[k])]))}},[id,full])
   if(!d){console.log(id,'has nothing in it');continue}
   if(check){if(stored[id]?.hash!==d.hash)stale.push(id);continue}
   for(const k of ['pos','col','skin','lm','idx','uv','nor','gpos','gcol','gidx'])if(d[k]){fs.writeFileSync(path.join(out,id+'.'+k),Buffer.from(d[k],'base64'));delete d[k]}
   fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(d));console.log(id.padEnd(12),`${d.W.toFixed(1)} x ${d.D.toFixed(1)} x ${d.H.toFixed(1)} m`,'boxes',d.boxes.length,'lamps',d.lamps.length,'beams',d.beams.length,'picture',d.size)
  }
 }finally{await browser.close();server.kill()}
 if(check){console.log(stale.length?'Out of date: '+stale.join(' '):'Room light fits every room');process.exitCode=stale.length?1:0}
})()
