import {validateHome,debugHome} from '../src/functional-placement.js';
import * as T from 'three';
import {createCabin} from '../src/cabin.js';
import {createCabin as baselineCabin} from '../../../10_Releases/BS-ARCH-001-baseline/cabin.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';

const {model,behavior}=createCabin({modern:true,backDoor:true});
const baseline=baselineCabin({modern:true,backDoor:true}).model;
baseline.visible=false;
const scene=new T.Scene();
scene.background=new T.Color('#d9e2e5');
scene.add(model,baseline,new T.HemisphereLight('#f3f7ff','#99856b',2));
const sun=new T.DirectionalLight('#fff4de',2);
sun.position.set(3,14,9);
scene.add(sun);
const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:'#839364'}));
ground.rotation.x=-Math.PI/2;
ground.position.y=-.015;
scene.add(ground);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1280,800);
renderer.toneMapping=T.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
model.updateMatrixWorld(true);
behavior.attach({solids:createCollisionWorld({heightAt:()=>0,size:[100,100]}),radius:.3,player:{state:{position:[0,0,9],height:1.75}}},'review');

const camera=new T.PerspectiveCamera(65,1.6,.07,150);
const ortho=new T.OrthographicCamera(-8,8,5,-5,.1,100);
function view(name){
  baseline.visible=name==='before';
  model.visible=!baseline.visible;
  renderer.clippingPlanes=[];
  camera.position.set(13,10,13);
  camera.lookAt(-1.5,2.0,.6);
  camera.fov=41;
  camera.updateProjectionMatrix();
  let active=camera;
  if(name==='ground'||name==='upper'){
    const y=name==='ground'?2.26:5.28;
    renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),y)];
    if(name==='upper')renderer.clippingPlanes.push(new T.Plane(new T.Vector3(0,1,0),-2.94));
    ortho.position.set(-1.15,18,.65);
    ortho.up.set(0,0,-1);
    ortho.lookAt(-1.15,0,.65);
    active=ortho;
  }
  if(name==='cutaway'){
    renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,0,-1),2.9),
      new T.Plane(new T.Vector3(0,-1,0),5.53)];
    camera.position.set(9,11,15);
    camera.lookAt(-1.6,2.2,.4);
  }
  if(name==='rear'){
    camera.position.set(-12,8,-15);
    camera.lookAt(-1.5,2.3,.1);
  }
  if(['powder','bath'].includes(name)){
    const up=name==='bath';
    camera.position.set(...(up?[-3.26,4.68,-.50]:[-4.47,1.56,4.18]));
    camera.lookAt(...(up?[-5.14,3.65,-.08]:[-6,.56,3.10]));
    camera.fov=80;camera.updateProjectionMatrix()
  }
  if(name.startsWith('debug')){
    const upper=name==='debugUpper';
    view(upper?'upper':'ground');active=ortho;
    debugHome(scene,validateHome(model).rows,upper);
  }
  renderer.render(scene,active);
}
window.viewResidence=view;
window.recordResidence=async points=>{
  const approaches=[
    ['Front door',[0,.14,5.92]],['Powder room door',[-4.75,.14,2.04]],
    ['Bedroom door',[-1.54,3.14,2.08]],['Full bathroom door',[-1.54,3.14,-.385]],
    ['Terrace door',[2.04,3.14,-1.78]],
  ];
  for(const [label,approach] of approaches)behavior.toggle(model.getObjectByName(label),approach);
  for(let i=0;i<150;i++) behavior.update(1/120);
  renderer.clippingPlanes=[];
  const stream=renderer.domElement.captureStream(30);
  const recorder=new MediaRecorder(stream,{videoBitsPerSecond:4_500_000,mimeType:'video/webm;codecs=vp8'});
  const chunks=[];
  recorder.ondataavailable=e=>chunks.push(e.data);
  const completed=new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/webm'}));});
  camera.fov=66;
  camera.updateProjectionMatrix();
  let yaw=points[0][3], height=points[0][1]+1.68;
  function frame(index){
    const i=Math.min(points.length-2,Math.floor(index)),t=index-i;
    const [x,y,z]=points[i].map((value,k)=>T.MathUtils.lerp(value,points[i+1][k],t));
    const direction=points[Math.min(points.length-1,i+2)][3];
    yaw+=.15*Math.atan2(Math.sin(direction-yaw),Math.cos(direction-yaw));
    height=T.MathUtils.lerp(height,y+1.68,.27);
    camera.position.set(x,height,z);
    camera.lookAt(x-Math.sin(yaw),height-.44,z-Math.cos(yaw));
    renderer.render(scene,camera);
  }
  frame(0);
  recorder.start(250);
  await new Promise(resolve=>{
    let start;
    function draw(now){
      start??=now;
      const index=(now-start)*.032;
      frame(Math.min(index,points.length-1));
      if(index<points.length-1)requestAnimationFrame(draw);else resolve();
    }
    requestAnimationFrame(draw);
  });
  recorder.stop();
  const blob=await completed;
  stream.getTracks().forEach(track=>track.stop());
  return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob);});
};
view('after');
