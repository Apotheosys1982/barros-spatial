// A bounded, static orchard. Depth is shared with the opaque HDR pass. The fence
// is the physical proxy. Out-of-frustum objects remain eligible for mirror views.
import * as T from 'three'
import packed from './crown.json'
import {crown,orchard} from './tree.js'

const vertexShader=`
attribute vec4 centerWidth;
attribute vec3 pigment;
attribute vec3 encodedNormal;
uniform vec3 sunAxis,sunEnergy;
varying vec2 q;
varying vec3 radiance;
void main(){
  vec3 local=(centerWidth.xyz-.5)*2.88+vec3(0.,1.,0.);
  vec4 mv=modelViewMatrix*vec4(local,1.);
  // Rows of the perspective Jacobian in the camera tangent plane.
  // Transform the 3D ellipsoid, then factor its projected 2x2 covariance.
  mat3 B=mat3(modelViewMatrix)*mat3(1.,0.,0.,0.,.60,0.,0.,0.,1.)*(.026*centerWidth.w);
  vec3 u=vec3(1.,0.,mv.x/max(.01,-mv.z))*B;
  vec3 v=vec3(0.,1.,mv.y/max(.01,-mv.z))*B;
  float a=sqrt(max(1e-8,dot(u,u))), b=dot(u,v)/a;
  float c=sqrt(max(1e-8,dot(v,v)-b*b));
  q=position.xy*2.65;
  mv.xy+=vec2(a*q.x,b*q.x+c*q.y);
  gl_Position=projectionMatrix*mv;
  vec3 N=normalize(transpose(inverse(mat3(modelMatrix)))*(encodedNormal*2.-1.));
  vec3 energy=.36*vec3(.99,.945,.875)+sunEnergy*(.09+.81*max(0.,dot(N,sunAxis)));
  radiance=pigment*pigment*energy*leafTint;
}`
const fragmentShader=`
varying vec2 q;
varying vec3 radiance;
void main(){
 float a=.77*exp(-.5*dot(q,q));
 if(a<.029)discard;
 gl_FragColor=vec4(radiance,a);
}`

// Eight ordering sectors relative to the centre of the lot. Reuse across trees,
// avoiding per-frame allocations and changes of ordering while walking.
function layer(raw,sector){
 const angle=sector*Math.PI/4,dx=Math.sin(angle),dz=Math.cos(angle)
 const keys=Array.from({length:packed.cells},(_,i)=>i*10)
 const score=i=>dx*raw[i]+dz*raw[i+2]
 keys.sort((a,b)=>score(b)-score(a))
 const bytes=new Uint8Array(raw.length)
 keys.forEach((i,j)=>bytes.set(raw.subarray(i,i+10),j*10))
 const buf=new T.InstancedInterleavedBuffer(bytes,10)
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 for(let [key,n,o] of [['centerWidth',4,0],['pigment',3,4],['encodedNormal',3,7]]){
  g.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,o,true))
 }
 g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.63)
 g.instanceCount=packed.cells
 return g
}
export function gardenLayer(rf){
 const {scene,cam}=rf,sun=scene.children.find(o=>o.isDirectionalLight),trees=orchard()
 const root=new T.Group(),sunAxis=new T.Vector3(),sunEnergy=new T.Color()
 root.name='Western windbreak';scene.add(root)
 const frustum=new T.Frustum(),view=new T.Matrix4(),sphere=new T.Sphere()
 let mode='off',state='encoded',bytes=0,active=0,mesh=0,resumes=0,decodeMs=0,evictions=0
 function evict(){
  if(!root.children.length)return
  const unique=new Set()
  for(const item of root.children){unique.add(item.geometry);item.material.dispose()}
  root.clear();for(const g of unique)g.dispose()
  mesh=active=bytes=0;state='evicted';evictions++
 }
 function restore(){
  if(root.children.length||mode==='off')return
  const t=performance.now(),layers=[]
  let raw=null,template=null
  for(let [i,p] of trees.entries())for(const geometry of (mode==='hybrid'?['mesh','gaussian']:[mode])){
   let g,m
   if(geometry==='mesh'){
    if(!template){
     template=crown(mode==='hybrid')
     bytes+=template.index.array.byteLength+Object.values(template.attributes).reduce((n,a)=>n+a.array.byteLength,0)
    }
    mesh++
    g=template;m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.89,vertexColors:true,color:p.tint.clone().multiplyScalar(1.18)})
   }else{
    if(!raw){
     raw=Uint8Array.from(atob(packed.data),c=>c.charCodeAt(0))
     if(raw.length!==packed.cells*10||packed.stride!==10||packed.v!==1||packed.span!==2.88)throw Error('Unexpected crown payload')
    }
    const sector=Math.round((Math.atan2(p.x,p.z-3.5)-p.rotation)*4/Math.PI+16)%8
    if(!layers[sector]){layers[sector]=layer(raw,sector);bytes+=raw.byteLength+60}
    g=layers[sector]
    m=new T.ShaderMaterial({
     uniforms:{sunAxis:{value:sunAxis},sunEnergy:{value:sunEnergy},leafTint:{value:p.tint}},
     vertexShader:'uniform vec3 leafTint;\n'+vertexShader,fragmentShader,transparent:true,depthWrite:false
    })
   }
   m.name='Olea • windbreak'
   const item=new T.Mesh(g,m)
   item.name='Crown '+i+' '+geometry
   item.userData.featureID='planting/windbreak/'+i
   item.userData.representation=g===template?'mesh':'gaussian'
   if(g===template)item.userData.stableId=item.userData.featureID
   item.position.set(p.x,p.y,p.z);item.rotation.y=p.rotation;item.scale.set(p.size,p.h,p.size)
   item.matrixAutoUpdate=false;item.updateMatrix()
   root.add(item)
  }
  root.updateMatrixWorld(true);state='decoded';resumes++;decodeMs=performance.now()-t
 }
 function setMode(next){
  if(!['off','mesh','gaussian','hybrid'].includes(next))throw Error('Unknown grove mode '+next)
  if(next!==mode){evict();mode=next}
  restore()
 }
 function update(hints={}){
  if(mode==='off')return
  if(hints?.approachingGarden)restore()
  if(!root.children.length)return
  if(sun){
   sunAxis.copy(sun.position).sub(sun.target.position).normalize()
   sunEnergy.copy(sun.color).multiplyScalar(sun.intensity/Math.PI)
  }
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  active=0
  for(let item of root.children){
   sphere.copy(item.geometry.boundingSphere).applyMatrix4(item.matrixWorld)
   if(frustum.intersectsSphere(sphere))active++
  }
  state=active?'active':'dormant'
 }
 function stats(){
  return {mode,state,active,templates:root.children.length,mesh,gaussian:root.children.length-mesh,
   cellsPerTree:packed.cells,packedBytes:packed.cells*10,geometryBufferBytes:bytes,resumes,evictions,decodeMs}
 }
 function dispose(){evict();mode='off';root.removeFromParent()}
 const selection=new URLSearchParams(location.search).get('grove')
 setMode(['off','mesh','gaussian','hybrid'].includes(selection)?selection:(rf.spec.resources?.grove || 'off'))
 return {setMode,update,evict,restore,stats,dispose}
}
