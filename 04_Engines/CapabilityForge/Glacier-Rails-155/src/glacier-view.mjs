import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const live=process.argv[2]==='live',b=await chromium.launch({channel:'chrome'}),errors=[]
const url=live?'https://alpine-supernova.netlify.app/?rails=155':pathToFileURL(process.cwd()+'/web/index.html').href
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
 await p.goto(url,{timeout:105000})
 await p.waitForFunction(()=>window.alpine,null,{timeout:120000})
 assert((await p.content()).includes(fs.readdirSync('web').find(f=>f.endsWith('.js'))))
 await p.tap('#confirm')
 await p.selectOption('#paceMode','sport')
 assert(!await p.isVisible('#duelFilm'))
 await p.selectOption('#paceMode','expert')
 await p.tap('#duelFilm')
 const results=[]
 for(const [name,point] of [['first',0],['second',1],['rails',3970],['exit',4310],['drop',9]]){
 const r=await p.evaluate(point=>{
  const c=alpine.cinema;c.play(false)
  const e=c.events.find(e=>e.name==='LandingCompleted'&&e.lip===point)
  const {q,shot}=c.seek(e?Math.round(e.tick-65*e.seconds):point)
  return {s:q.s,version:q.revision,grind:q.grind,grab:q.grabbing,hold:q.grab,v:q.v,move:document.querySelector('#move').innerText,vs:shot.vsAthlete,w:document.documentElement.scrollWidth}
 },point)
 console.log(name,r)
 results.push({name,...r})
 await p.screenshot({path:'proof/'+(live?'live-':'')+name+'.jpg',quality:92})
 }
 assert(results.slice(0,2).every(r=>r.hold>.9))
 assert.equal(Math.abs(results[2].grind),1);assert.equal(results[2].vs,'male')
 assert(results.every(r=>r.version===11&&r.w<=844))
 assert.deepEqual(errors,[])
 fs.writeFileSync('proof/'+(live?'live':'web')+'-films.json',JSON.stringify(results,null,2))
}finally{await b.close()}
