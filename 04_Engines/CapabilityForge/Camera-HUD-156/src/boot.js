(()=>{
 const $=id=>document.getElementById(id),video=$('intro'),toggle=$('movie'),menu=$('menu')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=motion.matches
 function label(){
  toggle.toggleAttribute('data-paused',video.paused)
  toggle.setAttribute('aria-label',video.paused?'Play intro video':'Pause intro video')
  $('movieLabel').textContent=video.paused?'PLAY':'PAUSE'
 }
 function sync(){
  if(paused||menu.classList.contains('casting')||document.hidden||menu.hidden||!menu.classList.contains('title')||$('steady').checked)video.pause()
  else video.play().catch(label)
  label()
 }
 toggle.onclick=()=>{paused=!video.paused;if(!paused)video.play().catch(label);else video.pause();label()}
 video.onplay=video.onpause=label
 new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['hidden','class']})
 document.addEventListener('visibilitychange',sync)
 motion.onchange=()=>{paused=motion.matches;sync()}
 $('steady').addEventListener('change',sync)
 sync()
 const fail=()=>{$('bootPhase').textContent='Could not start ALPINE. Check your connection and WebGL support.';$('retry').hidden=false;$('bar').hidden=true}
 $('retry').onclick=()=>location.reload()
 window.gameReady=()=>{$('panel').setAttribute('aria-busy','false');$('loading').hidden=true;sync()}
 window.gameFailed=fail
 function start(src){
  const js=document.createElement('script');js.src=src;js.onerror=fail
  js.onload=()=>{if(src.startsWith('blob:'))URL.revokeObjectURL(src)}
  document.body.append(js)
 }
 async function boot(){
  const src='__BUNDLE__'
  if(location.protocol==='file:'||!window.ReadableStream)return start(src)
  const res=await fetch(src)
  if(!res.ok)throw Error('Load failed')
  if(!res.body)return start(src)
  const reader=res.body.getReader(),parts=[]
  let bytes=0
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   parts.push(value);bytes+=value.length
   const n=Math.min(99,Math.floor(100*bytes/__SIZE__))
   $('bar').value=n;$('bootPhase').textContent='Loading mountain · '+n+'%'
  }
  $('bootPhase').textContent='Preparing rider…'
  start(URL.createObjectURL(new Blob(parts,{type:'text/javascript'})))
 }
 boot().catch(fail)
})()
