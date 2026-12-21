import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {library,ABI} from '../engine.js'
const bounds=o=>new T.Box3().setFromObject(o)
let report={ABI,builds:{}}
for(const id of ['Solace-V2','Courtyard']){
 const catalog=await library(id,(key,tint)=>new T.MeshStandardMaterial({color:tint,transparent:key==='glass'}))
 let group=catalog.assemble(catalog.ids,{instance:'lot-A'})
 const second=catalog.assemble(catalog.ids,{instance:'lot-B',translation:[16,3,-7],yaw:Math.PI/2})
 const nodes=new Map()
 group.group.traverse(o=>{if(o.isMesh)nodes.set(o.userData.stableId,o.geometry)})
 second.group.traverse(o=>{if(o.isMesh)assert.equal(o.geometry,nodes.get(o.userData.stableId.replace('lot-B/','lot-A/')))})
 assert.deepEqual(group.partial,[]);assert(group.blocks.length>0)
 for(let [i,[x,z,w,d,yaw]] of group.blocks.entries()){
 const [a,b,c,e,r]=second.blocks[i]
 assert(Math.abs(a-16-z)<1e-6&&Math.abs(b+7+x)<1e-6&&w===c&&d===e&&Math.abs(yaw+Math.PI/2-r)<1e-6)
 }
 let parts={}
 for(let k of catalog.ids){
 const standalone=catalog.assemble([k],{instance:'single-'+k})
 assert(standalone.partial.length===1&&!standalone.blocks.length)
 const envelope=bounds(standalone.group)
 assert(!envelope.isEmpty())
 parts[k]=envelope.getSize(new T.Vector3()).toArray()
 }
 assert.throws(()=>catalog.assemble(['missing'],{instance:'bad'}))
 const {params}=catalog.spec
 const bay=group.group.getObjectByName('shell').userData.bay
 const ray=new T.Raycaster(new T.Vector3(bay.lo,1.5,3.1),new T.Vector3(0,0,-1))
 const post=ray.intersectObject(group.group.getObjectByName('windows'),true)[0]
 assert.equal(post.object.material.name,params.frame)
 report.builds[id]={meshCount:nodes.size,barriers:group.blocks.length,frame:post.object.material.name,area:catalog.spec.area,parts}
}
fs.writeFileSync('proof/catalog.json',JSON.stringify(report,null,2))
