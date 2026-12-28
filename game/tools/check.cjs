// Execute the same simulation and geometry code without a WebGL context.
const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
process.chdir(path.join(__dirname,'..'))
// Chance is drawn from a seed, so a failure can be run again: SEED=7 node tools/check.cjs shops
let dice=(+process.env.SEED||1)>>>0;Math.random=()=>{dice=dice+0x6D2B79F5>>>0;let t=dice;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let element=()=>({style:{setProperty:noop},dataset:{},classList:{remove:noop,add:noop,toggle:noop,contains:()=>false},children:Array.from({length:5},()=>({classList:{toggle:noop}})),getContext:()=>ctx})
Object.assign(global,{innerWidth:960,innerHeight:430,devicePixelRatio:1,document:{body:{prepend:noop},createElement:element,getElementById:element},localStorage:{},window:global,onkeydown:null,onkeyup:null,requestAnimationFrame:noop})
let s=fs.readFileSync('src/main.js','utf8')
.replace(/new T.WebGLRenderer\(.*\)/,'({shadowMap:{},setSize(){},render(){}})')
.replace('const $=',"T.TextureLoader.prototype.load=function(name){let texture=new T.Texture();texture.name=name;return texture};const $=")
.replace('\nstation()','\n// no async glTF in CPU checks')
// node tools/check.cjs [story|day|audit|arcs [ids]|shops|lakefront|hill|estate|world|drive <site ids>]
// day: a call, a bonnet, fuel, a wet drive, a friend in a cafe, a change of character and a save that agrees.
// tour: one unbroken day from bed to bed: a flat, a shop, a car in the rain, a boat, a hotel, a save.
// story: a bot plays the opening missions. arcs: a bot plays the missions that start with a phone call. shops: a bot walks into every shop, buys and leaves (shops 1/3 runs a third).
// homes: a bot lives a day in each of the four homes. civic: a bot uses the hospital, school, cinema, ambulance, events and meets people (PART=school,events runs some). journey: a bot rides the bus and rows a boat.
// life: the four people, the ring and the flight between them, what a body can do, the pack, the telephone and its apps (PART as above).
// person: 44 steps of Arjun's day in one go, from an old save to a new one.
// together: the game joins a real local server with a second player on another line.
// modes: a bot visits the town, drives the exercises, flies the film camera, searches the map and changes keys (PART as above).
// earth: a road breaks, is reported, closed, mended and opened again, with the bus, ambulance, traffic, map, phone and saves agreeing.
// build: a bot buys a slope, draws a homestay on it, pays the crew, lives and lets there, changes it and takes it down (PART as above).
// trade: a bot buys, sells, gives, banks, hires, drives electric, goes out with a friend, works the rush and runs the cafe (PART as above).
// hill: a bot rides the ropeway, visits Snow View and the zoo.
// estate: a bot visits Raj Bhavan, plays six holes and calls at the ridge schools.
// register: writes docs/register, a row for every street, landmark, room and building, from the running game.
// lore: notice boards, clubs, hidden postcards and three small mysteries.
// threads: a jacket fitted at the glass, a poster that sells, one shut road that a guest, a parcel and the bus all know of.
// desk: two people use one terminal in turn, print, hang, order, mind the counter and use the laptop at home.
// lakefront: a bot trades at every stall, visits the temple court and walks Thandi Sadak end to end. world: every road, site and the ropeway. drive: a bot drives to each site.
const has=k=>process.argv.includes(k),read=f=>fs.readFileSync('tools/'+f,'utf8')
// The block keeps the bot's own names apart from the game's.
s+='\n{\n'+(has('person')?read('bot.js')+read('steps.js')+read('person-assertions.js'):has('life')?read('bot.js')+read('steps.js')+read('life-assertions.js'):has('build')?read('bot.js')+read('steps.js')+read('build-assertions.js'):has('earth')?read('bot.js')+read('steps.js')+read('ground-assertions.js'):has('audit')?read('audit-assertions.js'):has('register')?read('register-assertions.js'):has('lore')?read('bot.js')+read('steps.js')+read('lore-assertions.js'):has('threads')?read('bot.js')+read('steps.js')+read('threads-assertions.js'):has('desk')?read('bot.js')+read('steps.js')+read('desk-assertions.js'):has('tour')?read('bot.js')+read('tour-assertions.js'):has('day')?read('bot.js')+read('day-assertions.js'):has('arcs')?read('bot.js')+read('arc-assertions.js'):has('story')?read('bot.js')+read('story-assertions.js'):has('shops')?read('bot.js')+read('shop-assertions.js'):has('lakefront')?read('bot.js')+read('lakefront-assertions.js'):has('hill')?read('bot.js')+read('hill-assertions.js'):has('civic')?read('bot.js')+read('steps.js')+read('civic-assertions.js'):has('together')?read('bot.js')+read('steps.js')+read('together-assertions.js'):has('modes')?read('bot.js')+read('steps.js')+read('mode-assertions.js'):has('trade')?read('bot.js')+read('steps.js')+read('trade-assertions.js'):has('homes')?read('bot.js')+read('home-assertions.js'):has('journey')?read('bot.js')+read('journey-assertions.js'):has('estate')?read('bot.js')+read('estate-assertions.js'):has('world')||has('drive')?read('bot.js')+read('world-assertions.js'):read('assertions.js'))+'\n}\n'
// Names the bot needs that main.js itself does not import.
if(has('build'))s="import {onFlight as onF,progress as fr,STARTERS as ST_,settleOn as so_} from './plots.js';\n"+s
if(has('person'))s="import {load as load_} from './save.js';localStorage['naini.save']="+JSON.stringify(read('old-save.json').trim())+";\n"+s
if(has('lore'))s="import {load as load_} from './save.js';import {TALES as data_tales} from './lore.js';\n"+s
if(has('threads'))s="import {load as load_} from './save.js';\n"+s
if(has('modes'))s="import {STATIONS,bar} from './radio.js';import {rank} from './atlas.js';import {keymap} from './settings.js';\n"+s
if(has('trade'))s="import * as Com from './commerce.js';import {tank as tank_} from './motoring.js';\n"+s
if(has('civic'))s="import {admit} from './rescue.js';import {MEET,today as today_} from './encounters.js';import {EVENTS} from './calendar.js';import {showing} from './cinema.js';\n"+s
let {outputFiles}=esbuild.buildSync({stdin:{contents:s,resolveDir:path.resolve('src')},platform:'node',bundle:true,write:false,format:'cjs'})
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,outputFiles[0].text)
new Function('require',outputFiles[0].text)(require)
