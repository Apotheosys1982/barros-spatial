import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
process.env.APP='web/index.html'
const crown=JSON.parse(fs.readFileSync('lab/src/expert.json')).crown
const other=JSON.parse(fs.readFileSync('lab/src/challengers.json')).crown
const info={}
const fps=30
async function shoot(id,tape,from,to,step,shot,width=1280,height=720){
 if(process.argv[2]&&process.argv[2]!==id)return
 const marks=[],pictures=[],file='proof/'+id+'.mp4',start=Date.now()
 await test(async p=>{
   await p.screenshot({path:'local/mark.png',omitBackground:true,clip:{x:width-240,y:height-56,width:240,height:56},style:'body{background:transparent!important}body>*:not(#watermark){visibility:hidden!important}'})
   await p.click('#confirm')
   await p.setInputFiles('#fileLap',{name:id+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(tape))})
   await p.waitForFunction(()=>alpine.cinema.active)
   await p.evaluate(()=>alpine.cinema.play(false))
   const enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','pipe:0','-i','local/mark.png','-filter_complex','[0:v][1:v]overlay=W-w:H-h','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','local/raw-film.mp4'],{stdio:['pipe','ignore','inherit']})
   const done=once(enc,'close')
   let duel=0
   try{
    for(let t=from;t<=to;t+=step){
     const lens=shot(t)
     const out=await p.evaluate(([t,lens])=>{
      const {q,shot}=alpine.cinema.seek(t,lens)
      return {pic:document.querySelector('canvas').toDataURL('image/jpeg',.947).split(',')[1],rider:shot.athlete,s:q.s,vs:shot.vsVisible,phase:q.phase}
     },[t,lens])
     assert(out.rider===tape.lap.athlete)
     if(out.vs)duel++
     const jpeg=Buffer.from(out.pic,'base64')
     if(!enc.stdin.write(jpeg))await once(enc.stdin,'drain')
     if(marks.length%Math.ceil((to-from)/(step*16))===0){
       const path='local/'+id+'-'+t+'.jpg';fs.writeFileSync(path,jpeg);pictures.push(path)
       console.log(id,marks.length,t,out.phase,Math.round(out.s))
     }
     marks.push(t)
    }
   }finally{enc.stdin.end();assert.equal((await done)[0],0)}
   const pcm=await p.evaluate(t=>alpine.cinema.print(t,30),marks)
   fs.writeFileSync('local/run.raw',Buffer.from(pcm,'base64'))
   info[id]={from,to,step,frames:marks.length,duel,seconds:marks.length/fps,rider:tape.lap.athlete,renderTime:(Date.now()-start)/1000}
   await mosaic(pictures,'proof/'+id+'-frames.jpg',4,280,158)
 },width,height)
 execFileSync('ffmpeg',['-loglevel','error','-y','-i','local/raw-film.mp4','-f','s16le','-ar','48000','-ac','1','-i','local/run.raw','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',file])
 execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'])
 fs.writeFileSync('proof/'+id+'.json',JSON.stringify(info[id],null,2))
}
const first=crown.ticks
const start=JSON.parse(fs.readFileSync('proof/expert.json')).crown.air.at(-1)
const lip=start.tick-120*start.seconds
const director=t=>t<lip-60?'chase':t<lip+75?'reveal':t<lip+205?'aerial':t<lip+420?'hero':t<lip+513?'reverse':'chase'
await shoot('Crown-Drop',{lap:crown},lip-390,first+570,3,director)
for(const athlete of ['female','male']){
 await shoot('Carve-'+athlete,{lap:{...crown,athlete}},first-90,first+574,2,()=> 'chase',960,540)
}
await shoot('Avalanche-Crown',{lap:crown,challenger:other},0,first+572,4,t=>t>lip-250&&t<first?'chase':t<500||t>3030&&t<4350||t>6790&&t<7560?'duel':'chase')
