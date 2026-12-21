import {offline} from './browser.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
await offline(async(p,file)=>{
 const status=await p.evaluate(()=>{
 const {spec,scene,actual,s,gl,view,clear}=rf
 const poses=[]
 let bad=[]
 for(let i=0;i<=390;i++){
 rf.tour(i/10)
 const {x,z}=rf.cam.position
 if(!clear(x,z))bad.push(i)
 }
 const id=scene.getObjectByName('shell').userData.bay
 for(let [k] of spec.cameras){
 rf.pose(k);rf.draw()
 let g=gl.getContext()
 poses.push([k,g.getError()])
 }
 const {lo,hi}=id
 return {bad,poses,params:spec.params,width:hi-lo,barrier:clear((lo+hi)/2,2.72),shell:actual.shell.bounds,glazing:actual.windows.bindings,mirrors:s.mirrorFrames,probes:s.probeStats,hdr:view.target.width,assemblies:Object.keys(actual).length}
 })
 fs.writeFileSync('proof/'+file.file.replace('.html','')+'-smoke.json',JSON.stringify({...file,...status},null,2))
 assert(!status.bad.length,'route intersects barrier '+status.bad)
 assert(status.poses.every(([,v])=>v===0))
 assert(status.hdr===960&&status.mirrors>0&&status.probes.every(a=>!a.nonfinite&&a.blocked>0))
 assert.equal(status.assemblies,15)
 assert(Math.abs(status.width-status.params.windowWidth)<1e-5&&status.glazing.includes(status.params.frame)&&!status.barrier)
 console.log(file.hash,status.params,'OK')
},process.argv[2])
