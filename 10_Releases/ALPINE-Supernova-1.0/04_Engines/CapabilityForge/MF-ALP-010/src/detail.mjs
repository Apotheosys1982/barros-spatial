import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
const group=process.argv[2]
await test(async page=>{
 const list=[]
 for(const edge of [-1,-.6,-.445,-.435,0,.32,.43,.45,.54,.7,1,2]){
  const frame=await page.evaluate(edge=>{
   const q={...alpine.inspect().state,edge:edge===2?0:edge,yaw:edge===2?0:edge*.52,compress:edge===2?.72:.09+.38*Math.abs(edge)}
   const r=alpine.renderInspection(q,{lens:'hero',detail:true})
   return [r.activePose,document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]]
  },edge)
  list.push(Buffer.from(frame[1],'base64'))
 }
 await mosaic(list,'proof/'+group+'.jpg',4,235,235)
},480,480)
