// Node adapter. Load build products, not handwritten replicas of production geometry.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {decode} from './core/decode.js'
import {json,sha,ABI} from './core/ir.js'
export {compile,ABI} from './core/ir.js'
export {produce} from './compile.js'
export {opening,bedroomBay,windowWall,cabinetProfile,seating,livingSeat} from './core/kit.js'
export {levels} from './core/levels.js'
export async function library(label,materialFactory,{cache='.cache'}={}){
 if(!/^[-\w]+$/.test(label)||typeof materialFactory!=='function')throw Error('Supply a build id and material factory')
 const spec=json('generated/'+label+'.json'),receipt=json('proof/'+label+'-compile.json')
 if(spec.compiler!==ABI||spec.id!==receipt.id||receipt.output!==sha(readFileSync(label+'.html')))throw Error('Incompatible build')
 const root=new T.Group(),limits={}
 for(const zone of new Set(Object.values(spec.assemblies).map(x=>x.zone))){
 const {hash}=receipt.steps.find(step=>step.stage==='mesh-'+zone)
 const bytes=readFileSync(cache+'/'+hash)
 if(sha(bytes)!==hash)throw Error('Unusable assembly cache. Recompile from IR.')
 await decode(bytes,root,materialFactory,limits[zone]=[])
 }
 const ids=Object.keys(spec.assemblies)
 function assemble(selected,{instance,translation=[0,0,0],yaw=0}){
 if(!instance||!Array.isArray(selected)||selected.length===0||new Set(selected).size!==selected.length||!selected.every(id=>ids.includes(id))||translation.length!==3||![yaw,...translation].every(Number.isFinite))throw Error('Bad instance or assembly')
 const group=new T.Group(),blocks=[],partial=[]
 group.name=instance
 group.position.fromArray(translation);group.rotation.y=yaw
 for(const id of selected){
 const obj=root.getObjectByName(id).clone(true)
 obj.traverse(o=>{o.userData.stableId=instance+'/'+o.userData.stableId})
 group.add(obj)
 }
 for(const zone of Object.keys(limits)){
 const family=ids.filter(id=>spec.assemblies[id].zone===zone)
 if(!family.some(id=>selected.includes(id)))continue
 if(!family.every(id=>selected.includes(id))){partial.push(zone);continue}
 const c=Math.cos(yaw),s=Math.sin(yaw)
 for(const [x,z,w,d,r=0] of limits[zone])blocks.push([x*c+z*s+translation[0],-x*s+z*c+translation[2],w,d,r+yaw])
 }
 group.updateMatrixWorld(true)
 return {group,blocks,partial,elevation:translation[1],requiresRelight:true}
 }
 return {ids,spec,assemble}
}
