import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createAssets} from '../../WorldForge/src/assets.js';

window.testPlacement=async encoded=>{
  const scene=new T.Scene();
  const assets=createAssets(scene,()=>.12);
  const glb=Uint8Array.fromBase64(encoded);
  const placement={position:[0,0,0],rotationDegrees:[0,0,0],scale:[1,1,1],groundRelative:true};
  const mounted=await assets.register('SF-CHAR-001',glb,placement,'Mishellxy seated rig');
  const moved=assets.place('SF-CHAR-001',{position:[.08,0,0],rotationDegrees:[0,13,0]});
  const camera=new T.PerspectiveCamera(32,1,.01,10);
  camera.position.set(.35,.72,2.25);camera.lookAt(.06,.49,0);
  scene.background=new T.Color('#242c28');
  scene.add(new T.HemisphereLight('#fff4e3','#809286',2.8));
  const key=new T.DirectionalLight('#fff6e4',2.3);
  key.position.set(-2,3,4);scene.add(key);
  const pedestal=new T.Mesh(new T.CylinderGeometry(.45,.53,.12,64),new T.MeshStandardMaterial({color:'#505b52'}));
  pedestal.position.y=.06;scene.add(pedestal);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.setSize(768,768);
  document.body.style.margin='0';
  document.body.append(renderer.domElement);
  renderer.render(scene,camera);
  const gl=renderer.getContext(), pixels=new Uint8Array(4);
  gl.readPixels(384,410,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const triangles=renderer.info.render.triangles;
  const disposal=assets.remove('SF-CHAR-001');
  return {mounted,moved,pixels:Array.from(pixels),triangles,disposal};
};

window.testClipReload=async encoded=>{
  const data=Uint8Array.fromBase64(encoded);
  const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer,'');
  const mixer=new T.AnimationMixer(scene);
  const clip=animations.find(clip=>clip.name==='CharacterForge take');
  mixer.clipAction(clip).play();
  const sample=(time)=>{
    mixer.setTime(time);
    scene.updateMatrixWorld(true);
    return T.MathUtils.radToDeg(scene.getObjectByName('Wrist').rotation.x);
  };
  return {start:sample(0),midpoint:sample(1),nearEnd:sample(1.99),duration:clip.duration,tracks:clip.tracks.length};
};
