import {showRider} from './barriers.js'
import {orient} from './rotation.js'
import {bindFemale} from './female.js'
import {copyModels} from './poses.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {bindRig} from './athlete.js'
import {bearing,pitch,blend} from './route.js'

// Share the deck, clothing and bone weights. The replay owns its pose and shader.
export function pacer(player,hill,source,female,solid=false){
 const scene=clone(player.scene),rig=bindRig(scene)
 const frame=new T.Group(),swivel=new T.Group(),mount=new T.Group()
 hill.world.add(frame);frame.add(swivel);swivel.add(mount);const woman=bindFemale(clone(female.scene));mount.add(scene,woman.scene)
 const ice=new T.MeshBasicMaterial({color:0x26d9ff,transparent:true,depthWrite:true})
 ice.onBeforeCompile=h=>{
  h.vertexShader='varying float rim;\n'+h.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   rim=1.-abs(dot(normalize(normalMatrix*objectNormal),normalize(-mvPosition.xyz)));`)
  h.fragmentShader='varying float rim;\n'+h.fragmentShader.replace('#include <color_fragment>',`
   diffuseColor.rgb=mix(vec3(.003,.025,.23),vec3(.012,.85,1.6),smoothstep(.44,.94,rim));
   diffuseColor.a*=.94+.06*rim;`)
 }
 if(!solid)for(const o of [...rig.actors,...woman.actors]){o.material=ice;o.castShadow=o.receiveShadow=false;o.renderOrder=4}
 // A small outlined chevron sits over the rider in 3D and respects terrain depth.
 const tag=new T.Group()
 frame.add(tag)
 for(const [z,col,w] of [[0,0x00254e,.093],[.012,solid?0xff7626:0x30ffff,.047]]){
  for(const sign of [-1,1]){
   const arm=new T.Mesh(new T.PlaneGeometry(.221,w),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}))
   arm.rotation.z=sign*.54;arm.position.set(sign*.082,0,z);tag.add(arm)
  }
 }
 const display=copyModels(swivel,source,solid?null:ice)
 frame.visible=false
 return {
  draw(q,g,cam,method,steady){
   const d=g?Math.hypot(g.s-q.s,g.x-q.x):0
   frame.visible=!!g&&d>.28&&d<94
   if(!frame.visible)return false
   ice.opacity=.91*blend(.28,1.5,d)*(1-blend(72,94,d))
   hill.place(frame,g.s,g.x)
   frame.rotation.set(pitch(g.s,g.course),-bearing(g.s,g.course),0,'YXZ')
   swivel.visible=showRider(g,steady)
   orient(swivel,g);mount.position.y=-g.height
   const bow=hill.settle(swivel,g,frame)
   tag.visible=d>1
   tag.position.y=g.height+2.05
   tag.scale.setScalar(Math.min(2.65,.8+d*.07))
   frame.updateMatrixWorld(true)
   frame.getWorldQuaternion(tag.quaternion).invert().multiply(cam.quaternion)
   const isF=g.athlete==='female'
   scene.visible=!display(g,isF?'base':method,null,bow)&&!isF
   woman.scene.visible=isF
   if(isF)woman.update(g,bow)
   if(scene.visible)rig.update(g,false,bow)
   return true
  },
  dispose(){ice.dispose();display.dispose();for(const k of new Set([...rig.actors,...woman.actors].map(o=>o.skeleton)))k.dispose()}
 }
}
