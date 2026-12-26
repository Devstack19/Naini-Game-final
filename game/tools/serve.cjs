// Local desktop runtime: bundles src/main.js in memory and serves the app assets.
// Usage: node tools/serve.cjs [port]     (loopback only)
const http=require('http'),fs=require('fs'),path=require('path'),esbuild=require('esbuild')
const root=path.join(__dirname,'..'),assets=path.join(root,'app/src/main/assets'),port=+process.argv[2]||5178
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.txt':'text/plain'}
// Development handle for browser checks. It is never part of the shipped bundle.
const hook=fs.existsSync(path.join(root,'src/game.js'))?'\nwindow.dev={game,SITES,cableway,set pitch(p){pitch=p},scene,renderer,go(x,z,a){travel(x,z);yaw=heading=a??yaw},ride(i){avatar={x:vehicles[i].position.x+1.5,z:vehicles[i].position.z};if(!ride)changeRide()},get at(){return avatar}}\n':''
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
