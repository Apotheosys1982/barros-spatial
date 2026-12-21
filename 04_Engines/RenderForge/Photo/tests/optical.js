import {offline} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const trial=process.argv[2]||'Solace-V2.html',prefix=trial==='Solace-V2.html'?'':'smooth-'
const route=JSON.parse(fs.readFileSync('tests/mirror-path.json'))
await offline(async(p,build)=>{
 const {rows,img,schedule}=await p.evaluate(async route=>{
 const {gl,s,cam,scene}=rf,ctx=gl.getContext()
 const wait=()=>new Promise(requestAnimationFrame)
 let now=await wait(),schedule=[]
 for(let i=0;i<60;i++){const t=await wait();schedule.push(t-now);now=t}
 const can=document.createElement('canvas');can.width=320*3;can.height=180*2
 const pix=can.getContext('2d'),rows=[]
 let prev
 for(let j=0;j<3;j++){
 prev=null
 for(let i=0;i<=(j===2?route.steps:36);i++){
 const t=i/36
 // Interpolate along the actual clear bedroom aisle then move laterally at basin.
 const x=j?1.39+1.28*t:1.835,z=j?-1.28:2.39-1.0*t
 cam.position.set(x,1.46,z);cam.lookAt(1.887,1.587,-2.576);cam.fov=j?65:42;
 if(j===2){cam.position.set(route.x,route.y,route.lowZ+(route.highZ-route.lowZ)*i/route.steps);cam.lookAt(...route.target);cam.fov=route.fov}
 cam.updateProjectionMatrix()
 const before=s.mirrorFrames||0
 rf.draw()
 const data=new Uint8Array(48*48*4)
 ctx.readPixels(296,156,48,48,ctx.RGBA,ctx.UNSIGNED_BYTE,data)
 let err=0
 if(prev)for(let k=0;k<data.length;k++)if(k%4!==3)err+=Math.abs(data[k]-prev[k])
 const active=(s.mirrorFrames||0)>before
 if(j<2&&[0,18,36].includes(i))pix.drawImage(gl.domElement,320*i/18,j*180,320,180)
 rows.push({j,i,x:cam.position.x,z:cam.position.z,clear:rf.clear(cam.position.x,cam.position.z),active,mae:err/(48*48*3)})
 prev=data
 await wait()
 }}
 return {rows,img:can.toDataURL().split(',')[1],schedule}
 },route)
 fs.writeFileSync('proof/'+prefix+'optics.png',Buffer.from(img,'base64'))
 const handoff=rows.find((r,i)=>r.active&&i&&!rows[i-1].active)
 const regular=rows.filter(r=>r.j===0&&r!==handoff)
 const transfer=rows.filter(r=>r.j===2)
 const transferSwitch=transfer.find((r,i)=>i&&transfer[i-1].active!==r.active)
 const events={transferSwitch,transferMax:Math.max(...transfer.map(x=>x.mae)),...build,baselineRafHz:60000/schedule.reduce((a,b)=>a+b),handoff,nonSwitchMax:Math.max(...regular.map(r=>r.mae)),blocked:rows.filter(r=>!r.clear).length,rows}
 console.log(events.baselineRafHz,events.handoff,events.nonSwitchMax,events.blocked)
 fs.writeFileSync('proof/'+prefix+'optics.json',JSON.stringify(events,null,2));assert(handoff&&transferSwitch)
 if(prefix)assert(events.blocked===0&&events.transferMax<route.maximumAverageStepMAE&&handoff.mae<route.maximumHandoffMAE)
},trial,640)
