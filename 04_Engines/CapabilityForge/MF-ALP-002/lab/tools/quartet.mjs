// Matched off-line playback capture, fixed rate. Each frame is drawn by the game at the same simulation tick.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
import {spawn,execFileSync} from 'node:child_process'
import {start,tick,reversal} from '../src/state.js'
import assert from 'node:assert/strict'
const q=start(),frames=[],events=[]
for(let i=0;i<1440;i++){
 tick(q,{steer:reversal(Math.min(9.95,i/120)),jump:i>=515&&i<540,tuck:i>=1120&&i<1260,brake:i>=1290},e=>events.push(e))
 if(i%4===3)frames.push({...q})
}
const app=await chromium.launch({channel:'chrome'}),p=await app.newPage({viewport:{width:768,height:432},offline:true}),files=[],log={events,frames:frames.length,rate:30,errors:[],parts:[]}
p.on('pageerror',e=>log.errors.push(e.message))
try{
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 for(const v of 'ABCD'){
  await p.selectOption('#variant',v);await p.waitForFunction(()=>!document.getElementById('variant').disabled)
  const dest='../local/'+v+'-matched.mp4'
  const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',dest],{stdio:['pipe','ignore','inherit']})
  const done=once(ff,'close')
  try{
   for(const frame of frames){
    const shot=await p.evaluate(q=>{
     alpine.sample(q)
     return document.querySelector('canvas').toDataURL('image/jpeg',.965).split(',')[1]
    },frame)
    if(!ff.stdin.write(Buffer.from(shot,'base64')))await once(ff.stdin,'drain')
   }
  }finally{ff.stdin.end();assert.equal((await done)[0],0)}
  log.parts.push([v,(await p.evaluate(()=>alpine.inspect().seen.triangles))])
  files.push('-i',dest)
  console.log(v,frames.length)
 }
}finally{await app.close()}
assert.deepEqual(log.errors,[])
const out='proof/Four-riders.mp4'
execFileSync('ffmpeg',['-v','error','-y',...files,'-filter_complex','[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bottom];[top][bottom]vstack=inputs=2[v]','-map','[v]','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out])
log.probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration','-of','json',out]))
assert.equal(Number(log.probe.streams[0].nb_frames),360)
writeFileSync('proof/quartet.json',JSON.stringify(log,null,2))
