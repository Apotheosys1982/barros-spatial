import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {solve} from './kinematics.js'
const links={BoardRoot:'Nose',Pelvis:'Chest',Chest:'Neck',Neck:'Head',Head:'Gaze'}
for(const side of ['Left','Right'])for(const [a,b] of [['Hip','Knee'],['Knee','Ankle'],['Shoulder','Elbow'],['Elbow','Wrist']])links[side+a]=side+b
const deck=new Set(['BoardRoot','LeftBinding','RightBinding','LeftAnkle','RightAnkle','Nose','Tail','RailA','RailB'])
const yUp=new T.Matrix4().makeRotationX(-Math.PI/2)
export async function athlete(bytes){
 const {scene}=await new GLTFLoader().parseAsync(bytes,'')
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
   o.userData.board=new T.Uint16BufferAttribute(deckIds,1)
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
        diffuseColor.rgb*=.985+.017*sin(520.*(fabric.y+fabric.x))*sin(508.*fabric.z);
      }
     `)
    }
   }
   actors.push(o);triangles+=o.geometry.index.count/3
  }
 })
 if(bones.length!==24||!actors.length)throw Error('Supernova skin missing')
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 function update(q,deckOnly=false){
  for(const o of actors){const idx=deckOnly?o.userData.board:o.userData.surface;o.geometry.setIndex(idx);o.visible=idx.count>0}
  const p=solve(q)
  for(const bone of bones){
   const k=bone.name
   if(deck.has(k)){
    b.subVectors(p.Nose,p.Tail).normalize()
    a.subVectors(p.RailB,p.RailA).normalize()
   }else{
    if(links[k])b.subVectors(p[links[k]],p[k]).normalize()
    else b.set(0,1,0)
    const up=k==='Head'||!links[k]
    c.set(0,up?0:1,up?1:0);a.crossVectors(b,c).normalize()
   }
   c.crossVectors(a,b).normalize()
   const M=world[k].makeBasis(a,b,c).setPosition(p[k]).premultiply(yUp)
   if(bone.parent.isBone)local.copy(world[bone.parent.name]).invert().multiply(M)
   else local.copy(M)
   local.decompose(bone.position,bone.quaternion,bone.scale)
  }
  scene.updateMatrixWorld(true)
  return p
 }
 return {scene,actors,bones,triangles,update}
}
