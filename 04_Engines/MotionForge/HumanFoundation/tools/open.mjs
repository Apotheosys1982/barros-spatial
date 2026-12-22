import {chromium} from '../../../WorldForge/node_modules/playwright-core/index.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export async function open(run,mobile=false,file='HumanFoundationLab.html'){
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1120,height:700},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,offline:true})
 const errors=[]
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{console.log('error',e.message.slice(-400));errors.push(e.message.slice(-180))})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-350));errors.push(m.text().slice(-150))}})
 await p.goto(pathToFileURL(resolve(file)).href)
 await p.waitForFunction(()=>!!window.foundation)
 await run(p,errors,b.version())
 if(errors.length)throw Error('Runtime errors')
 }finally{await b.close()}
}
