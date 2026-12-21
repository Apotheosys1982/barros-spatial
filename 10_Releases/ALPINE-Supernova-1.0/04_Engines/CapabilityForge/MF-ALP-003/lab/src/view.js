import * as T from 'three'
import {timberline,level,slope} from './forest.js'
import {backend} from './renderforge.js'
import {gates,finish,limit,surfaces,anchors} from './state.js'
import {athlete} from './athlete.js'
import A from '../control/A.glb'
import B from '../control/B.glb'
import C from '../control/C.glb'
import D from '../control/D.glb'
const models={A,B,C,D}
const groundShader=`
varying vec3 P;
uniform vec2 travel;
uniform float surface, sun;
uniform vec3 crown[16];
float h(vec2 p){
 vec3 t=fract(p.xyx*vec3(.1031,.11369,.13787)); t+=dot(t,t.yzx+19.19);
 return fract((t.x+t.y)*t.z);
}
float n(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);
}
void main(){
 vec2 w=travel+P.xz*vec2(1.,-1.);
 float d=length(P.xz);
 float bump=n(w*.48),cloud=n(w*.12),b=n(w*vec2(3.,1.6)),grain=n(w*49.);
 float r=w.x+.13*sin(w.y*.18)+.04*sin(w.y*.3)+.01*b;
 float cord=sin(78.*r)*(.5+.5*n(w*vec2(1.,.13)))*(1.-smoothstep(.012,.073,fwidth(r)));
 float fine=(n(w*vec2(23.,1.5))-.5)*.08+(grain-.5)*.13;
 float broken=(n(w*vec2(5.,3.))-.5)*.1;
 float textureLight=surface==0.?cord*.073+fine:surface==1.?broken*.55+(b-.5)*.075+fine*.32:surface==2.?fine*.6+(b-.5)*.06:broken+(b-.5)*.17;
 float light=.98+.17*cloud+.15*(bump-.5)+textureLight*(1.-smoothstep(7.,43.,d));
 float cut=abs(fract((w.x+.04*sin(.3*w.y))/3.9)-.5);
 light-=.085*(1.-smoothstep(.003,.015,cut))*(1.-smoothstep(8.,34.,d));
 vec3 col=mix(vec3(.79,.98,1.21),vec3(1.52,1.03,.73),sun)*light;
 // Breaks in the sun follow the tree belt across the fixed course.
 float band=w.y+.37*w.x;
 float span=n(vec2(band*.35,3.1))+.26*n(vec2(band*1.4,w.x*.29))+.11*b;
 float woods=.5-.5*cos(w.y*.033-.1);
 float shade=smoothstep(.56,.81,span)*smoothstep(-14.,14.,w.x+12.*woods)*woods;
 if(d<29.){
   float tree=0.;
   for(int i=0;i<16;i++){
     vec2 delta=w-crown[i].xy;
     float len=crown[i].z*1.36;
     float along=-delta.x-.31*delta.y;
     float off=abs(delta.y-.31*delta.x);
     float canopy=max(0.,len-along)*(.08+.16*bump+.075*b);
     tree=max(tree,(1.-smoothstep(canopy*.56,canopy+.38,off))*smoothstep(-1.7,.5,along)*(1.-smoothstep(len-.5,len+.25,along)));
     tree=max(tree,.72*(1.-smoothstep(.3,2.2,length(delta))));
   }
   shade=max(shade*.64,tree*(1.-smoothstep(18.,29.,d)));
 }
 float margin=smoothstep(10.4,16.,abs(w.x)+cloud*1.8);
 col*=mix(vec3(1.07,1.,.94),vec3(.27,.42,.60),max(shade,.55*margin));
 col*=1.+.21*margin*(b-.5)+.25*clamp(P.y*.45,-1.,1.);
 col-=.065*smoothstep(.76,.94,sin(w.x*24.+.14*w.y+cloud)*.5+.5)*(1.-smoothstep(1.,14.,d));
 col+=smoothstep(.94,1.,grain)*.48;
 vec3 mist=mix(vec3(1.32,1.55,1.7),vec3(1.75,1.3,.95),sun);
 gl_FragColor=vec4(mix(col,mist,smoothstep(32.,160.,d)*.46),1.);
}`
export async function view(which="D"){
 const character=models[which]
 const rider=await athlete(character.buffer.slice(character.byteOffset,character.byteOffset+character.byteLength))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.05,350),rf=backend(scene,cam)
 rf.setProfile('balanced')
 const add=o=>{scene.add(o);return o},plane=(w,h,mat)=>add(new T.Mesh(new T.PlaneGeometry(w,h),mat))
 const travel={value:new T.Vector2()},surface={value:0},sun={value:0}
 const sky=add(new T.Mesh(new T.SphereGeometry(270,32,24),new T.ShaderMaterial({side:T.BackSide,
 uniforms:{sun},vertexShader:'varying float alt;void main(){alt=position.y/270.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying float alt;uniform float sun;
 void main(){vec3 base=mix(vec3(1.32,1.55,1.7),vec3(1.75,1.3,.95),sun);
 vec3 deep=mix(vec3(.052,.235,.52),vec3(.35,.31,.5),sun);
 gl_FragColor=vec4(mix(base,deep,smoothstep(-.015,.22,alt)),1.);}`})))
 const snow=plane(350,350,new T.ShaderMaterial({uniforms:{travel,surface,sun},
 vertexShader:'varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:groundShader}))
 const hill=await timberline(scene,snow)
 add(rider.scene)
 const hemi=add(new T.HemisphereLight(0xe6f4ff,0x9fbbe3,1.24))
 const key=add(new T.DirectionalLight(0xfff2df,3.6))
 key.position.set(3.6,4.2,-.74)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-3.75,right:3.75,top:3.75,bottom:-3.75,near:.1,far:12})
 key.shadow.normalBias=.007;key.shadow.bias=-.00025;key.shadow.radius=2.2
 const bounce=add(new T.DirectionalLight(0xb5d5ff,1.02))
 bounce.position.set(-2,1,3)
 const catcher=plane(10,10,new T.ShadowMaterial({opacity:.51,color:0x203971,depthWrite:false}))
 // Reuse the snow grid vertices so a bank cannot cut off the projected airborne shadow.
 catcher.geometry.dispose()
 catcher.geometry=new T.PlaneGeometry(144*8/112,10,8,10).rotateX(-Math.PI/2)
 catcher.position.y=.004;catcher.receiveShadow=true
 const catchPos=catcher.geometry.attributes.position
 catcher.renderOrder=1
 const dark=(w,h)=>{const mesh=plane(w,h,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:1}},
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 st;uniform float a;void main(){gl_FragColor=vec4(.024,.083,.19,a*(1.-smoothstep(.22,1.,length(st*2.-1.))));}'}))
 mesh.rotation.order='YXZ';mesh.rotation.x=-Math.PI/2;mesh.position.y=.012;return mesh}
 const contact=dark(.66,2.1)
 const flags=[]
 const shaft=new T.CylinderGeometry(.023,.035,1.48,8),banner=new T.BoxGeometry(.52,.56,.04)
 const colors=[0xf3460b,0x0273aa].map(color=>new T.MeshBasicMaterial({color}))
 const stripe=new T.MeshBasicMaterial({color:0xffffff})
 for(const [i,g] of gates.entries()){
  const group=add(new T.Group())
  for(const side of [-1,1]){
   const x=side*g.width,mat=colors[i%2]
   for(const [geo,m,y,dx,sy] of [[shaft,mat,.74,0,1],[banner,mat,1.16,.26,1],[banner,stripe,1.18,.27,.13]]){
    const part=new T.Mesh(geo,m);part.scale.y=sy;part.position.set(x+dx*side,y,0);group.add(part)
   }
  }
  flags.push(group)
 }
 const finishLine=add(new T.Group())
 for(const sign of [-1,1]){
  const post=new T.Mesh(shaft,colors[0])
  post.scale.set(2.5,3.4,2.5);post.position.set(sign*14,2.48,0);finishLine.add(post)
 }
 const ribbon=new T.Mesh(new T.BoxGeometry(28,.62,.04),new T.ShaderMaterial({
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){float f=mod(floor(st.x*90.)+floor(st.y*2.),2.);gl_FragColor=vec4(mix(vec3(.01,.033,.065),vec3(1.3),f),1.);}'
 }))
 ribbon.position.y=4.7;finishLine.add(ribbon)
 const count=210,foam=380,history=[],flakes=[]
 const grooves=new T.BufferGeometry(),data=new T.BufferAttribute(new Float32Array(count*6),3)
 grooves.setAttribute('position',data)
 const indices=[]
 for(let i=0;i<count-1;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2)}
 grooves.setIndex(indices)
 const trace=add(new T.Mesh(grooves,new T.MeshBasicMaterial({color:0x537caa,opacity:.43,transparent:true,depthWrite:false,side:T.DoubleSide})))
 trace.frustumCulled=false
 const dots=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(foam*3),3)
 dots.setAttribute('position',points)
 const mist=add(new T.Points(dots,new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp((13.+16.*fract(float(gl_VertexID)*.723))/-p.z,1.,10.);}',
 fragmentShader:'void main(){gl_FragColor=vec4(1.9,2.,2.1,.74*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}'})))
 mist.frustumCulled=false;mist.renderOrder=10
 let cut=false,serial=0,phase=2,lastTick=-1
 const random=()=>{const v=Math.sin(++serial*173.19)*4213;return v-Math.floor(v)}
 function sample(q){
  if(q.ticks===lastTick)return
  lastTick=q.ticks
  const [x,,s]=anchors(q).tail
  if(!q.height&&q.v>.3){
   if(cut||!history.length||Math.hypot(x-history[0].x,s-history[0].s)>.06){
    history.unshift({x,s,yaw:q.yaw,cut,edge:q.edge});cut=false;history.length=Math.min(history.length,count)
   }
   let rate=(Math.abs(q.edge)*2.5+q.brake*2+q.impact*5)*surfaces[q.surface].spray*q.v/10
   for(let j=0;j<rate;j++)if(random()<rate-j){
    const sign=q.impact||q.brake>.38?(random()<.5?-1:1):q.edge>0?-1:1
    const out=sign*(random()*4.7+.6),along=q.v*(.28+.53*random())
    const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw)
    flakes.push({x:x+sign*.09*cs,s:s-sign*.09*sn,t:q.ticks,dx:out*cs+along*sn,
     dy:random()*(2+Math.abs(q.edge)*1.9+q.impact*2.3),ds:along*cs-out*sn})
    if(flakes.length>foam)flakes.shift()
   }
  }else if(q.height)cut=true
  if(q.height)flakes.length=0
  while(flakes.length&&q.ticks-flakes[0].t>60)flakes.shift()
 }
 function draw(q,opt){
  travel.value.set(q.x,q.s);surface.value=Object.keys(surfaces).indexOf(q.surface);sun.value=opt.warm?1:0
  const a=opt.steady?0:q.camera
  const dist=cam.aspect<.75?5.45:4.26
  cam.position.set(-Math.sin(a)*dist,2.10+q.height*.28,Math.cos(a)*dist)
  cam.rotation.order='YXZ';cam.rotation.set(-.223+(cam.aspect<.75?.061:0)+q.height*.006+(opt.steady?0:(slope(q.s)+.221)*.23),-a,0)
  if(opt.inspector){
   const yaw=opt.az*Math.PI/180
   const r=opt.deck?0.58:Math.max(3.53,2.02/cam.aspect)
   cam.position.set(Math.sin(yaw)*r,opt.deck?Math.max(2.42,2.05/cam.aspect):1.48,Math.cos(yaw)*r)
   cam.lookAt(0,opt.deck?.08:.78,0)
  }
  cam.updateMatrixWorld()
  sky.visible=!!opt.inspector;hill.render(q,cam,opt.inspector)
  for(let j=0;j<=10;j++)for(let i=0;i<=8;i++)
   catchPos.setY(j*9+i,snow.geometry.attributes.position.getY((129+j)*113+52+i))
  catchPos.needsUpdate=true
  const dir=q.yaw-a
  let next=phase
  const bank=limit(dir/.38,-1,1)
  while(next<4&&bank>(next-2)*.5+.29)next++
  while(next>0&&bank<(next-2)*.5-.29)next--
  phase=next
  const pose=rider.update(q,opt.inspector&&opt.deck)
  if(opt.inspector&&opt.part&&!opt.deck){
   for(const o of rider.actors)o.visible=o.material.name===opt.part
   const center=new T.Box3()
   for(const o of rider.actors)if(o.visible){o.skeleton.update();o.computeBoundingBox();center.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld))}
   if(!center.isEmpty()){
    const target=center.getCenter(new T.Vector3()),r=Math.max(.28,center.getSize(new T.Vector3()).length)*Math.max(1.38,1.35/cam.aspect)
    const angle=opt.az*Math.PI/180
    cam.position.copy(target).add(new T.Vector3(Math.sin(angle)*r,.25*r,Math.cos(angle)*r));cam.lookAt(target);cam.updateMatrixWorld()
   }
  }
  key.color.set(opt.warm?0xffb965:0xfff2df)
  hemi.intensity=opt.warm?1.12:1.24
  contact.visible=!q.height;contact.rotation.y=-q.yaw;contact.material.uniforms.a.value=.82

  finishLine.visible=!opt.inspector&&q.mode==="gates"&&finish-q.s<100;finishLine.position.set(-q.x,level(q,finish-q.s),q.s-finish)
  flags.forEach((o,i)=>{const g=gates[i];o.visible=q.mode==='gates'&&g.s-q.s<105&&g.s-q.s> -5;o.position.set(g.x-q.x,level(q,g.s-q.s),q.s-g.s)})
  let used=0
  history.forEach(({x,s,yaw,edge,cut},i)=>{
   for(let k=0;k<2;k++){
    const side=(k?.12:-.12)+edge*.043
    data.setXYZ(i*2+k,x-q.x+Math.cos(yaw)*side,.009+level(q,s-q.s),q.s-s+Math.sin(yaw)*side)
   }
   if(!cut&&i+1<history.length){
    const j=i*2
    grooves.index.array.set([j,j+1,j+2,j+1,j+3,j+2],used);used+=6
   }
  })
  grooves.index.needsUpdate=true;data.needsUpdate=true;grooves.setDrawRange(0,used)
  flakes.forEach(({x,s,t,dx,dy,ds},i)=>{const age=(q.ticks-t)/120
    points.setXYZ(i,x-q.x+age*dx,.03+age*(dy-6*age),q.s-s-age*ds)})
  points.needsUpdate=true;dots.setDrawRange(0,flakes.length)
  mist.visible=trace.visible=!opt.inspector;rf.render()
  const p=new T.Vector3(),bounds=[1,1,-1,-1]
  for(const [name,pt] of Object.entries(pose)){
    if(name==='Gaze')continue
    p.set(pt.x,pt.z+(name==='Head'?.155:0),-pt.y).project(cam)
    bounds[0]=Math.min(bounds[0],p.x);bounds[1]=Math.min(bounds[1],p.y)
    bounds[2]=Math.max(bounds[2],p.x);bounds[3]=Math.max(bounds[3],p.y)
  }
  return {bones:rider.bones.length,triangles:rider.triangles,phase,heading:a,bounds,history:history.length,emitting:!cut&&q.v>.3,particles:flakes.length,shadow:contact.visible,
    calls:rf.gl.info.render.calls,textures:rf.gl.info.memory.textures,geometry:rf.gl.info.memory.geometries}
 }
 return {parts:[...new Set(rider.actors.map(o=>o.material.name))],sample,draw,reset(){cut=false;history.length=flakes.length=serial=0;phase=2;lastTick=-1},
 dispose(){hill.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Object.values(o.material))if(m?.isTexture){m.dispose();m.image?.close?.()}o.material.dispose()}});key.shadow.dispose();for(const k of new Set(rider.actors.map(o=>o.skeleton)))k.dispose();rf.dispose()}}
}
