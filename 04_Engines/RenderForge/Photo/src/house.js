import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {bedroomBay,opening} from '../core/kit.js'
export function house({scene,mat,tag,block,params}){
 const {wall:bay,lite}=bedroomBay(params)
 const {lo,hi}=bay
 const pi=Math.PI,V=T.Vector3, B=new Map(), plaster=mat('plaster'),stone=mat('travertine'),dark=mat('iron'),oak=mat('oak'),cedar=mat('cedar'),gold=mat('bronze'),walnut=mat('walnut'),glass=mat('glass'), clay=mat('clay'),weave=mat('cane'),shade=mat('linen')
 const glow=new T.MeshStandardMaterial({color:0xffe7ae,emissive:0xffc266,emissiveIntensity:.42})
 let g=tag('shell'),j=0
 function add(m,a,x=0,y=0,z=0,r=0,tilt=0,project=false,vertical=false){
 if(a.index)a=a.toNonIndexed()
 if(project){
 const {position:p,normal:n,uv}=a.attributes,L=m.userData.span||1
 let u0=Math.cos(++j*37.71),v0=Math.sin(j*378.17)
 for(let i=0;i<p.count;i++){
 let u=Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i),v=Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i)
 // Align interior limestone grain by arc length. Unwrap the seam per face.
 if(a.userData.bore&&Math.hypot(p.getX(i),p.getY(i))<.107&&Math.abs(n.getZ(i))<.9999){
  const t=Math.floor(i/3)*3,theta=Math.atan2(p.getY(i),p.getX(i)),ref=Math.atan2(p.getY(t),p.getX(t))
  u=.098*(theta+Math.round((ref-theta)/(2*pi))*2*pi);v=p.getZ(i)
  const scale=-Math.sqrt(Math.max(0,1-n.getZ(i)**2))/Math.hypot(p.getX(i),p.getY(i))
  n.setXY(i,p.getX(i)*scale,p.getY(i)*scale)
 }
 if(vertical)[u,v]=[v,-u]
 uv.setXY(i,u0+u/L,v0+v/L)
 }}
 a.rotateX(tilt);a.rotateY(r);a.translate(x,y,z)
 if(!B.has(m))B.set(m,[])
 B.get(m).push(a)
 }
 function box(m,x,y,z,w,h,d,b=0,vert=false){add(m,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),x,y,z,0,0,true,vert)}
 function flush(){
 for(let [m,ls] of B){
 let o=new T.Mesh(mergeGeometries(ls),m);o.receiveShadow=o.castShadow=!m.transparent&&m!==glow;o.name=g.name+' · '+m.name;g.add(o)
 }
 B.clear()
 }
 function next(n){flush();g=tag(n)}
 function post(m,x,y,z,r,h,rt=r){add(m,new T.CylinderGeometry(rt,r,h,32),x,y,z)}
 function rod(m,a,b,r){
 const u=new V(...a),v=new V(...b),p=u.clone().lerp(v,.5)
 add(m,new T.CylinderGeometry(r,r,v.distanceTo(u),10).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())),p.x,p.y,p.z)
 }
 function wall(x,z,a,b,H=2.78,t=0){
 box(plaster,x,(H+t)/2,z,a,H-t,b);if(!t)block(x,z,a,b)
 }
 // Opaque wall sections are also player constraints. Lintels leave the path open.
 box(stone,0,-.242,0,9,.38,5.6)
 for(const [a,b] of [[-4.5,-4.07],[-1.16,-.76]])wall((a+b)/2,2.72,b-a,.16)
 wall(-2.615,2.72,2.91,.16,2.78,2.46);wall(-.06,2.72,1.4,.16,2.78,2.35)
 for(const piece of bay.pieces)wall(...piece)
 g.userData.bay=bay
 block(-2.615,2.72,2.91,.15)
 wall(4.42,0,.16,5.28)
 wall(-4.42,-2.02,.16,1.24);wall(-4.42,1.98,.16,1.32)
 wall(-4.42,-.04,.16,2.72,.85);wall(-4.42,-.04,.16,2.72,2.78,2.46)
 wall(-.9,-2.72,7.2,.16);wall(4.285,-2.72,.43,.16)
 wall(3.385,-2.72,1.37,.16,1.95);wall(3.385,-2.72,1.37,.16,2.78,2.46)
 wall(1.05,-.73,.12,3.82);wall(1.05,2.48,.12,.32);wall(1.05,1.75,.12,1.14,2.78,2.27)
 wall(1.18,-.61,.14,.12);wall(3.285,-.61,2.11,.12);wall(1.74,-.61,.98,.12,2.78,2.27)
 // Pocket doors park flush in wall cassettes.
 for(let z of [1.18,2.32])box(oak,1.05,1.13,z,.15,2.26,.043,.005,true)
 for(let x of [1.25,2.23])box(oak,x,1.13,-.61,.042,2.26,.15,.005,true)
 box(oak,1.05,2.26,1.75,.15,.061,1.19);box(oak,1.74,2.26,-.61,1.02,.061,.15)
 box(walnut,1.05,.002,1.75,.124,.006,1.1);box(gold,1.74,.003,-.61,.95,.006,.105)
 for(let i=0;i<12;i++)box(i%3===1?oak:cedar,4.525,.76+.172*i,0,.051,.17,5.55,.004)
 for(let i=0;i<48;i++)box(cedar,-4.43+.15*i,1.75,-2.82,.146,1.88,.05,.005,true)
 box(dark,-.9,.8,-2.82,7.2,.034,.072)
 for(let s of [-1,1]){box(walnut,4.308*s,.049,0,.04,.096,5.26);box(walnut,s*2.625,.049,2.625,3.4,.096,.035)}
 next('floor')
 box(walnut,0,-.055,0,8.7,.055,5.29)
 for(let i=0;i<32;i++){
 let z=-2.64+(i+.5)*.165,x=-4.343,r=z<-.61?1.05:4.342
 while(x<r-.001){
 const end=Math.min(r,x+(x<-4.3?1.18+(i*7%13)*.145:2.83))
 box(mat('oak',[0xd9cabb,0xdfcdbc,0xe3d1bf,0xdbcec0][(i+j)%4]),(x+end)/2,-.016,z,end-x-.0016,.032,.1638);x=end
 }}
 for(let i=0;i<6;i++)for(let k=0;k<4;k++)box(stone,1.05+(i+.5)*.55,-.017,-2.64+(k+.5)*.505,.548,.034,.503)
 next('windows')
 const gasket=new T.MeshStandardMaterial({name:'EPDM',color:0x201e19,roughness:.81})
 const windows=[
  opening({id:'living-south',x:-2.615,z:2.713,width:2.91,sill:.046,height:2.41,panes:3}),
  lite,
  opening({id:'living-west',x:-4.42,z:-.04,width:2.72,sill:.85,height:1.61,side:true,panes:2}),
  opening({id:'bath-north',x:3.385,z:-2.71,width:1.37,sill:1.95,height:.51})
 ]
 g.userData.openings=windows
 for(const win of windows)for(const part of win.parts){
  box(part.finish==='gasket'?gasket:mat(part.finish),...part.box)
 }
 // Pleated linen returns kept away from sash tracks
 for(let [x,b,w] of [[-3.914,.055,.32],[-1.305,.055,.27],[hi-.21,lite.sill,.38],[lo+.14,lite.sill,.26]]){
 const a=new T.PlaneGeometry(w,2.56-b,60,14),p=a.attributes.position,uv=a.attributes.uv
 for(let k=0;k<p.count;k++){const u=uv.getX(k),v=uv.getY(k);p.setXYZ(k,p.getX(k)*(1+.13*(1-v)),p.getY(k)+.012*Math.sin(31*u)*(1-v),.046*Math.sin(32*u+.6*v)+.013*Math.sin(69*u+v));uv.setXY(k,u*1.8,v*6)}
 a.computeVertexNormals();const fabric=shade.clone();fabric.side=T.DoubleSide
 add(fabric,a,x,(2.56+b)/2,2.567)
 }
 next('fins')
 for(let i=0;i<40;i++){
 const x=1.026+i*.088
 for(const [y,h] of x>lo-.085&&x<hi+.085?[[.26,.52],[2.63,.30]]:[[1.388,2.776]])
 box(mat('cedar',[0xf0d8b9,0xfce3c0,0xe7c49d][Math.floor((1+Math.sin(i*51.72))*1.49)]),x,y,2.867,.049,h,.134,.005,true)
 }
 for(const [y,h] of [[.26,.52],[2.63,.3]])box(walnut,2.727,y,2.809,3.54,h,.019)
 for(const [a,b] of [[.957,lo],[hi,4.497]])box(walnut,(a+b)/2,1.5,2.809,b-a,1.96,.019)
 const reveal=mat(lite.frame)
 for(let x of [lo-.035,hi+.035])box(reveal,x,1.5,2.848,.064,1.95,.183,.003)
 for(let y of [.528,2.468])box(reveal,lite.x,y,2.854,lite.width+.134,.048,.189,.003)
 next('screen')
 const l=.276,r=.098
 const sh=new T.Shape();sh.moveTo(-l/2,-l/2);sh.lineTo(l/2,-l/2);sh.lineTo(l/2,l/2);sh.lineTo(-l/2,l/2);sh.closePath()
 const hole=new T.Path();hole.absarc(0,0,r,0,pi*2,true);sh.holes.push(hole)
 const unit=new T.ExtrudeGeometry(sh,{depth:.134,steps:1,bevelSegments:2,bevelSize:.002,bevelThickness:.002,curveSegments:32})
 unit.userData.bore=true
 for(let i=0;i<10;i++)for(let k=0;k<3;k++)add(stone,unit.clone(),-4.638+k*.282,.141+i*.282,4.062,0,0,true)
 block(-4.36,4.128,.86,.15)
 box(stone,-4.36,.019,4.13,.848,.038,.157)
 for(let s of [-1,1]){box(dark,s*4.45,1.4,3.97,.086,2.8,.086);block(s*4.45,3.97,.1,.1)}
 next('portal')
 for(let x of [-.94,.8]){
 box(plaster,x,1.395,3.155,.36,2.79,.71,.012);block(x,3.155,.36,.71)
 box(oak,x<0?-.748:.608,1.17,3.15,.025,2.34,.68,0,true)
 box(dark,x,1.794,3.547,.043,.18,.082)
 post(gold,x,1.794,3.607,.061,.34)
 for(let y of [1.621,1.967])post(glow,x,y,3.607,.054,.008)
 }
 box(plaster,-.07,2.566,3.154,1.397,.448,.705)
 box(oak,-.07,2.328,3.14,1.36,.025,.7)
 post(dark,-.07,2.3,3.145,.074,.028);post(glow,-.07,2.284,3.145,.059,.006)
 for(let x of [-.688,.568])box(walnut,x,1.163,2.728,.095,2.325,.172,.004,true)
 box(walnut,-.06,2.309,2.73,1.25,.056,.168)
 box(weave,-.07,.011,3.319,1.04,.022,.56,.01)
 flush()
 const hinge=new T.Group();g.add(hinge);hinge.position.set(-.64,0,2.735);hinge.name='Opening';g=hinge
 box(walnut,.58,1.143,0,1.161,2.272,.061,.007,true)
 for(let i=0;i<9;i++)for(let s of [-1,1])box(oak,(i+.5)*.129,1.143,s*.035,.1277,2.268,.012,.002,true)
 for(let s of [-1,1]){post(dark,1.044,1.083,s*.107,.014,.475)
 for(let y of [.92,1.25])box(dark,1.044,y,s*.07,.023,.024,.073)}
 next('roof')
 box(plaster,0,2.849,0,9.12,.138,5.72)
 box(dark,0,2.94,.52,10.03,.18,7.81,.012)
 box(walnut,0,2.845,.52,9.95,.061,7.73)
 for(let i=0;i<144;i++){
 let x=-4.932+i*.069
 if(Math.abs(x)>4.528)box(cedar,x,2.799,.52,.063,.044,7.69,0,true)
 else for(let [z,d] of [[3.604,1.54],[-3.076,.51]])box(cedar,x,2.799,z,.063,.044,d,0,true)
 }
 for(let s of [-1,1]){
 box(dark,0,3.052,.52+s*3.89,10.043,.048,.072)
 box(dark,s*4.983,3.052,.52,.07,.048,7.75)
 }
 for(let i=0;i<25;i++)box(dark,-4.8+i*.4,3.038,.515,.032,.021,7.66)
 for(let [x,z] of [[-3.4,-1.66],[-.33,-1.6],[.04,.49],[1.64,1.34],[2.7,-1.61],[-2.71,3.51],[2.7,3.51]]){
 post(dark,x,2.768,z,.068,.017);post(glow,x,2.757,z,.054,.008)}
 // Drip edge, folded fascia laps and small rivets at each support.
 box(dark,0,2.854,4.431,10.02,.022,.024,.003)
 for(let i=-2;i<=2;i++){
   const x=i*2.004
   box(dark,x,2.957,4.429,.015,.169,.012,.002)
   for(let y of [2.894,3.005])rod(gold,[x,y,4.434],[x,y,4.439],.0045)
 }
 for(let x of [-4.925,4.925]){
  post(dark,x,1.227,-3.23,.047,2.974)
  for(let h of [.32,1.8,2.65])post(dark,x,h,-3.23,.055,.025)
  box(dark,x,2.762,-3.23,.174,.206,.169,.012)
  block(x,-3.23,.132,.132)
 }
 next('deck')
 for(const x of [-4.45,4.45]){
   box(dark,x,.038,3.97,.135,.076,.135,.004)
   for(let z of [3.915,4.025])post(gold,x,.08,z,.008,.009)
 }
 for(let x of [-4.74,-1.65,-1.564,1.564,1.65,4.74])for(let j=0;j<15;j++)
   add(dark,new T.CylinderGeometry(.0045,.0045,.0018,8),x,.0001,2.8+(j+.5)*1.93/15)
 
 box(walnut,0,-.162,3.765,9.644,.24,1.925)
 for(let i=0;i<15;i++)for(let k=0;k<3;k++)box(mat('cedar',i%2?0xcbb99e:0xd0c3ae),(k-1)*3.22,-.0225,2.8+(i+.5)*1.93/15,3.217,.045,.125,.003)
 for(let i=0;i<2;i++)box(stone,0,-.20-.05*i,4.895+i*.33,2.36,.2-i*.1,.329,.012)
 box(dark,0,-.069,4.735,9.62,.024,.008)
 // Curved bentwood chair shells with open lacing
 const x=-2.385,z=3.686
 post(stone,x,.318,z,.18,.617,.115);post(stone,x,.645,z,.319,.043)
 post(clay,x,.753,z,.076,.181,.05)
 for(let i=0;i<12;i++){
 const p=[x+.128*Math.cos(5*i),.98+.073*Math.sin(i),z+.077*Math.sin(5*i)]
 rod(mat('iron',0x899340),[x,.81,z],p,.003)
 add(mat('clay',0xffcd75),new T.IcosahedronGeometry(.037,1),...p)
 }
 for(let s of [-1,1]){
 const cx=x+s*.657
 post(weave,cx,.441,z,.256,.058)
 for(let a of [-1,1])for(let b of [-1,1])rod(oak,[cx+a*.217,.004,z+b*.21],[cx+a*.166,.427,z+b*.163],.022)
 const point=(t,h)=>[cx+s*Math.sin(t)*(.226+.081*h),.44+h*.376,z+Math.cos(t)*(.226+.081*h)]
 for(let i=0;i<25;i++)rod(weave,point(i*pi/24,0),point(i*pi/24,1),.009)
 for(let h of [.14,.48,.92,1])add(oak,new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>new V(...point(i*pi/20,h)))),28,h===1?.022:.009,8))
 }
 block(x,z,1.91,.62)
 flush()
 return s=>{hinge.rotation.y=(s.door||0)*pi*.505}
}
