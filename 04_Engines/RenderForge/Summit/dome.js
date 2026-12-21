import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Mechanical assemblies bake into a draw per finish per moving reference frame.
export function dome(scene,block){
 const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos
 const finish=(color,metalness=.45,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
 const basalt=finish(0x21252a,.24),alloy=finish(0x596372,.76,.32),carbon=finish(0x161920,.5),brass=finish(0xcf9959,.76,.29),porcelain=finish(0xaca99d,.55,.34),walnut=finish(0x593125,.07),lens=finish(0x195283,.58,.11)
 const led=new T.MeshBasicMaterial({color:0xffbc6b}),blue=new T.MeshBasicMaterial({color:0x69a4b9})
 const base=new T.Group(),yaw=new T.Group(),pitch=new T.Group()
 base.name='Meridian • gallery';yaw.name='Meridian • azimuth carriage';pitch.name='Meridian • Cassegrain'
 scene.add(base,yaw);yaw.add(pitch);pitch.position.y=3.8
 let root=base
 const batches=new Map()
 function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   if(g.index){const old=g;g=g.toNonIndexed();old.dispose()}
   g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
   if(!batches.has(m))batches.set(m,[])
   batches.get(m).push(g)
 }
 function flush(next){
   for(const [m,parts] of batches){
     const mesh=new T.Mesh(mergeGeometries(parts),m);mesh.castShadow=mesh.receiveShadow=m.isMeshStandardMaterial===true
     root.add(mesh);parts.forEach(p=>p.dispose())
   }
   batches.clear();root=next
 }
 const box=(m,x,y,z,w,h,d,ry=0,rx=0,r=0)=>put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry)
 const cyl=(m,y,r,h,n=72,x=0,z=0)=>put(new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 const hoop=(m,y,r,t,gap=0,turn=0)=>put(new T.TorusGeometry(r,t,7,128,tau-gap*2),m,0,y,0,pi/2,-pi/2-gap+turn)
 const panel=(m,a,r,y,w,h,d)=>box(m,sin(a)*r,y,cos(a)*r,w,h,d,a)
 function canvas(size,paint){
   const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 // Rolled stock, variable reflectivity along the mill direction.
 const brushing=canvas(512,(c,n)=>{
   for(let i=0;i<n;i++){
     const value=205+25*sin(i*79)+19*cos(i*5.82)
     c.fillStyle='rgb('+value+','+value+','+value+')';c.fillRect(0,i,n,1)
     c.fillStyle='#ffffff36';c.fillRect(256+sin(i)*211,i,40+cos(i*3.4)*40,1)
   }
 })
 brushing.colorSpace=T.NoColorSpace
 brushing.wrapS=brushing.wrapT=T.RepeatWrapping
 brushing.repeat.set(2,3)
 for(const m of [alloy,brass,porcelain]){
   m.roughnessMap=brushing;m.bumpMap=brushing;m.bumpScale=.002
 }
 function rod(m,p,q,r){
   const a=new T.Vector3(...p),b=new T.Vector3(...q),mid=a.clone().lerp(b,.5)
   const g=new T.CylinderGeometry(r,r,a.distanceTo(b),10)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize()))
   put(g,m,mid.x,mid.y,mid.z)
 }
 // Radially machined bronze inlays and dark quarter-sawn oak boards
 const floor=finish(0xffffff,.17,.36)
 floor.map=canvas(1024,(c,s)=>{
   let seed=359;function rand(){return (seed=seed*16807%2147483647)/2147483647}
   c.fillStyle='#231a20';c.fillRect(0,0,s,s)
   for(let y=0;y<s;y+=16){
     for(let x=-rand()*176;x<s;x+=176){
       c.fillStyle='hsl(20 33% '+(23+rand()*9)+'%)';c.fillRect(x,y,175,15)
       for(let i=0;i<28;i++){c.fillStyle=i%2?'#ffcc8822':'#1e0a182b';c.fillRect(x+rand()*70,y+rand()*15,rand()*106,.65)}
     }
   }
   const v=c.createRadialGradient(512,512,0,512,512,512)
   for(const [r,col] of [[0,'#07040afe'],[.28,'#07040ae0'],[.4,'#13070400'],[.76,'#26192022'],[.94,'#ff923f77'],[1,'#1e0d15aa']])v.addColorStop(r,col)
   c.fillStyle=v;c.fillRect(0,0,s,s)
 })
 cyl(basalt,-.83,8,1.62,128);cyl(floor,-.01,7.99,.02,128)
 for(const r of [2.54,2.85,5.96,6.02,7.55])hoop(brass,0,r,.012)
 for(let i=0;i<120;i++)panel(i%10?alloy:brass,i*tau/120,2.7,.001,.016,.006,i%10?.085:.23)
 const door=Math.asin(2/7.8),span=(tau-2*door)/52
 for(let i=0;i<52;i++){
   const a=door+span*(i+.5)
   panel(i%4===0?carbon:basalt,a,7.89,2.4,.89,4.8,.22)
   panel(walnut,a,7.73,.6,.86,1.2,.12)
   panel(brass,a-span/2,7.65,.6,.015,1.18,.025)
   if(i%4===0){
     panel(alloy,a,7.76,2.93,.13,3.44,.13)
     panel(brass,a,7.635,2.95,.184,1.14,.17)
     panel(carbon,a,7.53,2.95,.162,1.06,.09)
     panel(led,a,7.474,2.95,.094,.93,.028)
     for(const y of [2.49,3.41])panel(brass,a,7.45,y,.185,.038,.05)
   }
   for(let k=0;k<6;k++)panel(i%3===0?walnut:carbon,a+span*(k-2.5)/6,7.64,.68,.109,.95,.05)
   panel(alloy,a,7.70,4.29,.843,.43,.15)
   for(let k=0;k<4;k++)panel(carbon,a,7.59,4.18+k*.076,.72,.038,.117)
   block(sin(a)*7.85,cos(a)*7.85,.9,.3,a)
 }
 for(let i of [-1,1])box(brass,i*2.03,2,7.65,.078,4,.18)
 box(carbon,0,4.38,7.61,4.14,.76,.22)
 box(led,0,4.02,7.61,3.97,.035,.25)
 hoop(led,.14,7.64,.032,door);hoop(brass,1.22,7.68,.046,door)
 hoop(carbon,4.68,7.86,.21);hoop(led,4.54,7.67,.026);hoop(brass,4.83,7.83,.08)
 const screen=new T.MeshBasicMaterial({map:canvas(512,(c,s)=>{
   c.fillStyle='#072135';c.fillRect(0,0,s,s)
   c.strokeStyle='#1b5164';for(let j=0;j<s;j+=24){c.strokeRect(0,0,j,s);c.strokeRect(0,0,s,j)}
   c.strokeStyle='#65f0fc';c.lineWidth=2
   for(let j=1;j<=5;j++){c.beginPath();c.arc(256,220,j*32,0,tau);c.stroke()}
   c.fillStyle='#e0ffff';c.font='bold 22px monospace';c.fillText('AETHER   /   CCD  01',12,30)
   for(let i=0;i<165;i++)c.fillRect(256+sin(i*7)*i,220+cos(i*15)*i,3,3)
   for(let i=0;i<118;i++)c.fillRect(20+4*i,475,2,-12-43*Math.pow(sin(i*.087),6))
 })})
 const monitor=new T.MeshBasicMaterial({map:canvas(512,(c,n)=>{
   c.fillStyle='#101820';c.fillRect(0,0,n,n)
   c.fillStyle='#ded9ab';c.font='bold 26px monospace';c.fillText('SPECTRUM    /    04',28,46)
   for(let k=0;k<3;k++){
     c.strokeStyle='#264454';c.strokeRect(30,80+k*138,450,117)
     c.strokeStyle=['#f49958','#5faba4','#558bc9'][k];c.beginPath()
     for(let i=0;i<=450;i++)c.lineTo(30+i,178+k*138-75*Math.pow(Math.abs(sin(i*.017+k)*cos(i*.053)),5)-9*sin(i*1.8))
     c.stroke()
   }
 })})
 for(const sign of [-1,1]){
   block(sign*6.65,0,1.05,3.42)
   box(carbon,sign*6.65,.47,0,.85,.94,3.18,0,0,.08)
   box(brass,sign*6.65,.91,0,1,.06,3.3)
   box(walnut,sign*6.65,.98,0,1.05,.1,3.42,0,0,.038)
   for(let j=-1;j<=1;j++){
     const a=-sign*pi/2
     box(carbon,sign*6.7,1.18,j,.09,.37,.1)
     box(carbon,sign*6.69,1.47,j,.92,.58,.063,a,-.15,.027)
     put(new T.PlaneGeometry(.86,.52),j?monitor:screen,sign*6.65,1.475,j,-.15,a)
     box(carbon,sign*6.35,1.047,j,.23,.04,.78)
     for(let row=0;row<4;row++)for(let k=0;k<13;k++)box(k===12?brass:alloy,sign*(6.27+.051*row),1.073,j-.34+.047*k,.038,.015,.039)
     for(let k=0;k<2;k++){
       cyl(carbon,1.079,.047,.043,20,sign*(6.30+.11*k),j+.31)
       cyl(k?brass:alloy,1.1,.039,.01,20,sign*(6.30+.11*k),j+.31)
     }
     for(let k=0;k<3;k++){
       box(basalt,sign*6.21,.23+k*.24,j,.04,.215,.93,0,0,.012)
       box(alloy,sign*6.18,.26+k*.24,j,.045,.025,.28)
     }
     for(let k=0;k<6;k++)box(k===0?blue:carbon,sign*6.643,1.215,j+.25+k*.022,.018,.009,.013)
   }
 }
 block(0,0,4.4,4.4)
 for(const [m,y,r,h] of [[carbon,.075,2.28,.15],[brass,.16,2.21,.03],[basalt,.24,2.19,.13],[led,.32,1.66,.05],[carbon,.64,1.6,.6],[alloy,.98,1.64,.09],[brass,1.045,1.59,.04]])cyl(m,y,r,h)
 for(let i=0;i<48;i++)panel(alloy,i*tau/48,1.6,.63,.045,.51,.022)
 // Segmented service hatch, stepped base, inset ribs and indexing teeth.
 for(let i=0;i<16;i++){
   const a=tau*i/16
   panel(carbon,a,1.606,.644,.535,.527,.054)
   panel(basalt,a,1.641,.644,.48,.44,.026)
   for(let j=0;j<5;j++)panel(alloy,a,1.66,.52+j*.05,.34,.016,.018)
   for(let j of [-1,1])panel(brass,a+j*.13,1.655,.81,.024,.024,.022)
 }
 for(let i=0;i<108;i++)panel(carbon,i*tau/108,1.63,1.037,.051,.068,.09)
 flush(yaw)
 // Partial spherical gores leave an unobstructed slot and zenith aperture.
 const aperture=.47, arc=(tau-aperture*2)/24
 for(let i=0;i<=24;i++){
   const a=3*pi/2+aperture+i*arc
   if(i<24)put(new T.SphereGeometry(7.9,5,24,a,arc,.44,pi/2-.44),alloy,0,4.8)
   const path=[]
   for(let k=0;k<=24;k++){
     const t=.44+(pi/2-.44)*k/24
     path.push(new T.Vector3(-7.86*cos(a)*sin(t),4.8+7.86*cos(t),7.86*sin(a)*sin(t)))
   }
   if(i%3===0){
     const inside=path.map(p=>p.clone().sub(new T.Vector3(0,4.8,0)).multiplyScalar(.95).add(new T.Vector3(0,4.8,0)))
     put(new T.TubeGeometry(new T.CatmullRomCurve3(inside),24,.056,8),alloy)
     for(let k=0;k<24;k+=2){
       rod(brass,path[k].toArray(),inside[k+1].toArray(),.025)
       rod(brass,path[k+2].toArray(),inside[k+1].toArray(),.025)
     }
   }
   put(new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.087,6),carbon)
 }
 for(const t of [.44,.88,1.3])hoop(brass,4.8+7.85*cos(t),7.85*sin(t),.063,aperture,pi)
 cyl(carbon,1.18,1.48,.23);cyl(alloy,1.31,1.36,.04)
 for(let i=0;i<24;i++)cyl(brass,1.36,.045,.06,6,1.21*sin(i*tau/24),1.21*cos(i*tau/24))
 for(let sign of [-1,1]){
   const x=sign*1.03
   box(carbon,x,2.53,0,.34,2.53,1.1,0,0,.13)
   const profile=new T.Shape()
   profile.moveTo(-.65,1.34);profile.lineTo(.65,1.34);profile.lineTo(.31,3.56);profile.lineTo(-.31,3.56);profile.closePath()
   const slot=new T.Path();slot.moveTo(-.32,1.62);slot.lineTo(0,3.03);slot.lineTo(.32,1.62);slot.closePath()
   profile.holes.push(slot)
   put(new T.ExtrudeGeometry(profile,{depth:.34,bevelThickness:.052,bevelSize:.036,bevelSegments:3}),alloy,x-.17,0,0,0,pi/2)
   for(let j of [-1,1])rod(brass,[x+sign*.226,1.47,j*.53],[x+sign*.226,3.51,j*.248],.024)
   for(let k=0;k<7;k++)box(alloy,x+sign*.205,1.79+k*.078,0,.026,.029,.29)
   box(led,x,2.47,.54,.046,1.53,.03)
   for(const [m,r,h,u] of [[alloy,.41,.52,.66],[carbon,.63,.49,1.03],[brass,.54,.12,1.29],[carbon,.445,.18,1.42],[alloy,.22,.05,1.53]]){
     put(new T.CylinderGeometry(r,r,h,48),m,sign*u,3.8,0,0,0,pi/2)
   }
   for(let i=0;i<12;i++)put(new T.CylinderGeometry(.032,.032,.035,6),alloy,sign*1.36,3.8+.49*sin(i*tau/12),.49*cos(i*tau/12),0,0,pi/2)
 }
 flush(pitch)
 const barrel=(m,z,r,len,x=0,y=0,n=64)=>put(new T.CylinderGeometry(r,r,len,n),m,x,y,z,pi/2)
 // Turned taper and bevel stations, exoskeleton compression stays.
 const profile=[[-2.94,.67],[-2.68,.668],[-2.64,.622],[-2.52,.622],[-2.48,.585],[-1.99,.585],[-1.81,.64],[-1.7,.663],[-.53,.663],[-.44,.62],[.39,.62],[.49,.663],[.62,.663],[.69,.605],[.99,.605],[1.05,.653],[1.14,.653]]
 put(new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),96),porcelain,0,0,0,pi/2)
 for(let k=0;k<12;k++){
   const a=k*tau/12
   for(const dir of [-1,1])rod(carbon,[.691*cos(a),.691*sin(a),-2.7],[.691*cos(a+dir*pi/12),.691*sin(a+dir*pi/12),-1.78],.023)
   barrel(alloy,-1.14,.018,1.24,.682*cos(a),.682*sin(a),8)
 }
 for(let k=0;k<11;k++)barrel(carbon,.682+k*.029,.62,.014)
 for(let k=0;k<9;k++)barrel(carbon,-1.62+k*.036,.674,.015)
 barrel(carbon,1.115,.649,.045)
 barrel(carbon,1.285,.46,.32)
 for(const z of [-2.72,-1.78,-.54,.52,1.06]){
   barrel(carbon,z,.707,.16);barrel(brass,z+.066,.716,.027)
   for(let i=0;i<16;i++)barrel(alloy,z+.09,.018,.041,.682*cos(i*pi/8),.682*sin(i*pi/8),6)
 }
 barrel(carbon,-2.96,.724,.33)
 barrel(brass,-3.14,.728,.045);barrel(lens,-3.17,.64,.023)
 for(let i=0;i<20;i++)barrel(carbon,1.28,.033,.34,.58*cos(i*pi/10),.58*sin(i*pi/10),8)
 barrel(alloy,1.47,.65,.13);barrel(carbon,1.66,.42,.26);barrel(brass,1.8,.38,.08)
 barrel(alloy,1.99,.23,.36);barrel(carbon,2.2,.31,.15);barrel(blue,2.28,.23,.026);barrel(carbon,2.30,.216,.026);barrel(brass,2.34,.168,.06);barrel(lens,2.38,.142,.03)
 for(let z of [-1.8,.51])box(carbon,0,.78,z,.18,.25,.15)
 barrel(brass,-.9,.129,3.19,0,.94);barrel(carbon,-2.42,.165,.26,0,.94)
 barrel(lens,-2.56,.14,.05,0,.94);barrel(carbon,.85,.084,.42,0,.94)
 for(let sign of [-1,1]){
   box(carbon,sign*.35,-.63,-.87,.07,.07,3.82)
   const path=new T.CatmullRomCurve3([[.31,-.2,1.63],[.48,-.47,1.35],[.5,-.95,1.46],[.38,-1.06,.8],[.35,-.63,.46]].map(([x,y,z])=>new T.Vector3(sign*x,y,z)))
   put(new T.TubeGeometry(path,32,.038,8),carbon)
 }
 for(let k=0;k<8;k++){
   barrel(brass,1.56,.036,.084,.53*cos(k*pi/4),.53*sin(k*pi/4),6)
   barrel(carbon,1.598,.019,.012,.53*cos(k*pi/4),.53*sin(k*pi/4),6)
 }
 for(let k=0;k<6;k++)barrel(alloy,1.865+k*.044,.268,.023)
 flush(base)
 const fill=new T.PointLight(0xffb774,45,15);fill.position.set(-2.7,5.2,3.7);scene.add(fill)
 const rim=new T.PointLight(0x82baff,35,13);rim.position.set(3,6,-3);scene.add(rim)
 return ({azimuth,elevation,lights})=>{
   yaw.rotation.y=azimuth;pitch.rotation.x=elevation
   fill.intensity=lights?55:0;rim.intensity=lights?38:5
   led.color.setHex(0xffac58).multiplyScalar(lights?1.65:.035)
 }
}
