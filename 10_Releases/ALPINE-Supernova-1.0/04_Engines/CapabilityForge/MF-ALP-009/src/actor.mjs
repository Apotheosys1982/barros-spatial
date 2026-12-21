import {fit} from '../../MF-ALP-008/lab/src/volume.js'
import {gripFor} from '../../MF-ALP-008/lab/src/grips.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {solve} from '../../MF-ALP-008/lab/src/kinematics.js'
const links={BoardRoot:'Nose',Pelvis:'Chest',Chest:'Neck',Neck:'Head',Head:'Gaze'}
for(const side of ['Left','Right'])for(const [a,b] of [['Hip','Knee'],['Knee','Ankle'],['Shoulder','Elbow'],['Elbow','Wrist']])links[side+a]=side+b
const deck=new Set(['BoardRoot','LeftBinding','RightBinding','LeftAnkle','RightAnkle','Nose','Tail','RailA','RailB'])
const yUp=new T.Matrix4().makeRotationX(-Math.PI/2)
export async function athlete(bytes){
 const {scene}=await new GLTFLoader().parseAsync(bytes,'')
 return bindRig(scene)
}
export function bindRig(scene){
 let sleeve
 const correctives=[]
 const actors=[],bones=[],world={},local=new T.Matrix4()
 let triangles=0
 scene.traverse(o=>{
  if(o.isBone){bones.push(o);world[o.name]=new T.Matrix4()}
  if(o.isSkinnedMesh){
   o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
   const g=o.geometry,idx=g.index,skin=g.attributes.skinIndex
   const deckIds=[]
   for(let i=0;i<idx.count;i+=3){
    const id=idx.getX(i)
    if(['BoardRoot','LeftBinding','RightBinding'].includes(o.skeleton.bones[skin.getX(id)].name))
      deckIds.push(id,idx.getX(i+1),idx.getX(i+2))
   }
   o.userData.surface=idx
   o.userData.board=new T.Uint32BufferAttribute(deckIds,1)
   // Weave and soft compression creases in undeformed garment space.
   if(['Storm','Cobalt','Tangerine','Ink','Azure','Turquoise'].includes(o.material.name)){
    o.material.onBeforeCompile=h=>{
     h.vertexShader='varying vec3 fabric;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfabric=position;')
     h.fragmentShader='varying vec3 fabric;\n'+h.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(fabric.y>.27 && fabric.y<1.395){
        float s=fabric.y+.016*sin(fabric.x*26.+fabric.y*7.)+.021*sin(fabric.z*19.+fabric.x*11.);
        float ridge=sin(108.*s+1.45*sin(43.*s)+.51*sin(66.*fabric.z));
        float block=smoothstep(.23,.94,abs(sin(s*16.15+fabric.x*6.)));
        float w=max(0.,1.-fwidth(s)*62.);
        diffuseColor.rgb*=1.+w*(.21*ridge*block-.12*pow(max(ridge,0.),6.));
        float weave=sin(820.*(fabric.y+fabric.x))*sin(908.*fabric.z);
        float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
        diffuseColor.rgb*=.98+.045*weave;
        diffuseColor.rgb+=.026*pow(rim,2.8);
        float ao=1.-.42*exp(-60.*abs(fabric.y-.774));
        diffuseColor.rgb*=ao;
      }
     `)
    }
   }
   if(o.material.name==='Jacket'){
    // A relative morph in bind space. Keep sleeves outside the waist mask.
    // Drawing and shadow passes share the same corrective.
    if(o.name&& !g.morphAttributes.position?.length){
     const a=g.attributes.position,d=new T.BufferAttribute(new Float32Array(a.count*3),3)
     for(let i=0;i<a.count;i++){
      const x=a.getX(i)+.08,y=a.getY(i),z=a.getZ(i)+.04
      const mask=(1-T.MathUtils.smoothstep(y,.775,.98))*(1-T.MathUtils.smoothstep(Math.hypot(x,z),.21,.32))
      d.setXYZ(i,-.132*x*mask,.017*mask,-.087*z*mask)
     }
     g.morphTargetsRelative=true;g.morphAttributes.position=[d];o.updateMorphTargets()
     correctives.push(o)
    }

    o.material.onBeforeCompile=h=>{
     h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float bodyPanel=smoothstep(.05,.26,diffuseColor.r-diffuseColor.b);
      diffuseColor.g+=.114*bodyPanel*diffuseColor.r;
      diffuseColor.r*=1.+.12*bodyPanel;`)
    }
   }
   if(['Lens','Goggles'].includes(o.material.name)){
    o.material.onBeforeCompile=h=>{
     h.fragmentShader=h.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float v=reflected.y;
      float line=.055*sin(reflected.x*13.)+.022*cos(reflected.x*19.+reflected.z*11.);
      vec3 snow=vec3(.84,.175,.01)*(.2+.82*clamp(-v,0.,1.));
      vec3 sky=mix(vec3(1.54,.61,.026),vec3(.13,.023,.019),smoothstep(.07,.95,v));
      vec3 mirrored=mix(snow,sky,smoothstep(line-.1,line+.09,v));
      float shine=pow(max(0.,dot(reflected,normalize(vec3(.28,.64,-.73)))),46.);
      float mask=${o.material.name==='Lens'?'1.0':'smoothstep(.04,.38,diffuseColor.r-diffuseColor.b)'};
      outgoingLight=mix(outgoingLight,mirrored*.56+vec3(1.,.86,.54)*shine*3.+outgoingLight*.64,mask);
      #include <opaque_fragment>`)
    }
   }
   if(o.material.name==='Jacket')sleeve=fit(o)
   actors.push(o);triangles+=o.geometry.index.count/3
  }
 })
 if(bones.length!==24||!actors.length)throw Error('Supernova skin missing')
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 // Component gloves are rigid and shipped on the forearms. Reassign only
 // those two meshes to the unused wrist joints, preserving their bind offsets.
 const wrists=[]
 for(const [side,roll] of [['Left',.40],['Right',-Math.PI+.03]]){
  const glove=actors.find(o=>o.name===side+'_Glove')
  if(!glove)continue
  const rig=glove.skeleton,wi=rig.bones.findIndex(b=>b.name===side+'Wrist')
  const wrist=rig.bones[wi],ei=rig.bones.indexOf(wrist.parent)
  const skin=glove.geometry.attributes.skinIndex
  if(wrist.parent.name!==side+'Elbow'||!skin.array.every((v,i)=>i%4||v===ei||v===wi))continue
  for(let i=0;i<skin.count;i++)skin.setX(i,wi)
  skin.needsUpdate=true
  // The two palm normals were measured in the original forearm frames.
  const bind=new T.Matrix4().multiplyMatrices(rig.boneInverses[ei],rig.boneInverses[wi].clone().invert())
  wrists.push({side,roll,wrist,rest:new T.Quaternion().setFromRotationMatrix(bind)})
 }
 const along=new T.Vector3(0,1,0)
 function update(q,deckOnly=false){
  for(const o of actors){const idx=deckOnly?o.userData.board:o.userData.surface;o.geometry.setIndex(idx);o.visible=idx.count>0}
  for(const coat of correctives)coat.morphTargetInfluences[0]=Math.min(1,Math.max(0,.84*q.compress+.31*q.grab))
  sleeve?.(q)
  const p=q.pose||solve(q)
  const balance=gripFor(q).balance
  for(const bone of bones){
   const k=bone.name
   if(deck.has(k)){
    b.subVectors(p.Nose,p.Tail).normalize()
    a.subVectors(p.RailB,p.RailA).normalize()
   }else{
    if(links[k])b.subVectors(p[links[k]],p[k]).normalize()
    else b.set(0,1,0)
    const up=k==='Head'||!links[k]
    c.set(0,up?0:1,up?1:0)
    // Keep an outward elbow pole when a forearm sweeps through the route axis.
    if(q.grab&&k===balance+'Elbow'){
     const t=q.grab
     c.set(balance==='Left'?-2.8*t*(1-t):0,1-t,balance==='Left'?-t:t)
    }
    if(q.pose&&/Shoulder|Elbow/.test(k)){
     // Carry the seam orientation down the chain. The glove rolls separately.
     const sk=actors[0].skeleton
     const rest=m=>sk.boneInverses[sk.bones.indexOf(m)].clone().invert().premultiply(yUp.clone().invert())
     const m=rest(bone)
     const upper=bones.find(o=>o.name===(k.includes('Shoulder')?'Chest':k.replace('Elbow','Shoulder')))
     const turn=world[upper.name].clone().multiply(rest(upper).invert()).premultiply(yUp.clone().invert())
     const carried=turn.multiply(m)
     const bind=new T.Vector3().setFromMatrixColumn(carried,1)
     c.setFromMatrixColumn(carried,2).applyQuaternion(new T.Quaternion().setFromUnitVectors(bind,b))
    }
    a.crossVectors(b,c).normalize()
   }
   c.crossVectors(a,b).normalize()
   const M=world[k].makeBasis(a,b,c).setPosition(p[k]).premultiply(yUp)
   if(bone.parent.isBone)local.copy(world[bone.parent.name]).invert().multiply(M)
   else local.copy(M)
   local.decompose(bone.position,bone.quaternion,bone.scale)
  }
  for(const {side,roll,wrist,rest} of wrists){
   // Ease to the palm-down frame using a fixed rotation direction on each arm.
   const twist=side===balance?(roll+(side==='Left'?-Math.PI:0))*(q.grab||0):0
   wrist.quaternion.setFromAxisAngle(along,twist).multiply(rest)
   if(q.pose){
    const basis=world[side+'Elbow'],dir=new T.Vector3().setFromMatrixColumn(basis,1)
    const up=new T.Vector3(0,1,0)
    const target=side==='Right'?up:new T.Vector3(0,0,-1)
    target.addScaledVector(dir,-target.dot(dir)).normalize()
    const seam=new T.Vector3().setFromMatrixColumn(basis,2)
    const rollTo=Math.atan2(dir.dot(seam.clone().cross(target)),seam.dot(target))
    const w=T.MathUtils.smoothstep(q.grab,.02,.94)
    wrist.quaternion.setFromAxisAngle(along,twist+rollTo*w).multiply(rest)
   }
  }
  scene.updateMatrixWorld(true)
  return p
 }
 return {scene,actors,bones,triangles,update}
}
