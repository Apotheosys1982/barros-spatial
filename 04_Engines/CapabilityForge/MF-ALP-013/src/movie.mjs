import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
process.env.APP='web/index.html'
const mode=process.argv[2]||'study',compare=['male','female'].includes(mode)
const race=JSON.parse(fs.readFileSync('proof/Race.json'))
if(compare){race.lap.athlete=mode;race.opponent=race.challenger=null}
const runs=[['chase',0,480,4],['aerial',480,796,4],['low',796,1260,4],['hero',1260,1612,4],['chase',1612,1960,4],['aerial',1960,2316,4],['chase',2316,2644,4],['hero',2644,2936,4],['chase',2936,3364,4],['low',3364,3684,4],['chase',3684,3952,4],['aerial',3952,4276,4],['chase',4276,4388,4]]
const takes=compare?[[ 'hero',540,802,1],['aerial',1310,1610,1],['hero',2680,2910,1],['aerial',3980,4260,1]]:runs
await test(async p=>{
 await p.evaluate(()=>dual.select('female'))
 await p.setInputFiles('#fileLap',{name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(race))})
 await p.waitForFunction(()=>alpine.cinema.active)
 await p.evaluate(()=>alpine.cinema.play(false))
 const files=[],ticks=[]
 const film=mode!=='study'
 const enc=film?spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','local/'+mode+'.mp4'],{stdio:['pipe','ignore','inherit']}):null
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
