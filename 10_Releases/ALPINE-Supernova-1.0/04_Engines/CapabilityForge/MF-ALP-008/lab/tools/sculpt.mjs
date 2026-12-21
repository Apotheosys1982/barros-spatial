import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {athlete} from '../src/athlete.js'
import {start,tick,reversal} from '../src/state.js'
import assert from 'node:assert/strict'
const buffer=readFileSync('control/D.glb')
// Numerical deformation check only. Skip the embedded browser material when running in Node.
const n=buffer.readUInt32LE(12), doc=JSON.parse(buffer.subarray(20,20+n))
assert(doc.images.length && doc.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture))
doc.materials=doc.materials.map(m=>({name:m.name}));delete doc.textures;delete doc.images
const clean=Buffer.from(JSON.stringify(doc))
assert(clean.length<=n)
buffer.fill(32,20,20+n);clean.copy(buffer,20)
const model=await athlete(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
import {replay} from '../src/ghost.js'
const track=replay(JSON.parse(readFileSync('src/showcase.json')).lap)
const q={...track.at(2944),height:0,yaw:0,edge:0,corrected:true}
const coat=model.actors.find(o=>o.material.name==='Jacket')
const {skinIndex:index,skinWeight:weights,position:pos}=coat.geometry.attributes
const rig=coat.skeleton,p=model.update(q)
rig.update()
const bones=rig.bones.map((b,i)=>{
 const m=b.matrixWorld.clone().multiply(rig.boneInverses[i])
 const t=new T.Vector3().setFromMatrixPosition(m)
 const r=new T.Quaternion().setFromRotationMatrix(m)
 return {name:b.name,m,r,t}
})
const get=name=>bones.find(b=>b.name===name)
const vector=id=>new T.Vector3(p[id].x,p[id].z,-p[id].y)
const U=vector('RightShoulder'),E=vector('RightElbow'),W=vector('RightWrist')
const norm=new T.Vector3().subVectors(W,U).normalize()
console.log(pos.count,U,E,W)
const old=[],newPos=[],blend=[],deltas=new Float32Array(pos.count*3)
function project(b,v){return v.clone().applyQuaternion(b.r).add(b.t)}
// Transport chest twist into the outstretched sleeve instead of forcing every
// local section to roll independently about a world-up pole.
let parent=get('Chest')
for(const [name,to] of [['RightShoulder','RightElbow'],['RightElbow','RightWrist']]){
 const b=get(name),c=get(to)
 const rest=vector(name).applyMatrix4(b.m.clone().invert())
 const dir=vector(to).applyMatrix4(c.m.clone().invert()).sub(rest).normalize()
 const swing=new T.Quaternion().setFromUnitVectors(dir.applyQuaternion(parent.r),vector(to).sub(vector(name)).normalize())
 b.r=swing.multiply(parent.r)
 b.t=vector(name).sub(rest.applyQuaternion(b.r))
 parent=b
}
for(let i=0;i<pos.count;i++){
 const v=new T.Vector3().fromBufferAttribute(pos,i)
 const base=coat.getVertexPosition(i,new T.Vector3());old.push(base)
 const total=new T.Quaternion(0,0,0,0),dual=new T.Quaternion(0,0,0,0)
 let arm=0
 for(let j=0;j<4;j++){
  const b=bones[index.getComponent(i,j)],w=weights.getComponent(i,j)
  if(!w)continue
  if(['RightShoulder','RightElbow'].includes(b.name))arm+=w
  const k=w*(get('Chest').r.dot(b.r)<0?-1:1)
  const z=new T.Quaternion(b.t.x,b.t.y,b.t.z,0).multiply(b.r)
  for(const a of ['x','y','z','w']){total[a]+=b.r[a]*k;dual[a]+=z[a]*k*.5}
 }
 const len=total.length()
 total.normalize()
 const tr=dual.multiply(total.clone().conjugate())
 const u=v.clone().applyQuaternion(total).add(new T.Vector3(tr.x,tr.y,tr.z).multiplyScalar(2/len))
 const mask=T.MathUtils.smoothstep(arm,0,.22)
 const along=u.clone().sub(U).dot(norm)
 const center=along<.31?U.clone().lerp(E,along/.31):E.clone().lerp(W,(along-.31)/.27)
 const radial=u.clone().sub(center);radial.addScaledVector(norm,-radial.dot(norm))
 // Add deltoid fullness, soften the elbow and feather into the wrist opening.
 const fold=Math.sin(along*151+radial.x*21+radial.y*19)*.0036
 const cap=.021*Math.exp(-((along-.064)**2)/.018)
 const swell=.009*Math.exp(-((along-.304)**2)/.008)
 u.addScaledVector(radial.normalize(),(cap+swell+fold)*T.MathUtils.smoothstep(along,-.08,.04)*(1-T.MathUtils.smoothstep(along,.44,.548)))
 blend.push(mask);newPos.push(base.clone().lerp(u,mask))
}
const mesh=coat.geometry.index,neighbours=old.map(()=>new Set())
const groups=new Map()
for(let i=0;i<mesh.count;i+=3)for(let j=0;j<3;j++){
 const a=mesh.getX(i+j),b=mesh.getX(i+(j+1)%3);neighbours[a].add(b);neighbours[b].add(a)
}
for(let i=0;i<pos.count;i++){
 const key=new T.Vector3().fromBufferAttribute(pos,i).toArray().map(x=>x.toFixed(5)).join(',')
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(i)
}
for(const ids of groups.values())if(ids.length>1){
 const ns=new Set(ids.flatMap(i=>[...neighbours[i]]));for(const i of ids)neighbours[i]=ns
}
for(let pass=0;pass<8;pass++){
 const prev=newPos.slice()
 for(let i=0;i<pos.count;i++)if(blend[i]&&neighbours[i].size){
  const u=new T.Vector3()
  for(const j of neighbours[i])u.add(prev[j])
  newPos[i]=prev[i].clone().lerp(u.divideScalar(neighbours[i].size),.37*blend[i])
 }
}
for(let i=0;i<pos.count;i++)newPos[i].clone().sub(old[i]).toArray(deltas,3*i)
writeFileSync('src/weddle.bin',Buffer.from(deltas.buffer))
const data={count:pos.count,corrected:blend.filter(x=>x>0).length,shoulder:U,elbow:E,wrist:W,
 maxDelta:Math.max(...old.map((v,i)=>v.distanceTo(newPos[i])))}
writeFileSync('proof/sculpt.json',JSON.stringify(data,null,2))
console.log(data)
// Archive both sides of the correction with the original UVs and texture images.
const raw=readFileSync('control/D.glb'),length=raw.readUInt32LE(12)
for(const baked of [false,true]){
 const json=JSON.parse(raw.subarray(20,20+length)),binary=Buffer.from(raw.subarray(28+length))
 const nodes=json.nodes.filter(n=>n.mesh!==undefined)
 for(const node of nodes){
  const part=model.actors.find(o=>o.name===node.name.replaceAll(' ','_'))
  if(!part)throw Error(node.name)
  part.skeleton.update()
  const g=part.geometry.clone(),attr=g.attributes.position
  for(let i=0;i<attr.count;i++){
   const a=part===coat&&baked?newPos[i]:part.getVertexPosition(i,new T.Vector3())
   attr.setXYZ(i,a.x,a.y,a.z)
  }
  g.computeVertexNormals()
  if(part===coat&&baked){
   const a=g.attributes.normal
   const normal=new Float32Array(4*pos.count)
   for(const ids of groups.values()){
    const v=new T.Vector3()
    for(const i of ids)v.add(new T.Vector3().fromBufferAttribute(a,i))
    v.normalize()
    for(const i of ids){v.toArray(normal,4*i);normal[4*i+3]=blend[i]}
   }
   writeFileSync('src/yoke.bin',Buffer.from(normal.buffer))
  }
  const pr=json.meshes[node.mesh].primitives[0]
  for(const k of ['POSITION','NORMAL']){
   const a=json.accessors[pr.attributes[k]],v=json.bufferViews[a.bufferView],buf=g.attributes[k.toLowerCase()]
   assert(!v.byteStride||v.byteStride===12)
   Buffer.from(buf.array.buffer,buf.array.byteOffset,buf.array.byteLength).copy(binary,(a.byteOffset||0)+(v.byteOffset||0))
   if(k==='POSITION'){
    const box=new T.Box3().setFromBufferAttribute(buf)
    a.min=box.min.toArray();a.max=box.max.toArray()
   }
  }
  delete pr.attributes.JOINTS_0;delete pr.attributes.WEIGHTS_0;delete node.skin
 }
 json.nodes=nodes;json.scenes=[{nodes:nodes.map((_,i)=>i)}];json.scene=0;delete json.animations;delete json.skins
 const h=Buffer.from(JSON.stringify(json)),header=Buffer.concat([h,Buffer.alloc((-h.length)&3,32)])
 const glb=Buffer.concat([raw.subarray(0,20),header,raw.subarray(length+20,length+28),binary])
 glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(header.length,12)
 writeFileSync('../masters/'+(baked?'Target':'Aligned')+'.glb',glb)
}
