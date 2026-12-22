import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const report=[]
try{
for(const mode of ['gates','versus','duelFilm']){
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3,offline:true})
p.on('pageerror',e=>console.log(e.message))
await p.goto(pathToFileURL(process.cwd()+'/'+process.argv[2]+'/web/index.html').href)
await p.waitForFunction(()=>window.alpine)
await p.tap('#confirm');await p.selectOption('#paceMode','expert')
await p.waitForTimeout(2250)
const data=await p.evaluate(async mode=>{
const start=performance.now()
document.getElementById(mode).click()
const click=performance.now()-start,intervals=[]
let last=start
for(let i=0;i<53;i++)await new Promise(resolve=>requestAnimationFrame(()=>{const now=performance.now();intervals.push(Math.round(now-last));last=now;resolve()}))
const times=alpine.times(),sorted=intervals.slice(1).sort((a,b)=>a-b)
return {mode,clickMs:Math.round(click),first:intervals[0],p95:sorted[49],max:sorted.at(-1),over50:sorted.filter(t=>t>50).length,first10:intervals.slice(0,10),warm:times.warm}
},mode)
console.log(JSON.stringify(data));report.push(data)
await p.close()
}
fs.writeFileSync('proof/start-'+process.argv[3]+'.json',JSON.stringify(report,null,2))
}finally{await b.close()}
