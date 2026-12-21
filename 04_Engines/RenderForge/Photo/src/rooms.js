// Arroyo interiors. Dimensions in metres. See art/rooms for image authority, design judgment and fit.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {PI,cos,sin,max,abs,min,exp}=Math,tau=2*PI,V=T.Vector3
import {cabinetProfile,livingSeat} from '../core/kit.js'
export function rooms({scene,mat,block,tag,params}){
 const oak=mat('oak'),nut=mat('walnut'),stone=mat('travertine'),glaze=mat('tile'),cream=mat('ceramic'),gold=mat('bronze'),iron=mat('iron'),glass=mat('glass'),ash=mat('oak',0xc9af95),linen=mat('linen'),ivory=mat('boucle'),jute=mat('cane'),terra=mat('linen',0xc06840),moss=mat('linen',0x80804a),ceramic=mat('clay'),page=mat('plaster'),herb=mat('tile',0x909c6a)
 const lamp=new T.MeshStandardMaterial({name:'Opal',color:0xffe2be,emissive:0xffca81,emissiveIntensity:1.34})
 const steel=new T.MeshStandardMaterial({name:'Satin steel',color:0xb6afa4,metalness:.57,roughness:.36})
 const mirror=new T.MeshStandardMaterial({name:'Vanity mirror',color:0xe8e5e0,metalness:1,roughness:.06})
 let frame=new T.Matrix4(),bins=new Map(),zone
 function at(x,y,z,r,f){
  const prev=frame
  frame=prev.clone().multiply(new T.Matrix4().makeRotationY(r).setPosition(x,y,z));f();frame=prev
 }
 function add(m,g,x=0,y=0,z=0){
  g.translate(x,y,z);g.applyMatrix4(frame)
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  if(!bins.has(m))bins.set(m,[])
  bins.get(m).push(g)
 }
 function end(){
  for(let [m,gs] of bins){
   let o=new T.Mesh(mergeGeometries(gs),m)
   o.castShadow=o.receiveShadow=m!==lamp&&!m.transparent
   o.name=zone.name+' · '+m.name;zone.add(o)
  }
  bins.clear()
 }
 function solid(m,x,y,z,w,h,d,r=0){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  const {uv,position:p,normal:n}=g.attributes,s=m.userData.span||1
  for(let i=0;i<p.count;i++){
   let u=abs(n.getX(i))>.62?p.getZ(i):p.getX(i),v=abs(n.getY(i))>.62?p.getZ(i):p.getY(i)
   if(h>max(w,d)) [u,v]=[v,-u]
   if(m===glaze){ u+=.9*sin(206*x+537*z+13*y);v+=.5*cos(173*z+604*y+x*53) }
   uv.setXY(i,(u+.37*x+.19*z)/s,(v+y+.15*x)/s)
  }
  add(m,g,x,y,z)
 }
 function uvSize(g,u,v,m){
  const a=g.attributes.uv,s=m.userData.span||1
  for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*u/s,a.getY(i)*v/s)
  return g
 }
 function spin(m,x,y,z,profile,n=36){
  const g=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u||.00032,v)),n)
  uvSize(g,tau*max(...profile.map(q=>q[0])),profile.at(-1)[1]-profile[0][1],m)
  const {uv,position:p,normal:v}=g.attributes,s=m.userData.span||1
  for(let i=0;i<p.count;i++)if(abs(v.getY(i))>.55)uv.setXY(i,p.getX(i)/s,p.getZ(i)/s)
  add(m,g,x,y,z)
 }
 function cyl(m,x,y,z,r,h,top=r,n=32){add(m,uvSize(new T.CylinderGeometry(top,r,h,n),r*tau,h,m),x,y,z)}
 function rod(m,a,b,r,n=10){
  const p=new V(...a),q=new V(...b),v=q.clone().sub(p),g=new T.CylinderGeometry(r,r,v.length(),n)
  uvSize(g,r*tau,v.length(),m)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()))
  p.lerp(q,.5);add(m,g,p.x,p.y,p.z)
 }
 function cord(m,points,r,n=24,d=7,loop=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)),loop)
  add(m,uvSize(new T.TubeGeometry(curve,n,r,d,loop),curve.getLength(),tau*r,m))
 }
 function bead(m,x,y,z,r,rx=1,rz=1){add(m,uvSize(new T.SphereGeometry(r,20,14).scale(rx,1,rz),r*tau,r*PI,m),x,y,z)}
 function bowl(x,y,z,r){
  spin(stone,x,y,z,[[0,0],[.37*r,0],[.74*r,.24*r],[r,.56*r],[.93*r,.58*r],[.68*r,.31*r],[.38*r,.14*r],[0,.14*r]])
 }
 function vase(x,y,z,s=1,m=stone){
  at(x,y,z,0,()=>{
   spin(m,0,0,0,[[.001,0],[.07,0],[.082,.017],[.098,.108],[.094,.151],[.081,.169],[.047,.198],[.045,.237],[.039,.238],[.038,.204],[.001,.159]].map(([x,y])=>[x*s,y*s]))
   for(let j=0;j<6;j++){
    const a=2.39*j,u=s*cos(a),v=s*sin(a),h=(.56+.12*cos(5*j))*s
    rod(nut,[0,.18*s,0],[u*.146,h,v*.146],.002,5)
    for(let k=2;k<=7;k++){
     const t=k/7,x=u*t*.146,y=(1-t)*.18*s+t*h,z=v*t*.146,b=a+(k%2?1.1:-1.1)
     let l=.047*s,g=new T.SphereGeometry(1,7,4).scale(l,.23*l,.085*l)
     g.rotateZ(.43+.23*sin(j+k));g.rotateY(-b)
     add(k%4?herb:moss,g,x+cos(b)*l*.8,y+l*.39,z+sin(b)*l*.8)
    }
   }
  })
 }
 function book(x,y,z,r=0){
  at(x,y,z,r,()=>{solid(page,0,.019,0,.205,.034,.145);for(let h of [.002,.036]) solid(nut,0,h,0,.211,.004,.149);solid(nut,0,.019,-.074,.21,.036,.004)})
 }
 function globe(x,y,z){
  rod(gold,[x,y+.09,z],[x,y+.09,z+.026],.066,24)
  cord(gold,[[x,y+.09,z],[x,y+.117,z+.11],[x,y+.093,z+.18]],.011,12)
  cyl(gold,x,y+.096,z+.18,.033,.037)
  bead(lamp,x,y,z+.18,.097)
 }
 function reeded(x,y,z,w,h,d,slats=14){
  if(y<.8){
    solid(ash,x,y,z+d/2-.014,w,h,.028,.003)
    for(let side of [-1,1])solid(ash,x+side*(w/2-.01),y,z-.014,.02,h,d-.028)
    solid(ash,x,y-h/2+.009,z,w,.018,d)
  }else solid(ash,x,y,z,w,h,d,.003)
  for(const rib of cabinetProfile({width:w,height:h,depth:d,count:slats})){
    const tone=sin((x+rib.x)*47+y*61)
    const veneer=tone>.53?mat('oak',0xfff4e6):tone<-.66?mat('oak',0xeadacb):oak
    solid(veneer,x+rib.x,y,z+rib.z,rib.width,rib.height,rib.depth,.003)
  }
 }
 function deckSink(x,y,z,w,d,c,b){
  const a=.165
  for(let side of [-1,1]){
    solid(stone,x+side*(w+c)/4,y-.031,z,(w-c)/2,.062,d)
    solid(stone,x,y-.031,z+side*(d+b)/4,c,.062,(d-b)/2)
    solid(cream,x+side*(c/2+.004),y-.10,z,.012,.12,b)
    solid(cream,x,y-.10,z+side*(b/2+.004),c,.12,.012)
  }
  solid(cream,x,y-a,z,c+.009,.015,b+.009,.007)
  cyl(iron,x,y-a+.008,z,.026,.002)
 }
 function patch(m,h,w,f,u,v,reverse=false){
  const g=new T.PlaneGeometry(1,1,h,w),p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++)p.setXYZ(i,...f(reverse?1-uv.getX(i):uv.getX(i),uv.getY(i)))
  g.computeVertexNormals();add(m,uvSize(g,u,v,m))
 }
 // Two cut panels, separately shaped boxing and a sewn welt. Local Z is the face normal.
 function upholsteredPad(m,w,h,thickness,seed,seat){
  const nx=32,ny=seat?26:22,count=2*(nx+ny)
  const boundary=i=>{
   i=(i+count)%count
   if(i<nx)return [2*i/nx-1,-1]
   if((i-=nx)<ny)return [1,2*i/ny-1]
   if((i-=ny)<nx)return [1-2*i/nx,1]
   return [-1,1-2*(i-nx)/ny]
  }
  const pt=(u,v,t)=>{
   const xx=u*u,yy=v*v,s=1-t*t
   const grip=sin(34*u+v*3+seed)+.72*cos(51*u-4*v+seed)
   const loose=sin(18*v+5*u+seed)+.4*sin(39*v+seed)
   const edge=.017*s
   const x=u*(w*.5-.017+edge-.025*yy**5+.003*s*loose)
   const y=v*(h*.5-.017+edge-.025*xx**5+.0035*s*grip)
   const height=thickness*.5
   const mask=max(0,1-xx)*max(0,1-yy)
   const border=.62+.36*(1-(xx**5+yy**5-xx**5*yy**5))
   // Bias the hollows to accommodate the small side cushions.
   const load=exp(-((u-seed*.33)**2*2.5+(v-(seat?.21:-.45))**2*4))
   const crown=(seat?.021:.044)*mask**.65-(seat?.023:.019)*load*mask**.33
   const pleat=.005*(grip*yy**3+loose*xx**3)
   return [x,y,t*(height*border+pleat+(t>0?crown:.003*mask))]
  }
  const warp=([a,b,c])=>seat?[a,c,-b]:[a,b*cos(.15)+c*sin(.15),c*cos(.15)-b*sin(.15)]
  for(let t of [-1,1])patch(m,nx,ny,(u,v)=>warp(pt(2*u-1,2*v-1,t)),w,h,t<0)
  patch(m,count,6,(u,v)=>warp(pt(...boundary(Math.round(u*count)),v*2-1)),2*(w+h),thickness)
  const rim=Array.from({length:count},(_,i)=>warp(pt(...boundary(i),.27)))
  cord(m,rim,.004,count,5,true)
 }
 function axisPillow(m,x,y,z,w,h,d,tilt=.2,roll=0,soft=1){
  // Stitched envelope pinches at perimeter, with small gathering near compressed corners.
  function loc(u,v,sign){
   const arc=(1-u*u),floor=(1-v*v),mask=max(0,arc*floor)
   const seed=x*5+7*z
   const corners=.049*u*u*v*v
   const a=w*.5*u*(1-.041*floor-corners)
   const head=v>0?.083*arc:.015*arc
   const b=h*.5*v*(1-head-corners)+.009*sin(7*u+seed)*v*v
   const p=a*cos(roll)-b*sin(roll),q=b*cos(roll)+a*sin(roll)
   // Creases originate near perimeter gathers, broadening toward the middle.
   const pinch=exp(-((u-.24+.15*v+.16*sin(seed))**2*(62+92*v*v)))*max(v,0)**2
   const draw=sin(25*u+4*v+seed)*v**6+.65*sin(27*v+6*u+seed)*u**6
   const bunch=sin(17*u+8*v+seed)*max(-v,0)**4
   const c=d*sign*.5*mask**.36*(1+.17*soft*draw-.44*pinch+.18*bunch-.08*v)
   const lean=.017*sin(7*u+seed)*v*v+.014*arc*cos(seed)
   const bottom=m===linen||w>.65?.584:.485
   const fy=y+q*cos(tilt)+c*sin(tilt)
   // Downfill settles against the actual adjacent seat or sheet.
   return [x+p,bottom+.5*(fy-bottom+Math.hypot(fy-bottom,.013)),z+c*cos(tilt)-q*sin(tilt)+lean]
  }
  for(let sign of [-1,1])patch(m,32,24,(u,v)=>loc(2*u-1,2*v-1,sign),w,h,sign<0)
  const points=[]
  for(let i=0;i<4;i++)for(let j=0;j<16;j++){
   const t=j/8-1
   points.push(loc([t,1,-t,-1][i],[-1,t,1,-t][i],0))
  }
  cord(m,points,.003,80,5,true)
 }
 // Kitchen occupies back wall. Independent end panels, full-height fridge, appliance returns.
 zone=tag('kitchen')
 block(-1.69,-2.306,5.18,.67)
 solid(nut,-1.69,.058,-2.38,5.17,.116,.488)
 solid(ash,-3.841,1.209,-2.366,.878,2.238,.544)
 reeded(-3.841,2.137,-2.066,.872,.379,.057,22)
 for(let j=0;j<2;j++){
  const x=-4.057+.432*j
  solid(steel,x,1.29,-2.035,.427,1.3,.115,.015)
  solid(iron,-3.868+.054*j,1.38,-1.958,.016,.59,.046,.007)
 }
 solid(steel,-3.841,.369,-2.035,.86,.52,.115,.016)
 const span=4.296/7,dx=-3.396
 for(let i=0;i<7;i++){
  let x=dx+span*(i+.5)
  if(i!==5){
   if(i===3||i===4){
    // Wide paired drawer banks. Matched horizontal veneers alternate with reeded side returns.
    solid(nut,x,.48,-2.344,span-.006,.752,.556)
    for(const [height,origin] of [[.303,.259],[.255,.545],[.17,.765]]){
     solid(oak,x,origin,-2.052,span-.008,height,.032,.004)
     solid(gold,x,origin+.035,-2.019,.153,.013,.018,.003)
     for(let k of [-1,1])solid(gold,x+k*.066,origin+.035,-2.032,.009,.009,.017)
    }
   }else{
    reeded(x,.48,-2.331,span-.006,.752,.578)
    solid(gold,x+span*.33,.775,-2.016,.014,.095,.042,.006)
   }
  }else{
   solid(steel,x,.48,-2.316,.61,.75,.613,.009)
   solid(iron,x,.43,-2.002,.573,.528,.021,.01)
   solid(steel,x,.655,-1.968,.516,.032,.06,.008)
   solid(iron,x,.765,-2.004,.16,.061,.014)
   for(let s of [-1,1])rod(iron,[x+.177*s,.76,-2.02],[x+.177*s,.76,-1.968],.027,16)
   solid(iron,x,.928,-2.325,.578,.014,.493,.005)
   for(let s of [-1,1])for(let q of [-1,1])add(steel,new T.TorusGeometry(.088,.0015,4,32).rotateX(PI/2),x+s*.145,.936,-2.325+q*.118)
  }
  if(i===1||i===2){
   solid(ash,x,1.89,-2.467,span-.006,.858,.32,.003)
   solid(oak,x,1.89,-2.284,span-.008,.854,.046,.006)
  }else reeded(x,1.89,-2.448,span-.006,.858,.361,i===5?19:15)
  solid(gold,x+span*.34*(i%2?1:-1),1.539,-2.238,.012,.097,.052,.005)
 }
 solid(page,-1.25,1.182,-2.636,4.289,.523,.007)
 const sink=dx+span*1.5
 deckSink(sink,.92,-2.315,1.214,.644,.526,.354)
 solid(stone,-.484,.889,-2.315,2.767,.062,.644)
 solid(stone,-3.239,.889,-2.315,.314,.062,.644)
 solid(nut,-1.252,1.448,-2.479,4.299,.029,.30)
 solid(lamp,-1.25,1.43,-2.357,4.29,.012,.018)
 for(let i=0;i<41;i++)for(let j=0;j<3;j++)
  solid(glaze,dx+.0524+i*.1048,1.011+.182*j,-2.628,.102,.179,.02)
 cyl(gold,sink,1.018,-2.559,.022,.202)
 cord(gold,[[sink,1.11,-2.559],[sink,1.225,-2.527],[sink,1.245,-2.446],[sink,1.2,-2.36],[sink,1.136,-2.36]],.014,22)
 for(let j=0;j<3;j++){
  let x=-3.24+j*.16,h=.257-j*.052
  cyl(j===0?oak:stone,x,.92+h/2,-2.388,.063,h)
  cyl(nut,x,.93+h,-2.388,.063,.02)
 }
 for(let k=0;k<3;k++)bowl(-1.35,.92+.034*k,-2.285,.139)
 vase(.614,.92,-2.35,.65,ceramic)
 end()
 zone=tag('living')
 // Two place dining niche
 const tx=-1.76,tz=-.68
 block(tx,tz,1.78,.974)
 spin(stone,tx,0,tz,[[0,0],[.195,0],[.193,.03],[.134,.48],[.137,.675],[.189,.706],[.461,.706],[.47,.718],[.47,.743],[.463,.75],[0,.75]],64)
 cyl(gold,tx,2.745,tz,.082,.07);cyl(gold,tx,2.417,tz,.007,.644);cyl(gold,tx,2.118,tz,.038,.072);bead(lamp,tx,1.97,tz,.146)
 vase(tx,.751,tz,.72)
 for(let s of [-1,1])at(tx+.626*s,0,tz,-s*PI/2,()=>{
  for(let i of [-1,1]){
   for(let j of [-1,1])rod(oak,[i*.204,.004,j*.215],[i*.184,.446,j*.178],.018)
   rod(oak,[i*.185,.419,-.179],[i*.185,.823,-.26],.017)
   solid(oak,i*.185,.413,0,.034,.047,.399)
  }
  for(let h of [.621,.802])cord(oak,[[-.187,h,-.235],[0,h,-.298],[.187,h,-.235]],.019)
  for(let y of [.619,.805])solid(oak,0,y,-.261,.378,.023,.021)
  for(let i=-8;i<=8;i++)rod(oak,[i*.021,.62,-.29+.05*(i/8)**2],[i*.021,.802,-.29+.05*(i/8)**2],.006)
  solid(ash,0,.417,0,.389,.045,.38,.013);solid(jute,0,.454,0,.394,.044,.393,.019)
 })
 // Woven border and inset geometric stripe
 solid(jute,-2.66,.007,1.3,3.12,.014,2.16)
 for(let s of [-1,1])for(let a of [.034,.055,.102]){
  solid(ash,-2.66,.015,1.3+s*(1.08-a),3.12-a*2,.002,.009)
  solid(ash,-2.66+s*(1.56-a),.015,1.3,.01,.002,2.18-a*2)
 }
 const seatPose=livingSeat(params)
 zone.userData.seat=seatPose
 block(...seatPose.collision)
 at(...seatPose.pose,()=>{
  solid(nut,0,.075,0,2.02,.133,.816,.028)
  solid(ivory,0,.219,0,2.106,.198,.888,.055)
  solid(ivory,0,.472,-.368,2.116,.637,.193,.06)
  for(let side of [-1,1]){
   solid(ivory,side*.985,.385,0,.19,.568,.94,.061)
   const x=side*.444
   at(x,.396,.086,0,()=>upholsteredPad(ivory,.884,.772,.167,side,true))
   at(x,.667,-.177,0,()=>upholsteredPad(ivory,.882,.44,.216,side,false))
   axisPillow(side<0?terra:moss,side*.563,.686,.074,.521,.484,.245,.26,-side*(.15+.05*side))
  }
 })
 block(-2.49,1.29,.84,.84)
 spin(stone,-2.49,.014,1.29,[[0,0],[.19,0],[.19,.277],[.228,.293],[.409,.297],[.42,.31],[.42,.36],[.41,.371],[0,.371]],56)
 book(-2.58,.385,1.41,.35);bowl(-2.58,.423,1.42,.09);vase(-2.39,.386,1.14,.72)
 // Low relief of the local hills in fired-clay, olive and plaster.
 at(.99,1.53,-1.324,-PI/2,()=>{
  solid(nut,0,0,.022,.746,.971,.044,.003)
  solid(page,0,0,.045,.71,.935,.008)
  rod(ceramic,[.097,.165,.05],[.097,.165,.065],.152,44)
  for(let j=0;j<3;j++){
   const shape=new T.Shape()
   shape.moveTo(-.32,-.418);shape.lineTo(.32,-.418);shape.lineTo(.32,.064-.116*j)
   shape.bezierCurveTo(.11,.23-.14*j,-.115,-.222-.134*j,-.32,.122-.146*j)
   shape.lineTo(-.32,-.418)
   add([ash,herb,nut][j],new T.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false}),0,0,.066+.006*j)
  }
 })
 // East partition closet 
 block(.74,.156,.49,1.73)
 at(.99,0,.156,-PI/2,()=>{
  solid(nut,0,.06,.212,1.678,.12,.4)
  for(let j=0;j<3;j++){
   const x=(j-1)*.57
   solid(oak,x,1.201,.225,.564,2.19,.45,.005)
   solid(gold,x+.217,1.12,.471,.012,.39,.042,.005)
  }
  solid(nut,0,2.318,.24,1.726,.047,.48)
 })
 end()
 zone=tag('bedroom')
 block(3.27,1.045,2.14,1.62)
 at(4.34,0,1.045,-PI/2,()=>{
  solid(jute,0,.006,1.29,2.4,.012,2.396)
  solid(nut,0,.708,.044,1.79,1.416,.088,.014)
  for(let i=-15;i<=15;i++)solid(oak,i*.057,.702,.104,.049,1.39,.051,.013)
  for(let s of [-1,1]){
   const x=s*1.155
   block(4.054,x+1.045,.51,.51)
   globe(x,1.51,0)
   for(let k of [-1,1])for(let v of [-1,1])solid(oak,x+k*.223,.208,.282+v*.218,.031,.416,.031)
   solid(oak,x,.464,.282,.518,.246,.5,.008)
   solid(nut,x,.459,.537,.493,.211,.01)
   solid(oak,x,.461,.547,.483,.198,.019,.005)
   bead(gold,x,.459,.571,.022)
   if(s<0)vase(x,.588,.307,.698)
   else{book(x,.588,.252,.12);book(x,.629,.251,-.25);bowl(x,.667,.256,.084)}
  }
  solid(ash,0,.113,1.115,1.514,.21,1.96,.036)
  solid(linen,0,.389,1.107,1.543,.362,1.966,.103)
  // Drape local (u,v) over mattress using separate envelopes for linen
  // and coverlet. Excess in the two corner axes falls into a diagonal gusset.
  function sheet(u,v,q){
   const a=(u-.5)*(q?2.18:2.296)
   const lead=.032*sin(3*a+.12)-.019*cos(6*a+1.6)+.017*cos(9*a)
   const b=q?1.135+1.207*v+lead*(1-v):.147+2.333*v
   const e=max(0,abs(a)-(q?.711:.685)),f=max(0,b-(q?1.992:1.964))
   const radius=q?.131:.127
   const fold=t=>radius*sin(min(t/radius,PI/2))
   const drop=t=>t<PI*radius/2?radius*(1-cos(t/radius)):t+radius*(1-PI/2)
   const de=drop(e),df=drop(f),depth=Math.hypot(de,df)
   // Pleats grow from distributed slack near corners and taper at seams.
   const ripple=.073*sin(26*a+3*b+.68*sin(9*a))+.043*cos(53*a+3*b)+.031*sin(13*a+6*b)
   const flounce=.11*sin(66*(abs(a)-.66+.23*df))*exp(-((abs(a)-.68)**2*54))
   const gathered=.047*sin(15*b+1.12*a)+.074*cos(37*b+a)+.029*sin(7*b-6*a)
   const gusset=min(de,df)
   const x=a+Math.sign(a)*(fold(e)-e+de*((q?.097:.040)+gathered)+.33*gusset)
   const z=b+fold(f)-f+df*((q?.113:.021)+ripple+flounce)+.27*gusset
   const tuck=.012*cos(5*b-2*a)-.016*exp(-((a+.25)**2+(b-1.51)**2)*16)
   const wrinkles=.004*sin(23*a+5*b+.8*sin(16*b))+.0035*cos(19*b-12*a)+.002*sin(40*a+22*b)
   const lip=q?.049*exp(-(((v-.055)/.042)**2))+.004*sin(11*a+.6)*exp(-14*v):0
   // Stitched intersections compress each cell. The side valleys taper into gathered pleats.
   const cell=(t,n)=>1-exp(-8*sin(PI*n*t)**2)
   const stitch=q?.021*(.46*cell(u,16)+.54*cell(v,10))+.004*cell(u,16)*cell(v,10):0
   const tension=.009*sin(14*a+4*b)*exp(-((b-1.42-.15*a)**2*13))+.018*exp(-((a+.48+.14*b)**2*65+(b-1.42)**2*6))
   const y=(q?.613:.591)-depth+tuck+wrinkles+lip+stitch+tension+.041*depth*sin(8*a+5*b)
   // Settle excess corner depth gently above the 12 mm rug and lower cord.
   return [x,y<.084?.024+.060*Math.exp((y-.084)/.060):y,z]
  }
  const topSheet=linen.clone(),quilt=terra.clone()
  topSheet.side=quilt.side=T.DoubleSide
  for(let t=0;t<=1;t++){
   const w=t?2.18:2.296,h=t?1.207:2.333
   patch(t?quilt:topSheet,t?128:82,t?80:70,(u,v)=>sheet(u,1-v,t),w,h)
   for(let side=0;side<=1;side++){
    cord(t?terra:linen,Array.from({length:80},(_,i)=>sheet(i/79,side,t)),.004,88,5)
    cord(t?terra:linen,Array.from({length:64},(_,i)=>sheet(side,i/63,t)),.004,72,5)
   }
  }
  // The returning hem sinks into the top sheet. The front roll has real thickness.
  patch(quilt,128,9,(u,v)=>{
   const [x,y,z]=sheet(u,0,true)
   const drape=min(1,max(0,(abs(u-.5)-.31)*14))
   return [x-Math.sign(u-.5)*.071*v*drape,y-.074*v*(1-drape),z-.017*sin(PI*v)]
  },2.18,.074)
  for(let s of [-1,1])for(let h of [0,1])axisPillow(linen,s*.37,.855-h*.048+s*.008,.35+h*.208,.737,.574-h*.092,.25,.317+.04*s,s*(h?.059:.018))
  axisPillow(moss,-.022,.735,.79,.772,.354,.226,.21,.035)
 })
 end()
 zone=tag('bath')
 // Wet room. Open return at the south end and a recessed vanity bowl.
 block(1.805,-2.36,1.21,.552)
 reeded(1.805,.594,-2.385,1.207,.444,.493,27)
 deckSink(1.805,.89,-2.358,1.225,.556,.474,.265)
 rod(gold,[1.887,1.587,-2.639],[1.887,1.587,-2.583],.443,64)
 rod(mirror,[1.887,1.587,-2.581],[1.887,1.587,-2.576],.429,64)
 globe(1.346,1.856,-2.633)
 vase(1.384,.894,-2.349,.562)
 cyl(ceramic,2.238,.959,-2.353,.05,.134)
 cyl(iron,2.238,1.047,-2.353,.021,.045)
 solid(iron,2.222,1.073,-2.353,.071,.01,.015)
 for(let s of [-1,1])rod(gold,[1.805+s*.116,1.071,-2.64],[1.805+s*.116,1.071,-2.578],.024)
 cord(gold,[[1.805,1.068,-2.64],[1.805,1.068,-2.433],[1.805,1.064,-2.338],[1.805,1.018,-2.32]],.014)
 const wc=2.818
 block(wc,-2.311,.427,.675)
 solid(cream,wc,.414,-2.548,.392,.824,.179,.041)
 solid(cream,wc,.839,-2.548,.397,.032,.18,.012)
 cyl(steel,wc,.86,-2.548,.027,.01)
 at(wc,0,-2.184,0,()=>{
  const g=new T.LatheGeometry([[.133,0],[.154,.023],[.134,.154],[.173,.268],[.179,.363],[.17,.383],[.143,.385],[.137,.273],[.096,.214],[.004,.212]].map(v=>new T.Vector2(...v)),44)
  add(cream,g.scale(1,1,1.338))
  add(cream,new T.TorusGeometry(.166,.021,10,46).rotateX(PI/2).scale(1,1,1.302),0,.407,0)
  bead(cream,0,.438,0,.023,8,10.61)
 })
 const grout=mat('plaster',0xb8ae96)
 solid(grout,3.829,.972,-2.63,1.022,1.944,.018)
 solid(grout,4.326,1.222,-1.66,.024,2.444,1.97)
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)solid(glaze,3.36+.102*i,.097+.194*j,-2.61,.099,.191,.022)
 for(let i=0;i<19;i++)for(let j=0;j<12;j++)solid(glaze,4.303,.102+.204*j,-2.558+.101*i,.022,.201,.098)
 block(3.298,-2.054,.031,1.154)
 solid(glass,3.298,1.084,-2.054,.012,2.157,1.154)
 for(let z of [-2.619,-1.478])solid(gold,3.298,1.084,z,.016,2.165,.014)
 solid(gold,3.298,2.16,-2.054,.021,.019,1.16)
 solid(steel,3.809,.004,-2.38,.726,.008,.044)
 for(let y of [.994,1.15])rod(gold,[4.331,y,-2.12],[4.214,y,-2.12],.043)
 rod(gold,[4.224,1,-2.12],[4.224,2.13,-2.12],.013)
 cord(gold,[[4.225,2.061,-2.12],[4.202,2.17,-2.12],[3.865,2.17,-2.12],[3.83,2.136,-2.12]],.012)
 cyl(gold,3.83,2.113,-2.12,.131,.026)
 cyl(iron,3.83,2.098,-2.12,.124,.005)
 cord(gold,[[4.196,.99,-2.12],[4.058,.465,-1.978],[4.107,.39,-1.805],[4.15,1.173,-1.744]],.008)
 rod(gold,[4.151,1.16,-1.744],[4.058,1.462,-1.744],.024)
 rod(gold,[4.3,1.25,-1.744],[4.124,1.25,-1.744],.02)
 end()
}
