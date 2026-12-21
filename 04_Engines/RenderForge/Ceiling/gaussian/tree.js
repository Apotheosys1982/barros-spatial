// Exterior orchard. A calibrated template is shared by the capture compiler and the high-detail control.
import * as T from 'three'
const {PI,sin,cos,sqrt}=Math
const rng=(s)=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
export function crown(fringe=false){
 const u=rng(402009),pos=[],rgb=[],index=[]
 function p(x,y,z,c){pos.push(x,y,z);rgb.push(...c.toArray());return pos.length/3-1}
 const bark=new T.Color(0x695441)
 function limb(a,b,r){
  let n=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  let t=n.clone().cross(new T.Vector3(0,0,1)).normalize(),v=n.clone().cross(t)
  for(let j=0;j<=5;j++){
   let w=t.clone().multiplyScalar(r*Math.cos(j*2*PI/5)).addScaledVector(v,r*Math.sin(j*2*PI/5))
   let i=p(a[0]+w.x,a[1]+w.y,a[2]+w.z,bark)
   p(b[0]+w.x*.45,b[1]+w.y*.45,b[2]+w.z*.45,bark)
   if(j) index.push(i-2,i-1,i,i,i-1,i+1)
  }
 }
 limb([0,0,0],[.015,.65,.03],.054)
 for(let j=0;j<52;j++){
  const a=j*2.399963,t=(j+.5)/52,rad=(.33+.47*u())*Math.pow(1-t,.25)
  const bx=rad*cos(a),bz=rad*sin(a),by=.78+.77*t+.32*u()+.081*sin(a*2.)
  limb([.015,.64,.03],[bx,by,bz],.026)
  const green=new T.Color(0x4b562a).lerp(new T.Color(0xb5ae6f),.56*t+.26*u())
  for(let k=0;k<9;k++){
   const phi=k*2.4+u(),r=.068+.18*u()
   const x=bx+cos(phi)*r,y=by+.21*u()-.052,z=bz+sin(phi)*r
   limb([bx,by,bz],[x,y,z],.006)
   const hue=green.clone().multiplyScalar(.44+.96*u())
   const D=.10+.06*u()
   // Narrow lanceolate blades on several overlapping sprays. In hybrid
   // presentation a sparse fraction remains explicit in silhouette.
   for(let i=0;i<19;i++){
    const f=i*2.4+u(),vx=cos(f),vz=sin(f),w=.012+.026*u(),L=D*(.54+1.05*u()),dy=D*(1.64*u()-.33)
    const gain=.61+.89*u()
    if(fringe&&i%6!==0)continue
    const o=p(x,y,z,hue.clone().multiplyScalar(.53)),c=hue.clone().multiplyScalar(gain)
    p(x+vx*L*.54+vz*w,y+.66*dy,z+vz*L*.54-vx*w,c)
    p(x+vx*L,y+dy,z+vz*L,c)
    p(x+vx*L*.44-vz*w,y+.61*dy,z+vz*L*.44+vx*w,c)
    index.push(o,o+1,o+2,o+2,o+3,o)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g
}
export function orchard(){
 const u=rng(888452),list=[]
 // Fenced chaparral, behind the walking boundary. All crowns have a grounded trunk.
 for(let s of [-1,1])for(let side of [0,1])for(let i=0;i<8;i++){
  const q=(i-3.5)*2.94+u()-.5,d=11.75+u()*2.2
  let x=side?d*s:q,z=side?q+3.5:3.5+s*d
  const size=(1.0+1.13*u())*(side||s>0?1:1.14),h=size*(.88+.58*u())
  const rotation=u()*Math.PI*2
  list.push({x,y:-.58,z,size,h,rotation,tint:new T.Color(0x8d9a78).lerp(new T.Color(0xffebb0),u())})
 }
 return list
}
