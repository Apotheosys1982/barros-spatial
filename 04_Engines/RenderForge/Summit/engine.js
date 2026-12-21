import {salon} from "./salon.js"
import * as T from 'three'
import {EffectComposer,RenderPass,EffectPass,BloomEffect} from 'postprocessing'
import {navigation,motes,sound,chime,mute} from './systems.js'
const $=id=>document.getElementById(id),V=T.Vector3
function backend(scene,camera){
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 document.body.prepend(gl.domElement)
 gl.toneMapping=T.ACESFilmicToneMapping
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 const composer=BLOOM?new EffectComposer(gl,{frameBufferType:T.HalfFloatType}):null
 if(composer){composer.addPass(new RenderPass(scene,camera));composer.addPass(new EffectPass(camera,new BloomEffect({mipmapBlur:true,intensity:.135,luminanceThreshold:.86})))}
 function size(scale=1){
 const r=Math.min(1,1440/innerWidth)*scale,w=Math.round(innerWidth*r),h=Math.round(innerHeight*r)
 gl.setSize(w,h,false);composer?.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 size();onresize=()=>size()
 return {gl,size,render(s){gl.toneMappingExposure=s.exposure;if(composer&&s.bloom)composer.render();else gl.render(scene,camera)}}
}
export async function run(plugins){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.045,950),view=backend(scene,cam),gl=view.gl
 const nav=await navigation(SPEC.world.spawn),updates=[]
 for(const create of plugins){const m=await create(scene,nav.block);if(typeof m==='function')updates.push(m)}
 const metal=new T.MeshStandardMaterial({color:0x30343d,metalness:.65,roughness:.38})
 for(const x of [-7,-3,3,7]){
 const strut=new T.Mesh(new T.BoxGeometry(.38,.48,13.6),metal)
 strut.position.set(x,-4.45,10.8);strut.rotation.x=-.64;scene.add(strut)
 }
 salon(scene,nav.block);const key=new T.SpotLight(0xffd8a3,0,10,1.09,.78,2)
 key.position.set(-6,2.63,11.45);key.target.position.set(-6,0,11.1)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;key.shadow.bias=-.0003;key.shadow.radius=9
 scene.add(key,key.target)
 const dust=motes(scene)
 const sun=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xffedde,0x736184,1)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(PROFILE.shadow)
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:130})
 sun.shadow.normalBias=.025;sun.shadow.bias=-.0002
 scene.add(sun,ambient);scene.fog=new T.Fog(0xf4a285,...SPEC.world.fog)
 const uniforms={night:{value:0},clock:{value:0},sun:{value:new V(...SPEC.world.sun).normalize()}}
 const surface=(g,fragmentShader)=>new T.Mesh(g,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:'varying vec3 ray;void main(){ray=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(ray,1.);}',fragmentShader}))
 const sky=surface(new T.SphereGeometry(680,48,24),SKY)
 sky.renderOrder=-10
 const mist=surface(new T.PlaneGeometry(860,860).rotateX(-Math.PI/2),MIST)
 mist.material.transparent=true;mist.position.y=-24
 const capture=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,900,capture),skyScene=new T.Scene()
 skyScene.add(sky);cube.update(gl,skyScene);scene.environment=capture.texture;scene.add(sky,mist)
 const defaults=Object.fromEntries(Object.entries(SPEC.controls).map(([k,v])=>[k,v[2]]))
 const s={...defaults,time:0,lights:true,door:0,open:false,bloom:BLOOM,mode:'intro',auto:false,muted:false}
 try{const data=JSON.parse(localStorage.aether1);for(const [k,[a,b]] of Object.entries(SPEC.controls))if(data[k]>=a&&data[k]<=b&&Number.isFinite(data[k]))s[k]=data[k]}catch{}
 const keys=new Set(),angles=new T.Euler(0,0,0,'YXZ'),pos=new V(...SPEC.world.spawn)
 let elapsed=0,manual=false,last=performance.now(),scale=1
 let saved
 function mode(m){
 if(s.mode==='film'&&saved)Object.assign(s,saved)
 if(m==='film')saved={night:s.night,azimuth:s.azimuth,elevation:s.elevation,time:s.time}

 s.mode=m;keys.clear();elapsed=0
 $('intro').hidden=m!=='intro';$('panel').hidden=m!=='studio';$('hud').hidden=m!=='walk'
 if(m!=='walk')document.exitPointerLock?.()
 }
 function walk(){mode('walk');gl.domElement.requestPointerLock()?.catch(()=>{})}
 $('enter').disabled=false;$('enter').textContent='Explore　↗'
 $('enter').onclick=()=>{sound();walk()};$('tour').onclick=()=>{sound();mode('film')}
 gl.domElement.onclick=()=>{if(s.mode==='walk'||s.mode==='film')walk()}
 onmousemove=e=>{if(document.pointerLockElement||(s.mode==='studio'&&e.target===gl.domElement&&e.buttons)){angles.y-=e.movementX*.002;angles.x=T.MathUtils.clamp(angles.x-e.movementY*.002,-1.52,1.52)}}
 for(const [k,[a,b]] of Object.entries(SPEC.controls)){
 $('sliders').insertAdjacentHTML('beforeend','<label>'+k.toUpperCase()+'<input id="'+k+'" type=range min="'+a+'" max="'+b+'" value="'+s[k]+'" step=".01"></label>')
 $(k).oninput=e=>{s[k]=+e.target.value;s.auto=false}
 }
 const action={e:()=>{if(!s.open||Math.abs(pos.z-14)>.52){s.open=!s.open;chime('A3')}},l:()=>{s.lights=!s.lights;chime('D5')},n:()=>{s.night=s.night>.5?0:1;s.auto=false},c:()=>s.mode==='studio'?walk():mode('studio'),v:()=>s.mode==='film'?walk():mode('film'),m:()=>{s.muted=!s.muted;mute(s.muted)}}
 for(const [id,k] of [['lamp','l'],['gate','e'],['back','c']])$(id).onclick=action[k]
 $('quality').onclick=()=>s.bloom=!s.bloom;$('quality').hidden=!BLOOM
 $('auto').onclick=()=>s.auto=!s.auto
 $('export').onclick=()=>{
 const a=document.createElement('a'),config=structuredClone(SPEC)
 for(const k in defaults)config.controls[k][2]=s[k]
 a.href=URL.createObjectURL(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}));a.download='summit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 $('save').onclick=()=>{localStorage.aether1=JSON.stringify(s);$('save').textContent='Saved'}
 $('reset').onclick=()=>{Object.assign(s,defaults);s.auto=false;localStorage.removeItem('aether1')}
 onkeydown=e=>{if(s.mode==='intro')return;const k=e.key.toLowerCase();keys.add(k);if(!e.repeat)action[k]?.()}
 onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
 let night=s.night,envNight=0
 function shot(t){
 const [a,b,target]=SPEC.shots[Math.floor(t/5)%SPEC.shots.length]
 cam.position.set(...a).lerp(new V(...b),t%5/5);cam.lookAt(...target)
 }
 function draw(dt,take){
 s.time+=dt;elapsed+=dt
 if(s.auto)s.night=.5-.5*Math.cos(s.time*.1)
 if(s.mode==="film"&&take==null)take=elapsed; if(take!=null){s.time=take;s.night=night=take/25;s.azimuth=.32+take*.046;s.elevation=.68+take*.015}
 night+=(s.night-night)*(1-Math.exp(-dt*2))
 s.door=T.MathUtils.clamp(s.door+dt*(s.open?1.35:-1.35),0,1)
 key.intensity=s.lights?5.6:0;for(const fn of updates)fn(s)
 uniforms.clock.value=s.time;uniforms.night.value=night
 uniforms.sun.value.set(SPEC.world.sun[0],SPEC.world.sun[1]-.35*night,SPEC.world.sun[2]).normalize()
 if(Math.abs(envNight-night)>.15){
 envNight=night;skyScene.add(sky);cube.update(gl,skyScene);capture.texture.needsPMREMUpdate=true;scene.add(sky)
 }
 sun.position.copy(uniforms.sun.value).multiplyScalar(55);sun.position.y=Math.max(5,10-7*night)
 sun.color.set(0xffc18a).lerp(new T.Color(0x82adff),night);sun.intensity=3.2-2.7*night
 ambient.intensity=.53-night*.37;scene.environmentIntensity=.32-.26*night
 scene.fog.color.set(0xf7ac95).lerp(new T.Color(0x374779),night)
 const v=new V()
 if(s.mode==='walk')v.set(+keys.has('d')-keys.has('a'),0,+keys.has('s')-keys.has('w')).normalize().applyAxisAngle(new V(0,1,0),angles.y).multiplyScalar(dt*(keys.has('shift')?5:3))
 pos.copy(nav.move(v,s.door))
 cam.position.copy(pos);cam.rotation.copy(angles)
 if(s.mode==='studio')for(const k in defaults)$(k).value=s[k]
 if(s.mode==='intro'){cam.position.set(-18+5*Math.sin(elapsed*.12),10,35);cam.lookAt(-5,4,6)}
 if(s.mode==='film'){shot(elapsed);if(elapsed>=25)mode('walk')}
 if(take!=null)shot(take)
 dust(dt);view.render(s)
 }
 window.rf={s,cam,scene,gl,pos,mode,draw,angles,freeze(){manual=true},view}
 let count=0,start=last
 function frame(now){
 if(manual)return
 draw(Math.min(.05,(now-last)/1000));last=now
 if(++count===120){if(now-start>4400&&scale>.65){scale-=.15;view.size(scale)}count=0;start=now}
 requestAnimationFrame(frame)
 }
 frame(performance.now())
}
