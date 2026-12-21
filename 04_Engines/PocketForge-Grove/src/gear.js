import * as T from 'three'
import {atlas} from './kit.js'
const {sin,cos,PI}=Math
const image=new Image()
image.src=atlas
// Only resident parcels and the free-flying berry use this texture.
export function props(scene,actors,district){
 const tex=new T.CanvasTexture(document.createElement('canvas'))
 const c=tex.image;c.width=1280;c.height=128
 function paint(){
  const w=image.width/4,h=image.height/4
  ;[0,1,2,3,8,7,10,11,9,5].forEach((id,i)=>c.getContext('2d').drawImage(image,w*(id%4),h*Math.floor(id/4),w,h,128*i,0,128,128))
  tex.needsUpdate=true
 }
 if(image.naturalWidth)paint();else image.addEventListener('load',paint,{once:true})
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter
 function plane(id){
  let g=new T.PlaneGeometry(1,1),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setX(i,(uv.getX(i)*.98+.01+id)/10)
  const v=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,alphaTest:.3,side:T.DoubleSide}))
  scene.add(v);v.visible=false;return v
 }
 const berry=plane(4)
 const errands=actors.map(a=>[a.state,plane(({post:5,peach:9,river:8,linn:6,merchant:district==='berry'?4:7})[a.o.id]??5)])
 const arrow=new T.Group()
 for(const [x,y,r,l] of [[0,0,0,.52],[.19,.05,-.68,.18],[.19,-.05,.68,.18],[-.2,.04,-.68,.14],[-.2,-.04,.68,.14]]){
  const t=new T.Mesh(new T.BoxGeometry(l,.04,.04),new T.MeshBasicMaterial({color:0xffe09b}))
  t.position.set(x,y,0);t.rotation.z=r;arrow.add(t)
 }
 scene.add(arrow)
 function ring(inner,arc,color){
  let mesh=new T.Mesh(new T.RingGeometry(inner,1,42,1,0,arc),new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false}))
  scene.add(mesh);return mesh
 }
 const aura=ring(.955,2*PI,0xaffff1)
 return function show(camera,p,k,a,beat){
  for(const [f,token] of errands){
   const sign=f.dir>4?-1:1
   token.visible=true;token.quaternion.copy(camera.quaternion)
   token.position.set(f.x+sign*.275,f.y+.46+.032*Math.sin((f.x+f.z)*6),f.z+.15)
   token.scale.setScalar(.4)
  }
  const i=a?.slot,u=a?a.elapsed/a.duration:0,t=sin(PI*u)
  aura.visible=!!beat||i===1&&!!a
  if(aura.visible){
   aura.position.set(p.x,p.y+.075,p.z);aura.rotation.x=-PI/2
   aura.scale.setScalar(beat?.56+beat*1.2:.74+t*.35)
   aura.material.color.set(beat>.48?0xffb847:0x90ffeb)
  }
  arrow.visible=i===2&&u>=.5;berry.visible=i===3&&u>=.5
  if(arrow.visible||berry.visible){
   let f=(u-.5)*2,o=i===2?arrow:berry,{from,to}=a
   let dx=to.x-from.x,dz=to.z-from.z
   const side=a.facing>4?-1:1
   o.position.set(from.x+side*.63*(1-f)+dx*f,from.y+.58+(i===3?.2:0)*(1-f)+(to.y-from.y)*f+sin(PI*f)*(i===3?1.3:.4),from.z+dz*f)
   o.quaternion.copy(camera.quaternion);o.rotateZ(i===2?Math.atan2(-dz*.55+to.y-from.y,dx):f*7)
   if(i===3)o.scale.setScalar(.44)
  }
 }
}
