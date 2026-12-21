import {chromium} from '../WorldForge/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(let id of ['Fidelity','Micro']){
let page=await browser.newPage({viewport:{width:1120,height:700},offline:true})
page.on('pageerror',console.log);page.on('console',m=>console.log(m.text().slice(0,250)))
await page.goto('file://'+process.cwd()+'/dist/'+id+'.html')
await page.waitForFunction(()=>window.lf,null,{timeout:3000})
console.log(await page.evaluate(()=>lf))
await page.screenshot({path:'qa/'+id+'.png'})
}
}finally{await browser.close()}
