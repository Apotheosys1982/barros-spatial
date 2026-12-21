import {run} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const report={}
await run(async p=>{
 await p.evaluate(()=>rf.inspect())
 await p.tap('#play')
 const frame=n=>p.evaluate(n=>{for(let i=0;i<n;i++)rf.step(1/60);return rf.state()},n)
 const send=(type,id,x,y)=>p.evaluate(([type,id,x,y])=>rf.gl.domElement.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})),[type,id,x,y])
 const state=async(key,want)=>{
  await p.waitForTimeout(290)
  const got=await p.evaluate(()=>Array.from(document.querySelectorAll('svg.thumb'),o=>Number(getComputedStyle(o).opacity)))
  assert.deepEqual(got,want)
  report[key]=got
  await p.screenshot({path:'proof/phone/'+key+'.jpg',quality:94})
 }
 await frame(34)
 await send('down',1,75,280);await send('move',1,105,263)
 await send('down',2,772,280);await send('up',2,772,280)
 await send('down',3,775,282);await send('move',3,725,253)
 const q=await frame(30);assert(q.auto&&q.yaw>0&&q.pad.x>0&&q.shots>3)
 await state('dual',[0,0])
 await send('up',1,105,263);await frame(3);await state('left-up',[.72,0])
 await send('cancel',3,725,253);const z=await frame(1);assert(!z.auto&&!z.remaining&&!z.pad.x)
 assert.equal((await frame(22)).shots,z.shots)
 await state('recovered',[.72,.72])
 await send('down',4,85,270);await send('down',5,770,270);await send('up',5,770,270)
 await state('right-up',[0,.72])
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await state('blur',[.72,.72])
 await p.evaluate(()=>{rf.body.position.splice(0,3,0,0,-2.1);rf.look(0,0)})
 await frame(4);await state('hall-guides',[.72,.72])
 report.shotsAtCancel=z.shots
},844,390,true)
fs.writeFileSync('proof/phone/recovery.json',JSON.stringify(report,null,1))
console.log(report)
