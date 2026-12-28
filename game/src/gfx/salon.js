// The showroom studio: one vehicle on a turning floor under long lamps, drawn straight to the screen in place of the town.
// It borrows the town's renderer and paint and leaves both as it found them.
import * as T from 'three'
import {quiet} from './portrait.js'
const {min,max,sin,cos,PI,exp}=Math
export function createSalon(renderer,kit,low=false){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1.6,.05,60),size=new T.Vector2()
 scene.fog=new T.Fog(0xffffff,1,1e4)
 const key=new T.DirectionalLight(0xfff0d8,1.5),fill=new T.DirectionalLight(0xa9c9d8,.5),rim=new T.DirectionalLight(0xffd9a0,1.2);key.position.set(-3,6,-4);fill.position.set(5,2.5,-2);rim.position.set(1,3,6);scene.add(key,fill,rim,key.target,fill.target,rim.target)
 // What the paint mirrors: a dark hall, three long lamps in the ceiling, a warm wall and a cool one.
 {const hall=new T.Scene(),pane=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);hall.add(m)}
  pane([.055,.085,.080],0,0,9,24,24);pane([.050,.075,.075],0,0,-9,24,24);pane([.10,.075,.045],9,0,0,24,24);pane([.045,.085,.095],-9,0,0,24,24);pane([.06,.07,.07],0,9,.01,24,24);pane([.030,.040,.038],0,-9,.01,24,24)
  for(const x of [-3.4,0,3.4])pane([11,10.4,9.4],x,7.2,0.02,.55,11);pane([3.2,2.5,1.6],8.2,1.6,-2,.5,7);pane([1.6,2.7,3.1],-8.2,1.6,1,.5,7);pane([4,3.8,3.4],0,2.6,-8.4,9,.35)
  const g=new T.PMREMGenerator(renderer);scene.environment=g.fromScene(hall,.012).texture;g.dispose()}
 // The floor: a polished disc with a gold edge, lost in the dark further out.
 const floor=new T.Mesh(new T.CircleGeometry(16,72).rotateX(-PI/2),new T.ShaderMaterial({toneMapped:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform float disc;void main(){float r=length(p.xz),w=fwidth(r)+.004;vec3 c=mix(vec3(.060,.105,.098),vec3(.012,.026,.025),smoothstep(.5,8.5,r));float on=1.-smoothstep(disc-w,disc+w,r);c+=on*vec3(.030,.044,.040)*(1.-.5*r/disc);float a=atan(p.z,p.x);float line=1.-smoothstep(.010,.010+w,abs(r-disc));c=mix(c,vec3(.95,.52,.08),line);float tick=step(.985,cos(a*36.))*step(disc+.10,r)*step(r,disc+.22);c+=tick*vec3(.10,.13,.12);gl_FragColor=vec4(c,1.);}',uniforms:{disc:{value:2.7}}}))
 scene.add(floor);const wall=new T.Mesh(new T.SphereGeometry(30,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.012,.026,.025),vec3(.030,.075,.078),exp(-h*h*22.));gl_FragColor=vec4(c,1.);}'}));wall.renderOrder=-1;scene.add(wall)
 const table=new T.Group();scene.add(table)
 const flat=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1),out=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{map:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 u;uniform sampler2D map;void main(){vec3 c=min(texture2D(map,u).rgb,vec3(60.));vec2 q=u-.5;c*=1.-dot(q,q)*.55;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}'});flat.add(new T.Mesh(new T.PlaneGeometry(2,2),out))
 let rt=null,car=null,was='',turn=.7,up=.16,far=1,ajar=0,glow=0,rise=1
 function put(o){
  const k=o.model+'/'+o.color;if(k===was)return;const other=!was.startsWith(o.model+'/');was=k;if(car){car.userData.body?.dispose();table.remove(car)}
  car=new T.Group();car.userData={model:o.model,color:o.color,c:{},bike:o.bike};table.add(car);kit.fit(car);if(other)rise=0
 }
 return {
  /** o: {model,color,bike,finish,tint,doors,lights,turn,up,far,shift,plain} */
  draw(o,dt){
   put(o);const b=car.userData.body,i=b.info,k=1-exp(-dt*7),L=i.half[1];turn+=(o.turn-turn)*k;up+=(o.up-up)*k;far+=(o.far-far)*k;rise=min(1,rise+dt*(o.plain?9:1.8))
   ajar+=((o.doors?1:0)-ajar)*k;glow+=((o.lights?1:0)-glow)*k;b.dress(o);b.lod(0,1);if(i.doors)for(const d of [0,1])b.door(d,ajar<.004?0:ajar*1.02);b.lights(glow,0,false,false,0);b.pose({steer:i.kind==='bike'?-.30:-.34,spin:[0,0]},dt)
   if(i.kind==='bike')car.rotation.z=.10;const e=1-(1-rise)**3;table.rotation.y=turn+(1-e)*.9;table.position.y=(1-e)*-.10;floor.material.uniforms.disc.value=L*1.24
   renderer.getDrawingBufferSize(size);const W=size.x,H=size.y;if(!rt||rt.width!==W||rt.height!==H){rt?.dispose();rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:low?0:4});out.uniforms.map.value=rt.texture}
   cam.aspect=W/H;const d=(L*2.05+2.4)*far*(cam.aspect<1.5?1.18:1),mid=i.height*.44;cam.position.set(0,mid+sin(up)*d,-cos(up)*d);cam.lookAt(0,mid,0);cam.setViewOffset(W,H,W*(o.shift??.13),H*.02,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.updateMatrixWorld(true)
   const auto=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget();renderer.shadowMap.autoUpdate=false
   try{quiet(()=>{renderer.info.reset();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(flat,eye)})}finally{renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto}
  },
  leave(){if(car){car.userData.body?.dispose();table.remove(car);car=null}was='';rt?.dispose();rt=null},
  get ready(){return !!car}
 }
}
