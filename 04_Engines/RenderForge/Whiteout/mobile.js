// Split at touchdown. Pointer ownership survives a thumb crossing the midpoint.
export const mobile=matchMedia('(pointer:coarse)').matches||(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&navigator.maxTouchPoints>0)
const field=document.getElementById('playfield'),guide=document.getElementById('install')
const portrait=()=>innerHeight>=innerWidth
const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches
const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement
// Installed web apps have no browser fullscreen element. Put only the active
// game in a modal surface, restoring the normal page when gameplay stops.
let layer
export function phoneSurface(active){
 if(!mobile||!standalone()||fullscreen())return
 if(active&&!layer){
 layer=document.createElement('dialog')
 layer.id='immersive'
 document.body.append(layer)
 layer.append(field)
 layer.showModal()
 }else if(!active&&layer){
 layer.close()
 document.body.prepend(field)
 layer.remove();layer=null
 }
}
export function configurePhone(canvas,playState,pause){
 field.prepend(canvas)
 if(!mobile)return
 document.documentElement.classList.add('mobile')
 const check=()=>{if(playState()&&(portrait()||!fullscreen()&&!standalone()||document.hidden))pause()}
 for(const e of ['visibilitychange','fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,check)
 window.addEventListener('resize',check)
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 guide.textContent=apple?'For fullscreen, open this link in Safari. Tap Share → Add to Home Screen, turn on Open as Web App, then launch WHITEOUT from its icon.':'Fullscreen unavailable. Open this page in your browser, install the app from the browser menu and launch it from its icon.'
 if(!standalone()&&!(field.requestFullscreen||field.webkitRequestFullscreen)){
 guide.hidden=false
 document.getElementById('instructions').textContent='Launch from your Home Screen for fullscreen play.'
 }
 document.getElementById('help').textContent='Left drag moves. Left tap throws a pulse grenade. Right drag looks. Right tap fires. Hold two fingers still to pause. Walk up to terminals to link. Jumping at the gate is automatic.'
}
export async function enterPhone(){
 if(portrait())return false
 if(!fullscreen()&&!standalone()){
 try{
 if(field.requestFullscreen)await field.requestFullscreen({navigationUI:'hide'})
 else if(field.webkitRequestFullscreen){field.webkitRequestFullscreen();await new Promise(ok=>setTimeout(ok,400))}
 }catch{}
 }
 if(!fullscreen()&&!standalone()){
 guide.hidden=false
 document.getElementById('instructions').textContent='Launch from your Home Screen for fullscreen play.'
 return false
 }
 guide.hidden=true
 try{screen.orientation?.lock('landscape').catch(()=>{})}catch{}
 return !portrait()
}
export function thumbs(canvas,pad,turn,playing,fire,throwPulse,pause){
 const touches=new Map()
 let timer
 const reset=()=>{clearTimeout(timer);touches.clear();pad.x=pad.y=0}
 canvas.addEventListener('pointerdown',e=>{
 if(!playing()||e.pointerType==='mouse')return
 e.preventDefault()
 const left=e.clientX<innerWidth/2
 if([...touches.values()].some(t=>t.left===left))return
 const t={left,x:e.clientX,y:e.clientY,u:e.clientX,v:e.clientY,drag:false,at:performance.now()}
 if(e.isTrusted)canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,t)
 if(touches.size===2&&[...touches.values()].every(t=>!t.drag)){
 timer=setTimeout(()=>{if(touches.size===2&&playing()){reset();pause()}},650)
 }
 })
 const motion=e=>{
 const t=touches.get(e.pointerId)
 if(!t||!playing())return
 const x=e.clientX-t.x,y=e.clientY-t.y,d=Math.hypot(x,y)
 if(!t.drag&&d<9)return
 clearTimeout(timer);t.drag=true
 if(t.left){
 const radius=Math.min(60,innerHeight*.165),f=Math.min(1,(d-6)/(radius-6))/Math.max(d,1)
 pad.x=x*Math.max(0,f);pad.y=-y*Math.max(0,f)
 }else{
 const gain=560/Math.max(270,innerHeight)
 turn((e.clientX-t.u)*gain,(e.clientY-t.v)*gain*.85)
 }
 t.u=e.clientX;t.v=e.clientY
 }
 canvas.addEventListener('pointermove',motion)
 const finish=e=>{
 const t=touches.get(e.pointerId)
 if(!t)return
 if(e.type==='pointerup')motion(e)
 clearTimeout(timer);touches.delete(e.pointerId)
 if(t.left)pad.x=pad.y=0
 if(e.type==='pointerup'&&!t.drag&&performance.now()-t.at<330&&playing()){
 if(t.left)throwPulse();else fire()
 }
 }
 for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,finish)
 return reset
}
