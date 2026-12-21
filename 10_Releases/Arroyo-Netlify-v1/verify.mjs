import {chromium} from '../../04_Engines/RenderForge/Photo/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const deploy=JSON.parse(fs.readFileSync('deploy.json'))
const res=await fetch(deploy.url+'/')
assert.equal(res.status,200)
const raw=Buffer.from(await res.arrayBuffer())
const clean=raw.toString().replace(/\n<!-- This site is hosted on Netlify[^]*?-->/,'').replace(/<script async src="\/\.netlify\/scripts\/hud[^>]*><\/script>\n?$/,'')
assert.equal(clean.trimEnd()===fs.readFileSync('public/index.html','utf8').trimEnd(),true)
console.log('Application matches after excluding Netlify hosting markup')
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>console.log(e.message.slice(0,340)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
p.on('requestfailed',r=>console.log('failed',r.url().slice(0,90)))

p.on('pageerror',e=>errors.push(e.message))
const response=await p.goto(deploy.url+'/',{timeout:35000,waitUntil:'domcontentloaded'})
assert.equal(response.status(),200)
console.log('loaded',await p.evaluate(()=>document.body.innerText.slice(0,250)))
await p.waitForFunction(()=>!!window.rf?.gl,null,{timeout:20000})
console.log('ready')
const layouts=[]
const check=async (ids)=>{
 await p.waitForTimeout(300)
 for(const id of ids){
  await p.locator('#'+id).click({trial:true,timeout:3000})
  const rect=await p.locator('#'+id).boundingBox()
  assert(rect.y+rect.height<=p.viewportSize().height-64.0)
  assert(rect.x>=0 && rect.x+rect.width<=p.viewportSize().width)
 }
}
await check(['guide','enter'])
await p.locator('#guide').click({timeout:8000})
await p.waitForFunction(()=>document.body.dataset.mode==='guided'&&Number(document.getElementById('progress').value)>1)
for(const [width,height] of [[1280,720],[390,844],[844,390],[360,740]]){
 await p.setViewportSize({width,height})
 await check(['leave','exit','pause'])
 layouts.push({width,height})
 console.log('Controls reachable',width,height)
}
await p.locator('#leave').click({timeout:4000})
await p.waitForFunction(()=>document.body.dataset.mode==='walk')
const z=await p.evaluate(()=>rf.cam.position.z)
await p.keyboard.down('w')
await p.waitForFunction(z=>Math.abs(rf.cam.position.z-z)>.08,z,{timeout:4000})
await p.keyboard.up('w')
await p.locator('#exit').click({timeout:4000})
await check(['enter','guide'])
await p.locator('#enter').click()
await p.waitForFunction(()=>document.body.dataset.mode==='walk')
const gl=await p.evaluate(()=>rf.gl.getContext().getError())
assert.equal(gl,0);assert.deepEqual(errors,[])
const result={time:new Date().toISOString(),url:p.url(),chrome:browser.version(),status:response.status(),bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex'),matchedWithoutHostingMarkup:true,layouts,tourAdvanced:true,freeWalkMovement:true,gl,errors}
console.log(result)
fs.writeFileSync('verified.json',JSON.stringify(result,null,2))
}finally{await browser.close()}
