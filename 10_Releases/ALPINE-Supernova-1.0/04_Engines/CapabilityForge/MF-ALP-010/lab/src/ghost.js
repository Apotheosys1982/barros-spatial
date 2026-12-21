import {courses} from './route.js'
import {append,timeline} from '../../../../ReplayForge/timeline.mjs'
// Replay the exact commands applied at 120 Hz. No sampled screen coordinates,
// interpolation across jumps or dependence on display rate.
import {tick,start,gatesFor} from './state.js'
export const raceTime=q=>q.ticks/120+2*(q.gate-q.score)
export const clock=seconds=>{
 const c=Math.round(seconds*100)
 return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+'.'+String(c%100).padStart(2,'0')
}
const key=course=>'barros.alpine.ghost.10.'+course
const maxTicks=120*300
export function personalBest(course){
 try{
  const b=JSON.parse(localStorage.getItem(key(course)))
  if(b?.course===course&&b.mode==='gates'&&b.version===2&&Array.isArray(b.inputs)&&b.inputs[0]?.[0]===1&&b.inputs.length<=maxTicks&&
     Number.isInteger(b.ticks)&&b.ticks>0&&b.ticks<=maxTicks&&Number.isFinite(b.time)&&b.time>0&&
     b.inputs.every(([t,x,bits,spin,grab,surface],i)=>Number.isInteger(t)&&t>(b.inputs[i-1]?.[0]||0)&&t<=b.ticks&&
      Number.isFinite(x)&&Math.abs(x)<=1&&Number.isInteger(bits)&&bits>=0&&bits<16&&[-1,0,1].includes(spin)&&['','Indy','Weddle'].includes(grab)&&
      ['Mountain','Groomed','Packed','Rippled','Powder'].includes(surface)))return b
 }catch{}
 return null
}
export function race(initial,saved=null){
 const course=initial.course,best=initial.mode==="gates"?personalBest(course):null
 const inputs=saved?.inputs||[]
 const rival=best?replay(best):null
 let ghost=rival?.at(initial.ticks)||null
 return {
  best,get ghost(){return ghost},
  checkpoint:()=>({inputs}),
  step(q,u){
   const bits=(u.tuck?1:0)|(u.brake?2:0)|(u.jump?4:0)|(u.assist!==false?8:0)
   if(q.ticks<=maxTicks)append(inputs,q.ticks,q.requested,bits,u.spin||0,u.grab||'',q.surface)
   if(rival)ghost=rival.at(q.ticks)
  },
  tape:q=>({version:2,course,mode:q.mode,inputs,ticks:q.ticks,run:q.run}),
  finish(q){
   if(!q.complete||q.course!==course||q.mode!=='gates'||q.gate!==gatesFor(q).length)return ''
   const time=raceTime(q)
   if(q.ticks>maxTicks||inputs[0]?.[0]!==1)return 'Replay unavailable'
   if(best&&best.time<=time)return best.time===time?'Matched best':'+'+(time-best.time).toFixed(2)+' s'
   try{
    localStorage.setItem(key(course),JSON.stringify({version:2,mode:q.mode,course,inputs,time,ticks:q.ticks,score:q.score}))
    return best?'New best  −'+(best.time-time).toFixed(2)+' s':'First ghost saved'
   }catch{return 'Storage full · ghost unsaved'}
  }
 }
}

export function replay(b){
 if(b.version!==2||!Object.hasOwn(courses,b.course)||!['gates','freestyle'].includes(b.mode)||
  !Array.isArray(b.inputs)||b.inputs.length>maxTicks||!Number.isFinite(b.run??0)||
  !b.inputs.every(r=>Array.isArray(r)&&r.length===6&&Number.isFinite(r[1])&&Math.abs(r[1])<=1&&
   Number.isInteger(r[2])&&r[2]>=0&&r[2]<16&&[-1,0,1].includes(r[3])&&
   ['','Indy','Weddle'].includes(r[4])&&['Mountain','Groomed','Powder','Packed','Rippled'].includes(r[5])))throw Error('Unsupported lap')
 return timeline({initial:start(b.mode,b.run||0,b.inputs[0][5],b.course),inputs:b.inputs,ticks:b.ticks,hz:120,
  step(q,[,steer,bits,spin,grab,surface],emit){
   q.surface=surface
   tick(q,{steer,tuck:bits&1,brake:bits&2,jump:bits&4,assist:!!(bits&8),spin,grab},emit)
  }})
}
