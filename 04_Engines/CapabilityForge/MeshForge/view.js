import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import paired from './results/paired/Supernova.glb'
import r from './results/rear/Supernova.glb'
import f from './results/front/Supernova.glb'
import rear from '../Reconstruction/input/rear.png'
import front from '../Reconstruction/input/front.png'
const $=s=>document.getElementById(s),stage=$('stage')
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
stage.appendChild(renderer.domElement)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,10)
cam.position.z=3
const lamp=new T.DirectionalLight(0xfff7ec,2.5)
lamp.position.set(2,3,4)
scene.add(lamp,new T.HemisphereLight(0xf5faff,0xadc1d8,1.5))
const loader=new GLTFLoader(), candidates={}
for(const [key,data] of Object.entries({rear:r,front:f,paired})){
 const gltf=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const g=gltf.scene
 let mesh
 g.traverse(o=>{if(o.isMesh)mesh=o})
 const bounds=new T.Box3().setFromObject(g)
 g.position.sub(bounds.getCenter(new T.Vector3()))
 const pivot=new T.Group()
 pivot.add(g)
 const size=bounds.getSize(new T.Vector3())
 pivot.scale.setScalar(1/size.y)
 const map=mesh.material.map
 if(!map)throw Error('Missing texture')
 candidates[key]={pivot,mesh,count:mesh.geometry.index.count/3,color:new T.MeshBasicMaterial({map}),shape:new T.MeshStandardMaterial({color:0x99aab9}),wire:new T.MeshBasicMaterial({color:0x0d3450,wireframe:true})}
}
let mode='color',active,drag
function draw(){
 const {clientWidth:w,clientHeight:h}=stage
 if(!active||!h||!w)return
 renderer.setSize(w,h,false)
 const half=Math.max(.545,.26*h/w)
 cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right
 cam.updateProjectionMatrix()
 const angle=+$('angle').value
 active.pivot.rotation.y=angle*Math.PI/180+(active===candidates.paired?Math.PI:0)
 const comparison=active===candidates.front?front:rear
 const art=Math.abs(angle)>90?(comparison===rear?front:rear):comparison
 if($('source').src!==art)$('source').src=art
 $('deg').value=$('angle').value+'°'
 active.mesh.material=active[mode]
 renderer.render(scene,cam)
}
function select(key){
 if(active)scene.remove(active.pivot)
 active=candidates[key];scene.add(active.pivot)
 for(const item of ['paired','rear','front'])$(item).setAttribute('aria-pressed',item===key)
 $('info').textContent=active.count.toLocaleString('en-US')+' triangles'

 $('angle').value=0
 draw()
}
for(const k of ['paired','rear','front'])$(k).onclick=()=>select(k)
for(const k of ['color','shape','wire'])$(k).onclick=()=>{mode=k;for(const m of ['color','shape','wire'])$(m).setAttribute('aria-pressed',m===k);draw()}
$('angle').oninput=draw;$('home').onclick=()=>{$('angle').value=0;draw()}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag={start:e.clientX,angle:+$('angle').value}}
stage.onpointermove=e=>{if(!drag)return;$('angle').value=(drag.angle+360*(e.clientX-drag.start)/stage.clientWidth+900)%360-180;draw()}
stage.onlostpointercapture=()=>drag=null
new ResizeObserver(draw).observe(stage)
select('paired')
