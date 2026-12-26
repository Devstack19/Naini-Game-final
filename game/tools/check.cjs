// Execute the same simulation and geometry code without a WebGL context.
const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
process.chdir(path.join(__dirname,'..'))
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let element=()=>({style:{setProperty:noop},dataset:{},classList:{remove:noop,add:noop},getContext:()=>ctx})
Object.assign(global,{innerWidth:960,innerHeight:430,devicePixelRatio:1,document:{body:{prepend:noop},createElement:element,getElementById:element},localStorage:{},window:global,onkeydown:null,onkeyup:null,requestAnimationFrame:noop})
let s=fs.readFileSync('src/main.js','utf8')
.replace(/new T.WebGLRenderer\(.*\)/,'({shadowMap:{},setSize(){},render(){}})')
.replace('const $=',"T.TextureLoader.prototype.load=function(name){let texture=new T.Texture();texture.name=name;return texture};const $=")
.replace('\nstation()','\n// no async glTF in CPU checks')
// node tools/check.cjs [export|story|shops|lakefront|hill|estate|world|drive <site ids>]
// story: a bot plays the missions. shops: a bot walks into every shop, buys and leaves (shops 1/3 runs a third).
// hill: a bot rides the ropeway, visits Snow View and the zoo.
// estate: a bot visits Raj Bhavan, plays six holes and calls at the ridge schools.
// lakefront: a bot trades at every stall, visits the temple court and walks Thandi Sadak end to end. world: every road, site and the ropeway. drive: a bot drives to each site.
const has=k=>process.argv.includes(k),read=f=>fs.readFileSync('tools/'+f,'utf8')
// The block keeps the bot's own names apart from the game's.
s+='\n{\n'+(has('story')?read('bot.js')+read('story-assertions.js'):has('shops')?read('bot.js')+read('shop-assertions.js'):has('lakefront')?read('bot.js')+read('lakefront-assertions.js'):has('hill')?read('bot.js')+read('hill-assertions.js'):has('estate')?read('bot.js')+read('estate-assertions.js'):has('world')||has('drive')?read('bot.js')+read('world-assertions.js'):read('assertions.js'))+'\n}\n'
let {outputFiles}=esbuild.buildSync({stdin:{contents:s,resolveDir:path.resolve('src')},platform:'node',bundle:true,write:false,format:'cjs'})
new Function('require',outputFiles[0].text)(require)
