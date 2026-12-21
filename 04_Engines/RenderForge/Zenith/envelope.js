import * as T from 'three'
import {finish} from './finish.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3,up=new V(0,1,0)
export function envelope(scene){
 const patina=finish('brass',0x977358),gold=finish('brass',0xe6b46d),chrome=finish('brass',0xc7bcc0),wood=finish('oak',0x6d402b),dark=finish('oak',0x301b16),rust=finish('linen',0x743522)
 const gasket=new T.MeshStandardMaterial({color:0x1c1513,roughness:.56})
 const bins=new Map()
 function put(m,g,x=0,y=0,z=0){
  if(!bins.has(m))bins.set(m,[])
  bins.get(m).push((g.index?g.toNonIndexed():g).translate(x,y,z))
 }
 function box(m,x,y,z,w,h,d,r=0){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
   let u=uv.getX(i),v=uv.getY(i)
   if(m===wood||m===dark){if(w<h)[u,v]=[v,u];uv.setXY(i,u*Math.max(w,h)*.54,v*Math.min(w,h)*1.8)}
   if(m===rust)uv.setXY(i,u*w,v*h)
  }
  put(m,g,x,y,z)
 }
 function rod(m,a,b,r,r2=r,n=12){
  const v=new V(...b).sub(new V(...a)),mid=new V(...a).addScaledVector(v,.5)
  const geo=new T.CylinderGeometry(r2,r,v.length(),n)
  if(m===wood){
   const uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.52,a[0]+uv.getX(i)*.04)
  }
  put(m,geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize())),...mid.toArray())
 }
 function pack(name,x,y,z,angle=0){
  const root=new T.Group();root.name=name;root.position.set(x,y,z);root.rotation.y=angle
  for(const [m,gs] of bins){
   const mesh=new T.Mesh(mergeGeometries(gs),m)
   mesh.castShadow=mesh.receiveShadow=!m.transparent;root.add(mesh)
  }
  bins.clear();scene.add(root)
 }
 // Exterior face is -Z. Spider hub, raked fingers and terminal bosses sit inside.
 for(const s of [-1,1])for(const side of [false,true]){
  const W=side?6.2:8.4,p=W/4
  const glass=new T.MeshPhysicalMaterial({color:0xcde2df,ior:1.51,roughness:.04,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
  glass.name='Laminated '+(s>0?'east':'west')
  for(let i=0;i<4;i++)put(glass,new T.PlaneGeometry(p-.004,3.82),p*(i-1.5),1.96,0)
  box(patina,0,.057,0,W,.114,.122,.009)
  box(gold,0,.081,.06,W,.009,.01)
  rod(patina,[-W/2,3.798,.08],[W/2,3.798,.08],.054,.054,24)
  for(let j=-2;j<=2;j++){
   const x=j*p
   box(gasket,x,1.94,0,.008,3.74,.012)
   rod(chrome,[x,.06,.078],[x,3.79,.078],Math.abs(j)===2?.022:.008)
   box(patina,x,.14,.05,.186,.21,.145,.009)
   box(gold,x,.22,.05,.193,.018,.153,.004)
   for(const dx of [-1,1])if(Math.abs(j+dx)<=2)rod(chrome,[x,3.31,.08],[x+dx*p*.5,3.79,.08],.012)
   for(let k of [-1,1])if(j<2){
    const h=x+p/2+.047*k
    rod(gold,[h-.019,3.798,.08],[h+.019,3.798,.08],.062,.062,24)
    rod(chrome,[h,3.798,.125],[h,3.798,.156],.014,.013,6)
   }
   for(let d of [0,1]){
    const y=d?3.31:.58
    rod(chrome,[x,y,.035],[x,y,.15],.065,.043,24)
    rod(gold,[x,y,.149],[x,y,.163],.026,.021,6)
    for(let a of [-1,1])if(Math.abs(j+a)<=2)for(let b of [-1,1]){
     const u=x+a*.128,v=y+b*.13
     rod(chrome,[x,y,.115],[u,v,.052],.023,.011)
     rod(gold,[u,v,-.011],[u,v,-.021],.041,.035,24)
     rod(patina,[u,v,-.021],[u,v,-.029],.021,.018,16)
     rod(gasket,[u,v,-.029],[u,v,-.03],.008,.008,6)
     for(let [m,z,r,h,N] of [[gasket,.01,.046,.021,20],[patina,.023,.041,.027,24],[chrome,.049,.027,.019,16],[gold,.068,.018,.012,6]])
      rod(m,[u,v,z-h],[u,v,z+.002],r,r*.92,N)
    }
   }
  }
  pack('glazing',side?9.98*s:5.8*s,0,side?10.9:14,side?-s*Math.PI/2:Math.PI)
 }
 // Observatory textile frieze. Depth relative to finished backing.
 box(dark,0,1.98,.011,7.96,3.96,.022)
 for(let i=-2;i<=2;i++){
  let x=1.44*i
  box(rust,x,2.046,.033,1.42,2.986,.022,.009)
  for(let a of [-1,1]){
   box(patina,x+a*.704,2.046,.047,.012,3,.011)
   box(gold,x,a*1.475+2.046,.047,1.407,.014,.01)
  }
  box(wood,x,.305,.041,1.426,.41,.035,.01)
  for(let j=-16;j<=16;j++)box(j%4?dark:patina,x+j*.042,.3,.062,.011,.31,.011)
 }
 for(const [y,h,d,m] of [[.07,.14,.087,wood],[.124,.019,.095,gold],[.51,.071,.074,wood],[.55,.014,.082,gold],[3.574,.09,.055,wood],[3.635,.046,.078,patina],[3.701,.09,.083,wood],[3.77,.056,.096,gold],[3.842,.09,.098,dark]])box(m,0,y,d/2,7.96,h,d,.006)
 for(let x of [-3.78,3.78]){
  box(wood,x,2,.043,.35,3.8,.07,.009)
  for(let i=-4;i<=4;i++)rod(wood,[x+i*.037,.46,.073],[x+i*.037,3.45,.073],.018)
  for(let s of [-1,1])for(let [y,w,h,m] of [[.25,.41,.39,wood],[.45,.43,.045,gold],[.506,.399,.056,wood],[.551,.355,.025,patina]])box(m,x,s>0?y:3.96-y,.055,w,h,.087,.008)
 }
 function star(x,y,r){
  const path=new T.Shape()
  for(let i=0;i<16;i++){
   const l=r*(i%2?.16:i%4?.52:1),a=i*Math.PI/8
   path[i?'lineTo':'moveTo'](l*Math.cos(a),l*Math.sin(a))
  }
  path.closePath()
  put(gold,new T.ExtrudeGeometry(path,{depth:.004,bevelSegments:1,bevelSize:r*.027,bevelThickness:.001}),x,y,.052)
 }
 let seed=91;const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<239;i++){
  const x=rnd()*6.9-3.45,y=.69+rnd()*2.745
  if(Math.abs(x-1.44*Math.round(x/1.44))<.63&&(Math.abs(x)>1.9||y>1.8))star(x,y,.012+.071*Math.pow(rnd(),3))
 }
 const meridian=[[-3.27,1.03],[-2.59,1.66],[-2.87,2.68],[-1.77,2.27],[-1.13,2.92],[0,2.48],[.84,2.74],[1.27,2.32],[2.61,3.21],[2.91,2.15],[2.41,1.31],[3.26,.86]]
 meridian.forEach(([x,y],i)=>{
  star(x,y,i===5?.343:.092)
  rod(gold,[x,y,.055],[x,y,.072],.031,.017,16)
  if(i===5)for(const r of [.209,.446,.456])put(patina,new T.TorusGeometry(r,.004,6,96),x,y,.054)
  if(i)rod(gold,[...meridian[i-1],.05],[x,y,.05],.004)
 })
 pack('wall',6,0,7.85)
}
