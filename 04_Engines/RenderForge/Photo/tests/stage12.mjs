import {offline} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {digest} from '../core/ir.js'
const dir='proof/stage/'
fs.mkdirSync(dir,{recursive:true})
await offline(async(page,build)=>{
 const evidence={build,views:[]}
 const geometry=await page.evaluate(()=>{
  const {scene,spec}=rf
  const groups={}
  for(const [key,d] of Object.entries(spec.assemblies)){
   const g=scene.getObjectByName(key),elements=[]
   g.traverse(m=>{
    if(!m.isMesh)return
    const {position:p,normal:n,uv}=m.geometry.attributes
    const idx=m.geometry.index
    if(!n||!uv||n.count!==p.count||uv.count!==p.count)throw Error('Vertex channel mismatch '+m.name)
    for(let a of [p,n,uv,idx,m.instanceMatrix,m.instanceColor].filter(Boolean))if(!a.array.every(Number.isFinite))throw Error('Nonfinite attribute')
    const q=i=>idx?idx.array[i]:i
    const point=a=>[p.getX(a),p.getY(a),p.getZ(a)]
    let collapsed=0,nonunit=0
    for(let i=0;i<p.count;i++)if(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)>.002)nonunit++
    for(let i=0;i<(idx?.count||p.count);i+=3){
     const a=point(q(i)),b=point(q(i+1)),c=point(q(i+2))
     if(![...a,...b,...c].every(Number.isFinite))throw Error('Out of bounds')
     const u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j])
     if(Math.hypot(...u.map((x,j)=>x*v[(j+1)%3]-v[j]*u[(j+1)%3]))<1e-11)collapsed++
    }
    elements.push({id:m.userData.stableId,name:m.name,material:m.material.name,vertices:p.count,faces:(idx?.count||p.count)/3,collapsed,nonunit})
   })
   groups[key]={zone:d.zone,bounds:rf.actual[key].bounds,elements}
  }
  return groups
 })
 evidence.geometry=geometry
 for(let zone of ['house','garden','rooms']){
  const cameras=JSON.parse(fs.readFileSync('art/'+(zone==='house'?'':zone+'/')+'views.json'))
  if(zone==='rooms'){
   const poses=JSON.parse(fs.readFileSync('scenes/arroyo.json')).cameras
   cameras[0]=['hero',...poses.find(p=>p[0]==='living').slice(1)]
   cameras[3]=poses.find(p=>p[0]==='bath')
  }
  for(let [id,pos,aim,fov] of cameras.slice(0,zone==='rooms'?4:3)){
   const {jpg,...obs}=await page.evaluate(({zone,id,pos,aim,fov})=>{
    const {scene,spec,gl,s,cam}=rf
    rf.resources.enabled=false
    for(let [name,obj] of Object.entries(spec.assemblies))scene.getObjectByName(name).visible=obj.zone===zone||(zone==='rooms'&&obj.zone==='house')
    rf.grove.setMode(zone==='garden'?'mesh':'off')
    cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
    gl.shadowMap.needsUpdate=true;rf.draw()
    return {zone,id,pos,aim,fov,error:gl.getContext().getError(),jpg:gl.domElement.toDataURL('image/jpeg',.945).split(',')[1]}
   },{zone,id,pos,aim,fov})
   assert.equal(obs.error,0)
   const f=dir+zone+'-'+id+'.jpg';fs.writeFileSync(f,Buffer.from(jpg,'base64'))
   evidence.views.push({...obs,f,hash:digest(f)})
  }
 }
 fs.writeFileSync(dir+'checks.json',JSON.stringify(evidence,null,2))
},'Arroyo.html',1600)
