// Exercise the real scene transitions twice. Forcing collection happens only
// in this retention test, never in the frame rate runs or shipped game.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
const out={visits:[],errors:[],external:[]}
try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 p.on('pageerror',e=>out.errors.push(e.message))
 p.on('request',r=>{if(/^http/.test(r.url()))out.external.push(r.url())})
 const session=await p.context().newCDPSession(p)
 p.setDefaultTimeout(5000)
 await p.goto('file://'+resolve('dist/index.html'))
 await p.click('#start-game')
 const wait=ms=>p.waitForTimeout(ms)
 async function info(){
  return p.evaluate(()=>{
   const r=worldShell.recreation,h=r.hf,d=r.director,s=worldShell.stats(),a=d.profiles.find(a=>a.id==='classic')
   return {room:h.index,res:h.resources(),scene:h.scene.uuid,geometries:s.geometries,textures:s.textures,heap:performance.memory.usedJSHeapSize,
    pose:r.snapshot().id,orange:{room:a.room,p:a.pos,left:a.left,phase:a.phase,tier:a.clock.tier,n:a.clock.steps},
    state:h.index<0?null:h.export(),mode:s.mode,context:worldShell.contextState()}
  })
 }
 async function visit(i){
  await p.evaluate(i=>worldShell.recreation.go('nest',i),i);await wait(520)
  const before=await info()
  assert.equal(before.res.prepared,i);assert.equal(before.room,-1)
  const t=Date.now()
  await p.keyboard.press('e')
  await p.waitForFunction(i=>worldShell.recreation.hf.index===i,i)
  const transition=Date.now()-t
  await wait(220)
  const inside=await info()
  assert.equal(inside.res.stages.filter(s=>s==='active').length,1)
  assert.equal(inside.res.stages[i],'active')
  assert.equal(inside.res.prepared,-1)
  assert.equal(inside.pose,before.pose)
  return {before,inside,transition}
 }
 async function exit(i){
  await p.evaluate(i=>worldShell.recreation.go('nest',i),i)
  await p.waitForFunction(()=>worldShell.recreation.hf.index===-1)
  await p.evaluate(()=>worldShell.recreation.go('mat'))
  await wait(440)
  await p.evaluate(()=>worldShell.recreation.hf.evict())
  await session.send('HeapProfiler.collectGarbage')
  const a=await info()
  assert(a.res.stages.every(s=>s==='dormant'))
  assert.equal(a.res.references,0)
  return a
 }
 for(let j=0;j<24;j++){
  const i=j%12,entry=await visit(i)
  if(j>=12)assert.equal(entry.inside.state,out.visits[i].inside.state)
  entry.after=await exit(i)
  out.visits.push(entry)
  console.log(j,entry.transition,entry.after.res.reused,entry.after.geometries,entry.after.heap)
 }
 // Place new furniture at a stationary co-occupant and verify live clearance,
 // then leave and re-enter while the same timed visit is still in progress.
 await visit(0)
 out.insert=await p.evaluate(()=>{
  const {director:d,hf:h,bounce:b}=worldShell.recreation
  const a=d.profiles.find(a=>a.id==='classic')
  b.drop(a.id);h.open()
  const valid=h.preview('ottoman'),pos=h.snapshot().trial
  Object.assign(a,{phase:'play',goal:'tree',room:0,spot:'bed',pos:[pos.x,0,pos.z],queue:[],left:35,layout:h.revision(0)})
  const v=h.revision(0),ok=h.place();h.close()
  return {ok,valid,pos,v,newV:h.revision(0)}
 })
 assert(out.insert.ok&&out.insert.newV>out.insert.v)
 await wait(410);out.awake=await info()
 assert(Math.hypot(out.awake.orange.p[0]-out.insert.pos.x,out.awake.orange.p[2]-out.insert.pos.z)>.1)
 out.clearance=await p.evaluate(()=>{const r=worldShell.recreation,a=r.director.profiles.find(a=>a.id==='classic')
 const [x,z]=r.hf.constrain(0,a.pos[0],a.pos[2],.17);return Math.hypot(a.pos[0]-x,a.pos[2]-z)})
 assert(out.clearance<.001)
 out.hidden=await exit(0)
 await wait(1030);out.asleep=await info()
 out.revisit=await visit(0)
 const a=out.revisit.inside
 assert.equal(a.state,out.awake.state)
 assert.equal(a.orange.room,0);assert.equal(a.orange.tier,0)
 assert.equal(out.asleep.orange.tier,3)
 assert(out.asleep.orange.n-out.hidden.orange.n>3&&out.asleep.orange.n-out.hidden.orange.n<27)
 assert(a.orange.left<out.asleep.orange.left&&out.asleep.orange.left<out.awake.orange.left)
 assert.equal(a.orange.phase,'play')
 assert.deepEqual(a.orange.p,out.awake.orange.p)
 assert.equal(out.errors.length+out.external.length,0)
 out.passed=true
}finally{fs.writeFileSync('evidence/resources.json',JSON.stringify(out));await b.close()}
