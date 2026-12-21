import * as T from 'three'
import {atlas} from './kit.js'
const {sin,cos,PI}=Math
const image=new Image()
image.src=atlas
// One small texture per district, shared by the held equipment and flying berry.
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
 const items=[0,1,2,3].map(plane),berry=plane(4)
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
 const slash=ring(.925,PI*.8,0xffdc73),aura=ring(.955,2*PI,0xaffff1)
 const aim=new T.Vector3(),rot=new T.Quaternion(),axis=new T.Vector3(0,0,1)
 return function show(camera,p,k,a,beat){
  for(const [f,token] of errands){
   const sign=f.dir>4?-1:1
   token.visible=true;token.quaternion.copy(camera.quaternion)
   token.position.set(f.x+sign*.275,f.y+.46+.032*Math.sin((f.x+f.z)*6),f.z+.15)
   token.scale.setScalar(.4)
  }
  let i=a?.slot??k.slot,u=a?a.elapsed/a.duration:0,t=sin(PI*u),side=p.dir>4?-1:1
  items.forEach((o,n)=>o.visible=i===n)
  const hand=items[i],chop=a?.chop
  let swing=i===0?(chop?1.12*t-2.2*Math.pow(t,3):1.65*t):0
  let theta=side*(i===0?.41+(chop?swing:-swing):i===1?-.17*t:i===2?-.65+t*.26:-.38+t*.58)
  const scale=[.9,.72,.88,.7][i]*(1+(i===1?.5:.16)*t)
  hand.scale.set(side*scale,scale,scale)
  hand.quaternion.copy(camera.quaternion).multiply(rot.setFromAxisAngle(axis,theta))
  const anchor=[[.23,.28],[.05,.01],[.06,.05],[.18,.29]][i]
  hand.position.set(p.x+side*(.28+(i<2?.17:-.15)*t),p.y+.51+(chop?.3*sin(2*PI*u):.06*t),p.z+.17)
  hand.position.add(aim.set(anchor[0]*side,anchor[1],0).multiplyScalar(scale).applyQuaternion(hand.quaternion))
  slash.visible=i===0&&t>.24
  if(slash.visible){
   slash.position.set(p.x,p.y+.6,p.z+.19);slash.rotation.set(chop?-.18:-1.24,0,side===1?-.78-u*1.1:PI-.62+u)
   slash.scale.setScalar(.79+.38*t);slash.material.opacity=t*.85
  }
  aura.visible=!!beat||i===1&&!!a
  if(aura.visible){
   aura.position.set(p.x,p.y+.075,p.z);aura.rotation.x=-PI/2
   aura.scale.setScalar(beat?.56+beat*1.2:.74+t*.35)
   aura.material.color.set(beat>.48?0xffb847:0x90ffeb)
  }
  arrow.visible=i===2&&u>.22;berry.visible=i===3&&u>.22
  if(arrow.visible||berry.visible){
   let f=(u-.22)/.78,o=i===2?arrow:berry,{from,to}=a
   let dx=to.x-from.x,dz=to.z-from.z
   o.position.set(from.x+dx*f,from.y+.73+(to.y-from.y)*f+sin(PI*f)*(i===3?1.3:.4),from.z+dz*f)
   o.quaternion.copy(camera.quaternion);o.rotateZ(i===2?Math.atan2(-dz*.55+to.y-from.y,dx):f*7)
   if(i===3)o.scale.setScalar(.44)
  }
 }
}
