// Local desktop runtime: bundles src/main.js in memory and serves the app assets.
// Usage: node tools/serve.cjs [port]     (loopback only)
const http=require('http'),fs=require('fs'),path=require('path'),esbuild=require('esbuild')
const root=path.join(__dirname,'..'),assets=path.join(root,'app/src/main/assets'),port=+process.argv[2]||5178
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.txt':'text/plain','.webp':'image/webp','.json':'application/json','.bin':'application/octet-stream'}
// Development handle for browser checks. It is never part of the shipped bundle.
const hook=fs.existsSync(path.join(root,'src/game.js'))?'\nwindow.dev={game,SITES,outings,homes,rooms,civic,pictures,events,floorY,rescue,keys,openBonnet,pumps,cond,cableway,set pitch(p){pitch=p},scene,renderer,go(x,z,a){travel(x,z);yaw=heading=a??yaw},ride(i){avatar={x:vehicles[i].position.x+1.5,z:vehicles[i].position.z};if(!ride)changeRide()},get at(){return avatar},stage,cam,vehicles,get plants(){return plants},get body(){return body},get fx(){return fx},get tumble(){return tumble},get speed(){return speed},throwPlayer,grounds,get rooms(){return rooms},obstacle,floorY,traffic,crowd,town,law,cruisers,voices,roads_,travel,park,get crewReady(){return !!rides},get player(){return player},get avatar(){return avatar},get plan(){return earthy},T,bench(n=60){const gl=renderer.getContext(),px=new Uint8Array(4),one=()=>{frameTime=1/60;step(1/60);render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};for(let i=0;i<10;i++)one();const t=performance.now();for(let i=0;i<n;i++)one();return {ms:+((performance.now()-t)/n).toFixed(2),calls:renderer.info.render.calls,tris:renderer.info.render.triangles,programs:renderer.info.programs.length}},settle(n=90,f=4){const t=performance.now();for(let i=0;i<n;i++)step(1/60);const s=performance.now();for(let i=0;i<f;i++){frameTime=1/30;step(1/60);render()}const px=new Uint8Array(4),gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return {stepMs:+((s-t)/n).toFixed(2),drawMs:+((performance.now()-s)/f).toFixed(0),calls:renderer.info.render.calls,tris:renderer.info.render.triangles}},look(x,z,a=0,h=10,w="clear",p=.06){if(!game.on){game.newGame();game.story.abandon()}screenMode("hud");game.S.hour=h;game.S.weather=w;stage.climate.set(w);travel(x,z);yaw=heading=a;pitch=p;document.getElementById("hud").style.opacity=0}};dev.crew=crew;{const d=stage.draw;stage.draw=(t,f)=>{const v=dev.view;if(v){cam.position.set(...v.from);cam.up.set(0,1,0);cam.lookAt(...v.to);if(v.fov){cam.fov=v.fov;cam.updateProjectionMatrix()}}d(t,f)}};dev.near=(o,dist=2,turn=0,h=1.5,to=1.3,fov=40)=>{const p=o.position,a=o.rotation.y+turn;dev.view={from:[p.x-Math.sin(a)*dist,p.y+h,p.z-Math.cos(a)*dist],to:[p.x,p.y+to,p.z],fov}};dev.errors=[];renderer.debug.onShaderError=(gl,p,v,f)=>{for(const x of [v,f]){const log=gl.getShaderInfoLog(x);if(log){const src=gl.getShaderSource(x).split("\\n");for(const m of log.match(/ERROR: 0:(\\d+):[^\\n]*/g)||[log])dev.errors.push(m+" >> "+(src[(m.match(/0:(\\d+)/)||[])[1]-1]||"").slice(0,300))}}const l=gl.getProgramInfoLog(p);if(l&&!dev.errors.length)dev.errors.push(l.slice(0,300))}\n':''
http.createServer((req,res)=>{
 const name=decodeURIComponent(req.url.split('?')[0]).slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(name)){res.writeHead(404).end();return}
 try{
  // The bundle is rebuilt per page load, so a refresh always shows current source.
  const body=name==='run.js'
   ?esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(root,'src/main.js'),'utf8')+hook,resolveDir:path.join(root,'src'),sourcefile:'main.js'},bundle:true,write:false,target:'chrome74',sourcemap:'inline'}).outputFiles[0].contents
   :fs.readFileSync(path.join(assets,name))
  res.writeHead(200,{'content-type':types[path.extname(name)]||'application/octet-stream','cache-control':'no-store'}).end(body)
 }catch(e){
  console.error(name,e.message)
  res.writeHead(e.code==='ENOENT'?404:500).end(String(e.message))
 }
}).listen(port,'127.0.0.1',()=>console.log('Naini-Game at http://localhost:'+port))
