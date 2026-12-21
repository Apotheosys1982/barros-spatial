import * as T from 'three'

// Game time, so a break in the pause menu doesn't change the scene.
export const regrowSeconds=18
export function grove(view,map,s){
 const land=view.land,k=s.kit,cover=land.cover,timers=k.regrowth??={}
 const bushes=map.objects.filter(o=>o.asset==='hedge').concat(land.shrubs)
 const active=new Map(),root=map.id+'/'
 for(const plant of bushes){
  const due=timers[root+plant.id]
  if(due>s.time){active.set(plant,due);cover.grow(plant.id,0)}
  else delete timers[root+plant.id]
 }
 const spray=leafPool(view.scene)
 function cut(o,p){
  if(active.has(o))return false
  const t=timers[root+o.id]=s.time+regrowSeconds
  active.set(o,t);cover.grow(o.id,0)
  const y=map.floor(o.x,o.z)
  spray.burst(o.x,y,o.z,p,o.pink)
  return true
 }
 function tick(dt){
  spray.update(dt,view.cam)
  for(const [o,end] of active){
   const u=(s.time-end+.64)/.64
   if(u<0)continue
   if(u>=1){
    cover.grow(o.id,1);active.delete(o);delete timers[root+o.id]
   }else cover.grow(o.id,u*u*(3-2*u))
  }
 }
 return {tick,cut,active,bushes,spray}
}

// A single bounded draw for tumbling, two-tone, stepped leaf silhouettes.
function leafPool(scene){
 const geometry=new T.BufferGeometry(),pos=[],rgb=[]
 const stamp=['   hh','  hhl',' hhll',' lll ','s    ']
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
  const v=stamp[y][x];if(v===' ')continue
  const c=v==='h'?1:v==='l'?.54:.2
  for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
   pos.push(x+a-2.5,2.5-y-b,0);rgb.push(c,c,c)
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),96)
 mesh.name='Lanternwood • Leaf flutter';mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
 const rows=Array.from({length:96},()=>({end:0,t:0})),dummy=new T.Object3D(),color=new T.Color()
 let cursor=0
 function burst(x,y,z,p,pink){
  const angle=Math.atan2(z-p.z,x-p.x)
  for(let i=0;i<24;i++){
   const r=Math.random,a=angle+2.4*i,s=.6+r()*1.78
   Object.assign(rows[cursor++%rows.length],{x,y,z,t:0,end:.72+r()*.58,
    vx:Math.cos(a)*s+.43*Math.cos(angle),vz:Math.sin(a)*s+.43*Math.sin(angle),
    vy:1.8+r()*3,size:.024+r()*.026,spin:r()*15-7,
    color:(pink?[0xff7bb8,0xffb5c5,0xf35896,0xffdb67]:[0xb9ec3b,0x64d333,0xffd43d,0x32ab63])[i%4]})
  }
 }
 function update(dt,camera){
  let n=0
  for(const q of rows){
   if(q.t>=q.end)continue
   const t=q.t+=dt,scale=q.size*Math.min(1,Math.max(0,q.end-t)*4)
   dummy.position.set(q.x+q.vx*t,q.y+Math.max(.06,.42+q.vy*t-4.55*t*t),q.z+q.vz*t)
   dummy.quaternion.copy(camera.quaternion);dummy.rotateZ(q.spin*t+q.vx)
   dummy.scale.set(scale*(.3+.7*Math.abs(Math.sin(t*8+q.vz))),scale,1)
   dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n++,color.set(q.color))
  }
  mesh.count=n
  if(n){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 return {burst,update,mesh}
}
