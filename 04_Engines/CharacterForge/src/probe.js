import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {USDLoader} from 'three/addons/loaders/USDLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {createSeatedRig,measureDeformation} from './rig.js';
import {expandRig,runAudits} from './advanced-rig.js';
import {garmentMask,mountAccessories,tintGarment,garmentPalettes} from './customize.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const scene=new T.Scene();
scene.background=new T.Color('#d0d7c9');
scene.add(new T.HemisphereLight('#ffffff','#625942',2.65));
const key=new T.DirectionalLight('#fff4e5',2.4);
key.position.set(-2,4,3);scene.add(key);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(768,768);
renderer.toneMapping=T.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const camera=new T.PerspectiveCamera(35,1,.01,200);
const v=()=>new T.Vector3();
const bbox=object=>{const box=new T.Box3().setFromObject(object,true);return {min:box.min.toArray(),max:box.max.toArray(),size:box.getSize(v()).toArray()};};
function packSurface(roughness,metallic){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  const pixels=texture=>{
    context.drawImage(texture.image,0,0,canvas.width,canvas.height);
    return context.getImageData(0,0,canvas.width,canvas.height);
  };
  const packed=pixels(roughness), metal=pixels(metallic);
  for(let i=0;i<packed.data.length;i+=4){
    packed.data[i]=255;
    packed.data[i+2]=metal.data[i+2];
  }
  context.putImageData(packed,0,0);
  const texture=new T.CanvasTexture(canvas);
  texture.userData.mimeType='image/jpeg';
  texture.name='Roughness (G) and metallic (B)';
  return texture;
}
let root,current;
async function read(name,kind){
  const response=await fetch(name);
  if(!response.ok)throw Error(name);
  if(kind==='obj')return new OBJLoader().parse(await response.text());
  const data=await response.arrayBuffer();
  if(kind==='fbx')return new FBXLoader().parse(data,new URL('./',response.url).href);
  if(kind==='usd')return new USDLoader().parse(data);
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'')).scene;
}
window.probe={
  async load(name,kind='glb',map=null){
    root?.removeFromParent();
    current=await read(name,kind);
    if(kind==='obj')current.rotation.x=-Math.PI/2;
    if(map){
      const texture=await new T.TextureLoader().loadAsync(map);
      texture.colorSpace=T.SRGBColorSpace;
      current.traverse(o=>{if(o.isMesh)o.material=new T.MeshStandardMaterial({map:texture,roughness:.72});});
    }
    let meshes=[];
    current.traverse(o=>{
      if(!o.isMesh)return;
      const {geometry:g}=o;
      meshes.push({name:o.name,box:bbox(o),vertices:g.attributes.position.count,triangles:(g.index?.count??g.attributes.position.count)/3,
        normals:!!g.attributes.normal,uv:!!g.attributes.uv,
        materials:[o.material].flat().map(m=>({name:m.name,map:m.map?.image?.width??null,normal:m.normalMap?.image?.width??null,roughness:m.roughnessMap?.image?.width??null,metalness:m.metalnessMap?.image?.width??null}))});
    });
    const box=new T.Box3().setFromObject(current,true);
    const center=box.getCenter(v());
    const samples=[];
    const total=meshes.reduce((sum,m)=>sum+m.vertices,0);
    const stride=Math.max(1,Math.floor(total/7400));
    let remaining=0;
    const point=v();
    current.updateMatrixWorld(true);
    current.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const attr=mesh.geometry.attributes.position;
      for(;remaining<attr.count;remaining+=stride){
        point.fromBufferAttribute(attr,remaining).applyMatrix4(mesh.matrixWorld);
        samples.push(point.toArray());
      }
      remaining-=attr.count;
    });
    let height=box.getSize(v()).y;
    root=new T.Group();scene.add(root);root.add(current);
    root.scale.setScalar(1/height);
    root.position.copy(center).multiplyScalar(-1/height);
    this.view(0);
    return {bounds:bbox(current),rawBounds:{min:box.min.toArray(),max:box.max.toArray()},meshes,samples,renderer:renderer.getContext().getParameter(renderer.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL??renderer.getContext().RENDERER)};
  },
  async rig(advanced=false){
    const obj=await read('v0.1.0/Mishellxy-quad.obj','obj');
    const load=async name=>new T.TextureLoader().loadAsync('v0.1.0/'+name);
    const [ink,ink2,normal,roughness,metallic]=await Promise.all([
      load('Original-Ink-4K.jpg'),load('Original-Ink.jpg'),load('tripo_node_7d7b1237-3c26-471e-8086-107dcaa3a63a_Normal_Bake.jpg'),
      load('Mishellxy_roughness.jpg'),load('Mishellxy_metallic.jpg')
    ]);
    ink.colorSpace=ink2.colorSpace=T.SRGBColorSpace;
    for(const texture of [ink,ink2,normal])texture.userData.mimeType='image/jpeg';
    const packed=packSurface(roughness,metallic);
    const material=new T.MeshStandardMaterial({name:'BARROS Original Ink',map:ink,normalMap:normal,
      roughnessMap:packed,metalnessMap:packed,roughness:1,metalness:.31});
    const soft=advanced?expandRig(obj,material):createSeatedRig(obj,material,'soft');
    const stats=advanced?runAudits(obj,material,soft):{
      soft:measureDeformation(soft),hard:measureDeformation(createSeatedRig(obj,material,'hard'))
    };
    const parts=advanced?await read('originals/Mishellxy(1).glb','glb'):null;
    const mask=parts?garmentMask(soft.mesh,ink.image,parts.getObjectByName('tripo_part_0')):null;
    if(mask)stats.mask={selected:mask.selected,total:mask.total};
    root?.removeFromParent();
    root=new T.Group(); root.position.y=-.4887;scene.add(root);root.add(soft.group);
    current=soft.group;
    this.view(0);
    this.material=(version)=>{material.map=version==='2k'?ink2:ink;material.needsUpdate=true;this.view(0);};
    this.posed=()=>{
      soft.bones.find(b=>b.name==='Head').rotation.y=T.MathUtils.degToRad(12);
      soft.bones.find(b=>b.name==='Forearm').rotation.z=T.MathUtils.degToRad(advanced?9:16);
      this.view(0);
    };
    this.wardrobe=()=>{
      const canvas=document.createElement('canvas'); canvas.width=canvas.height=2048;
      const ctx=canvas.getContext('2d');ctx.drawImage(ink.image,0,0,2048,2048);
      tintGarment(ctx,mask.canvas,garmentPalettes.jade,'diamond');
      material.map=new T.CanvasTexture(canvas);material.map.colorSpace=T.SRGBColorSpace;
      material.needsUpdate=true;
      for(const o of Object.values(mountAccessories(soft.group)))o.visible=true;
      this.view(0);
    };
    const buffer=await new GLTFExporter().parseAsync(soft.group,{binary:true,animations:[soft.clip],maxTextureSize:2048});
    const array=new Uint8Array(buffer), chunks=[];
    for(let i=0;i<array.length;i+=16384)chunks.push(String.fromCharCode(...array.subarray(i,i+16384)));
    return {stats,bytes:btoa(chunks.join('')),mask:mask?.canvas.toDataURL().split(',')[1]};
  },
  view(angle){camera.position.set(Math.sin(angle)*2.25,.16,Math.cos(angle)*2.25);camera.lookAt(0,0,0);renderer.render(scene,camera);},
};
