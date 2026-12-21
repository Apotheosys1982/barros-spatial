import {textile} from './cloth.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {sample,guide,keys,frame,states,start,end} from './atlas.mjs'
import {athlete} from './actor.mjs'
import rig from '../../MF-ALP-008/lab/control/D.glb'
import three from '../../MF-ALP-008/masters/Three.glb'
import align from '../../MF-ALP-008/lab/src/alignment.json'
const $=s=>document.getElementById(s),V=T.Vector3,Rot=T.Quaternion
const xAxis=new V(1,0,0),yAxis=new V(0,1,0)
const toY=new Rot().setFromAxisAngle(xAxis,-Math.PI/2)
const memory={rig:rig.byteLength,hold:three.byteLength,cache:0,frames:10}
const lit=()=>{const scene=new T.Scene(),pivot=new T.Group()
 scene.add(pivot)
 scene.add(new T.HemisphereLight(0xf3faff,0xaabed0,1.67))
 for(let [x,y,z,p,c] of [[6,9,5,2.5,0xfff5e9],[-6,3,-5,2.25,0xe1f6ff],[1,1,-5,.48,0xc4dfff]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
 return {scene,pivot}
}
const canvas=$('frame'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12
const c=new T.OrthographicCamera(-1,1,1,-1,.01,20)
const sides=[lit(),lit()]
const held=new T.Group(),f=align.triple
const names=['Original rig','Full pose cuts','Shared mesh','Garment blend','Guided skeleton','Tripo cut']
const data=[]
let playing=false,tick=2944,az=1.22,rot=0,exit=0,zoom=1,prev=0
function pose(t,release=0){
 const a=sample(t,release)
 return {...a.q,pose:guide(a)}
}
function bake(model){
 const cloth=model.cloth=textile(model.actors.find(o=>o.material.name==="Jacket"));memory.offsets=cloth.bytes
 const meshes=model.actors.map(o=>{
  const g=new T.BufferGeometry(),a=o.geometry.attributes
  g.setIndex(o.geometry.index);g.setAttribute('uv',a.uv)
  for(const name of ['position','normal'])g.setAttribute(name,new T.BufferAttribute(new Float32Array(a.position.count*3),3))
  const m=new T.Mesh(g,o.material);m.frustumCulled=false
  return {m,frames:[],cloth:['Jacket','Pants'].includes(o.material.name)}
 })
 for(const [t] of keys){
  model.update(pose(t))
  model.actors.forEach((o,i)=>{
   o.skeleton.update()
   const a=meshes[i],g=a.m.geometry,p=g.attributes.position,v=new V()
   for(let j=0;j<p.count;j++)o.getVertexPosition(j,v).toArray(p.array,j*3)
   if(o.material.name==='Jacket')cloth.bake(t,p)
   g.computeVertexNormals()
   const buf=['position','normal'].map(k=>g.attributes[k].array.slice())
   memory.cache+=buf[0].byteLength+buf[1].byteLength
   a.frames.push(buf)
  })
 }
 return meshes
}
function setFrame(a,k,u){
 const from=a.frames[k],to=a.frames[k+1]
 for(let i=0;i<2;i++){
  const attr=a.m.geometry.attributes[i?'normal':'position'],v=attr.array,A=from[i],B=to[i]
  for(let j=0;j<v.length;j++)v[j]=A[j]+(B[j]-A[j])*u
  attr.needsUpdate=true
 }
}
function draw(i,t,method){
 const {model,root,pivot,scene,mesh}=sides[i]
 const {q,k,u,phase}=sample(t,exit)
 const spin=rot===0?0:q.rotation*rot/2
 pivot.rotation.set(q.tip,-spin,0,'XYZ')
 const cut=method===5&&q.grab>.9999
 if(i)held.visible=cut
 root.visible=!cut
 const raw=method===0||method===5
 const angle=frame(q)
 root.quaternion.identity()
 if(!raw)root.quaternion.copy(toY).multiply(angle).multiply(toY.clone().invert())
 if(!cut){
  if(raw)model.update({...q,height:0,yaw:0})
  else if(method===4||method===3)model.update(pose(t,exit))
  model.cloth?.show(k,u,method===4)
  for(const [j,o] of model.actors.entries()){
   const a=mesh?.[j],use=method===1||method===2||(method===3&&a.cloth)
   o.visible=!use
   if(a){a.m.visible=use;if(use)setFrame(a,k,method===1?Math.round(u):u)}
  }
 }
 const w=canvas.width/2,h=canvas.height
 const fit=Math.max(2.32,2.10*h/w)/zoom
 c.left=-fit*w/h/2;c.right=-c.left;c.top=fit/2;c.bottom=-c.top
 const mid=.77-.145*q.grab
 c.position.set(6*Math.sin(az),mid+.95,6*Math.cos(az));c.lookAt(0,mid,0);c.updateProjectionMatrix()
 r.setScissor(i*w,0,w,h);r.setViewport(i*w,0,w,h);r.render(scene,c)
 return {phase,k,u,grab:q.grab,spin,cut}
}
function render(t=tick){
 tick=Math.round(Math.min(end,Math.max(start,t)))
 const method=Number($('mode').value)
 draw(0,tick,0)
 const state=draw(1,tick,method)
 $('cursor').value=tick
 const n=Math.round(state.phase)
 $('name').textContent=keys[n][1]
 $('clock').textContent=((tick-start)/120).toFixed(2)+' s'
 $('desc').textContent=state.cut?'Tripo P06':names[method]
 $('label').textContent=state.cut?'Reconstructed hold':method===5?'Original rig':method===1?'Nearest study pose':method===4?'Continuous IK':method===3?'Jacket + trousers':'Matched vertices'
 $('cursor').style.setProperty('--progress',100*(tick-start)/(end-start)+'%')
 ;[...$('steps').children].forEach((e,j)=>{e.classList.toggle('active',j===n);e.setAttribute('aria-pressed',n===j)})
 return state
}
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2)
 r.setSize(Math.round(w*ratio/2)*2,Math.round(h*ratio),false);render()
}
function stop(){playing=false;$('play').textContent='▶  Play'}
function run(){
 if(playing){stop();return}
 if(tick>=end)tick=start
 playing=true;$('play').textContent='Ⅱ  Pause';prev=performance.now()
 let pos=tick
 function frame(now){
  if(!playing)return
  pos+=Math.min(100,now-prev)*.12*Number($('speed').value);prev=now
  render(pos)
  if(pos>=end)stop();else requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
async function init(){
 const t0=performance.now()
 for(const [i,side] of sides.entries()){
  side.root=new T.Group();side.pivot.add(side.root)
  const m=side.model=await athlete(rig.slice().buffer)
  side.root.add(m.scene)
  if(i){side.mesh=bake(m);for(const a of side.mesh)side.root.add(a.m)}
 }
 memory.bakedMs=performance.now()-t0
 const tripo=(await new GLTFLoader().parseAsync(three.slice().buffer,'')).scene
 tripo.position.set(...f.center).multiplyScalar(-1)
 const axis=new T.Group();axis.rotation.y=f.yaw;axis.scale.setScalar(f.scale);axis.add(tripo)
 held.add(axis);held.rotation.x=.20;sides[1].pivot.add(held)
 r.setScissorTest(true)
 keys.forEach(([t,label],i)=>{
  const a=document.createElement('button')
  a.innerHTML='<small>P'+String(i+1).padStart(2,'0')+'</small>'+label
  a.onclick=()=>{stop();render(t)}
  $('steps').appendChild(a)
 })
 $('play').onclick=run
 $('cursor').oninput=e=>{stop();render(+e.target.value)}
 $('prev').onclick=()=>{stop();render(tick-1)}
 $('next').onclick=()=>{stop();render(tick+1)}
 $('mode').onchange=()=>render()
 $('spin').onchange=e=>{rot=+e.target.value;render()}
 $('exit').onchange=e=>{exit=+e.target.value;stop();render(exit?exit-30:2944)}
 $('view').onchange=e=>{if(e.target.value!=='free')az=+e.target.value;render()}
 let px
 canvas.onpointerdown=e=>{px=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(px===undefined)return;az+=(px-e.clientX)*.012;px=e.clientX;$('view').value='free';render()}
 canvas.onlostpointercapture=()=>{px=undefined}
 window.onresize=size
 document.onkeydown=e=>{if(/SELECT|INPUT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();run()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){stop();render(tick+(e.key==='ArrowRight'?1:-1))}}
 size()
 $('loading').hidden=true
 memory.readyMs=performance.now()-t0
 window.atlas={memory,render,shot:(t,mode,angle,spin=0,release=0)=>{stop();$('mode').value=mode;az=angle;rot=spin;exit=release;return render(t)},names}
}
init().catch(e=>{$('loading').textContent=e.message;console.error(e)})
