import {barriers,showRider} from './barriers.js'
import {zone} from './air.js'
import {padsFor,pads,padWidth,padLength} from './competition.js'
import {orient} from './rotation.js'
import {models as loadPoses} from './poses.js'
import {frame} from './lenses.js'
import {pacer} from './pacer.js'
import * as T from 'three'
import {timberline} from './forest.js'
import {backend} from './renderforge.js'
import {gates,gatesFor,finishFor,limit,surfaces,anchors} from './state.js'
import {athlete} from './athlete.js'
import bytes from '../../assets/Canonical.glb'
import {loadFemale} from './female.js'
import {pose as samplePose} from './stages.js'
import D from '../control/D.glb'
const models={D,atlas:D,cut:D,base:D}
import groundShader from './ground.glsl'
import {pitch,ramp,blend,lips,lipsFor,ridgeGates,bearing} from './route.js'
import {tracks,powder} from './snow.js'
export async function view(which="D"){
 const character=models[which]
 const rider=await athlete(character.buffer.slice(character.byteOffset,character.byteOffset+character.byteLength))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.05,350),rf=backend(scene,cam)
 rf.setProfile('balanced')
 const add=o=>{scene.add(o);return o},plane=(w,h,mat)=>add(new T.Mesh(new T.PlaneGeometry(w,h),mat))
 const trail=tracks(),second=tracks(),autoSnow={value:0},studio={value:0},surface={value:0},sun={value:0}
 const sky=add(new T.Mesh(new T.SphereGeometry(270,32,24),new T.ShaderMaterial({side:T.BackSide,
 uniforms:{sun},vertexShader:'varying float alt;void main(){alt=position.y/270.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying float alt;uniform float sun;
 void main(){vec3 base=mix(vec3(1.32,1.55,1.7),vec3(1.75,1.3,.95),sun);
 vec3 deep=mix(vec3(.052,.235,.52),vec3(.35,.31,.5),sun);
 gl_FragColor=vec4(mix(base,deep,smoothstep(-.015,.22,alt)),1.);}`})))
 const snow=plane(350,350,new T.ShaderMaterial({uniforms:{oldLines:{value:0},glacier:{value:0},gold:{value:new T.Vector2(...zone)},lips:{value:[...lips,1e6]},secondTrack:{value:second.field},pads:{value:pads.map(([x,y])=>new T.Vector2(x,y))},boostCourse:{value:1},padSize:{value:new T.Vector2(padWidth,padLength)},track:{value:trail.field},autoSnow,studio,surface,sun},
 vertexShader:'attribute float depthIce;varying float ice;attribute vec2 course;varying vec2 W;varying vec3 P;void main(){ice=depthIce;W=course;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:groundShader}))
 const hill=await timberline(scene,snow)

 const swivel=add(new T.Group()),mount=new T.Group()
 swivel.add(mount);mount.add(rider.scene)
 const display=await loadPoses(swivel)
 const woman=await loadFemale(bytes)
 mount.add(woman.scene)
 const rival=await pacer(rider,hill,display,woman)
 // The full rig spins about the deck centre. Chase azimuth comes from steering alone.
 const opponent=pacer(rider,hill,display,woman,true)
 const shoots=[]
 for(const index of [...lips,0].keys())for(const side of [-1,1]){
   const pole=new T.Group()
   const shaft=new T.Mesh(new T.CylinderGeometry(.045,.058,2.75,7),new T.MeshBasicMaterial({color:0x15294a}))
   shaft.position.y=1.25;pole.add(shaft)
   for(const [color,y,h] of [[0xff4d0d,1.8,1.5],[0xfff7e5,2.21,.11],[0xfff7e5,2.01,.11]]){
    const b=new T.Mesh(new T.BoxGeometry(.55,h,.08),new T.MeshBasicMaterial({color}))
    b.position.set(side*.24,y,0);pole.add(b)
   }
   hill.world.add(pole);shoots.push({pole,index,x:side*12.4})
 }

 const hemi=add(new T.HemisphereLight(0xe6f4ff,0x9fbbe3,1.24))
 const key=add(new T.DirectionalLight(0xfff2df,3.6))
 key.position.set(8.0,10.8,-1.6)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:.1,far:27})
 key.shadow.normalBias=.007;key.shadow.bias=-.00025;key.shadow.radius=2.2
 const bounce=add(new T.DirectionalLight(0xb5d5ff,1.02))
 bounce.position.set(-2,1,3)
 const catcher=plane(10,10,new T.ShadowMaterial({opacity:.51,color:0x203971,depthWrite:false}))
 // Reuse the snow grid vertices so a bank cannot cut off the projected airborne shadow.
 catcher.geometry.dispose()
 catcher.geometry=new T.PlaneGeometry(144*8/112,10,8,10).rotateX(-Math.PI/2)
 hill.world.add(catcher);catcher.position.y=.004;catcher.receiveShadow=true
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
 for(const [i,g] of gatesFor({course:'ridge'}).entries()){
  const group=add(new T.Group())
  for(const side of [-1,1]){
   const x=side*g.width,mat=colors[i%2]
   for(const [geo,m,y,dx,sy] of [[shaft,mat,.74,0,1],[banner,mat,1.16,.26,1],[banner,stripe,1.18,.27,.13]]){
    const part=new T.Mesh(geo,m);part.scale.y=sy;part.position.set(x+dx*side,y,0);group.add(part)
   }
  }
  hill.world.add(group);flags.push(group)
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
 hill.world.add(finishLine)
 const drawBars=barriers(hill)
 const spray=powder(hill.world)
 let lastTick=-1,phase=2
 function sample(q){
  if((q.visualTick??q.ticks)===lastTick)return
  lastTick=q.visualTick??q.ticks
  trail.sample(q);spray.sample(q)
 }
 function draw(q,opt){
  const finish=finishFor(q)
  snow.material.uniforms.boostCourse.value=q.pace==='classic'?0:1
  const current=padsFor(q),uniform=snow.material.uniforms,ramps=lipsFor(q.course,q.revision)
  uniform.glacier.value=q.course==='crown'&&!opt.inspector?2:+(q.course==='air'&&!opt.inspector)
  for(let i=0;i<19;i++)uniform.lips.value[i]=ramps[i]??1e6
  uniform.pads.value.forEach((v,i)=>v.set(...(current[i]||[100,0])))
  const isF=q.athlete==='female'
  if(isF&&opt.inspector&&opt.poseID)q=samplePose(opt.poseID,q)
  if(cam.view?.enabled)cam.clearViewOffset()
  const back=!!opt.back&&!opt.inspector
  surface.value=Object.keys(surfaces).indexOf(q.snow);sun.value=opt.warm?1:0
  autoSnow.value=q.surface==='Mountain'?(q.course==='basin'?2:q.course==='park'?3:1):0;studio.value=opt.inspector?1:0
  const anticipation=(q.course==='ridge'||q.course==='crown')?.34*(bearing(q.s+12,q.course)-bearing(q.s,q.course)):0
  const a=opt.steady||back?0:q.camera+anticipation
  const height=q.height
  const rampAir=q.rampId>=0&&height>0
  const dist=(cam.aspect<.75?5.81:4.63)+height*.157
  const tilt=opt.steady?0:(-pitch(q.s,q.course)-.236)
  const arrive=opt.steady||back?0:blend(353,412,q.s)*(1-blend(459,493,q.s))
  frame(cam,q,opt,a,dist,arrive,tilt,back,rampAir,ramp(q.s,q.course))
  if(opt.inspector){
   const yaw=opt.az*Math.PI/180
   const r=opt.deck?0.58:Math.max(2.75,2.57/cam.aspect)
   cam.position.set(Math.sin(yaw)*r,opt.deck?Math.max(2.42,2.05/cam.aspect):1.48,Math.cos(yaw)*r)
   cam.lookAt(0,opt.deck?.08:.78,0)
  }
  if(opt.casting){
   const portrait=innerWidth<720&&innerHeight>innerWidth
   const r=portrait?4.65:Math.max(2.72,3.14/cam.aspect)
   const yaw=opt.az*Math.PI/180
   cam.position.set(r*Math.sin(yaw),1.35,r*Math.cos(yaw))
   cam.lookAt(0,.82,0)
   cam.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.19,portrait?innerHeight*.13:0,innerWidth,innerHeight)
  }
  cam.updateMatrixWorld()
  sky.visible=!!opt.inspector;hill.render(q,cam,opt.inspector,back||q.after>1.37)
  const coords=snow.geometry.attributes.position
  for(let j=0;j<=10;j++)for(let i=0;i<=8;i++){
   const idx=(snow.geometry.userData.nearRow-5+j)*113+52+i+Math.round(q.x/1.285714)
   catchPos.setXYZ(j*9+i,coords.getX(idx),coords.getY(idx),coords.getZ(idx))
  }
  catcher.frustumCulled=false;catchPos.needsUpdate=true
  drawBars(q,opt.inspector||opt.casting)
  swivel.visible=opt.inspector||opt.casting||showRider(q,opt.steady)
  orient(swivel,q)
  const bow=opt.inspector||opt.casting?0:hill.settle(swivel,q)
  mount.position.y=-q.height
  swivel.updateMatrixWorld(true)
  for(const {pole,x,index} of shoots){
    const s=ramps[index]
    pole.visible=!opt.inspector&&Math.abs(s-q.s)<135
    if(pole.visible)hill.place(pole,s,x)
  }
  const dir=q.yaw-a
  let next=phase
  const bank=limit(dir/.38,-1,1)
  while(next<4&&bank>(next-2)*.5+.29)next++
  while(next>0&&bank<(next-2)*.5-.29)next--
  phase=next
  const method=opt.method||which
  const activePose=display(q,isF?'base':method,opt.poseID,bow)
  if(opt.detail&&activePose){
   const target=display.hand()
   const yaw=opt.inspector?opt.az*Math.PI/180:.93
   const r=opt.inspector?.84:1.44
   cam.position.copy(target).add(new T.Vector3(r*Math.sin(yaw),r*.223,r*Math.cos(yaw)))
   cam.lookAt(target);cam.updateMatrixWorld()
  }
  rider.scene.visible=!isF&&!activePose;woman.scene.visible=isF

  const pose=isF?woman.update(q,bow):activePose?{}:rider.update(q,opt.inspector&&opt.deck,bow)
  if(!isF&&!activePose&&opt.inspector&&opt.part&&!opt.deck){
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
  contact.visible=!q.height;contact.rotation.set(-Math.PI/2,-q.yaw,0,"YXZ")
  contact.quaternion.premultiply(swivel.quaternion)
  contact.position.y=swivel.position.y+.009;contact.material.uniforms.a.value=.82

  finishLine.visible=!opt.inspector&&q.s>finish-155&&q.s<finish+92
  hill.place(finishLine,finish,0)
  flags.forEach((o,i)=>{
   const g=gatesFor(q)[i];if(!g){o.visible=false;return}o.visible=!opt.inspector&&q.mode==='gates'&&g.s-q.s<138&&g.s-q.s> -98
   if(o.visible){hill.place(o,g.s,g.x);o.scale.x=g.width/3.2}
  })
  const particles=spray.draw(q,opt.inspector)
  const ghostVisible=rival.draw(q,opt.inspector?null:opt.ghost,cam,method,opt.steady)
  const vsVisible=opponent?.draw(q,opt.inspector?null:opt.challenger,cam,method,opt.steady)||false
  rf.render()
  const p=new T.Vector3(),bounds=[1,1,-1,-1]
  for(const [name,pt] of Object.entries(pose)){
    if(name==='Gaze')continue
    p.set(pt.x,pt.z+(name==='Head'?.155:0),-pt.y).applyMatrix4(mount.matrixWorld).project(cam)
    bounds[0]=Math.min(bounds[0],p.x);bounds[1]=Math.min(bounds[1],p.y)
    bounds[2]=Math.max(bounds[2],p.x);bounds[3]=Math.max(bounds[3],p.y)
  }
  return {riderVisible:!!swivel.visible,vsVisible,vsAthlete:vsVisible?opt.challenger.athlete:null,athlete:isF?'female':'male',fit:isF?woman.meter:null,ghostAthlete:ghostVisible?(opt.ghost.athlete||'male'):null,activePose,method,ghostVisible,riderHeight:q.height,turnAngle:q.rotation,mix:activePose?display.mix:null,bones:isF?woman.bones.length:activePose?0:rider.bones.length,triangles:isF?woman.triangles:activePose?display.triangles:rider.triangles,phase,heading:a,bounds,history:trail.total,rivalHistory:second.total,...particles,back,station:hill.world.userData.distance,shadow:contact.visible,
    calls:rf.gl.info.render.calls,textures:rf.gl.info.memory.textures,geometry:rf.gl.info.memory.geometries}
 }
 return {parts:[...new Set(rider.actors.map(o=>o.material.name))],sample,sampleRival:second.sample,draw,
 save:()=>({player:trail.save(),opponent:second.total?second.save():null}),
 restore:data=>{trail.restore(data?.player||data);second.restore(data?.opponent)},
 reset(){trail.clear();second.clear();spray.clear();phase=2;lastTick=-1},
 dispose(){display.dispose();rival.dispose();opponent?.dispose();hill.dispose();trail.field.dispose();second.field.dispose();scene.traverse(o=>{o.geometry?.dispose();o.customDepthMaterial?.dispose();if(o.material){for(const m of Object.values(o.material))if(m?.isTexture){m.dispose();m.image?.close?.()}o.material.dispose()}});key.shadow.dispose();for(const k of new Set([...rider.actors,...woman.actors].map(o=>o.skeleton)))k.dispose();rf.dispose()}}
}
