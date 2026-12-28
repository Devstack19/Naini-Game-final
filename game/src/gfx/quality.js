// Graphics presets. `auto` picks one from the device, and the player can override it in the pause menu.
export const PRESETS={
 low:   {label:'Low',   people:14,cars:8,    pixels:1.0e6,taa:false,msaa:0,cascades:1,shadow:1024,taps:4, ao:false,gi:false,rays:0, mirror:0,   grass:0,   grassReach:0, trees:.45,treeReach:900, nearTrees:0,  cell:512, pom:false,lights:3, probe:0,  drops:900, clouds:20,bloom:4,blur:false,sky:768},
 medium:{label:'Medium',people:24,cars:12,pixels:1.7e6,taa:false,msaa:4,cascades:2,shadow:1536,taps:8, ao:false,gi:false,rays:0, mirror:.35, grass:.35, grassReach:26,trees:.7, treeReach:1500,nearTrees:22, cell:512, pom:false,lights:5, probe:0,  drops:2500,clouds:28,bloom:5,blur:false,sky:1024},
 high:  {label:'High',  people:40,cars:18,  pixels:2.8e6,taa:true, msaa:0,cascades:3,shadow:2048,taps:12,ao:true, gi:true, rays:16,mirror:.5,  grass:.7,  grassReach:40,trees:1,  treeReach:2600,nearTrees:46, cell:1024,pom:true, lights:9, probe:96, drops:7000,clouds:40,bloom:6,blur:true, sky:1536},
 ultra: {label:'Ultra', people:56,cars:24, pixels:4.6e6,taa:true, msaa:0,cascades:4,shadow:2048,taps:16,ao:true, gi:true, rays:28,mirror:.75, grass:1,   grassReach:52,trees:1,  treeReach:4200,nearTrees:70, cell:1024,pom:true, lights:12,probe:128,drops:12000,clouds:56,bloom:7,blur:true, sky:2048},
 cinematic:{label:'Cinematic',people:64,cars:28,pixels:8.4e6,taa:true,msaa:0,cascades:4,shadow:4096,taps:24,ao:true,gi:true,rays:40,mirror:1,grass:1.25,grassReach:64,trees:1,treeReach:5200,nearTrees:90,cell:1024,pom:true,lights:12,probe:256,drops:16000,clouds:80,bloom:7,blur:true,sky:2560}
}
for(const k in PRESETS)PRESETS[k].name=k
export function detect(gpu='',ua='',touch=false){
 const g=gpu.toLowerCase()
 if(/android|iphone|ipad|mobile/i.test(ua)||touch&&/adreno|mali|powervr|apple gpu|xclipse/.test(g))return /adreno \(tm\) (6[4-9]|7|8)|mali-g(7[7-9]|[67]1\d|720|925)|xclipse|immortalis/.test(g)?'medium':'low'
 if(/rtx|radeon rx (6|7|9)|arc.*(a7|b5)|apple m\d (pro|max|ultra)/.test(g))return 'ultra'
 if(/gtx 1[06]|gtx 9|radeon rx|radeon pro|apple m\d|arc|780m|880m|890m/.test(g))return 'high'
 if(/swiftshader|llvmpipe|software/.test(g))return 'low'
 return 'medium'
}
