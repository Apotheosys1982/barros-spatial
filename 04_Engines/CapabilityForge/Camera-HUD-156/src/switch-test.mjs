import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/web/index.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.tap('#male');await p.tap('#confirm');await p.selectOption('#paceMode','expert')
 await p.tap('#nextTrail');await p.tap('#nextTrail');await p.tap('#prevTrail')
 const ready=async()=>p.waitForFunction(()=>window.alpine.times().warm?.steps?.includes('film'))
 await ready()
 const log={selected:await p.evaluate(()=>alpine.times().warm)}
 assert.equal(log.selected.course,'ridge')
 await p.tap('#versus')
 await p.waitForFunction(()=>alpine.inspect().state.ticks>30)
 const before=await p.evaluate(()=>{const {state:q,challenger:r}=alpine.inspect();return [q.course,q.athlete,r.course,r.athlete]})
 assert.deepEqual(before,['ridge','male','ridge','female']);log.riders=before
 await p.tap('#pause');await p.tap('#prevTrail')
 await ready()
 for(let i=0;i<2;i++){
  await p.tap('#duelFilm')
  const data=await p.evaluate(()=>{
   const c=alpine.cinema;c.play(false)
   const read=t=>{const {q}=c.seek(t);return [q.s,q.x,q.grabbing,q.grind,q.rotation,q.score]}
   const x=[read(776),read(4000),read(5000)]
   return {track:c.state.course,x,repeat:[read(776),read(4000),read(5000)],end:c.end}
  })
  assert.equal(data.track,'crown');assert.deepEqual(data.x,data.repeat)
  log[i]=data
  await p.tap('#closeCut')
 }
 assert.notDeepEqual(log[0].x,log[1].x)
 await p.tap('#cinemaDemo')
 const solo=await p.evaluate(()=>{const c=alpine.cinema;c.play(false);return c.events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0).map(e=>e.grabName)})
 assert(solo.includes('Melon')&&solo.includes('Stalefish'))
 assert.deepEqual(errors,[])
 fs.writeFileSync('proof/switch-test.json',JSON.stringify({...log,solo},null,2))
 console.log('switched course, matching opponent, distinct duels, exact seeks, solo heel holds')
}finally{await b.close()}
