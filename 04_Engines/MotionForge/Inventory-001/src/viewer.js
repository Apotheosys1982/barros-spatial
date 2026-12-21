import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import bytes from '../assets/Walk.glb'
const el=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,55)
cam.position.set(3,1.55,4.1)
const controls=new OrbitControls(cam,renderer.domElement)
controls.target.set(0,.81,0)
controls.enablePan=false
controls.minDistance=2
controls.maxDistance=9
controls.update()
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
onresize()
const grid=new T.GridHelper(8,32,0x668390,0x567088)
grid.position.y=-.015
grid.material.transparent=true
grid.material.opacity=.32
scene.add(grid,new T.HemisphereLight(0xe6f3ff,0xc5d4e3,1.65))
for(const [x,z,color] of [[2,4,0xffefd4],[-3,-2,0x53f9e8]]){
 const l=new T.DirectionalLight(color,2.4);l.position.set(x,3,z);scene.add(l)
}
new GLTFLoader().parse(bytes.buffer,'',g=>{
 scene.add(g.scene)
 const rig=new T.SkeletonHelper(g.scene)
 rig.visible=false;rig.renderOrder=10;scene.add(rig)
 const mix=new T.AnimationMixer(g.scene),clip=g.animations[0]
 mix.clipAction(clip).play()
 let t=0,prev=performance.now(),speed=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const setPlay=v=>{playing=v;el('play').textContent=v?'Pause':'Play'}
 setPlay(playing)
 el('play').onclick=()=>setPlay(!playing)
 el('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;el('speed').textContent=speed+'×'}
 el('rig').onclick=()=>{rig.visible=!rig.visible;el('rig').setAttribute('aria-pressed',String(rig.visible))}
 el('time').oninput=e=>{setPlay(false);t=e.target.value/1000*clip.duration}
 renderer.setAnimationLoop(now=>{
  if(playing)t=(t+Math.min(50,now-prev)*speed/1000)%clip.duration
  prev=now;mix.setTime(t);el('time').value=t/clip.duration*1000
  el('clock').textContent=t.toFixed(2)+' / '+clip.duration.toFixed(2)+' s'
  renderer.render(scene,cam)
 })
},()=>el('clock').textContent='Load failed')
