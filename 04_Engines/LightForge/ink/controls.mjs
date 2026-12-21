import {chromium} from '../../WorldForge/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({offline:true,viewport:{width:1120,height:700}})
await p.addInitScript(()=>{window.requestAnimationFrame=cb=>window.draw=cb})
await p.goto('file://'+process.cwd()+'/dist/Ultra.html')
await p.waitForFunction(()=>window.artReady,null,{polling:80})
await p.locator('summary').click()
const results=await p.evaluate(()=>{
 const g=document.querySelector('canvas').getContext('webgl2')
 function pixels(t=100){draw(t);let a=new Uint8Array(1120*700*4);g.readPixels(0,0,1120,700,g.RGBA,g.UNSIGNED_BYTE,a);return a}
 const base=pixels()
 const diff=a=>a.reduce((s,v,i)=>s+(v!==base[i]),0)
 const measured={repeat:diff(pixels()),time:diff(pixels(2500))}
 for(let el of document.querySelectorAll('input')){
 let saved=el.value;el.value=0;measured[el.parentNode.textContent]=diff(pixels());el.value=saved
 }
 return measured
})
console.log(results)
fs.writeFileSync('evidence/controls.json',JSON.stringify(results,null,2))
assert(results.repeat===0&&Object.values(results).slice(1).every(n=>n>0))
}finally{await browser.close()}
