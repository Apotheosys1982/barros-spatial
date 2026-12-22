import {rigDeck} from './contact.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {solve} from './kinematics.js'
import {gripFor} from './grips.js'
import {twoBone} from '../../../../MotionForge/two-bone.mjs'
import spec from './skeleton.json'
const V=(...a)=>new T.Vector3(...a),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),Q=()=>new T.Quaternion()
const diff=(a,b)=>a.clone().sub(b),plus=(a,b)=>a.clone().add(b)
const axis=(ax,angle)=>Q().setFromAxisAngle(ax,angle)
const rot=(v,q)=>v.clone().applyQuaternion(q)
const bind=Object.fromEntries(Object.entries(spec).map(([k,[x,y,z]])=>[k,V(x,z,-y)]))
const from=(k,l)=>diff(bind[l],bind[k])
const orientation=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const basis=(right,up)=>{
 const y=up.clone().normalize(),z=right.clone().cross(y).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
}
export function posture(q){
 // Retarget the original movement controls into an individual fixed-length skeleton.
 const raw=solve({...q,corrected:true}),v={}
 for(const [k,p] of Object.entries(raw))v[k]=V(p.x,p.z,-p.y)
 const pos={},turn={}
 const put=(name,p,rot)=>{pos[name]=p;turn[name]=rot}
 const attach=(parent,child,angle)=>put(child,plus(pos[parent],rot(from(parent,child),turn[parent])),angle)
 const across=diff(v.RailB,v.RailA).normalize(),along=diff(v.Nose,v.Tail).normalize()
 const up=across.clone().cross(along).normalize()
 const board=basis(along,up),ground=axis(Y,Math.PI/2-q.yaw)
 put('Board',v.BoardRoot,board)
 const grab=q.grab||0,g=gripFor(q)
 const heel=g.edge==='heel',melon=heel&&g.role==='lead'
 const rise=diff(v.Chest,v.Pelvis).normalize()
 const core=ground.clone().slerp(basis(rot(X,ground),rise),.94).multiply(axis(X,(melon?-.10:heel?-.16:.19)*grab))
 const twist=rot(X,ground.clone().multiply(axis(Y,-.54+(melon?.91:heel?.57:.40)*grab+.1*q.edge-.13*q.dip)))
 const chest=basis(twist,rise).multiply(axis(Z,(g.hand==='Left'?-1:1)*(melon?.79:heel?.69:.56)*grab))
 const hiprot=ground.clone().slerp(core,.22)
 const pelvis=v.Pelvis.clone()
 pelvis.y+=.019-.02*q.compress-(melon?.105:heel?.127:g.hand==='Left'?.096:.133)*grab
 // Lower the hips only as far as needed on edge-loaded extensions.
 // Resolve both soles before the spine so neither shin has to lengthen.
 for(const [s,dir] of [['Left',1],['Right',-1]]){
  const f=s+'Boot',h=s+'Thigh',k=s+'Shin'
  const sole=plus(pos.Board,rot(V(dir*.26,0,-.0015),board))
  const foot=board.clone().multiply(axis(Y,dir===1?.24:-.15))
  const ankle=plus(sole,rot(V(0,bind[f].y,bind[f].z),foot))
  put(f,ankle,foot)
  const delta=diff(plus(pelvis,rot(from('Pelvis',h),hiprot)),ankle)
  const length=from(h,k).length()+from(k,f).length()-.0002
  const rise=Math.sqrt(Math.max(0,length*length-delta.x*delta.x-delta.z*delta.z))
  pelvis.y-=Math.max(0,delta.y-rise)
 }
 put('Pelvis',pelvis,hiprot)
 attach('Pelvis','Spine',core)
 attach('Spine','Chest',chest)
 const head=axis(Y,Math.PI-q.heading-.32).multiply(axis(X,.10+.08*q.compress))
 attach('Chest','Head',head)
 const meter={contact:null,reach:0,stretch:0}
 for(const [s,dir] of [['Left',1],['Right',-1]]){
  const f=s+'Boot',h=s+'Thigh',k=s+'Shin',a=s+'Shoulder',e=s+'Elbow',w=s+'Wrist'
  const ankle=pos[f],foot=turn[f]
  const hip=plus(pelvis,rot(from('Pelvis',h),hiprot))
  const thigh=from(h,k),shin=from(k,f)
  const pole=rot(V(dir*(.46+(melon?.28*grab:0)),.08,1),ground)
  const d=hip.distanceTo(ankle),max=thigh.length()+shin.length()
  meter.stretch=Math.max(meter.stretch,d-max)
  const knee=twoBone(hip,plus(hip,diff(ankle,hip).clampLength(.075,max-.0001)),pole,thigh.length(),shin.length())
  const bone=(n,p,end,vec,reference)=>put(n,p,orientation(rot(vec,reference),diff(end,p)).multiply(reference))
  bone(h,hip,knee,thigh,foot);bone(k,knee,ankle,shin,foot)
  const shoulder=plus(pos.Chest,rot(from('Chest',a),chest))
  const upper=from(a,e),lower=from(e,w)
  const holds=g.hand===s
  const wrist=plus(shoulder,diff(v[w],v[a]))
  const gripPoint=plus(pos.Board,rot(V(g.local[1],.016,heel?-.127:.127),board))
  const gripAxis=rot(V(-dir*(melon?.26:.18),-.92,melon?.47:heel?.36:-.36).normalize(),board)
  const handDir=V(dir*.04,-1,.035).normalize()
  const palm=orientation(rot(handDir,board),gripAxis).multiply(board)
  const gripWrist=plus(gripPoint,gripAxis.clone().multiplyScalar(-.13))
  if(holds)wrist.lerp(gripWrist,grab)
  const reach=upper.length()+lower.length()
  if(holds)meter.reach=shoulder.distanceTo(gripWrist)-reach
  wrist.copy(plus(shoulder,diff(wrist,shoulder).clampLength(.11,reach-.003)))
  const outside=rot(V(dir*.76,-.42,-.88),ground)
  if(holds)outside.lerp(rot(V(dir*(melon?.32:.59),-.12,heel?-.88:.88),ground),grab)
  else outside.lerp(rot(V(dir*.25,.48,-.64),ground),grab)
  const elbow=twoBone(shoulder,wrist,outside,upper.length(),lower.length())
  bone(a,shoulder,elbow,upper,chest)
  bone(e,elbow,wrist,lower,chest)
  const arm=turn[e].clone()
  // Rotate palm normals around the forearm with no shortening.
  const down=diff(wrist,elbow).normalize()
  const normal=rot(V(-dir,0,0),arm).projectOnPlane(down).normalize()
  const goal=V(0,-1,0).projectOnPlane(down).normalize()
  const roll=Math.atan2(down.dot(normal.clone().cross(goal)),normal.dot(goal))
  let hand=axis(down,roll*(!holds?grab:0)).multiply(arm)
  if(holds)hand.slerp(palm,grab)
  put(w,wrist,hand)
  if(holds)meter.contact=plus(wrist,rot(handDir,hand).multiplyScalar(.13)).distanceTo(gripPoint)
 }
 // Bend from the tied root, keep each link at its bind length.
 let root=plus(pos.Head,rot(from('Head','Tail0'),head))
 const wind=q.hair||[]
 for(let i=0;i<8;i++){
  const u=i/7,lift=wind[i*4+1]||0,side=wind[i*4]||0
  const back=rot(V(0,0,-1),head)
  const flat=rot(V(-1,0,-.69),ground)
  const drag=back.lerp(flat,Math.min(.9,Math.max(0,lift)*.77)).normalize()
  const arc=.11+.99*Math.sin(u*1.67)-lift*(.11+.88*u)+.12*Math.sin(u*8)
  const dir=drag.applyAxisAngle(Y,side*(.18+u)+Math.min(1,Math.max(0,lift))*.18*Math.sin(6.6*q.ticks/120-1.4*u)*u).multiplyScalar(Math.cos(arc))
  dir.y=-Math.sin(arc)
  const tail=orientation(V(0,0,-1),dir.normalize())
  put('Tail'+i,root,tail)
  root=plus(root,dir.multiplyScalar(.056))
 }
 meter.tip=root.toArray()
 return {pos,turn,meter,raw}
}
export async function loadFemale(bytes){
 const {scene}=await new GLTFLoader().parseAsync(bytes.slice().buffer,'')
 return bindFemale(scene)
}
export function bindFemale(scene){
 scene.updateMatrixWorld(true)
 const bones=[],actors=[],rest={},world={}
 let triangles=0
 scene.traverse(o=>{
  if(o.isBone){bones.push(o);rest[o.name]=o.matrixWorld.clone().setPosition(0,0,0);world[o.name]=new T.Matrix4()}
  if(o.isSkinnedMesh){actors.push(o);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;triangles+=o.geometry.index.count/3}
 })
 const local=new T.Matrix4()
 const loadBoard=rigDeck(actors,true)
 const rig={scene,bones,actors,triangles,update(q,bow){
  const {pos,turn,meter,raw}=posture(q)
  rig.meter=meter
  for(const b of bones){
   const k=b.name
   world[k].makeRotationFromQuaternion(turn[k]).multiply(rest[k]).setPosition(pos[k])
   if(b.parent.isBone)local.copy(world[b.parent.name]).invert().multiply(world[k])
   else local.copy(b.parent.matrix).invert().multiply(world[k])
   local.decompose(b.position,b.quaternion,b.scale)
  }
  // Same aerodynamic state at any seek, independent of frame rate and camera.
  const w=q.hair||[],t=q.ticks/120,wind=Math.min(1,q.v/22)
  for(const o of actors)if(o.morphTargetInfluences?.length){
   const m=o.morphTargetInfluences
   if(o.morphTargetDictionary?.LockSway===0){
    m[0]=Math.tanh((w[20]||0)+.07*(w[30]||0)+wind*.57*Math.sin(10*t))
    m[1]=Math.tanh((w[29]||0)*.41+.05*(w[27]||0)+wind*.73*Math.cos(13*t))
   }else m[0]=Math.max(0,Math.min(1,q.compress*.78+q.grab*.38))
  }
  loadBoard(q,bow)
  scene.updateMatrixWorld(true)
  return raw
 }}
 return rig
}
