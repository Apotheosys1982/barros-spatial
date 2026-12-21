import {open} from './browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const {p,b}=await open('Lanternwood',1280,720)
const sys=(...args)=>{try{return execFileSync(args[0],args.slice(1),{encoding:'utf8'}).trim()}catch{return null}}
const report={build:createHash('sha256').update(fs.readFileSync('dist/Lanternwood.html')).digest('hex'),browser:b.version(),errors:[],external:[],health:[]}
p.on('pageerror',e=>report.errors.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))report.external.push(r.url())})
const bc=await b.newBrowserCDPSession()
const tick=async()=>{
 let ids=(await bc.send('SystemInfo.getProcessInfo')).processInfo.map(x=>x.id)
 let health=await p.evaluate(()=>({heap:performance.memory?.usedJSHeapSize,time:performance.now(),...game.stats,z:game.state.player.z,crossings:window.turns}))
 health.rssKB=sys('ps','-o','rss=','-p',ids.join(','))?.split(/\s+/).reduce((s,v)=>s+Number(v),0)
 health.free=sys('memory_pressure','-Q');health.swap=sys('sysctl','vm.swapusage')
 report.health.push(health)
 fs.writeFileSync('evidence/endurance-progress.log',JSON.stringify(report))
 console.log(new Date().toISOString(),health.frame,health.crossings)
}
try{
 await p.locator('nav button').first().click();await p.waitForTimeout(1200)
 await p.evaluate(()=>{
  const rows=[],events=[],key=(k,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k}))
  let north=true,last=0
  window.turns=0;key('w',true)
  if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(l=>events.push(...l.getEntries().map(v=>[v.startTime,v.duration]))).observe({type:'longtask'})
  function read(t){
   let z=game.state.player.z
   if(north?z<-1.65:z>5.7){key(north?'w':'s',false);north=!north;key(north?'w':'s',true);window.turns++}
   if(last)rows.push([t-last,game.stats.total,game.stats.npc,game.stats.audio])
   last=t;requestAnimationFrame(read)
  }
  window.summary=()=>{
   const sorted=i=>rows.map(a=>a[i]).sort((a,b)=>a-b)
   let d=sorted(0),q=(a,n)=>a[Math.floor(a.length*n)],duration=d.reduce((s,v)=>s+v,0)
   return {duration,frames:d.length,fps:1000*d.length/duration,median:q(d,.5),p95:q(d,.95),p99:q(d,.99),over25:d.filter(i=>i>25).length,over50:d.filter(i=>i>50).length,max:d.at(-1),cpuP95:q(sorted(1),.95),npcMax:sorted(2).at(-1),audioMax:sorted(3).at(-1),longTasks:events,crossings:window.turns}
  };requestAnimationFrame(read)
 })
 const start=Date.now();report.start=new Date(start)
 await tick()
 while(Date.now()-start<901000){await p.waitForTimeout(Math.max(1200,Math.min(30000,901000-Date.now()+100)));await tick()}
 report.summary=await p.evaluate(()=>summary());report.end=new Date();console.log(report.summary)
 fs.writeFileSync('evidence/sustained.json',JSON.stringify(report,null,1))
}finally{await b.close()}
