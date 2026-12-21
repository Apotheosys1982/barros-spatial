import {prints} from './thumbprint.js'
// No game dependency. A pointer owns one role from start through end.
export function recognize(options,send,clock=()=>performance.now()){
 const active=new Map()
 let last,pauseTimer,holdTimer,walkTimer
 function clear(){
  clearTimeout(walkTimer);clearTimeout(holdTimer);clearTimeout(pauseTimer)
  active.clear();last=null;send('cancel');send('stick',0,0)
 }
 function read(type,id,x,y,w,h){
  const now=clock()
  if(type==='down'){
   const role=(x<w/2)!==options.mirror?'move':'look'
   if(active.has(id)||[...active.values()].some(p=>p.role===role))return false
   const p={x,y,u:x,v:y,role,at:now,drag:false,held:false}
   active.set(id,p)
   if(role==='look'){
    const fire=()=>{p.held=true;clearTimeout(pauseTimer);send('hold')}
    if(last&&now-last.at<options.window&&Math.hypot(x-last.x,y-last.y)<Math.min(72,h*.18))fire()
    else if(options.assist)holdTimer=setTimeout(()=>{if(active.get(id)===p&&!p.drag&&active.size===1)fire()},390)
    last=null
   }
   if(active.size===2&&[...active.values()].every(v=>!v.drag&&!v.held)){
    clearTimeout(holdTimer)
    pauseTimer=setTimeout(()=>{if(active.size===2){clear();send('pause')}},650)
   }
   return true
  }
  const p=active.get(id)
  if(!p)return
  const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),age=now-p.at
  if(type!=='cancel'&&(p.drag||d>=9)){
   p.drag=true;clearTimeout(pauseTimer)
   if(p.role==='look'){
    clearTimeout(holdTimer)
    const gain=options.sensitivity*560/Math.max(270,h)
    send('look',(x-p.u)*gain,(y-p.v)*gain*.85)
   }else{
    const f=Math.min(1,(d-6)/(Math.min(60,h*.165)-6))/Math.max(1,d)
    const commit=()=>{p.walk=true;send('stick',dx*Math.max(0,f),-dy*Math.max(0,f))}
    clearTimeout(walkTimer)
    if(!p.walk&&age<110&&Math.abs(dy)>Math.abs(dx)*1.7)walkTimer=setTimeout(commit,110-age)
    else commit()
   }
   p.u=x;p.v=y
  }
  if(type==='move')return
  active.delete(id);clearTimeout(pauseTimer)
  if(p.role==='look'){
   clearTimeout(holdTimer)
   if(p.held)send(type==='cancel'?'cancel':'release')
   else if(type==='up'&&!p.drag&&age<330)last={at:now,x,y}
   else last=null
  }else{
   clearTimeout(walkTimer);send('stick',0,0)
   if(type==='cancel')return
   if(!p.drag&&age<330)send('tap')
   else if(age<245&&Math.abs(dy)>Math.max(46,Math.min(75,h*.13))&&Math.abs(dy)>Math.abs(dx)*1.7)send(dy<0?'up':'down')
  }
 }
 return {read,clear}
}
export function bind(canvas,playing,options,send){
 const g=recognize(options,send),show=prints(canvas.parentElement)
 for(const [ev,kind] of Object.entries({pointerdown:'down',pointermove:'move',pointerup:'up',pointercancel:'cancel',lostpointercapture:'cancel'})){
  canvas.addEventListener(ev,e=>{
   if(!playing()||e.pointerType==='mouse')return
   e.preventDefault()
   const accepted=g.read(kind,e.pointerId,e.clientX,e.clientY,innerWidth,innerHeight)
   if(accepted||kind==='cancel'||kind==='up')show(kind,e.pointerId,e.clientX)
   if(accepted&&e.isTrusted){
    try{canvas.setPointerCapture(e.pointerId)}catch{clear()}
   }
  })
 }
 const clear=()=>{g.clear();show('clear')}
 window.addEventListener('blur',clear)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 return clear
}
