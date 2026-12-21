import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tones,item,defaults,catalog} from './habitat-layout.js'
import oakURL from '../artwork/FG-FIDELITY-004/oak.jpg'
const tau=Math.PI*2
const resources=new Map()
export const swatch=i=>new T.Color(tones[i])
function cached(key,make){
 if(!resources.has(key))resources.set(key,make())
 return resources.get(key)
}
function cloth(){
 return cached('linen',()=>{
  const px=new Uint8Array(128*128*4)
  for(let i=0;i<px.length/4;i++){
   const x=i%128,y=i>>7
   const n=201+Math.sin((Math.floor(x/4+y/4)%2?x:y)*Math.PI/2)*32+16*Math.cos(i*19)
   px.set([n,n,n,255],i*4)
  }
  const map=new T.DataTexture(px,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  return map
 })
}
function oak(){
 return cached('oak',()=>{
  const t=new T.TextureLoader().load(oakURL)
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=4
  return t
 })
}
function mat(c,k='paint'){
 return cached(k+c,()=>{
  const material=new T.MeshStandardMaterial({color:c,roughness:k==='brass'?.3:k==='silk'?.47:.82,metalness:k==='brass'?.63:0})
  if(k==='woven'||k==='silk'){material.map=cloth();material.bumpMap=cloth();material.bumpScale=.006}
  if(k==='wood')material.map=oak()
  material.userData.shared=true
  return material
 })
}
// Merge compatible parts per movable unit. No per-frame furnishing allocation.
function builder(){
 const root=new T.Group(),parts=new Map()
 function piece(material,geom,x,y,z,rx=0,ry=0,rz=0){
  if(geom.index){const un=geom.toNonIndexed();geom.dispose();geom=un}
  geom.rotateX(rx);geom.rotateY(ry);geom.rotateZ(rz);geom.translate(x,y,z)
  if(!parts.has(material))parts.set(material,[])
  parts.get(material).push(geom)
 }
 const box=(m,w,h,d,x,y,z,r=0,...angles)=>piece(m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z,...angles)
 const drum=(m,t,b,h,x,y,z,...angles)=>piece(m,new T.CylinderGeometry(t,b,h,24),x,y,z,...angles)
 const oval=(m,w,h,d,x,y,z,...angles)=>piece(m,new T.SphereGeometry(1,20,12).scale(w,h,d),x,y,z,...angles)
 const rim=(m,r,t,x,y,z,a=Math.PI/2)=>piece(m,new T.TorusGeometry(r,t,6,32),x,y,z,a)
 function complete(){
  for(const [material,geos] of parts){
   const merged=mergeGeometries(geos)
   for(const g of geos)g.dispose()
   const node=new T.Mesh(merged,material)
   node.castShadow=!material.transparent&&!material.emissive?.getHex()&&!material.isMeshBasicMaterial
   node.receiveShadow=true;root.add(node)
  }
  return root
 }
 return {root,box,drum,oval,rim,piece,complete}
}
const gold=()=>mat('#d19950','brass')
function softShade(){
 return cached('shade',()=>{
  const c=document.createElement('canvas');c.width=c.height=64
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,32)
  g.addColorStop(0,'rgba(43,22,12,.55)');g.addColorStop(1,'rgba(43,22,12,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
  m.userData.shared=true;return m
 })
}
export function furnish(p){
 const {root,box,drum,oval,rim,piece,complete}=builder(),kind=p.kind
 const {w,d,h,layer,category}=catalog[kind]
 const wood=mat(p.finish?'#966854':'#efc18c','wood'),brass=gold(),dark=mat('#5d392c','wood')
 const fabric=c=>mat(c,p.finish?'silk':'woven')
 const main=fabric(tones[p.tint]),cream=fabric('#fff1d8'),ruby=fabric('#d75b39'),mustard=fabric('#f8bb4b')
 root.name=catalog[kind].name;root.userData.piece=p.id
 if(layer==='floor')piece(softShade(),new T.PlaneGeometry(w*1.52,d*1.52),0,.026,0,-Math.PI/2)
 const feet=(height=.21)=>{for(const x of [-1,1])for(const z of [-1,1])drum(wood,.06,.039,height,x*w*.36,height/2,z*d*.34,.12*z,0,-.13*x)}
 if(kind==='sofa'||kind==='chair'||kind==='bed'||kind==='bench'){
  const seat=kind==='bench'?.393:kind==='bed'?.32:.41
  feet()
  box(wood,w-.06,.118,d-.045,0,.205,0,.05)
  const base=p.tint===4?cream:main
  const count=kind==='sofa'?2:1
  for(let j=0;j<count;j++)box(base,(w-.18)/count-.007,seat-.104,d-.185,(j-(count-1)*.5)*(w-.18)/count,(seat+.34)/2,.034,.102)
  if(kind!=='bench'){
   box(base,w,h-.22,.24,0,(h+.22)/2,-d/2+.12,.113,-.046)
   for(const sign of [-1,1])box(base,.18,.46,d-.09,sign*(w/2-.089),.464,.007,.087)
   for(let j=0;j<count;j++)box(j?ruby:mustard,.43,.399,.181,(j-.5*(count-1))*.792,h-.19,-d*.13,.077,-.21,.07,.12*(j===0?1:-1))
  }
 }else if(['rest','pad','pillow','ottoman'].includes(kind)){
  if(kind==='rest'){feet(.13);box(wood,w,.101,d,0,.132,0,.05)}
  const b=kind==='rest'?.162:.004
  box(main,w,h-b,d,0,(b+h)/2,0,.109)
  box(cream,w+.002,.023,d+.003,0,(b+h)/2,0,.011)
 }else if(kind==='nest'||kind==='basket'){
  const r=w/2
  drum(main,r*.91,r*.8,.276,0,.14,0)
  for(let j=0;j<6;j++)rim(j===5?mustard:main,.8*r+j*.021,.033,0,.039+j*.061,0)
  oval(cream,.76*r,.091,.76*r,0,.306,0)
 }else if(kind==='coffee'||kind==='side'||kind==='lamp'){
  feet(h>.6?.56:.385)
  box(wood,w,h>.6?.087:.077,d,0,h>.6?.596:.414,0,.042)
  if(kind==='coffee'){
   drum(cream,.1,.064,.069,0,.487,0)
   rim(brass,.095,.009,0,.52,0)
  }
 }else if(kind==='cabinet'||kind==='shelf'){
  feet(.16)
  box(dark,w-.03,h-.13,.046,0,h/2+.065,-d*.46)
  for(const side of [-1,1])box(wood,.064,h-.13,d,side*(w-.07)*.5,h/2+.065,0,.022)
  const levels=kind==='shelf'?4:1
  for(let j=0;j<=levels;j++){
   const y=.17+j*(h-.2)/levels
   box(wood,w,.054,d,0,y,0,.02)
   if(levels===4&&j<4)for(let k=0;k<4+j;k++){
    const hh=.196+.079*Math.cos(1.8*k+j)
    box([cream,main,ruby,mustard][(k+j)%4],.081,hh,.211,(j%2?-1:1)*(.58-.091*k),y+.028+hh/2,.04,.009)
   }
  }
  if(kind==='cabinet')for(const x of [-1,1]){
   box(main,w*.45,.545,.052,x*.377,.494,.237,.024)
   oval(brass,.038,.038,.036,x*.084,.51,.276)
  }
 }else if(kind==='plant'||kind==='vase'){
  drum(main,.174,.13,.397,0,.199,0);rim(cream,.175,.015,0,.38,0)
  if(kind==='plant'){
   drum(dark,.16,.16,.02,0,.401,0)
   drum(dark,.018,.033,.76,0,.743,0)
   for(let j=0;j<12;j++){
    const a=2.4*j
    oval(mat(['#448148','#618f42','#2a5f39'][j%3]),.131,.247,.055,.169*Math.sin(a),.55+j*.052,.169*Math.cos(a),.8,a)
   }
  }else{
   drum(main,.074,.174,.18,0,.48,0)
   drum(main,.074,.074,.07,0,.593,0);rim(cream,.075,.008,0,.63,0)
  }
 }else if(kind==='print'){
  box(wood,1.12,.78,.057,0,1.66,0,.017)
  box(cream,1.03,.69,.01,0,1.66,.033)
  drum(main,.251,.251,.009,0,1.666,.042,Math.PI/2)
  drum(mustard,.14,.14,.009,.169,1.716,.049,Math.PI/2)
 }else if(kind==='rug'){
  for(const [j,m] of [main,cream,main,mustard,main].entries()){
   oval(m,w*.5-j*.079,.008,d*.5-j*.079,0,.012+j*.002,0)
  }
  for(let j=0;j<12;j++){
   const a=tau*j/12
   oval(cream,.114,.002,.056,.83*Math.cos(a),.028,.52*Math.sin(a),0,-a)
  }
 }else if(kind==='arch'){
  for(let j=0;j<5;j++){
   const z=-.46+j*.23,arch=new T.CylinderGeometry(.51,.51,.23,24,1,true,-Math.PI/2,Math.PI)
   arch.rotateX(-Math.PI/2)
   arch.scale(1,1.32,1)
   const m=cached("arch"+p.tint+"/"+p.finish+"/"+j%2,()=>{const m=(j%2?main:mustard).clone();m.side=T.DoubleSide;return m})
   piece(m,arch,0,.045,z)
  }
  for(const z of [-.57,.57])piece(cream,new T.TorusGeometry(.49,.039,8,24,Math.PI).scale(1,1.32,1),0,.049,z)
  box(ruby,1.04,.07,1.21,0,.035,0,.031)
 }else if(['tower','perch','toy'].includes(kind)){
  drum(wood,d*.48,d*.48,.08,0,.049,0)
  drum(wood,.054,.085,h-.16,0,h*.5,0)
  if(kind==='tower')for(const j of [0,1,2]){
   drum(wood,.27,.26,.076,j===2?0:j?.208:-.208,.46+j*.394,0)
   drum(main,.246,.246,.052,j===2?0:j?.208:-.208,.511+j*.394,0)
  }else{
   const span=w*.83
   drum(wood,.055,.055,span,0,h-.09,0,0,0,Math.PI/2)
   for(const s of [-1,1]){
    drum(brass,.009,.009,.228,s*span*.34,h-.22,0)
    oval(s===1?main:ruby,.088,.096,.088,s*span*.34,h-.351,0)
   }
  }
 }
 if(category==='Lights'){
  const y=kind==='lamp'?.98:kind==='pendant'?2.24:kind==='wall'?1.78:kind==='floor'?1.53:.31
  const radius=kind==='pendant'?.35:kind==='wall'?.124:kind==='floor'?.242:.166
  const paper=new T.MeshStandardMaterial({color:'#fff1ce',emissive:'#ffb651',emissiveIntensity:p.on?p.level*2.4:0})
  if(kind==='floor'||kind==='lamp'||kind==='lantern'){
   const b=kind==='lamp'?.641:0
   drum(brass,.029,.029,y-b,0,(b+y)/2,0)
   drum(main,radius*.96,radius,.062,0,b+.031,0)
  }
  if(kind==='pendant')drum(brass,.018,.018,1.13,0,2.76,0)
  if(kind==='wall')box(wood,.25,.39,.062,0,y,-.102,.024)
  oval(paper,radius,.18,radius,0,y,0)
  for(let j=0;j<9;j++)piece(brass,new T.TorusGeometry(.18,.005,4,22).scale(radius/.18,1,1),0,y,0,0,Math.PI*j/9)
  for(const s of [-1,1])drum(brass,.064,.064,.034,0,y+s*.178,0)
  const light=new T.PointLight('#ffb65b',p.level*(kind==='pendant'?11:4.6),kind==='pendant'?5.8:3.33,1.65)
  light.position.set(0,y-.072,.078);light.visible=p.on;root.add(light)
  root.userData.light=light;root.userData.power=p.on
 }
 return complete()
}
export function disposeDecor(g){
 g.traverse(m=>{
  m.geometry?.dispose()
  if(m.material&&!m.material.userData.shared){if(m.material.isMeshBasicMaterial)m.material.map?.dispose();m.material.dispose()}
  m.shadow?.dispose()
 })
}
function scenery(i){
 // Polar panorama on the outside of each wall. Openings never expose the virtual coordinates.
 const count=4,panel=document.createElement('canvas')
 panel.width=1536;panel.height=480
 const ctx=panel.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,0,480)
 gradient.addColorStop(0,'#78c2e4');gradient.addColorStop(.62,'#ffebbd');gradient.addColorStop(1,'#899d63')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1536,480)
 for(let j=0;j<count;j++){
  ctx.fillStyle=['#98afb4','#809e95','#769255','#405d44'][j]
  ctx.beginPath();ctx.moveTo(0,480)
  for(let x=0;x<=1536;x+=6){
   const y=162+j*68+Math.sin(i+x*.013+j)*39+Math.sin(x*.032+j)*20
   ctx.lineTo(x,y)
  }
  ctx.lineTo(1536,480);ctx.fill()
  for(let n=0;n<60;n++){
   const x=(n*324.42+i*38)%1536,y=162+j*68+Math.sin(i+x*.013+j)*39+Math.sin(x*.032+j)*20
   const h=j*21+26*Math.cos(n*4.3)
   ctx.beginPath();ctx.moveTo(x-h*.33,y+13);ctx.lineTo(x,y-h);ctx.lineTo(x+h*.33,y+13);ctx.fill()
  }
 }
 const t=new T.CanvasTexture(panel);t.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false})
}
export function buildRoom(i){
 const scene=new T.Scene()
 scene.background=new T.Color('#f4dcc2')
 const {box,drum,oval,complete,piece}=builder(),view=scenery(i)
 const walnut=mat('#996d53','wood'),oakM=mat('#f8d3a3','wood'),honey=mat('#dbab78','wood'),trim=mat('#503932'),accent=mat(tones[[0,1,2,6][i%4]])
 const floor=[oakM,honey,mat('#fbd7a8','wood'),mat('#dcb78a','wood')]
 for(let j=0;j<20;j++){
  const x=-4.37+j*.46
  box(floor[(j*3+i)%4],.457,.104,7.27,x,-.052,0)
 }
 box(honey,9.36,.16,7.4,0,3.23,0)
 for(const s of [-1,1]){
  box(walnut,9.4,.39,.18,0,.19,s*3.69)
  box(oakM,9.4,.1,.28,0,.43,s*3.66)
  box(walnut,.18,.39,7.4,s*4.69,.19,0)
  box(oakM,.28,.1,7.4,s*4.66,.43,0)
  box(walnut,.23,.27,7.4,s*4.62,3.02,0)
  box(walnut,9.4,.29,.23,0,3.02,s*3.62)
  for(let k=-3;k<=3;k++){
   const z=k*1.18
   box(honey,.165,2.64,.144,s*4.68,1.68,z)
   box(trim,.054,2.5,.15,s*4.588,1.68,z)
  }
  piece(view,new T.PlaneGeometry(7.5,3.18),4.86*s,1.54,0,0,s<0?Math.PI/2:-Math.PI/2)
  for(const z of [-2.38,0,2.38])box(walnut,9.43,.25,.138,0,3.055,z)
  for(let k=0;k<7;k++)box(k%2?oakM:honey,.548,2.6,.156,s*(1.118+k*.546),1.68,3.68)
 }
 const side=i%3===0?1:i%3===1?-1:0
 for(let j=-5;j<=5;j++){
  box(trim,.082,2.64,.102,.915*j,1.68,-3.65)
  if((i%4===0&&Math.abs(j)<=2)||(i%4===2&&Math.abs(j)>2)||(i%4===1&&j*side>=1)){
   box(j%2?oakM:honey,.911,2.46,.077,.915*j,1.675,-3.688)
   for(let k=-2;k<=2;k++)box(j%2?honey:walnut,.021,2.45,.02,.915*j+k*.144,1.675,-3.639)
   if(Math.abs(j)%2===0&&Math.abs(j)<5){
    box(trim,.684,.895,.051,.915*j,1.956,-3.56)
    box(mat('#fff2cf'),.599,.811,.056,.915*j,1.956,-3.55)
    const sign=Math.sign(j)
    if(sign===0){
      drum(mat('#e59a38'),.221,.221,.024,0,2.005,-3.51,Math.PI/2)
      for(let k=0;k<3;k++)box(accent,.45-k*.11,.031,.02,0,1.74-k*.056,-3.499)
    }else{
      drum(j<0?accent:mat('#de6f43'),.134,.134,.024,.915*j+sign*.081,2.134,-3.51,Math.PI/2)
      for(let k=0;k<2;k++)piece(k===0?mat('#54816c'):mat('#24534e'),new T.CircleGeometry(.247,28,0,Math.PI).scale(1-k*.17,.85-k*.09,1),.915*j+sign*k*.041,1.775-k*.09,-3.49+k*.01)
    }
   }
  }
 }
 piece(view,new T.PlaneGeometry(9.64,3.19),0,1.54,-3.88)
 // One bank of leaves close to the glazing gives parallax against distant hills.
 for(const sign of [-1,1]){
  const x=sign*4.765,z=(i%3-1)*1.37
  drum(walnut,.056,.067,4.65,x,1.8,z)
  for(let k=0;k<14;k++){
   const leaf=new T.IcosahedronGeometry(1,1).scale(.071,.36,.42)
   piece(mat(['#688449','#b3bd4d','#8aa64d'][k%3]),leaf,x,2.84-.58*Math.cos(2.4*k),z+(k-7)*.19)
  }
 }
 for(const s of [-1,1])box(walnut,.135,2.95,.21,.852*s,1.475,3.61)
 box(walnut,1.68,.613,.19,0,2.646,3.64)
 box(accent,1.6,2.32,.168,0,1.16,3.689)
 for(const s of [-1,1])box(oakM,.68,1.75,.14,s*.36,1.16,3.641,.036)
 oval(gold(),.067,.064,.073,.53,.89,3.53)
 box(accent,1.43,.012,.68,0,.01,3.245)
 const main=complete()
 scene.add(main)
 const sun=new T.DirectionalLight('#ffe1ae',2.12)
 sun.position.set(6,6,-4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.06,far:21})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.02;sun.shadow.bias=-.0004
 const ambient=new T.HemisphereLight('#fff6da','#ffceab',1.81)
 scene.add(sun,ambient)
 const lightDay=new T.Color('#fffaf2'),lightNight=new T.Color('#36577f')
 return {scene,update(night=0){
  view.color.copy(lightDay).lerp(lightNight,night)
  sun.intensity=2.25-night*2.08
  ambient.intensity=1.86-night*.96
 },dispose(){disposeDecor(main);sun.shadow.dispose();scene.clear()}}
}
export function inspectRoom(i){
 const room=buildRoom(i)
 const pieces=defaults(i).map(p=>{
  const o=furnish(p)
  o.rotation.y=p.angle*Math.PI/2
  o.position.set(p.x,0,p.z);room.scene.add(o);return o
 })
 return {...room,dispose(){pieces.forEach(disposeDecor);room.dispose()}}
}
export function makeThumb(kind,renderer){
 const preview=new T.Scene(),cam=new T.PerspectiveCamera(35,1.33,.01,60)
 const m=furnish(item(kind,0,0,0,kind==='sofa'?4:1))
 m.traverse(o=>{if(o.material?.transparent)o.visible=false})
 const box=new T.Box3().setFromObject(m)
 const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 const distance=Math.max(size.x*.88,size.y,size.z*.83)*2.15
 cam.position.set(.63,.58,1).normalize().multiplyScalar(distance).add(center);cam.lookAt(center)
 const sun=new T.DirectionalLight('#fff3d9',2.25);sun.position.set(1,2,1)
 preview.background=new T.Color('#fffaf3');preview.add(m,sun,new T.HemisphereLight('#fffce3','#fff0bc',1.85))
 const w=144,h=108,target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace})
 const previous=renderer.getRenderTarget(),needs=renderer.shadowMap.needsUpdate
 const image=document.createElement('canvas');image.width=w;image.height=h
 const ctx=image.getContext('2d'),pixels=ctx.createImageData(w,h)
 try{
  renderer.setRenderTarget(target);renderer.render(preview,cam)
  const bytes=new Uint8Array(w*h*4)
  renderer.readRenderTargetPixels(target,0,0,w,h,bytes)
  for(let j=0;j<h;j++)pixels.data.set(bytes.subarray(j*w*4,(j+1)*w*4),(h-j-1)*w*4)
  ctx.putImageData(pixels,0,0)
  return image.toDataURL('image/png')
 }finally{
  renderer.setRenderTarget(previous);renderer.shadowMap.needsUpdate=needs;target.dispose();disposeDecor(m)
 }
}
