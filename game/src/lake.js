import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
export function lake(renderer,shore){
 const shader={
 name:'Naini water',
 uniforms:{...Reflector.ReflectorShader.uniforms,tm:{value:0},useMirror:{value:0},day:{value:1},shine:{value:1},murk:{value:.00094},haze:{value:new T.Color(0x80a0b0)},glint:{value:new T.Vector3(-.45,.21,-.7).normalize()}},
 vertexShader:`uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 v;
 void main(){
 v=(modelMatrix*vec4(position,1.)).xyz;
 projected=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
 fragmentShader:`varying vec4 projected;
 varying vec3 v;
 uniform sampler2D tDiffuse;
 uniform float tm,useMirror,day,shine,murk;
 uniform vec3 haze,glint;
 void main(){
 vec3 f=normalize(cameraPosition-v);
 float dist=length(cameraPosition-v);
 float wind=sin(v.x*.47+v.z*.26+tm*.5)*.5+sin(v.x*.33-v.z*.21+tm)*.3;float k=wind+sin(v.x*2.+sin(v.z*3.1+tm)+tm)+sin(v.z*4.-tm*1.2+v.x*1.2);
 float m=sin(v.x*3.9-v.z*1.6-tm+sin(v.z*2.1+tm*.6));
 float rim=pow(1.-max(f.y,0.),5.);
 vec3 col=mix(vec3(.006,.087,.081),vec3(.085,.238,.235),rim)*day;
 vec2 coords=projected.xy/max(projected.w,.001);
 vec3 ref=texture2D(tDiffuse,coords+vec2(m*.007,k*.011)).rgb;
 col=mix(col,ref*vec3(.61,.84,.78),(.37+.45*rim)*useMirror);
 col+=.016*k*exp(-dist*.009);
 col+=pow(max(0.,dot(reflect(-f,normalize(vec3(k*.056,1.,.06*m))),glint)),94.)*.45*shine;
 gl_FragColor=vec4(mix(col,haze,max(smoothstep(400.,1330.,dist)*.8,1.-exp(-murk*murk*dist*dist))),1.);
 #include <colorspace_fragment>
 }`
 }
 const o=new Reflector(new T.ShapeGeometry(new T.Shape(shore.map(([x,z])=>new T.Vector2(x,-z)))),{shader,textureWidth:448,textureHeight:224,multisample:0})
 o.rotation.x=-Math.PI/2;o.position.y=-.095
 const fn=o.onBeforeRender
 let frame=0
 o.onBeforeRender=function(...args){
 const enabled=renderer.shadowMap.enabled&&renderer.extensions.has('EXT_color_buffer_float')
 if(enabled&&frame++%3===0)fn.apply(this,args)
 o.material.uniforms.useMirror.value=enabled?1:0
 }
 return o
}


