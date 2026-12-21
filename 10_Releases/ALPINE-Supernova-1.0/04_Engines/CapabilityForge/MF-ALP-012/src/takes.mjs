import {test,mosaic} from './chrome.mjs'
import fs from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
const film=process.argv.includes('--film')
process.env.APP='local/frozen.html'
await test(async page=>{
 await page.click('#cinemaDemo')
 await page.evaluate(()=>alpine.cinema.play(false))
 const frames=[]
 const encoder=film?spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','local/master.mp4'],{stdio:['pipe','ignore','inherit']}):null
 const end=film?once(encoder,'close'):null
 try{
 for(const [lens,first,last,by] of film?JSON.parse(fs.readFileSync('src/takes.json')):[['hero',2870,3050,15],['low',180,3450,360],['chase',200,3470,360],['aerial',3650,3900,25]]){
  for(let t=first;t<=last;t+=by){
   const data=await page.evaluate(({lens,t})=>{alpine.cinema.seek(t,lens);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]},{lens,t})
   const frame=Buffer.from(data,'base64')
   if(film){
    if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain')
   }else{frames.push(frame);fs.writeFileSync('local/'+lens+t+'.jpg',frame)}
  }
 }
 }finally{if(film){encoder.stdin.end();if((await end)[0])throw Error('encoder')}}
 if(!film)await mosaic(frames,'local/takes.jpg',6,212,119)
},1536,864)
