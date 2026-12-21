// Capture a clean, deterministic replay of the three assisted grabs. The player
// inputs use drive.mjs, the same course test as park.mjs. Render every other tick.
import {chromium} from 'playwright-core'
import {drive} from './drive.mjs'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const states=[],{events}=drive(q=>states.push({...q}))
const landings=events.filter(e=>e.name==='LandingCompleted'&&e.grab)
const b=await chromium.launch({channel:'chrome'})
const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','24','-i','pipe:0','-vf','crop=760:546:260:146','-c:v','libx264','-threads','3','-crf','19','-preset','fast','-maxrate','2300k','-bufsize','4000k','-pix_fmt','yuv420p','-movflags','+faststart','../proof/Grabs.mp4'],{stdio:['pipe','ignore','inherit']})
const result=once(ff,'close'),clips=[]
try{
 const page=await b.newPage({viewport:{width:1280,height:720},offline:true})
 await page.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await page.waitForFunction(()=>window.alpine)
 await page.evaluate(()=>document.querySelector('#menu').hidden=true)
 let prev=-1,n=0
 for(const e of landings){
  const start=events.find(x=>x.lip===e.lip&&x.name==='JumpPreparation').tick-15
  const clip={name:e.grabName,spin:e.turns,firstFrame:n,fromTick:start}
  for(let i=start-1;i<e.tick+45;i+=2){
   const frame=await page.evaluate(steps=>{
    alpine.sample(steps.at(-1),steps)
    return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
   },states.slice(prev+1,i+1))
   const data=Buffer.from(frame,'base64')
   assert(data.length>20000)
   if(!ff.stdin.write(data))await once(ff.stdin,'drain')
   prev=i;n++
  }
  clips.push({...clip,lastFrame:n-1,toTick:prev+1})
 }
 console.log(clips)
 writeFileSync('proof/grabs.json',JSON.stringify(clips,null,2))
}finally{
 ff.stdin.end();await b.close();assert.equal((await result)[0],0)
}
