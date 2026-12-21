import {run} from './browser.mjs'
import {nearest,swipeUp,journal} from './interaction.js'
import {plan,caches,doors,gateOpen,resumePoint} from './route.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const key='whiteout-beyond-v1',report={key}
for(const item of [...plan,...caches]){
 const near=nearest([item],[item.x+1.3,0,item.z])
 assert.equal(swipeUp(near,o=>o.id,()=>-1),item.id)
 assert.equal(swipeUp(nearest([item],[item.x,0,item.z-3]),()=>0,()=>1),1)
}
assert.equal(nearest([{disabled:true,x:0,z:0}],[0,0,0]),null)
const cache=journal(key,19)
assert.equal(cache.read(),null);assert.equal(cache.write({}),false)
console.log('Selection and zoom fallback passed, storage denial handled')
const state=step=>({version:1,step,found:step>7?[20]:[],elapsed:82,repairs:7,level:1})
await run(async p=>{
 const load=async data=>{
  if(data)await p.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[key,data])
  await p.reload();await p.waitForFunction(()=>!!window.rf)
  await p.evaluate(()=>rf.inspect());await p.click('#play')
  return p.evaluate(()=>{rf.step(1/60);return rf.state()})
 }
 await p.evaluate(()=>rf.inspect());await p.click('#play')
 async function useAt(x,z){
  await p.evaluate(([x,z])=>{rf.body.position.splice(0,3,x,0,z);rf.step(.02)},[x,z])
  await p.keyboard.press('e')
  return p.evaluate(()=>{rf.step(.02);return rf.state()})
 }
 assert.equal((await useAt(-6,12.8)).cp,1)
 report.first=(await load()).stage
 assert.equal(report.first,1)
 let q=await load(state(1));assert.equal(q.objective,1)
 q=await useAt(-8,-11.45);assert.equal(q.objective,2)
 q=await load();assert.equal(q.objective,2)
 report.reloaded=q.objective
 await p.keyboard.press('Shift+r')
 const at=await p.evaluate(()=>[...rf.body.position])
 assert.deepEqual(at,resumePoint(2))
 report.retry=at
 report.doors=[]
 for(const step of [3,4,5,6,9,13,18,19]){
  q=await load(state(step));assert.equal(q.objective,step)
  const a=await p.evaluate(doors=>{
   const w=rf.world
   return {blocked:doors.map(([x,z])=>w.obstruct([x,z===-35?3.4:1,z+.8],[x,z===-35?3.4:1,z-.8],.015)<.99),barrier:w.ids().includes('lockRear'),y:rf.body.position[1],lost:rf.state().lost}
  },doors)
  assert.deepEqual(a.blocked,gateOpen.map(s=>step<s))
  assert.equal(a.barrier,step>=5);assert.equal(a.lost,0)
  if(step===5)assert(Math.abs(a.y-2.4)<.01)
  if(step>7)assert.equal(q.found,1)
  report.doors.push({step,...a})
  if(step===6){
   report.wave=await p.evaluate(()=>{
    rf.body.position.splice(0,3,-9,0,-64)
    const draw=rf.view.render;rf.view.render=()=>{}
    const sim=n=>{for(let i=0;i<n;i++)rf.step(.04);return rf.bots.filter(b=>b.active).length}
    const before=sim(24),during=sim(22)
    for(const b of rf.bots)if(b.active)rf.damageDrone(b,null,true)
    const after=sim(200);rf.view.render=draw
    return [before,during,after]
   })
   assert.deepEqual(report.wave,[0,2,0])
  }
 }
 await p.keyboard.press('p');await p.click('#reset')
 assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),null)
 assert.equal((await load({...state(7),step:33})).stage,0)
 report.newAndInvalid='clear'
},800,450)
console.log('Browser reload, retry, lift, four gates and no immediate respawn passed')
await run(async p=>{
 await p.evaluate(()=>rf.inspect());await p.tap('#play')
 await p.waitForFunction(()=>rf.state().mode==='play')
 await p.waitForTimeout(420);await p.evaluate(()=>rf.step(.03))
 const cd=await p.context().newCDPSession(p)
 const swipe=async()=>{
  for(const [type,y] of [['Start',245],['Move',140],['End',0]])
   await cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:y?[{id:2,x:136,y}]:[]})
  await p.waitForTimeout(90)
  return p.evaluate(()=>{for(let i=0;i<9;i++)rf.step(.04);const {stage,ads,grenades}=rf.state();return {stage,ads,grenades}})
 }
 const zoom=await swipe(),normal=await swipe()
 assert.deepEqual(zoom,{stage:0,ads:1,grenades:0})
 assert.equal(normal.ads,0)
 report.prompt=await p.evaluate(()=>{rf.body.position.splice(0,3,-6,0,12.8);rf.step(.02);return document.getElementById('prompt').innerText})
 assert(report.prompt.includes('↑'))
 const interact=await swipe()
 assert.deepEqual(interact,{stage:1,ads:0,grenades:0})
 report.swipes={zoom,normal,interact}
},844,390,true)
fs.writeFileSync('proof/checkpoint.json',JSON.stringify(report,null,2))
console.log('Touch priority passed',report.swipes)
