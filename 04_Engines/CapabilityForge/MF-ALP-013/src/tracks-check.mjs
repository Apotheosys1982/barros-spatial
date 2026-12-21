import {test} from './chrome.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
process.env.APP='web/index.html'
await test(async p=>{
 await p.click('#confirm')
 await p.click('#cinemaDemo')
 await p.evaluate(()=>alpine.cinema.play(false))
 const proof=await p.evaluate(()=>{
  const film=alpine.cinema,out=[]
  for(const t of [90,275,400,534,671,865,1050,1910,3100,4265,4387,534,671]){
   const {q,shot}=film.seek(t,'aerial')
   out.push({tick:t,x:q.x,s:q.s,edge:q.edge,history:shot.history,rival:shot.rivalHistory,ghost:shot.ghostVisible,opponent:shot.vsVisible})
  }
  return out
 })
 assert(proof[3].history===proof.at(-2).history&&proof[3].rival===proof.at(-2).rival)
 assert(proof[3].rival>0)
 fs.writeFileSync('proof/track-seeks.json',JSON.stringify(proof,null,2))
 for(const t of [400,534,671,1050,1910,3100,4270]){
  const frame=await p.evaluate(t=>{alpine.cinema.seek(t,'aerial');return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]},t)
  fs.writeFileSync('proof/trail-'+t+'.jpg',Buffer.from(frame,'base64'))
 }
},1060,740)
