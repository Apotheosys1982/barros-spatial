import {open} from './open.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out={}
for(const mobile of [false,true])await open(async(p,errors)=>{
 const action=selector=>mobile?p.tap(selector):p.click(selector)
 const key=mobile?'phone':'desktop'
 if(mobile)await action('#inspect')
 await p.selectOption('#hand','Right')
 await p.selectOption('#gesture','PinchGrip')
 await p.waitForFunction(()=>foundation.state.grasps.Right?.engaged)
 await p.selectOption('#hand','Left')
 await p.selectOption('#gesture','ClosedFist')
 await p.waitForFunction(()=>foundation.definition().hands.Left==='ClosedFist')
 await p.selectOption('#gesture','OpenHand')
 await p.waitForFunction(()=>foundation.definition().hands.Left==='OpenHand')
 await p.selectOption('#joint','LeftIndexPIP')
 await p.locator('#axis2').evaluate(el=>{el.value=61;el.dispatchEvent(new Event('input'))})
 assert.equal(await p.evaluate(()=>foundation.state.digitAngles.LeftIndexPIP[2]),61)
 if(mobile)await action('#close')
 await action('[data-mode="2"]');await action('[data-mode="1"]')
 await p.screenshot({path:'proof/integrity/'+key+'-hand.png'})
 const lighting=await p.evaluate(()=>{
  const {ink,evaluate,canvas,poses}=foundation
  return ['Left','Right','Left','Right'].map(side=>{
   const f=evaluate(poses[0]),c=canvas(270,300),ctx=c.getContext('2d')
   ink.draw(ctx,f,1,ink.handView(f,side),270,300)
   let mid=0;const pixels=ctx.getImageData(0,0,270,300).data
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>90&&pixels[i]<245)mid++
   return mid
  })
 })
 assert(lighting.every(n=>n>2400))
 await action('#export');const [d]=await Promise.all([p.waitForEvent('download'),action('#item-pose')])
 const data=JSON.parse(fs.readFileSync(await d.path()))
 assert.equal(Object.keys(data.local).length,113);assert.equal(data.local.LeftIndexPIP.anatomicalAngles[2],61)
 assert.equal(data.grasps.Right.engaged,true)
 out[key]={lighting,left:data.local.LeftIndexPIP.anatomicalAngles,right:data.grasps.Right,errors}
},mobile)
fs.writeFileSync('proof/integrity/hand-ui.json',JSON.stringify(out,null,2))
