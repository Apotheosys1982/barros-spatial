import {test} from './chrome.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
process.env.APP='web/index.html'
await test(async p=>{
 const snaps=[]
 const shot=async n=>p.screenshot({path:'proof/'+n+'.jpg',quality:94})
 await p.click('#confirm')
 await p.selectOption('#paceMode','sport')
 await p.click('#park')
 await p.click('#versus')
 await p.waitForFunction(()=>alpine.inspect().state.s>4)
 await shot('Arrows')
 await p.waitForFunction(()=>alpine.inspect().state.hits)
 await shot('Boost')
 await p.waitForFunction(()=>alpine.inspect().state.s>46)
 await p.keyboard.down('z');await p.keyboard.down('f')
 await p.waitForFunction(()=>alpine.inspect().state.flipAngle>2.65,null,{timeout:3500})
 await shot('Inverted')
 await p.keyboard.up('f');await p.keyboard.up('z')
 await p.waitForFunction(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted'))
 await p.keyboard.down('d');await p.waitForFunction(()=>alpine.inspect().state.edge>.7)
 await p.keyboard.up('d');await p.keyboard.down('v');await shot('Snow');await p.keyboard.up('v')
 await p.keyboard.press('Escape')
 const state=async()=>p.evaluate(()=>{
  const {state:q,challenger:c,ghost:g,seen,events}=alpine.inspect()
  return {course:q.course,athlete:q.athlete,s:q.s,ticks:q.ticks,hits:q.hits,vs:c?.athlete,ghost:g?.athlete,seen,land:events.filter(e=>e.name==='LandingCompleted').at(-1)}
 })
 const done=await state()
 console.log(done.land)
 assert(done.land.flip===1&&done.land.grabName==='Indy')
 snaps.push(done)
 await p.reload();await p.waitForFunction(()=>window.alpine);await p.click('#confirm');await p.click('#resume')
 await p.waitForFunction(t=>alpine.inspect().state.ticks>t,done.ticks)
 await p.keyboard.press('Escape')
 const restored=await state();assert(restored.vs==='male'&&restored.hits>=1)
 snaps.push(restored)
 const fixtures=JSON.parse(fs.readFileSync('local/fixtures.json'))
 for(const id of ['male','female'])for(const course of ['ridge','basin','kestrel','park']){
  await p.evaluate(({id,course,data})=>{
   localStorage.setItem('barros.alpine.ghost.13.sport.'+course,JSON.stringify(data))
   dual.select(id)
   document.getElementById(course).click()
   document.getElementById('versus').click()
  },{id,course,data:fixtures[course]})
  await p.waitForFunction(()=>alpine.inspect().state.ticks>120&&alpine.inspect().seen.ghostVisible&&alpine.inspect().seen.vsVisible,null,{timeout:7500})
  if(course==='ridge')await shot('Vs-'+id)
  await p.keyboard.press('Escape')
  const item=await state();assert(item.seen.athlete===id&&item.vs!==id&&item.ghost==='male'&&item.course===course)
  snaps.push(item)
 }
 fs.writeFileSync('proof/browser.json',JSON.stringify(snaps,null,2))
},1120,720)
