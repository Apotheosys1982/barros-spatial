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
  box(iron,0,4.19,10.875,20.65,.38,6.86)
  box(walnut,0,3.98,10.875,20,.04,6.25)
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
  await prepareLibrary()
  const updateLibrary=library(scene,block)
  // Sleeping suite and library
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
