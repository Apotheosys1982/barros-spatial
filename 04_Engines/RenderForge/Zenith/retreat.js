import {library,prepareLibrary} from './library.js'
import {envelope} from './envelope.js'
import {finish} from './finish.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export async function retreat(scene,block){
  let seed=2203
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const mat=(color,roughness=.68,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  const iron=mat(0x241e1b,.32,.63),gold=finish('brass',0xc39764),oak=finish('oak',0x966442),walnut=finish('oak',0x553724)
  const marble=finish('travertine',0xe9dac0),velvet=finish('linen',0x7f6755),linen=finish('linen',0xe9dbc6),ink=mat(0x231c1a),sage=finish('linen',0x455454)
  const stone=finish('stone',0x968375),leather=finish('leather',0x8f462b)
  const glass=new T.MeshPhysicalMaterial({color:0x99b4c6,metalness:0,ior:1.51,roughness:.045,specularIntensity:1,transparent:true,opacity:.13,depthWrite:false,side:T.FrontSide})
  const glow=mat(0xffdb98,.32,0,{emissive:0xffb967,emissiveIntensity:3})
  function tex(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'))
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
  }
  const floor=finish('floor',0xffffff)
  const shadow=new T.MeshBasicMaterial({map:tex(128,c=>{
    const g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'#120710cf');g.addColorStop(.65,'#10051060');g.addColorStop(1,'#10051000');c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false})
  const bins=new Map(),slides=[],lamps=[]
  let target=null
  function put(g,m,x,y,z,rx=0,ry=0){
    if(target){
      const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);target.add(mesh);return
    }
    if(g.index)g=g.toNonIndexed()
    g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z)
    if(!bins.has(m))bins.set(m,[])
    bins.get(m).push(g)
  }
  function box(m,x,y,z,w,h,d,r=0,a=0){
    put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,0,a)
  }
  function cyl(m,x,y,z,r,h,b=r){put(new T.CylinderGeometry(r,b,h,32),m,x,y,z)}
  function ring(m,x,y,z,r,t){put(new T.TorusGeometry(r,t,8,80),m,x,y,z,Math.PI/2)}
  function ao(x,z,w,d,y=.013){put(new T.PlaneGeometry(w,d),shadow,x,y,z,-Math.PI/2)}
  function bulb(x,y,z,power,reach){
    const l=new T.PointLight(0xffb664,power,reach,1.65);l.position.set(x,y,z);scene.add(l);lamps.push([l,power])
  }
  box(iron,0,-.34,12.875,20.12,.56,10.25)
  box(floor,0,-.028,10.875,20,.06,6.25)
  box(gold,0,.004,7.745,4,.009,.075)
  box(iron,0,3.916,7.712,4.09,.12,.184)
  for(const s of [-1,1])box(walnut,s*2.036,1.965,7.712,.104,3.93,.228)
  box(iron,0,4.19,10.875,20.65,.38,6.86)
  box(walnut,0,3.98,10.875,20,.04,6.25)
  for(let i=-5;i<=5;i++){
    const x=i*1.98
    box(oak,x,3.91,10.87,.13,.13,6.22)
    box(gold,x,3.84,10.87,.014,.014,6.22)
  }
  for(let i=0;i<4;i++)box(oak,0,3.916,7.88+i*1.99,19.9,.114,.092)
  envelope(scene)
  const silk=linen.clone();silk.side=T.DoubleSide;silk.transparent=true;silk.opacity=.87
  for(let s of [-1,1])for(const [x,w] of [[9.35,.87],[4.25,.64],[2.15,.72]]){
    const g=new T.PlaneGeometry(w,3.8,96,28),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)/w+.5,v=.5-p.getY(i)/3.8,r=u*Math.PI*13
      p.setXYZ(i,p.getX(i)*(1+.22*v),p.getY(i)+.012*v*Math.cos(r),.085*Math.sin(r+v*.7*Math.sin(r*.14))+.013*Math.sin(2*r)+.04*v*v)
    }
    g.computeVertexNormals();put(g,silk,s*x,1.93,13.71)
  }

  for(const s of [-1,1]){
    box(ink,s*6,2,7.78,8,4,.14);block(s*6,7.78,8,.14)
    block(s*10,12.87,.12,10.3)
    block(s*5.8,14,8.4,.08)
    box(iron,s*10,.55,16,.055,1.1,.055)
    box(glass,s*10,.54,16,.025,1.08,4)
    box(gold,s*10,1.09,16,.055,.045,4)
    target=new T.Group();scene.add(target);slides.push([target,s])
    box(glass,0,1.98,14.1,1.57,3.93,.025)
    for(const k of [-1,1])box(iron,k*.78,2,14.1,.056,4,.08)
    for(let dir of [-1,1]){
      cyl(gold,-s*.63,1.18,14.1+dir*.087,.017,.68)
      for(let y of [.905,1.455])box(gold,-s*.63,y,14.1+dir*.044,.03,.03,.089)
    }
    box(iron,0,.058,14.1,1.56,.08,.07)
    target=null
  }
  block(0,18,20,.09)
  for(let x=-10;x<=10;x+=2)box(iron,x,.55,18,.04,1.1,.05)
  box(glass,0,.54,18,20,1.08,.025);box(gold,0,1.1,18,20,.04,.055)
  for(let i=0;i<20;i++)box(i%4?oak:walnut,0,-.03,14.1+.2*i,20,.06,.194)
  box(glow,0,-.23,18.01,20,.045,.025)
  await prepareLibrary()
  const updateLibrary=library(scene,block)
  // Sleeping suite and library
  box(velvet,5.9,.87,8.07,3.38,1.74,.24,.11)
  block(5.9,9.43,3,2.72);ao(5.9,9.43,4.5,4)
  box(walnut,5.9,.25,9.5,3,.46,2.66,.065)
  box(linen,5.9,.62,9.5,2.94,.41,2.57,.16)
  box(sage,5.9,.801,10.1,3.03,.18,1.48,.085)
  for(const s of [-1,1]){
    box(linen,5.9+s*.686,.919,8.69,1.23,.26,.69,.13)
    const x=5.9+s*1.99
    box(walnut,x,.31,8.56,.68,.57,.71,.024)
    box(marble,x,.636,8.56,.735,.056,.77,.017)
    for(const y of [.22,.48])box(oak,x,y,8.916,.645,.248,.036,.01);block(x,8.56,.69,.74)
    cyl(gold,x,.86,8.56,.026,.4);cyl(glow,x,1.08,8.56,.155,.31,.215)
  }
  for(let k=0;k<9;k++)box(velvet,5.9+(k-4)*.366,.948,8.217,.36,1.47,.105,.05)
  for(let s of [-1,1]){
    box(linen,5.9+s*.695,1.078,8.71,1.04,.22,.51,.106,s*.09)
    bulb(5.9+s*1.99,1.28,8.89,1.8,2.64)
    for(let y of [.22,.48])box(gold,5.9+s*1.99,y,8.94,.21,.016,.05)
  }
  const blanket=new T.PlaneGeometry(3.47,.78,88,42),points=blanket.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i)
    points.setXYZ(i,T.MathUtils.clamp(x,-1.54,1.54),y,.017*Math.sin(28*x+y*2)+.007*Math.sin(x*51)-Math.max(0,Math.abs(x)-1.54))
  }
  blanket.computeVertexNormals();put(blanket,velvet,5.9,.94,10.37,-Math.PI/2)
  for(const x of [-7,7]){
    ao(x,15.7,5,1.45);block(x,15.7,3,.72)
    box(iron,x,.2,15.7,2.64,.39,.5)
    box(oak,x,.44,15.7,3,.13,.72,.055)
    box(glow,x,.34,15.443,2.6,.024,.018)
  }
  for(const [material,list] of bins){
    const mesh=new T.Mesh(mergeGeometries(list),material)
    mesh.receiveShadow=mesh.castShadow=!material.transparent&&material!==glow
    scene.add(mesh)
  }
  return ({lights,door,time})=>{
    updateLibrary({time,lights})
    slides.forEach(([m,s])=>m.position.x=s*(.8+door*1.65))
    glow.emissiveIntensity=lights?1.4:0
    glow.color.set(lights?0xffdb98:0x56412b)
    lamps.forEach(([l,p])=>l.intensity=lights?p:0)
  }
}
