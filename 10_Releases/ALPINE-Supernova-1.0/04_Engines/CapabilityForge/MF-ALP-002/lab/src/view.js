import * as T from 'three'
import {backend} from './renderforge.js'
import {gates,limit,surfaces,anchors} from './state.js'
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
 col*=1.-.25*smoothstep(8.,20.,r*-1.+w.y*.06- .06*travel.y+cloud*11.);
 col+=smoothstep(.94,1.,grain)*.48;
 vec3 mist=mix(vec3(1.32,1.55,1.7),vec3(1.75,1.3,.95),sun);
 gl_FragColor=vec4(mix(col,mist,smoothstep(20.,113.,d)),1.);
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
 snow.rotation.x=-Math.PI/2
 add(rider.scene)
 const hemi=add(new T.HemisphereLight(0xe6f4ff,0x9fbbe3,1.24))
 const key=add(new T.DirectionalLight(0xfff2df,3.6))
 key.position.set(3,4,-1)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:12})
 key.shadow.normalBias=.007;key.shadow.bias=-.00025;key.shadow.radius=2.2
 const bounce=add(new T.DirectionalLight(0xb5d5ff,1.02))
 bounce.position.set(-2,1,3)
 const catcher=plane(10,10,new T.ShadowMaterial({opacity:.44,color:0x203971,depthWrite:false}))
 catcher.rotation.x=-Math.PI/2;catcher.position.y=.004;catcher.receiveShadow=true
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
 const count=210,foam=170,history=[],flakes=[]
 const grooves=new T.BufferGeometry(),data=new T.BufferAttribute(new Float32Array(count*6),3)
 grooves.setAttribute('position',data)
 const indices=[]
 for(let i=0;i<count-1;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2)}
 grooves.setIndex(indices)
 const trace=add(new T.Mesh(grooves,new T.MeshBasicMaterial({color:0x537caa,opacity:.27,transparent:true,depthWrite:false,side:T.DoubleSide})))
 trace.frustumCulled=false
 const dots=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(foam*3),3)
 dots.setAttribute('position',points)
 const mist=add(new T.Points(dots,new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(16./-p.z,1.,8.);}',
 fragmentShader:'void main(){gl_FragColor=vec4(1.9,2.,2.1,.74*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}'})))
 mist.frustumCulled=false;mist.renderOrder=10
 let serial=0,phase=2,lastTick=-1
 const random=()=>{const v=Math.sin(++serial*173.19)*4213;return v-Math.floor(v)}
 function sample(q){
  if(q.ticks===lastTick)return
  lastTick=q.ticks
  const [x,,s]=anchors(q).tail
  if(!q.height&&q.v>.3){
   if(!history.length||Math.hypot(x-history[0].x,s-history[0].s)>.075){
    history.unshift({x,s,yaw:q.yaw});history.length=Math.min(history.length,count)
   }
   let rate=(Math.abs(q.edge)*.8+q.brake+q.impact*3)*surfaces[q.surface].spray*q.v/10
   for(let j=0;j<rate;j++)if(random()<rate-j){
    const sign=q.edge>0?-1:1
    flakes.push({x,s,t:q.ticks,dx:sign*(random()*3+1),dy:random()*3.5,ds:q.v*random()*.55})
    if(flakes.length>foam)flakes.shift()
   }
  }else if(q.height)history.length=0
  if(q.height)flakes.length=0
  while(flakes.length&&q.ticks-flakes[0].t>60)flakes.shift()
 }
 function draw(q,opt){
  travel.value.set(q.x,q.s);surface.value=Object.keys(surfaces).indexOf(q.surface);sun.value=opt.warm?1:0
  const a=opt.steady?0:q.camera
  const dist=cam.aspect<.75?5.45:4.3
  cam.position.set(-Math.sin(a)*dist,2.18+q.height*.45,Math.cos(a)*dist)
  cam.rotation.order='YXZ';cam.rotation.set(-.237+(cam.aspect<.75?.07:0)+q.height*.04,-a,0)
  if(opt.inspector){
   const yaw=opt.az*Math.PI/180
   const r=opt.deck?0.58:Math.max(3.53,2.02/cam.aspect)
   cam.position.set(Math.sin(yaw)*r,opt.deck?Math.max(2.42,2.05/cam.aspect):1.48,Math.cos(yaw)*r)
   cam.lookAt(0,opt.deck?.08:.78,0)
  }
  cam.updateMatrixWorld()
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

  flags.forEach((o,i)=>{const g=gates[i];o.visible=q.mode==='gates'&&g.s-q.s<105&&g.s-q.s> -5;o.position.set(g.x-q.x,0,q.s-g.s)})
  history.forEach(({x,s,yaw},i)=>{for(let k=0;k<2;k++){
   const side=k?.14:-.14;data.setXYZ(i*2+k,x-q.x+Math.cos(yaw)*side,.009,q.s-s+Math.sin(yaw)*side)
  }})
  data.needsUpdate=true;grooves.setDrawRange(0,Math.max(0,history.length-1)*6)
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
  return {bones:rider.bones.length,triangles:rider.triangles,phase,heading:a,bounds,history:history.length,particles:flakes.length,shadow:contact.visible,
    calls:rf.gl.info.render.calls,textures:rf.gl.info.memory.textures,geometry:rf.gl.info.memory.geometries}
 }
 return {parts:[...new Set(rider.actors.map(o=>o.material.name))],sample,draw,reset(){history.length=flakes.length=serial=0;phase=2;lastTick=-1},
 dispose(){scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Object.values(o.material))if(m?.isTexture){m.dispose();m.image?.close?.()}o.material.dispose()}});key.shadow.dispose();for(const k of new Set(rider.actors.map(o=>o.skeleton)))k.dispose();rf.dispose()}}
}
