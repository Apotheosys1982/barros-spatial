import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
const file='dist/index.html',dst='evidence/sustained.json',n=900
const out={sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),memory:[],steps:[],frames:[],errors:[],external:[],health:[]}
const sys=(cmd,...args)=>{try{return execFileSync(cmd,args,{encoding:'utf8'}).trim()}catch{return null}}
const show=()=>fs.writeFileSync(dst,JSON.stringify(out))
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
out.version=b.version()
const bc=await b.newBrowserCDPSession()
const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
p.on('pageerror',e=>out.errors.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))out.external.push(r.url())});p.setDefaultTimeout(4200)
const c=await p.context().newCDPSession(p)
const wait=t=>p.waitForTimeout(t),click=s=>p.click(s),press=k=>p.keyboard.press(k),hold=async(k,t)=>{await p.keyboard.down(k);await wait(t);await p.keyboard.up(k)}
let start=0,latest,output=0,raw=0,lastT=0,gaps=0,writeAt=0,video,clock
const elapsed=()=>Date.now()-start
async function checkpoint(){
 const ids=(await bc.send('SystemInfo.getProcessInfo')).processInfo.map(x=>x.id)
 const rss=sys('ps','-o','rss=','-p',ids.join(','))?.split(/\s+/).reduce((s,v)=>s+Number(v),0)
 const info=await p.evaluate(()=>{
 const d=worldShell.recreation
 return {dt:window.intervals.splice(0),stats:worldShell.stats(),heap:performance.memory.usedJSHeapSize,resources:d.hf.resources(),context:worldShell.contextState(),visible:document.visibilityState,actors:d.snapshot(),id:window.stage}
 })
 const {dt,...details}=info;out.frames.push(...dt);out.memory.push({ms:elapsed(),rss,...details})
 out.health.push({ms:elapsed(),thermal:sys('pmset','-g','therm'),level:sys('osascript','-l','JavaScript','-e','ObjC.import("Foundation"); $.NSProcessInfo.processInfo.thermalState'),pressure:sys('memory_pressure','-Q'),swap:sys('sysctl','vm.swapusage')})
 out.video={raw,output,gaps};show()
 console.log(Math.round(elapsed()/1000),info.id,info.stats.fps.toFixed(1),info.stats.calls,info.actors.index,info.resources.references,raw,out.errors.length)
}
async function mark(name){
 out.steps.push([elapsed(),name])
 await p.evaluate(name=>{window.stage=name},name)
}
const go=async(k,i=0)=>{await p.evaluate(([k,i])=>worldShell.recreation.go(k,i),[k,i]);await wait(580)}
const view=async k=>{await p.evaluate(k=>{worldShell.motion.setMode('director');worldShell.motion.view(k)},k)}
const record=()=>{
 if(!latest)return
 while(output<Math.floor((Date.now()-writeAt)*8/1000)){if(video.stdin.writableLength>12000000)break;video.stdin.write(latest);output++}
}
try{
 await p.goto('file://'+resolve(file));await p.waitForFunction(()=>window.worldShell?.stats().calls)
 video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','8','-vcodec','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','25','-maxrate','1100k','-bufsize','2200k','-pix_fmt','yuv420p','-movflags','+faststart','Frontier-15min.mp4'],{stdio:['pipe','ignore','inherit']})
 c.on('Page.screencastFrame',f=>{
  c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})
  if(!latest)writeAt=Date.now()
  if(lastT)gaps=Math.max(gaps,Date.now()-lastT)
  raw++;lastT=Date.now();latest=Buffer.from(f.data,'base64')
 })
 await c.send('Page.startScreencast',{format:'jpeg',quality:82,maxWidth:960,maxHeight:600,everyNthFrame:4})
 clock=setInterval(record,80)
 await wait(2900);await click('#start-game')
 await p.evaluate(()=>{window.intervals=[];window.stage='garden';let prev;function frame(t){if(prev)intervals.push([stage,+(t-prev).toFixed(2)]);prev=t;requestAnimationFrame(frame)}requestAnimationFrame(frame)})
 start=Date.now();out.start=start
 await checkpoint()
 let cycle=0
 const act=async()=>{await press('e');await wait(610)}
 while(elapsed()<n*1000){
  const i=cycle%12
  try{
   await mark('garden');await view(['overview','park','roof-garden','twilight','villa','station'][i%6]);await wait(3300);await hold('d',360);await wait(2200)
   await mark('pool');await view('pool');await wait(5000);await hold('a',400);await wait(1800)
   await mark('deck');await go('mat');await act();await hold('Space',1800);await wait(4100);await hold('a',350);await wait(2600);await act();await wait(1400)
   await checkpoint()
   await mark('sports');await go('court');await act();await wait(4000);await press('e');await wait(4500)
   await mark('portal');await go('nest',i);await wait(1400);await act()
   if(await p.evaluate(()=>worldShell.recreation.hf.index>=0)){
    await mark('room');await wait(2500);await hold('w',340);await wait(2050)
    await press('h');await wait(650)
    if(await p.evaluate(()=>worldShell.recreation.hf.editing)){
     await mark('editor');await click('[data-part=ottoman]');await wait(850)
     await click('[data-hue="1"]');await wait(800);await click('[data-c=rotate]');await wait(780)
     await click('[data-c=place]');await wait(900)
     if(await p.locator('[data-c=undo]').isEnabled())await click('[data-c=undo]')
     await wait(800);await click('[data-c=close]');await wait(500)
    }
    await checkpoint();await mark('portal');await go('nest',i);await wait(850)
   }
   await mark('bird');await go('perch');await act();await wait(880)
   for(let j=0;j<6;j++){if(j%2===1)await press('Tab');await press('f');await wait(1570)}
   await p.evaluate(()=>worldShell.recreation.party.stop());await mark('flight');await hold('Space',1000);await hold('w',2450);await wait(1300)
   await p.evaluate(()=>worldShell.recreation.switchTo('lynx'));await go('mat');await checkpoint()
  }catch(e){
   out.errors.push([elapsed(),String(e).slice(0,240)])
   await p.evaluate(()=>{const r=worldShell.recreation;if(r.hf.editing)r.hf.close();r.party.stop();r.switchTo('lynx');r.go('mat')});await wait(750)
  }
  cycle++
 }
 await checkpoint();out.durationMs=elapsed();out.cycles=cycle;out.finished=true
}finally{
 clearInterval(clock);await c.send('Page.stopScreencast').catch(()=>{})
 if(video){record();video.stdin.end();out.encoder=(await once(video,'exit'))[0]}
 out.video={raw,output,gaps};show();await b.close()
}
