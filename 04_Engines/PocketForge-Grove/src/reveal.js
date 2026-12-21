import * as T from 'three'

// Keep the world batched. An instance index maps back to one whole prop,
// including all its foliage, roof pieces, halo sprites and animated children.
export function reveal(scene,large=new Set()){
 const groups=new Map(),batches=[],hidden=new Set(),maskScene=new T.Scene()
 maskScene.background=new T.Color(0)
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthTest:false})
 const proxy=new T.Mesh(new T.BufferGeometry(),white),ray=new T.Raycaster(),hits=[],p=new T.Vector3(),dir=new T.Vector3(),sample=new T.Vector3()
 const parked=new T.Matrix4().makeTranslation(0,-500,0)
 
 function group(id){
  if(!groups.has(id))groups.set(id,{bounds:new T.Box3(),items:[],extra:[]})
  return groups.get(id)
 }
 function attach(id,obj){if(id!=null)group(id).extra.push(obj)}
 function batch(mesh,items){
  const b={mesh,items,rows:[]}
  batches.push(b)
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  const mat=mesh.material
  if(mat.alphaTest>0){
   const c=mat.map.image
   if(!mat.userData.pixels)mat.userData.pixels=c.getContext('2d').getImageData(0,0,c.width,c.height)
  }
  items.forEach(([matrix,,id],index)=>{
   if(id==null)return
   const prop=group(id),bounds=g.boundingBox.clone().applyMatrix4(matrix)
   prop.bounds.union(bounds)
   prop.items.push({b,index,matrix,bounds})
  })
  mesh.computeBoundingSphere()
 }
 function blocked(prop){
  if(!ray.ray.intersectsBox(prop.bounds))return false
  for(const item of prop.items){
   if(!ray.ray.intersectsBox(item.bounds))continue
   const {geometry,material}=item.b.mesh
   proxy.geometry=geometry;proxy.material=material;proxy.matrixWorld.copy(item.matrix)
   hits.length=0;proxy.raycast(ray,hits)
   const pixels=material.userData.pixels
   for(const h of hits){
    if(!pixels)return true
    const {width:w,height:l,data}=pixels
    const x=Math.min(w-1,Math.floor(h.uv.x*w)),y=Math.min(l-1,Math.floor((1-h.uv.y)*l))
    if(data[(y*w+x)*4+3]>=128)return true
   }
  }
  for(const obj of prop.extra)if(obj.isGroup){
   hits.length=0;ray.intersectObject(obj,true,hits);if(hits.length)return true
  }
  return false
 }
 function toggle(id,off){
  const prop=groups.get(id)
  for(const {b,index,matrix} of prop.items){
   b.mesh.setMatrixAt(index,off?parked:matrix);b.mesh.instanceMatrix.needsUpdate=true
  }
  for(const obj of prop.extra)obj.visible=!off
  if(off)hidden.add(id);else hidden.delete(id)
 }
 function sync(){
  for(const b of batches)b.rows.length=0
  for(const id of hidden)for(const item of groups.get(id).items)item.b.rows.push(item.matrix)
  for(const b of batches){
   if(b.rows.length&&(!b.copy||b.copy.instanceMatrix.count<b.rows.length)){
    if(b.copy){maskScene.remove(b.copy);b.copy.dispose()}
    const mat=b.mesh.material
    if(!b.material){
     b.material=mat.alphaTest?new T.MeshBasicMaterial({map:mat.map,alphaTest:.5,side:T.DoubleSide,depthTest:false}):white
     if(mat.alphaTest)b.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map,vMapUv).a;')
     }
    }
    b.copy=new T.InstancedMesh(b.mesh.geometry,b.material,Math.max(16,b.rows.length*2))
    b.copy.frustumCulled=false;maskScene.add(b.copy)
   }
   if(!b.copy)continue
   b.copy.count=b.rows.length;b.copy.visible=!!b.copy.count
   b.rows.forEach((matrix,i)=>b.copy.setMatrixAt(i,matrix))
   b.copy.instanceMatrix.needsUpdate=true
  }
 }
 function update(renderer,cam,body,enable,width,height,support){
  let changed=false
  cam.updateMatrixWorld()
  p.copy(body.position)
  const high=body.scale.y*.88
  for(const id of large){
   const prop=groups.get(id);if(!prop)continue
   const bounds=prop.bounds,was=hidden.has(id)
   let off=false
   if(enable&&id!==support&&bounds.max.y>p.y+.1&&bounds.max.z>p.z&&bounds.min.z<cam.position.z&&
     bounds.min.x<p.x+.48&&bounds.max.x>p.x-.48){
    // Stop at the visible sprite plane. Objects underneath or beyond Pip
    // cannot disappear just because their screen rectangles overlap.
    let coverage=0
    for(const h of [.48,.8,.17])for(const x of [0,-.24,.24]){
     if(off)break
     sample.set(p.x+x*(was?1.16:1),p.y+high*h,p.z)
     dir.subVectors(sample,cam.position)
     ray.far=dir.length()-.006;ray.set(cam.position,dir.normalize())
     if(blocked(prop)&&++coverage>=(was?2:4))off=true
    }
   }
   if(off!==was){toggle(id,off);changed=true}
  }
  if(changed)sync()
  if(!hidden.size)return false
  target.setSize(width,height)
  renderer.setRenderTarget(target);renderer.render(maskScene,cam)
  return true
 }
 // Reuse alpha-aware prop picking for target visibility, including when
 // trees are cut away. Only test the candidates the selector actually needs.
 function obscured(cam,ndc,solids){
  const endpoint=sample.copy(ndc).unproject(cam)
  ray.setFromCamera(ndc,cam)
  ray.far=ray.ray.origin.distanceTo(endpoint)-.06
  for(const id of solids){
   const prop=groups.get(id)
   if(prop&&!hidden.has(id)&&blocked(prop))return true
  }
  return false
 }
 function pick(caster){
  const hits=[]
  for(const b of batches)b.mesh.raycast(caster,hits)
  hits.sort((a,b)=>a.distance-b.distance)
  const hit=hits[0]
  if(hit)hit.objectId=batches.find(b=>b.mesh===hit.object).items[hit.instanceId][2]
  return hit
 }
 function dispose(){
  for(const b of batches){b.copy?.dispose();if(b.material!==white)b.material?.dispose()}
  maskScene.clear();white.dispose();target.dispose()
  proxy.geometry=null;proxy.material=null;groups.clear()
 }
 const growing=new T.Matrix4(),size=new T.Vector3()
 function grow(id,scale){
  const prop=groups.get(id)
  if(!prop)return
  for(const {b,index,matrix} of prop.items){
   growing.copy(matrix).scale(size.setScalar(scale))
   growing.elements[13]-=.32*(1-scale)
   b.mesh.setMatrixAt(index,scale?growing:parked)
   b.mesh.instanceMatrix.needsUpdate=true
  }
 }
 return {obscured,grow,attach,batch,update,hidden,target,pick,dispose}
}
