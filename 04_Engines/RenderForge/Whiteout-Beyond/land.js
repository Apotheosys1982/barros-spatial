import * as T from 'three'
import {box,arc,mesh,cyl,beam,batch,group,rng,label,V,tau,pi,lamp} from './kit.js'
import {sprays} from './fir.js'
import {plan,caches,names,doors,gateOpen,exposed} from './route.js'
import {custodian} from './ice/custodian.js'
export function ridgeHeight(x,z,lift){
 if(Math.abs(x-6)>3.2)return 0
 if(z<=-25&&z>-31)return lift
 if(z<=-31&&z>=-59)return Math.min(2.4,(z+59)*.2)
 return 0
}
export async function landscape(scene,m,solid,world,gl,sky){
 const passage=group(scene),wild=group(scene),plant=group(scene),arena=group(scene)
 const {iron,black,rail,wall,orange,hot,blue,warm,glass,snow,rock,gold}=m
 const random=rng(8931),steel=m.iron.clone();steel.color.setHex(0x314966)
 const ice=m.snow.clone();ice.onBeforeCompile=m.snow.onBeforeCompile;ice.color.setHex(0x83b5cd);ice.metalness=.47;ice.roughness=.24;ice.envMapIntensity=1.7
 let no=0
 const block=(g,k,...a)=>{solid('ridge'+no++,a);return box(g,k,...a)}
 const sign=(g,s,x,y,z,w,h)=>mesh(g,new T.PlaneGeometry(w,h),label(s),x,y,z)
 const bars=(g,x,y,z,w,h,d)=>solid('bound'+no++,[x,y,z,w,h,d])
 bars(null,0,4,28.2,65,10,.5)
 for(const s of [-1,1]){
  bars(null,s*18.6,4,6,1,10,56)
  bars(null,s*27,4,-74,1,12,80)
  bars(null,s*15.8,4,-153,1,12,82)
 }
 bars(null,0,4,-191,62,12,1)
 const tunnel=group(passage)
 for(const s of [-1,1]){
  block(tunnel,wall,6+s*3.12,3,-25.5,.25,6.8,19.5)
  box(tunnel,orange,6+s*2.965,1,-25.5,.07,.17,19)
  for(let i=0;i<7;i++){
   const z=-17-i*2.8
   box(tunnel,steel,6+s*2.84,3,z,.28,6,.32)
   box(tunnel,hot,6+s*2.67,3.3,z,.07,1.53,.1)
   box(tunnel,iron,6,5.85,z,6,.26,.34)
   for(let j=0;j<3;j++)box(tunnel,j===1?orange:rail,6+s*(1.6+j*.38),5.48,z,.21,.24,2.82)
  }
 }
 box(tunnel,steel,6,6,-25.5,6.4,.22,19)
 box(tunnel,iron,6,-.11,-20.5,6,.22,9)
 box(tunnel,iron,6,2.27,-39,6,.26,16)
 const lift=group(passage,6,0,-28)
 box(lift,steel,0,-.15,0,6,.30,6)
 for(let i=-5;i<=5;i++)box(lift,orange,i*.5,.01,2.62,.22,.019,.58).rotation.y=.5
 for(let i=0;i<3;i++)box(lift,blue,-2.68,.01,-1+i,.08,.02,.63)
 const backstop=group(passage,6,0,-25)
 box(backstop,steel,0,3,0,6,6,.22)
 box(backstop,orange,0,3.43,-.12,6,.22,.05)
 backstop.visible=false
 const inst=group(passage)
 for(const s of [-1,1]){
  box(inst,iron,6+s*2.07,1.95,-15.55,.2,3.9,.49)
  box(inst,blue,6+s*1.98,1.92,-15.29,.06,3.37,.05)
 }
 sign(passage,'09    /    SERVICE',6,3.72,-15.12,3.66,.53)
 sign(passage,'M 09    ↑    RIDGE',6,5.14,-34.69,4,.68)
 const sliders=doors.map(([x,z,w,h],i)=>{
  const door=group([passage,passage,plant,plant][i],x,0,z)
  for(let s of [-1,1]){
   const panel=group(door,s*w/4,0,0)
   box(panel,i===0?wall:steel,0,h/2,0,w/2,h,.31)
   for(let j=0;j<5;j++)box(panel,iron,0,(j+.5)*h/5,.19,w/2-.18,h/5-.09,.11)
   box(panel,orange,0,h*.52,.27,w/2,.25,.08)
   box(panel,black,-s*(w/4-.08),h/2,.285,.15,h,.05)
   box(panel,blue,-s*(w/4-.12),h/2,.32,.035,h*.8,.05)
   batch(panel)
  }
  return door
 })
 batch(inst);batch(tunnel)
 const slope=group(wild),alpha=Math.atan(.2)
 box(slope,iron,6,1.068,-53,6,.26,Math.hypot(12,2.4)).rotation.x=alpha
 for(const s of [-1,1]){
  const x=6+s*2.93
  for(const h of [.34,1.03]){
   beam(slope,orange,[x,2.4+h,-35],[x,2.4+h,-47],.09)
   beam(slope,orange,[x,2.4+h,-47],[x,h,-59],.09)
  }
  for(let j=0;j<=12;j++){
   const z=-35-j*2,y=ridgeHeight(x,z,2.4)
   box(slope,steel,x,y+.5,z,.12,1.04,.11)
   box(slope,blue,x,y+1.06,z,.13,.047,.12)
  }
  bars(null,x,2,-46.95,.16,5,23.8)
  for(let z of [-38,-44,-50]){
   box(slope,wall,x,1,z,.54,2,.71)
   beam(slope,steel,[x,0,z-1.6],[x,2.3,z],.21)
  }
 }
 batch(slope)
 const floor=group(wild)
 const ground=new T.PlaneGeometry(126,100,120,110);ground.rotateX(-pi/2)
 const pos=ground.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)-70
  const shore=Math.max(0,Math.abs(x)-23),n=Math.sin(.27*x+.41*z)*Math.cos(.38*x-.36*z)
  pos.setY(i,-.071+.044*n+shore*(.42+.18*n))
  ground.attributes.uv.setXY(i,x/6,z/6)
 }
 ground.computeVertexNormals();mesh(floor,ground,snow,0,0,-70)
 const lake=mesh(floor,new T.CircleGeometry(1,72),ice,0,-.007,-79)
 lake.rotation.x=-pi/2;lake.scale.set(18,19,1)
 for(let i=0;i<72;i++){
  const t=random()*tau,r=random()*16,x=r*Math.cos(t),z=-79+r*Math.sin(t)
  beam(floor,m.ice,[x,-.003,z],[x+random()*2-1,-.003,z+random()*2],.012)
 }
 const trees=[],banks=group(wild)
 for(const s of [-1,1]){
  for(let i=0;i<104;i++){
   const x=s*(26+random()*16),z=-33-random()*80,h=6+random()*15
   trees.push([x,(Math.abs(x)-24)*.32-.54,z,h,random()*tau])
   cyl(banks,m.pine,x,(Math.abs(x)-24)*.32+h*.42,z,.01,h,6,h*.015)
  }
  for(let i=0;i<35;i++){
   const z=-34-i*2.35,r=2+random()*5,x=s*(29+r*.7)
   const stone=mesh(banks,new T.DodecahedronGeometry(1,1),rock,x,.37,z)
   stone.scale.set(r,r*1.4,r);stone.rotation.y=random()*pi
   const cap=mesh(banks,new T.DodecahedronGeometry(1,1),snow,x,r*.69,z)
   cap.scale.set(r*1.02,r*.81,r);cap.rotation.y=stone.rotation.y
  }
 }
 const firs=group(wild)
 await sprays(firs,trees)
 batch(banks)
 const skyline=group(wild)
 for(let i=0;i<48;i++){
  const x=(i%2?1:-1)*(34+random()*17),z=-42-random()*147
  const spire=cyl(skyline,i%3?ice:rock,x,5,z,random()*4,19+random()*40,7,5+random()*9)
  spire.rotation.z=.25*Math.sin(i)
 }
 for(let i=-7;i<=7;i++){
  const h=25+random()*32
  const face=cyl(skyline,rock,i*10,h*.5-6,-188,.45,h,7,17)
  face.rotation.z=.27*Math.cos(i)
  const peak=cyl(skyline,snow,i*10+Math.sin(-face.rotation.z)*h*.284,h*.784-5,-188,.6,h*.44,7,8)
  peak.rotation.z=face.rotation.z
 }
 batch(skyline)
 const works=group(wild),rotors=[]
 for(const [x,z] of [[-14,-67],[15,-87]]){
  const xx=x+Math.sign(x)*3
  block(works,wall,xx,2.3,z-2,4.5,4.6,5)
  box(works,steel,xx,4.6,z-2,5,.41,5.6)
  box(works,snow,xx,4.85,z-2,5.15,.18,5.65)
  box(works,warm,xx,3.2,z+.53,4,.77,.08)
  for(let i=-2;i<=2;i++)box(works,rail,xx+i,3.2,z+.604,.082,1,.09)
  cyl(works,iron,xx,7,z-2,.2,10,12,.51)
  const a=group(wild,xx,12,z-1.45);rotors.push(a)
  for(let i=0;i<3;i++){
   const f=group(a);f.rotation.z=tau*i/3
   box(f,m.white,0,2.32,0,.33,4.45,.17)
   box(f,orange,0,4.43,0,.34,.64,.2)
  }
  batch(a);cyl(works,steel,xx,12,z-1.44,.41,1,20).rotation.x=pi/2
 }
 batch(works)
 const dam=group(plant)
 for(const s of [-1,1]){
  block(dam,wall,s*18,7,-112,27,14,.9)
  block(dam,wall,s*17,6,-151,26,12,.9)
  block(dam,wall,s*15,4,-132,1,8,40)
  for(let i=0;i<9;i++){
   const x=s*(5.45+i*3.1)
   beam(dam,steel,[x,0,-108],[x,11,-111.34],1)
   box(dam,wall,x,12.85,-111,3,3,1.1)
   box(dam,i%3?warm:m.dim,x,13,-110.39,2.81,1.25,.14)
   box(dam,iron,x,13,-110.27,.066,1.4,.14)
   if(i<7)bars(null,x,3,-110,1,7,3.8)
  }
  for(let i=0;i<10;i++){
   const z=-114-i*3.85
   box(dam,iron,s*14.2,4,z,.65,8,.62)
   box(dam,warm,s*14.43,4.6,z,.17,1.72,3.2)
   beam(dam,steel,[s*14.2,4,z],[s*10,7.7,z],.45)
   if(i%2===0){
    block(dam,steel,s*12,1.37,z,3,2.74,3)
    cyl(dam,iron,s*12,3.24,z,1.27,1.1)
    cyl(dam,orange,s*12,3.78,z,1.29,.22)
   }
  }
  box(dam,orange,s*8,5.8,-131,.26,.26,38)
  box(dam,hot,s*6,7.25,-131,.14,.08,38)
 }
 block(dam,steel,0,9.5,-112,9,9,.9)
 block(dam,steel,0,6.5,-151,8,3,.9)
 box(dam,wall,0,8,-131,30,.45,39)
 box(dam,iron,0,14.52,-112,64,.64,4)
 box(dam,snow,0,14.92,-112,64,.28,4.21)
 box(dam,steel,0,-.12,-131,30,.24,39)
 for(let i=0;i<19;i++){
  box(dam,rail,0,7.66,-113-i*2,29,.25,.25)
  box(dam,iron,0,.008,-113-i*2,20,.009,.052)
 }
 for(let x of [-4,4])box(dam,orange,x,.005,-131,.095,.016,38)
 for(let s of [-1,1])box(dam,rail,3.5*s,6.44,-119.08,.07,2.65,.07)
 box(dam,iron,0,4.9,-119.11,8.14,1.14,.19)
 batch(dam)
 sign(plant,'04    /    HYDRO',0,7,-111.47,8,1.78)
 sign(plant,'BUS   II    →    I    →    III',0,4.9,-119,8,1)
 sign(plant,'GLACIAL    /    09',0,6,-150.49,6,1)
 const vents=[]
 for(let i=0;i<3;i++){
  const z=-119-i*8
  const slats=group(plant)
  for(let k=-5;k<=5;k++)box(slats,black,0,.023,z+k*.14,21,.032,.088)
  batch(slats)
  vents.push(box(plant,m.red,0,.025,z,21,.011,1.6))
 }
 const court=group(arena)
 block(court,wall,0,7,-192,44,14,2)
 for(let i=-4;i<=4;i++){
  box(court,iron,i*3,6,-188.94,2.8,1.68,.2)
  for(let j=0;j<6;j++)box(court,rail,i*3,5.38+j*.24,-188.81,2.76,.06,.08)
  box(court,snow,i*3,12,-190,3.12,.4,2.1)
  box(court,steel,i*3,1,-188.63,2.89,2,1.42)
 }
 for(const s of [-1,1]){
  for(let i=0;i<32;i++){
   const z=-153-i*1.1,x=s*(16+random()),h=1.8+random()*3
   const base=mesh(court,new T.DodecahedronGeometry(1,1),rock,x,h*.18,z)
   base.scale.set(1.1,h,1.48)
   const cap=mesh(court,new T.DodecahedronGeometry(1,1),snow,x,h*.63,z)
   cap.scale.set(1.14,h*.63,1.5)
  }
 }
 bars(null,0,1,-189,30,3,2)
 box(court,ice,0,-.12,-171,34,.24,40)
 for(const s of [-1,1])for(let i=0;i<23;i++){
  const x=s*(16+random()*2.2),z=-152-i*1.8
  const k=cyl(court,i%3?ice:rock,x,4,z,.38,11+random()*18,6,2.2)
  k.rotation.z=s*.17
  if(i%4===0)box(court,blue,s*14.8,2,z,.09,3.8,.09)
 }
 for(let i=-5;i<=5;i++){
  box(court,steel,i*3,6,-190,2.85,12,1.5)
  box(court,i%2?blue:warm,i*3,6,-189.2,.28,9,.14)
 }
 for(let r of [4,7,12,14])arc(court,r%2?orange:m.ice,0,.015,-173,r,.048,0,tau,100).rotation.x=pi/2
 block(court,steel,0,.48,-173,2,.96,2)
 cyl(court,blue,0,.97,-173,.96,.05,32)
 batch(court)
 const boss=custodian(arena,m);boss.root.position.set(0,3.7,-173)
 const shock=mesh(arena,new T.RingGeometry(3,3.26,72),m.red)
 shock.rotation.x=-pi/2
 const points=[]
 for(const o of [...plan,...caches]){
  if(o.id===3||exposed.includes(o.id))continue
  const parent=o.id<6?passage:o.id<8||o.id>=20?wild:o.id<13?plant:arena
  const a=group(parent,o.x,0,o.z),k=group(a)
  if(![0,5,8,12].includes(o.id)){
   box(k,steel,0,.66,0,.72,1.32,.58,.07)
   box(k,orange,0,1.29,0,.8,.14,.66)
   box(k,black,0,1.6,0,.83,.54,.54,.045)
   if(o.id!==4)bars(null,o.x,.89,o.z,.76,1.78,.6)
  }
  batch(k)
  const z=[0,5,8,12].includes(o.id)?.44:.32
  const title=names[o.id]||'LOG'
  sign(a,title,0,1.61,z,.82,.32)
  const line=box(a,blue,0,1.96,0,.72,.09,.58)
  const glow=lamp(a,0,2,.29,2.8,0x54edff,.61)
  points.push({o,a,line,glow})
 }
 return {backstop,passage,wild,plant,arena,points,sliders,shock,boss,lift,vents,rotors,firs}
}
