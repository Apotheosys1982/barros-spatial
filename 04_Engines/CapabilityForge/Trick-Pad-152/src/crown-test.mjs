import {start,tick,finishFor,gatesFor,lipsFor,courses,raceTime,replay,padsFor,opponent} from '../local/sim.mjs'
import {duration,coast} from '../../../MotionForge/FinishForge/finish.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const log={lengths:{},films:[],trials:[],routes:[]}
for(const course in courses){
 const q=start('gates',1,'Mountain',course)
 log.lengths[course]=finishFor(q)
 const gates=gatesFor(q)
 assert(gates.every((g,i)=>g.s>0&&g.s<finishFor(q)&&(!i||g.s>gates[i-1].s)))
 for(const source of ['expert','challengers','expert4','expert5','expert6','expert7']){
  const lap=JSON.parse(fs.readFileSync('lab/src/'+source+'.json'))[course]
  if(!lap)continue
  const f=replay(lap),line=f.at(f.ticks)
  assert(line.complete&&(!('score'in lap)||line.score===lap.score),source+course)
  assert.equal(f.events.filter(e=>e.name==='RouteCompleted').length,1)
  const final=coast(line,duration)
  assert.equal(raceTime(line),raceTime(final));assert.equal(final.v,0)
  assert(final.s>line.s&&final.s-line.s<125)
  log.films.push([course,source,line.athlete,line.ticks,line.score,line.hits])
 }
 for(const pace of ['cruise','sport','expert']){
  const lap=opponent({athlete:'female',course,pace,surface:'Mountain'})
  assert(replay(lap).at(lap.ticks).complete)
 }
}
const {crown,...legacy}=log.lengths
assert.equal(new Set(Object.values(log.lengths)).size,6)
assert(crown>=1.6*Math.max(2115,...Object.values(legacy)))
for(const athlete of ['male','female'])for(const pace of ['cruise','sport','expert'])for(const mode of ['gates','free','freestyle'])for(const trick of [0,1,-1]){
 const q={...start(mode,1,'Mountain','crown',pace),athlete,s:3550,v:trick?45:19}
 const events=[]
 while(!q.complete&&q.ticks<6000){
  const move=!!trick&&q.s>3693
  tick(q,{tuck:!!trick,jump:move&&q.s<=3694,spin:move?2:0,flip:move?trick:0,grab:move?(trick>0?'Indy':'Weddle'):'',assist:false,steer:q.height?.23:0},e=>events.push({...e,s:q.s}))
  assert(Number.isFinite(q.x+q.height+q.s)&&q.height>=0)
 }
 const land=events.find(e=>e.name==='LandingCompleted'&&e.lip===9)
 assert(q.complete&&land&&land.seconds>=4&&land.seconds<=7&&q.s-land.s>=40&&!q.cool&&!q.height)
 assert.equal(land.flip,trick)
 assert.equal(land.grab,!!trick)
 log.trials.push({athlete,pace,mode,trick,seconds:land.seconds,margin:4000-land.s})
}
for(const x of [-10,-4,0,6,10]){
 const q={...start('gates',1,'Mountain','crown','sport'),s:1030,v:30,x}
 let lane
 while(q.s<2340&&q.ticks<10000){
  tick(q,{assist:false},e=>{if(e.name==='RouteFork')lane=e.lane})
  assert(q.height>0||![1120,1528,2205].some(l=>q.s>l+11&&q.s<l+(l===2205?59:32)&&(l!==2205||q.x> -5)),JSON.stringify([x,q.s,q.x]))
 }
 assert(q.s>=2340&&lane)
 log.routes.push({x,lane,time:q.ticks/120})
}
fs.writeFileSync('proof/trials.json',JSON.stringify(log,null,2))
console.log(log.lengths,log.trials.length,log.films.length,log.routes)
