import previous from './expert4.json'
import prior from './expert5.json'
import six from './expert6.json'
import laps from './expert.json'
export function expert(course,athlete,revision=7){
 const lap={...(revision===4?previous:revision===5?prior:revision===6?six:laps)[course],athlete}
 let index=0
 return {lap,command(q){
  if(q.ticks<lap.inputs[index][0]-1)index=0
  while(lap.inputs[index+1]?.[0]<=q.ticks+1)index++
  const [,steer,bits,spin,grab]=lap.inputs[index]
  return {steer,jump:!!(bits&4),tuck:!!(bits&1),brake:!!(bits&2),flip:bits&16?1:bits&32?-1:0,spin,grab,assist:false}
 }}
}
// The same shot is selected for a given tick even during reverse seeking.
export function directed(q,steady){
 if(steady)return {lens:'chase',back:false}
 const airborne=q.rampId>=0&&(q.jumpTick>=0||q.cool>0)
 const lens=airborne&&q.course==='air'&&q.rampId===3?'glacier':airborne?['aerial','reverse','hero','chase','low','aerial','hero','reverse','chase'][q.rampId%9]:
  q.s<18?'reveal':'chase'
 return {lens,back:lens==='reverse',distance:1}
}
