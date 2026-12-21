import * as T from 'three'
import {makeView as ridge} from '../ridge/view.js'
import pair from './pair.webp'
const S=T.MathUtils.smoothstep,K=2*Math.tan(32*Math.PI/180)
function anchor(o,x,y,h,r=0){
 const d=.44*K
 o.position.set(x*d,(.5-y)*d,-.44);o.scale.setScalar(h*d);o.rotation.z=r
}
export async function makeView(){
 const root=await ridge(),base=root.pose
 const [rest,raised,arm,back]=root.getObjectByName('Wrist').children
 // Leave locked meshes intact. Align the two optical centers before mixing.
 for(const o of [rest,arm,back]){
  o.material.uniforms.weight={value:1}
  o.material.fragmentShader='uniform float weight;\n'+o.material.fragmentShader.replace('smoothstep(.74,.99,tex.a)','smoothstep(.74,.99,tex.a)*weight')
 }
 rest.renderOrder=6
 const sheet=await new T.TextureLoader().loadAsync(pair)
 sheet.colorSpace=T.SRGBColorSpace
 const prop=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:sheet,alphaTest:.76,depthTest:false,depthWrite:false,transparent:true}))
 prop.renderOrder=4.5;root.add(prop)
 const iris=new T.Group();root.add(iris)
 const metal=new T.MeshBasicMaterial({color:0x343e4b,transparent:true,depthWrite:false,depthTest:false})
 const light=metal.clone();light.color.setRGB(2,.62,.04)
 for(let i=0;i<3;i++){
  const jaw=new T.Group();iris.add(jaw);jaw.rotation.z=i*2*Math.PI/3
  for(const [rad,thick,m] of [[.44,.11,metal],[.37,.032,light]]){
   const edge=new T.Mesh(new T.TorusGeometry(rad,thick,6,20,1.81),m)
   edge.renderOrder=4.3;jaw.add(edge)
  }
 }
 root.pose=(ads,kick,bob,count,aspect,time,t,zone,secondary=0)=>{
  base(ads,kick,bob,count,aspect,time,0,zone)
  prop.visible=iris.visible=false;raised.visible=back.visible=arm.visible=false
  const p=secondary||t
  const fade=S(p,.015,.16)*(1-S(p,.87,1))
  rest.material.uniforms.weight.value=1-fade
  if(!p)return
  rest.visible=fade<1
  const lift=S(p,.04,.31)*(1-S(p,.72,.995)),contact=S(p,.34,.57)
  const tilt=secondary?0:lift
  const bx=.188+.115*lift,by=.745-.158*tilt,bh=.805+.144*tilt
  back.visible=arm.visible=fade>0
  back.material.uniforms.weight.value=arm.material.uniforms.weight.value=fade
  back.place(bx,by,bh,.11*tilt)
  const reset=S(p,.55,.70)*(1-S(p,.71,.84))
  const release=S(p,.32,.54),grip=S(p,.68,.92)
  const x=secondary?-.13-.365*lift+.225*release*lift:-.125-.285*lift+.336*contact*lift
  const y=secondary?.84-.26*lift-.12*Math.sin(Math.PI*release)+.20*S(p,.53,.75)*(1-grip):
    .855+.45*Math.sin(Math.PI*S(p,.09,.397))-.186*lift+.082*reset
  const h=.69+.045*lift,angle=secondary?.055-.25*lift+.48*lift*release:-.075+.115*lift-.09*reset
  arm.place(x,y,h,angle)
  // Local palm coordinate projected through the same wrist transform.
  const u=.438*h,v=.365*h
  let px=x+u*Math.cos(angle)-v*Math.sin(angle),py=y-u*Math.sin(angle)-v*Math.cos(angle)
  const dock=S(p,.52,.62),toss=S(p,.36,.54)
  if(secondary){
   px=T.MathUtils.lerp(px,.018,toss);py=T.MathUtils.lerp(py,.454,toss)
  }else{
   px=T.MathUtils.lerp(px,.242,dock);py=T.MathUtils.lerp(py,.474,dock)
   iris.visible=p>.32&&p<.85
   anchor(iris,.242,.474,.19*S(p,.32,.54)*(1-S(p,.74,.85)),reset*1.3)
   for(const j of iris.children)for(const arc of j.children)arc.position.y=.11*reset
  }
  const amount=secondary?S(p,.04,.18)*(1-.76*toss):S(p,.225,.32)*(1-dock)
  prop.visible=amount>.001&&(secondary?p<.54:true)
  if(prop.visible){
   const uv=prop.geometry.attributes.uv
   if(prop.userData.tile!==!!secondary){
    prop.userData.tile=!!secondary
    for(let i=0;i<uv.count;i++)uv.setX(i,(i%2+(secondary?1:0))*.5)
    uv.needsUpdate=true
   }
   anchor(prop,px,py,.272*amount,angle+(secondary?toss*1.4:dock*.8))
  }
  root.userData.pose={px,py,prop:prop.visible,arm:arm.visible,reset}
 }
 return root
}
