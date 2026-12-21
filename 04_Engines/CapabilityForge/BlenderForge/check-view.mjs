import {browser} from './bridge.mjs'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await browser('',async p=>{
 let errors=[],tabs=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 await p.goto(pathToFileURL('BlenderForge.html').href)
 p.setDefaultTimeout(5500)
 for(const id of ['cat','sofa','quilt','house']){
  await p.locator('[data-key='+id+']').click()
  for(const mode of await p.locator('option').evaluateAll(o=>o.map(x=>x.value))){
   if(mode!=='base')await p.selectOption('select',mode)
   await p.waitForFunction(k=>document.body.dataset.ready===k,id+'-'+mode)
   await p.waitForTimeout(160)
   await p.screenshot({path:'proof/review-'+id+'-'+mode+'.jpg',fullPage:true})
   tabs.push(id+'-'+mode)
  }
 }
 await p.setViewportSize({width:390,height:844})
 await p.locator('[data-key=cat]').click()
 await p.waitForFunction(()=>document.body.dataset.ready==='cat-base')
 await p.locator('#motion').click();await p.locator('#plus').click();await p.locator('#reset').click()
 await p.waitForTimeout(140)
 await p.screenshot({path:'proof/mobile.jpg',fullPage:true})
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 assert.equal(tabs.length,7);assert(!errors.length)
 fs.writeFileSync('proof/viewer.json',JSON.stringify({tabs,errors}))
})
