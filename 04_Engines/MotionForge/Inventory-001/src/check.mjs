import {readFileSync as read,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3,Box3} from 'three'
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(read('assets/Walk.glb')).buffer,'')
const meshes=[]
scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
assert.equal(animations.length,1)
const clip=animations[0],mixer=new AnimationMixer(scene)
mixer.clipAction(clip).play()
assert(meshes.length&&clip.duration>1)
const mesh=meshes.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count)[0]
const n=meshes.reduce((total,m)=>total+m.geometry.attributes.position.count,0)
let max=0,base=[],floor=[],bounds=new Box3()
const p=new Vector3()
for(let f=0;f<=32;f++){
 mixer.setTime(f/24)
 scene.updateMatrixWorld(true)
 mesh.skeleton.update()
 let min=Infinity
 let i=0
 for(const mesh of meshes)for(let j=0;j<mesh.geometry.attributes.position.count;j++,i++){
  mesh.localToWorld(mesh.getVertexPosition(j,p))
  assert(Number.isFinite(p.lengthSq()))
  bounds.expandByPoint(p)
  min=Math.min(min,p.y)
  if(!f)base.push(p.clone())
  else max=Math.max(max,p.distanceTo(base[i]))
 }
 floor.push(min)
}
assert(max>.03)
const report={duration:clip.duration,tracks:clip.tracks.length,meshCount:meshes.length,vertices:n,bones:mesh.skeleton.bones.length,bounds,max,floor:[Math.min(...floor),Math.max(...floor)]}
console.log(report)
write('proof/playback.json',JSON.stringify(report,null,2))
