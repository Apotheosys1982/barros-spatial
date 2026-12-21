import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine17",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine17/'+name+'.jpg',quality:89})
const tap=sel=>p.tap(sel,{timeout:4000})
await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:130000})
await tap('#confirm')
const c=await p.context().newCDPSession(p)
const mode=live?'live':app?'app':'web'
const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
async function swipe(x,y,dx,dy,cancel=false){
 await send('Start',{x,y})
 await send('Move',{x:x+dx/2,y:y+dy/2})
 await send('Move',{x:x+dx,y:y+dy})
 await send(cancel?'Cancel':'End')
}
const before=JSON.parse(fs.readFileSync('proof/before.json'))
async function hud(label){
 const details=await p.evaluate(()=>{
   const rect=id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect(),s=getComputedStyle(el)
    return {x:r.x,right:r.right,y:r.y,bottom:r.bottom,box:s.backgroundColor,border:s.borderWidth,text:el.innerText}
   }
   return Object.fromEntries(['telemetry','actions','moves','results','pause','look','swipe','goal','feedback','air','dial','pace'].map(id=>[id,rect(id)]))
 })
 const {width,height}=p.viewportSize()
 for(const [id,r] of Object.entries(details)){
   assert(r.x>=-1&&r.right<=width+1&&r.y>=-1&&r.bottom<=height+1,id+' outside viewport')
   assert.equal(r.box,'rgba(0, 0, 0, 0)',id)
   assert.equal(r.border,'0px',id)
   if(width>700)assert(r.right<width*.37||r.x>width*.63,id+' blocks center')
 }
 for(const id of ['pause','look'])assert(details[id].bottom-details[id].y>=44)
 await pic(mode+'-'+label)
 report.runs.push({label,width,height,details})
}
await tap('#reversal')
await p.waitForFunction(()=>alpine.inspect().state.s>=30)
await hud('race')
await p.waitForFunction(()=>alpine.inspect().state.height>.2)
await hud('air')
await p.waitForFunction(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted'))
await hud('touchdown')
await tap('#look')
await p.waitForFunction(()=>!alpine.inspect().demo,null,{timeout:4000})
await tap('#pause')
report.cameras=[]
for(let i=0;i<4;i++){
 if(i)await tap('#nextTrail')
 await tap('#cinemaDemo')
 await p.evaluate(()=>alpine.cinema.play(false))
 const course=await p.evaluate(()=>alpine.cinema.state.course)
 const ticks=before[course].landings
 const frame=async(t,name)=>{
  const jpg=await p.evaluate(t=>{
   alpine.cinema.seek(t,'director')
   return document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1]
  },t)
  fs.writeFileSync('/tmp/alpine17/'+name+'.jpg',Buffer.from(jpg,'base64'))
 }
 const critical=before[course].views.landscape.tick
 await frame(critical,mode+'-'+course+'-fixed')
 if(mode==='web')for(const [j,t] of ticks.entries())await frame(t+16,'landing-'+course+'-'+String(j).padStart(2,'0'))
 report.cameras.push({course,critical})
 await tap('#closeCut')
}
assert.equal(new Set(report.cameras.map(c=>c.course)).size,4)
await p.setViewportSize({width:390,height:844})
await tap('#versus')
await p.waitForFunction(()=>alpine.inspect().state.ticks>8)
await hud('portrait')
await tap('#pause')
await p.setViewportSize({width:1280,height:800})
await tap('#free')
await p.touchscreen.tap(160,442)
await p.waitForFunction(()=>alpine.inspect().state.tucked,null,{timeout:4000})
await hud('desktop')
report.tuck=true
const pad=await p.locator('#swipe').boundingBox()
await swipe(pad.x+70,pad.y+70,52,0)
await p.waitForFunction(()=>!document.querySelector('#combo').hidden,null,{timeout:3000})
report.trick=await p.locator('#combo').innerText()
assert(report.trick.length>0)
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'.json',JSON.stringify(report,null,2))
console.log(mode,report.runs.map(d=>d.label),report.cameras,report.tuck)
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
