import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
export async function record(p,name,music=false){
 const c=await p.context().newCDPSession(p)
 const dest='evidence/'+name, fps=20
 let latest,frames=0,raw=0,clock,epoch,stop=false
 if(music)await p.evaluate(()=>{
  const orig=AudioNode.prototype.connect
  window.chunks=[]
  AudioNode.prototype.connect=function(to,...args){
   let same=orig.call(this,to,...args)
   if(to===this.context.destination&&!window.rec){
    const bus=this.context.createMediaStreamDestination();orig.call(this,bus)
    window.rec=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus'})
    rec.ondataavailable=e=>chunks.push(e.data)
    window.audioStart=Date.now();rec.start()
   }
   return same
  }
 })
 const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',dest+(music?'.silent':'')+'.mp4'],{stdio:['pipe','ignore','inherit']})
 function flush(){
  if(!latest||stop)return
  while(frames<Math.round((Date.now()-epoch)*fps/1000)&&video.stdin.writableLength<12000000){
   video.stdin.write(latest);frames++
  }
 }
 c.on('Page.screencastFrame',v=>{
  c.send('Page.screencastFrameAck',{sessionId:v.sessionId}).catch(()=>{})
  if(!latest)epoch=Date.now()
  flush();latest=Buffer.from(v.data,'base64');raw++
 })
 await c.send('Page.startScreencast',{format:'jpeg',quality:89,maxWidth:1280,maxHeight:720,everyNthFrame:2})
 clock=setInterval(flush,40)
 return async()=>{
  await c.send('Page.stopScreencast');clearInterval(clock);flush();stop=true
  let closed=once(video,'close');video.stdin.end();let [code]=await closed
  if(code)throw Error('video encoder '+code)
  if(music){
   const [start,u]=await p.evaluate(async()=>{
    await new Promise(r=>{rec.onstop=r;rec.stop()})
    return [audioStart,await new Promise(r=>{let reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(new Blob(chunks))})]
   })
   fs.writeFileSync(dest+'.webm',Buffer.from(u.split(',')[1],'base64'))
   execFileSync('ffmpeg',['-y','-loglevel','error','-i',dest+'.silent.mp4','-itsoffset',String((start-epoch)/1000),'-i',dest+'.webm','-t',String(frames/fps),'-c:v','copy','-c:a','aac','-movflags','+faststart',dest+'.mp4'])
   for(const ext of ['.silent.mp4','.webm'])fs.unlinkSync(dest+ext)
  }
  console.log(name,frames,raw,frames/fps)
 }
}
