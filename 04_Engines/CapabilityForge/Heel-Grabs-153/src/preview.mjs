import {test} from './chrome.mjs'
import {start,tick} from '../local/sim.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
process.env.APP='web/index.html'
const frames=[]
for(const [athlete,pad] of [['female',14],['female',15],['male',14],['male',15]]){
 const q={...start('free',3,'Mountain','air','expert'),athlete,s:0,v:32}
 for(let i=0;i<162;i++){
  tick(q,{steer:Math.sin(i/33)*.4,tuck:true,assist:false,pad:i===40?1:i===50?pad:0})
  if(i%3===0){
   const az=-73+19*Math.sin(i/48)
   const a=az*Math.PI/180
   frames.push([{...q}, {method:'atlas',steady:true,heroFrame:[2.78*Math.sin(a),1.36,2.78*Math.cos(a),40,.76-.18*q.grab]}])
  }
 }
}
const q={...start('free',1,'Mountain','crown','expert'),athlete:'female',s:3675,v:39}
for(let i=0;i<777;i++){
 tick(q,{tuck:true,assist:true})
 if(i%5===0)frames.push([{...q},{method:'atlas',distance:1,steady:false,lens:'chase'}])
 if(q.cool>0&&q.s>3800)break
}
await test(async page=>{
 await page.click('#confirm')
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','17','-vf','scale=960:600','-pix_fmt','yuv420p','-movflags','+faststart','proof/ALPINE-153.mp4'],{stdio:['pipe','ignore','inherit']})
 try{
  for(const frame of frames){
   const data=await page.evaluate(([q,o])=>{
    alpine.renderInspection(q,o)
    return document.querySelector('body > canvas').toDataURL('image/jpeg',.94).split(',')[1]
   },frame)
   if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
  }
 }finally{ff.stdin.end()}
 const [code]=await once(ff,'exit')
 if(code)throw Error('encode failed')
},960,600)
