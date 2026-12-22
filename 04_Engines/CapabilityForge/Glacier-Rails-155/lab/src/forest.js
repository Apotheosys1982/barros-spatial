import {glacierRails} from './glacier-rails.js'
import {rift,fade,rampFactor,rise} from './crown.js'
import {snowContact} from './contact.js'
import * as T from 'three'
const tau=2*Math.PI,rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
import url from '../references/fir.webp'
// Two tiers of trees. Bent sprays share a cutout atlas and retain their trunk proxy.
async function sprays(){
 const batches=[]
 const tex=await new T.TextureLoader().loadAsync(url)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 for(const near of [true,false]){
 const rows=near?18:10,arms=near?11:7
 const r=rng(5042),pos=[],uv=[],color=[],idx=[]
 for(let ring=0;ring<rows;ring++){
 const h=.106+.88*ring/rows,radius=.222*(1-ring/(rows+2))
 for(let j=0;j<arms;j++){
 const phi=j*tau/arms+ring*2.13+r()*.26,d=radius*(.67+.48*r()),roll=.5-r(),sag=.19+r()*.51
 const base=pos.length/3,y=h+r()*.038
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){
 const u=i/3,v=k-1,w=v*d*.53,x=u*d
 const l=(.57+u*.47+.23*r())*(.66+h*.35)
 color.push(1.08*l,1.12*l,1.16*l)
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
 batches.push(new T.InstancedMesh(g,mat,330))
 }
 return batches
}
import day from '../references/daylight.jpg'
import rockURL from '../references/mineral.webp'
import {fissure} from './air.js'
import {bankRise,bankGain,center,pitch,bearing,renderedY as snowY,density,shelf,blend} from './route.js'
import {destination} from './destination.js'
const {sin,cos,abs,max,min}=Math
const seed=(n,k)=>rng(Math.imul(n,1168771)+k*19729+297427)
export async function timberline(scene,snow){
 const world=new T.Group()
 scene.add(world);world.add(snow)
 const station=destination(world)
 const shade=Array.from({length:24},()=>new T.Vector3())
 snow.material.uniforms.crown={value:shade}
 const trees=await sprays(),rock=await new T.TextureLoader().loadAsync(rockURL)
 rock.colorSpace=T.SRGBColorSpace
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.004,.022,.94,7),new T.MeshLambertMaterial({color:0x4b3727}),460)
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:0x857e79,map:rock}),200)
 const cap=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xeaf5ff}),200)
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.037,.045,1.6,8),new T.MeshLambertMaterial({color:0xff4a00}),60)
 const tape=new T.InstancedMesh(new T.CylinderGeometry(.04,.04,.24,8),new T.MeshLambertMaterial({color:0xffffff}),60)
 const iceRock=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true,color:0x74c5df,roughness:.32,map:rock}),180)
 const all=[iceRock,...trees,trunk,rocks,cap,poles,tape]
 for(const mesh of all){mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(mesh)}
 const image=await new T.TextureLoader().loadAsync(day)
 image.colorSpace=T.SRGBColorSpace
 const pano=new T.Mesh(new T.SphereGeometry(240,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{day:{value:image},grade:{value:0},turn:{value:0},altitude:{value:0}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray; uniform sampler2D day;uniform float grade,turn,altitude;
  void main(){
    vec3 v=normalize(ray);
    float az=atan(v.x,-v.z)+turn;
    vec2 uv=vec2(.53+.44*sin(az-.27*sin(az)),.559+asin(v.y)*1.41-grade*.50);
    vec3 c=texture2D(day,clamp(uv,0.,1.)).rgb;
    c=mix(c,vec3(.14,.36,.74),smoothstep(.935,1.,uv.y));
    c=mix(c,vec3(.77,.85,.97),1.-smoothstep(-.07,.14,uv.y));
    c=mix(c,vec3(.80,.89,1.),altitude*(1.-smoothstep(-.35,.015,v.y))*.76);
    gl_FragColor=vec4(mix(c*(.57+.78*c),vec3(dot(c,vec3(.21,.72,.07))),.16)+vec3(.023,.026,.035),1.);
  }`}))
 scene.add(pano);pano.renderOrder=-5
 // Fine longitudinal sampling about the board, wider steps near the distant tree line.
 const cols=113,maxRows=345
 // Cache the distant snow banks only. The riding surface, kickers and
 // crevasse contact stay at the exact simulation coordinate.
 const shelfRows=new Float32Array(512*cols),tags=new Float64Array(512).fill(NaN)
 function shelfRow(s,crown){
  const row=s&511,offset=row*cols,tag=crown?s+.5:s
  if(tags[row]!==tag){
   tags[row]=tag
   for(let i=0;i<cols;i++){
    const x=(i-56)*1.285714+(crown?Math.sign(i-56)*max(0,abs(i-56)-40)**2*.78:0)
    shelfRows[offset+i]=shelf(x,s)
   }
  }
  return offset
 }
 const grid=new T.PlaneGeometry(144,maxRows-1,112,maxRows-1).rotateX(-Math.PI/2)
 const st=new T.BufferAttribute(new Float32Array(cols*maxRows*2),2)
 grid.setAttribute('course',st)
 snow.geometry.dispose();snow.geometry=grid;snow.rotation.x=0;snow.frustumCulled=false
 const pos=grid.attributes.position,mat=new T.Matrix4(),size=new T.Vector3()
 function put(o,x,y,z,a,h,b,r){
  if(o.count>=o.instanceMatrix.count)return
  o.setMatrixAt(o.count++,mat.makeRotationY(r).scale(size.set(a,h,b)).setPosition(x,y,z))
 }
 let course,modern
 const elevation=s=>snowY(s,course)
 const depth=new T.BufferAttribute(new Float32Array(cols*maxRows),1)
 grid.setAttribute('depthIce',depth)
 const laneY=(x,s)=>course==='crown'?(rampFactor(x,s)-1)*rise(s):0
 const at=(s,x=0)=>new T.Vector3(center(s,course)+x,elevation(s)+laneY(x,s)+(modern?bankRise(x,bankGain(s)):0),-s)
 const rails=glacierRails(world,at)
 let origin=new T.Vector3()
 const place=(o,s,x)=>o.position.copy(at(s,x)).sub(origin)
 function render(q,cam,inspect,back){
  course=q.course;modern=q.revision>=4&&!inspect
  const crown=course==='crown'&&!inspect
  pano.material.uniforms.altitude.value=crown?1-fade(3550,4040,q.s)*.8:0
  const yaw=bearing(q.s,course),tilt=-pitch(q.s,course)
  origin=at(q.s,q.x)
  rails(q,origin,crown)
  snow.material.uniforms.oldLines.value=q.revision<11?1:0
  world.rotation.set(inspect?0:tilt,inspect?0:yaw,0,'XYZ')
  pano.visible=!inspect;pano.position.copy(cam.position)
  pano.rotation.y=back&&!q.after?Math.PI:0
  pano.material.uniforms.grade.value=(back?-tilt:tilt)-.236
  pano.material.uniforms.turn.value=course==="ridge"?yaw*.77:yaw
  scene.fog=inspect?null:fog
  for(const m of all){m.visible=!inspect;m.count=0}

  // Keep the crack on fixed metre stations at every camera distance. A
  // sliding grid used to re-tessellate a 20 m drop every frame, even in air.
  const glacier=(course==='air'||crown&&(q.s>855&&q.s<2460||q.s>3440))&&!inspect
  const rows=glacier?maxRows:213,nearRow=glacier?225:152
  grid.userData.nearRow=nearRow
  grid.userData.lastRow=rows-1
  grid.setDrawRange(0,(rows-1)*(cols-1)*6)
  const station0=Math.round(q.s)
  for(let j=0;j<rows;j++){
    const k=nearRow-j
    const s=glacier?station0+k:q.s+(k>75?75+(k-75)*1.92:k< -15?-15+(k+15)*2.3:k)
    const d=s-q.s,offset=inspect?0:center(s,course)-origin.x
    const gain=modern?bankGain(s):0
    const y=inspect?0:elevation(s)-origin.y
    const a=Math.floor(s),t=s-a,row=shelfRow(a,crown),next=t?shelfRow(a+1,crown):row
    const kicker=crown?rise(s):0
    for(let i=0;i<cols;i++){
      const h=j*cols+i
      const x=(i-56)*1.285714+(crown?Math.sign(i-56)*max(0,abs(i-56)-40)**2*.78:0)
      const ice=crown?rift(x,s):course==='air'&&!inspect?fissure(x,s):0
      depth.setX(h,ice)
      pos.setXYZ(h,x+offset,y-ice+(kicker?(rampFactor(x,s)-1)*kicker:0)+(inspect?0:shelfRows[row+i]*(1-t)+shelfRows[next+i]*t+(gain?bankRise(x,gain):0)),-d)
      st.setXY(h,x,s)
    }
  }
  pos.needsUpdate=st.needsUpdate=depth.needsUpdate=true
  for(const v of shade)v.set(120,200,0)
  let slot=0
  const distance=station(q,origin,inspect||crown)
  world.userData.distance=distance
  if(inspect)return
  // Jittered stands organised by a repeating seed, with a protected sightline at the approach.
  for(let n=Math.floor(q.s/4)-(back?28:3);n<=q.s/4+(back?3:38);n++)for(const side of [-1,1]){
    const r=seed(n,side*({ridge:23,basin:75,park:42}[course]||1)),s=4*n+3.9*r(),d=s-q.s,z=-d
    if(crown&&((s>3701&&s<3760)||(s>1124&&s<1162)||(s>1533&&s<1570)||(s>2210&&s<2272)))continue
    if(course==='air'&&(Math.abs(s-535)<31||Math.abs(s-1585)<31))continue
    const baseX=center(s,course)-origin.x,baseY=elevation(s)-origin.y
    const thick=density(s,course),clearing=!crown&&side>0&&s>376&&s<541
    const rim=13.4+1.8*sin(s*.081+side)+.9*sin(s*.18)+4*(1-thick)
    const gap=blend(126,151,abs(d))
    function fir(x,h,a,front){
     const X=baseX+x,y=baseY+shelf(x,s)+(modern?bankRise(x,bankGain(s)):0)-.46
     if(abs(X)>(abs(d)+8)*1.96+11)return
     if(slot<shade.length&&d> -6&&d<35)shade[slot++].set(x,s,h)
     h*=(1-gap)*(.73+.3*thick+.15*sin(x+s*.59))
     const spread=h*(.8+.19*sin(x*5.33+s*.5)+.17*thick)
     put(trees[front?0:1],X,y,z,spread,h,spread,a)
     put(trunk,X,y+h*.45,z,h,h,h,a)
    }
    if(crown){
      const blue=fade(975,1085,s)*(1-fade(1515,1645,s))
      const spine=fade(300,460,s)*(1-fade(990,1100,s))
      const outcrop=blue+spine+.35*(1-fade(100,380,s))
      if(outcrop>.01&&(s>390||r()<.28)){
       const b=side*(21+7*r()+3*sin(.04*s)),k=(2.7+3.1*r())*outcrop
       const h=k*(1.28+1.92*r()),Y=baseY+shelf(b,s)-.14*h,a=r()*tau
       put(blue>.25?iceRock:rocks,baseX+b,Y,z,k,h,k*1.4,a)
       put(cap,baseX+b,Y+h*.78,z,k*.88,k*.45,k*1.22,a)
       if(blue>.6)put(iceRock,baseX+b-side*1.55,Y+.47*h,z+2,.72*k,.69*h,k,a+.65)
      }
      if(thick<.035)continue
    }
    if(!clearing){
     if(r()<(crown?1:.24+.72*thick))fir(side*max(14.8,rim+4*r()),6+6*r()+thick*5,r()*tau,true)
     if(r()<thick*.87)fir(side*(13.8+r()*2.8),2+4*r(),r()*tau,false)
     for(let j=0;j<3;j++){
       if(crown&&r()>thick||thick<.44&&r()>.34+thick)continue
       if(j===2&&r()>.48+thick*.5)continue
       const x=side*(20+10*j+r()*9)
       fir(x,7+9*r()+thick*4,r()*tau,false)
     }
     if(r()>.48){
      const b=side*(13.8+r()*7),k=.43+1.42*r(),Y=baseY+shelf(b,s)-k*.41,a=r()*tau
      put(rocks,baseX+b,Y,z,k,k*.96,k*1.34,a)
      put(cap,baseX+b,Y+k*.48,z,k*.95,k*.61,k*1.21,a)
     }
    }
    if(n%4===0){
     const A=n*4,B=side*12.73,H=elevation(A)-origin.y+shelf(B,A)+(modern?bankRise(B,bankGain(A)):0),X=B+center(A,course)-origin.x
     put(poles,X,H+.73,q.s-A,1,1,1,0)
     put(tape,X,H+1.25,q.s-A,1,1,1,0)
    }
  }
  for(const o of all)o.instanceMatrix.needsUpdate=true
 }
 const fog=new T.FogExp2(0xb7cfe6,.0061)
 return {render,world,place,settle:snowContact(grid,world),dispose:()=>image.dispose()}
}
