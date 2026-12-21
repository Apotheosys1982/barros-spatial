import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import R from '@dimforge/rapier3d-compat'
import {BatchedRenderer,ParticleSystem,ConstantValue,ConstantColor} from 'three.quarks'
import {EffectComposer,RenderPass,EffectPass,BloomEffect} from 'postprocessing'
import {start,PolySynth,Synth,Meter} from 'tone'
async function boot(){
 await R.init()
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(37,16/9,.1,100), gl=new T.WebGLRenderer({antialias:true})
 gl.setSize(960,540,false)
 document.querySelector('main').prepend(gl.domElement)
 scene.background=new T.Color(0x10152e)
 camera.position.set(4,5,10);camera.lookAt(0,1,0)
 scene.add(new T.HemisphereLight(0xfff3ed,0x8899ff,1.6))
 const sun=new T.DirectionalLight(0xffeee1,3);sun.position.set(3,6,4);scene.add(sun)
 const composer=new EffectComposer(gl)
 composer.addPass(new RenderPass(scene,camera))
 composer.addPass(new EffectPass(camera,new BloomEffect({intensity:.75,mipmapBlur:true,luminanceThreshold:.58})))
 const world=new R.World({x:0,y:-10,z:0}), events=new R.EventQueue(true)
 const batch=new BatchedRenderer();scene.add(batch)
 function mesh(g,color,x,y,z){
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.32,metalness:.15}))
   m.position.set(x,y,z);scene.add(m);return m
 }
 mesh(new RoundedBoxGeometry(8.4,.55,3.9,4,.23),0x384376,0,-.43,0)
 const stats=window.stats={hits:0,particles:0,peak:-Infinity,bloom:true,frames:0}
 const pads=['ff6466','ff9944','ffdb61','43e5a7','42ceff','8984ff','e284ed'].map((color,i)=>{
   const x=(i-3)*1.1,d=3.4-i*.24
   const pad=mesh(new RoundedBoxGeometry(1,.32,d,4,.1),'#'+color,x,0,0)
   world.createCollider(R.ColliderDesc.cuboid(.5,.16,d/2).setTranslation(x,0,0).setRestitution(.58))
   const ball=mesh(new T.SphereGeometry(.225,32,24),0xfff4cc,x,2,0)
   const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,1+i*.35,0))
   const collider=world.createCollider(R.ColliderDesc.ball(.225).setRestitution(.58).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),body)
   const fx=new ParticleSystem({duration:.12,looping:false,startLife:new ConstantValue(.56),startSpeed:new ConstantValue(2.4),startSize:new ConstantValue(.06),startColor:new ConstantColor(new T.Vector4(1,.8,.32,1)),emissionOverTime:new ConstantValue(210),material:new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide})})
   fx.emitter.position.set(x,.4,0);scene.add(fx.emitter);batch.addSystem(fx);fx.pause()
   return {body,ball,fx,collider,pad,x,speed:0}
 })
 let synth,meter,index=0
 async function play(i){
   await start()
   if(!synth){meter=new Meter();synth=new PolySynth(Synth,{volume:-15,oscillator:{type:'triangle'},envelope:{attack:.004,decay:.25,sustain:.04,release:.3}}).toDestination();synth.connect(meter)}
   const p=pads[i];p.body.setTranslation({x:p.x,y:3.6,z:0},true);p.body.setLinvel({x:0,y:0,z:0},true)
 }
 document.querySelector('#drop').onclick=()=>play(index++%7)
 document.querySelector('#light').onclick=e=>{stats.bloom=!stats.bloom;e.target.textContent='Bloom '+(stats.bloom?'on':'off')}
 onkeydown=e=>{if(/^[1-7]$/.test(e.key))play(+e.key-1)}
 let last=performance.now(),acc=0
 function frame(now){
   const dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt
   while(acc>=1/60){
     for(const p of pads)p.speed=-p.body.linvel().y
     world.step(events);acc-=1/60
     events.drainCollisionEvents((a,b,hit)=>{
       if(!hit)return
       const i=pads.findIndex(p=>[a,b].includes(p.collider.handle)),p=pads[i]
       if(!p||p.speed<1.6)return
       stats.hits++;p.fx.restart();p.pad.material.emissive.copy(p.pad.material.color);p.pad.material.emissiveIntensity=2
       synth?.triggerAttackRelease(['C4','D4','E4','G4','A4','C5','D5'][i],.15,undefined,Math.min(1,p.speed/7))
     })
   }
   batch.update(dt)
   for(const p of pads){p.ball.position.copy(p.body.translation());p.pad.material.emissiveIntensity*=Math.exp(-6*dt);stats.particles=Math.max(stats.particles,p.fx.particleNum)}
   if(meter)stats.peak=Math.max(stats.peak,meter.getValue())
   stats.bloom?composer.render(dt):gl.render(scene,camera)
   stats.frames++;requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
boot()
