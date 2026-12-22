import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
await open(async p=>{
 const child=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','proof/integrity/Movement.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 for(const [key,frames,yaw,center,span,mode] of [
  ['A',145,48,0,2.04,1],['B',132,34,0,2.58,1],['C',168,74,-.07,2.12,1],
  ['D',168,24,0,2.22,1],['E',180,66,.35,2.43,1],['G',36,68,.23,2.05,2],['H',36,55,.08,1.64,2]
 ]){
  for(let j=0;j<frames;j++){
   const data=await p.evaluate(([key,t,yaw,center,span,mode])=>{
    const {canvas,sample,ink,studies,studyNames}=foundation
    const f=sample(studies[key],t),c=canvas(960,864),g=c.getContext('2d')
    const ctr=f.nodes.Pelvis.p.clone().set(0,span*.46,center)
    ink.draw(g,f,mode,{ctr,yaw:yaw+8*Math.sin(Math.PI*t),span,tilt:3},960,784)
    g.fillStyle='#f4f5f6';g.fillRect(0,784,960,80);g.fillStyle='#16181b';g.font='600 23px Arial';g.fillText(key+'    /    '+studyNames[key],27,830)
    g.font='19px Arial';g.textAlign='right';g.fillText(f.a.name+'   →   '+f.b.name,930,830)
    g.fillRect(0,860,960*t,4)
    return c.toDataURL('image/jpeg',.965).split(',')[1]
   },[key,j/(frames-1),yaw,center,span,mode])
   if(!child.stdin.write(Buffer.from(data,'base64')))await once(child.stdin,'drain')
  }
  console.log(key,frames)
 }
 child.stdin.end();if((await done)[0])throw Error('Video encode')
})
