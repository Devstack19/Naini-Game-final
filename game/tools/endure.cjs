// Goes round the town again and again in one session and watches what piles up: memory, meshes, textures, page nodes, save size.
// Usage: node tools/endure.cjs [minutes] [port]      Needs Playwright with Chromium. It says nothing about frame rates.
const path=require('path'),{spawn}=require('child_process'),mins=+process.argv[2]||10,port=+process.argv[3]||5187
;(async()=>{
 const {chromium}=require('playwright'),server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc','--enable-precise-memory-info']}),errors=[]
 try{
  const page=await browser.newPage({viewport:{width:320,height:180}});page.setDefaultTimeout(200000);page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{localStorage.gfx='low';const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?0:raf(f)})
  await page.goto('http://127.0.0.1:'+port+'/');await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.cast);await page.evaluate(()=>{held=true;dev.game.freeRoam();dev.settle(10,1)})
  const end=Date.now()+mins*6e4,L=[];let lap=0
  while(Date.now()<end||lap<3){
   for(const [x,z,h,w] of [[-71,-43,9,'clear'],[-435,-1051,12,'rain'],[-1034,-1303,16,'mist'],[-934,-1218,19,'clear'],[188,-117,22,'storm'],[469,-77,7,'snow'],[-201,-1703,14,'clear'],[-116,-30,17,'rain']])
    await page.evaluate(([x,z,h,w])=>{const g=dev.game;g.S.hour=h;g.S.weather=w;dev.travel(x,z);dev.settle(150,1);g.phone.show('gram');dev.settle(20,1);g.phone.show('maps');dev.settle(10,1);g.phone.hide();dev.settle(40,1);g.save()},[x,z,h,w])
   const m=await page.evaluate(()=>{window.gc?.();window.gc?.();const i=dev.renderer.info.memory;return [Math.round(performance.memory.usedJSHeapSize/1e6),i.geometries,i.textures,document.querySelectorAll('*').length,Math.round((localStorage['naini.save']||'').length/1024),dev.game.S.day,dev.errors.length]})
   L.push(m);lap++;console.log('lap '+lap+'  '+Math.round((mins*6e4-(end-Date.now()))/1000)+' s  heap '+m[0]+' MB  meshes '+m[1]+'  textures '+m[2]+'  nodes '+m[3]+'  save '+m[4]+' kB  day '+m[5]+'  errors '+m[6])
  }
  const own=await page.evaluate(()=>dev.errors);if(errors.length||own.length)throw new Error([...errors,...own].slice(0,3).join(' | '))
  // The first lap still loads things. After that a lap may not cost more than a little.
  const a=L[Math.min(1,L.length-1)],b=L[L.length-1],n=Math.max(1,L.length-2),per=k=>((b[k]-a[k])/n);console.log('per lap after the second: heap '+per(0).toFixed(1)+' MB, meshes '+per(1).toFixed(1)+', textures '+per(2).toFixed(1)+', nodes '+per(3).toFixed(1));if(per(0)>8||per(1)>25||per(2)>6||per(3)>40)throw new Error('something piles up')
  console.log('Endurance OK, '+L.length+' laps')
 }finally{await browser.close();server.kill()}
})().catch(e=>{console.error(e.message);process.exit(1)})
