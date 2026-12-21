import fs from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {test} from './chrome.mjs'
import {names} from '../lab/src/flow.js'
const video=process.argv[2]||'Run'
const riding=video==='Run', width=riding?1152:720,height=riding?864:540
const ticks=[],poses=[]
await test(async page=>{
 if(riding){
  await page.click('#cinemaDemo')
  await page.evaluate(()=>alpine.cinema.play(false))
 }
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','local/'+video+'.mp4'],{stdio:['pipe','ignore','inherit']})
 const end=once(encoder,'close')
 try{
  const shots=riding?[[0,3932,4,'chase'],[2770,3120,1,'hero'],[3636,3932,2,'aerial']]:[[0,239,1,'hero']]
  for(const [first,last,step,lens] of shots){
   for(let tick=first;tick<=last;tick+=step){
    const {data,id}=await page.evaluate(({tick,lens,riding,step,video,names})=>{
     let id
     if(riding){
      const r=alpine.cinema.seek(tick,lens);id=r.shot.activePose
     }else{
      const t=tick/239
      const edge=t<.73?Math.sin(t/.73*Math.PI*2)*.96:0
      const q={...alpine.inspect().state,edge,yaw:edge*.52,compress:t<.73?.09+.38*Math.abs(edge):.09+.63*Math.sin((t-.73)/.27*Math.PI)}
      id=alpine.renderInspection(q,{lens}).activePose
     }
     const src=document.querySelector('canvas')
     const out=window.filmCanvas??=document.createElement('canvas')
     out.width=src.width;out.height=src.height
     const ctx=out.getContext('2d')
     ctx.drawImage(src,0,0)
     ctx.fillStyle='rgba(6,23,40,.88)';ctx.beginPath();ctx.roundRect(18,18,riding?339:195,39,8);ctx.fill()
     ctx.fillStyle='#ff8137';ctx.fillRect(28,29,4,17)
     ctx.font='700 15px Helvetica';ctx.fillStyle='white'
     ctx.fillText(riding?(step===4?'SWITCHBACK   /   1×':step===1?'720° WEDDLE   /   ¼×':'INDY   /   ½×'):video==='Before'?'BEFORE':'CUFF SUPPORT',42,43)
     ctx.font='500 15px Helvetica';ctx.fillStyle='#8fe8fc'
     ctx.fillText(riding?id+'  '+names[id]:id,riding?222:163,43)
     return {data:out.toDataURL('image/jpeg',.94).split(',')[1],id}
    },{tick,lens,riding,step,video,names})
    if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain')
    poses.push(id);ticks.push(tick)
   }
   console.log(video,lens,ticks.length)
  }
 }finally{encoder.stdin.end();if((await end)[0])throw Error('encode failed')}
 if(riding){
  fs.writeFileSync('local/score.pcm',Buffer.from(await page.evaluate(ts=>alpine.cinema.print(ts,30),ticks),'base64'))
 }
 fs.writeFileSync('proof/'+video+'.json',JSON.stringify({ticks,poses}))
},width,height)
