// Closes the browser for good and opens it again on the same profile: is everything still there, pictures included?
// Usage: node tools/relaunch.cjs [port]      Needs Playwright with Chromium.
const path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process'),assert=require('assert/strict'),port=+process.argv[2]||5183
;(async()=>{
 const {chromium}=require('playwright'),server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'}),dir=fs.mkdtempSync(path.join(os.tmpdir(),'naini-'));await new Promise(r=>setTimeout(r,900))
 const errors=[];let ctx
 const launch=async()=>{
  ctx=await chromium.launchPersistentContext(dir,{viewport:{width:480,height:270},args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  const page=ctx.pages()[0]||await ctx.newPage();page.setDefaultTimeout(150000);page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{localStorage.gfx='low';const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?0:raf(f)})
  await page.goto('http://127.0.0.1:'+port+'/');await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.cast);await page.evaluate(()=>{held=true});return page}
 // What a player would notice if it changed. Pictures are compared by length and by a sum over their text.
 const state=()=>{const s=dev.game.S,sum=t=>{let a=0;for(const c of t||'')a=(a*31+c.charCodeAt(0))>>>0;return a};return JSON.parse(JSON.stringify({v:s.save_version,who:s.who,paise:s.paise,bank:s.bank,day:s.day,items:s.items,worn:s.worn,bag:s.bag,fleet:s.fleet,home:s.home,others:Object.keys(s.people).sort(),pics:s.phone.photos.map(p=>[p.subject,(p.img||'').length,sum(p.img)]),posts:s.os.gram.posts.map(p=>[p.subject,(p.img||'').length])}))}
 try{
  let page=await launch();assert.equal(await page.isVisible('#continue2'),false,'nothing to continue yet')
  await page.evaluate(()=>{dev.game.freeRoam();dev.settle(30,1)})
  await page.evaluate(()=>{const g=dev.game,s=g.S;s.done=['m01','m02'];s.paise=123450;s.bank=500000;s.items.samosa=2;s.worn=1;s.day=3
   // Two real pictures from the picture surface, as the camera makes them.
   for(const [t,c] of [['The lake from Tallital','#357'],['Me and Meera, Mallital','#a63']]){const v=document.createElement('canvas');v.width=320;v.height=180;const x=v.getContext('2d');for(let i=0;i<900;i++){x.fillStyle=i%3?c:'#'+(i*7919%4096).toString(16).padStart(3,'0');x.fillRect(i*37%320,i*53%180,14,9)}s.phone.photos.push({subject:t,img:v.toDataURL('image/jpeg',.8),day:3,hour:9,weather:'clear'})}
   g.save()})
  await page.waitForTimeout(700);await page.evaluate(()=>dev.game.save());const before=await page.evaluate(state),raw=await page.evaluate(()=>localStorage['naini.save'])
  assert.equal(before.pics.length,2);assert.ok(before.pics.every(p=>p[1]>2000),'real pictures '+JSON.stringify(before.pics));assert.ok(!raw.includes('data:image/')&&raw.includes('@img:'),'the save holds names, the store holds pictures')
  console.log('saved: '+(raw.length/1024).toFixed(1)+' kB, pictures '+before.pics.map(p=>(p[1]/1024).toFixed(1)+' kB').join(' and '));await ctx.close();console.log('browser closed')
  page=await launch();assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('continue2')).display!=='none'),true,'Continue is offered');await page.evaluate(()=>{document.getElementById('continue2').click();dev.settle(20,1)})
  assert.equal(await page.evaluate(()=>dev.game.on),true);const after=await page.evaluate(state);assert.deepEqual(after,before,'all as it was')
  assert.deepEqual([...errors,...await page.evaluate(()=>dev.errors)],[],'no page or shader errors');console.log('Relaunch OK: person, money, pack, clothes, vehicles and pictures unchanged')
 }finally{await ctx?.close().catch(()=>{});server.kill();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e.message);process.exit(1)})
