import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {drive} from './drive.mjs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1080,height:608},offline:true})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.evaluate(()=>{document.querySelector('#menu').hidden=true})
 const samples=[]
 drive(q=>samples.push({...q}))
 for(const m of [50,59,62,66,70,73,75,78,83,92,157,182,199,260,315,326,380,418,445,458]){
   const i=samples.findIndex(q=>q.s>=m)
   const q=samples[i],r=await p.evaluate(([q,steps])=>alpine.sample(q,steps),[q,samples.slice(i-98,i+1)])
   console.log(m,q.phase,q.height.toFixed(1),q.grab.toFixed(2),r.station.toFixed(2),r.bounds.map(x=>x.toFixed(2)).join('/'))
   await p.screenshot({path:'../local/f'+m+'.jpg',quality:95})
 }
}finally{await b.close()}
