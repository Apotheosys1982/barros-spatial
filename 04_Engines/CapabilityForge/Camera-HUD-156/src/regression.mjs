import {test} from './chrome.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {start,tick,race,runner,replay,finishFor,gatesFor,lipsFor,courses} from '../local/sim.mjs'
const base='barros.supernova.MF-ALP-014'
const expert=JSON.parse(fs.readFileSync('lab/src/expert.json'))
const report={cases:[],finish:[],legacy:[],films:[]}
process.env.APP='web/index.html'
await test(async p=>{
 p.setDefaultTimeout(20000)
 const tap=async id=>p.click('#'+id)
 const get=async()=>p.evaluate(()=>({inside:['finishMenu','finishAgain','finishReview'].every(id=>{
   const obj=document.getElementById(id)
   if(obj.hidden)return true
   const r=obj.getBoundingClientRect()
   return r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
  }),source:finishSource.innerText,time:finishTime.innerText,detail:finishDetail.innerText,s:alpine.inspect().state.s,title:finishTitle.innerText}))
 const ready=async()=>{await p.waitForFunction(()=>!finishScreen.hidden);const d=await get();assert(d.inside,JSON.stringify(d));return d}
 await tap('confirm')
 for(const [i,key] of ['crown','ridge','kestrel','basin','park','air'].entries()){
  if(i)await tap('nextTrail')
  assert.equal(await p.innerText('#trailName'),courses[key])
  await p.selectOption('#paceMode','expert')
  await tap('duelFilm')
  const shot=await p.evaluate(()=>{const c=alpine.cinema;c.play(false);return c.seek(137,'duel').shot})
  assert.equal(shot.vsAthlete,'male');assert.equal(shot.athlete,'female')
  await p.evaluate(()=>{const c=alpine.cinema;c.seek(c.end-600);c.play(true)})
  await p.waitForFunction(()=>!skipFinish.hidden)
  if(i===0)await p.keyboard.press('ArrowUp')
  else await tap('skipFinish')
  const d=await ready()
  assert(/wins|Tie/.test(d.detail))
  report.films.push(d)
  if(i===0){
   await tap('finishReview')
   assert(await p.evaluate(()=>+scrub.value===alpine.cinema.end-576-480&&finishScreen.hidden))
   await p.evaluate(()=>alpine.cinema.seek(+scrub.max))
   await tap('finishAgain')
   await p.waitForFunction(()=>alpine.cinema.state.ticks<240)
   await tap('closeCut')
  }else await tap('finishMenu')
 }
 for(const v of [4,5,6,7]){
  const lap=JSON.parse(fs.readFileSync('lab/src/expert'+v+'.json')).ridge
  await p.setInputFiles('#fileLap',{name:'archive.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({lap}))})
  await p.waitForFunction(()=>alpine.cinema.active)
  await p.evaluate(()=>alpine.cinema.seek(alpine.cinema.end))
  const d=await ready();assert.match(d.title,/complete/i);report.legacy.push({v,...d})
  await tap('finishMenu')
 }
 for(const [index,[mode,athlete,pace,versus,steady]] of [['gates','male','sport',true,false],['gates','female','sport',true,true],['free','male','cruise',false,false],['freestyle','female','expert',false,false]].entries()){
  const q={...start(mode,40+index,'Mountain','crown',pace),athlete,versus}
  const session=race(q)
  while(q.s<3977&&q.ticks<30000){
   const u={steer:0,tuck:true,assist:false}
   tick(q,u);session.step(q,u)
  }
  const checkpoint=runner(q).serialize()
  await p.evaluate(({base,checkpoint,tape,pace,steady})=>{
   localStorage.setItem(base,JSON.stringify({chosen:'crown',crownEdition:true,tucked:true,options:{steady,paceMode:pace},checkpoint,tape}))
  },{base,checkpoint,tape:session.checkpoint(),pace,steady})
  await p.reload()
  await p.waitForFunction(()=>window.alpine)
  await p.evaluate(()=>{
   const orig=Storage.prototype.setItem
   window.writes=[]
   Storage.prototype.setItem=function(k,v){if(k.endsWith('.last')||k.includes('.ghost.'))writes.push(k);return orig.call(this,k,v)}
  })
  await tap('confirm');await tap('resume')
  await p.waitForFunction(()=>alpine.inspect().active)
  const ghost=await p.evaluate(()=>!!alpine.inspect().ghost)
  if(index===1)assert(ghost)
  await p.waitForFunction(()=>alpine.inspect().state.complete)
  const read=()=>p.evaluate(()=>{const x=alpine.inspect();return {ticks:x.state.ticks,commits:[...writes],events:x.events.filter(e=>e.name==='RouteCompleted').length}})
  const before=await read()
  assert.equal(before.events,1)
  assert.equal(before.commits.filter(k=>k.endsWith('.last')).length,1)
  if(index===0)assert.equal(before.commits.filter(k=>k.includes('.ghost.')).length,1)
  if(index===2)await tap('skipFinish')
  const d=await ready()
  assert.deepEqual(before,await read())
  assert.equal(d.s,4000)
  report.finish.push({mode,athlete,pace,versus,steady,ghost,...d,...before})
  await p.screenshot({path:'proof/finish-'+index+'.jpg'})
  await tap('finishReview');await p.waitForFunction(()=>alpine.cinema.active)
  const complete=await p.evaluate(()=>{const d=alpine.cinema;d.play(false);return d.seek(d.end).q.complete})
  assert(complete)
  await tap('finishMenu')
 }
 await tap('free');await p.waitForFunction(()=>alpine.inspect().active)
 await p.keyboard.press('Space');await p.waitForFunction(()=>alpine.inspect().state.height>.1)
 await tap('pause')
 assert(await p.isVisible('#resume'))
 report.directJump=true
},844,390)
fs.writeFileSync('proof/regression.json',JSON.stringify(report,null,2))
