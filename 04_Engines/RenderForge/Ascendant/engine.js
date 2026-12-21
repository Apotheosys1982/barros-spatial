import {prepareInk} from './surface.js'
import vistas from './views.json'
import {prepare} from './finish.js'
import {salon} from "./salon.js"
import * as T from 'three'
import {backend} from './hdr.js'
import {install} from './transport.js'
import {navigation,motes,sound,chime,mute} from './systems.js'
const $=id=>document.getElementById(id),V=T.Vector3
export async function run(plugins){
 await prepare();await prepareInk()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.045,950),view=backend(scene,cam),gl=view.gl
 const nav=await navigation(SPEC.world.spawn),updates=[]
 for(const create of plugins){const m=await create(scene,nav.block);if(typeof m==='function')updates.push(m)}
 await salon(scene,nav.block);const key=new T.SpotLight(0xffd8a3,0,10,1.09,.78,2)
 key.position.set(-6,2.63,11.45);key.target.position.set(-6,0,11.1)
 key.castShadow=true;key.shadow.mapSize.setScalar(PROFILE.shadow);key.shadow.normalBias=.009;key.shadow.bias=-.0003;key.shadow.radius=5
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
 const capture=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,900,capture),skyScene=new T.Scene()
 skyScene.add(sky);cube.update(gl,skyScene);scene.environment=capture.texture;scene.add(sky,mist)
 const defaults=Object.fromEntries(Object.entries(SPEC.controls).map(([k,v])=>[k,v[2]]))
 const s={...defaults,time:0,lights:true,door:0,open:false,bloom:false,mode:'intro',auto:false,muted:false}
 try{const data=JSON.parse(localStorage.rfascendant8);for(const [k,[a,b]] of Object.entries(SPEC.controls))if(data[k]>=a&&data[k]<=b&&Number.isFinite(data[k]))s[k]=data[k]}catch{}
 s.night=0;s.exposure=1.08
 const U=install(scene)
 
 const keys=new Set(),angles=new T.Euler(0,0,0,'YXZ'),pos=new V(...SPEC.world.spawn)
 let elapsed=0,manual=false,last=performance.now(),scale=1
 let saved,plate=0
 const stations=[
 ['Meridian',[-7.1,1.17,13.42],[-4.05,.61,11.22],48],
 ['Arc',[-6.44,1.07,11.57],[-7.68,.52,12.06],55],
 ['Cairn',[-6.4,.82,12.56],[-5.96,.37,11.21],53],
 ['Hearth',[-4.95,1.1,11.5],[-6,1.25,8.1],52],
 ['Archive',[-7.25,1.51,11.45],[-8.79,1.92,8.17],65],
 ['Equinox',[-5.26,1.66,3.32],[0,3.27,0],68],
 ['Sidereal',[3.8,1.42,1.6],[6.55,.79,0],46],
 ['Copper',[-7.28,1.81,13.35],[-6,2.95,11.2],58],
 ['Spiders',[-5.7,1.62,10.22],[-7.65,2.1,14],65],
 ['Meridian wall',[6.3,1.54,13.24],[6,1.87,7.8],58]]

 function mode(m){
 if(m==='walk')panel()
 if(s.mode==='film'&&saved)Object.assign(s,saved)
 if(m==='film')saved={night:s.night,azimuth:s.azimuth,elevation:s.elevation,time:s.time}

 s.mode=m;keys.clear();elapsed=0
 $('intro').hidden=m!=='intro';$('panel').hidden=m!=='studio';$('hud').hidden=m!=='walk'
 if(m!=='walk')document.exitPointerLock?.()
 }
 function walk(){mode('walk');gl.domElement.requestPointerLock()?.catch(()=>{})}
 $('enter').disabled=false;$('enter').textContent='Explore　↗'
 $('enter').onclick=()=>{sound();walk()};$('tour').onclick=()=>{sound();mode('film')}
 gl.domElement.onclick=()=>{if(s.mode==='walk'||s.mode==='film'||s.mode==='detail'||s.mode==='fixed'||s.mode==='seat')walk()}
 onmousemove=e=>{if(document.pointerLockElement||(s.mode==='studio'&&e.target===gl.domElement&&e.buttons)){angles.y-=e.movementX*.002;angles.x=T.MathUtils.clamp(angles.x-e.movementY*.002,-1.52,1.52)}}
 for(const [k,[a,b]] of Object.entries(SPEC.controls)){
 $('sliders').insertAdjacentHTML('beforeend','<label>'+k.toUpperCase()+'<input id="'+k+'" type=range min="'+a+'" max="'+b+'" value="'+s[k]+'" step=".01"></label>')
 $(k).oninput=e=>{s[k]=+e.target.value;s.auto=false}
 }
 for(const key of ['night','exposure'])$(key).parentElement.hidden=true
 const panel=()=>{ $('hud').textContent='G  Bounce '+(U.bounceSwitch.value?'ON':'OFF')+'   ·   B  Direct '+(U.directSwitch.value?'ON':'OFF')+'   ·   O  AO '+(U.aoSwitch.value?'ON':'OFF')+'   ·   I  '+['Final','Lightmap','Probes','Visibility'][U.debugGI.value]+'   ·   Q  Vistas   ·   1–0  Assets   ·   J  Sofa   ·   H  Lounge   ·   C  Studio   ·   E  Door   ·   '+gl.domElement.width+'×'+gl.domElement.height }
 const masks=[]
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.transparent&&o.material.map)masks.push(o)})
 const toggle=k=>{U[k].value=1-U[k].value;if(k==='aoSwitch')for(const o of masks)o.visible=!!U.aoSwitch.value;panel()}
 const action={j:()=>{s.mode==='seat'?walk():mode('seat');$('hud').hidden=false},h:()=>{s.mode==='fixed'?walk():mode('fixed');$('hud').hidden=false},g:()=>toggle('bounceSwitch'),b:()=>toggle('directSwitch'),o:()=>toggle('aoSwitch'),i:()=>{U.debugGI.value=(U.debugGI.value+1)%4
 scene.traverse(o=>{if((o.isMesh||o.isPoints)&&(!o.material?.isMeshStandardMaterial||o.name==='Meridian Range')){
 if(U.debugGI.value===1)o.userData.wasVisible=o.visible
 o.visible=U.debugGI.value===0?o.userData.wasVisible:false
 }});panel()},e:()=>{if(!s.open||Math.abs(pos.z-14)>.52){s.open=!s.open;chime('A3')}},l:()=>{s.lights=!s.lights;chime('D5')},n:()=>{s.night=s.night>.5?0:1;s.auto=false},c:()=>s.mode==='studio'?walk():mode('studio'),v:()=>s.mode==='film'?walk():mode('film'),m:()=>{s.muted=!s.muted;mute(s.muted)}}
 stations.forEach(([title],i)=>action[(i+1)%10]=()=>{
  if(s.mode==='studio')return
  if(s.mode==='detail'&&plate===i)return walk()
  plate=i;mode('detail')
  $('hud').textContent=title+'    ·    1–0  Change view    ·    Click to walk'
  $('hud').hidden=false
 })
 let vista=0
 action.q=()=>{plate=10+vista;mode('detail');$('hud').textContent='ASCENDANT    /    '+vistas[vista][0].toUpperCase()+'     ·    Q   Next     ·    Click to walk';$('hud').hidden=false;vista=(vista+1)%vistas.length}
 stations.push(...vistas)
 action.l=action.b;action.n=()=>{};panel();addEventListener('resize',panel)
 for(const [id,k] of [['lamp','l'],['gate','e'],['back','c']])$(id).onclick=action[k]
 $('quality').onclick=action.o
 $('auto').onclick=action.g
 $('export').onclick=()=>{
 const a=document.createElement('a'),config=structuredClone(SPEC)
 for(const k in defaults)config.controls[k][2]=s[k]
 a.href=URL.createObjectURL(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}));a.download='summit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 $('save').onclick=()=>{localStorage.rfascendant8=JSON.stringify(s);$('save').textContent='Saved'}
 $('reset').onclick=()=>{Object.assign(s,defaults);s.auto=false;s.night=0;s.exposure=1.08;localStorage.removeItem('rfascendant8')}
 onkeydown=e=>{if(s.mode==='intro')return;const k=e.key.toLowerCase();keys.add(k);if(!e.repeat)action[k]?.()}
 onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
 let shadowKey;gl.shadowMap.autoUpdate=false
 let night=s.night,envNight=0
 function shot(t){
 const [a,b,target]=SPEC.shots[Math.floor(t/5)%SPEC.shots.length]
 cam.position.set(...a).lerp(new V(...b),t%5/5);cam.lookAt(...target)
 }
 function draw(dt,take){
 s.time+=dt;elapsed+=dt
 
 if(s.mode==="film"&&take==null)take=elapsed; if(take!=null){s.time=take;s.night=night=0;s.azimuth=.32+take*.046;s.elevation=.68+take*.015}
 night+=(s.night-night)*(1-Math.exp(-dt*2))
 s.door=T.MathUtils.clamp(s.door+dt*(s.open?1.35:-1.35),0,1)
 const next=[s.door,s.azimuth,s.elevation,s.lights,s.mode==='intro',night].join(',')
 if(shadowKey!==next){gl.shadowMap.needsUpdate=true;shadowKey=next}
 key.intensity=s.lights?5.6:0;for(const fn of updates)fn(s.mode==='intro'?{...s,azimuth:2.49}:s)
 uniforms.clock.value=0;uniforms.night.value=night
 uniforms.sun.value.set(SPEC.world.sun[0],SPEC.world.sun[1]-.35*night,SPEC.world.sun[2]).normalize()
 if(Math.abs(envNight-night)>.15){
 envNight=night;skyScene.add(sky);cube.update(gl,skyScene);capture.texture.needsPMREMUpdate=true;scene.add(sky)
 }
 sun.position.copy(uniforms.sun.value).multiplyScalar(55);
 sun.color.set(0xffc18a).lerp(new T.Color(0x82adff),night);sun.intensity=5.2
 ambient.intensity=.53;scene.environmentIntensity=.32-.26*night
 scene.fog.color.set(0xf7ac95).lerp(new T.Color(0x374779),night)
 const v=new V()
 if(s.mode==='walk')v.set(+keys.has('d')-keys.has('a'),0,+keys.has('s')-keys.has('w')).normalize().applyAxisAngle(new V(0,1,0),angles.y).multiplyScalar(dt*(keys.has('shift')?5:3))
 pos.copy(nav.move(v,s.door))
 cam.position.copy(pos);cam.rotation.copy(angles)
 if(s.mode==='fixed'){cam.position.set(-6,1.22,13.78);cam.lookAt(-6,1.4,8)}
 if(s.mode==='seat'){cam.position.set(-7.1,1.17,13.42);cam.lookAt(-4.05,.61,11.22)}
 if(s.mode==='detail'){const [,eye,aim]=stations[plate];cam.position.set(...eye);cam.lookAt(...aim)}
 const lens=s.mode==='detail'?stations[plate][3]:s.mode==='seat'?48:s.mode==='fixed'?73:65
 if(cam.fov!==lens){cam.fov=lens;cam.updateProjectionMatrix()}
 if(s.mode==='studio')for(const k in defaults)$(k).value=s[k]
 if(s.mode==='intro'){cam.position.set(-19+3*Math.sin(elapsed*.097),2.4,28.5);cam.lookAt(-4.2,3.4,5)}
 if(s.mode==='film'){shot(elapsed);if(elapsed>=25)mode('walk')}
 if(take!=null)shot(take)
 dust(dt);view.render(s)
 }
 for(const fn of updates)fn(s)
 draw(0)
 // Capture the built interior once, before assigning the reflection map.
 const room=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType}),probe=new T.CubeCamera(.04,900,room)
 probe.position.set(-5.95,1.55,11.25);probe.update(gl,scene)
 const chamber=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),skyport=new T.CubeCamera(.04,900,chamber)
 skyport.position.set(3.36,2.07,1.7);skyport.update(gl,scene)
 const suite=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType}),east=new T.CubeCamera(.04,900,suite)
 east.position.set(6,1.55,11.25);east.update(gl,scene)
 const horizon=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType}),outlook=new T.CubeCamera(.15,900,horizon)
 outlook.position.set(-1,6,16);outlook.update(gl,scene)
 scene.traverse(o=>{const m=o.material
 if(m?.isMeshStandardMaterial && (m.isMeshPhysicalMaterial || m.normalMap || m.roughnessMap)){
 if(m.userData?.ink || o.parent.name==='Solstice • terrace'){
 const inside=o.userData.suite || o.parent.name==='Vesper'
 m.envMap=inside?suite.texture:horizon.texture;m.envMapIntensity=inside?.95:1.16;m.needsUpdate=true;return
 }
 let science=false
 o.traverseAncestors(p=>{if(p.name==='telescope'||p.name==='console'||p.name==='Meridian • gallery')science=true})
 m.envMap=science?chamber.texture:m.name==="Laminated east"?suite.texture:room.texture;m.envMapIntensity=science?(m.metalness>.5?1.52:1.08):m.transparent?1.62:m.name==="Oiled walnut"?1.24:.64;m.needsUpdate=true
 }})
 window.rf={U,s,cam,scene,gl,pos,mode,draw,angles,freeze(){manual=true},view}
 let count=0,start=last
 function frame(now){
 if(manual)return
 draw(Math.max(0,Math.min(.05,(now-last)/1000)));last=now
 
 requestAnimationFrame(frame)
 }
 frame(performance.now())
}
