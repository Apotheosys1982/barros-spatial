import {courses,lipsFor} from './route.js'
import {padsFor} from './competition.js'
import {gatesFor,finishFor} from './state.js'
const $=id=>document.getElementById(id)
const order=Object.keys(courses)
export function gallery(change){
 const root=$('trails')
 let index=0,start=null,wheelAt=-Infinity
 function move(step){change(order[(index+step+order.length)%order.length])}
 $('prevTrail').onclick=()=>move(-1)
 $('nextTrail').onclick=()=>move(1)
 root.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();move(e.key==='ArrowLeft'?-1:1)
 }
 root.onwheel=e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return
  e.preventDefault()
  if(performance.now()-wheelAt>360)move(Math.sign(e.deltaX))
  wheelAt=performance.now()
 }
 root.onpointerdown=e=>{
  if(start||e.target.closest('button')||e.button!==0)return
  start={id:e.pointerId,x:e.clientX};root.setPointerCapture(e.pointerId)
 }
 root.onpointerup=e=>{
  if(e.pointerId!==start?.id)return
  const dx=e.clientX-start.x
  if(Math.abs(dx)>32)move(-Math.sign(dx))
  start=null
 }
 root.onlostpointercapture=e=>{if(e.pointerId===start?.id)start=null}
 return id=>{
  index=order.indexOf(id)
  $('hero').alt=courses[id]+' course preview'
  $('boostCount').textContent=padsFor({course:id,revision:8}).length+' boosts'
  $('hero').src='./trail-'+id+'.jpg'
  $('trailName').textContent=courses[id]
  $('trailCount').textContent='TRAIL  0'+(index+1)+'  /  0'+order.length
  $('trailDetails').textContent=finishFor({course:id}).toLocaleString('en-US')+' m   ·   '+lipsFor(id).length+' jumps   ·   '+gatesFor({course:id}).length+' gates'
  $('marks').style.setProperty('--slide',index)
 }
}
