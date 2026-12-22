import {follow} from '../../../../MotionForge/FinishForge/finish.mjs'
import {paces,extended} from './competition.js'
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
const key=(course,pace,version=8)=>version>=8&&course!=='ridge'?'barros.alpine.ghost.18.'+pace+'.'+course:'barros.alpine.ghost.14.'+pace+'.'+course
const maxTicks=120*300
// Bit 10 marks simultaneous pad controls. Old tapes keep their original pacing.
const validBits=bits=>Number.isInteger(bits)&&bits>=0&&(bits<896||bits>=1088&&bits<2176)
export function personalBest(course,pace='sport',version=8){
 try{
  const b=JSON.parse(localStorage.getItem(key(course,pace,version)))
  if(b?.course===course&&b.mode==='gates'&&[4,5,6,7,8,9,10,11].includes(b.version)&&b.pace===pace&&Array.isArray(b.inputs)&&b.inputs[0]?.[0]===1&&b.inputs.length<=maxTicks&&
     Number.isInteger(b.ticks)&&b.ticks>0&&b.ticks<=maxTicks&&Number.isFinite(b.time)&&b.time>0&&
     b.inputs.every(([t,x,bits,spin,grab,surface],i)=>Number.isInteger(t)&&t>(b.inputs[i-1]?.[0]||0)&&t<=b.ticks&&
      Number.isFinite(x)&&Math.abs(x)<=1&&validBits(bits)&&[-2,-1,0,1,2].includes(spin)&&['','Indy','Weddle','Melon','Stalefish'].includes(grab)&&
      ['Mountain','Groomed','Packed','Rippled','Powder'].includes(surface)))return b
 }catch{}
 return null
}
export function race(initial,saved=null,prepared=null){
 if(saved||prepared?.course!==initial.course||prepared.pace!==initial.pace||prepared.athlete!==initial.athlete||prepared.surface!==initial.surface)prepared=null
 const {pace,course}=initial,best=initial.mode==="gates"?personalBest(course,pace,initial.revision):null
 const athlete=initial.athlete==='female'?'female':'male'
 const cpu=initial.versus?(saved?.cpu||prepared?.versus?.cpu||opponent(initial)):null
 const opponentFilm=cpu?prepared?.versus?.film||replay(cpu):null
 let challenger=opponentFilm?.at(initial.ticks)
 const inputs=saved?.inputs||[]
 const rival=best?(prepared?.best&&JSON.stringify(best)===JSON.stringify(prepared.best)?prepared.rival:replay(best)):null
 let ghost=rival?.at(initial.ticks)||null
 return {
  best,cpu,beyond:t=>({challenger:follow(opponentFilm,t),ghost:follow(rival,t)}),get challenger(){return challenger},get ghost(){return ghost},
  checkpoint:()=>({inputs,athlete,cpu}),
  step(q,u){
   const bits=(u.pad&&!u.legacyPad?1024:0)+((u.pad||0)<<6)|(u.flip===1?16:u.flip===-1?32:0)|(u.tuck?1:0)|(u.brake?2:0)|(u.jump?4:0)|(u.assist!==false?8:0)
   if(q.ticks<=maxTicks)append(inputs,q.ticks,q.requested,bits,u.spin||0,u.grab||'',q.surface)
   if(cpu)challenger=follow(opponentFilm,q.ticks)
   if(rival)ghost=follow(rival,q.ticks)
  },
  tape:q=>({version:q.revision,pace,athlete,course,mode:q.mode,inputs,ticks:q.ticks,run:q.run}),
  finish(q){
   if(!q.complete||q.course!==course||q.mode!=='gates'||q.gate!==gatesFor(q).length)return ''
   const time=raceTime(q)
   if(q.ticks>maxTicks||inputs[0]?.[0]!==1)return 'Replay unavailable'
   if(best&&best.time<=time)return best.time===time?'Matched best':'+'+(time-best.time).toFixed(2)+' s'
   try{
    localStorage.setItem(key(course,pace,q.revision),JSON.stringify({version:q.revision,pace,athlete,mode:q.mode,course,inputs,time,ticks:q.ticks,score:q.score}))
    return best?'New best  −'+(best.time-time).toFixed(2)+' s':'First ghost saved'
   }catch{return 'Storage full · ghost unsaved'}
  }
 }
}

export function replay(b){
 if(![2,3,4,5,6,7,8,9,10,11].includes(b.version)||b.version>=3&&!Object.hasOwn(paces,b.pace)||!Object.hasOwn(courses,b.course)||(b.course==='crown'&&b.version<8)||!['gates','freestyle','free'].includes(b.mode)||
  !Array.isArray(b.inputs)||b.inputs.length>maxTicks||!Number.isFinite(b.run??0)||
  !b.inputs.every(r=>Array.isArray(r)&&r.length===6&&Number.isFinite(r[1])&&Math.abs(r[1])<=1&&
   validBits(r[2])&&(b.version!==2||r[2]<16)&&[-2,-1,0,1,2].includes(r[3])&&
   ['','Indy','Weddle','Melon','Stalefish'].includes(r[4])&&['Mountain','Groomed','Powder','Packed','Rippled'].includes(r[5])))throw Error('Unsupported lap')
 return timeline({initial:{...start(b.mode,b.run||0,b.inputs[0][5],b.course,b.version===2?'classic':b.pace),revision:b.version,x:b.lane===2.75?2.75:0,athlete:b.athlete==='female'?'female':'male'},inputs:b.inputs,ticks:b.ticks,hz:120,
  step(q,[,steer,bits,spin,grab,surface],emit){
   q.surface=surface
   tick(q,{steer,pad:(bits>>6)-(bits>=1024?16:0),legacyPad:bits<1024,flip:bits&16?1:bits&32?-1:0,tuck:bits&1,brake:bits&2,jump:bits&4,assist:!!(bits&8),spin,grab},emit)
  }})
}

// A gate-seeking racer uses the player's physics and records its decisions once.
// The tape keeps paused races, highlights and backward seeks reproducible.
export function opponent(options){
 const plan=opponentSteps(options)
 let step
 do{step=plan.next()}while(!step.done)
 return step.value
}
export function* opponentSteps({athlete,course,pace,surface}){
 const q=start('gates',2,surface,course,pace),inputs=[],lane=2.75
 q.x=lane
 const gates=gatesFor(q)
 let steer=0,tuck=false
 while(!q.complete&&q.ticks<maxTicks){
  if(q.ticks%12===0){
   const g=gates[q.gate]
   // Faster rivals take a tighter line. Easier rivals run wide through selected corners.
   const wide=pace==='cruise'?4:pace==='sport'?7:99
   const goal=g?(q.gate%wide===3?g.x-Math.sign(g.x||1)*4.6:g.x):0
   const error=goal-q.x
   const remaining=Math.max(4,(g?.s||extended)-q.s)
   const angle=Math.atan2(error,Math.max(6,Math.min(remaining,14)))
   steer=Math.round(Math.max(-1,Math.min(1,angle*2.4-q.heading*.81))*32)/32
   tuck=pace!=='cruise'&&q.s>32&&Math.abs(steer)<.28&&q.s%122>51
  }
  append(inputs,q.ticks+1,steer,8+Number(tuck),0,'',surface)
  tick(q,{steer,tuck,assist:true})
  if(q.ticks%256===0)yield
 }
 if(!q.complete)throw Error('Unfinished rival')
 return {version:q.revision,athlete:athlete==='female'?'male':'female',course,pace,lane,mode:'gates',run:2,inputs,ticks:q.ticks,score:q.score,time:raceTime(q)}
}
