import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const dir='proof/axilla/'
await open(async p=>{
 const child=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'Shoulders.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 const frames=240
 try{
  for(let j=0;j<frames;j++){
   const data=await p.evaluate(j=>{
    const {canvas,poses,ink,evaluate}=foundation
    const rear=j>=120,t=(j%120)/119,u=Math.sin(Math.PI*t)**2,deg=12+162*u
    const f=evaluate({...poses[0],arms:Array(2).fill([0,deg,3]),clav:Math.max(0,(deg-100)/74)})
    const view={ctr:f.nodes.Thorax.p.clone(),span:.56,tilt:0,yaw:rear?166+28*t:0}
    view.ctr.y+=.095
    const w=900,h=574,c=canvas(w,1280),g=c.getContext('2d'),tile=canvas(w,h),ctx=tile.getContext('2d')
    let last
    for(const [i,pass] of [2,1].entries()){
     const y=640*i
     const coords=JSON.stringify(ink.draw(ctx,f,pass,view,w,h))
     if(i&&coords!==last)throw Error('Projection drift')
     last=coords
     g.fillStyle='#f3f4f5';g.fillRect(0,y,w,66)
     g.fillStyle='#191c21';g.font='600 26px Arial'
     g.fillText(i?'Structural':'Skeletal',26,y+43)
     g.textAlign='right';g.fillText((rear?'Rear':'Front')+'    /    '+Math.round(deg)+'°',w-26,y+43);g.textAlign='left'
     g.drawImage(tile,0,y+66)
    }
    return c.toDataURL('image/jpeg',.97).split(',')[1]
   },j)
   if(!child.stdin.write(Buffer.from(data,'base64')))await once(child.stdin,'drain')
  }
 }finally{child.stdin.end()}
 if((await done)[0])throw Error('Video encode')
 fs.writeFileSync(dir+'pair.json',JSON.stringify({matchedFrames:frames,passes:['Skeletal','Structural'],views:['Front','Rear'],metric:'All projected landmarks identical within each frame pair.'},null,2))
})
