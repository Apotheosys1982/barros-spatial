import fs from 'node:fs'
import {build} from 'esbuild'
await build({stdin:{contents:`export {posture} from './lab/src/female.js';export {pose,cycle} from './lab/src/stages.js';export {names} from './lab/src/flow.js'`,resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'local/solve.mjs'})
const {posture,pose,cycle,names}=await import('../local/solve.mjs')
const series=cycle(),report={}
for(const id of [...Object.keys(names),'Tuck','Brake']){
 const {meter,pos}=posture(pose(id))
 report[id]={...meter,shoulder:pos.LeftShoulder.toArray(),hip:pos.LeftThigh.toArray()}
}
let reach=-1,stretch=0,rms=0,count=0
const frames=[]
for(let i=0;i<series.length;i++){
 const q=series[i],{meter,pos,turn}=posture(q)
 if(q.grab>.9999){reach=Math.max(reach,meter.reach);rms+=meter.contact**2;count++}
 stretch=Math.max(stretch,meter.stretch)
 if(i%4===0)frames.push([Math.max(0,Math.min(1,q.compress*.78+q.grab*.38)),Object.fromEntries(Object.entries(pos).map(([k,p])=>[k,[...p.toArray(),...turn[k].toArray()]]))])
}
console.log({reach,stretch,count,rms:Math.sqrt(rms/count)})
fs.writeFileSync('local/frames.json',JSON.stringify(frames))
fs.writeFileSync('proof/targets.json',JSON.stringify({report,reach,stretch,count,rms:Math.sqrt(rms/count)},null,2))
