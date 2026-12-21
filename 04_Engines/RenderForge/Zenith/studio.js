import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { sofa } from './sofa.js'
import { prepare } from './finish.js'
async function run(){
 await prepare()
 const group=await sofa()
 const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1
 scene.background=new T.Color(0xb7afa5)
 scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture
 scene.environmentIntensity=.29
 const key=new T.DirectionalLight(0xfff2de,2.36)
 key.position.set(-3,4,2);key.castShadow=true
 Object.assign(key.shadow.camera,{top:2,bottom:-2,left:-2,right:2,near:.1,far:12})
 key.shadow.mapSize.setScalar(4096);key.shadow.normalBias=.001;key.shadow.bias=-.00005;key.shadow.radius=8
 const rim=new T.DirectionalLight(0xffe6c8,1.15);rim.position.set(2,2,-3)
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xa3988b,roughness:.88}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
 scene.add(group,key,rim,floor)
 group.updateMatrixWorld(true)
 const parts=[]
 group.traverse(m=>{
 if(!m.isMesh)return
 const g=m.geometry,{position:p,normal:n,uv}=g.attributes
 for(const attr of [p,n,uv])if(!attr.array.every(Number.isFinite))throw Error('nonfinite '+m.name)
 let zero=0,badNormals=0,uvZero=0
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const count=g.index?.count??p.count
 for(let i=0;i<p.count;i++)if(Math.abs(a.fromBufferAttribute(n,i).length()-1)>.01)badNormals++
 for(let i=0;i<count;i+=3){
 const [u,v,w]=[i,i+1,i+2].map(j=>g.index?g.index.getX(j):j)
 if(Math.max(u,v,w)>=p.count)throw Error('index')
 a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);c.fromBufferAttribute(p,w)
 if(b.sub(a).cross(c.sub(a)).length()<1e-12)zero++
 if(Math.abs((uv.getX(v)-uv.getX(u))*(uv.getY(w)-uv.getY(u))-(uv.getY(v)-uv.getY(u))*(uv.getX(w)-uv.getX(u)))<1e-12)uvZero++
 }
 parts.push({name:m.name,triangles:count/3,zero,badNormals,uvZero,material:m.material.name})
 })
 const bounds=new T.Box3().setFromObject(group,true)
 window.report={parts,bounds,dimensions:bounds.getSize(new T.Vector3()).toArray()}
 window.shot=([x,y,z,tx,ty,tz,fov,width,height])=>{
 renderer.setSize(width,height)
 const aspect=width/height,cam=fov?new T.PerspectiveCamera(fov,aspect,.01,120):new T.OrthographicCamera(-aspect*.94,aspect*.94,.94,-.94,.01,120)
 cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
 // Stratified area source approximation for studio only.
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 const samples=fov?24:6
 for(let i=0;i<samples;i++){
 const angle=2.39996*i,r=Math.sqrt((i+.5)/samples)
 key.position.set(-3+r*2.1*Math.cos(angle),4,2+r*2.25*Math.sin(angle))
 renderer.render(scene,cam)
 ctx.globalAlpha=1/(i+1);ctx.drawImage(renderer.domElement,0,0)
 }
 return canvas.toDataURL('image/jpeg',.98).split(',')[1]
 }
}
run().catch(e=>{console.error(e);window.failure=String(e)})
