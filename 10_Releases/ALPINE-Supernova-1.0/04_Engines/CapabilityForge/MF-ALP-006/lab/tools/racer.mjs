import {ridgeGates} from '../src/route.js'
import {gates} from '../src/state.js'
export async function steer(p,pace=0){
 await p.evaluate(({line,pace})=>{
  let current,tuck
  window.runLog=[]
  function key(code,down,q){
   window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   window.runLog.push([q.ticks,q.x,q.s,code,down])
  }
  function drive(){
   const {state:q,active}=alpine.inspect()
   const g=q.gate>=line.length?0:line[q.gate]+(pace===0?-1.28:pace===1?1.28:0)
   const err=g-q.x-q.heading*q.v*.35
   const next=!active||Math.abs(err)<.58?null:err<0?'ArrowLeft':'ArrowRight'
   if(current!==next){
    if(current)key(current,false,q)
    if(next)key(next,true,q)
    current=next
   }
   const fast=active&&(pace===0?q.s<30||q.s>213&&q.s<238:pace===1?q.s>133&&q.s<219||q.s>325:pace===2)
   if(tuck!==fast){key('KeyW',fast,q);tuck=fast}
   if(active)requestAnimationFrame(drive)
  }
  drive()
 },{line:(pace===2?gates:ridgeGates).map(g=>g.x),pace})
}
