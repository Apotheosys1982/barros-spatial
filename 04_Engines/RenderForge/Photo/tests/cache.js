import {produce} from '../compile.js'
import {compile,json} from '../core/ir.js'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const cache=mkdtempSync(tmpdir()+'/rf-'),profile='scenes/solstice.json',evidence={}
async function trial(name,edit=()=>{}){
 const input=json(profile);edit(input)
 let r=await produce(input,{preview:true,label:'Trial',cache,output:cache+'/Trial.html'})
 const miss=r.steps.filter(v=>!v.hit).map(v=>v.stage)
 if(['roughness','policy','material','lighting','camera','geometry'].includes(name))rmSync(cache+'/'+r.steps.at(-1).hash)
 rmSync(cache+'/Trial.html')
 evidence[name]={ms:r.ms,miss,output:r.output}
 return r
}
try{
 for(let edit of [s=>s.units='ft',s=>s.assemblies.bath.parent='bath',s=>s.params.length=11,s=>s.params.unverified=true,s=>s.transport.spp=2.1]){
 let input=json(profile);edit(input);assert.throws(()=>compile(input))
 }
 await assert.rejects(produce({...json(profile),id:'index'},{preview:true,cache}))
 let cold=await trial('cold'),warm=await trial('warm')
 assert.equal(cold.output,warm.output)
 assert.equal(evidence.warm.miss.length,0)
 let cam=await trial('camera',s=>s.cameras[0][1][0]+=.21)
 assert.deepEqual(evidence.camera.miss,['distribution'])
 assert.notEqual(cold.output,cam.output)
 writeFileSync(cache+'/'+cold.steps.find(v=>v.stage==='mesh-rooms').hash,'corrupted bytes')
 let repair=await trial('corruption')
 assert.deepEqual(evidence.corruption.miss,['mesh-rooms'])
 assert.equal(repair.output,cold.output)
 await trial('roughness',s=>s.materials.oak[1]=.51)
 assert.deepEqual(evidence.roughness.miss,['material-recipes','distribution'])
 await trial('policy',s=>s.resources.idleSeconds=23)
 assert.deepEqual(evidence.policy.miss,['distribution'])
 await trial('material',s=>s.materials.iron[2]=.48)
 await trial('geometry',s=>s.params.windowWidth=1.92)
 await trial('lighting',s=>s.lighting.sky[0]+=.14)
 for(let id of ['geometry','lighting','material']){
 const {miss,output}=evidence[id]
 assert(miss.includes('GI-closed')&&miss.includes('GI-open')&&!miss.includes('mesh-garden'),id)
 assert.notEqual(output,cold.output)
 }
 assert(evidence.geometry.miss.includes('mesh-house')&&!evidence.geometry.miss.includes('mesh-rooms'))
 assert.equal((await trial('restored')).output,cold.output)
 evidence.ratio=cold.ms/warm.ms
}finally{writeFileSync('proof/cache.json',JSON.stringify(evidence,null,2));rmSync(cache,{recursive:true})}
