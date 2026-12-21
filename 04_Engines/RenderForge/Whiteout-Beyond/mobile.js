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
 document.getElementById('help').textContent='Left drag moves. Swipe up on the left to use the nearby object or toggle zoom when no prompt is visible. Flick down on the left to reset ammo. Left tap throws a glowing pulse ball. Right drag looks. Double-tap right for a burst. Keep the second touch down for repeated bursts and drag to steer. Hold two fingers still to pause. Swipe up near terminals to link. Jumping at the gate is automatic.'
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
import {bind} from './gestures.js'
export function thumbs(canvas,pad,turn,playing,fire,throwPulse,pause,toggleAim,reload,cancel){
 const opts={window:330,sensitivity:1,mirror:false,assist:false}
 const by=id=>document.getElementById(id)
 const save=()=>{
  opts.sensitivity=Number(by('gain').value);opts.window=by('wide').checked?460:330
  opts.mirror=by('mirror').checked;opts.assist=by('assist').checked
  by('gainText').textContent=Math.round(opts.sensitivity*100)+'%'
  const [a,b]=opts.mirror?['Right','Left']:['Left','Right']
  const hint=by('instructions')
  if(guide.hidden)hint.innerHTML=a+' · Move / ↑ Use or aim / ↓ Reset ammo / Tap orb<br>'+b+' · Look / Double-tap / Hold to repeat'
  by('lesson').innerHTML='<b>01 &nbsp; '+a+'</b> &nbsp; Drag to walk. Flick up to use a nearby object or zoom, down to reset ammo. Tap for a glowing orb.<br><b>02 &nbsp; '+b+'</b> &nbsp; Drag to look. Tap twice and keep the second touch down. Steer while holding. Lift to stop.'+(opts.assist?' Or hold still on this side alone for 0.4 s to fire.':'')+'<br><b>03 &nbsp; Both</b> &nbsp; Hold both thumbs still to pause. Swipe up near a terminal to connect.'
  try{localStorage.setItem('whiteout-gesture-1',JSON.stringify(opts))}catch{}
 }
 by('help').innerHTML='<button id="back">Done</button><strong>TOUCH GUIDE</strong><p id="lesson"></p><label>Look speed <input type="range" id="gain" min=".45" max="2" value="1" step=".05"><output id="gainText"></output></label><div id="choices"><label><input type="checkbox" id="mirror"> Left-handed</label><label><input type="checkbox" id="wide"> Slower double-tap</label><label><input type="checkbox" id="assist"> Hold to fire</label></div>'
 try{
  const v=JSON.parse(localStorage.getItem('whiteout-gesture-1'))
  if(v){by('gain').value=v.sensitivity;by('mirror').checked=v.mirror;by('assist').checked=v.assist;by('wide').checked=v.window===460}
 }catch{}
 by('controls').textContent='Touch guide'
 by('help').oninput=save;by('back').onclick=()=>by('help').hidden=true;save()
 return bind(canvas,playing,opts,(event,a,b)=>{
  switch(event){
   case 'stick':pad.x=a;pad.y=b;break
   case 'look':turn(a,b);break
   case 'tap':throwPulse();break
   case 'pause':pause();break
   case 'up':toggleAim();break
   case 'down':reload();break
   case 'hold':fire(true);break
   case 'release':fire(false);break
   case 'cancel':fire(false);cancel?.();break
  }
 })
}
