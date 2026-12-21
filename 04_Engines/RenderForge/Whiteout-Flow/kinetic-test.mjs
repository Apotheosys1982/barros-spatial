import {run} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const report={}
await run(async(p,info)=>{
 const take=name=>p.screenshot({path:'proof/'+name+'.jpg',quality:95})
 await p.evaluate(()=>{rf.inspect();window.sounds=[];window.audioStamp=(...args)=>sounds.push(args)})
 await p.selectOption('#level','1');await p.click('#play')
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)rf.step(1/60);return {...rf.state(),pose:rf.hand.userData.pose}},n)
 const key=k=>p.keyboard.press(k)
 await step(29);await take('ready')
 await key('f');await step(26);await key('r')
 let q=await step(32);assert.equal(q.ammo,33);assert(q.pose.pack);await take('lift')
 await key('g');await key('p');assert.equal((await step(6)).reload,q.reload)
 await p.click('#play')
 q=await step(9);assert(q.pose.pack);assert.equal(q.secondary,0);await take('dock')
 q=await step(34);assert.equal(q.ammo,33);assert(q.pose.palmUp);assert(q.pose.energy>.5);await take('reset');q=await step(9);assert.equal(q.ammo,36)
 assert.equal((await step(34)).reload,0)
 await key('g');q=await step(13);assert(q.pose.prop);assert.equal(q.grenades,0);await take('deploy')
 q=await step(20);assert.equal(q.grenades,1);assert(!q.pose.prop);await take('release')
 q=await step(29);assert.equal(q.secondary,0);await take('back')
 const sounds=await p.evaluate(()=>sounds)
 for(const k of ['lift','scan','transfer','reset','catch','deploy','throw'])assert.equal(sounds.filter(x=>x[0]===k).length,1,k)
 assert(sounds.some(x=>Math.abs(x[2])>.1&&x[3]<1))
 report.cues=sounds
 const reset=async()=>{await key('p');await p.click('#reset')}
 const sample=async(save)=>{
  await reset()
  await p.evaluate(()=>{rf.bots[0].model.position.set(-1.44,1.63,20.82);rf.bots[0].wait=.05;rf.look(0,0)})
  const log=[]
  for(const [name,n,hit] of [['active',25],['plasma',40],['recovery',24],['damaged',9,true],['critical',21,true],['fall',17,true],['settled',290]]){
   if(hit)await p.evaluate(()=>rf.damageDrone(rf.bots[0]))
   const q=await step(n)
   log.push([name,q.states[0],q.damage[0],q.wrecks,q.hp])
   if(save){
    if(name==='settled'){await p.evaluate(()=>rf.look(0,-.45));await step(1)}
    await take(name)
   }
  }
  return {log,events:await p.evaluate(()=>rf.director.trace)}
 }
 const first=await sample(true),second=await sample(false)
 assert.deepEqual(first,second)
 assert.deepEqual(first.log.map(x=>x[2]),[0,0,0,1,2,3,3])
 assert.equal(first.log[1][1],'plasma');assert.equal(first.log[2][1],'recover')
 assert(first.events.some(e=>e[2]==='offline'))
 report.replay=first
 await reset();await step(15)
 report.stress=await p.evaluate(()=>{
  const r=rf,v=r.bots[0].model.position
  for(let i=0;i<35;i++){r.projectiles.sparks(v,null,true);r.director.shoot(v)}
  r.step(1/60);const peak=r.state()
  for(let i=0;i<202;i++)r.step(1/60)
  return {peak,after:r.state(),gl:r.gl.getContext().getError()}
 })
 const {peak,after,gl}=report.stress
 assert.equal(peak.sparks,112);assert.equal(peak.plasma,10);assert.equal(after.sparks,0)
 assert(peak.peakVoices<=32);assert.equal(gl+after.lost,0)
 console.log(first.log,peak.sparks,peak.plasma)
},1056,540)
fs.writeFileSync('proof/kinetic.json',JSON.stringify(report,null,1))
