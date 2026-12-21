import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {start,tick,reversal} from '../src/state.js'
import assert from 'node:assert/strict'
const chrome=await chromium.launch({channel:'chrome'}),p=await chrome.newPage({viewport:{width:1280,height:720},offline:true})
const log={samples:{},renders:{},errors:[],lifecycle:[]},q=start()
let landed=0
for(let i=0;i<1440;i++){
 tick(q,{steer:reversal(Math.min(9.95,i/120)),tuck:i>=1120&&i<1260,brake:i>=1290,jump:i>=515&&i<540},e=>{if(e.name==='LandingCompleted')landed=e.tick})
 const name=({105:'glide',385:'left',543:'crouch',558:'spring',610:'air',652:'reach',875:'right',1195:'tuck',1400:'brake'})[q.ticks]||(landed&&q.ticks===landed+14?'land':'')
 if(name)log.samples[name]={...q}
}
assert(log.samples.air.height>.8&&log.samples.land.impact>0)
p.on('pageerror',e=>log.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
try{
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.screenshot({path:'proof/start.png'})
 for(const v of 'ABCD'){
  await p.selectOption('#variant',v)
  await p.waitForFunction(()=>!document.getElementById('variant').disabled)
  await p.evaluate(()=>{document.querySelector('#menu').hidden=true})
  for(const [k,q] of Object.entries({...log.samples,warm:log.samples.glide})){
   const z=await p.evaluate(([q,w])=>{
    const box=document.querySelector('#warm');box.checked=w;box.dispatchEvent(new Event('change'))
    return alpine.sample(q)
   },[q,k==='warm'])
   log.renders[v+'-'+k]=z
   assert(z.bounds.every(x=>Math.abs(x)<1)&&z.shadow===!q.height)
   await p.screenshot({path:'proof/'+v+'-'+k+'.png'})
  }
  await p.evaluate(()=>{document.querySelector('#menu').hidden=false})
 }
 await p.evaluate(()=>{const b=document.querySelector('#warm');b.checked=false;b.dispatchEvent(new Event('change'))})
 await p.click('#inspect')
 for(const part of await p.locator('#part option').allTextContents()){
  if(part==='Whole rider')continue
  await p.selectOption('#part',part)
  await p.screenshot({path:'proof/part-'+part+'.png'})
 }
 await p.selectOption('#part','')
 await p.click('#deck');await p.screenshot({path:'proof/deck.png'})
 await p.click('#exitStudio')
 for(let i=0;i<4;i++){
  await p.evaluate(()=>alpine.lifecycle())
  const z=await p.evaluate(()=>({canvases:document.querySelectorAll('canvas').length,loadMs:window.loadMs,seen:alpine.inspect().seen}))
  assert.equal(z.canvases,1);log.lifecycle.push(z)
 }
 assert.deepEqual(log.errors,[])
 console.log('matched states',Object.keys(log.renders).length)
}finally{writeFileSync('proof/comparison.json',JSON.stringify(log,null,2));await chrome.close()}
