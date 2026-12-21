import fs from 'node:fs'
import {ids,write,browser} from './bridge.mjs'
const read=file=>fs.readFileSync('../../'+file,'utf8')
function cut(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return s.slice(i,j)}
const A=read('RenderForge/Aether/retreat.js'),Q=read('RenderForge/Photo/src/rooms.js'),H=read('PocketForge-Grove/src/art.js')
const code=`
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {silverTabby} from '../../Frontier-Party/src/silver-tabby.js'
import {prepareInk,mat} from '../../RenderForge/Photo/src/materials.js'
const {PI,cos,sin,max,abs,min,exp}=Math,tau=2*PI,V=T.Vector3
${H.slice(H.indexOf('function rng')).replace('export function buildWorld','function buildWorld').replace('cover=reveal(scene,large)','cover={attach(){}}').replace('cover.batch(mesh,items)',`
 for(let [i,[matrix,color,id]] of items.entries()){
 if(id!=='module')continue
 const orig=mats[k]
 const material=scene.shared[k]??=new T.MeshStandardMaterial({name:k,map:orig.map,emissive:orig.emissive,emissiveIntensity:orig.emissiveIntensity,vertexColors:true,roughness:.92})
 const part=new T.Mesh(geo[shape].clone(),material)
 const colors=new Float32Array(part.geometry.attributes.position.count*3)
 for(let v=0;v<colors.length;v+=3)color.toArray(colors,v)
 part.geometry.setAttribute('color',new T.BufferAttribute(colors,3));part.applyMatrix4(matrix);scene.module.add(part)
 }`)}
const group=()=>new T.Group()
function sofa(){
 const g=group(),ao=()=>{},block=()=>{}
 ${cut(A,'const mat=','function tex')}
 function put(geo,m,x,y,z,rx,ry){
 const o=new T.Mesh(geo,m);o.rotation.y=ry;o.position.set(x,y,z);g.add(o)
 }
 ${cut(A,'function box(','function cyl(')}
 ${cut(A,'function sofa(','sofa(-5.8')}
 sofa(0,0,4,velvet,1)
 return g
}
function house(){
 const scene=new T.Scene();scene.module=group();scene.shared={}
 buildWorld({H:0,W:0,tile:()=>({kind:'stone',y:0}),floor:()=>0,objects:[{id:'module',asset:'house',x:0,z:0,rotation:0,scale:1}]},scene)
 return scene.module
}
function quilt(){
 const g=group(),terra=mat('linen',0xc06840),linen=mat('linen')
 for(const field of ['normalMap','roughnessMap']){
 const tex=terra[field],{data,width,height}=tex.image
 const c=document.createElement('canvas');c.width=width;c.height=height
 const bytes=new Uint8ClampedArray(data)
 if(field==='roughnessMap')for(let i=3;i<bytes.length;i+=4)bytes[i]=255
 c.getContext('2d').putImageData(new ImageData(bytes,width,height),0,0)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=tex.wrapS
 terra[field]=t;if(field==='roughnessMap')terra.metalnessMap=terra.aoMap=t
 }
 function add(m,geo){g.add(new T.Mesh(geo,m))}
 ${cut(Q,'function uvSize','function spin')}
 ${cut(Q,'function cord','function bead')}
 ${cut(Q,'function patch','// Two cut')}
 ${cut(Q,'function sheet(','for(let s of [-1,1])for(let h of [0,1])axisPillow').replace('let t=0;t<=1','let t=1;t<=1')}
 return g
}
function cat(){
 const c=silverTabby(),step=()=>c.pose({gait:'walk',yaw:0,velocity:[0,0,-((4*PI-8)/2.85)]},1/30)
 for(let i=0;i<30;i++)step()
 const root=c.root
 const ns=[];root.traverseVisible(n=>ns.push(n))
 ns.forEach((n,i)=>n.name='n'+i+'_'+n.name.replace(/[^A-Za-z0-9_]/g,'_'))
 const t=[],data=ns.map(()=>({position:[],quaternion:[],scale:[]}))
 for(let i=0;i<=30;i++){
  t.push(i/30)
  ns.forEach((n,j)=>{for(const key in data[j])data[j][key].push(...n[key].toArray())})
  if(i!==30)step()
 }
 const tracks=[]
 ns.forEach((n,j)=>{for(const key in data[j]){
 const a=data[j][key],size=key==='quaternion'?4:3
 if(a.some((x,k)=>Math.abs(x-a[k%size])>1e-6)){
  const Track=size===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
  tracks.push(new Track(n.name+'.'+key,t,a))
 }
 }})
 root.animations=[new T.AnimationClip('Walk',1,tracks)]
 return root
}
window.ready=prepareInk('atlas')
window.run=async ([id,batch])=>{
 await window.ready
 const t=performance.now(),g=({sofa,cat,quilt,house})[id]()
 g.traverse(o=>{if(o.isMesh&&Array.isArray(o.material)===false)o.geometry.clearGroups()})
 if(batch){
 const bins=new Map()
 for(const o of [...g.children]){
  o.updateMatrix()
  let bucket=bins.get(o.material)||[]
  bucket.push(o.geometry.applyMatrix4(o.matrix))
  bins.set(o.material,bucket);g.remove(o)
 }
 for(const [mat,parts] of bins)g.add(new T.Mesh(mergeGeometries(parts),mat))
 }
 const build=performance.now()-t
 const buf=await new GLTFExporter().parseAsync(g,{binary:true,animations:g.animations,trs:true,onlyVisible:true})
 const total=performance.now()-t
 const url=await new Promise(ok=>{let f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([buf]))})
 return {build,total,url}
}
`
const folder=process.argv[2]||'base'
await browser(code,async(p,inject)=>{
 await inject()
 const report={}
 for(const id of (folder==="packed"?["sofa","house"]:ids)){
  const {url,...timing}=await p.evaluate(i=>window.run(i),[id,folder==="packed"])
  write(folder+'/'+id+'.glb',url)
  console.log(id,timing);report[id]=timing
 }
 fs.writeFileSync(folder+'/baseline.json',JSON.stringify(report,null,2))
})
