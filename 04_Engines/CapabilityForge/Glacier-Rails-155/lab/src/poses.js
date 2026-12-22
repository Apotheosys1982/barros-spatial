import {prepareDeck,setDeck,loadFactor,pivot} from './contact.js'
import {textile} from './palette.js'
import {install,stabilize} from './cuff.js'
import bridges from './bridges.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import original from './bank.js'
import heels from './heels.js'
const bank={...original,...heels}
import {flow} from './flow.js'
// Register independent surfaces without equating their vertices or UVs.
// Sparse translation fields bring the outgoing and incoming landmarks
// toward the same board-space locations. No influence at a pure example.
async function surface(id,{bytes,weights,fit}){
 const gltf=await new GLTFLoader().parseAsync(bytes.slice().buffer,'')
 const {geometry:g,material}=gltf.scene.children[0]
 if(heels[id]){g.deleteAttribute('normal');g.computeVertexNormals();g.computeBoundingSphere()}
 else textile(id,material)
 g.translate(...fit.origin.map(n=>-n))
 const m=new T.Matrix4().set(...fit.basis[0],0,...fit.basis[1],0,...fit.basis[2],0,0,0,0,1)
 g.applyMatrix4(m)
 const pos=g.attributes.position,n=pos.count
 if(fit.balance)for(let i=0;i<n;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  if(fit.balance==='P03')pos.setX(i,x-.175*Math.max(0,y-.165))
  else{
   const t=T.MathUtils.smoothstep(y,.2,.55)
   pos.setXYZ(i,x*(1-.24*t)+.127*t,y-.24*Math.max(0,y-.24),z*(1-.24*t)-.068*t)
  }
 }
 if(n*8!==weights.length)throw Error('Atlas correspondence mismatch')
 const index=new Uint16Array(4*n),influence=new Float32Array(n*4)
 for(let j=0;j<n;j++)for(let i=0;i<4;i++){
  index[j*4+i]=weights[j*8+i];influence[j*4+i]=weights[j*8+4+i]/255
 }
 const guard=install(id,g,index,influence)
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(influence,4))
 const neighbors=[]
 g.morphTargetsRelative=true;g.morphAttributes.position=[]
 for(const [pair,bytes] of Object.entries(bridges)){
  const first=pair.slice(0,3),last=pair.slice(3)
  if(id!==first&&id!==last)continue
  const start=id===first?0:bytes.length-3*n
  const displacement=new Int8Array(bytes.buffer,bytes.byteOffset+start,3*n)
  g.morphAttributes.position.push(new T.BufferAttribute(Float32Array.from(displacement,(x,i)=>x*.001*(guard?1-guard[Math.floor(i/3)]:1)),3))
  neighbors.push(id===first?last:first)
 }
 if(!neighbors.length)delete g.morphAttributes.position
 prepareDeck(g,id)
 const model=new T.SkinnedMesh(g,material),nodes=Array.from({length:14},()=>new T.Bone())
 model.add(...nodes)
 model.bind(new T.Skeleton(nodes));model.normalizeSkinWeights()
 model.visible=false;model.frustumCulled=false;model.castShadow=true;model.receiveShadow=true
 return {model,nodes,neighbors,markers:fit.handles.map(v=>new T.Vector3(...v))}
}
export async function models(parent){
 const baked={}
 for(const [key,asset] of Object.entries(bank))baked[key]=await surface(key,asset)
 return copyModels(parent,null,null,baked)
}
export function copyModels(parent,shared,ice,baked){
 const poses={},board=new T.Group()
 parent.add(board)
 for(const [key,asset] of Object.entries(bank)){
  if(shared){
   const a=shared.surfaces[key]
   const model=new T.SkinnedMesh(a.model.geometry,ice||a.model.material),nodes=a.nodes.map(()=>new T.Bone())
   model.add(...nodes);model.bind(new T.Skeleton(nodes));model.visible=false
   model.frustumCulled=false;model.renderOrder=ice?4:0;model.castShadow=model.receiveShadow=!ice
   poses[key]={...a,nodes,model}
  }else poses[key]=baked[key]
  board.add(poses[key].model)
 }
 const display=(q,method,sample,bow)=>{
  if(display.current)display.current.visible=false
  if(method==='base'){display.current=null;return ''}
  const blend=sample?{[sample]:1}:flow(q)
  const keys=Object.keys(blend)
  const id=keys.reduce((a,b)=>blend[b]>blend[a]?b:a)
  const {model,nodes,markers}=poses[id]
  display.current=model;model.visible=true
  for(let i=0;i<10;i++){
   const d=nodes[i].position.set(0,0,0)
   if(method==='cut'||keys.length===1)continue
   for(const key of keys)if(key!==id){
    d.addScaledVector(poses[key].markers[i],blend[key]).addScaledVector(markers[i],-blend[key])
   }
  }
  for(const [i,key] of poses[id].neighbors.entries()){
   model.morphTargetInfluences[i]=method==='cut'?0:Math.min(1,2*(blend[key]||0))
  }
  if(!sample&&method==='atlas'&&blend.P01){
   const ripple=blend.P01*(.008*Math.sin(q.s*.58)+.004*Math.sin(q.s*1.41))
   for(const i of [0,1,2,3,4,5,6,7])nodes[i].position.y+=ripple*(i===7?.75:1)
   nodes[3].position.x+=ripple*1.8;nodes[6].position.x-=ripple*1.6
  }
  stabilize(id,nodes[13],blend,method,nodes[3].position)
  setDeck(model,q,bow)
  // Release the carving edge as the legs extend on the lip.
  const bankAngle=-q.edge*(.345-(.19+.155*(blend.P03||0))*loadFactor(q))*(1-Math.min(1,q.height*5))
  const tilt=.2*(blend.P06||0)
  board.rotation.set(tilt,-q.yaw,bankAngle,'YZX')
  board.position.y=q.height>0?.125*Math.abs(Math.sin(bankAngle)):pivot(model.geometry,bankAngle)
  display.triangles=model.geometry.index.count/3
  display.mix=blend
  return id
 }
 display.surfaces=poses
 display.hand=()=>{
  const v=new T.Vector3()
  for(const [k,f] of Object.entries(display.mix))v.addScaledVector(poses[k].markers[3],f)
  return board.localToWorld(v)
 }
 display.dispose=()=>Object.values(poses).forEach(p=>p.model.skeleton.dispose())
 return display
}
