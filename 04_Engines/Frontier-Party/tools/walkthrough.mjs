import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const size={width:1280,height:800}
const ctx=await b.newContext({viewport:size,offline:true,recordVideo:{dir:'evidence/raw',size}})
const errors=[],log=[]
try{
 const p=await ctx.newPage();p.setDefaultTimeout(5500)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dest,...rest){
   if(dest===this.context.destination){
    const bus=this.context.createMediaStreamDestination()
    connect.call(this,bus)
    const recorder=new MediaRecorder(bus.stream),parts=[]
    recorder.ondataavailable=e=>parts.push(e.data)
    window.finish=()=>new Promise(resolve=>{
     recorder.onstop=()=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.readAsDataURL(new Blob(parts))
     }
     recorder.stop()
    })
    recorder.start()
   }
   return connect.call(this,dest,...rest)
  }
 })
 const start=Date.now()
 const wait=t=>p.waitForTimeout(t),click=s=>p.click(s),key=k=>p.keyboard.press(k)
 const go=async k=>{await click('#outings-open');await wait(500);await click('[data-trip="'+k+'"]');await wait(860)}
 const hold=async(k,t)=>{await p.keyboard.down(k);await wait(t);await p.keyboard.up(k)}
 const shot=async n=>{
  const s=await p.evaluate(()=>worldShell.recreation.snapshot())
  log.push([n,Date.now()-start,s]);console.log(n,s.id,s.action,s.riders.riders.length,s.party.points)
  await p.screenshot({path:'evidence/play-'+n+'.jpg',quality:89})
 }
 await p.goto('file://'+resolve('dist/index.html'));await p.waitForSelector('#start-game:enabled')
 await wait(850);await shot('01-title');await wait(1800)
 await click('#start-game');await wait(1400)
 await go('mat');await shot('02-deck');await key('e');await wait(2380);await shot('03-jump')
 await hold('a',390);await hold('Space',890);await wait(1600);await shot('04-friends')
 await key('e');await wait(2150)
 await go('court');await shot('05-court');await key('e');await wait(570);await shot('06-goal')
 await wait(2440);await key('e');await wait(1950)
 await go('nest');await wait(900);await shot('07-trail');await key('e');await wait(1530)
 await shot('08-lodge');await key('h');await wait(1350)
 await click('[data-part=ottoman]');await wait(630);await click('[data-hue="1"]');await wait(350)
 await click('[data-c=rotate]');await wait(460);await shot('09-place')
 await click('[data-c=place]');await wait(560);await click('[data-c=undo]');await wait(420);await click('[data-c=redo]');await wait(650)
 await click('[data-c=close]');await wait(960);await hold('w',405);await wait(490)
 await key('e');await wait(900);await shot('10-light')
 const k=await p.evaluate(()=>worldShell.recreation.snapshot().more==='Step outside'?'h':'e')
 await key(k);await wait(1050);await shot('11-outside')
 await go('perch');await shot('12-rail');await key('e');await wait(1500);await shot('13-bird')
 for(let i=0;i<5;i++){
  if(i===2||i===4)await key('Tab')
  await p.waitForFunction(()=>Math.abs(worldShell.recreation.party.snapshot().beat)<.10&&!worldShell.recreation.party.snapshot().airborne)
  await key('f');await wait(i===2?920:530);await shot('14-splash'+i);await wait(710)
 }
 await click('#splash-club button:last-child');await wait(500);await hold('Space',850);await hold('w',1250);await wait(750);await shot('15-flight');await wait(920)
 fs.writeFileSync('evidence/raw/sound.webm',Buffer.from(await p.evaluate(()=>window.finish()),'base64'))
 const v=p.video()
 await ctx.close();const src=await v.path()
 fs.writeFileSync('evidence/walkthrough.json',JSON.stringify({src:src.split('/').at(-1),errors,log}))
 const duration=file=>+run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'})
 const rawSound='evidence/raw/sound.webm'
 console.log(src,duration(src),log[0][1])
 const trim=Math.max(.05,log[0][1]/1000-.6)
 const audioSeconds=+run('ffprobe',['-v','error','-show_entries','packet=pts_time','-of','csv=p=0',rawSound],{encoding:'utf8'}).trim().split('\n').at(-1)
 const offset=Math.max(0,duration(src)-audioSeconds-.1)
 console.log(trim,audioSeconds,offset)
 run('ffmpeg',['-loglevel','error','-y','-i',src,'-itsoffset',String(offset),'-i',rawSound,'-ss',String(trim),'-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','Frontier-Ground.mp4'])
}finally{await b.close()}
