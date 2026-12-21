// Ascendant · Meridian crown. Coordinates in metres, +Z looks down the hall.
// The stationary stone drum carries the track. All skin and lip hardware turns
// with the native yaw carriage. The top and slot are open, including the liner.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finishInk,recipes} from './surface.js'

export function crown(scene,yaw){
 const {PI:pi,sin,cos,asin,sqrt}=Math,tau=2*pi
 const gold=finishInk('bronze'),brass=finishInk('bronze',0xc88e60),
       petrol=finishInk('panel',0x367587),bays=finishInk('panel',0x254960),
       stone=finishInk('stone'),shell=finishInk('metal'),brushed=finishInk('panel',0x8597a9),
       collar=finishInk('ornament'),burnish=finishInk('inlay'),
       amber=new T.MeshBasicMaterial({color:0xffb46a})
 const groups=new Map()
 function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   if(!g.index){const ids=[];for(let i=0;i<g.attributes.position.count;i++)ids.push(i);g.setIndex(ids)}
   if(rx||ry||rz||x||y||z)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
   const span=recipes[m.userData.ink]?.[0]
   if(span){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2/span,uv.getY(i)*2/span)
   }
   if(!groups.has(m))groups.set(m,[])
   groups.get(m).push(g)
 }
 function flush(parent,prefix){
   for(const [m,list] of groups){
     const g=mergeGeometries(list)
     const mesh=new T.Mesh(g,m)
     mesh.castShadow=mesh.receiveShadow=!!m.isMeshStandardMaterial
     mesh.name=prefix+' · '+(m.name||m.type)
     parent.add(mesh)
     for(const part of list)part.dispose()
   }
   groups.clear()
 }
 function patch(m,nu,nv,point,U,V,flip=false){
   const pos=[],uv=[],ids=[],g=new T.BufferGeometry()
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     pos.push(...point(i/nu,j/nv));uv.push(i/nu*U,j/nv*V)
     if(i<nu&&j<nv){
       const a=j*(nu+1)+i,b=a+1,c=b+nu,d=c+1
       if(flip)ids.push(a,c,b,c,d,b)
       else ids.push(a,b,c,c,b,d)
     }
   }
   g.setIndex(ids)
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   add(m,g)
 }
 function band(m,y0,y1,r0,r1,start=0,end=tau,n=160){
   // Radial profile with machined top and bottom returns.
   const radii=[r1,r1,r0,r0,r1],heights=[y0,y1,y1,y0,y0]
   for(let j=0;j<4;j++){
     const h=heights[j+1]-heights[j],w=radii[j+1]-radii[j]
     patch(m,n,1,(u,v)=>{
       const a=start+(end-start)*u,r=radii[j]+w*v
       return [sin(a)*r,heights[j]+h*v,cos(a)*r]
     },(end-start)*r1/2,Math.abs(h+w)/2)
   }
   if(end-start<tau)for(const a of [start,end])patch(m,1,1,(u,v)=>{
     const r=r0+u*(r1-r0)
     return [r*sin(a),y0+v*(y1-y0),r*cos(a)]
   },(r1-r0)/2,(y1-y0)/2,a===end)
 }
 function billet(m,a,r,y,w,h,d,x=0){
   const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv
   for(let i=0;i<24;i++)u.setXY(i,u.getX(i)*(i<8?d:w)/2,u.getY(i)*(i>=8&&i<16?d:h)/2)
   add(m,g,r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a),0,a)
 }
 function pin(m,a,r,y,b,d,n=12,x=0){
   add(m,new T.CylinderGeometry(b,b,d,n),r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a),pi/2,a)
 }
 function ray(m,a,r,y,l,w,d,angle,offset){
   const side=sin(angle)*offset
   add(m,new T.BoxGeometry(w,l,d),sin(a)*r+side*cos(a),y+cos(angle)*offset,cos(a)*r-side*sin(a),0,a,-angle)
 }
 function star(a,r,y){
   pin(brass,a,r,y,.137,.073,40)
   add(gold,new T.SphereGeometry(.108,20,12),sin(a)*(r+.041),y,cos(a)*(r+.041))
   for(let j=0;j<20;j++)ray(gold,a,r,y,j%2?.21:.345,.028,.042,j*tau/20,j%2?.24:.303)
 }
 const fixed=new T.Group();fixed.name='Ascendant • sidereal drum';scene.add(fixed)
 const door=asin(2.1/8),A=2*door
 band(shell,-.28,4.56,7.98,8.054,door,tau-door)
 band(stone,-.30,.105,8.034,8.198,door,tau-door)
 band(gold,.105,.164,8.023,8.214,door,tau-door)
 // Radial bays. Opaque spandrel panels covers ventilation and service voids
 // behind the research chamber baffles. Joint cuts disclose the backing liner.
 const step=(tau-A)/40
 for(let i=0;i<40;i++){
   const a=door+(i+.5)*step
   const p=a-step*.5+.001,q=a+step*.5-.001
   if(i%2===1 && Math.abs(a-pi)>.26 && Math.abs(a-pi)<2.53){
     band(bays,.164,4.055,8.035,8.098,p,q,6)
     for(const k of [-1,1]){
       billet(gold,a+k*.067,8.13,2.107,.049,3.886,.13)
       billet(brass,a+k*.045,8.11,2.107,.018,3.886,.052)
     }
     for(const y of [.24,.959,3.49,3.951])billet(gold,a,8.128,y,1.068,.033,.066)
     billet(amber,a,8.117,3.91,.692,.019,.038)
   }else for(let k=0;k<4;k++)band(stone,.164+k*.973,1.127+k*.973,8.034,8.155,p,q,6)
   billet(brass,p-.001,8.131,2.1,.024,3.88,.074)
 }
 band(brass,4.045,4.11,7.979,8.179)
 band(collar,4.11,4.418,7.984,8.159)
 band(gold,4.418,4.483,7.982,8.204)
 band(shell,4.483,4.846,7.961,8.093)
 band(gold,4.574,4.631,8.076,8.26)
 // Stepped stone and five fluted organ pipes mirror the fall of the crest.
 for(const side of [-1,1])for(const foot of [1.021,2.278]){
   const a=pi+foot*side
   billet(stone,a,8.448,-.108,2.126,.384,1.358)
   billet(brass,a,8.475,.116,2.014,.064,1.259)
   billet(stone,a,8.425,2.112,1.873,3.93,.91)
   billet(stone,a,8.671,4.302,1.818,.45,.535)
   for(let i=0;i<5;i++){
     const x=.348*(i-2)*side,high=6.085-i*.333,low=1.986-i*.313
     billet(stone,a,8.58,(high+4.12)/2,.347,high-4.12,.469,x)
     for(const [lo,hi,r] of [[4.527,high+.158,8.813],[.148,low,8.896]]){
       const px=sin(a)*r+cos(a)*x,pz=cos(a)*r-sin(a)*x
       add(gold,new T.CylinderGeometry(.148,.148,hi-lo,20),px,(hi+lo)*.5,pz)
       for(const y of [hi-.035,lo+.028])add(brass,new T.CylinderGeometry(.157,.157,.045,20),px,y,pz)
       add(shell,new T.CylinderGeometry(.113,.113,.009,20),px,hi,pz)
     }
   }
   for(const y of [2.24,3.686])billet(brass,a,8.88,y,1.844,.011,.012)
   star(a,8.899,2.99)
 }
 // Cast rete and vernier. A continuous stepped boss connects the hands.
 const y0=2.095
 pin(shell,pi,8.202,y0,1.911,.304,112)
 pin(burnish,pi,8.36,y0,1.817,.018,112)
 for(const [r,b] of [[1.89,.056],[1.747,.023],[1.522,.043],[1.42,.012],[1.04,.019],[.711,.026],[.345,.044]]){
   add(gold,new T.TorusGeometry(r,b,8,112),0,y0,-8.38)
 }
 for(let j=0;j<96;j++){
   const a=j*tau/96
   ray(j%4?brass:gold,pi,8.39,y0,j%4?.108:.239,j%4?.019:.038,.037,a,1.688)
   if(j%4===0)ray(gold,pi,8.393,y0,1.166,.025,.035,a,.921)
   if(j%24===0)ray(gold,pi,8.448,y0,1.684,.071,.087,a,1.003)
 }
 for(let j=0;j<2;j++){
   const a=.788+j*.147
   ray(brass,pi,8.449+j*.049,y0,2.461,.046,.052,a,.727)
   ray(gold,pi,8.472+j*.049,y0,.235,.112,.064,a,1.782)
 }
 pin(gold,pi,8.49,y0,.289,.302,64)
 add(gold,new T.SphereGeometry(.235,36,18),0,y0,-8.635)
 // Roller axes radial, crowns in contact with the underside of the moving shoe.
 for(let i=0;i<72;i++){
   const a=i*tau/72
   pin(brass,a,8.159,4.737,.106,.185,20)
   pin(gold,a,8.256,4.737,.069,.032)
   pin(shell,a,8.276,4.737,.036,.018,6)
 }
 flush(fixed,'Drum')
 band(brass,4.843,4.988,7.69,8.202)
 band(gold,4.902,4.945,8.193,8.235)
 for(let i=0;i<144;i++){
   const a=i*tau/144
   pin(gold,a,8.202,4.874,.02,.017,8)
   if(!(i%4))billet(shell,a,8.214,4.871,.025,.006,.004)
 }
 // Use a shrinking azimuth interval on every parallel. A constant angle cut
 // would taper toward the zenith and obstruct the instrument's upper range.
 const R=8,Y=4.976,h=1.268,W=1.52,gores=24
 const half=t=>pi-asin(W/(R*cos(t)))
 function skin(u,t,r){
   const a=(u*2-1)*half(t)
   return [r*cos(t)*sin(a),Y+r*sin(t),r*cos(t)*cos(a)]
 }
 function sheet(m,n,k,l,q,b,e,r,reverse=false){
   patch(m,n,k,(u,v)=>skin(l+(q-l)*u,b+(e-b)*v,r),
       (q-l)*half((b+e)/2)*cos((b+e)/2)*r,(e-b)*r*.5,reverse)
 }
 // A continuous aluminium liner, radial folded edges and weather-sealed outside.
 sheet(brushed,144,60,0,1,0,h,7.789,true)
 sheet(petrol,144,60,0,1,0,h,R)
 patch(brass,144,1,(u,v)=>skin(u,h,8-.211*v),5,.106)
 for(const side of [0,1]){
   patch(gold,1,60,(u,v)=>skin(side,h*v,7.789+u*.211),.106,5.1,side===1)
 }
 function strip(m,u,width,r,base){
   const du=t=>width/(4*half(t)*R*cos(t))
   patch(m,1,60,(s,v)=>skin(u+(s*2-1)*du(v*h),v*h,r),width/2,5.1,r<base)
   for(const side of [-1,1])patch(m,1,60,(s,v)=>skin(u+side*du(v*h),v*h,base+s*(r-base)),Math.abs(base-r)/2,5.1,(r>base)===(side>0))
 }
 for(let i=1;i<gores;i++){
   const u=i/gores
   strip(shell,u,.113,8.018,7.979)
   strip(gold,u,.055,8.049,8.016)
   strip(brass,u,.077,7.732,7.799)
   if(i%3===0){
     strip(brushed,u,.112,7.472,7.523)
     for(let j=0;j<16;j++){
       const p=new T.Vector3(...skin(u,h*j/16,j%2?7.5:7.758)),q=new T.Vector3(...skin(u,h*(j+1)/16,j%2?7.758:7.5))
       const mid=p.clone().lerp(q,.5)
       const g=new T.CylinderGeometry(.028,.028,p.distanceTo(q),7)
       g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize()))
       add(gold,g,...mid.toArray())
     }
   }
 }
 for(let i=1;i<=6;i++){
   const t=i*h/7
   sheet(shell,144,1,0,1,t-.0012,t+.0012,8.007)
   sheet(shell,144,1,0,1,t-.004,t+.004,7.777,true)
 }
 // Offset apertural rails. The rail follows its small circle rather than
 // crossing the open slot. Rounded fasteners have aligned screwdriver cuts.
 for(const k of [-1,1]){
   const lip=(x,t,r)=>{
     const a=asin(R*sin(t)/sqrt(R*R-W*W)),b=sqrt(r*r-x*x)
     return [k*x,Y+b*sin(a),-b*cos(a)]
   }
   function jamb(m,x0,x1,r0,r1){
     patch(m,5,60,(u,v)=>lip(x0+u*(x1-x0),v*h,r1),(x1-x0)/2,5.1,k>0)
     patch(m,5,60,(u,v)=>lip(x0+u*(x1-x0),v*h,r0),(x1-x0)/2,5.1,k<0)
     for(const t of [0,h])patch(m,5,1,(u,v)=>lip(x0+u*(x1-x0),t,r0+v*(r1-r0)),(x1-x0)/2,(r1-r0)/2,(k>0)===(t===0))
     for(const x of [x0,x1])patch(m,1,60,(u,v)=>lip(x,v*h,r0+u*(r1-r0)),(r1-r0)/2,5.1,(x===x0)===(k>0))
   }
   // A machined stop keys the rail end into the return at the oculus.
   const stop=lip(1.598,h,8.018)
   add(brass,new T.BoxGeometry(.266,.337,.292),...stop,-.218)
   add(gold,new T.CylinderGeometry(.052,.052,.026,8),stop[0],stop[1]+.172,stop[2]-.04,-.218)
   jamb(shell,1.498,2.168,7.892,8.061)
   jamb(brass,1.504,2.118,8.058,8.119)
   jamb(gold,1.485,1.577,8.11,8.157)
   jamb(gold,1.965,2.108,8.11,8.152)
   for(let i=0;i<22;i++){
     const t=h*(i+.5)/22,p=lip(2.036,t,8.153)
     const n=new T.Vector3(p[0],p[1]-Y,p[2]).normalize()
     const f=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n)
     add(shell,new T.CylinderGeometry(.045,.045,.011,16).applyQuaternion(f),...p)
     add(gold,new T.CylinderGeometry(.036,.04,.019,16).applyQuaternion(f),...p)
     n.multiplyScalar(.011)
     add(shell,new T.BoxGeometry(.061,.004,.008).applyQuaternion(f),p[0]+n.x,p[1]+n.y,p[2]+n.z)
     if(i%2===0)patch(shell,4,1,(u,v)=>lip(1.577+u*.388,t-.0008+.0016*v,8.123),.193,.006,k>0)
   }
 }
 // Zenith curb returns around the oculus but never bridges the throat.
 const angle=half(h)
 for(const [a,b,r0,r1,m] of [
   [12.448,12.741,2.265,2.408,brass],[12.669,12.774,2.236,2.47,gold],
   [12.494,12.517,2.238,2.278,amber],[12.578,12.606,2.397,2.442,gold]
 ])band(m,a,b,r0,r1,-angle,angle,106)
 for(const [t,w] of [[.037,.012],[.105,.0065]]){
   sheet(gold,144,1,0,1,t-w,t+w,8.067)
   for(const e of [t-w,t+w])patch(gold,144,1,(u,v)=>skin(u,e,7.98+v*.087),24,.043,e>t)
 }
 flush(yaw,'Crown')
}
