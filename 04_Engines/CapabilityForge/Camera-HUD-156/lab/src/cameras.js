import {directed} from './showcase.js'

const $=id=>document.getElementById(id)
const names={chase:'Chase',low:'Low pursuit',director:'Auto director',aerial:'Aerial',hero:'Hero',reverse:'Reverse',reveal:'Wide reveal',glacier:'Glacier',duel:'Competitive',pair:'Side by side',overhead:'Overhead',profile:'Side tracking'}
export function rideLens(q,opt,mode,look){
 if(look)return {lens:'chase',back:mode!=='reverse'}
 if(mode==='director')return directed(q,opt.steady)
 return {lens:mode,back:mode==='reverse'}
}
// Share the camera vocabulary across the HUD, settings and cinema.
export function cameraPanel(hold,resume,choose){
 const dialog=$('cameraPanel'),button=$('cameraButton'),picker=$('cameraOptions')
 const choices=[]
 for(const [id,name] of Object.entries(names)){
  for(const select of [$('lensLive'),$('lens')])if(!Array.from(select.options).some(o=>o.value===id))select.add(new Option(name,id))
  const item=document.createElement('button')
  item.textContent=name;item.value=id;item.type='button'
  item.onclick=()=>{choose(id);close(true)}
  choices.push(item);picker.append(item)
 }
 let current
 function display(id){
  current=names[id]?id:'chase'
  $('cameraName').textContent=names[current]
  button.setAttribute('aria-label','Camera, '+names[current])
  for(const item of choices)item.setAttribute('aria-pressed',String(item.value===current))
 }
 function show(){
  if(dialog.open||!hold())return
  dialog.showModal()
  choices.find(item=>item.value===current)?.focus({preventScroll:true})
 }
 function close(run){
  if(!dialog.open)return
  dialog.close()
  if(run)resume()
 }
 button.onclick=show
 $('closeCamera').onclick=()=>close(true)
 dialog.oncancel=e=>{e.preventDefault();close(true)}
 dialog.onclick=e=>{if(e.target===dialog)close(true)}
 return {show,display,dismiss:()=>close(false),get open(){return dialog.open}}
}
