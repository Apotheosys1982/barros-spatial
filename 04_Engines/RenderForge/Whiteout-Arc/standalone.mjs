import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const url=process.argv[2]||pathToFileURL(process.cwd()+'/WHITEOUT.html').href
const b=await chromium.launch({channel:'chrome'})
try {
for(const installed of [false,true]){
const p=await b.newPage({viewport:{width:812,height:375},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1'})
await p.addInitScript(installed=>{
 Object.defineProperty(navigator,'standalone',{value:installed})
 Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined})
 Object.defineProperty(Element.prototype,'webkitRequestFullscreen',{value:undefined})
},installed)
await p.goto(url,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.rf!==undefined)
if(await p.isVisible('#play'))await p.tap('#play');await p.waitForTimeout(900)
let k=installed?'standalone':'install'
await p.screenshot({path:'proof/'+k+'.jpg',quality:93})
const q=await p.evaluate(()=>({mode:rf.state().mode,top:document.elementFromPoint(innerWidth-85,innerHeight-26).tagName,guide:!document.getElementById('install').hidden}))
console.log(k,q)
assert.equal(q.mode,installed?'play':'home')
assert.equal(q.guide,!installed);if(installed)assert.equal(q.top,'CANVAS')
await p.close()
}
}finally{await b.close()}
