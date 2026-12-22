import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
await open(async p=>{
 for(const [name,id,count] of [['Contact',47,108],['Snowboard',28,144],['Yoga',34,176],['Cervical',46,120]]){
  const child=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','proof/'+name+'.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(child,'close')
  for(let j=0;j<count;j++){
   const data=await p.evaluate(([id,x])=>{
    const {canvas,sample,ink,poses,path,evaluate}=foundation
    const c=canvas(864,780),g=c.getContext('2d'),a=poses[id],l=path(a.family,a)
    const close=id===47,head=id===46
    let f=sample(l,x),label=f.t<.5?f.a.name:f.b.name
    if(head){
     const t=x*2*Math.PI,v=Math.max(0,-Math.sin(t))**2
     f=evaluate(poses[0],a,v,{edits:{Cervical:[22*Math.sin(2*t),30*Math.sin(t),0],LeftClavicle:[0,0,10*v],RightClavicle:[0,0,-10*v]}})
     label='Cervical rotation  /  shoulder elevation'
    }
    const ctr=f.nodes.Pelvis.p.clone().set(0,head?1.24:close?.412:1.065,id===34?.26:0)
    const view={ctr,yaw:head?24+23*Math.sin(2*Math.PI*x):close?81:id===34?-69:28,span:head?2.28:close?1.77:2.4,tilt:close?3:0}
    ink.draw(g,f,1,view,864,720)
    if(close){
     const d=canvas(294,230),w=f.nodes.LeftWrist.p.clone().set(.21,.14,.622)
     ink.draw(d.getContext('2d'),f,1,{ctr:w,yaw:90,tilt:0,span:.362},294,230)
     g.drawImage(d,541,22);g.strokeStyle='#ddd';g.strokeRect(541,22,294,230)
     label=['Approach','Establish contact','Maintain contact','Release'][Math.min(3,Math.floor(x*4))]
    }
    g.fillStyle='white';g.fillRect(0,720,864,60);g.fillStyle='#20232a';g.font='600 18px Arial';g.fillText('MotionForge    /    '+label,24,756);g.fillRect(0,776,864*x,4)
    return c.toDataURL('image/jpeg',.95).split(',')[1]
   },[id,j/(count-1)])
   if(!child.stdin.write(Buffer.from(data,'base64')))await once(child.stdin,'drain')
  }
  child.stdin.end();if((await done)[0])throw Error(name)
  console.log(name,count)
 }
})
