// Meridian sewn panels. Coordinates and UV charts measured in metres.
// Every seam follows the deformed cutting pattern used by its adjacent panels.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI,exp,abs,sqrt}=Math,V=T.Vector3
const bell=(x,s)=>exp(-(x*x)/(s*s))
const ease=t=>.5-.5*cos(PI*t)
const ripple=(d,w)=>bell(d,w*2.2)-1.75*bell(d,w)

export function tailor(group,{wool,cord,coffee}){
 function sew(name,g,m){
  const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;group.add(o)
 }
 function chart(name,m,n,h,width,height,fn,flip=false){
  const pos=[],uv=[],idx=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   const p=fn(i/n,j/h)
   pos.push(...p.toArray());uv.push(width*i/n,height*j/h)
   if(!i||!j)continue
   const d=j*(n+1)+i,b=d-n-1,a=b-1,c=d-1
   if(flip)idx.push(a,d,b,a,c,d);else idx.push(a,b,d,a,d,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  sew(name,g,m)
 }
 function welt(name,points,m,r=.0037){
  const path=new T.CatmullRomCurve3(points,true)
  path.arcLengthDivisions=points.length*4
  const g=new T.TubeGeometry(path,points.length*2,r,7,true)
  const t=g.attributes.uv
  for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*path.getLength(),t.getY(i)*2*PI*r)
  sew(name,g,m)
 }
 for(const side of [-1,1]){
  const lhs=side<0,tag=lhs?'Port':'Starboard'
  // Clockwise in plan, starting from the rear left of each seat.
  const N=88,H=56
  const loop=[]
  for(let i=0;i<N;i++)loop.push([i/N,0])
  for(let i=0;i<H;i++)loop.push([1,i/H])
  for(let i=0;i<N;i++)loop.push([1-i/N,1])
  for(let i=0;i<H;i++)loop.push([0,1-i/H])
  function seat(a,b,t){
   const u=2*a-1,v=2*b-1
   const corner=v<0&&side*u>0?.15:.048
   const x=.701*side+u*(.697-corner*v**12+.002*sin(7*v+side)*(1-u*u))
   const z=.08+v*(.459-corner*u**16)
   const puff=sqrt((1-u*u)*(1-v*v))
   const gather=.0014*(sin(39*u+3*sin(11*u+side)-.7*t)+.45*sin(67*u+1.5*t))*v**10*
    (bell(u-side*.67,.15)+.65*bell(u+.32*side,.092)+.46*bell(u+.84*side,.13))
   const roll=sin(PI*t),weight=bell(u+.18*side,.45)*bell(v+.23,.45)
   const y=.241+.161*t+(t?(.05*puff**.68+.011*puff-.01*weight*puff+gather*puff)*t:-.021*Math.min(1,puff*3))+.002*sin(6*u+v)*t
   return new V(x+.0025*u*roll,y,z+v*(roll*(.008+gather)+.004*(1-t)))
  }
  for(const t of [0,1]){
   chart(tag+(t?' crown':' underside'),wool,N,H,1.4,.92,(a,b)=>seat(a,b,t),!!t)
   welt(tag+' double welt '+t,loop.map(([a,b])=>seat(a,b,t)),cord)
  }
  chart(tag+' boxing',wool,loop.length,10,4.49,.161,(s,t)=>{
   const [a,b]=loop[Math.round(s*loop.length)%loop.length]
   return seat(a,b,t)
  },true)
  // Pressure vectors radiate from the roll on port and a low pinch on starboard.
  function pillow(a,b,s){
   const u=2*a-1,v=2*b-1
   const x=side*.671+u*(.674-.036*v**8)-.016*side*b
   const rise=lhs?.385:.406
   const sag=(lhs?.032:.017)*(1-u*u)+.008*sin(6*u+side)
   const y=.413+rise*b-v*.022*u**12-sag*b*b+.01*side*u
   const volume=((1-u*u)*(1-v*v))**.43
   let fold=0
   if(lhs){
    const d=b-.70+.64*a+.071*sin(3.4*a)+.021*sin(8.1*a)
    fold=.016*ripple(d,.083)*bell(a-.31,.39)
         +.012*ripple(d+.144+.08*a,.049)*bell(a-.17,.245)
         +.009*ripple(d-.19+.045*sin(11*a),.07)*bell(a-.58,.22)
         +.018*ripple(b-.136+.61*(1-a),.052)*bell(a-.93,.13)
         -.006*bell(a-.14,.09)*bell(b-.6,.185)
   }else{
    const d=b-.12
    fold=.016*ripple(d-1.15*(a-.375)+.04*sin(16*a),.082)*bell(a-.422,.123)
        +.013*ripple(d+1.04*(a-.32)-.028*cos(11*a),.065)*bell(a-.28,.119)
        +.008*ripple(d-.69*(a-.73),.037)*bell(a-.81,.139)
        +.006*ripple(d+.178-.84*(a-.52),.065)*bell(a-.62,.097)
   }
   const crease=.009*(cos(48*u+v*4+sin(9*u))+.65*sin(73*u-v*3))*
     (v**6*(.3+.7*bell(u-side*.27,.19))+.36*bell(u+side*.72,.16)*bell(v+.73,.22))+
     .009*sin(42*v+u*side*7)*u**10
   const z=-.239-.135*b+.146*(side*u>0?u**6:0)+
      volume*(s>0?.177+fold+crease+.01*sin(9*a+4*b):-.13)
   return new V(x,y,z)
  }
  for(const s of [-1,1]){
   chart(tag+(s>0?' pressure folds':' reverse'),wool,N,H,1.37,.441,(a,b)=>pillow(a,b,s),s<0)
  }
  welt(tag+' pillow knife edge',loop.map(([a,b])=>pillow(a,b,1)),cord,.003)
 }
 // Soft roll with separately cut compressed end faces and paired piping.
 function roll(a,t,r){
  const k=2*PI*a
  return new V(-1.26+r*cos(k),.536+r*sin(k)*.944-.007*sin(PI*t),-.143+.635*t)
 }
 chart('Espresso bolster',coffee,80,36,.676,.635,(a,t)=>roll(a,t,.104+.005*sin(PI*t)+.0016*cos(10*PI*a+7*t)*sin(PI*t)))
 const braid=coffee.clone();braid.name='Chestnut braid';braid.color.set(0x966044)
 // A curved saddle stitch crosses the end piping and bites into the face.
 const threads=[]
 for(let i=0;i<48;i++){
  const path=new T.CatmullRomCurve3([[.094,-.003],[.099,.003],[.104,.005],[.108,.003],[.108,-.002],[.103,-.006]].map(([r,d],j)=>{
   const p=roll((i+.047*j)/48,1,r);p.z+=d;return p
  }))
  const g=new T.TubeGeometry(path,9,.00088,6,false),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*path.getLength(),uv.getY(j)*.0055)
  threads.push(g)
 }
 sew('Saddle stitches',mergeGeometries(threads),cord)
 for(const t of [0,1]){
  const rim=Array.from({length:80},(_,i)=>roll(i/80,t,.104))
  welt('Lumbar ring '+t,rim,braid,.004)
  const pos=[],uv=[],idx=[]
  const center=roll(0,t,0);center.z+=.004*(2*t-1)
  for(const p of [center,...rim]){
   pos.push(...p.toArray());uv.push(p.x-center.x,p.y-center.y)
  }
  for(let i=0;i<80;i++){
   const a=i+1,b=(i+1)%80+1
   if(t)idx.push(0,a,b);else idx.push(0,b,a)
  }
  const g=new T.BufferGeometry()
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals();sew('Espresso end '+t,g,coffee)
 }
}
