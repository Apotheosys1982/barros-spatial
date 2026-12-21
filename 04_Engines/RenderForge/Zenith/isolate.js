import {prepare} from './finish.js'
import {prepareLibrary,library} from './library.js'
import {salon} from './salon.js'
import {dome} from './dome.js'
import {envelope} from './envelope.js'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
async function init(){
 await prepare();await prepareLibrary()
 const src=new T.Scene(),noop=()=>{},state={lights:true,time:.1,elevation:.45,azimuth:0}
 await salon(src,noop);library(src,noop)(state);envelope(src);dome(src,noop)(state)
 src.updateMatrixWorld(true)
 const gl=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1.5,.01,80)
 gl.setSize(1800,1200);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.78
 scene.environment=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.77
 scene.background=new T.Color(0x928880)
 const key=new T.DirectionalLight(0xffede0,2.3);key.position.set(-4,4,4);scene.add(key)
 const back=new T.DirectionalLight(0xffdbbb,2);back.position.set(2,4,-2);scene.add(back)
 const records={}
 function still(n,i){
  const asset=src.getObjectByName(n);if(!asset)throw Error('Missing '+n)
  const group=asset.clone();group.rotation.set(0,0,0);group.position.set(0,0,0)
  scene.add(group);group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
  if(!i){
   let faces=0,meshes=0,errors=0,flat=0,channels=[]
   group.traverse(o=>{
    if(!o.isMesh)return
    meshes++
    const g=o.geometry,a=g.attributes,p=a.position,m=o.material
    for(const k of ['position','normal','uv'])if(!a[k]?.array.every(Number.isFinite))errors++
    const count=g.index?.count||p.count
    faces+=count/3
    const v=new T.Vector3(),u=v.clone(),w=v.clone(),pt=(d,j)=>d.fromBufferAttribute(p,g.index?g.index.getX(j):j)
    for(let j=0;j<count;j+=3){
     pt(u,j);pt(v,j+1);pt(w,j+2)
     if(v.sub(u).cross(w.sub(u)).lengthSq()<1e-22)flat++
    }
    channels.push([m.type,m.color?.getHexString(),m.metalness,m.roughness,...['map','normalMap','roughnessMap'].map(k=>m[k]?.image?.width)])
   })
   records[n]={faces,meshes,errors,flat,dimensions:size.toArray(),channels}
  }
  const a=({table:-.48,console:0,telescope:Math.PI}[n]||0)+(i===0?.43:i===1?(n==='telescope'?-2.14:-.8):.26)
  const dir=new T.Vector3(Math.sin(a),n==='pendant'?(i===1?.54:-.32):n==='table'?(i?.48:.13):.208,Math.cos(a)).normalize()
  const dist=((n==="console"||n==="chair"?2.14:n==="telescope"?1.44:1.87)*Math.max(size.y,size.x/1.5)+size.z*.59)*(i===2?.43:1)
  if(n==='console'&&i===2)center.z+=.12
  if(i===2){
   if(n==='glazing')center.set(0,3.32,.08)
   if(n==='wall')center.set(-2.7,2.75,.08)
   if(n==='telescope')center.y=3.74
   if(n==='console')center.y+=.26
   if(n==='pendant')center.y=box.min.y+.22
   if(n==='chair')center.z+=.21
   if(n==='hearth')center.y=.87
  }
  cam.position.copy(center).addScaledVector(dir,i===2&&n==='glazing'?1.02:i===2&&n==='wall'?2.42:dist);cam.lookAt(center)
  gl.render(scene,cam);scene.remove(group)
  return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }
 Object.assign(window,{still,records})
}
init().catch(e=>{console.error(e.stack);window.failed=e.message})
