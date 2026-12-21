import {start,tick,courses,lipsFor,replay,padsFor,runner,opponent,gatesFor} from '../local/sim.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const report={courses:{},examples:[],issues:[],checks:0}
function jump(course,index,speed,how,mode='free',athlete='female'){
 const lip=lipsFor(course)[index]
 const q={...start(mode,1,'Mountain',course,'expert'),s:lip-19,v:speed,athlete,versus:mode==='versus'}
 const events=[]
 for(let i=0;i<740;i++){
  const gap=lip-q.s,press=how==='hold'?gap<=13:how==='late'?gap<=.8:how==='gold'?gap<=6:false
  tick(q,{jump:press,tuck:speed>30,assist:false,spin:gap<9?1:0,grab:gap<9?'Weddle':''},e=>events.push(e))
  if(events.at(-1)?.name==='LandingCompleted'||events.some(e=>e.name==='LandingCompleted'&&e.lip>=0))break
 }
 const e=events.find(e=>e.name==='LandingCompleted'&&e.lip>=0)
 return {lip:e?.lip,seconds:e?.seconds,peak:e?.peak,delta:q.s-lip,pops:events.filter(e=>e.name==='PerfectPop').length}
}
for(const course of Object.keys(courses)){
 const lips=lipsFor(course),laps=JSON.parse(fs.readFileSync('lab/src/expert.json'))
 const lap=laps[course],run=replay(lap),end=run.at(lap.ticks)
 const events=run.events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0)
 report.courses[course]={landings:events.length,gates:end.score,boosts:end.hits,pops:events.filter(e=>e.pop).length}
 assert.equal(end.score,gatesFor(end).length)
 assert.equal(events.length,lips.length)
 for(const pace of ['cruise','sport','expert']){
  const tape=opponent({course,pace,athlete:'male',surface:'Mountain'})
  assert(replay(tape).at(tape.ticks).complete)
 }
 for(const [index,lip] of lips.entries()){
  for(const speed of [15,24,40,48]){
   const base=jump(course,index,speed,'none'),gold=jump(course,index,speed,'gold')
   if(!(gold.lip===index&&gold.pops===1&&base.pops===0&&gold.seconds>=base.seconds+.33&&gold.peak>base.peak))report.issues.push({course,index,speed,base,gold})
   report.checks++
   if(index===3&&speed===40)report.examples.push({course,base,gold})
   if(course==='air'&&[3,10].includes(index))assert(base.delta>51&&gold.delta>51)
  }
 }
 for(const mode of ['free','freestyle','gates','versus'])for(const who of ['male','female']){
  assert.equal(jump(course,0,40,'gold',mode,who).pops,1)
  assert.equal(jump(course,0,40,'hold',mode,who).pops,0)
  assert.equal(jump(course,0,40,'late',mode,who).pops,0)
 }
}
fs.writeFileSync('proof/ramps.json',JSON.stringify(report,null,2))
console.log(report.courses,report.checks,report.issues.length,report.issues.slice(0,2))
assert.equal(report.issues.length,0)
