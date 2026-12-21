import * as T from 'three'
// Convex cone from an eye through an opaque rectangle. All 8 corners
// must be strictly behind the rectangle and inside the cone.
export function hidden(b,p,walls){
 for(const [axis,q,min,max] of walls){
  const a=axis===0?'x':'z',c=axis===0?'z':'x',d=q-p[a]
  if(Math.abs(d)<.04||(d>0?b.min[a]<=q+.03:b.max[a]>=q-.03))continue
  let safe=true
  for(const k of [b.min,b.max]){
   const f=d/(k[a]-p[a])
   if(p[c]+(b.min[c]-p[c])*f<min||p[c]+(b.max[c]-p[c])*f>max||p.y+(b.min.y-p.y)*f<.04||p.y+(b.max.y-p.y)*f>2.72){safe=false;break}
  }
  if(safe)return true
 }
 return false
}
export function residency({scene,spec,gl,cam,s,grove}){
 const r=spec.resources
 if(!r)return {enabled:false,render:fn=>fn()}
 const F=new T.Frustum(),PV=new T.Matrix4(),p=cam.position,last=p.clone(),vel=new T.Vector3(),forward=new T.Vector3(),goal=new T.Vector3(),delta=new T.Vector3()
 const items=[],shower=new T.Box3(),mirror=new T.Box3(),groups=[],canopy=scene.getObjectByName('Western windbreak')
 for(const [key,{zone}] of Object.entries(spec.assemblies)){
  const root=scene.getObjectByName(key),list=[]
  root.traverse(o=>{
   if(!o.isMesh||!o.visible)return
   const b=new T.Box3().setFromObject(o)
   if(key==="bath"&&o.material.name==="glass")shower.union(b)
   if(o.material.name===spec.mirror.material)mirror.union(b)
   const g=o.geometry,bytes=[...Object.values(g.attributes),g.index,o.instanceMatrix,o.instanceColor].reduce((a,v)=>a+(v?.array.byteLength||0),0)
   const id=o.userData.stableId
   const e={id,o,b,bytes,cell:zone==='garden'?'garden':key==='kitchen'?'living':key,importance:r.priority[zone],radius:b.getSize(new T.Vector3()).length()*.5}
   items.push(e);list.push(e)
  })
  if(key!=='portal')groups.push({root,b:new T.Box3().setFromObject(root),list})
 }
 const stats={frames:0,frustum:0,occluded:0,skips:0,evicted:0,restored:0,geometry:items.reduce((a,v)=>a+v.bytes,0)}
 let time=0,ms=16,away=0,priorDemand=0
 const cell=({x,z})=>Math.abs(z)>2.8||x>4.5||x<spec.bounds.left?'garden':x<1.05?'living':z<-.61?'bath':'bedroom'
 let template=null
 const culled=[],canopyBounds=[]
 // Project all four guard-band rays. A single continuous wall must
 // intercept every ray. Only far, exterior-only canopy can sleep here.
 const rays=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([x,y])=>({x,y,d:new T.Vector3()}))
 function sealed(){
  for(const {x,y,d} of rays)d.set(1.02*x,1.02*y,.2).unproject(cam).sub(p).normalize()
  return r.occluders.some(([axis,q,min,max])=>rays.every(({d})=>{
   const a=axis===0?'x':'z',c=axis===0?'z':'x',u=(q-p[a])/d[a]
   const z=p[c]+u*d[c],y=p.y+u*d.y
   return u>cam.near*2&&u<5&&z>min&&z<max&&y>.04&&y<2.72
  }))
 }
 function render(fn){
  const now=performance.now(),dt=Math.min(.2,Math.max(.004,(now-time)*.001))
  if(time&&dt<.2)ms+=(dt*1000-ms)*.08
  time=now
  cam.updateMatrixWorld()
  F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const here=cell(p)
  vel.lerp(delta.subVectors(p,last).multiplyScalar(1/dt).clampLength(0,2.3),.26);last.copy(p)
  goal.copy(p).addScaledVector(vel,r.lookAhead).addScaledVector(cam.getWorldDirection(forward),1.1)
  const predicted=cell(goal),next=s.lookAhead&&cell({x:s.lookAhead[1],z:s.lookAhead[2]})
  const aux=s.facadeDemand?.(cam,F)||(shower.distanceToPoint(p)<3.15&&F.intersectsBox(shower))||gl.shadowMap.needsUpdate||gl.shadowMap.autoUpdate||(!mirror.isEmpty()&&s.planar!==false&&mirror.distanceToPoint(p)<4.65&&F.intersectsBox(mirror))
  const mask=api.enabled&&!aux
  if(canopy.children.length&&canopy.children[0].uuid!==template){
   template=canopy.children[0].uuid
   canopyBounds.length=0
   for(const o of canopy.children)canopyBounds.push(o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld).getBoundingBox(new T.Box3()))
  }
  const wall=mask&&here!=='garden'&&sealed()
  const demand=!mask||!canopyBounds.length||(!wall&&canopyBounds.some(b=>F.intersectsBox(b)&&!hidden(b,p,r.occluders)))
  const forecast=(!wall&&predicted==='garden')||here==='garden'||next==='garden'
  if(demand||forecast)away=0
  else if(!away)away=now
  // Retain longer with spare frame time. A hard memory hint only affects dormant data.
  // Projected, normal-mapped foreground detail gets priority under pressure.
  const pressure=gl.info.memory.geometries>500||ms>r.budgetMS
  priorDemand+=( (demand?0:stats.hot||0)-priorDemand)*.15
  const dwell=1000*r.idleSeconds*(pressure?1:2)*r.priority.garden/(1+.18*priorDemand)
  if(away&&now-away>dwell&&canopy.children.length){grove.evict();stats.evicted++}
  if(!canopy.children.length&&grove.stats().mode!=='off'&&(demand||forecast)){grove.restore();stats.restored++}
  grove.update({approachingGarden:forecast||demand})
  let active=0,frustum=0,occluded=0,hot=0,hotId=''
  const hide=o=>{if(mask&&o.visible){culled.push(o);o.visible=false}}
  if(!demand)hide(canopy)
  // Hot lists schedule restorable secondary detail. The master meshes, shadows,
  // collisions, probes and simulation remain pinned even if a cell is asleep.
  for(const group of groups){
   if(!F.intersectsBox(group.b)){frustum+=group.list.length;hide(group.root);continue}
   for(const v of group.list){
    if(!F.intersectsBox(v.b)){frustum++;hide(v.o);continue}
    if(hidden(v.b,p,r.occluders)){occluded++;hide(v.o);continue}
    active+=v.bytes
    const coverage=Math.min(1,(v.radius*cam.projectionMatrix.elements[5]/Math.max(.01,v.b.distanceToPoint(p)))**2)
    const score=coverage*v.importance*(here===v.cell?2:r.cells[here].includes(v.cell)?1.25:1)*(v.o.material.normalMap?1.25:1)
    if(score>hot){hot=score;hotId=v.id}
   }
  }
  Object.assign(stats,{frames:stats.frames+1,ms,here,predicted,next,aux,frustum,occluded,skips:culled.length,active,hotId,hot,forecast,demand,wall,pressure,dwell})
  try{fn()}finally{for(const o of culled)o.visible=true;culled.length=0}
 }
 const api={enabled:true,render,stats}
 return api
}
