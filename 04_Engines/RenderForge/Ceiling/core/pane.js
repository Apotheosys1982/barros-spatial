import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
// Thin vertical shower panel. Reflector supplies a world-camera reflection
// transform in the panel frame. Keep the existing cube outside its wet room.
export function pane(o,s){
 const b=new T.Box3().setFromObject(o),center=b.getCenter(new T.Vector3())
 const surface=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:320,textureHeight:320,multisample:0,clipBias:.001})
 surface.rotation.y=-Math.PI/2
 surface.position.copy(center);surface.position.x=b.min.x;surface.updateMatrixWorld()
 const u=surface.material.uniforms,active={value:0},local=surface.matrixWorld.clone().invert()
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 s.paneStats={frames:0,size:320}
 s.releasePane=()=>{surface.dispose();surface.geometry.dispose()}
 o.onBeforeRender=(renderer,scene,cam,g,m)=>{
  active.value=0
  if(m!==o.material||!cam.isPerspectiveCamera||cam.isArrayCamera||cam.userData.rfMirror||cam.position.x>=b.min.x||s.dynamicPane===false)return
  const d=cam.position.distanceTo(center)
  if(d>3.1||!frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(b))return
  o.visible=false;s.inPane=true
  try{
   surface.onBeforeRender(renderer,scene,cam)
   active.value=1-T.MathUtils.smoothstep(d,2.5,3.1);s.paneStats.frames++
  }finally{s.inPane=false;o.visible=true}
 }
 return h=>{
  Object.assign(h.uniforms,{screenLive:active,screenMap:u.tDiffuse,screenTransform:u.textureMatrix,screenLocal:{value:local}})
  h.fragmentShader='uniform float screenLive;uniform sampler2D screenMap;uniform mat4 screenTransform,screenLocal;\n'+h.fragmentShader.replace('outgoingLight=mix(local,',`
   if(screenLive>0.) local=mix(local,texture2DProj(screenMap,screenTransform*screenLocal*vec4(panePoint,1.)).rgb,screenLive);
   outgoingLight=mix(local,`)
 }
}
