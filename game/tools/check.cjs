// Execute the same simulation and geometry code without a WebGL context.
const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
process.chdir(path.join(__dirname,'..'))
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let element=()=>({style:{},dataset:{},classList:{remove:noop,add:noop},getContext:()=>ctx})
Object.assign(global,{innerWidth:960,innerHeight:430,devicePixelRatio:1,document:{body:{prepend:noop},createElement:element,getElementById:element},localStorage:{},window:global,onkeydown:null,onkeyup:null,requestAnimationFrame:noop})
let s=fs.readFileSync('src/main.js','utf8')
.replace(/new T.WebGLRenderer\(.*\)/,'({shadowMap:{},setSize(){},render(){}})')
.replace('const $=',"T.TextureLoader.prototype.load=function(name){let texture=new T.Texture();texture.name=name;return texture};const $=")
.replace('\nstation()','\n// no async glTF in CPU checks')
// node tools/check.cjs [export|story]: the story suite plays the missions with a bot.
s+=fs.readFileSync(process.argv.includes('story')?'tools/story-assertions.js':'tools/assertions.js','utf8')
let {outputFiles}=esbuild.buildSync({stdin:{contents:s,resolveDir:path.resolve('src')},platform:'node',bundle:true,write:false,format:'cjs'})
new Function('require',outputFiles[0].text)(require)
