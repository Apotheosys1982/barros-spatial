import {test} from './chrome.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
import path from 'node:path'
const report={host:'Apple A18 Pro 8 GB · Chrome headless · 844 × 390 at 1x · offline desktop resources',runs:[],samples:[],frames:[],bins:{}}
process.env.APP=path.relative(process.cwd(),process.env.HOME+'/Desktop/ALPINE Avalanche Crown.app/Contents/Resources/index.html')
const snap=()=>execFileSync('sh',['-c','date -u; pmset -g batt; pmset -g therm; sysctl vm.swapusage; memory_pressure | tail -1'],{encoding:'utf8',timeout:5000})
const stats=l=>{let ms=l.reduce((a,b)=>a+b,0),s=l.slice().sort((a,b)=>a-b);return {frames:l.length,seconds:ms/1000,fps:l.length*1000/ms,p50:s[Math.floor(.5*s.length)],p95:s[Math.floor(.95*s.length)],p99:s[Math.floor(.99*s.length)],worst:s.at(-1)}}
const save=()=>fs.writeFileSync('proof/sustained.json',JSON.stringify({...report,frames:stats(report.frames),bins:Object.fromEntries(Object.entries(report.bins).map(([k,l])=>[k,stats(l)]))},null,2))
report.before=snap()
await test(async p=>{
 p.setDefaultTimeout(8000)
 report.agent=await p.evaluate(()=>navigator.userAgent)
 await p.click('#confirm');await p.selectOption('#paceMode','expert')
 await p.evaluate(()=>{window.data=[];let last;const f=t=>{
  if(last!==undefined){
   const c=alpine.cinema,q=c.active?c.state:alpine.inspect().state
   data.push([t-last,!q?'menu':q.after?q.wall>.1?'powder':'deceleration':q.height&&q.rampId===9?'drop':q.segment])
  }
  last=t;requestAnimationFrame(f)
 };requestAnimationFrame(f)})
 const start=performance.now()
 let laps=0,next=0
 while(performance.now()-start<900000){
  const stamp=performance.now()
  const id=laps%3===0?'reversal':'duelFilm'
  await p.click('#'+id)
  while(performance.now()-start<900000&&!(await p.isVisible('#finishScreen'))){
   await p.waitForTimeout(1100)
   const {frames,s,t,heap}=await p.evaluate(()=>{const q=alpine.cinema.active?alpine.cinema.state:alpine.inspect().state;return {frames:data.splice(0),s:q.s,t:q.ticks,heap:performance.memory?.usedJSHeapSize}})
   for(const [ms,k] of frames){report.frames.push(ms);(report.bins[k]??=[]).push(ms)}
   if(performance.now()-start>=next){
    next+=30000
    const sample={elapsed:(performance.now()-start)/1000,id,s,t,heap,system:snap()}
    report.samples.push(sample);console.log(sample.elapsed,id,s,stats(report.frames).fps);save()
   }
   if(performance.now()-stamp>240000)throw Error('stalled')
  }
  if(await p.isVisible('#finishScreen')){
   report.runs.push({id,time:(performance.now()-stamp)/1000,summary:await p.innerText('#finishScreen')})
   assert.match(report.runs.at(-1).summary,/complete/i)
   await p.click('#finishMenu');laps++
  }
 }
 report.elapsed=(performance.now()-start)/1000;report.after=snap();save()
 console.log(report.elapsed,laps,stats(report.frames))
},844,390)
