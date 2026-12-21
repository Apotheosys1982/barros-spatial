import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
export function planar(o,config,s){
 const box=new T.Box3().setFromObject(o),center=box.getCenter(new T.Vector3())
 const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:config.resolution,textureHeight:config.resolution,multisample:2,clipBias:.001})
 mirror.position.set(center.x,center.y,box.max.z);mirror.updateMatrixWorld()
 const u=mirror.material.uniforms,active={value:0}
 o.onBeforeRender=(renderer,scene,cam,g,m)=>{
 active.value=0
 if(s.planar===false||m!==o.material||cam.position.distanceTo(center)>4.6||cam.position.z<=box.max.z||cam.isArrayCamera||!cam.isPerspectiveCamera)return
 o.visible=false
 try{mirror.onBeforeRender(renderer,scene,cam);active.value=1;s.mirrorFrames=(s.mirrorFrames||0)+1}finally{o.visible=true}
 }
 return h=>{
 Object.assign(h.uniforms,{rfPlanar:u.tDiffuse,rfProject:u.textureMatrix,rfActive:active})
 h.fragmentShader='uniform sampler2D rfPlanar;uniform mat4 rfProject;uniform float rfActive;\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 if(rfActive>.5){
 vec4 screenPt=rfProject*vec4(worldPt-vec3(${mirror.position.toArray().join(',')}),1.);
 outgoingLight=texture2DProj(rfPlanar,screenPt).rgb*diffuse;
 }
 #include <opaque_fragment>`)
 }
}
export const boxProjection=`
vec3 boxDir(vec3 rd,vec3 p,vec3 a,vec3 b,vec3 capture){
 vec3 travel=(mix(a,b,step(vec3(0.),rd))-p)/(rd+vec3(.000001));
 return normalize(p+rd*max(0.,min(travel.x,min(travel.y,travel.z)))-capture);
}`
