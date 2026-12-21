import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine23",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine23/'+name+'.jpg',quality:89})
const tap=sel=>p.tap(sel,{timeout:4000})
const mode=live?'live':app?'app':'web'
async function watermark(label){
 const info=await p.evaluate(()=>{
  const mark=document.querySelector('#watermark'),r=mark.getBoundingClientRect(),s=getComputedStyle(mark)
  const x=r.x+r.width/2,y=r.y+r.height/2
  const through=s.pointerEvents==='none'&&!mark.contains(document.elementFromPoint(x,y))
  mark.style.pointerEvents='auto'
  const first=mark.contains(document.elementFromPoint(x,y))
  mark.style.removeProperty('pointer-events')
  return {through,first,opacity:+s.opacity,z:s.zIndex,text:mark.textContent,inside:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>8&&r.width>70}
 })
 assert(info.through&&info.first&&info.inside&&info.opacity>0&&info.opacity<1&&info.z==='2147483647'&&info.text==='BARROS Spatial',label+JSON.stringify(info))
 report.menus.push({label,...info})
}
await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await watermark('document')
await pic(mode+'-boot')
await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:130000})
await watermark('riders')
await pic(mode+'-riders')
await tap('#male')
await watermark('male')
await tap('#confirm')
await tap('#prefs')
await watermark('settings')
await tap('#prefs')
await tap('#cinemaDemo')
await p.evaluate(()=>alpine.cinema.play(false))
const download=p.waitForEvent('download')
await tap('#exportLap')
const tape=JSON.parse(fs.readFileSync(await (await download).path()))
await tap('#closeCut')
await p.locator('input[type=file]').setInputFiles({name:'duel.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...tape,opponent:tape.lap}))})
await p.selectOption('#lens','duel',{timeout:4000})
await watermark('competitive with duplicate ghost')
await tap('#closeCut')
for(const id of ['freestyle','gates','versus','free']){
 await tap('#'+id)
 await p.waitForFunction(()=>alpine.inspect().state.ticks>10)
 await watermark(id)
 await tap('#pause')
}
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'-views.json',JSON.stringify(report,null,2))
console.log(mode,report.menus.map(d=>d.label))
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
