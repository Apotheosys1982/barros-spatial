import {start} from './state.js'
const $=id=>document.getElementById(id)
export function casting(render,change){
 const store='barros.alpine.athlete.13'
 let selected='female',preview,az,origin
 try{if(localStorage.getItem(store)==='male')selected='male'}catch{}
 function draw(){
  if(!$('menu').classList.contains('casting')||!render())return
  render().draw({...start(),athlete:preview,compress:.12},{inspector:true,casting:true,az,method:'atlas',poseID:'P01'})
 }
 function pick(id){
  preview=id
  for(const key of ['male','female'])$(key).setAttribute('aria-pressed',key===id)
  draw()
 }
 function show(){
  $('menu').classList.add('casting')
  az=55;pick(selected)
 }
 function select(id){
  if(!['male','female'].includes(id))return
  selected=id
  try{localStorage.setItem(store,id)}catch{}
  $('menu').classList.remove('casting')
  $('change').textContent='Supernova  /  '+(id==='female'?'Female':'Male')+'     ·     Change rider'
  change(id)
 }
 $('change').onclick=show
 $('female').onclick=$('male').onclick=e=>pick(e.currentTarget.id)
 $('confirm').onclick=()=>select(preview)
 $('orbitLeft').onclick=()=>{az-=45;draw()}
 $('orbitRight').onclick=()=>{az+=45;draw()}
 const area=$('rotate')
 area.onpointerdown=e=>{origin=[e.clientX,az];area.setPointerCapture(e.pointerId)}
 area.onpointermove=e=>{if(origin){az=origin[1]-(e.clientX-origin[0])*.55;draw()}}
 area.onlostpointercapture=()=>origin=null
 addEventListener('resize',()=>requestAnimationFrame(draw))
 return {get current(){return selected},select,show}
}
