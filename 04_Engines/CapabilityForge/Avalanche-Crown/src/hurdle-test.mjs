import assert from 'node:assert/strict'
import fs from 'node:fs'
import {start,tick,replay,courses,hurdles,runner,blinking,lipsFor} from '../local/sim.mjs'
const result={locations:0,checks:0,legacy:0,experts:{},failures:[]}
for(const course in courses){
 const markers=hurdles(start('free',0,'Packed',course))
 result.locations+=markers.length
 for(const [x,s] of markers){
  assert(lipsFor(course).find(d=>d>s)-s>=32)
  for(const mode of ['gates','free','freestyle','versus'])for(const athlete of ['female','male'])for(const action of ['hop','late','miss','avoid']){
   const a={...start(mode==='versus'?'gates':mode,1,'Groomed',course,'sport'),s:s-12,x:action==='avoid'?x+4.7:x,v:19,athlete,versus:mode==='versus'}
   const control={...a,revision:6}
   const events=[]
   for(let i=0;i<220;i++){
    const u={steer:a.s>s+.1?.46:0,jump:action==='hop'&&i===8||action==='late'&&s-a.s<.3&&a.s<s}
    tick(a,u,e=>events.push(e))
    tick(control,u)
    const normal=q=>{const {missedAt,revision,seq,...rest}=q;return rest}
    assert.deepEqual(normal(a),normal(control))
    if(a.s>s+7)break
   }
   const outcome=events.filter(e=>e.name.startsWith('Hurdle')).map(e=>e.name)
   const expected=action==='avoid'?[]:[action==='hop'?'HurdleCleared':'HurdleMissed']
   if(outcome.join()!==expected.join())result.failures.push({course,s,action,outcome})
   result.checks++
  }
 }
 const laps=JSON.parse(fs.readFileSync('lab/src/expert.json')),live=replay(laps[course])
 const end=live.at(live.ticks)
 const bars=live.events.filter(e=>e.name.startsWith('Hurdle'))
 assert(end.complete&&end.score===end.gate&&bars.every(e=>e.name==='HurdleCleared'))
 result.experts[course]={cleared:bars.length,bypassed:markers.length-bars.length,score:end.score}
 for(const version of [4,5,6]){
  const lap=JSON.parse(fs.readFileSync('lab/src/expert'+version+'.json'))[course]
  if(!lap)continue
  const tape=replay(lap)
  assert(tape.at(tape.ticks).complete&&!tape.events.some(e=>e.name.startsWith('Hurdle')))
  result.legacy++
 }
}
const past=JSON.parse(runner().serialize())
past.q.revision=6;delete past.q.missedAt
const restored=runner();restored.restore(JSON.stringify(past))
assert(!hurdles(restored.state).length)
const blink=ticks=>blinking({ticks,missedAt:0})
assert(blink(0)&&!blink(12)&&blink(40)&&!blink(56)&&blink(80)&&!blink(108))
fs.writeFileSync('proof/hurdles.json',JSON.stringify(result,null,2))
console.log(result.checks,result.experts,result.legacy,result.failures.slice(0,4))
assert.equal(result.failures.length,0)
