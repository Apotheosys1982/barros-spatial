// One pulse per down or change of swipe direction. Commands 1..7 are contacts,
// 8..13 are slides. Heel taps are 14/15 and their slides are 16/17. The simulation decides whether the rider is in the air.
export const padNames=['','Jump','Front flip','Backflip','↶ 360°','↷ 360°','Weddle','Indy','Melon','Stalefish']
const sectors=[5,9,3,8,4,6,2,7]
const cells=[6,2,7,4,1,5,14,3,15]
export function gestures(pad,send){
 const fingers=new Map()
 function point(p,e){
  const x=e.clientX-p.box.left,y=e.clientY-p.box.top
  pad.style.setProperty('--x',x+'px');pad.style.setProperty('--y',y+'px')
 }
 function segment(e){
  const p=fingers.get(e.pointerId)
  if(!p)return
  const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
  point(p,e)
  if(dx*dx+dy*dy<(p.last?144:49))return
  const code=sectors[(8+Math.round(Math.atan2(dy,dx)*4/Math.PI))%8]
  // A second direction must leave the previous sector by a small margin.
  // A pause also permits another deliberate swipe in the same direction.
  const angle=Math.atan2(dy,dx)
  const delta=Math.abs(Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle)))
  if(p.last&&code!==p.last&&delta<.49)return
  if(code!==p.last||e.timeStamp-p.time>320)send(code+(code>=8?8:6))
  p.time=e.timeStamp;p.angle=Math.round(angle*4/Math.PI)*Math.PI/4
  Object.assign(p,{x,y,last:code})
 }
 pad.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return
  e.preventDefault();e.stopPropagation()
  const x=e.clientX,y=e.clientY,box=pad.getBoundingClientRect()
  const col=Math.min(2,Math.max(0,Math.floor((x-box.left)*3/box.width)))
  const row=(y-box.top)/box.height
  const p={box,x,y,last:0}
  fingers.set(e.pointerId,p)
  send(cells[col+(row<1/3.4?0:row<2.4/3.4?3:6)])
  if(pad.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)pad.setPointerCapture(e.pointerId)
  pad.classList.add('dragging');point(p,e)
 }
 pad.onpointermove=e=>{
  for(const sample of e.getCoalescedEvents?.()||[])segment(sample)
  segment(e)
 }
 function release(e){
  fingers.delete(e.pointerId)
  if(!fingers.size)pad.classList.remove('dragging')
 }
 pad.onpointerup=e=>{segment(e);release(e)}
 pad.onpointercancel=pad.onlostpointercapture=release
 pad.oncontextmenu=e=>e.preventDefault()
 return ()=>{fingers.clear();pad.classList.remove('dragging')}
}
