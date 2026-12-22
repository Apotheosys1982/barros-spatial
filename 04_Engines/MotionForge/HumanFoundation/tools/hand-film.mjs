import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
await open(async p=>{
 const f=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','veryfast','-movflags','+faststart','proof/Digits.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(f,'close')
 for(let i=0;i<252;i++){
  const data=await p.evaluate(i=>{
   const {canvas,ink,evaluate,poses}=foundation,side='Left'
   const c=canvas(960,570),g=c.getContext('2d')
   let options,label
   if(i<100){
    const d=['Thumb','Index','Middle','Ring','Little'][Math.floor(i/20)],t=Math.sin(i%20/20*Math.PI)**2
    const name='Left'+d
    options={edits:{[name+(d==='Thumb'?'CMC':'MCP')]:[0,d==='Thumb'?22*t:0,21*t],[name+(d==='Thumb'?'MCP':'PIP')]:[0,0,56*t],[name+(d==='Thumb'?'IP':'DIP')]:[0,0,33*t]}}
    label=d
   }else{
    const j=i-100,k=Math.floor(j/38),t=Math.min(1,Math.sin(j%38/38*Math.PI)**2*1.45)
    const to=['ClosedFist','PinchGrip','CylindricalGrip','SnowboardEdgeGrip'][k]
    options={hands:{Left:{from:'OpenHand',to,mix:t}}}
    label=to.replace(/([a-z])([A-Z])/g,'$1 $2')
   }
   const state=evaluate(poses[0],undefined,0,options)
   if(state.blocked.length)throw Error('Blocked '+label)
   g.fillStyle='white';g.fillRect(0,0,960,570)
   for(const j of [0,1]){
    const el=canvas(480,510),v=ink.handView(state,side,i<100?29:63,0,.94)
    ink.draw(el.getContext('2d'),state,1+j,v,480,510)
    g.drawImage(el,480*j,0)
   }
   g.fillStyle='#181a20';g.font='600 21px Arial';g.fillText('MotionForge    /    '+label,22,548);g.fillText('Joint chain',520,548)
   g.fillRect(0,566,960*i/251,4)
   return c.toDataURL('image/jpeg',.96).split(',')[1]
  },i)
  if(!f.stdin.write(Buffer.from(data,'base64')))await once(f.stdin,'drain')
 }
 f.stdin.end();if((await done)[0])throw Error('ffmpeg')
})
