// Same recorded lap, no motion retargeting or alternative render assets.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),fps=30
const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','pipe:0','-c:v','libx264','-threads','3','-crf','18','-preset','fast','-maxrate','4800k','-bufsize','5900k','-pix_fmt','yuv420p','../local/rush.mp4'],{stdio:['pipe','ignore','inherit']})
const result=once(ff,'close'),clips=[],ticks=[],errors=[]
try{
 const page=await b.newPage({viewport:{width:1280,height:720},offline:true})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await page.waitForFunction(()=>window.alpine)
 await page.click('#cinemaDemo')
 const events=await page.evaluate(()=>{alpine.cinema.play(false);return alpine.cinema.events})
 const takeoff=events.find(e=>e.name==='JumpStarted'&&e.lip===2).tick
 const landing=events.find(e=>e.name==='LandingCompleted'&&e.lip===2)
 assert(landing.turns===2&&landing.grabName==='Weddle')
 for(const [lens,start,end,step] of [
  ['reveal',1860,2112,4],['duel',2112,2472,4],['low',2472,2692,4],
  ['chase',2692,3184,4],['aerial',takeoff-56,landing.tick+57,2],
  ['hero',takeoff-84,takeoff+52,2],['hero',takeoff+52,takeoff+154,1],
  ['hero',takeoff+154,landing.tick+86,2],['chase',landing.tick+86,3450,4],
  ['aerial',3640,3910,2],['chase',3910,3990,4]]){
  const clip={lens,start,end,step,frame:ticks.length,max:0}
  for(let t=start;t<end;t+=step){
   const tick=Math.min(3932,t)
   const {bounds,src}=await page.evaluate(([tick,lens])=>{
     const {shot,q}=alpine.cinema.seek(tick,lens)
     if(tick!==q.ticks)throw Error('record diverged')
     return {bounds:shot.bounds,src:document.querySelector('canvas').toDataURL('image/jpeg',.945)}
   },[tick,lens])
   clip.max=Math.max(clip.max,...bounds.map(Math.abs))
   assert(clip.max<1)
   if(!ff.stdin.write(Buffer.from(src.split(',')[1],'base64')))await once(ff.stdin,'drain')
   ticks.push(tick)
  }
  clips.push(clip);console.log(clip.lens,ticks.length,clip.max)
 }
 const pcm=await page.evaluate(([ticks,fps])=>alpine.cinema.print(ticks,fps),[ticks,fps])
 writeFileSync('../local/score.pcm',Buffer.from(pcm,'base64'))
 assert.deepEqual(errors,[])
 writeFileSync('proof/cut.json',JSON.stringify({fps,clips,events,frames:ticks.length,errors},null,2))
}finally{ff.stdin.end();await b.close()}
assert.equal((await result)[0],0)
execFileSync('ffmpeg',['-y','-loglevel','error','-i','../local/rush.mp4','-f','s16le','-ar','48000','-ac','1','-i','../local/score.pcm','-c:v','copy','-c:a','aac','-b:a','144k','-movflags','+faststart','../proof/ALPINE-Cinema.mp4'])
