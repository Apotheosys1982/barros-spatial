import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:1200,height:720}})
 p.on('pageerror',e=>console.log(e.message))
 await p.goto('file://'+resolve('dist/index.html'))
 await p.click('#title-tour')
 const data=await p.evaluate(()=>{
  const {director:d,bounce:b}=worldShell.recreation
  const samples=[],max={},timers={},wet={},prev={},mix={},events={}
  let simultaneous=0
  for(let f=0;f<22500;f++){
    const dt=.08;b.step(dt);d.tick(dt,null)
    d.behind().update(dt)
    simultaneous=Math.max(simultaneous,b.size)
    for(const a of d.profiles){
      const sign=a.phase+'/'+a.goal+'/'+a.room
      timers[a.id]=sign===prev[a.id]?(timers[a.id]||0)+dt:0
      prev[a.id]=sign
      const key=a.id+'/'+sign
      max[key]=Math.max(max[key]||0,timers[a.id])
      wet[a.id]=(a.swimming?(wet[a.id]||0)+dt:0)
      mix[a.id]=Math.max(wet[a.id],mix[a.id]||0)
      if(a.pos.some(x=>!Number.isFinite(x)))throw Error('invalid '+a.id)
      if(a.shake===0&&f%20===0&&a.room<0&&a.phase!=='family')events[a.id]=a.pos
    }
    if(f%125===0)samples.push(d.snapshot().actors)
  }
  return {max,mix,simultaneous,events,summary:d.snapshot(),samples,indoor:d.behind().sports.stats()}
 })
 console.log(data.summary.counts,data.summary.water,data.simultaneous,Object.entries(data.max).filter(([k,v])=>!k.includes('/family/')&&v>35))
 fs.writeFileSync('evidence/soak.json',JSON.stringify(data))
}finally{await b.close()}
