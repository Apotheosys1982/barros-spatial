import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {solve} from './kinematics.js'
const links={BoardRoot:'Nose',Pelvis:'Chest',Chest:'Neck',Neck:'Head',Head:'Gaze'}
for(const side of ['Left','Right'])for(const [a,b] of [['Hip','Knee'],['Knee','Ankle'],['Shoulder','Elbow'],['Elbow','Wrist']])links[side+a]=side+b
const deck=new Set(['BoardRoot','LeftBinding','RightBinding','LeftAnkle','RightAnkle','Nose','Tail','RailA','RailB'])
const yUp=new T.Matrix4().makeRotationX(-Math.PI/2)
export async function athlete(bytes){
 const {scene}=await new GLTFLoader().parseAsync(bytes,'')
 const actors=[],bones=[],world={},local=new T.Matrix4()
 let triangles=0
 scene.traverse(o=>{
  if(o.isBone){bones.push(o);world[o.name]=new T.Matrix4()}
  if(o.isSkinnedMesh){
   o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
   actors.push(o);triangles+=o.geometry.index.count/3
  }
 })
 if(bones.length!==24||!actors.length)throw Error('Supernova skin missing')
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 function update(q){
  const p=solve(q)
  for(const bone of bones){
   const k=bone.name
   if(deck.has(k)){
    b.subVectors(p.Nose,p.Tail).normalize()
    a.subVectors(p.RailB,p.RailA).normalize()
   }else{
    if(links[k])b.subVectors(p[links[k]],p[k]).normalize()
    else b.set(0,1,0)
    const up=k==='Head'||!links[k]
    c.set(0,up?0:1,up?1:0);a.crossVectors(b,c).normalize()
   }
   c.crossVectors(a,b).normalize()
   const M=world[k].makeBasis(a,b,c).setPosition(p[k]).premultiply(yUp)
   if(bone.parent.isBone)local.copy(world[bone.parent.name]).invert().multiply(M)
   else local.copy(M)
   local.decompose(bone.position,bone.quaternion,bone.scale)
  }
  scene.updateMatrixWorld(true)
  return p
 }
 return {scene,actors,bones,triangles,update}
}
