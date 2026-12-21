import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',console.error)
try{
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf)
await p.evaluate(()=>{rf.freeze();rf.mode('walk')})
const audio=new Float32Array(48000*25)
function tone(start,hz,duration,gain,decay){
 for(let i=0;i<duration*48000&&i+start*48000<audio.length;i++){
 const t=i/48000,w=2*Math.PI*hz*t
 audio[Math.round(start*48000)+i]+=gain*Math.min(1,t*decay,(duration-t)*2)*Math.exp(-t*decay*.18)*(Math.sin(w)+.3*Math.sin(w*1.002)+.18*Math.sin(2*w)+.08*Math.sin(3.01*w))
 }}
;[[38,45,52,57,61],[34,41,50,57,60],[41,48,55,57,64],[36,43,52,55,62],[38,45,52,57,65]].forEach((ch,i)=>{
 ch.forEach((n,j)=>tone(i*5+j*.09,440*2**((n-69)/12),7,.068,1.2))
 ;[3,4,2,3].forEach((j,k)=>tone(i*5+.55+k*.88,880*2**((ch[j]-69)/12),4,.075,9))
})
fs.writeFileSync('evidence/score.f32',Buffer.from(audio.buffer))
for(const film of process.argv.includes('--walk')?[false]:[true,false]){
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-',...film?['-f','f32le','-ar','48000','-ac','1','-i','evidence/score.f32','-af','afade=t=out:st=23:d=2','-c:a','aac']:[],'-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',film?'Aether.mp4':'Walk.mp4'],{stdio:['pipe','ignore','inherit']})
const result=once(ff,'close')
for(let i=0;i<(film?600:672);i++){
 if(!film){
 if(i===0)await p.keyboard.down('s')
 if(i===11)await p.keyboard.up('s')
 if(i===45||i===195)await p.keyboard.down('w')
 if(i===93||i===243)await p.keyboard.up('w')
 if(i===277)await p.keyboard.down('w')
 if(i===288){await p.evaluate(()=>{Object.assign(rf.s,{azimuth:.32,elevation:.68,night:.25})});await p.keyboard.down('w')}
 if(i===358)await p.keyboard.up('w')
 if(i===458)await p.keyboard.down('w')
 if(i===502)await p.keyboard.press('e')
 if(i===568)await p.keyboard.up('w')
 }
 const data=await p.evaluate(({film,i})=>{
 const t=i/24
 if(!film){const smooth=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
 const j=i-288
 rf.angles.y=i<288?Math.PI*.5*(smooth((i-11)/34)-smooth((i-93)/40)-smooth((i-155)/40)+smooth((i-243)/34)):Math.PI*(smooth((j-80)/90)+smooth((j-295)/88))
 rf.angles.x=j<0?-.17*Math.sin(Math.PI*i/288):.5*smooth(j/90)-.56*smooth((j-100)/50)+.24*smooth((j-300)/80)}
 rf.draw(1/24,film?t:null)
 const c=window.output??=document.createElement('canvas');c.width=1280;c.height=720
 const ctx=c.getContext('2d');ctx.drawImage(rf.gl.domElement,0,0)
 if(film&&(t<5||t>=20)){
 ctx.globalAlpha=Math.min(1,t%5,5-t%5)
 const g=ctx.createLinearGradient(0,430,0,720);g.addColorStop(0,'transparent');g.addColorStop(1,'#060917e8');ctx.fillStyle=g;ctx.fillRect(0,430,1280,290)
 ctx.fillStyle='#ffdaa0';ctx.font='16px monospace';ctx.fillText(t<5?'B A R R O S    /    A L P I N E    0 1':'R E N D E R F O R G E    /    0 1',65,585)
 ctx.fillStyle='white';ctx.font='60px Georgia';ctx.fillText(t<5?'Above the cloud line':'Aether Observatory',62,651)
 }
 return c.toDataURL('image/jpeg',.94).split(',')[1]
 },{film,i})
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
 if(i%100===0)console.log(film,i)
}
ff.stdin.end();if((await result)[0])throw Error('ffmpeg')
}
}finally{await b.close()}
