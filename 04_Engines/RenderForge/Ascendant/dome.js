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
 scene.add(base);pitch.position.y=3.8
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
 // Equinox and Sidereal share a foundry, with the same casting, finish and machining marks.
 const scope=new T.Group(),desk=new T.Group(),az=new T.Group()
 scope.name='telescope';desk.name='console';az.name='Equinox • rotary table';pitch.name='Equinox • optical train'
 scene.add(scope,desk,yaw);scope.add(az);az.add(pitch)
 desk.position.x=6.55;desk.rotation.y=-pi/2
 flush(desk)
 const enamel=new T.MeshPhysicalMaterial({color:0xefe5d0,metalness:.07,roughness:.285,clearcoat:.58,clearcoatRoughness:.19})
 const casting=finish(0x604c41,.62,.37), gilt=finish(0xdba86a,.83,.28), bakelite=finish(0x1a1716,.08,.24)
 const optic=new T.MeshPhysicalMaterial({color:0x1e315e,roughness:.115,metalness:.45,iridescence:.87,clearcoat:.95})
 for(const m of [casting,gilt]){m.roughnessMap=brushing;m.bumpMap=brushing;m.bumpScale=.001}
 function turned(m,profile,x=0,z=0,rx=0,y=0){
   put(new T.LatheGeometry(profile.map(([u,r])=>new T.Vector2(r,u)),96),m,x,y,z,rx)
 }
 function cheek(m,s,x,d,b){
   put(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:18}),m,x-d/2,0,0,0,pi/2)
 }
 const cab=(m,pts,r)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),46,r,10),m)
 const stud=(m,x,y,z,r,d)=>put(new T.CylinderGeometry(r,r,d,16),m,x,y,z,0,0,pi/2)
 block(6.55,0,1.05,2.04)
 const fin=new T.Shape()
 fin.moveTo(-.48,.77);fin.quadraticCurveTo(-.48,.815,-.43,.83);fin.lineTo(-.047,.94)
 fin.lineTo(.204,1.435);fin.quadraticCurveTo(.221,1.488,.274,1.488);fin.lineTo(.408,1.488)
 fin.quadraticCurveTo(.47,1.488,.47,1.42);fin.lineTo(.47,.826);fin.lineTo(.25,.463)
 fin.bezierCurveTo(.155,.296,.035,.365,-.095,.526);fin.bezierCurveTo(-.29,.736,-.48,.617,-.48,.77);fin.closePath()
 for(const k of [-1,1]){
   const x=k*.691
   turned(casting,[[0,.273],[.012,.279],[.062,.279],[.075,.258],[.197,.166],[.223,.155],[.638,.155],[.715,.198]],x)
   for(const [y,r,h] of [[.064,.282,.014],[.209,.17,.019],[.623,.161,.012]])cyl(gilt,y,r,h,72,x)
   for(let j=0;j<10;j++)cyl(brass,.087,.014,.029,6,x+.254*cos(j*pi/5),.254*sin(j*pi/5))
   cheek(enamel,fin,k*.957,.067,.018)
   for(const [z,y] of [[-.342,1.413],[.354,.765],[-.138,.49],[-.37,.836]])stud(gilt,k*1.016,y,z,.019,.02)
   box(casting,k*.448,1.119,-.431,.875,.635,.062,0,0,.029)
   for(let j=0;j<9;j++)box(bakelite,k*.445,1.16+j*.025,-.463,.68,.011,.008)
   for(let i of [-1,1])for(let j of [-1,1])put(new T.CylinderGeometry(.012,.012,.009,6),gilt,k*.45+.381*i,1.12+j*.24,-.465,pi/2)
 }
 cab(carbon,[[.68,.69,-.32],[.701,.47,-.203],[.691,.106,-.317],[.666,0,-.34]],.016)
 const rail=finish(0xffffff,.015,.33)
 rail.map=canvas(1024,(c,n)=>{
   c.fillStyle='#703822';c.fillRect(0,0,n,n)
   for(let i=0;i<n*2;i++){
     c.strokeStyle=i%3?'#e8a86639':'#18090273';c.lineWidth=1+.8*cos(i*53)
     c.beginPath()
     for(let x=0;x<=n;x+=8)c.lineTo(x,i/2+10*sin(i*.017+x*.009)+1.5*sin(x*.04+i*.143)+3*cos(i*2.3))
     c.stroke()
   }
 })
 box(rail,0,.754,.438,1.822,.121,.159,0,0,.047)
 box(casting,0,.746,-.033,1.858,.147,.812,0,0,.043)
 const cowl=new T.Shape()
 cowl.moveTo(.106,.796);cowl.lineTo(.396,.796);cowl.lineTo(.396,1.446);cowl.lineTo(.335,1.446);cowl.closePath()
 cheek(carbon,cowl,0,1.811,.013)
 box(casting,0,1.468,-.37,1.832,.044,.121,0,0,.017)
 // Operator desk. Positive local Y rises toward the brow of the instrument.
 const tilt=-.438
 function fascia(m,x,v,d,w,h,t,r){
   box(m,x,1.191+v*cos(tilt)-d*sin(tilt),-.172+v*sin(tilt)+d*cos(tilt),w,h,t,0,tilt,r)
 }
 fascia(bakelite,0,0,-.067,1.843,.675,.137,.018)
 const plot=canvas(1024,(c,n)=>{
   c.fillStyle='#061829';c.fillRect(0,0,n,n)
   c.scale(1,2)
   c.strokeStyle='#366071'
   for(let i=0;i<15;i++){c.beginPath();c.arc(522,289,39*i,0,tau);c.stroke()}
   for(let i=0;i<36;i++){c.beginPath();c.moveTo(522,289);c.lineTo(522+600*cos(i*pi/18),289+600*sin(i*pi/18));c.stroke()}
   let a=2447;const rand=()=>((a=a*16807%2147483647)/2147483647)
   for(let j=0;j<21000;j++){
     const x=rand()*1024,y=j%6?556-.59*x+((rand()+rand()+rand())-1.5)*(47+182*rand()):rand()*512
     c.fillStyle=j%52?'rgba(66,211,229,'+rand()*.32+')':'#cdeeff';c.fillRect(x,y,j%52?1.7:2.6,j%52?1.5:2.6)
   }
   c.strokeStyle='#ffbb6d';c.lineWidth=2;c.beginPath();c.arc(522,289,24,0,tau);c.stroke()
   c.fillStyle='#a4e9f0';c.font='bold 20px monospace';c.fillText('AETHER   /   SIDEREAL',24,39)
 })
 const aux=canvas(512,(c,n)=>{
   c.fillStyle='#041319';c.fillRect(0,0,n,n);c.fillStyle='#579da6'
   for(let i=0;i<n;i+=32){c.fillRect(i,12,1,210);c.fillRect(0,i*.435,n,1)}
   c.fillStyle='#3ec6df'
   for(let i=0;i<n;i++)c.fillRect(i,217,1,-11-123*Math.abs(sin(.034*i)**7*cos(.055*i))-12*cos(i))
   for(let i=0;i<6600;i++){
     const t=i*.003,r=t*9+sin(i*21.5)*23
     c.fillStyle=i%3?'#4bdfff44':'#9feaffab';c.fillRect(256+cos(t)*r,378+sin(t)*r*.38-cos(t)*r*.26,2,1)
   }
   c.fillStyle='#90d6dd';c.font='19px monospace';c.fillText('CCD   /   SPECTRA',17,35)
 })
 for(const [x,w,map] of [[-.258,1.203,plot],[.62,.501,aux]]){
   fascia(casting,x,0,.004,w+.042,.589,.028,.013)
   fascia(carbon,x,0,.016,w+.022,.567,.019,.008)
   put(new T.PlaneGeometry(w,.54),new T.MeshBasicMaterial({map}),x,1.191-.028*sin(tilt),-.172+.028*cos(tilt),tilt)
 }
 let encoder=''
 function reflectPosition(a,e){
   const s='AZ '+((360+a*180/pi)%360).toFixed(1)+'°   ALT '+(e*180/pi).toFixed(1)+'°'
   if(s===encoder)return
   const c=plot.image.getContext('2d');c.fillStyle='#071b2d';c.fillRect(651,7,373,43)
   c.fillStyle='#ffd999';c.fillText(s,682,36);plot.needsUpdate=true;encoder=s
 }
 const slope=.258
 function deck(m,x,v,d,w,h,t,r=0){
   box(m,x,.884-v*sin(slope)+d*cos(slope),.161+v*cos(slope)+d*sin(slope),w,h,t,0,slope,r)
 }
 // A single silk-screen artwork plane over the five separate switch plates.
 const type=canvas(2048,c=>{
   c.scale(1,4);c.textAlign='center';c.fillStyle='#ddd2b2'
   function legend(txt,x,z,size=16){
     c.font='bold '+size+'px monospace'
     c.fillText(txt,1024+x*1120,256+z*1120)
   }
   for(let j=0;j<4;j++)legend(['U','B','V','R'][j],-.839+j*.086,-.142)
   legend('FILTER   GAIN',-.711,.151)
   legend('FOCUS',-.378,-.14);legend('TRIM',-.378,.151)
   legend('AZIMUTH',-.03,.161,18)
   legend('FIELD   BANK',.346,.157)
   legend('EXPOSURE',.695,-.137);legend('ISO',.626,.14);legend('TIME',.77,.14)
 })
 const silk=new T.MeshStandardMaterial({map:type,roughness:.65,alphaTest:.26})
 put(new T.PlaneGeometry(2048/1120,512/1120),silk,0,.884+.0107*cos(slope),.161+.0107*sin(slope),slope-pi/2)
 const satin=new T.MeshPhysicalMaterial({color:0xfadd9f,roughness:.22,metalness:.82,roughnessMap:brushing,clearcoat:.22,clearcoatRoughness:.19})
 const turnedFace=satin.clone()
 turnedFace.map=canvas(512,(c,n)=>{
   c.fillStyle='#e9d7ca';c.fillRect(0,0,n,n)
   for(let j=0;j<n;j++){
     c.strokeStyle='rgba(110,76,50,'+(.13+.1*cos(393*j))+')'
     c.lineWidth=.48;c.beginPath();c.arc(256,256,j*.52,0,tau);c.stroke()
   }
 })
 deck(carbon,0,0,-.045,1.837,.09,.448)
 for(const [x,w] of [[-.711,.364],[-.378,.273],[-.03,.402],[.348,.3],[.692,.329]]){
   deck(casting,x,0,.004,w,.012,.371)
   for(const i of [-1,1])for(const j of [-1,1])deck(gilt,x+i*(w/2-.018),j*.165,.014,.011,.006,.011)
 }
 for(const [x,v,r] of [[-.03,0,.106],[-.417,-.064,.042],[-.417,.07,.036],[.701,-.062,.053],[.626,.062,.028],[.77,.062,.028]]){
   const dial=(m,d,R,h)=>put(new T.CylinderGeometry(R,R,h,56),m,x,.884-v*sin(slope)+d*cos(slope),.161+v*cos(slope)+d*sin(slope),slope)
   dial(bakelite,.019,r*1.24,.024)
   const ring=new T.LatheGeometry([[1.205,.012],[1.253,.019],[1.253,.028],[1.192,.037],[1.106,.037],[1.061,.03]].map(([R,d])=>new T.Vector2(r*R,d)),72)
   put(ring,satin,x,.884-v*sin(slope),.161+v*cos(slope),slope)
   dial(gilt,.046,r,.046)
   put(new T.CylinderGeometry(.931*r,r,.005,72),satin,x,.884-v*sin(slope)+.071*cos(slope),.161+v*cos(slope)+.071*sin(slope),slope)
   dial(turnedFace,.074,r*.92,.0018)
   for(let i=0;i<52;i++)deck(brass,x+cos(tau*i/52)*r,sin(tau*i/52)*r+v,.045,.003,.036,.003)
   deck(carbon,x+.15*r,v-.68*r,.075,.004,.003,.4*r)
 }
 // Pointer scale, inlaid brass registration line and slider tracks.
 for(let i=0;i<37;i++){
   const a=-2.4+i*4.8/36
   const x=-.03+.148*sin(a),v=-.148*cos(a)
   const mark=new T.BoxGeometry(.0025,.002,i%3?.009:.022)
   mark.rotateY(-a)
   put(mark,brass,x,.884-v*sin(slope)+.011*cos(slope),.161+v*cos(slope)+.011*sin(slope),slope)
 }
 for(let i=0;i<4;i++){
   const x=-.839+.086*i;deck(bakelite,x,0,.014,.024,.015,.25)
   for(let j=-5;j<=5;j++)deck(brass,x-.025,j*.023,.011,j?.008:.018,.002,.0025)
   const v=.085*sin(i*2)
   deck(satin,x,v,.039,.06,.032,.049,.007)
   for(let j=-1;j<2;j++)deck(j===0?carbon:gilt,x,v+j*.01,.055,.041,.002,.003)
 }
 const digits=canvas(512,c=>{
   c.font='bold 71px monospace';c.textAlign='center'
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     c.fillStyle=i===j?'#28160a':'#ffe4c3'
     c.fillText('0'+(1+i+j*3),512*(i+.5)/3,512*(j+.5)/3+24)
   }
 })
 const keyInk=new T.MeshBasicMaterial({map:digits,alphaTest:.31})
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=.261+.085*i,v=(j-1)*.095;deck(bakelite,x,v,.019,.065,.023,.064,.006)
   deck(satin,x,v,.033,.054,.022,.053,.005)
   deck(i===j?led:casting,x,v,.044,.037,.007,.036,.003)
   const label=new T.PlaneGeometry(.03,.03),uv=label.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,(i+uv.getX(k))/3,(2-j+uv.getY(k))/3)
   put(label,keyInk,x,.884-v*sin(slope)+.0482*cos(slope),.161+v*cos(slope)+.0482*sin(slope),slope-pi/2)
 }
 for(let i=0;i<5;i++)deck(i===3?blue:brass,-.298,.056*(i-2),.018,.031,.024,.031,.004)
 flush(scope)
 block(0,0,4.4,4.4)
 turned(casting,[[0,2.22],[.026,2.231],[.166,2.231],[.195,2.192],[.196,1.872],[.222,1.852],[.481,1.852],[.492,1.695],[.505,1.563],[.762,1.563],[.779,1.511],[.78,1.25],[.817,1.23],[1.041,1.23]])
 cyl(carbon,1.04,1.239,.022)
 for(const [y,r] of [[.169,2.22],[.472,1.856],[.762,1.563],[1.027,1.235]]){
   hoop(gilt,y,r,.014)
   for(let j=0;j<24;j++)cyl(brass,y+.036,.028,.027,6,(r-.109)*sin(j*pi/12),(r-.109)*cos(j*pi/12))
 }
 for(let i=0;i<180;i++)panel(i%5?alloy:gilt,tau*i/180,1.852,.384,.008,i%5?.077:.12,.008)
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
 flush(az)
 cyl(casting,1.113,1.268,.14);cyl(gilt,1.193,1.271,.02)
 turned(gilt,[[1.193,.802],[1.275,.791],[1.53,.557],[1.57,.461],[1.571,.002]])
 cyl(carbon,1.562,.457,.031)
 for(let j=0;j<36;j++)cyl(brass,1.214,.026,.034,6,1.18*cos(j*pi/18),1.18*sin(j*pi/18))
 const fork=new T.Shape()
 fork.moveTo(-.66,1.192)
 fork.bezierCurveTo(-1.165,2.033,-.481,2.87,-.421,3.755)
 fork.bezierCurveTo(-.385,4.353,.393,4.287,.428,3.785)
 fork.bezierCurveTo(.473,2.947,-.129,2.16,.611,1.192);fork.closePath()
 for(const k of [-1,1]){
   const x=k*.96
   cheek(casting,fork,x,.273,.044)
   const outline=fork.getPoints(24).map(p=>new T.Vector3(x+.178*k,p.y,-p.x))
   put(new T.TubeGeometry(new T.CatmullRomCurve3(outline),109,.009,6),gilt)
   box(casting,x,1.235,.038,.495,.126,1.41,0,0,.056)
   for(const [r,h,v,m] of [[.266,.432,.644,gilt],[.48,.423,.966,casting],[.432,.055,1.201,gilt],[.391,.047,1.245,bakelite],[.346,.117,1.313,gilt],[.312,.015,1.375,brass]]){
     put(new T.CylinderGeometry(r,r,h,84),m,v*k,3.8,0,0,0,pi/2)
   }
   put(new T.CircleGeometry(.308,96),turnedFace,k*1.383,3.8,0,0,k*pi/2)
   for(let i=0;i<12;i++){
     const a=tau*i/12
     stud(casting,1.392*k,3.8+.286*sin(a),.286*cos(a),.016,.02)
   }
   for(let i=0;i<72;i++){
     const a=tau*i/72
     put(new T.BoxGeometry(.011,.009,i%6?.041:.072),brass,k*1.183,3.8-.443*sin(a),.443*cos(a),a)
   }
   // Strain-relieved umbilicals terminate at the hollow axis.
   for(let i=0;i<2;i++){
     const X=k*(1.037-.114*i)
     cab(bakelite,[[X,3.745,.384],[X,3.314,.663],[X,2.061,1.073],[X*.838,1.46,.959],[X*.67,1.4,.731],[X*.68,1.2,.69]],.039)
     cyl(brass,1.292,.055,.187,28,X*.68,.69)
   }
 }
 flush(pitch)
 const barrel=(m,z,r,len,x=0,y=0,n=96)=>put(new T.CylinderGeometry(r,r,len,n),m,x,y,z,pi/2)
 const lip=(m,z,r,t,x=0,y=0)=>put(new T.TorusGeometry(r,t,9,96),m,x,y,z)
 turned(enamel,[[-3.2,.588],[-3.08,.588],[-2.966,.55],[.967,.55],[1.098,.536],[1.124,.479]],0,0,pi/2)
 barrel(carbon,1.127,.513,.017)
 // Coated objective behind three field stops and a rolled lens cell.
 turned(gilt,[[-3.223,.474],[-3.31,.486],[-3.331,.517],[-3.331,.602],[-3.306,.627],[-3.148,.627],[-3.126,.589],[-3.115,.566]],0,0,pi/2)
 turned(bakelite,[[-3.183,.432],[-3.28,.464],[-3.313,.486],[-3.26,.498],[-3.181,.5]],0,0,pi/2)
 for(let j=0;j<3;j++)lip(casting,-3.204-.032*j,.437+.011*j,.006)
 const glass=new T.SphereGeometry(.442,96,40);glass.scale(1,1,.116);put(glass,optic,0,0,-3.162)
 lip(gilt,-3.302,.622,.011);lip(casting,-3.197,.628,.006)
 for(const z of [-2.49,-1.55,-.25,.235,.885]){
   turned(gilt,[[z-.064,.55],[z-.053,.57],[z+.053,.57],[z+.064,.55]],0,0,pi/2)
   for(const u of [-.048,.048])lip(brass,z+u,.568,.005)
   for(let j=0;j<8;j++){
     const a=tau*j/8
     put(new T.CylinderGeometry(.024,.024,.021,6),brass,.576*cos(a),.576*sin(a),z,0,0,a-pi/2)
   }
 }
 for(const k of [-1,1]){
   box(gilt,k*.526,0,-.829,.065,.088,3.452,0,0,.021)
   for(const z of [.885,-1.55,-2.49]){
     box(gilt,k*.561,0,z,.048,.131,.159,0,0,.014)
     for(const q of [-1,1])stud(casting,k*.592,.041*q,z,.013,.02)
   }
   cab(bakelite,[[k*.443,-.27,-1.55],[k*.399,-.48,-1.535],[k*.251,-.793,-1.272],[k*.355,-.704,-.505],[k*.402,-.353,-.25]],.033)
   for(let j=0;j<2;j++){
     const x=k*(.396-.073*j)
     cab(bakelite,[[x,-.23,1.088],[x,-.332,1.253],[x,-.59,1.218],[x,-.733,.617],[x,-.404,.221]],.026)
     barrel(brass,1.16,.041,.105,x,-.23,16)
   }
 }
 // Secondary guide optics on two dovetail saddles.
 for(const z of [-.25,.885]){
   box(gilt,.168,.599,z,.147,.184,.109,0,0,.022)
   barrel(gilt,z,.161,.107,.17,.78)
   cyl(casting,.955,.022,.055,12,.17,z)
 }
 for(const [m,z,r,l] of [[enamel,.297,.124,1.528],[gilt,-.451,.147,.135],[optic,-.524,.11,.014],[gilt,1.111,.127,.141],[casting,1.229,.072,.108],[gilt,1.312,.086,.069],[optic,1.352,.061,.014]])barrel(m,z,r,l,.17,.78,48)
 for(const [m,z,r,l] of [[gilt,1.046,.563,.109],[casting,1.113,.544,.038],[gilt,1.14,.509,.023],[casting,1.24,.322,.182],[gilt,1.359,.347,.075],[brass,1.546,.221,.301],[gilt,1.681,.254,.084],[bakelite,1.783,.162,.139],[gilt,1.828,.194,.048],[brass,1.947,.128,.198],[bakelite,2.046,.151,.103],[optic,2.099,.113,.006]])barrel(m,z,r,l)
 for(let i=0;i<9;i++)lip(casting,1.42+i*.022,.222,.007)
 for(let i=0;i<18;i++){
   const a=tau*i/18
   barrel(brass,1.17,.021,.037,.471*cos(a),.471*sin(a),6)
   barrel(gilt,1.263,.016,.14,.325*cos(a),.325*sin(a),10)
 }
 for(const k of [-1,1]){
   rod(casting,[.1*k,0,1.769],[.307*k,0,1.769],.034)
   put(new T.CylinderGeometry(.105,.105,.069,48),gilt,.308*k,0,1.769,0,0,pi/2)
   for(let i=0;i<22;i++)stud(brass,.308*k,.104*sin(tau*i/22),1.769+.104*cos(tau*i/22),.008,.061)
 }
 flush(base)
 const fill=new T.PointLight(0xffb774,45,15);fill.position.set(-2.7,5.2,3.7);scene.add(fill)
 const rim=new T.PointLight(0x82baff,35,13);rim.position.set(3,6,-3);scene.add(rim)
 return ({azimuth,elevation,lights})=>{
   yaw.rotation.y=az.rotation.y=azimuth;pitch.rotation.x=elevation;reflectPosition(azimuth,elevation)
   fill.intensity=lights?55:0;rim.intensity=lights?38:5
   led.color.setHex(0xffac58).multiplyScalar(lights?1.65:.035)
 }
}
