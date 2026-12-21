import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export async function load(url){
 const g=await new GLTFLoader().loadAsync(url),root=g.scene
 let mixer,clip=g.animations[0]
 if(clip){mixer=new T.AnimationMixer(root);mixer.clipAction(clip).play()}
 let meshes=0,tris=0,verts=0,bones=0,uv=0
 const maps=new Map(),materials=new Set()
 root.traverse(o=>{
  if(o.isBone)bones++
  if(!o.isMesh)return
  meshes++
  o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false
  const geo=o.geometry,m=o.material
  materials.add(m)
  verts+=geo.attributes.position.count
  if(geo.attributes.uv)uv+=geo.attributes.uv.count
  tris+=(geo.index||geo.attributes.position).count/3
  for(const a of Object.values(geo.attributes))if(!a.array.every(Number.isFinite))throw Error('Nonfinite '+o.name)
  for(const field of ['map','normalMap','roughnessMap','aoMap','metalnessMap']){
    const map=m[field];if(!map)continue
    const im=map.image;maps.set(im,[im.width,im.height])
  }
 })
 const pose=t=>{
  if(mixer)mixer.setTime(t)
  root.updateMatrixWorld(true)
  root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()})
 }
 pose(0)
 const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
 return {root,pose,mid,size,stats:{meshes,tris,verts,bones,materials:materials.size,maps:[...maps.values()],uv,duration:clip?.duration,size:size.toArray(),center:mid.toArray()}}
}
export function studio(asset,ref){
 const scene=new T.Scene()
 const light=new T.DirectionalLight(0xffebcc,2.25)
 light.position.set(3.2,5,3.8);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:14});light.shadow.camera.updateProjectionMatrix()
 light.shadow.mapSize.setScalar(1024);light.shadow.normalBias=.003;light.shadow.bias=-.0001
 const rim=new T.DirectionalLight(0xc4e9ff,1.65);rim.position.set(-2,1.1,-2)
 scene.add(new T.HemisphereLight(0xfff7ed,0xf6d0b2,1.5),light,rim)
 const anchor=new T.Group(),unit=2.5/Math.max(...ref.size.toArray())
 anchor.scale.setScalar(unit);anchor.position.copy(ref.mid).multiplyScalar(-unit);anchor.add(asset.root)
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.19}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-ref.size.y*.5*unit-.003;floor.receiveShadow=true
 scene.add(anchor,floor)
 return scene
}
export function camera(id,aspect,yaw=0,pitch=0,zoom=1){
 const span=Math.max(({sofa:1.55,cat:2.68,quilt:2.31,house:3.35})[id],3.48/aspect)/zoom
 const c=new T.OrthographicCamera(-span*aspect/2,span*aspect/2,span/2,-span/2,.1,50)
 const a=({sofa:.42,cat:2.35,quilt:.67,house:.52})[id]+yaw,h=({sofa:.36,cat:.24,quilt:.60,house:.39})[id]+pitch
 c.position.set(8*Math.sin(a)*Math.cos(h),8*Math.sin(h),8*Math.cos(a)*Math.cos(h));c.lookAt(0,0,0)
 return c
}
export function renderer(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 return r
}
