import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const audit={errors:[]}
try{
 const p=await b.newPage({offline:true,viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>audit.errors.push(e.message))
 await p.goto('file://'+resolve('dist/index.html'))
 await p.tap('#start-game')
 await p.evaluate(()=>worldShell.recreation.go('home'))
 await p.waitForFunction(()=>worldShell.recreation.hf.editing)
 await p.waitForTimeout(270)
 await p.screenshot({path:'evidence/cutaway.jpg'})
 await p.tap('[data-c=close]')
 const nav=async()=>{await p.evaluate(()=>worldShell.recreation.go('nest',0));await p.waitForTimeout(490);await p.tap('#rec-use');await p.waitForFunction(()=>worldShell.recreation.hf.index===0)}
 await nav()
 // Use a controlled occupancy fixture to isolate handoff from the random next decision.
 audit.room=await p.evaluate(()=>{
  const r=worldShell.recreation,d=r.director,actor=d.profiles.find(x=>x.id==='classic')
  r.bounce.drop(actor.id)
  Object.assign(actor,{phase:'play',goal:'tree',room:0,spot:'bed',pos:[.12,0,-.66],queue:[],left:30})
  const notes=[]
  for(const name of ['classic','lynx','classic','lynx']){
   const a=d.profiles.find(x=>x.id===name)
   const before=a.pos.slice()
   r.switchTo(name)
   const after=a.pos.slice()
   notes.push({name,before,after,room:r.hf.index,occupants:d.profiles.filter(x=>x.room===0).map(x=>x.id)})
  }
  return notes
 })
 for(const n of audit.room){assert.deepEqual(n.before,n.after);assert.equal(n.room,0);assert(n.occupants.length>=2)}
 await p.waitForTimeout(270)
 await p.evaluate(()=>worldShell.recreation.hf.open())
 audit.edit=await p.evaluate(()=>{
  const h=worldShell.recreation.hf
  const lamp=h.snapshot().items.find(m=>m.kind==='pendant')
  h.select(lamp.id);h.tint(3);h.finish();h.previewLight(.37)
  const ok=h.place();return {ok,piece:h.snapshot().items.find(m=>m.id===lamp.id)}
 })
 assert(audit.edit.ok)
 await p.reload();await p.tap('#start-game');await nav()
 audit.saved=await p.evaluate(()=>worldShell.recreation.hf.snapshot().items.find(m=>m.kind==='pendant'))
 for(const k of ['id','level','tint','finish','on'])assert.equal(audit.saved[k],audit.edit.piece[k])
 for(const key of ['blue-hour','daylight']){
  await p.evaluate(k=>{const s=document.querySelector('#light');s.value=k;s.dispatchEvent(new Event('change'))},key)
  await p.waitForTimeout(430)
  assert.equal(await p.evaluate(()=>worldShell.stats().light),key)
  await p.screenshot({path:'evidence/continuity-'+key+'.jpg'})
 }
 audit.handoffs=await p.evaluate(()=>{
  const r=worldShell.recreation,notes=[]
  for(const id of ['rabbit','squirrel','bird','classic','lynx']){
   const a=r.director.profiles.find(a=>a.id===id)
   const before=a.pos.slice()
   r.switchTo(id)
   const s=worldShell.motion.snapshot()
   const after=a.room<0&&!r.bounce.has(id)?s.critter?.position||s.player.position:a.pos
   notes.push({id,room:r.hf.index,before,after,planar:Math.hypot(after[0]-before[0],after[2]-before[2])})
  }
  return notes
 })
 for(const x of audit.handoffs)assert(x.planar<.06)
 assert(!audit.errors.length)
 audit.finished=true
}finally{fs.writeFileSync('evidence/continuity.json',JSON.stringify(audit,null,2));await b.close()}
