import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {resolve} from 'node:path'
const b=await chromium.launch({channel:'chrome',headless:false,args:['--window-size=1280,920']})
const data=[]
try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 for(const name of ['blank',...process.argv.slice(2)]){
 if(name!=='blank'){
 await p.goto('file://'+resolve('../'+name+'/dist/index.html')+'?quickplay=1')
 await p.waitForFunction(()=>window.worldShell?.stats().calls)}
 await p.waitForTimeout(750)
 data.push({name,browser:b.version(),...await p.evaluate(async()=>{
 let dt=[],t=await new Promise(requestAnimationFrame),end=t+3200
 while(t<end){let n=await new Promise(requestAnimationFrame);dt.push(n-t);t=n}
 return {visible:document.visibilityState,focus:document.hasFocus(),dt,fps:dt.length*1e3/dt.reduce((x,y)=>x+y),game:window.worldShell?.stats()}
 })})
 console.log(name,data.at(-1).fps)
 }
 fs.writeFileSync('evidence/window-'+process.argv.at(-1)+'.json',JSON.stringify(data))
}finally{await b.close()}
