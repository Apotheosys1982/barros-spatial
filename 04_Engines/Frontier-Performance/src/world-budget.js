import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {Activity,classify} from './simulation-forge.js'
export function budget(camera){
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(),eye=camera.position
 const court=new Activity('court'),mat=new Activity('deck')
 let interior=false,force=true
 function tier(o,x,y,z,radius=1.6){
  sphere.center.set(x,y,z);sphere.radius=radius
  const d=eye.distanceTo(sphere.center)-radius
  return classify(o.tier,d,force||frustum.intersectsSphere(sphere),interior)
 }
 return {tier,mat,court,
  start(rec){
   interior=rec?.hf.index>=0
   // The chase rig and party supply their final view later in this tick.
   force=!!rec?.party.active||!!rec?.bounce.size&&rec.bounce.has(rec.playerId)
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(rec){
    const s=rec.director.behind()?.sports
    court.tier=tier(court,-2,.5,.4,5)
    if(s){s.budget=court;s.hidden=interior}
    mat.advance(0,rec.bounce.size?tier(mat,8.05,1.2,1.45,3.7):4)
    rec.bounce.view=!rec.bounce.size||mat.tier<2
   }
  },
  dispose(){court.unload();mat.unload()}
 }
}
// Render-only instancing. Keep source meshes in place for inspection, selection,
// interaction, collision and individual isolation. Read current transforms on draw.
export function batchVilla(model){
 const groups=new Map(),sets=[],stitched=[]
 for(const m of model.children){
  if(!m.isMesh||m.isInstancedMesh||m.children.length||m.material.transparent||Array.isArray(m.material)||m.userData.cabinControl||!['BoxGeometry','RoundedBoxGeometry'].includes(m.geometry.type)||m.scale.x*m.scale.y*m.scale.z<=0)continue
  if(/Dining chair|Living rug|Lounge |Seat piping|Throw pillow|Reading console|Console books/.test(m.name))continue
  const k=[!!m.geometry.index,m.material.id,m.castShadow,m.receiveShadow,m.renderOrder,Math.floor(m.position.y/3)].join('/')
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(m)
 }
 for(const items of groups.values()){
  if(items.length<4)continue
  const a=items[0]
  if(items.some(m=>m.geometry!==a.geometry)){
   const saved=items.map(m=>{m.updateMatrix();return m.matrix.clone()})
   const inputs=items.map((m,i)=>m.geometry.clone().applyMatrix4(saved[i]))
   const geo=mergeGeometries(inputs)
   for(const g of inputs)g.dispose()
   if(!geo)continue
   const group=new T.Mesh(geo,a.material);group.name='Surface group / '+a.name
   group.castShadow=a.castShadow;group.receiveShadow=a.receiveShadow;group.visible=false
   group.renderOrder=a.renderOrder;model.add(group);stitched.push({group,items,saved})
   continue
  }
  const inst=new T.InstancedMesh(a.geometry,a.material,items.length)
  inst.name='Static group / '+a.name;inst.castShadow=a.castShadow;inst.receiveShadow=a.receiveShadow
  inst.renderOrder=a.renderOrder;inst.visible=false
  model.add(inst);sets.push({inst,items,active:[]})
 }
 return function draw(enter){
  for(const {items,saved,group} of stitched){
   if(enter){
    if(!items.every((m,i)=>{m.updateMatrix();return m.visible&&m.material===group.material&&m.matrix.equals(saved[i])}))continue
    group.visible=true;for(const m of items)m.visible=false
   }else if(group.visible){group.visible=false;for(const m of items)m.visible=true}
  }
  for(const {inst,items,active} of sets){
   if(enter){
    let dirty=false
    for(const m of items){
     if(!m.visible||m.material!==inst.material)continue
     m.updateMatrix()
     const a=inst.instanceMatrix.array,b=m.matrix.elements,j=active.length
     for(let i=0;i<16;i++)if(a[16*j+i]!==Math.fround(b[i])){inst.setMatrixAt(j,m.matrix);dirty=true;break}
     m.visible=false;active.push(m)
    }
    if(dirty||inst.count!==active.length){inst.count=active.length;inst.instanceMatrix.needsUpdate=true;inst.boundingSphere=null}
    inst.visible=!!inst.count
   }else{
    for(const m of active)m.visible=true
    inst.visible=false;active.length=0
   }
  }
 }
}
