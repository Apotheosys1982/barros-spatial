import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
const clip=process.argv.includes('--clip'),motion=process.argv.includes('--motion')
const {frames,fps}=motion?{frames:300,fps:60}:clip?{frames:109,fps:30}:JSON.parse(fs.readFileSync('proof/loop.json'))
const events=JSON.parse(fs.readFileSync(motion?'proof/motion-cues.json':clip?'proof/cycle-cues.json':'proof/cues.json'))
const {outputFiles}=await build({entryPoints:['sound.js'],loader:{'.bin':'binary'},bundle:true,write:false,format:'iife',globalName:'soundtrack'})
const b=await chromium.launch({channel:'chrome'})
try {
const p=await b.newPage({offline:true})
await p.addScriptTag({content:outputFiles[0].text})
const data=await p.evaluate(async({duration,events})=>{
 let t=0
 const c=new OfflineAudioContext(1,Math.ceil(44100*duration),44100),a=soundtrack.audio(c,()=>t)
 a.start()
 for(let [k,x,p,v] of events){if(x<0||x>=duration)continue;t=x;a.cue(k,p,v)}
 const buf=await c.startRendering()
 const bytes=new Uint8Array(new Int16Array(buf.getChannelData(0).map(v=>Math.max(-1,Math.min(1,v))*32767)).buffer)
 let s=''
 for(let i=0;i<bytes.length;i+=32000)s+=String.fromCharCode(...bytes.subarray(i,i+32000))
 return btoa(s)
},{duration:frames/fps,events})
fs.writeFileSync(motion?'.tmp/motion.raw':clip?'.tmp/clip.raw':'.tmp/audio.raw',Buffer.from(data,'base64'))
}finally{await b.close()}
if(!process.argv.includes('--dry'))execFileSync('ffmpeg','-loglevel error -y -i .tmp/route.mp4 -f s16le -ar 44100 -ac 1 -i .tmp/audio.raw -map 0:v -map 1:a -c:v copy -c:a aac -shortest -movflags +faststart WHITEOUT.mp4'.split(' '))
console.log(frames,fps,events.length)
