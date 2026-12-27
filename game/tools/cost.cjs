// What a frame costs, averaged over 42 frames so that every shadow distance comes round, at each quality preset.
// node tools/cost.cjs [--port 5178] [--presets low,medium,high,ultra,cinematic] [--views a,b] [--lavish] [--save file.json]
// Counts of draw calls and triangles hold on any machine. The milliseconds here are a software rasteriser's and say nothing about a real one.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process'),args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args.splice(i,2)[1]}
const lavish=args.includes('--lavish'),port=+opt('port',5178),presets=opt('presets','low,medium,high,ultra,cinematic').split(','),want=opt('views','living-luxury,sweet-shop,hospital,tallital,mallital,mountains').split(','),save=opt('save',''),views=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence.json'))).filter(v=>want.includes(v.id)),out=[]
;(async()=>{
 const {chromium}=require('playwright'),server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});let bad=0
 try{for(const q of presets){
  const errors=[],page=await browser.newPage({viewport:{width:320,height:180}});page.setDefaultTimeout(900000)
  page.on('pageerror',e=>errors.push('page: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text().slice(0,300))})
  await page.addInitScript(q=>{localStorage.gfx=q;const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?0:raf(f)},q);const t0=Date.now()
  await page.goto('http://127.0.0.1:'+port+'/');await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.cast,null,{polling:500});await page.evaluate(()=>{held=true});await page.waitForFunction(()=>dev.grown,null,{polling:500});const load=(Date.now()-t0)/1000
  const got=await page.evaluate(()=>dev.stage.q.name||localStorage.gfx)
  for(const v of views){const r=await page.evaluate(async({v,lavish})=>{dev.props.lavish=lavish;dev.view=null;dev.look(v.x,v.z,v.a,v.h,v.w,v.p??.06);if(v.run)await new Function('return (async()=>{'+v.run+'})()')();for(let i=0;i<4;i++){dev.settle(20,1);await new Promise(r=>setTimeout(r,700))}
    const C=[],G=[];for(let i=0;i<42;i++){dev.settle(1,1);C.push(dev.renderer.info.render.calls);G.push(dev.renderer.info.render.triangles)}const mean=a=>a.reduce((x,y)=>x+y)/a.length,m=dev.renderer.info.memory
    return {calls:Math.round(mean(C)),peakCalls:Math.max(...C),tris:Math.round(mean(G)),peakTris:Math.max(...G),geometries:m.geometries,textures:m.textures,heapMB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)}},{v,lavish});out.push({preset:got,view:v.id,...r});console.log(got.padEnd(10)+v.id.padEnd(16)+JSON.stringify(r))}
  const own=await page.evaluate(()=>dev.errors);for(const e of [...errors,...own]){bad++;console.log('ERROR '+e)}console.log(got+' started in '+load.toFixed(0)+' s, '+(errors.length+own.length)+' errors');await page.close();if(save)fs.writeFileSync(save,JSON.stringify(out,null,1))
 }}finally{await browser.close();server.kill()}process.exitCode=bad?1:0
})()
