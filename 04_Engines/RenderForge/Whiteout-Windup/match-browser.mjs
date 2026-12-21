import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export async function run(fn,w=1280,h=720,touch=false){
 const browser=await chromium.launch({channel:'chrome'}),errors=[]
 try{
 const p=await browser.newPage({offline:true,viewport:{width:w,height:h},hasTouch:touch,isMobile:touch})
 p.on('pageerror',e=>{console.log(e.message.slice(0,550));errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,400))})
 const t=Date.now()
 await p.goto(pathToFileURL(resolve('.tmp/Ridge.html')).href)
 await p.waitForFunction(()=>!!window.rf,null,{timeout:14000})
 await fn(p,{chrome:browser.version(),startup:Date.now()-t,w,h})
 if(errors.length)throw Error('browser errors')
 }finally{await browser.close()}
}
