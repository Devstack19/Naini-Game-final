// The front end in a real browser: start, phone, character switch, slots, reload and gamepad-free keys.
// Usage: node tools/browser.cjs [port]      Needs Playwright with Chromium.
const path=require('path'),{spawn}=require('child_process'),assert=require('assert/strict'),port=+process.argv[2]||5179
;(async()=>{
 const {chromium}=require('playwright'),server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[]
 try{
  const page=await browser.newPage({viewport:{width:480,height:270}});page.setDefaultTimeout(150000);page.on('pageerror',e=>errors.push(e.message))
  // The software rasteriser is slow, so the page's own loop is held and the world is stepped by hand.
  await page.addInitScript(()=>{localStorage.gfx='low';const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.held?0:raf(f)})
  const ready=async()=>{await page.waitForFunction(()=>window.dev&&dev.crewReady&&dev.cast);await page.evaluate(()=>{held=true})},steps=(n=60)=>page.evaluate(n=>dev.settle(n,1),n),S=k=>page.evaluate(k=>dev.game.S[k],k)
  await page.goto('http://127.0.0.1:'+port+'/');await ready()
  assert.equal(await page.isVisible('#phone'),false);await page.evaluate(()=>{dev.look(-60,-30);document.getElementById('hud').style.opacity=1;const s=dev.game.S;s.done=['m01','m02','m03','m04'];s.paise=123450});await steps(20)
  // The telephone: a real key brings it out, real taps open the payment app and the way home again.
  await page.evaluate(()=>{dev.game.S.bank=500000});const tap=async re=>{const n=await page.evaluate(re=>{const P=dev.game.phone,i=P.rows.findIndex(r=>new RegExp(re).test(r.label));if(i<0)return P.view+': '+P.rows.map(r=>r.label);P.press(i);return ''},re);assert.equal(n,'','no '+re);await steps(20)}
  await page.keyboard.press('p');await steps(120);assert.equal(await page.isVisible('#phone'),true,'P opens the phone');if(await page.evaluate(()=>dev.game.phone.view)==='lock')await tap('Unlock');await tap('^NainiPay');assert.match(await page.textContent('#phone'),/5,000/);await page.keyboard.press('p');await steps(120);assert.equal(await page.isVisible('#phone'),false,'and P puts it away');console.log('phone and payments ok')
  // The ring of four people, held open and answered with a digit, and the flight across town.
  await page.evaluate(()=>{dev.game.S.day=3});await page.keyboard.down('AltLeft');await page.keyboard.press('3');await page.keyboard.up('AltLeft');for(let i=0;i<20&&(await S('who')!=='kabir'||await page.evaluate(()=>dev.flying));i++)await steps(60);assert.equal(await S('who'),'kabir');const purse=await S('paise');assert.notEqual(purse,123450,'his own purse');console.log('switch to Kabir ok')
  await page.evaluate(()=>{dev.game.save();dev.game.slots();document.querySelector('[data-keep="2"]').click()});assert.ok(await page.evaluate(()=>Object.keys(localStorage).some(k=>/2$/.test(k))),'slot 2 is written')
  await page.evaluate(()=>{dev.game.S.paise=100;dev.game.save()});await Promise.all([page.waitForNavigation(),page.evaluate(()=>document.querySelector('[data-open="2"]').click())]);await ready();await steps(30)
  assert.equal(await S('who'),'kabir','the slot opens as Kabir');assert.equal(await S('paise'),purse,'with the money he had');assert.equal(await page.evaluate(()=>dev.game.on),true);assert.equal(await page.evaluate(()=>dev.player.who),'kabir');console.log('slot, reload and resume ok')
  // The computer: a real click puts the cursor in the page, real keys write there, and the player stays in the chair.
  await page.evaluate(()=>{document.getElementById('hud').style.opacity=1;const p=dev.game.cyber.pahad;p.start({who:dev.game.S.who,role:'home'});p.act('app','note')});const seat=await page.evaluate(()=>[dev.at.x,dev.at.z]);await page.click('#desk textarea');await page.keyboard.type('we walk east');await steps(30)
  assert.equal(await page.inputValue('#desk textarea'),'we walk east','typing reaches the page');assert.deepEqual(await page.evaluate(()=>[dev.at.x,dev.at.z]),seat,'typing does not walk');await page.keyboard.press('Escape');assert.equal(await page.isVisible('#desk'),false,'Escape puts the computer away')
  const own=await page.evaluate(()=>dev.errors);assert.deepEqual([...errors,...own],[],'no page or shader errors');console.log('Browser OK')
 }finally{await browser.close();server.kill()}
})().catch(e=>{console.error(e.message);process.exit(1)})
