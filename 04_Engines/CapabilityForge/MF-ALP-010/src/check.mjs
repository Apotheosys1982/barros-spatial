import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
await test(async page=>{
 const list=[]
 await page.screenshot({path:'local/start.jpg'})
 for(const lens of ['chase','hero','low'])for(const edge of [-1,-.43,0,.43,1,2]){
  const frame=await page.evaluate(({edge,lens})=>{
   const q={...alpine.inspect().state,edge:edge===2?0:edge,yaw:edge===2?0:edge*.52,compress:edge===2?.72:.09+.38*Math.abs(edge)}
   const r=alpine.renderInspection(q,{lens})
   return [r.activePose,document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]]
  },{edge,lens})
  list.push(Buffer.from(frame[1],'base64'))
 }
 await mosaic(list,'proof/ground.jpg',6,203,214)
},760,720)
