import fs from 'node:fs'
import assert from 'node:assert/strict'
import {open} from './browser.mjs'
const {b,p}=await open('Lanternwood',1024,620),errors=[],shots=[],log=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(6000)
try{
 await p.addInitScript(()=>{
  let pending=new Map(),id=0,t
  window.requestAnimationFrame=fn=>{pending.set(++id,fn);return id}
  window.cancelAnimationFrame=id=>pending.delete(id)
  window.advance=(ms=33)=>{t=Math.max(t||performance.now(),0)+ms;let q=pending;pending=new Map();q.forEach(f=>f(t))}
 })
 await p.reload();await p.waitForTimeout(300)
 await p.evaluate(()=>{document.querySelector('nav button').click();advance()})
 const place=async(x,z,dir=2)=>{
  await p.evaluate(({x,z,dir})=>{game.Suspend();const s=game.Serialize();s.map='yard';Object.assign(s.player,{x,z,y:0,dir});game.Restore(s);advance()},{x,z,dir})
 }
 const step=async(ms=33)=>p.evaluate(ms=>{
   advance(ms)
   const g=game.vegetation,cel=game.view.scene.getObjectByName('Pip • whole action cel')
   return {state:game.motion,visible:cel.visible,leaves:g.spray.mesh.count,cut:g.active.size,outlined:[...game.view.land.cover.hidden],coins:game.state.kit.coins,x:game.state.player.x,z:game.state.player.z,time:game.state.time}
 },ms)
 const shot=async name=>{await p.screenshot({path:'evidence/'+name+'.jpg',quality:94});shots.push(name)}
 await place(0,.68,0);await step()
 let behind=await step()
 assert.equal(behind.outlined.length,0);await shot('soft-cover')
 await p.keyboard.down('s');for(let i=0;i<14;i++){const r=await step();assert(!r.outlined.includes('bushC'))}
 await p.keyboard.up('s');const clear=await step()
 assert(clear.z>1.7&&!clear.visible);log.push({behind,clear});console.log('walk through',clear.z)
 await place(-1.21,1)
 await p.keyboard.down('Shift')
 let actions=[],hits=[],returned
 const wanted=new Set(['swipe4','swipe7','swipe10','rise5','rise8','spin5','spin11','spin13','spin16'])
 for(let i=0;i<60;i++){
  const r=await step(),a=r.state
  if(!a){returned=r;break}
  assert(r.visible)
  if(a.name!==actions.at(-1))actions.push(a.name)
  if(r.leaves>0)hits.push(r.leaves)
  if(wanted.delete(a.name+a.frame))await shot(a.name+a.frame)
 }
 await p.keyboard.up('Shift')
 assert.deepEqual(actions,['swipe','rise','spin']);assert(hits.length&&returned&&!returned.visible)
 log.push({actions,peakLeaves:Math.max(...hits),returned});console.log(actions,returned)
 await shot('cut-away')
 const start=returned.time
 // Run game time across the growth threshold without changing the clock in the save.
 let grown=returned
 for(let i=0;i<380&&grown.cut;i++)grown=await step(50)
 assert.equal(grown.cut,0);assert(grown.time-start>15);await shot('regrown')
 const loc=await p.locator('.reticle').boundingBox()
 await p.mouse.click(loc.x+loc.width*.5,loc.y+loc.height*.5)
 await p.keyboard.press('Shift')
 for(let i=0;i<21;i++){
  const r=await step()
  if(r.state?.frame===8)await shot('chop-contact')
 }
 const repeated=await step()
 assert.equal(repeated.coins,grown.coins);assert.equal(repeated.cut,1);log.push({grown,repeated})
 for(let key of ['2','3','4']){
  await p.keyboard.press(key);assert(!(await step()).visible)
  await p.keyboard.press('Shift')
  for(let i=0;i<25;i++){
   const r=await step()
   if(r.state?.frame===5)await shot('action-'+key)
  }
  assert(!(await step()).visible)
 }
 await p.keyboard.press('1')
 for(let i=0;i<3;i++)await p.keyboard.press('Shift')
 const taps=new Set()
 for(let i=0;i<65;i++){
  const r=await step()
  if(r.state)taps.add(r.state.name)
  if(r.state?.name==='comet'&&[4,9].includes(r.state.frame))await shot('comet-'+r.state.frame)
 }
 assert.deepEqual([...taps],['swipe','rise','comet'])
 log.push({taps:[...taps]})
 const branch=new Set()
 await p.keyboard.down('Shift')
 for(let i=0;i<65;i++){
  const r=await step()
  if(r.state)branch.add(r.state.name)
  if(r.state?.name==='spin'&&[4,9].includes(r.state.frame))await shot('held-'+r.state.frame)
 }
 await p.keyboard.up('Shift');assert.deepEqual([...branch],actions)
 log.push({branch:[...branch]});assert(!errors.length)
 fs.writeFileSync('evidence/grove.json',JSON.stringify({errors,log,shots},null,2))
}finally{console.log(errors,shots);await b.close()}
