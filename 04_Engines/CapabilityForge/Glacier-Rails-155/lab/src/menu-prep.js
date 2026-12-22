// One disposable selection. No localStorage writes, gameplay time or live controls.
import {opponentSteps,replay,personalBest} from './ghost.js'
import {planDuel} from './duel.js'
import {expert} from './showcase.js'
import {start} from './state.js'
// Keep yielding to input and paints even when the menu video uses every idle frame.
const idle=f=>setTimeout(f,6)
export function menuPrep(visible){
 let job
 function cancel(){job=null}
 function take(course){
  const result=job?.course===course?job:null
  cancel()
  return result
 }
 function stage(renderer,course,athlete,options){
  const {paceMode:pace,surface}=options
  const j=job={course,athlete,pace,surface,steps:[],longest:0}
  const q={...start('gates',1,surface,course,pace),athlete}
  const other={...q,athlete:athlete==='female'?'male':'female',x:2.75}
  const draw=(r,extra={})=>renderer.draw(r,{...options,lens:options.lensLive,ghost:null,challenger:null,...extra})
  function* prepare(){
   // Show no warm-up poses in the picker, paused game or studio.
   if(document.getElementById('menu').classList.contains('title')){
    draw(q);j.steps.push('course');yield
    draw({...q,s:23,v:24,edge:.62,compress:.42},{challenger:{...other,s:24},ghost:options.raceGhost?{...other,s:21,x:-2}:null})
    j.steps.push('riders');yield
    for(const grabbing of ['Melon','Stalefish']){
     const air={s:43,v:31,flight:.5,height:1.4,grab:1,grabbing,compress:.8}
     draw({...q,...air},{challenger:{...other,...air,x:3}})
     yield
    }
    draw(q);yield
   }
   if(pace==='expert'){
    const data=yield* planDuel(course)
    const main=replay(data.lap);yield
    j.duel={data,main,cpu:replay(data.challenger)}
    j.steps.push('duel');yield
   }
   const best=personalBest(course,pace)
   if(best){j.best=best;j.rival=replay(best);j.steps.push('ghost');yield}
   const cpu=yield* opponentSteps(q)
   j.versus={cpu,film:replay(cpu)}
   j.steps.push('versus');yield
   j.film={main:replay(expert(course,athlete).lap)}
   j.steps.push('film')
  }
  const work=prepare()
  function next(){
   if(j!==job||!visible())return
   const t=performance.now()
   try{
    let done
    do{done=work.next().done}while(!done&&performance.now()-t<5)
    j.longest=Math.max(j.longest,Math.round(performance.now()-t))
    if(!done)idle(next)
   }catch(e){cancel();console.warn('Menu preparation skipped',e)}
  }
  setTimeout(()=>{if(j===job)idle(next)},100)
 }
 return {stage,take,cancel,status:()=>job&&({course:job.course,steps:job.steps.slice(),longest:job.longest})}
}
