import {courses} from './route.js'
import {gatesFor} from './state.js'
import {clock,raceTime} from './ghost.js'

const $=id=>document.getElementById(id)
export function hideFinish(){
 $('finishScreen').hidden=true
 $('cinema').inert=false
}
export function showFinish(q,source,menu,again,review,message='',action='Watch again',reviewName='Review finish'){
 $('finishAgain').textContent=action
 $('finishReview').textContent=reviewName
 $('finishDetail').textContent=[q.mode==='gates'?'+'+2*(q.gate-q.score)+' s penalties':'',message].filter(Boolean).join('   ·   ')
 const race=q.mode==='gates'
 $('finishSource').textContent=source+'  /  '+courses[q.course]
 $('finishTitle').textContent=q.complete?'Run complete':'Replay ended'
 $('finishTime').textContent=clock(race?raceTime(q):q.ticks/120)
 $('finishLabel').textContent=race?'Race time':'Run time'
 $('finishGates').hidden=!race
 $('finishCount').textContent=q.score+' / '+gatesFor(q).length
 $('finishStyle').textContent=q.style.toLocaleString('en-US')
 $('finishMenu').onclick=()=>{hideFinish();menu()}
 $('finishAgain').onclick=()=>{hideFinish();again()}
 $('finishReview').hidden=!review
 $('finishReview').onclick=()=>{hideFinish();review?.()}
 $('cinema').inert=true
 $('finishScreen').hidden=false
 $('finishMenu').focus({preventScroll:true})
}
