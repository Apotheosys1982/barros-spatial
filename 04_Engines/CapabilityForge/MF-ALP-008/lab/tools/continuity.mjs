import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const samples=[],errors=[]
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,hasTouch:true})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.tap('#cinemaDemo')
 await p.tap('#apex')
 for(const [width,height] of [[390,844],[844,390],[1280,720]]){
  await p.setViewportSize({width,height})
  await p.tap('#apex')
  await p.selectOption('#method','triple')
  assert.equal(await p.locator('#move').textContent(),'Held model')
  assert.equal(await p.evaluate(()=>alpine.cinema.state.ticks),2944)
  await p.screenshot({path:'proof/freeze-'+width+'.jpg'})
 }
 await p.selectOption('#rate','1')
 await p.selectOption('#lens','chase')
 for(const id of ['base','volume','triple']){
  await p.selectOption('#method',id)
  const result=await p.evaluate(async()=>{
   const c=alpine.cinema
   c.seek(2804);c.play(true)
   const times=[],active=[],tick=[]
   while(c.state.ticks<3112){
    times.push(await new Promise(requestAnimationFrame))
    tick.push(c.state.ticks)
    if(document.querySelector('#move').textContent==='Held model')active.push(c.state.ticks)
   }
   c.play(false)
   return {tick,active,times}
  })
  assert.equal(!!result.active.length,id==='triple')
  assert(result.active.every(t=>t>=2916&&t<=2970))
  assert(result.tick.every((t,i)=>i===0||t>=result.tick[i-1]))
  samples.push({id,...result})
 }
 await p.tap('#closeCut');await p.tap('#gates')
 await p.waitForFunction(()=>alpine.inspect().state.ticks>24)
 assert(!await p.evaluate(()=>alpine.inspect().seen.activePose))
 assert.deepEqual(errors,[])
 writeFileSync('proof/continuous.json',JSON.stringify({samples,errors,liveRestored:true}))
 console.log(samples.map(x=>[x.id,x.tick.length,x.active.length]))
}finally{await b.close()}
