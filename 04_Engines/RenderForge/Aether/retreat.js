import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function retreat(scene,block){
  let seed=2203
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const mat=(color,roughness=.68,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  const iron=mat(0x212431,.32,.63), gold=mat(0xd39a5b,.27,.69), oak=mat(0x875137), walnut=mat(0x492920), marble=mat(0xe4cfad,.29), velvet=mat(0x256068), leather=mat(0x9c4628), linen=mat(0xe6c29e), ink=mat(0x282332), rug=mat(0x66343a), sage=mat(0x55786b)
  const glass=mat(0x94badc,.1,.18,{transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide})
  const glow=mat(0xffdb98,.32,0,{emissive:0xffb967,emissiveIntensity:3})
  function tex(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'))
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
  }
  const planks=tex(1024,c=>{
    c.fillStyle='#39201c';c.fillRect(0,0,1024,1024)
    for(let y=0;y<1024;y+=32){
      const start=-Math.floor(rand()*512)
      for(let x=start;x<1024;x+=512){
        c.fillStyle='hsl('+(19+rand()*7)+' 36% '+(33+rand()*8)+'%)'
        c.fillRect(x,y,511,31)
        for(let i=0;i<90;i++){
          const h=y+rand()*31
          c.strokeStyle=rand()<.55?'#280e0016':'#ffcb8b14'
          c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+200,h-3+rand()*6,x+380,h+rand()*6-3,x+511,h);c.stroke()
        }
      }
    }
  })
  planks.repeat.set(3,1)
  const floor=mat(0xffffff,.39,0,{map:planks,bumpMap:planks,bumpScale:.012})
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
  for(let i=-19;i<=19;i++)box(oak,i*.51,3.947,10.87,.037,.044,6.2)
  for(const s of [-1,1]){
    box(ink,s*6,2,7.78,8,4,.14);block(s*6,7.78,8,.14)
    for(let i=0;i<57;i++)box(i%3?oak:walnut,s*(2.08+i*.14),2,7.87,.115,4,.08)
    box(glow,s*6,3.76,7.94,8,.034,.045)
    box(gold,s*2.02,2,7.95,.08,4,.12)
    block(s*10,12.87,.12,10.3)
    block(s*5.8,14,8.4,.08)
    box(glass,s*9.98,2,10.9,.02,4,6.2)
    box(glass,s*5.8,2,14,8.4,4,.02)
    for(let i=0;i<=4;i++){
      box(iron,s*10,2,7.8+i*1.55,.1,4,.07)
      box(iron,s*(1.6+i*2.1),2,14,.075,4,.12)
    }
    box(glow,s*5.8,3.87,13.85,8.4,.025,.024)
    box(iron,s*10,.55,16,.055,1.1,.055)
    box(glass,s*10,.54,16,.025,1.08,4)
    box(gold,s*10,1.09,16,.055,.045,4)
    target=new T.Group();scene.add(target);slides.push([target,s])
    box(glass,0,1.98,14.1,1.57,3.93,.025)
    for(const k of [-1,1])box(iron,k*.78,2,14.1,.056,4,.08)
    box(gold,-s*.66,1.12,14.17,.038,.54,.075)
    target=null
  }
  block(0,18,20,.09)
  for(let x=-10;x<=10;x+=2)box(iron,x,.55,18,.04,1.1,.05)
  box(glass,0,.54,18,20,1.08,.025);box(gold,0,1.1,18,20,.04,.055)
  for(let i=0;i<20;i++)box(i%4?oak:walnut,0,-.03,14.1+.2*i,20,.06,.194)
  box(glow,0,-.23,18.01,20,.045,.025)
  // Recessed halo pendants, three suspension wires per ring
  for(const x of [-5.75,5.75]){
    for(const [r,h] of [[1.88,3.53],[1.34,3.31]]){
      ring(gold,x,h,10.9,r,.055);ring(glow,x,h-.049,10.9,r,.033)
      for(let i=0;i<3;i++)cyl(iron,x+r*Math.cos(i*2.094),(h+4)/2,10.9+r*Math.sin(i*2.094),.007,4-h)
    }
    bulb(x,3.05,10.9,14,6)
  }
  function lamp(x,z){
    cyl(gold,x,.06,z,.24,.1);cyl(gold,x,.88,z,.023,1.65)
    cyl(glow,x,1.66,z,.216,.44,.32);ring(gold,x,1.44,z,.32,.014)
    bulb(x,1.35,z,3,3.2);block(x,z,.46,.46)
  }
  lamp(-8.72,9.25);lamp(8.8,8.78)
  // Sunset salon
  box(rug,-5.8,.008,11.05,6.34,.016,4.5)
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    box(linen,-5.8,.018,11.05+s*(2.1-i*.05),6-i*.1,.003,.012)
    box(linen,-5.8+s*(3-i*.05),.018,11.05,.012,.003,4.2-i*.1)
  }
  function sofa(x,z,count,m,dir){
    const w=count*.92+.36
    ao(x,z,w*1.52,1.94,.024);block(x,z,w,1.02)
    box(walnut,x,.15,z,w-.22,.23,.79,.05)
    box(gold,x,.257,z,w-.13,.036,.87)
    box(m,x,.6,z-dir*.392,w,.8,.29,.13)
    for(let i=0;i<count;i++){
      const xx=x+.92*(i-(count-1)/2)
      box(m,xx,.4,z+dir*.11,.91,.29,.8,.11)
      box(m,xx,.8,z-dir*.218,.91,.6,.28,.113)
    }
    for(const s of [-1,1])box(m,x+s*(w/2-.11),.51,z,.235,.58,1.03,.1)
    box(linen,x+.31*(count-1),.735,z+dir*.028,.45,.45,.19,.084,.26)
  }
  sofa(-5.8,9.44,4,velvet,1)
  sofa(-7.27,12.65,1,leather,-1);sofa(-4.33,12.65,1,leather,-1)
  for(const [x,r,h] of [[-6.25,.66,.44],[-5.08,.42,.53]]){
    ao(x,11.1,r*3,r*3,.025);block(x,11.1,r*2,r*2)
    cyl(gold,x,h/2,11.1,r*.32,h,r*.65);cyl(marble,x,h,11.1,r,.06)
    cyl(glow,x,h+.112,11.1,.062,.16)
  }
  // Sleeping suite and library
  box(velvet,5.9,.87,8.07,3.38,1.74,.24,.11)
  block(5.9,9.43,3,2.72);ao(5.9,9.43,4.5,4)
  box(walnut,5.9,.25,9.5,3,.46,2.66,.065)
  box(linen,5.9,.62,9.5,2.94,.41,2.57,.16)
  box(sage,5.9,.801,10.1,3.03,.18,1.48,.085)
  for(const s of [-1,1]){
    box(marble,5.9+s*.686,.919,8.69,1.23,.26,.69,.13)
    const x=5.9+s*1.99
    box(oak,x,.33,8.56,.69,.66,.74,.04);block(x,8.56,.69,.74)
    cyl(gold,x,.86,8.56,.026,.4);cyl(glow,x,1.08,8.56,.155,.31,.215)
  }
  for(let i=0;i<6;i++){
    const y=.26+i*.546
    box(oak,3.01,y,8.21,1.86,.058,.58)
    for(let j=0;j<13;j++){
      const h=.19+rand()*.24
      box([velvet,walnut,ink,sage,leather,linen][Math.floor(rand()*6)],2.23+j*.086,y+.03+h/2,8.26,.082,h,.36)
    }
    box(glow,3.01,y-.023,8.51,1.86,.021,.015)
  }
  block(3.01,8.21,1.86,.58)
  sofa(6,12.02,3,leather,1)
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
  return ({lights,door})=>{
    slides.forEach(([m,s])=>m.position.x=s*(.8+door*1.65))
    glow.emissiveIntensity=lights?2.4:0
    glow.color.set(lights?0xffdb98:0x56412b)
    lamps.forEach(([l,p])=>l.intensity=lights?p:0)
  }
}
