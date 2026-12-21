import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
let draft=process.argv.includes('--sheet')
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({offline:true,viewport:draft?{width:640,height:360}:{width:1280,height:720}})
try{
await p.goto(pathToFileURL(process.cwd()+'/'+(process.argv[2]||'Continuity.html')).href)
await p.waitForFunction(()=>window.rf)
await p.evaluate(()=>rf.freeze())
let out
if(!draft)out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','libx264','-threads','2','-crf','20','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','Walk.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<39*(draft?1:24);i++){
 const src=await p.evaluate(t=>{rf.tour(t);rf.draw();return rf.gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]},draft?i:i/24)
 const buf=Buffer.from(src,'base64')
 if(draft)fs.writeFileSync('proof/f'+i+'.jpg',buf)
 else if(!out.stdin.write(buf))await once(out.stdin,'drain')
}
if(out){out.stdin.end();if((await once(out,'exit'))[0])throw Error('ffmpeg')}
}finally{await b.close()}
