// Fixed camera views in the real renderer, so two builds can be compared from the same places.
// Usage: node tools/shots.cjs <out dir> [view ids...]   options: --views file.json --port 5178 --q low --size 800x450
// --save file.json writes down where each camera stood, so that an older build can be photographed from the same spots.
// Needs Playwright with Chromium. Without a graphics card it runs on a software rasteriser, so its frame times say nothing about a real device.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process')
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf('--'+k);if(i<0)return d;return args.splice(i,2)[1]}
const port=+opt('port',5178),q=opt('q','low'),[W,H]=opt('size','800x450').split('x').map(Number),list=opt('views',path.join(__dirname,'views.json')),save=opt('save',''),kept=[],out=args.shift()||'shots',views=JSON.parse(fs.readFileSync(list))
;(async()=>{
 const {chromium}=require('playwright');fs.mkdirSync(out,{recursive:true})
 const up=await fetch('http://127.0.0.1:'+port+'/').then(r=>r.ok,()=>false),server=up?null:spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'})
 if(server)await new Promise(r=>setTimeout(r,900))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[]
 try{
  const page=await browser.newPage({viewport:{width:W,height:H}});page.setDefaultTimeout(900000)
  page.on('pageerror',e=>errors.push('page: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text().slice(0,300))})
  await page.addInitScript(q=>{localStorage.gfx=q;const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?(window.next=f,0):raf(f)},q);const t0=Date.now()
  await page.goto('http://127.0.0.1:'+port+'/');await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.cast,null,{polling:1000});
  // Nothing is drawn while the woodland grows: on a slow machine the drawing would starve it.
  await page.evaluate(()=>{held=true});await page.waitForFunction(()=>dev.grown,null,{polling:1000});await page.evaluate(async()=>{dev.look(-60,-30);for(let i=0;i<4;i++){dev.settle(20,1);await new Promise(r=>setTimeout(r,1500))}});console.log('loaded in '+((Date.now()-t0)/1000).toFixed(1)+' s')
  for(const v of views.filter(v=>!args.length||args.includes(v.id))){
   // The page's own loop is held still: the world steps a fixed number of times undrawn, then a few frames are drawn.
   const info=await page.evaluate(async v=>{dev.view=null;dev.look(v.x,v.z,v.a,v.h,v.w,v.p??.06);if(v.run)await new Function('return (async()=>{'+v.run+'})()')();dev.settle(v.steps||90,1);await new Promise(r=>setTimeout(r,v.wait||900));dev.settle(1,1);dev.fresh();const b=dev.settle(1,v.frames||3);await new Promise(r=>setTimeout(r));return {...b,view:dev.view||undefined,at:[dev.avatar.x,dev.avatar.z].map(n=>+n.toFixed(1))}},v)
   if(save)kept.push({...v,run:info.view?`dev.travel(${info.at[0]},${info.at[1]});dev.view=${JSON.stringify(info.view)}`:undefined,view:undefined}),fs.writeFileSync(save,JSON.stringify(kept));delete info.view
   await page.screenshot({path:path.join(out,v.id+'.png')});console.log(v.id.padEnd(16)+JSON.stringify(info))
  }
  const own=await page.evaluate(()=>dev.errors);for(const e of [...errors,...own])console.log('ERROR '+e);process.exitCode=errors.length+own.length?1:0
 }finally{await browser.close();server?.kill()}
})()
