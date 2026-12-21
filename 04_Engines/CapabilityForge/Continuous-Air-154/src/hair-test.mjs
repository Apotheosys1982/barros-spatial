import {test,mosaic} from './chrome.mjs'
import {start,tick,race,replay} from '../local/sim.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
process.env.APP='web/index.html'
const pics=[],q={...start('free',3,'Mountain','air','expert'),athlete:'female'}
const frames=[],session=race(q)
for(let i=0;i<450;i++){
 const u={steer:Math.sin(i/42)*.69,tuck:true,assist:false,pad:i===325?1:i===336?15:0}
 tick(q,u);session.step(q,u)
 if([110,210,281,320,360,402].includes(i))frames.push({...q})
}
const film=replay(session.tape(q))
for(const frame of frames.reverse())assert.deepEqual(film.at(frame.ticks).hair,frame.hair)
await test(async p=>{
 await p.click('#confirm')
 await p.evaluate(()=>{for(const el of document.body.children)if(el.tagName!=='CANVAS'&&!el.querySelector('canvas'))el.style.display='none'})
 for(const q of frames.reverse()){
  await p.evaluate(q=>{alpine.renderInspection(q,{method:'atlas',distance:1,steady:true})},q)
  const f='local/run'+q.ticks+'.jpg'
  await p.screenshot({path:f});pics.push(f)
 }
},740,420)
await mosaic(pics,'proof/chase.jpg',2,458,260)
fs.writeFileSync('proof/hair-replay.json',JSON.stringify(frames.map(q=>({tick:q.ticks,speed:q.v,wind:q.hair}))))
