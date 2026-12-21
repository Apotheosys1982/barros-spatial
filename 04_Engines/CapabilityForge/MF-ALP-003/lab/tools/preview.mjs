import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {start,tick,reversal} from '../src/state.js'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1080,height:608},offline:true})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.evaluate(()=>{document.querySelector('#menu').hidden=true})
 const q=start()
 for(let i=0;i<3500;i++){
  tick(q,{steer:reversal(Math.min(9.95,i/120)),jump:i===515})
  if([110,380,543,558,609,651,875,1490,2040,2650,3350].includes(i)){
   await p.evaluate(q=>alpine.sample(q),q)
   await p.screenshot({path:'../local/p'+i+'.png'})
  }
 }
}finally{await b.close()}
