import {start,tick,gates} from '../src/state.js'
export function drive(onFrame,input={},surface='Mountain'){
 const q=start('gates',1,surface),events=[]
 while(!q.complete&&q.ticks<7000){
  const g=gates[q.gate]
  tick(q,{steer:g?(g.x-q.x)*.22-q.heading*1.45:0,...input},e=>events.push({...e,s:q.s}))
  onFrame?.(q)
 }
 return {q,events}
}
