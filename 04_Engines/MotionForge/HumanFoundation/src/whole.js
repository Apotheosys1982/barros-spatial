import {Vector3 as V,Quaternion as Q} from 'three'
import {toes,footKey} from './feet.js'
const up=new V(0,1,0),front=new V(0,0,1),rad=Math.PI/180
const point=(n,x,y,z)=>new V(x,y,z).applyQuaternion(n.q).add(n.p)
const sides=['Left','Right']
// Soft segment proxies, in kg fractions normalized at evaluation time.
export const masses=[['Pelvis','Lumbar',.145],['Lumbar','Thorax',.18],['Thorax','Cervical',.183],['Cervical','Head',.092]]
export function center(n){
 const com=new V();let mass=0
 const apply=(a,b,m)=>{mass+=m;com.addScaledVector(n[a].p,m*.5);com.addScaledVector(n[b].p,m*.5)}
 masses.forEach(v=>apply(...v))
 for(const s of sides)for(const [a,b,m] of [['Shoulder','Elbow',.028],['Elbow','Wrist',.017],['Wrist','Hand',.006],['Hip','Knee',.095],['Knee','Ankle',.041],['Ankle','Forefoot',.013]])apply(s+a,s+b,m)
 return com.divideScalar(mass)
}
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)
function hull(points){
 const a=[...points].sort((p,q)=>p.x-q.x||p.z-q.z)
 function half(list){const out=[];for(const p of list){while(out.length>1&&cross(out.at(-2),out.at(-1),p)<=1e-10)out.pop();out.push(p)}return out.slice(0,-1)}
 return a.length<=1?a:[...half(a),...half(a.reverse())]
}
export function inspect(state,settings={}){
 const n=state.nodes,com=center(n),supports=[],warnings=[],samples=[]
 const plane=state.board?up.clone().applyAxisAngle(new V(1,0,0),state.edge*rad):up
 const hit=(id,p,r=0,normal=plane,level=state.air*plane.y,face=null,tag='ground')=>{
  const site=p.addScaledVector(normal,-r),gap=site.dot(normal)-level
  const alignment=face?face.dot(normal):null
  const active=Math.abs(gap)<.012
  samples.push({id,site,gap,active,alignment,tag})
  if(active&&normal.y>.6)supports.push(site)
  if(gap<-.012)warnings.push(id+' below '+tag)
 }
 const axis=(k,x=0,y=1,z=0)=>new V(x,y,z).applyQuaternion(n[k].q)
 for(const s of sides){
  const a=n[s+'Ankle'],f=n[s+'Forefoot'],direction=axis(s+'Forefoot')
  hit(s+'Heel',n[s+'Heel'].p.clone(),.048,plane,undefined,axis(s+'Ankle'))
  for(const x of [-.04,.04])hit(s+'Pad'+(x<0?'A':'B'),point(f,x,0,0),.023,plane,undefined,direction)
  hit(s+'Forefoot',f.p.clone(),.027,plane,undefined,direction)
  for(const [name,,,,r] of toes){
   const k=s+name+'Tip'
   hit(k,n[k].p.clone(),r*.9,plane,undefined,axis(k))
  }
  const knee=n[s+'Knee'].p,e=n[s+'Elbow'].p,w=n[s+'Wrist']
  hit(s+'Knee',knee.clone(),.066)
  hit(s+'Shin',knee.clone().lerp(a.p,.38),.064)
  hit(s+'Elbow',e.clone(),.042)
  hit(s+'Forearm',e.clone().lerp(w.p,.46),.041)
  const pad=point(w,s==='Left'?-.024:.024,-.08,0),back=axis(s+'Wrist',s==='Left'?1:-1,0,0)
  if(settings.wall!=null)hit(s+'Palm',pad,0,new V(0,0,-1),-settings.wall,back,'wall')
  else if(!state.board)hit(s+'Palm',pad,0,up,0,back)
  const angle=(u,v,k)=>n[s+v].p.clone().sub(n[s+u].p).angleTo(n[s+k].p.clone().sub(n[s+v].p))/rad
  if(angle('Hip','Knee','Ankle')>166)warnings.push(s+' knee limit')
  if(angle('Shoulder','Elbow','Wrist')>156)warnings.push(s+' elbow limit')
  if(angle('Elbow','Wrist','Hand')>94)warnings.push(s+' wrist limit')
  if(n[s+'Shoulder'].p.distanceTo(n.Head.p)<.13)warnings.push(s+' shoulder clearance')
 }
 if(n.Thorax.p.y<.22&&axis('Thorax',0,0,1).y>.8){
  hit('Upper back',point(n.Thorax,0,.056,-.118))
  for(const side of sides)hit(side+'Scapula',point(n[side+'Scapula'],0,.022,-.05))
 }
 hit('Pelvis',n.Pelvis.p.clone(),settings.seat?.138:.125,up,settings.seat||0,null,settings.seat?'seat':'ground')
 for(const c of state.contacts)if(c.error>.004||c.result&&!c.result.locked)warnings.push(c.joint+' target')
 const polygon=hull(supports)
 const margin=polygon.length<3?null:Math.min(...polygon.map((a,i)=>{const b=polygon[(i+1)%polygon.length];return cross(a,b,com)/Math.max(.00001,Math.hypot(a.x-b.x,a.z-b.z))}))
 const loads={};let total=0
 for(const v of samples.filter(v=>v.active&&v.tag!=='wall')){
  const k=v.id.startsWith('Left')?'Left':v.id.startsWith('Right')?'Right':v.id==='Upper back'?'Back':'Seat'
  const wt=1/(.005+(com.x-v.site.x)**2+(com.z-v.site.z)**2)
  loads[k]=(loads[k]||0)+wt;total+=wt
 }
 for(const k in loads)loads[k]/=total
 return {com,polygon,margin,loads,samples,warnings,wall:settings.wall,seat:settings.seat,basis:state.board?'board':'floor'}
}
