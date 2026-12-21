// Direct, continuous browser recording. Pipe the compositor stream to ffmpeg with no still assets.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const chrome=await chromium.launch({channel:'chrome'})
const fps=30
const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','pipe:0','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../local/ride.mp4'],{stdio:['pipe','ignore','inherit']})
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
 await p.click('#free')
 await p.waitForFunction(()=>alpine.inspect().state.ticks>=178)
 await p.keyboard.press('Space')
 await p.waitForFunction(()=>alpine.inspect().state.ticks>=422)
 await p.keyboard.down('ArrowLeft')
 await p.waitForTimeout(810)
 await p.keyboard.up('ArrowLeft')
 await p.keyboard.down('ArrowRight')
 await p.waitForTimeout(540)
 await p.keyboard.press('Space')
 await p.waitForTimeout(320)
 await p.keyboard.up('ArrowRight')
 await p.waitForTimeout(1520)
 const movement=await p.evaluate(()=>({latencies:alpine.times().latencies,inspection:alpine.inspect()}))
 await p.keyboard.press('Escape')
 await p.waitForTimeout(720);await p.click('#gates')
 // Automated steering uses the public input surface. It reads the actual run and never overwrites state.
 await p.evaluate(()=>{
  let current,changes=0,j=0
  window.runLog=[]
  function drive(){
   const {state:q,active}=alpine.inspect()
   if(q.s>[14,226,423][j]){
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}))
    runLog.push([q.ticks,q.x,q.s,'Space']);j++
   }
   const g=[0,-5,4,-4,4,6,-2,-6,3,0][q.gate]||0
   const err=g-q.x-q.heading*q.v*.36
   const next=!active||Math.abs(err)<.6?null:err<0?'ArrowLeft':'ArrowRight'
   if(next!==current){
    if(current)window.dispatchEvent(new KeyboardEvent('keyup',{code:current}))
    if(next)window.dispatchEvent(new KeyboardEvent('keydown',{code:next}))
    current=next;changes++
    runLog.push([q.ticks,q.x,q.s,next])
   }
   if(active)requestAnimationFrame(drive)
  }
  drive()
 })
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
  movement,finishState},null,2))
 console.log({score:finishState.inspection.state.score,frames,received})
 assert.equal(finishState.inspection.state.score,10)
 assert(movement.inspection.events.some(e=>e.name==='LandingCompleted'))
}finally{
 ff.stdin.end();await chrome.close()
 assert.equal((await finish)[0],0)
 const {readFileSync}=await import('node:fs')
 execFileSync('ffmpeg',['-v','error','-y','-i','../local/ride.mp4','-itsoffset',readFileSync('../local/audio.txt','utf8'),'-i','../local/snow.webm','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','proof/Movement.mp4'])
 writeFileSync('proof/video.json',execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration','-of','json','proof/Movement.mp4']))
}
