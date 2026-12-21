// Neighborhood in metres. Opaque geometry beyond the walk limits participates
// in the sky probes, facade reflection and daylight. No image backplates.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {cos,sin,PI}=Math,V=T.Vector3,C=T.Color,up=new V(0,1,0)
export function context({ground,mat,mesh,instances,build,block,surfaceBox}){
 let seed=32965
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sets=new Map()
 function solid(g,m,col){
   if(g.index)g=g.toNonIndexed()
   let color=new C(col),a=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<a.length;i+=3)color.toArray(a,i)
   g.setAttribute('color',new T.BufferAttribute(a,3))
   if(!sets.has(m))sets.set(m,[])
   sets.get(m).push(g)
 }
 const pale=0xbfb5a4,umbra=0x574439,green=0x2a403a
 function house(x,z,yaw,w,d,h,body,tile){
   function item(g,k,c,X,Y,Z){solid(g.translate(X,Y,Z).rotateY(yaw).translate(x,0,z),k,c)}
   function box(X,Y,Z,W,H,D,c,m='plain',roll=0){
    item(surfaceBox(W,H,D,m==='plaster'?2:1).rotateZ(roll),m,c,X,Y,Z)
   }
   box(0,(h-.7)/2,0,w,h+.7,d,body,'plaster')
   const pitch=.34,angle=Math.atan(pitch),peak=h+w*pitch/2,L=(w/2+.43)/cos(angle)
   for(const j of [-1,1]){
    // Infill and shadow bands.
    const g=new T.Shape()
    g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(0,peak-h);g.lineTo(-w/2,0)
    item(new T.ShapeGeometry(g).rotateY(j<0?PI:0),'plain',body,0,h,j*d/2)
    box(j*w/2,h-.13,0,.2,.19,d+.5,umbra)
    box(j*L*cos(angle)*.5,peak-.5*L*sin(angle),0,L,.21,d+.84,tile,'plain',-j*angle)
    box(j*L*cos(angle)*.5,peak-.5*L*sin(angle)-.066,d/2+.422,L,.14,.042,pale,'plain',-j*angle)
    box(j*(w/2+.4),h-.22,0,.105,.17,d+.92,umbra)
    for(let i=0;i<Math.floor((d+.78)/.24);i++){
      const dark=new C(tile).multiplyScalar(.76+.52*r())
      item(new T.CylinderGeometry(.061,.065,L,5).rotateZ(PI/2-j*angle),'plain',dark,j*L*cos(angle)*.5,peak-.5*L*sin(angle)+.122,-d/2-.32+i*.24)
    }
    for(const y of h>4?[1.65,h-1.17]:[h-1.26]){
     const X=j*w*.284,Z=d/2+.06
     box(X,y,Z,1.47,1.44,.13,pale)
     box(X,y,Z+.073,1.32,1.28,.035,green)
     box(X,y,Z+.1,.06,1.31,.04,pale)
     box(X,y+.28,Z+.1,1.35,.047,.04,pale)
     box(X,y-.72,Z,1.62,.084,.32,umbra)
     box(j*(w/2+.025),y,1.1,.07,1.58,1.34,pale)
     box(j*(w/2+.085),y,1.1,.07,1.4,1.21,green)
     box(j*(w/2+.13),y,1.1,.034,1.4,.053,pale)
    }
    box(j*(w/2-.08),h/2-.2,d*.5+.07,.072,h+.28,.075,pale)
   }
   // Rear clerestories, lintel and an offset service run on the garden side.
   for(const j of [-1,1]){
    box(j*w*.24,h-1.12,-d/2-.047,1.59,1.13,.11,pale)
    box(j*w*.24,h-1.12,-d/2-.112,1.47,1.02,.036,0x334440)
    box(j*w*.24,h-1.12,-d/2-.141,.045,1.06,.034,pale)
    box(j*w*.24,h-.49,-d/2-.075,1.74,.12,.31,umbra)
    box(j*w*.24,h-1.72,-d/2-.075,1.74,.1,.26,pale)
    box(j*w*.412,h*.48,-d/2-.083,.061,h+.14,.078,umbra)
    box(j*L*cos(angle)*.5,peak-.5*L*sin(angle)-.066,-d/2-.422,L,.14,.042,pale,'plain',-j*angle)
   }
   for(let i=0;i<5;i++)box(0,h+.29+i*.072,-d/2-.025,.71,.04,.074,umbra)
   // Partial blinds break up the dark distant window rectangles.
   for(const j of [-1,1])for(let q=0;q<(j>0?5:9);q++)
    box(j*w*.284,h-.62-q*.061,d/2+.157,1.31,.049,.017,0x776e5d)
   box(0,peak+.11,0,.19,.21,d+.93,tile)
   box(-w*.3,peak-.04,-1,.92,2.14,.81,body,'plaster')
   box(-w*.3,peak+1,-1,1.08,.135,.98,umbra)
   for(let t of [-1,0,1])box(.29*t,h+.48-Math.abs(t)*.14,d/2+.02,.138,.2,.06,umbra)
 }
 house(9.95,-13.72,-.19,8.95,7.1,5.25,0xd0b39e,0x92492c)
 house(-7.85,-14.2,.21,8.13,7.4,3.85,0xe0d3b9,0x765446)
 house(-17.45,4,1.20,9.6,7.55,4.15,0xe6ceb4,0x96513a)
 house(18.6,5.43,-1.38,9.2,7,3.86,0xf2e4cd,0x69574d)
 house(4.25,21.28,3.24,10.4,6.3,4.4,0xc9b49b,0x984936)
 // Side service walk with saw cuts and hardware, separate from the garden paving.
 for(let j=0;j<9;j++){
   const matl=mat('travertine',[0xe6e5dc,0xe3dfd9,0xebeae0][j%3])
   const g=surfaceBox(1.19,.067,1.159,1.8,false,.005).translate(5.462,-.31,-5.16+1.17*j)
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+rShift(j),uv.getY(i)+j*.648)
   mesh(ground,g,matl,'Service walk '+j)
 }
 function rShift(j){return sin(26.44*j)}
 function stem(a,b,w,v,c){
   const axis=b.clone().sub(a)
   const g=new T.CylinderGeometry(v,w,axis.length(),8).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
   solid(g.translate(...a.clone().lerp(b,.5).toArray()),'plain',c)
 }
 const sprays=build(),palm=build()
 // Each pinnate frond is a curved rib and two rows of individual drooping leaflets.
 for(let i=0;i<27;i++){
   const a=i*2.39996,fall=i/26,len=1.42+r()*.76
   const at=(t,s=0,h=0)=>new V(cos(a)*len*t*(.36+sin(fall*2.87)*.72)+sin(a)*s,len*t*(1.25-1.1*fall-(.36+.64*fall)*t)+h,sin(a)*len*t*(.36+sin(fall*2.87)*.72)-cos(a)*s)
   const leaf=new C(0x8c9b47).lerp(new C(0x263f20),Math.min(.94,fall*.93+r()*.2))
   if(i>23)leaf.set(0x775333)
   for(let j=0;j<28;j++){
    let t=j/28,tt=(j+1)/28,c=leaf.clone().multiplyScalar(.65+r()*.67)
    const v=palm.add(at(t,-.018),leaf);palm.add(at(t,.018),leaf);palm.add(at(tt,.018),leaf);palm.add(at(tt,-.018),leaf);palm.quad(v,v+1,v+2,v+3)
    if(j<4)continue
    for(const sign of [-1,1]){
     const len=.058+.26*sin(PI*t)*(.55+.81*r()),b=palm.add(at(t),c)
     palm.add(at(t+.031),c);palm.add(at(t+.127,sign*len,-len*(.34+r())),c)
     palm.tri(b,b+1,b+2)
    }
   }
 }
 const palms=[]
 for(let [x,z,height,lean] of [[-2.85,-8.72,7.3,-.54],[10.53,-4.8,9,.39],[11.4,-3.96,6.81,.46],[-11.53,9,8.55,.9],[.48,16.86,7.37,-.68],[-10,-18,10.7,1.4]]){
  let old=new V(x,-.78,z)
  for(let j=1;j<=23;j++){
   const t=j/23,next=new V(x+lean*t*t,height*t,z+.13*sin(t*4))
   stem(old,next,.132+.057*(1-t),.121+.052*(1-t),new C(0x594639).multiplyScalar(.71+.5*r()))
   old=next
  }
  palms.push([old,r()*PI*2,.81+r()*.55])
 }
 const botanical=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})
 botanical.name='Backlot foliage'
 instances(ground,palm.done(),botanical,'Phoenix • arching fronds',palms,true)
 // Shared clusters with open contours and tinted leaf tips.
 for(let i=0;i<236;i++){
  const a=r()*2*PI,u=r()*2-1,l=Math.cbrt(r()),b=Math.sqrt(1-u*u)
  const p=new V(l*cos(a)*b,l*u*.82,l*sin(a)*b),c=new C().setScalar((.49+.61*r())*(.67+.28*p.y))
  for(let j=0;j<3;j++){
   const f=a+j*2.09,d=.087+r()*.193,w=.029+.031*r()
   const v=sprays.add(p,c)
   sprays.add(new V(p.x+cos(f)*d+sin(f)*w,p.y+.11,p.z+sin(f)*d-cos(f)*w),c.clone().multiplyScalar(1.25))
   sprays.add(new V(p.x+cos(f)*d-sin(f)*w,p.y+.13,p.z+sin(f)*d+cos(f)*w),c)
   sprays.tri(v,v+1,v+2)
  }
 }
 const masses=[]
 for(const [x,z,h,spread] of [[-10,2,5.7,2.1],[11,9,5.95,2.38],[-7.5,-7.87,7.64,2.72],[.27,-11.19,5.68,2.67],[6.5,-7.93,4.94,2.1],[-6.8,15.2,6.12,2.4],[9,15,6.6,2.3]]){
   const foot=new V(x,-.7,z),fork=new V(x+.38,h*.49,z+.3)
   stem(foot,fork,.26,.146,0x53452e)
   for(let j=0;j<17;j++){
    const a=j*2.4,len=spread*(.29+r()*.68),tip=new V(x+cos(a)*len,h-(len*.69+r()*1.98),z+sin(a)*len)
    stem(fork,tip,.09,.03,0x51402e)
    masses.push([tip,r()*PI,.72+r()*.975,new C(0x38532b).lerp(new C(0x95ae42),r()*.71)])
   }
 }
 instances(ground,sprays.done(),botanical,'California oaks • distant foliage',masses,true)
 // Terrace citrus. Rolled clay rims, planting mix, crooked trunk and fruit.
 function bowl(x,z,h,R,tone){
   const section=[[.01,0],[.65,0],[.65,.036],[.72,.046],[.985,.81],[1,.94],[.985,.99],[.942,1],[.9,.99],[.86,.84]]
   const ceramic=new T.LatheGeometry(section.map(([u,v])=>new T.Vector2(R*u,h*v)),40).translate(x,0,z)
   solid(ceramic,'plaster',tone)
   for(const f of [.82,.862,.906])solid(new T.TorusGeometry(R*.982,h*.006,5,40).rotateX(PI/2).translate(x,h*f,z),'plain',new C(tone).multiplyScalar(.87))
   solid(new T.CylinderGeometry(.866*R,.856*R,.02,32).translate(x,h*.84,z),'plain',0x352416)
   block(x,z,R*1.55,R*1.55)
   return new V(x,h*.85,z)
 }
 const buds=build(),olive=new C(0x637b2d)
 function blade(p,a,l,w,c,dy){
  const dir=new V(cos(a),0,sin(a)),cross=new V(-sin(a),0,cos(a))
  const pt=(f,s,y)=>p.clone().addScaledVector(dir,l*f).addScaledVector(cross,w*s).addScaledVector(up,dy*f+y)
  const b=buds.add(p,c.clone().multiplyScalar(.54))
  buds.add(pt(.42,1,w*.45),c);buds.add(pt(.45,0,w*.82),c);buds.add(pt(.51,-1,w*.26),c);buds.add(pt(1,0,0),c.clone().multiplyScalar(1.31))
  buds.tri(b,b+1,b+2);buds.tri(b+2,b+1,b+4);buds.tri(b,b+2,b+3);buds.tri(b+3,b+2,b+4)
 }
 const base=bowl(3.91,3.39,.475,.265,0xbc8062),fork=base.clone().add(new V(-.07,.46,.018))
 stem(base,fork,.032,.018,0x584330)
 for(let j=0;j<19;j++){
  const a=2.4*j,d=.13+r()*.23,p=fork.clone().add(new V(cos(a)*d,.02+r()*.55,sin(a)*d))
  stem(fork,p,.012,.003,0x655332)
  for(let k=0;k<32;k++){
   const t=a+2.4*k,q=p.clone().lerp(fork,r()*.48).add(new V(.089*cos(t),r()*.18,.089*sin(t)))
   blade(q,t,.073+r()*.059,.019+r()*.019,new C(0x1e4419).lerp(olive,r()),r()*.123-.07)
  }
  if(j%3===1)solid(new T.SphereGeometry(.046,10,8).scale(.91,1.21,.91).translate(p.x,p.y-.058,p.z),'plain',0xf4b224)
 }
 for(let [x,z,h,w,col] of [[3.29,3.66,.302,.204,0xf5e4ca],[3.73,3.96,.198,.148,0x51544e]]){
  const p=bowl(x,z,h,w,col)
  for(let j=0;j<64;j++){
   const t=(j+1)/64
   blade(p,2.4*j,w*t*(.81+r()*.45),.031,new C(0x4a7255).lerp(new C(0xb8b875),r()*.8),w*(1.79-1.67*t))
  }
 }
 mesh(ground,buds.done(),botanical,'Terrace • lemon and stonecrop')
 // Coiled rubber hose and hose bib outside the deck.
 for(let i=0;i<6;i++)solid(new T.TorusGeometry(.226+.012*sin(i),.013,7,48).rotateX(PI/2).translate(4.85+.022*cos(i),-.26+.024*i,1.65+.031*sin(i)),'plain',0x28322d)
 stem(new V(4.48,.24,1.65),new V(4.79,.24,1.65),.024,.021,0x90632f)
 stem(new V(4.762,.24,1.65),new V(4.762,.322,1.65),.012,.012,0x90632f)
 solid(new T.TorusGeometry(.049,.009,7,22).rotateX(PI/2).translate(4.762,.32,1.65),'plain',0x92362b)
 const tube=new T.CatmullRomCurve3([new V(4.79,.24,1.65),new V(4.9,.177,1.65),new V(4.95,-.096,1.84),new V(4.86,-.13,1.89)])
 solid(new T.TubeGeometry(tube,24,.014,7,false),'plain',0x28322d)
 block(4.85,1.65,.41,.44)
 for(let [k,items] of sets){
   const m=k==='plain'?new T.MeshStandardMaterial({roughness:.81}):mat(k).clone()
   m.vertexColors=true
   mesh(ground,mergeGeometries(items),m,'Residential context • '+k,true)
 }
}
