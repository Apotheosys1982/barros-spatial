import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const frames=[]
await test(async page=>{
 const p=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-c:v','libx264','-threads','2','-crf','16','-pix_fmt','yuv420p','-movflags','faststart','proof/Recovery.mp4'],{stdio:['pipe','ignore','inherit']})
 const exit=once(p,'close')
 try{
 for(let i=0;i<240;i++){
  const data=await page.evaluate(i=>{
    const result=alpine.renderInspection(alpine.inspect().state,{inspector:true,poseID:'P10',az:i*1.5})
    if(result.activePose!=='P10')throw Error('Recovery inspection')
    return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
  },i)
  const frame=Buffer.from(data,'base64')
  if(i%20===0)frames.push(frame)
  if(!p.stdin.write(frame))await once(p.stdin,'drain')
 }
 }finally{p.stdin.end();if((await exit)[0])throw Error('Orbit encode')}
 await mosaic(frames,'proof/Recovery-Orbit.jpg',4,255,255)
},800,800)
