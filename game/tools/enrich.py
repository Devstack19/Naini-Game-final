from pathlib import Path
f=Path(__file__).resolve().parents[1]/'src/main.js'
s=f.read_text()
def swap(a,b):
 global s
 if a not in s:print('missing',a[:40])
 s=s.replace(a,b)
def span(a,b,c):
 global s
 s=s[:s.index(a)]+c+s[s.index(b,s.index(a)):]
swap("import * as T", """import {heightField,elevationAt,inside} from './terrain.js'
import * as T""")
swap('0xbfd1cf,.00183','0xbbd0da,.00132')
swap('1280/innerWidth,720/innerHeight','1600/innerWidth,900/innerHeight')
swap('let mats=new Map()',"""const grove=new T.PlaneGeometry(),oakTexture=new T.TextureLoader().load('oak.png')
oakTexture.colorSpace=T.SRGBColorSpace
const canopy=new T.MeshLambertMaterial({map:oakTexture,alphaTest:.39,side:T.DoubleSide,emissive:0x192314})
let mats=new Map()""")
swap('new T.InstancedMesh(g,mat(0xffffff),items.length)','new T.InstancedMesh(g,g===grove?canopy:mat(0xffffff),items.length)')
swap('im.castShadow=im.receiveShadow=true','im.castShadow=im.receiveShadow=true;if(g===grove)im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:oakTexture,alphaTest:.48})')
span('strip([[s=>wide(s)+2','function pathStamp',"""heightField(T,scene,rock.map)
strip([[s=>wide(s)+1,-.035,0],[s=>wide(s)+7,-.072,1],[s=>wide(s)+19,-.15,3]],rock)
""")
span(' if(!far)stamp','const facades',""" let a=rnd()*PI,sz=k*(far?12:13)
 for(let j=0;j<(far?1:2);j++)stamp(x,y+sz*.418,z,sz,sz,1,pick([0xe7f4cc,0xc6e2ab,0xd5ddc1,0xffffff]),a+j*PI*.5,grove)
}
const obstacles=[]
const facades""")
swap(' let tone=pick(facades)',""" if(!far)obstacles.push({x,z,a,w:w*.5,d:4})
 let tone=pick(facades)""")
span('let skyDome=', 'const water=',"""let skyMap=new T.TextureLoader().load('clouds.jpg')
skyMap.colorSpace=T.SRGBColorSpace
let skyDome=new T.Mesh(new T.SphereGeometry(2340,44,26),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));scene.add(skyDome)
""")
span('function mountains()', 'function world()',"""function worldRoads(){
 const skip=new Set([geo.ring,geo.upper])
 for(let p of [...geo.roads,geo.west]){
 if(p.length<3||skip.has(p)||p[0][0]===-13.83||p[0][0]===-792.64||p[0][0]===-977.33)continue
 let tt=new T.CatmullRomCurve3(p.map(([x,z])=>vec(x,0,z))),length=tt.getLength(),steps=Math.ceil(length/4)
 let pos=[],uv=[],faces=[]
 for(let i=0;i<=steps;i++){
 let v=tt.getPointAt(i/steps),u=tt.getTangentAt(i/steps),w=p===geo.west?4.3:2.8
 let height=max(-.056,elevationAt(v.x,v.z)+.32)
 for(let k of [-1,1]){
 let x=v.x+k*u.z*w,z=v.z-k*u.x*w
 pos.push(x,height,z);uv.push(k*.6,i*.52)
 }
 if(i){let j=i*2;faces.push(j-2,j-1,j,j-1,j+1,j)}
 }
 mesh(pos,uv,faces,asphalt)
 }
 for(let j=0;j<1700;j++){
 let v=at(rnd()*L,140+rnd()*455),h=elevationAt(v.x,v.z)
 if(h<=1)continue
 if(rnd()>.82)house(v.x,h-6,v.z,rnd()*PI,9+rnd()*8,9+rnd()*12,true)
 else tree(v.x,h-.7,v.z,1.1+rnd()*1.6,true)
 }
}
worldRoads()
""")
swap('y=dd*.328-3','y=elevationAt(v.x,v.z)')
swap('if(wood||rnd()<.49)','if(y<0&&inside(v.x,v.z))continue; if(wood||rnd()<.49)')
swap('tree(q.x,26,q.z','tree(q.x,elevationAt(q.x,q.z),q.z')
swap("stand.position.set(-24,0,-52)","stand.position.set(-20,0,-48)")
swap("stand.rotation.y=-.72","stand.rotation.y=-.54")
swap("stand.visible=dist(avatar,hub)<163","stand.visible=dist(avatar,hub)<205")
swap("x:-43.7,z:-42.7,a:1.18","x:-44.9,z:-38.8,a:1.003")
swap("view=0;pitch=.06;alert=0","view=0;pitch=-.097;alert=0")
swap("stand.add(mo)","stand.add(mo)")
swap("mode===1?-2.25:-.36","mode===1?-2.35:-.46")
swap('let v=at(g.s,g.dir*1.92),d=dist(v,avatar)','''let ahead=abs(deltaDistance(q.s,g.s)),lane=g.dir*(forest(g.s)?2.57:3.46)
 let v=at(g.s,lane),d=dist(v,avatar)''')
swap('if(d>6&&alert<=0)','if(alert<=0||d>35)')
swap("if(d<3.6&&mode&&abs(speed)>4){speed=-1.5;","if(d<2.08&&mode&&abs(speed)>4&&!(g.cool>clock)){g.cool=clock+1.2;speed*=.36;")
swap('clamp(q.d,-2.5,2.5)','clamp(q.d,-1.15,1.15)')
swap('if(speed>0)avatar.a+=delta(avatar.a,heading)*dt*(x?1.34:4.99)','if(speed>0&&!free)avatar.a+=delta(avatar.a,heading)*dt*(x?1.34:5.65)')
swap("if(abs(q.d)>limit){","""if(!free&&abs(q.d)>limit){""")
swap('let x=joy.x','let old={...avatar};let x=joy.x')
swap(' if(mode) setPose(vehicles[mode-1],avatar)',""" if(free){
 let blocked=inside(avatar.x,avatar.z)&&abs(q.d)>wide(q.s)||avatar.x>335||avatar.x< -1500||avatar.z>560||avatar.z< -1770
 for(let o of obstacles){
 let x=avatar.x-o.x,z=avatar.z-o.z,b=mode?.94:.29
 if(abs(x)+abs(z)<23&&abs(x*cos(o.a)-z*sin(o.a))<o.w+b&&abs(x*sin(o.a)+z*cos(o.a))<o.d+b){blocked=true;break}
 }
 let sx=avatar.x+20,sz=avatar.z+48,xx=sx*cos(.54)+sz*sin(.54),zz=-sx*sin(.54)+sz*cos(.54)
 if(xx>-27&&xx<29&&zz<((xx>-12&&xx<0)?5:1.8)&&zz>-14)blocked=true
 if(blocked){avatar.x=old.x;avatar.z=old.z;speed*=.15}
 }
 let alt=free?max(0,elevationAt(avatar.x,avatar.z)+.33):0
 if(mode){setPose(vehicles[mode-1],avatar);vehicles[mode-1].position.y=alt}""")
swap('setPose(player,avatar);','setPose(player,avatar);player.position.y=alt;')
swap('head=mode?1.43:1.456','head=(mode?1.43:1.456)+alt')
swap('sun.target.position.set(avatar.x,0','sun.target.position.set(avatar.x,alt')
swap('let c=o.boundingSphere.center;o.visible=hypot(c.x-avatar.x,c.z-avatar.z)<217','let c=o.boundingSphere.center;o.visible=hypot(c.x-avatar.x,c.z-avatar.z)<(o.geometry===grove?490:378)')
swap("resetStart();stage=0","free=0;resetStart();stage=0")
swap("resetStart();race=stage","free=1;resetStart();race=stage")
swap("toast('Explore the lake • tap the map for routes')","toast('Free roam • manual steering • explore the hill roads')")
swap("if(gap<6&&race!==2)","if(!free&&gap<6&&race!==2)")
swap('beacon.visible=race!==2','beacon.visible=!free&&race!==2')
swap("$('next').textContent=race===2","$('next').textContent=free?'Free roam  ·  manual':race===2")
swap("if(dist(o.position,avatar)>13)","if(free){setPose(o,avatar)}else if(dist(o.position,avatar)>13)")
swap("let p=near(avatar);avatar=at(","let p=near(avatar);if(!free)avatar=at(")
swap("for(let r of geo.roads)path(r,'#677e72',1.4)","for(let r of geo.roads)path(r,'#677e72',1.4);path(geo.west,'#8da08a',2)")
swap("let q=at(s,wide(s)-.6)","let q=at(s,wide(s)-.6)")
swap("let r=.65-j*.151","let r=.72-j*.167")
swap("let v=t.g.position.clone()","let v=t.g.position.clone()")
swap("if(l>0&&l<range&&v.addScaledVector(dir,-l).length()<.83+l*.022)","if(l>0&&l<range&&v.addScaledVector(dir,-l).length()<.99+l*.039)")
swap("if(aiming","if(aiming") if "if(aiming" in s else None
f.write_text(s)

