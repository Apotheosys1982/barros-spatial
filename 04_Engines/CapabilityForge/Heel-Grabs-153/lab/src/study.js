import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {loadFemale} from './female.js'
import bytes from '../../assets/Canonical.glb'
import {pose,cycle} from './stages.js'
import {names} from './flow.js'
const $=id=>document.getElementById(id)
async function init(){
 const study=await loadFemale(bytes),scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.045,70)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 document.body.prepend(renderer.domElement)
 renderer.outputColorSpace=T.SRGBColorSpace
 scene.background=new T.Color(0xe9eff6)
 const controls=new OrbitControls(cam,renderer.domElement)
 controls.enablePan=false
 scene.add(new T.HemisphereLight(0xfffbf4,0xe2edff,1.63))
 const pivot=new T.Group()
 scene.add(pivot);pivot.add(study.scene)
 for(const [x,y,z,power] of [[2,5,3,1.85],[-3,1,-4,1.6]]){
  const key=new T.DirectionalLight(0xfffaff,power);key.position.set(x,y,z);scene.add(key)
 }
 function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
 resize();onresize=resize
 const clips=cycle()
 const bones=study.bones.map(b=>[b,b.position.clone(),b.quaternion.clone()])
 for(const [id,name] of Object.entries({...names,Tuck:'Speed tuck',Brake:'Brake'}))$('state').add(new Option(name,id))
 let playing=true,t=0,prev=performance.now()
 function draw(id,angle,distance=3.6,time=0,center=.83){
  const q=id==='run'?clips[Math.floor(time)%clips.length]:pose(id)
  if(id==='rest'){
   for(const [b,p,r] of bones){b.position.copy(p);b.quaternion.copy(r)}
   for(const [b] of bones)if(b.name.startsWith('Tail'))b.rotateX(-.19)
   for(const o of study.actors)if(o.morphTargetInfluences)o.morphTargetInfluences[0]=0
  }else study.update(q)
  pivot.position.y=-q.height
  if(angle!=null){
   const a=angle*Math.PI/180
   cam.position.set(distance*Math.sin(a),center+.16*distance,distance*Math.cos(a))
   controls.target.set(0,center,0);controls.update()
  }
  renderer.clippingPlanes=[]
  if(angle===777){
   renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),.214)]
   cam.position.set(0,distance,.00001);cam.lookAt(0,0,0);cam.rotateZ(-Math.PI/2)
  }
  renderer.render(scene,cam)
  return study.meter
 }
 function set(v){playing=v;$('play').textContent=v?'Pause':'Play'}
 $('play').onclick=()=>{if($('state').value!=='run')$('state').value='run';set(!playing)}
 $('state').onchange=()=>set($('state').value==='run')
 $('rail').oninput=()=>{set(false);$('state').value='run';t=+$('rail').value}
 $('angle').onclick=()=>draw($('state').value,0,3.6,t)
 $('rear').onclick=()=>draw($('state').value,180,3.6,t)
 const frame=now=>{
  if(playing)t=(t+Math.min(50,now-prev)*.12*Number($('rate').value))%clips.length
  prev=now;$('rail').value=t
  draw($('state').value,null,3.6,t)
  if(!window.manual)requestAnimationFrame(frame)
 }
 draw('P01',49)
 window.study={draw,study,cam,clips}
 frame(prev)
}
init().catch(e=>document.body.innerText=e.stack)
