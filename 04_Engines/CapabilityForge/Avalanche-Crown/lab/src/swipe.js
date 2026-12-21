// One pointer owns tricks. Another may keep steering or braking throughout.
// Read changes of direction in a continuous finger path, and ignore straight
// follow-through. Lift and swipe the same way again to request a second spin.
export function gestures(pad,move){
 let p
 function segment(e){
  if(e.pointerId!==p?.id)return
  const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
  pad.style.setProperty('--x',x-pad.getBoundingClientRect().left+'px')
  pad.style.setProperty('--y',y-pad.getBoundingClientRect().top+'px')
  if(Math.hypot(dx,dy)<(p.code?11:9))return
  const k=(8+Math.round(Math.atan2(dy,dx)*4/Math.PI))%8
  const code=['KeyE','KeyF','KeyX','KeyG','KeyQ','KeyG','KeyZ','KeyF'][k]
  if(code!==p.code)move(code)
  p={id:p.id,x,y,code}
 }
 pad.onpointerdown=e=>{
  if(p||e.button!==0)return
  e.preventDefault();e.stopPropagation();pad.setPointerCapture(e.pointerId)
  p={id:e.pointerId,x:e.clientX,y:e.clientY}
  // Jump once at first contact. Keep this pointer to add tricks during takeoff.
  move('Space')
  pad.classList.add('dragging');segment(e)
 }
 pad.onpointermove=e=>{
  for(const sample of e.getCoalescedEvents?.()||[])segment(sample)
  segment(e)
 }
 pad.onpointerup=e=>{
  if(e.pointerId!==p?.id)return
  segment(e)
  cancel()
 }
 function cancel(){p=null;pad.classList.remove('dragging')}
 pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===p?.id)cancel()}
 return cancel
}
