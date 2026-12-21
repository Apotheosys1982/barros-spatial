import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import target from '../../masters/Target.glb'
import bytes from './weddle.bin'
import {install} from './volume.js'
import normals from './yoke.bin';install(bytes,normals)
import pair from '../../masters/Two.glb'
import fit from './alignment.json'
import triple from '../../masters/Three.glb'
const variants={hold:target,pair,triple}
export async function models(parent){
 const poses={}
 for(const [id,src] of Object.entries(variants)){
  const g=(await new GLTFLoader().parseAsync(src.slice().buffer,'')).scene
  g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}})
  const frame=new T.Group()
  if(fit[id]){
   const f=fit[id],align=new T.Group(),pitch=new T.Group()
   g.position.set(...f.center).multiplyScalar(-1)
   align.rotation.y=f.yaw;align.scale.setScalar(f.scale)
   pitch.rotation.x=.20
   align.add(g);pitch.add(align);frame.add(pitch)
  }else frame.add(g);
  parent.add(frame);frame.visible=false
  poses[id]=frame
 }
 return (q,id)=>{
  let active=''
  for(const [name,frame] of Object.entries(poses)){
   frame.visible=name===id&&q.grabbing==='Weddle'&&q.grab>.9999
   frame.rotation.y=-q.yaw
   if(frame.visible)active=id
  }
  return active
 }
}
