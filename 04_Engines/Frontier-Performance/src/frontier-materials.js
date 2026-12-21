import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import planter from '../fixtures/planter.glb';
import light from '../fixtures/light.glb';
import oak from '../artwork/FG-FIDELITY-004/oak.jpg';
import {knobs} from './creator.js';

const tau=Math.PI*2;
const wave=t=>Math.sin(tau*t);
const fract=n=>n-Math.floor(n);
const hash=(x,y)=>fract(Math.sin(x*37.13+y*23.41)*49687.531);
const edge=(t,n)=>Math.abs(fract(t*n+.5)-.5);
const clamp=T.MathUtils.clamp;
const recipes={
 // Repeat length in metres, nominal roughness, relief, then tint, height and polish.
 ceramic:[1.2,.42,.75,(x,y,g)=>{
   const face=clamp(Math.min(edge(x,4),edge(y,4))*24,0,1);
   const r=hash(Math.floor(4*x),Math.floor(4*y));
   return [.73+face*(.17+.10*r),face*.25,1.0-.27*face+.18*r];
 }],
 plaster:[2.4,.91,.35,(x,y,g)=>{
   const joint=Math.max(0,1-90*Math.min(edge(x,1),edge(y,2)));
   return [.975-.068*joint+.045*g,.025*g-.19*joint,.98];
 }],
 quartz:[.84,.35,.3,(x,y,g)=>{
   const vein=Math.pow(.5+.5*wave(x+2*y+.07*wave(3*y+x)+.024*wave(7*x-4*y)+.036*g),13);
   return [.98-.085*vein+.045*g-(g>.489?.16:0),.04*g,.88+.16*vein];
 }],
 textile:[.39,.98,.42,(x,y,g)=>{
   const thread=wave(x*30)*wave(y*30);
   return [.927+.058*thread+.035*g,.13*thread,.96];
 }],
 metal:[.38,.37,.19,(x,y,g)=>{
   const brush=hash(Math.floor(y*128),0)-.5;
   return [.94+brush*.092+g*.02,.078*brush,.81+.3*brush];
 }],
 walnut:[1.2,.57,.5,(x,y,g)=>{
   const w=x+.012*wave(y)+.004*wave(y*3+x);
   const grain=.48*wave(17*w+.42*wave(5*x+y))+.33*wave(33*w+.31*wave(y+2*x))+.19*wave(4*x+y);
   return [.945+.054*grain+.05*g,.027*grain,.92+.1*grain];
 }],
 paver:[1.6,.83,.6,(x,y,g)=>{
   const joint=Math.min(1,Math.min(edge(x,2),edge(y,2))*55);
   return [.85+.107*joint+.07*g,.15*joint+.056*g,.96];
 }],
 soil:[.48,.98,.9,(x,y,g)=>[.82+.34*g+.055*wave(x*7+wave(y*4)),.31*g,.95]],
};
function texture(bytes,n,srgb=false){
 const t=new T.DataTexture(bytes,n,n);
 if(srgb)t.colorSpace=T.SRGBColorSpace;
 t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
function channels(kind){
 const n=128,shade=new Uint8Array(n*n*4),normals=shade.slice(),levels=new Float32Array(n*n);
 const sample=recipes[kind][3];
 for(let i=0;i<n*n;i++){
   const x=i%n,y=i>>7,[tone,h,r]=sample(x/n,y/n,hash(x,y)-.5);
   const value=clamp(Math.round(255*tone),0,255);
   shade.set([value,value,value,Math.round(255*clamp(r,0,1))],i*4);levels[i]=h;
 }
 const at=(x,y)=>levels[(y&127)*n+(x&127)];
 const v=new T.Vector3();
 for(let i=0;i<n*n;i++){
   const x=i%n,y=i>>7;
   v.set(at(x-1,y)-at(x+1,y),at(x,y-1)-at(x,y+1),1).normalize();
   normals.set([127.5*(1+v.x),127.5*(1+v.y),127.5*(1+v.z),255],4*i);
 }
 // Pack roughness in a separate channel of the normal texture's alpha.
 for(let i=3;i<shade.length;i+=4){normals[i]=shade[i];shade[i]=255;}
 return {map:texture(shade,n,true),normalMap:texture(normals,n)};
}
function finish(material,maps,kind){
 Object.assign(material,maps);
 material.roughness=recipes[kind]?.[1]??.53;
 material.normalScale.setScalar(recipes[kind]?.[2]??.4);
 material.onBeforeCompile=s=>{
   s.uniforms.fgDetail=knobs.detail;
   s.uniforms.fgShine=knobs.shine;
   s.fragmentShader='uniform float fgDetail,fgShine;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`vec3 paint=diffuseColor.rgb;
      #include <map_fragment>
      diffuseColor.rgb=max(vec3(0.),mix(paint,diffuseColor.rgb,fgDetail));`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      #ifdef USE_NORMALMAP
        roughnessFactor*=texture2D(normalMap,vNormalMapUv).a;
      #endif
      roughnessFactor=clamp(roughnessFactor/fgShine,.17,1.);`);
 };
 material.needsUpdate=true;
}
// Project each face in its own physical plane. Using object axes keeps moving doors anchored.
function mapBox(mesh,metres,soft){
 const {x:w,y:h,z:d}=mesh.scale;
 const geo=soft?new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.19).scale(1/w,1/h,1/d):mesh.geometry.clone();
 const {position:p,normal:n,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)*w,y=p.getY(i)*h,z=p.getZ(i)*d;
   const top=Math.abs(n.getY(i))>.66,side=Math.abs(n.getX(i))>.66;
   let [u,v]=top?[x+mesh.position.x,z+mesh.position.z]:[side?z:x,y];
   if(metres===1.2&&((top&&w>d)||(!top&&(side?d:w)>h)))[u,v]=[v,u];
   uv.setXY(i,u/metres,v/metres);
 }
 mesh.geometry=geo;
}
const kinds={'Warm limestone plaster':'plaster','Ivory architectural concrete':'plaster','Interior walnut':'walnut',
 'Wool upholstery':'textile','Ivory linen':'textile','Brushed stainless':'metal','Graphite window frames':'metal',
 'Ivory quartz':'quartz','Sage ceramic':'ceramic','Golden oak':'walnut','Rift-sawn oak door':'walnut',
 'Limestone pavers':'paver','Garden loam':'soil','Terrace canvas':'textile','Deck oak':'walnut'};
export async function FrontierGroundMaterialLibrary(model){
 const maps=new Map(),applied=new Set(),cache=new Map();
 const oakMap=await new T.TextureLoader().loadAsync(oak);
 oakMap.colorSpace=T.SRGBColorSpace;oakMap.wrapS=oakMap.wrapT=T.MirroredRepeatWrapping;oakMap.anisotropy=4;
 const floor=new T.MeshStandardMaterial({name:'Honey plank',color:'#d5d2c8'});
 finish(floor,{map:oakMap},'floor');
 model.traverse(m=>{
   if(!m.isMesh||!m.geometry.isBoxGeometry&&m.geometry.type!=='BoxGeometry')return;
   if(/^(Interior floor|Upper living floor|Upper rear hallway|Upper front hallway|Spiral stair landing|Spiral stair threshold)$/.test(m.name)){
     mapBox(m,2.22,false);
     // Only the finished walking face carries oak. Keep the ceiling ivory.
     const cap=m.geometry.groups[2];
     m.geometry.clearGroups();m.geometry.addGroup(0,cap.start,0);
     m.geometry.addGroup(cap.start,cap.count,1);m.geometry.addGroup(cap.start+cap.count,36-cap.start-cap.count,0);
     m.material=[m.material,floor];return;
   }
   if(m.name==='Refrigerator door'||m.name==='Shower tray'){
     m.material=new T.MeshStandardMaterial({name:'Enamel',color:'#f4efe6',roughness:.32});
     mapBox(m,1,true);return;
   }
   if(m.name.includes('mirror')){
     m.material=new T.MeshStandardMaterial({name:'Silver glass',color:'#b8d4dc',roughness:.19,metalness:.19});return;
   }
   const mat=m.material,kind=kinds[mat.name];
   if(!kind)return;
   if(!applied.has(mat)){
     if(!maps.has(kind))maps.set(kind,channels(kind));
     if(mat.name==='Golden oak')mat.color.set('#c98b52');
     if(mat.name==='Rift-sawn oak door')mat.color.set('#ab7146');
     finish(mat,maps.get(kind),kind);applied.add(mat);
   }
   if(m.isInstancedMesh){
     const uv=m.geometry.attributes.uv;
     if(kind==='walnut')for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*.14,uv.getX(i)*3.38);
     return;
   }
   const soft=/cushion|mattress|pillow|Lounge seat|sofa back|Quilt|worktop|Dining table top|counter quartz|Refrigerator door/i.test(m.name);
   const id=[kind,...m.scale.toArray(),soft].join('/');
   if(cache.has(id))m.geometry=cache.get(id);
   else{mapBox(m,recipes[kind][0],soft);cache.set(id,m.geometry);}
 });
 const loader=new GLTFLoader();
 const [pot,lamp]=await Promise.all([planter,light].map(bytes=>loader.parseAsync(bytes.slice().buffer,'')));
 function place(asset,name,x,y,z){
   const root=asset.scene.clone();root.name='Sculta • '+name;
   const bounds=new T.Box3().setFromObject(root);
   root.position.set(x,y-bounds.min.y,z);model.add(root);return root;
 }
 for(const [x,y,z] of [[-4.43,6.4735,3.035],[-4.34,.9175,.46]]){
   place(pot,'Apricot planter',x,y,z);
   const soil=new T.Mesh(new T.CylinderGeometry(.121,.117,.018,24),new T.MeshStandardMaterial({color:'#543d2c'}));
   soil.position.set(x,y+.194,z);model.add(soil);
   const leaf=new T.SphereGeometry(1,9,6);
   const rosette=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({roughness:.72}),18);
   const pose=new T.Object3D();
   for(let i=0;i<18;i++){
     const a=i*2.4,r=.076-i*.0035;
     pose.position.set(x+Math.cos(a)*r,y+.23+i*.003,z+Math.sin(a)*r);
     pose.rotation.set(0,-a,-1.12+i*.052,'YXZ');pose.scale.set(.027,.098,.032);pose.updateMatrix();
     rosette.setMatrixAt(i,pose.matrix);rosette.setColorAt(i,new T.Color().setHSL(.39+i*.003,.32,.33+i*.012));
   }
   model.add(rosette);
 }
 for(const x of [-5.91,-3.39])place(lamp,'Opal bedside lamp',x,3.62,3.95);
}
