import {Vector3} from 'three'

// Selection is independent of the walking destination. Manual locks persist
// until invalidated, automatic focus follows distance and facing with hysteresis.
export function targeting(view,scene,plants,round,s,reticle){
 const p=s.player,spots=scene.objects.filter(o=>o.practice)
 const point=new Vector3()
 const solids=scene.objects.filter(o=>!o.practice&&o.asset!=='hedge').map(o=>o.id)
 function visible(r){
  return r.visible??= !view.land.cover.obscured(view.cam,point.set(r.nx,r.ny,r.nz),solids)
 }
 let lock=null,auto=null,hover=null,slot=-1,rows=[]
 function reset(){
  lock=auto=hover=null;reticle.hidden=true;rows=[]
 }
 function scan(){
  const i=s.kit.slot
  if(slot!==i){reset();slot=i}
  if(i===1)return null
  const w=view.renderer.domElement.clientWidth,h=view.renderer.domElement.clientHeight
  const dir=p.dir*Math.PI/4,dx=Math.sin(dir),dz=Math.cos(dir)
  rows=[]
  function candidate(o){
   if(o.practice?round[o.id]:plants.active.has(o))return
   const x=o.x-p.x,z=o.z-p.z,d=Math.hypot(x,z)
   if(d>9.6)return
   const y=scene.floor(o.x,o.z)
   if(Math.abs(y-p.y)>2.2)return
   const size=o.practice?.64:o.asset==='hedge'?1.36:.85
   const q=point.set(o.x,y+(o.practice?.72:o.asset==='hedge'?.51:.3),o.z).project(view.cam)
   if(Math.abs(q.x)>.98||Math.abs(q.y)>.94||q.z>1)return
   const reach=i!==0||d<=1.84
   const score=d-.88*(x*dx+z*dz)/(d||1)-(o.practice?15:o.asset==='hedge'?1:0)-(auto===o?.23:0)
   rows.push({o,nx:q.x,ny:q.y,nz:q.z,score,d,reach,x:(q.x+1)*w*.5,y:(1-q.y)*h*.5,r:Math.max(15,Math.min(65,h*view.opt.zoom*size*.048))})
  }
  if(i>=2)spots.forEach(candidate)
  plants.bushes.forEach(candidate)
  const selected=rows.find(r=>r.o===lock&&visible(r))
  if(selected)return selected
  lock=null
  let best=rows.find(r=>r.o===hover&&r.reach&&visible(r))
  if(!best){
   hover=null
   for(const r of rows)if(r.reach&&(!best||r.score<best.score)&&visible(r))best=r
  }
  auto=best?.o
  return best
 }
 function pointer(x,y,pin){
  scan()
  let nearest=null,d=Infinity
  for(const r of rows){
   const dist=Math.hypot(x-r.x,y-r.y)
   if(dist<r.r+5&&dist<d&&visible(r)){d=dist;nearest=r}
  }
  if(pin){
   lock=nearest?.o||null;hover=null
   return !!lock
  }
  hover=nearest?.o||null
 }
 function cycle(){
  const current=scan()?.o
  const list=rows.filter(r=>(r.reach||r.o.asset==='hedge')&&visible(r)).sort((a,b)=>a.x-b.x||a.y-b.y)
  if(!list.length)return
  const pool=slot>=2&&list.some(r=>r.o.practice)?list.filter(r=>r.o.practice):list
  lock=pool[(pool.findIndex(r=>r.o===current)+1)%pool.length].o
 }
 function show(action){
  let row=scan()
  if(action)row=rows.find(r=>r.o===action.aim)
  reticle.hidden=!row
  if(!row)return
  const mode=!row.reach?'approach':lock===row.o?'locked':'auto'
  reticle.dataset.mode=mode;reticle.dataset.target=row.o.id
  Object.assign(reticle.style,{left:row.x+'px',top:row.y+'px',width:roundSize(row.r)+'px',height:roundSize(row.r)+'px'})
 }
 const roundSize=r=>Math.round(r*2+8)
 return {scan,show,cycle,pointer,reset,get locked(){return lock}}
}
