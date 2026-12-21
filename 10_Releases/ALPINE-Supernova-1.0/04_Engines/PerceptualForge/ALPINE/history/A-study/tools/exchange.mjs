import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3,LoopOnce} from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {frames,fps}=JSON.parse(readFileSync('control/motion.json'))
const bin=readFileSync('control/Targets.glb')
const {scene,animations}=await new GLTFLoader().parseAsync(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length),'')
assert(animations.length)
const mixer=new AnimationMixer(scene)
for(const clip of animations){
 const action=mixer.clipAction(clip)
 action.setLoop(LoopOnce,1);action.clampWhenFinished=true;action.play()
}
const offset=Math.min(...animations.flatMap(c=>c.tracks.map(t=>t.times[0])))
const entries=Object.keys(frames[0]).map(k=>[k,scene.getObjectByName(k)])
let peak=0,at=null
for(let i=0;i<frames.length;i++){
 mixer.setTime(offset+i/fps);scene.updateMatrixWorld()
 for(const [k,o] of entries){
  assert(o,k)
  const [x,y,z]=frames[i][k],err=o.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,z,-y))
  if(err>peak){peak=err;at={i,k}}
 }
}
const result={offset,tracks:animations.reduce((s,c)=>s+c.tracks.length,0),samples:frames.length,markers:entries.length,peak,at,units:'m',limit:.0001}
console.log(result)
assert(peak<result.limit)
writeFileSync('proof/exchange.json',JSON.stringify(result,null,2))
