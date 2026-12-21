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
await p.locator('#guide').click({timeout:8000})
await p.waitForFunction(()=>document.body.dataset.mode==='guided'&&Number(document.getElementById('progress').value)>1)
for(const [width,height] of [[1280,720],[390,844],[844,390],[360,740]]){
await p.setViewportSize({width,height})
await p.waitForTimeout(440)
console.log(width,await p.evaluate(()=>['#nl-badge-frame','#hud .row','#leave','#exit','#hud section'].map(k=>{const b=document.querySelector(k)?.getBoundingClientRect();return b&&[b.x,b.y,b.width,b.height].map(Math.round)})))
}
}finally{await browser.close()}
