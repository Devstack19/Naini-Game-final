// Runs the renderer: picks a quality preset, owns the sky, shadow cascades, reflections and post-processing,
// and draws one finished frame. Only created when there is a real graphics context.
import * as T from 'three'
import {PRESETS,detect} from './quality.js'
import {U,install,cascades} from './core.js'
import {createSky} from './atmosphere.js'
import {createPipeline} from './pipeline.js'
import {createMirror,createProbe,createCover,SMALL,SKYLESS} from './views.js'
import {createClimate} from './weather.js'
import {loadLibrary} from './library.js'
export function choose(renderer){
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info'),gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 let want=localStorage.gfx||'auto';if(!PRESETS[want])want='auto'
 const auto=detect(gpu,navigator.userAgent,navigator.maxTouchPoints>0);let name=want==='auto'?auto:want
 if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))name='low'
 return {q:PRESETS[name],want,auto,gpu}
}
export function createStage(renderer,scene,cam,sun,hemi,WEATHER){
 const {q,want,auto,gpu}=choose(renderer)
 install({taps:q.taps,lights:q.lights})
 renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.BasicShadowMap;renderer.info.autoReset=false
 cam.near=.22;cam.far=9000;cam.layers.enable(SMALL);cam.layers.enable(SKYLESS)
 const casc=cascades(scene,sun,q),sky=createSky(renderer,scene,q),pipe=createPipeline(renderer,q),mirror=createMirror(renderer,scene,q),probe=createProbe(renderer,scene,q),cover=createCover(renderer,scene)
 const climate=createClimate({scene,sun,hemi,sky,cam,q},WEATHER),look=new T.Vector3(),eye=new T.Vector3(),was=new T.Vector3(1e9,0,0),noon=new T.Vector3(0,9,0),at=new T.Vector3(),size=new T.Vector2()
 let first=2,frame=0,scale=1,heavy=0
 const stage={q,want,auto,gpu,renderer,sky,pipe,mirror,probe,cover,climate,cascades:casc,U,
  ready:loadLibrary(renderer,q.cell),
  hooks:[],               // (dt,cam) run before every frame
  moving:[],              // rigid boxes for motion blur
  mirrorPlane:null,       // {normal,point} set by the game
  probeAt:null,hidden:[],blur:0,exposure:1,iris:0,focus:10,noflash:false,
  resize(){
   const dpr=Math.min(devicePixelRatio||1,2),w=innerWidth*dpr,h=innerHeight*dpr,k=Math.min(1,Math.sqrt(q.pixels/(w*h)))*scale;renderer.setSize(Math.round(w*k),Math.round(h*k),false);renderer.getDrawingBufferSize(size);pipe.setSize(size.x,size.y);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  },
  // Dynamic resolution keeps slow machines playable. It only ever steps down, and back up after a calm spell.
  pace(ms){if(ms>24)heavy=Math.min(90,heavy+1);else if(ms<14)heavy=Math.max(-900,heavy-1);if(heavy>=90&&scale>.6){scale=Math.max(.6,scale*.88);heavy=0;stage.resize()}else if(heavy<=-900&&scale<1){scale=Math.min(1,scale/.88);heavy=0;stage.resize()}},
  get scale(){return scale},
  draw(dt,focus){
   frame++;renderer.info.reset();cam.updateMatrixWorld();cam.getWorldPosition(eye);cam.getWorldDirection(look);at.copy(look).setY(0).normalize()
   const cut=eye.distanceTo(was)>14;was.copy(eye)
   sky.update(dt,first>0||cut&&eye.distanceTo(was)>400||noon.distanceTo(sky.u.sun.value)>.02);noon.copy(sky.u.sun.value);for(const h of stage.hooks)h(dt,cam)
   casc.update(focus,eye,at,first>0||cut)
   const n=climate.state
   if(n.wet+n.lie+n.rain+n.snow>.004)cover.update(focus,dt,()=>stage.show(false),()=>stage.show(true));else U.gCoverBox.value.w=0
   if(stage.mirrorPlane&&q.mirror){U.gMirrorOn.value=mirror.update(cam,stage.mirrorPlane.normal,stage.mirrorPlane.point,size.x,size.y,()=>stage.reflecting?.(true),()=>stage.reflecting?.(false))===false?0:1}else U.gMirrorOn.value=0
   if(stage.probeAt&&q.probe)probe.update(stage.probeAt,()=>stage.show(false),()=>stage.show(true));else probe.reset?.()
   pipe.moving(stage.moving);pipe.begin(cam);renderer.setRenderTarget(pipe.main);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null)
   const u=pipe.uniforms;u.ev.value=stage.exposure;u.flash.value=stage.noflash?0:climate.now.flash*climate.now.flash*.10*n.storm
   pipe.end(cam,casc,dt,{blur:stage.blur,cut:cut||first>0,fog:scene.fog,iris:stage.iris,focus:stage.focus});if(first)first--
  },
  show(on){for(const o of stage.hidden)if(o){if(on)o.visible=o.userData.wasShown;else{o.userData.wasShown=o.visible;o.visible=false}}}
 }
 stage.resize();return stage
}
