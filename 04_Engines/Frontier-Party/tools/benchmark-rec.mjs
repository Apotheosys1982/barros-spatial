import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const phone=process.argv.includes('phone')
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
const output=phone?'evidence/mobile.json':'evidence/desktop.json'
const audit={phone,stages:[],errors:[],memory:[],external:[],system:[]}
function system(){audit.system.push([Date.now(),...['sysctl vm.swapusage','memory_pressure -Q'].map(s=>{const [c,...args]=s.split(' ');return run(c,args,{encoding:'utf8'}).trim()})])}
const sample=async()=>{
 const {processInfo}=await client.send('SystemInfo.getProcessInfo')
 const rss=run('ps',['-o','rss=','-p',processInfo.map(p=>p.id).join(',')],{encoding:'utf8'}).trim().split(/\s+/).map(Number)
 audit.memory.push({time:Date.now(),sumKiB:rss.reduce((a,b)=>a+b,0),processes:rss.length})
}
const client=await b.newBrowserCDPSession()
try{
 const p=await b.newPage({offline:true,viewport:phone?{width:844,height:390}:{width:1280,height:800},hasTouch:phone,isMobile:phone})
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>{if(!audit.errors.length)console.error(e);audit.errors.push(e.message)})
 p.on('request',r=>{if(/^http/.test(r.url()))audit.external.push(r.url())})
 const click=async s=>phone?p.tap(s):p.click(s)
 system()
 let start=Date.now()
 await p.goto('file://'+resolve('dist/index.html'));await click('#start-game')
 audit.openMs=Date.now()-start
 const go=async k=>{await click('#outings-open');await click('[data-trip="'+k+'"]');await p.waitForTimeout(500)}
 const stage=async(name,seconds)=>{
  const result=await p.evaluate(async t=>{
   let a=[],frames=[],s=performance.now(),l=s
   while(l-s<t){
    let v=await new Promise(requestAnimationFrame)
    if(l>s)a.push(v-l)
    l=v
    if(!frames.length||v-frames.at(-1).v>970){let {riders,party,sports}=worldShell.recreation.snapshot();frames.push({v,riders:riders.riders.length,air:party.airborne,scores:sports.scores,heap:performance.memory.usedJSHeapSize})}
   }
   return {dt:a,frames,stats:worldShell.stats()}
  },seconds*1000)
  const dt=result.dt.slice().sort((a,b)=>a-b)
  const stats={name,fps:1000*dt.length/dt.reduce((a,b)=>a+b,0),p95:dt[Math.floor(dt.length*.95)],p99:dt[Math.floor(dt.length*.99)]}
  console.log(stats);audit.stages.push({...result,...stats});await sample()
  fs.writeFileSync(output,JSON.stringify(audit))
 }
 await go('mat');await click('#rec-use')
 if(phone){
  const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const cdp=await p.context().newCDPSession(p)
  const pos=()=>p.evaluate(()=>[worldShell.recreation.bounce.get('lynx').position.slice(),worldShell.motion.snapshot().camera])
  audit.first=await pos()
  await send('touchStart',[{x:145,y:220,id:1},{x:560,y:175,id:2}])
  await send('touchMove',[{x:154,y:157,id:1},{x:645,y:190,id:2}])
  await p.waitForTimeout(470);audit.moved=await pos();await send('touchCancel',[])
 }
 await stage('shared deck',phone?6:36)
 await click('#rec-use')
 await p.waitForTimeout(1900)
 await go('court')
 await click('#rec-use')
 await stage('court',phone?6:31)
 system()
 await go('nest')
 const t=Date.now();await click('#rec-use')
 await p.waitForFunction(()=>worldShell.recreation.hf.index===0)
 audit.transitionMs=Date.now()-t
 await stage('lodge',phone?5:27)
 await click('#rec-extra');await click('[data-part=ottoman]')
 await stage('editor',phone?4:16)
 if(phone)await p.screenshot({path:"evidence/editor-touch.jpg",quality:90})
 await click('[data-c=place]');await click('[data-c=undo]');await click('[data-c=close]')
 await p.waitForTimeout(250)
 await click('#rec-use')
 await p.waitForFunction(()=>worldShell.recreation.hf.index===-1)
 await go('perch');await click('#rec-use')
 await p.waitForTimeout(600)
 // Include the stationary hoop as a repeatable timing control.
 for(let i=0;i<3;i++){
  if(i===1){
    for(let n=0;n<24&&await p.evaluate(()=>worldShell.recreation.party.snapshot().partner!==null);n++)await click('#splash-club button:nth-child(2)')
    await p.waitForTimeout(550)
  }
  await p.waitForFunction(()=>Math.abs(worldShell.recreation.party.snapshot().beat)<.15&&!worldShell.recreation.party.snapshot().airborne)
  if(phone)await click('#splash-club button:first-child')
  else await p.keyboard.press('f')
  await p.waitForTimeout(1400)
 }
 await stage('party',phone?4:13)
 audit.party=await p.evaluate(()=>worldShell.recreation.party.snapshot())
 await click('#splash-club button:last-child')
 system()
 assert.equal(audit.errors.length+audit.external.length,0)
 assert(audit.party.launches===3&&audit.party.hits>0)
 audit.finished=true
}finally{fs.writeFileSync(output,JSON.stringify(audit));await b.close()}
