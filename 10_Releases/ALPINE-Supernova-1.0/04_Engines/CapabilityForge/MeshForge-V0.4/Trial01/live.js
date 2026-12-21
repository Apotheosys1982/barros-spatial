import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import asset from './archive/p2.glb'
const el=document.getElementById('live'),box=document.getElementById('space')
let render,home
el.ontoggle=async()=>{
 if(!el.open)return
 if(render)return render()
 try{
 const g=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(asset.buffer.slice(asset.byteOffset,asset.byteOffset+asset.byteLength),'')).scene
 const b=new T.Box3().setFromObject(g)
 const h=b.getSize(new T.Vector3()).y
 g.position.sub(b.getCenter(new T.Vector3()))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.005*h,15*h)
 const gl=new T.WebGLRenderer({antialias:true})
 gl.setPixelRatio(Math.min(2,devicePixelRatio))
 gl.setClearColor(0xe7edef)
 box.replaceChildren(gl.domElement)
 const c=new OrbitControls(cam,gl.domElement)
 c.minDistance=.32*h;c.maxDistance=5*h;c.enableDamping=false
 const light=new T.DirectionalLight(0xfff7ed,2.0)
 light.position.set(-2,3,4)
 const rim=new T.DirectionalLight(0xe2f1ff,1.4)
 rim.position.set(2,2,-3)
 scene.add(new T.HemisphereLight(0xf6fbff,0xb0bccd,1.75),light,rim,g)
 render=()=>gl.render(scene,cam)
 c.addEventListener('change',render)
 const fit=()=>{cam.aspect=box.clientWidth/box.clientHeight;cam.updateProjectionMatrix();gl.setSize(box.clientWidth,box.clientHeight);render()}
 new ResizeObserver(fit).observe(box)
 home=()=>{cam.position.set(-2.07*h,.07*h,0);c.target.set(0,0,0);c.update();fit()}
 document.getElementById('reset').onclick=home
 document.getElementById('wire').onclick=()=>{g.traverse(o=>{if(o.isMesh)o.material.wireframe=!o.material.wireframe});render()}
 home()
 }catch(e){box.textContent='3D preview unavailable. Open the included P2 file in Blender. '+e.message}
}
