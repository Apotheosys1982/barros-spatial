import * as T from 'three'
const tau=2*Math.PI,rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
import url from '../references/fir.webp'
// Two tiers of trees. Bent sprays share a cutout atlas and retain their trunk proxy.
async function sprays(){
 const batches=[]
 const tex=await new T.TextureLoader().loadAsync(url)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 for(const near of [true,false]){
 const rows=near?20:12,arms=near?11:8
 const r=rng(5042),pos=[],uv=[],color=[],idx=[]
 for(let ring=0;ring<rows;ring++){
 const h=.106+.88*ring/rows,radius=.218*(1-ring/(rows+2))
 for(let j=0;j<arms;j++){
 const phi=j*tau/arms+ring*2.13+r()*.26,d=radius*(.67+.48*r()),roll=.5-r(),sag=.19+r()*.51
 const base=pos.length/3,y=h+r()*.038
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){
 const u=i/3,v=k-1,w=v*d*.48,x=u*d
 const l=(.57+u*.47+.23*r())*(.66+h*.35)
 color.push(.92*l,.96*l,l)
 pos.push(Math.sin(phi)*x+Math.cos(phi)*w,y-x*sag-w*roll-Math.abs(w)*.46+.16*d*u**5,Math.cos(phi)*x-Math.sin(phi)*w)
 uv.push(u,k*.5)
 const a=base+i*3+k
 if(k*i)idx.push(a-4,a-1,a,a-4,a,a-3)
 }
 }
 }
 const g=new T.BufferGeometry()
 for(const [k,arr,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(k,new T.Float32BufferAttribute(arr,n))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:tex,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide})
 batches.push(new T.InstancedMesh(g,mat,160))
 }
 return batches
}
import day from '../references/daylight.jpg'
import rockURL from '../references/mineral.webp'
// Metres below the start. Subtract the tangent for a stable local snow plane at the bindings.
const {sin,cos,abs,max,min}=Math
const curve=s=>1.34*sin(s*.047)+.28*sin(s*.098)+.17*sin(s*.139)
export const slope=s=>-.221+.06298*cos(s*.047)+.02744*cos(s*.098)+.02363*cos(s*.139)
export function level(q,d){
 const fall=curve(q.s+d)-curve(q.s)-(slope(q.s)+.221)*d
 return fall*min(1,max(0,(abs(d)-1)*.28))-.0026*max(0,d-24)**2
}
const bank=(x,s)=>min(12,max(0,abs(x)-13.7))*(.26+.09*sin(.083*s+x*.1)+.046*sin(x*.72+s*.26)+.019*cos(s*.63-x*.53))
const seed=(n,k)=>rng(Math.imul(n,1168771)+k*19729+297427)
export async function timberline(scene,snow){
 const shade=Array.from({length:16},()=>new T.Vector3())
 snow.material.uniforms.crown={value:shade}
 const trees=await sprays(),rock=await new T.TextureLoader().loadAsync(rockURL)
 rock.colorSpace=T.SRGBColorSpace
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.004,.022,.94,7),new T.MeshLambertMaterial({color:0x4b3727}),256)
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:0x857e79,map:rock}),200)
 const cap=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xeaf5ff}),200)
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.037,.045,1.6,8),new T.MeshLambertMaterial({color:0xff4a00}),60)
 const tape=new T.InstancedMesh(new T.CylinderGeometry(.04,.04,.24,8),new T.MeshLambertMaterial({color:0xffffff}),60)
 const all=[...trees,trunk,rocks,cap,poles,tape]
 for(const mesh of all){mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)}
 const image=await new T.TextureLoader().loadAsync(day)
 image.colorSpace=T.SRGBColorSpace
 const pano=new T.Mesh(new T.SphereGeometry(240,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{day:{value:image},grade:{value:0}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray; uniform sampler2D day;uniform float grade;
  void main(){
    vec3 v=normalize(ray);
    float az=atan(v.x,-v.z);
    vec2 uv=vec2(.53+az*.412,.543+asin(v.y)*1.82+grade*.14);
    vec3 c=texture2D(day,clamp(uv,0.,1.)).rgb;
    gl_FragColor=vec4(mix(c*(.57+.78*c),vec3(dot(c,vec3(.21,.72,.07))),.16)+vec3(.023,.026,.035),1.);
  }`}))
 scene.add(pano);pano.renderOrder=-5
 const grid=new T.PlaneGeometry(144,152,112,152).rotateX(-Math.PI/2).translate(0,0,-58)
 snow.geometry.dispose();snow.geometry=grid;snow.rotation.x=0;snow.frustumCulled=false
 const pos=grid.attributes.position,mat=new T.Matrix4(),size=new T.Vector3()
 function put(o,x,y,z,a,h,b,r){
  if(o.count>=o.instanceMatrix.count)return
  o.setMatrixAt(o.count++,mat.makeRotationY(r).scale(size.set(a,h,b)).setPosition(x,y,z))
 }
 function render(q,cam,inspect){
  pano.visible=!inspect;pano.position.copy(cam.position)
  pano.material.uniforms.grade.value=slope(q.s)+.221
  scene.fog=inspect?null:fog
  for(const m of all){m.visible=!inspect;m.count=0}
  for(let j=0;j<=152;j++){
   const d=134-j,y=level(q,d)
   for(let i=0;i<=112;i++){
    const k=j*113+i
    pos.setY(k,inspect?0:y+bank(q.x+pos.getX(k),q.s+d))
   }
  }
  pos.needsUpdate=true
  for(const v of shade)v.set(120,200,0)
  let slot=0
  if(inspect)return
  // World keyed stands are recycled behind the camera. Leave a lake overlook between woods.
  for(let n=Math.floor(q.s/5)-2;n<=q.s/5+22;n++)for(const side of [-1,1]){
   const r=seed(n,side),s=5*n+4*r(),d=s-q.s,z=-d
   const reveal=.5+.5*cos(.033*s-.1)
   const x=side*(15.8+r()*4+reveal**4*5)
   const h=(6+10*r())*(1-.3*reveal),a=r()*tau
   const y=level(q,d)+bank(x,s)-.33
   if(d<98&&r()>.09){
    if(slot<16&&d<30)shade[slot++].set(x,s,h)
    const close=abs(x)<23
    put(trees[close?0:1],x-q.x,y,z,h,h,h,a)
    put(trunk,x-q.x,y+h*.45,z,h,h,h,a)
   }
   const x2=side*(26+15*r()),h2=9*r()+6
   put(trees[1],x2-q.x,level(q,d)+bank(x2,s)-.65,z,h2,h2,h2,a+2)
   const b=side*(15.5+r()*9),k=.45+1.1*r(),Y=level(q,d)+bank(b,s)-k*.46
   put(rocks,b-q.x,Y,z,k,k*.92,k*1.34,a)
   put(cap,b-q.x,Y+k*.49,z,k*.95,k*.56,k*1.21,a)
   if(n%4===0){
    const y0=level(q,5*n-q.s)
    put(poles,side*13.8-q.x,y0+.73,q.s-5*n,1,1,1,0)
    put(tape,side*13.8-q.x,y0+1.25,q.s-5*n,1,1,1,0)
   }
  }
  for(const o of all)o.instanceMatrix.needsUpdate=true
 }
 const fog=new T.FogExp2(0xbdd8f2,.0074)
 return {render,dispose:()=>image.dispose()}
}
