import * as T from 'three'
import {prepareInk,finishInk,recipes} from './surface.js'
import {backend} from './lib/hdr.js'
import field from './assets/field.bin'
import sky from './assets/sky.webp'
import plan from './plan.json'
import {V,pi} from './kit.js'
export async function setup(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,innerWidth/innerHeight,.035,190),view=backend(scene,cam),gl=view.gl
 if(matchMedia('(pointer:coarse)').matches)view.setProfile('balanced')
 scene.add(cam)
 const tx=new T.Data3DTexture(field,36,10,22)
 tx.format=T.RGBAFormat;tx.minFilter=tx.magFilter=T.LinearFilter;tx.needsUpdate=true
 const [env]=await Promise.all([new T.TextureLoader().loadAsync(sky),prepareInk()])
 env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping
 scene.background=scene.environment=env;scene.environmentIntensity=.42
 scene.backgroundRotation.y=scene.environmentRotation.y=-.12
 scene.fog=new T.FogExp2(0x526e92,.017)
 const m={}
 function ink(id,k,color){
 const a=m[id]=finishInk(k,color);a.userData.span=recipes[k][0]
 a.onBeforeCompile=h=>{
 h.uniforms.gi={value:tx}
 h.vertexShader='varying vec3 P;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nP=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader='uniform highp sampler3D gi;varying vec3 P;\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 uvw=(P-vec3(-13.,.12,-16.))/vec3(26.,6.28,21.);
 float inside=1.-smoothstep(.465,.52,max(abs(uvw.x-.5),max(abs(uvw.y-.5),abs(uvw.z-.5))));
 vec4 ind=texture(gi,(uvw*vec3(35.,9.,21.)+.5)/vec3(36.,10.,22.));
 outgoingLight=mix(outgoingLight,outgoingLight*(.38+.55*ind.a*ind.a)+diffuseColor.rgb*ind.rgb*ind.rgb*2.6,inside);
 #include <opaque_fragment>`)
 }
 }
 ink('wall','concrete',0x6e8095);ink('iron','panel',0xa5bbcb);ink('rail','metal',0xe7e5dd);ink('white','concrete',0xffffff)
 ink('snow','snow',0xf1f7ff);ink('rock','rock',0x707b8a);ink('floor','panel',0x9db3bb)
 m.white.color.multiplyScalar(2.4);m.iron.metalness=.31;m.floor.metalness=.55;m.floor.roughness=.77
 for(let [k,c] of Object.entries({black:0x0b111b,orange:0xf6681a,gold:0xe89832,pine:0x123235,ice:0xc4dcf0}))m[k]=new T.MeshStandardMaterial({color:c,roughness:.61,metalness:k==='gold'?.45:0})
 for(let [k,c,f] of [['blue',0x23faff,2],['red',0xff2716,3.4],['hot',0xffbc68,3.5],['warm',0xff983f,1.12],['dim',0xc4652e,.62]])m[k]=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(f)})
 m.glass=new T.MeshStandardMaterial({color:0x8ecfe0,transparent:true,opacity:.24,metalness:.7,roughness:.12,depthWrite:false,envMapIntensity:1.45})
 const sun=new T.DirectionalLight(0xc5dfff,2.15)
 sun.position.fromArray(plan.moon).multiplyScalar(52);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048)
 Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:1,far:100});sun.shadow.normalBias=.027;sun.shadow.bias=-.00021;sun.shadow.radius=2
 scene.add(sun,new T.HemisphereLight(0xc6ddff,0x807683,1.13))
 gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
 const lights=plan.light.map(([x,y,z,r,g,b])=>{
 const l=new T.PointLight(new T.Color(r,g,b),1,11,2);l.position.set(x,y,z);scene.add(l);return l
 })
 return {scene,cam,gl,view,m,lights}
}
export function reflect(scene,gl,m){
 const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.14,58,target)
 probe.position.set(-3,2.2,-5)
 probe.update(gl,scene)
 m.floor.envMap=target.texture;m.floor.envMapIntensity=.85;m.floor.needsUpdate=true
 return target
}
