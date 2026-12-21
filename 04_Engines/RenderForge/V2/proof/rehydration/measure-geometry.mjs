import * as T from 'three'
import {decode} from './core/decode.js'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
const rows=[]
for(const id of ['Solace-V2','Cove']){
  const meta=JSON.parse(read('proof/'+id+'-preview-compile.json'))
  const {params:p}=JSON.parse(read('generated/'+id+'-preview.json'))
  const scene=new T.Scene(),blocks=[]
  for(const key of ['mesh-house','mesh-rooms'])await decode(read('.cache/'+meta.steps.find(t=>t.stage===key).hash),scene,()=>new T.MeshStandardMaterial(),blocks)
  scene.updateMatrixWorld()
  const find=k=>scene.getObjectByName(k)
  const hit=x=>new T.Raycaster(new T.Vector3(x,1.5,5),new T.Vector3(0,0,-1),0,2.5).intersectObject(find('windows'),true)[0]?.object.material.name
  const post=hit(2.7-p.windowWidth/2),glass=hit(2.7),seat=new T.Box3().setFromObject(find('living').children.find(o=>o.material.name==='boucle')).getCenter(new T.Vector3())
  const deckTip=new T.Box3().setFromObject(find('deck')).max.z,west=new T.Box3().setFromObject(find('shell')).min.x
  rows.push({id,post,glass,seat,deckTip,west})
  assert.equal(post,p.frame)
  assert.equal(glass,'glass')
  assert(Math.abs(seat.z-(1.17+p.sofaOffset))<.001)
}
const [a,b]=rows
assert(Math.abs((b.deckTip-a.deckTip)+.07)<.001)
assert(Math.abs((b.west-a.west)+.24)<.001)
console.log(JSON.stringify(rows,null,2))
