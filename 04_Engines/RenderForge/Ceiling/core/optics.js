import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Fit the projected aperture, rather than assigning the mirror a tiny patch
// inside a full room render. Reflector mirrors the asymmetric projection.
export function aperture(cam,box,crop,v){
 let l=1,r=-1,b=1,t=-1
 for(let x of [box.min.x,box.max.x])for(let y of [box.min.y,box.max.y]){
 v.set(x,y,box.max.z).applyMatrix4(cam.matrixWorldInverse)
 if(v.z>=-cam.near){crop.identity();return 1}
 v.applyMatrix4(cam.projectionMatrix)
 l=Math.min(l,v.x);r=Math.max(r,v.x);b=Math.min(b,v.y);t=Math.max(t,v.y)
 }
 if(l>=1||r<=-1||b>=1||t<=-1)return 0
 const guard=.018
 l=Math.max(-1-guard,l-guard);r=Math.min(1+guard,r+guard)
 b=Math.max(-1-guard,b-guard);t=Math.min(1+guard,t+guard)
 crop.set(2/(r-l),0,0,-(r+l)/(r-l),0,2/(t-b),0,-(t+b)/(t-b),0,0,1,0,0,0,0,1)
 return (r-l)*(t-b)*.25
}
export function planar(o,config,s){
 const box=new T.Box3().setFromObject(o),center=box.getCenter(new T.Vector3())
 const size=Math.min(config.resolution,512),proxy=new T.PerspectiveCamera(),crop=new T.Matrix4(),point=new T.Vector3()
 const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:size,textureHeight:size,multisample:2,clipBias:.001})
 mirror.position.set(center.x,center.y,box.max.z);mirror.updateMatrixWorld()
 const u=mirror.material.uniforms,active={value:0}
 const stats=s.mirrorStats={size,samples:2,frames:0,skipped:0,coverage:0}
 s.disposeOptics=()=>{mirror.dispose();mirror.geometry.dispose()}
 o.onBeforeRender=(renderer,scene,cam,g,m)=>{
 active.value=0
 if(s.inPane||s.planar===false||m!==o.material||cam.position.distanceTo(center)>4.6||cam.position.z<=box.max.z||cam.isArrayCamera||!cam.isPerspectiveCamera){stats.skipped++;return}
 stats.coverage=aperture(cam,box,crop,point)
 if(!stats.coverage){stats.skipped++;return}
 proxy.matrixWorld.copy(cam.matrixWorld);proxy.far=cam.far;proxy.near=cam.near
 proxy.projectionMatrix.multiplyMatrices(crop,cam.projectionMatrix)
 proxy.projectionMatrixInverse.copy(proxy.projectionMatrix).invert()
 o.visible=false
 try{
 mirror.getReflectionCamera(proxy).userData.rfMirror=true;mirror.onBeforeRender(renderer,scene,proxy)
 active.value=config.smooth?1-T.MathUtils.smoothstep(cam.position.distanceTo(center),3.45,4.6):1
 s.mirrorFrames=(s.mirrorFrames||0)+1;stats.frames++
 }finally{o.visible=true}
 }
 return h=>{
 Object.assign(h.uniforms,{rfPlanar:u.tDiffuse,rfProject:u.textureMatrix,rfActive:active})
 h.fragmentShader='uniform sampler2D rfPlanar;uniform mat4 rfProject;uniform float rfActive;\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 if(rfActive>0.){
 vec4 screenPt=rfProject*vec4(worldPt-vec3(${mirror.position.toArray().join(',')}),1.);
 outgoingLight=mix(outgoingLight,texture2DProj(rfPlanar,screenPt).rgb*diffuse,rfActive);
 }
 #include <opaque_fragment>`)
 }
}
export const boxProjection=`
vec3 boxDir(vec3 rd,vec3 p,vec3 a,vec3 b,vec3 capture){
 vec3 travel=(mix(a,b,step(vec3(0.),rd))-p)/(rd+vec3(.000001));
 return normalize(p+rd*max(0.,min(travel.x,min(travel.y,travel.z)))-capture);
}`
