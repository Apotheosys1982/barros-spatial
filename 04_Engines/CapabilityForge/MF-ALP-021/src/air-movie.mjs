import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
process.env.APP='web/index.html'
const mode='Big-Air',compare=false
const race={lap:JSON.parse(fs.readFileSync('lab/src/expert.json')).air}
const takes=[['director',1000,1976,4],['chase',3996,4972,4]]
await test(async p=>{
 await p.screenshot({path:'local/mark.png',omitBackground:true,clip:{x:1040,y:664,width:240,height:56},style:'body{background:transparent!important}body>*:not(#watermark){visibility:hidden!important}'})
 await p.evaluate(()=>dual.select('female'))
 await p.setInputFiles('#fileLap',{name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(race))})
 await p.waitForFunction(()=>alpine.cinema.active)
 await p.evaluate(()=>alpine.cinema.play(false))
 const files=[],ticks=[]
 const film=mode!=='study'
 const enc=film?spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-i','local/mark.png','-filter_complex','[0:v][1:v]overlay=W-w:H-h','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','local/'+mode+'.mp4'],{stdio:['pipe','ignore','inherit']}):null
 const end=film?once(enc,'close'):null
 try{
 for(const [lens,start,end,step] of takes){
  for(let tick=start;tick<end;tick+=film?step:Math.floor((end-start)/4)){
   const data=await p.evaluate(({tick,lens})=>{
    const {q,shot}=alpine.cinema.seek(tick,lens)
    return {image:document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1],id:shot.athlete,vs:shot.vsVisible,ghost:shot.ghostVisible}
   },{tick,lens})
   assert(data.id===race.lap.athlete)
   const jpeg=Buffer.from(data.image,'base64')
   if(film){
    if(tick%1200===0)console.log('seconds',tick/120)
    if(!enc.stdin.write(jpeg))await once(enc.stdin,'drain')
    ticks.push(tick)
   }else{
    const file='local/frame-'+tick+'.jpg'
    fs.writeFileSync(file,jpeg);files.push(file)
   }
  }
  console.log(lens,start)
 }
 }finally{if(film){enc.stdin.end();if((await end)[0])throw Error('Encode failed')}}
 if(!film)await mosaic(files,'proof/Film.jpg',4,275,155)
 if(film&&!compare){
  const pcm=await p.evaluate(t=>alpine.cinema.print(t,30),ticks)
  fs.writeFileSync('local/run.raw',Buffer.from(pcm,'base64'))
 }
},compare?800:1280,compare?880:720)
