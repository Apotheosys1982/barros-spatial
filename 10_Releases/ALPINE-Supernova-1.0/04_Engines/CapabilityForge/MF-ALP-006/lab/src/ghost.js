// Replay the exact commands applied at 120 Hz. No sampled screen coordinates,
// interpolation across jumps or dependence on display rate.
import {tick,start,gatesFor} from './state.js'
export const raceTime=q=>q.ticks/120+2*(q.gate-q.score)
export const clock=seconds=>{
 const c=Math.round(seconds*100)
 return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+'.'+String(c%100).padStart(2,'0')
}
const key=course=>'barros.alpine.ghost.1.'+course
const maxTicks=120*300
export function personalBest(course){
 try{
  const b=JSON.parse(localStorage.getItem(key(course)))
  if(b?.course===course&&b.version===1&&Array.isArray(b.inputs)&&b.inputs[0]?.[0]===1&&b.inputs.length<=maxTicks&&
     Number.isInteger(b.ticks)&&b.ticks>0&&b.ticks<=maxTicks&&Number.isFinite(b.time)&&b.time>0&&
     b.inputs.every(([t,x,bits,spin,grab,surface],i)=>Number.isInteger(t)&&t>(b.inputs[i-1]?.[0]||0)&&t<=b.ticks&&
      Number.isFinite(x)&&Math.abs(x)<=1&&Number.isInteger(bits)&&[-1,0,1].includes(spin)&&['','Indy','Weddle'].includes(grab)&&
      ['Mountain','Groomed','Packed','Rippled','Powder'].includes(surface)))return b
 }catch{}
 return null
}
export function race(initial,saved=null){
 const course=initial.course,best=personalBest(course)
 let inputs=saved?.inputs||[],last=inputs.at(-1),i=0,command={}
 let ghost=best?start('gates',0,best.inputs[0][5],course):null
 function advance(tickNumber){
  if(!ghost)return
  while(ghost.ticks<Math.min(tickNumber,best.ticks)&&!ghost.complete){
   const row=best.inputs[i]
   if(row&&row[0]===ghost.ticks+1){
    const [,steer,bits,spin,grab,surface]=row
    command={steer,tuck:bits&1,brake:bits&2,jump:bits&4,assist:!!(bits&8),spin,grab}
    ghost.surface=surface;i++
   }
   tick(ghost,command)
  }
 }
 advance(initial.ticks)
 return {
  best,get ghost(){return ghost},
  checkpoint:()=>({inputs}),
  step(q,u){
   const bits=(u.tuck?1:0)|(u.brake?2:0)|(u.jump?4:0)|(u.assist!==false?8:0)
   const row=[q.ticks,q.requested,bits,u.spin||0,u.grab||'',q.surface]
   if(q.ticks<=maxTicks&&(!last||row.some((v,k)=>k&&v!==last[k]))){inputs.push(row);last=row}
   advance(q.ticks)
  },
  finish(q){
   if(!q.complete||q.course!==course||q.mode!=='gates'||q.gate!==gatesFor(q).length)return ''
   const time=raceTime(q)
   if(q.ticks>maxTicks||inputs[0]?.[0]!==1)return 'Replay unavailable'
   if(best&&best.time<=time)return best.time===time?'Matched best':'+'+(time-best.time).toFixed(2)+' s'
   try{
    localStorage.setItem(key(course),JSON.stringify({version:1,course,inputs,time,ticks:q.ticks,score:q.score}))
    return best?'New best  −'+(best.time-time).toFixed(2)+' s':'First ghost saved'
   }catch{return 'Storage full · ghost unsaved'}
  }
 }
}
