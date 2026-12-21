import * as T from 'three'
// Apply a compact set of pose-space displacements to the jacket, feathered
// through the surrounding yoke. Preserve the original UV split boundaries.
export function textile(o){
 const g=o.geometry,{position:p,skinIndex:b,skinWeight:w}=g.attributes
 const weights=[],set=new Map(),adj=[],nodes=[],index=g.index.array
 for(let i=0;i<p.count;i++){
  const key=new T.Vector3().fromBufferAttribute(p,i).toArray().map(x=>x.toFixed(5)).join()
  if(!set.has(key))set.set(key,new Set())
  adj.push(set.get(key))
  let mask=0
  for(let j=0;j<4;j++)if(/Shoulder|Elbow/.test(o.skeleton.bones[b.getComponent(i,j)].name))mask+=w.getComponent(i,j)
  weights.push(T.MathUtils.smoothstep(mask,0,.42))
  if(mask>0)nodes.push(i)
 }
 for(let i=0;i<index.length;i+=3)for(let j=0;j<3;j++){
  let a=index[i+j],d=index[i+(j+1)%3]
  adj[a].add(d);adj[d].add(a)
 }
 const offset=new T.BufferAttribute(new Float32Array(p.count*3),3)
 g.setAttribute('clothOffset',offset)
 const base=o.material.onBeforeCompile,enable={value:0}
 o.material.onBeforeCompile=s=>{
  base(s);s.uniforms.usePose=enable
  s.vertexShader='attribute vec3 clothOffset;uniform float usePose;\n'+s.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n transformed+=usePose*clothOffset;')
 }
 const d=[]
 function bake(pose,attr){
  const initial=attr.array.slice()
  const quats=o.skeleton.bones.map((bone,i)=>{
   const m=new T.Matrix4().multiplyMatrices(bone.matrixWorld,o.skeleton.boneInverses[i])
   const q=new T.Quaternion().setFromRotationMatrix(m)
   const t=new T.Quaternion(...new T.Vector3().setFromMatrixPosition(m).toArray(),0).multiply(q)
   return {q,t}
  })
  const total=new T.Quaternion(),dual=new T.Quaternion(),u=new T.Vector3()
  for(const i of nodes){
   const ref=quats[b.getX(i)].q
   total.set(0,0,0,0);dual.set(0,0,0,0)
   for(let j=0;j<4;j++){
    const {q,t}=quats[b.getComponent(i,j)],k=w.getComponent(i,j)*(q.dot(ref)<0?-1:1)
    for(const a of ['x','y','z','w']){total[a]+=q[a]*k;dual[a]+=t[a]*k}
   }
   const len=total.length();total.normalize()
   dual.multiply(total.clone().conjugate())
   u.fromBufferAttribute(p,i).applyQuaternion(total)
   u.x+=dual.x/len;u.y+=dual.y/len;u.z+=dual.z/len
   for(let j=0;j<3;j++)attr.array[i*3+j]=T.MathUtils.lerp(initial[i*3+j],u.getComponent(j),weights[i]*.82)
  }
  const src=attr.array
  for(let iter=0;iter<12;iter++){
   const prev=src.slice()
   for(const i of nodes)if(adj[i].size){
    let x=0,y=0,z=0
    for(const j of adj[i]){x+=prev[j*3];y+=prev[j*3+1];z+=prev[j*3+2]}
    const k=weights[i]*.43
    src[i*3]+=k*(x/adj[i].size-src[i*3]);src[i*3+1]+=k*(y/adj[i].size-src[i*3+1]);src[i*3+2]+=k*(z/adj[i].size-src[i*3+2])
   }
  }
  d.push(src.map((x,i)=>x-initial[i]))
 }
 function show(k,u,on){
  enable.value=on?1:0
  if(!on)return
  for(let j=0;j<offset.array.length;j++)offset.array[j]=T.MathUtils.lerp(d[k][j],d[k+1][j],u)
  offset.needsUpdate=true
 }
 return {bake,show,bytes:offset.array.byteLength*10}
}
