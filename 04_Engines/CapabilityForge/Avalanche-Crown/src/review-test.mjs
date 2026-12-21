import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1100,height:930},offline:true})
 await p.goto(pathToFileURL(process.cwd()+'/Review.html').href)
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.duration>0))
 await p.screenshot({path:'proof/review.jpg'})
 const times=await p.evaluate(()=>[movie.duration,compare.duration])
 await p.click('[data-title="Crown-Drop"]')
 await p.waitForFunction(()=>movie.currentTime>.1&&movie.duration<60)
 times.push(await p.evaluate(()=>movie.duration))
 const layout=[]
 for(const [width,height] of [[390,844],[844,390],[1100,930]]){
  await p.setViewportSize({width,height})
  layout.push(await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]))
 }
 assert(layout.every(([w,x])=>w>=x))
 fs.writeFileSync('proof/review.json',JSON.stringify({times,layout},null,2))
}finally{await b.close()}
