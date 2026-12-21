import {steer} from './racer.mjs'
// Direct, continuous browser recording. Pipe the compositor stream to ffmpeg with no still assets.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const chrome=await chromium.launch({channel:'chrome'})
const fps=60
const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','pipe:0','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','../local/ride.mp4'],{stdio:['pipe','ignore','inherit']})
const finish=once(ff,'close')
let frames=0,received=0,first,prior,clock
try{
 const p=await chrome.newPage({viewport:{width:1280,height:720},offline:true})
 // Tap the game's own final Web Audio bus. Never sample a microphone or system output.
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){
   if(target===this.context.destination){
    if(!window.streamOut){
     window.streamOut=this.context.createMediaStreamDestination()
     const rec=new MediaRecorder(streamOut.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[]
     rec.ondataavailable=e=>chunks.push(e.data)
     window.stopSound=()=>new Promise(done=>{
      rec.onstop=async()=>done(Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())))
      rec.stop()
     })
     window.soundStart=Date.now()/1000
     rec.start()
    }
    connect.call(this,streamOut)
   }
   return connect.call(this,target,...args)
  }
 })
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.screenshot({path:'proof/menu.jpg'})
 await p.click('#gates')
 await steer(p)
 await p.waitForFunction(()=>alpine.inspect().state.complete,null,{timeout:55000})
 const best=await p.evaluate(()=>alpine.inspect())
 console.log('first run',best.state.score,best.state.ticks)
 await p.reload()
 await p.waitForFunction(()=>window.alpine)
 await p.waitForTimeout(300)
 await p.screenshot({path:'proof/return.jpg'})
 const c=await p.context().newCDPSession(p)
 c.on('Page.screencastFrame',e=>{
  c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
  received++
  const now=e.metadata.timestamp
  first??=now
  const elapsed=Math.round((now-first)*fps)
  while(prior&&frames<elapsed){ff.stdin.write(prior);frames++}
  prior=Buffer.from(e.data,'base64');clock=now
 })
 await c.send('Page.startScreencast',{format:'jpeg',quality:89,everyNthFrame:1,maxWidth:1280,maxHeight:720})
 await p.waitForTimeout(450)
 await p.click('#gates')
 await steer(p,1)
 const series=[]
 for(const m of [12,44,72,116,164,210,257,320,370,433]){
  await p.waitForFunction(m=>alpine.inspect().state.s>=m,m)
  series.push(await p.evaluate(()=>{const {state,ghost,seen}=alpine.inspect();return {state,ghost,seen}}))
 }
 writeFileSync('proof/race.json',JSON.stringify({best,series,errors},null,2))
 console.log('errors',errors)
 await p.waitForFunction(()=>window.alpine.inspect().state.complete,null,{timeout:65000})
 const finishState=await p.evaluate(()=>({latencies:alpine.times().latencies,inspection:alpine.inspect(),keys:runLog}))
 await p.waitForTimeout(1400)
 await c.send('Page.stopScreencast')
 const off=await p.evaluate(()=>window.soundStart)-first
 writeFileSync('../local/snow.webm',Buffer.from(await p.evaluate(()=>window.stopSound())))
 writeFileSync('../local/audio.txt',String(Math.max(0,off)))
 for(let i=0;i<fps;i++){ff.stdin.write(prior);frames++}
 writeFileSync('proof/inputs.json',JSON.stringify({fps,frames,received,seconds:clock-first,
  timing:'Rows are input receipt to end of logical updates and end of draw on main thread in ms. Latest pending input per observed step, during recording. No physical display measurement.',
  finishState},null,2))
 console.log({score:finishState.inspection.state.score,frames,received})
 assert.equal(finishState.inspection.state.score,15)
 assert.equal(best.state.score,15)
 assert(finishState.inspection.state.ticks<best.state.ticks)
 assert(series.some(s=>s.seen.ghostVisible&&s.ghost.s>s.state.s+3))
 assert(series.some(s=>s.ghost.s<s.state.s-3))
 assert.deepEqual(errors,[])
 const landings=finishState.inspection.events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0)
 assert.equal(landings.length,4)
 assert(landings[2].grab&&landings[2].turns===2)
 assert.deepEqual(landings.map(e=>e.grabName),["Weddle","","Weddle","Indy"])
}finally{
 ff.stdin.end();await chrome.close()
 assert.equal((await finish)[0],0)
 const {readFileSync}=await import('node:fs')
 execFileSync('ffmpeg',['-v','error','-y','-i','../local/ride.mp4','-itsoffset',readFileSync('../local/audio.txt','utf8'),'-i','../local/snow.webm','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','proof/Movement.mp4'])
 writeFileSync('proof/video.json',execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration','-of','json','proof/Movement.mp4']))
}
