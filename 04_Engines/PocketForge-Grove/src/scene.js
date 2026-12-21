import * as T from 'three'
import {buildWorld} from './art.js'
import {actor,atlas} from './sprites.js'
export const climates={morning:[0xffe5bb,0x95d8ff,1.92,1.85,.12,0x95ccce],midday:[0xfff4d6,0xbfe7ff,2.34,1.83,0,0x9cbad2],golden:[0xffbc73,0xb5dfff,2.44,1.7,.34,0xc9999a],dusk:[0xfe9d86,0xa4bcff,1.53,1.66,.64,0x84759f],night:[0x8caeff,0x9dbdff,1.22,1.09,1,0x273169],rain:[0xbac9ef,0xb0c8ef,1.04,1.68,.52,0x67899e]}
const rad=Math.PI/180,V=(...a)=>new T.Vector3(...a),lerp=T.MathUtils.lerp
export function stage(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 renderer.info.autoReset=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const rt=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}),small=new T.WebGLRenderTarget(1,1,{type:rt.texture.type,depthBuffer:false})
 const fx=new T.Scene(),cam2=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const sh=new T.ShaderMaterial({uniforms:{pip:{value:new T.Vector2()},pipSize:{value:0},cut:{value:null},outlined:{value:false},src:{value:rt.texture},blur:{value:small.texture},stepUV:{value:new T.Vector2()},down:{value:false},dof:{value:1},shine:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 v; uniform sampler2D src,blur,cut;uniform vec2 pip;uniform float pipSize;uniform bool outlined; uniform vec2 stepUV; uniform bool down;uniform float dof,shine;
 void main(){
 vec3 a=texture2D(src,v).rgb;
 if(down){vec2 h=stepUV*2.2;gl_FragColor=vec4((a*2.+texture2D(src,v+h).rgb+texture2D(src,v-h).rgb+texture2D(src,v+h*vec2(1.,-1.)).rgb+texture2D(src,v+h*vec2(-1.,1.)).rgb)/6.,1.);return;}
 if(dof+shine>0.){
 vec2 j=stepUV*3.1;vec3 b=(texture2D(blur,v+j).rgb+texture2D(blur,v-j).rgb+texture2D(blur,v).rgb*2.+texture2D(blur,v+vec2(j.x,-j.y)).rgb+texture2D(blur,v+vec2(-j.x,j.y)).rgb)/6.;
 a=mix(a,b,dof*.91*smoothstep(.31,.51,abs(v.y-.47)))+max(b-.56,vec3(0.))*.48*shine;}
 a*=1.18-.96*dot(v-.5,v-.5);
 a=mix(vec3(dot(a,vec3(.299,.587,.114))),a,1.12);
 if(outlined){
   vec2 d=stepUV*1.25;
   float m=texture2D(cut,v).r;
   float lo=min(min(texture2D(cut,v+vec2(d.x,0.)).r,texture2D(cut,v-vec2(d.x,0.)).r),
                min(texture2D(cut,v+vec2(0.,d.y)).r,texture2D(cut,v-vec2(0.,d.y)).r));
   float hi=max(max(texture2D(cut,v+vec2(d.x,0.)).r,texture2D(cut,v-vec2(d.x,0.)).r),
                max(texture2D(cut,v+vec2(0.,d.y)).r,texture2D(cut,v-vec2(0.,d.y)).r));
   float rim=smoothstep(.38,.56,length((v-pip)/stepUV*vec2(1.4,1.))/pipSize);
   a=mix(a,vec3(.018,.041,.065),rim*.72*(hi-m));
   a=mix(a,vec3(1.,.85,.5),rim*.98*(m-lo));
 }
 gl_FragColor=vec4(a+vec3(.007,.004,.018),1.);
 #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),sh);fx.add(quad)
 let animate,scene,cam,land,ripple,sun,sky,lights,weather,actors,m,opt={},time=0,look=V(),persp=new T.PerspectiveCamera(),ortho=new T.OrthographicCamera(),night=0,w,h,cache=new Map(),phase
 const clear=()=>{if(!scene)return;const freed=new Set()
  scene.traverse(o=>{for(let a of [o.geometry,o.material?.map,o.material,o.shadow,o.isInstancedMesh?o:null])if(a&&!freed.has(a)){a.dispose();freed.add(a)}})
  land.cover.dispose();scene.clear()
 }
 function load(map,options={}){
  clear();m=map;opt={light:m.light,density:16,n:48,dirs:8,pitch:32,fov:28,zoom:1,shadow:true,contact:true,dof:true,bloom:true,lights:4,...options}
  scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(scene.background,23,45)
  // The outer grass belt is also available to the traversal controller.
  const ext=opt.apron&&!m.room?{...m,W:m.W+3,H:m.H+5,tile:(x,z)=>m.tile(x,z)||{kind:'grass',y:-.14}}:m
  land=buildWorld(ext,scene,opt)
  ripple=new T.Mesh(new T.RingGeometry(.35,.38,20),new T.MeshBasicMaterial({color:0xb9f6ec,transparent:true,opacity:.75,depthWrite:false}))
  ripple.rotation.x=-Math.PI/2;scene.add(ripple)
  sun=new T.DirectionalLight();sky=new T.HemisphereLight(0xffffff,0xd698b8)
  sun.position.set(-7,12,5);sun.castShadow=true;sun.shadow.mapSize.setScalar(opt.quality||1024)
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:.1,far:37});sun.shadow.normalBias=.026;sun.shadow.bias=-.00032;sun.shadow.radius=1.5
  scene.add(sun,sky);lights=Array.from({length:opt.lights},()=>{let l=new T.PointLight(0xff9a40,0,5.5,1.6);scene.add(l);return l})
  actors={}
  for(let o of [{id:'player',asset:'tabby'},...m.objects.filter(o=>['tabby','hare','otter'].includes(o.asset))]){
   let key=[o.asset,opt.n,opt.dirs].join()
   if(!cache.has(key))cache.set(key,atlas(o.asset,opt.n,opt.dirs))
   actors[o.id]=actor(o.asset,cache.get(key),scene,opt.filter)
  }
  animate=opt.motion?.(scene,actors.player)
  let geo=new T.BufferGeometry(),p=new Float32Array(3*450)
  for(let i=0;i<p.length;i++)p[i]=(Math.sin(i*3517.42)+Math.cos(i*13.92))*6
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  weather=new T.Points(geo,new T.PointsMaterial({color:0xffe876,size:.083,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}))
  scene.add(weather);look.set(m.spawn[0],0,m.spawn[1]-1.8);phase=null
  return api
 }
 function draw(dt,states=[],flags={},focus=null){
  const start=performance.now();renderer.info.reset()
  const W=Math.round((canvas.clientWidth||800)*(opt.pixelRatio||1)),H=Math.round((canvas.clientHeight||500)*(opt.pixelRatio||1))
  if(w!==W||h!==H){w=W;h=H;renderer.setSize(w,h,false);rt.setSize(w,h);small.setSize(w>>1,h>>1);sh.uniforms.stepUV.value.set(1/w,1/h)}
  time+=dt
  let state=states[0],target=focus||[state?.x??0,(state?.y??0)+(state?.jump||0)*.74,(state?.z??0)-1.8]
  const horizontal=Math.max(0,m.W+(m.room?0:3)-Math.min(3,2.2*w/h/opt.zoom)),vertical=Math.max(0,m.H+(m.room?0:5)-1.4)
  if(focus)look.set(...focus)
  else look.lerp(V(T.MathUtils.clamp(target[0],-horizontal,horizontal),target[1],T.MathUtils.clamp(target[2],-vertical,vertical)),1-Math.exp(-dt*6))
  const span=(m.room?7.9:10.2)/opt.zoom*Math.max(1,Math.min(1.16,.94*h/w)),a=opt.pitch*rad,d=.5*span/Math.tan((opt.fov||28)*rad*.5)
  cam=opt.fov?persp:ortho;Object.assign(cam,{fov:opt.fov,aspect:w/h,near:.1,far:80,top:span/2,bottom:-span/2,left:-span*w/h/2,right:span*w/h/2})
  cam.position.set(0,d*Math.sin(a),d*Math.cos(a)).add(look);cam.lookAt(look);cam.updateProjectionMatrix()
  const mode=opt.light,rain=mode==='rain',data=climates[mode]||climates.golden
  let mix=phase?1-Math.exp(-dt*2):1;phase=mode
  sun.color.lerp(new T.Color(data[0]),mix);sky.color.lerp(new T.Color(data[1]),mix);scene.background.lerp(new T.Color(data[5]),mix)
  sun.intensity=lerp(sun.intensity,data[2],mix);sky.intensity=lerp(sky.intensity,data[3],mix);night=lerp(night,data[4],mix)
  scene.fog.color.copy(scene.background);if(m.room)scene.background.set(0x101929);scene.fog.near=d+1;scene.fog.far=d+(rain?17:25)
  land.lights.sort((a,b)=>a[0].distanceToSquared(look)-b[0].distanceToSquared(look))
  lights.forEach((l,i)=>{const row=land.lights[i];if(row){l.position.copy(row[0]);l.intensity=row[1]*(2+night*6)}})
  land.tick(time,night,flags)
  weather.position.y=5-(time*(rain?8:.24))%7;weather.material.size=rain?.057:.084;weather.material.color.set(rain?0xafe4ff:0xffd057);weather.geometry.setDrawRange(0,rain?450:148)
  for(const [id,act] of Object.entries(actors)){
   const f=states.find(s=>s.id===id)||m.byId.get(id)||{x:0,z:0}
   act.pose(f.x,f.y??m.floor(f.x,f.z),f.z,f.dir||0,f.pose||'idle',f.clock??time,cam,sun.position,f.jump||0,opt.shadow,opt.contact)
  }
  ripple.visible=!!state?.wading
  if(ripple.visible){
   const wave=(time*1.7)%1
   ripple.position.set(state.x,state.y+.029,state.z)
   ripple.scale.setScalar(.65+wave*.93);ripple.material.opacity=.9*(1-wave)
   actors.player.body.position.y-=.13
  }
  animate?.(state?.action)
  sun.castShadow=opt.shadows!==false;renderer.shadowMap.autoUpdate=sun.castShadow
  const u=sh.uniforms;u.dof.value=+opt.dof;u.shine.value=+opt.bloom
  const shown=land.cover.update(renderer,cam,actors.player.body,!!state&&!focus,w,h,state?.support)
  if(shown){
   const foot=actors.player.body.position.clone(),base=foot.clone().project(cam)
   foot.y+=actors.player.body.scale.y;foot.project(cam)
   u.pip.value.set(.5+.25*(base.x+foot.x),.5+.25*(base.y+foot.y))
   u.pipSize.value=Math.max(1,(foot.y-base.y)*h*.5)
  }
  u.outlined.value=shown;u.cut.value=shown?land.cover.target.texture:null
  renderer.setRenderTarget(rt);renderer.render(scene,cam)
  if(opt.dof||opt.bloom){u.down.value=true;u.blur.value=null;renderer.setRenderTarget(small);renderer.render(fx,cam2)}
  u.down.value=false;u.blur.value=small.texture;renderer.setRenderTarget(null);renderer.render(fx,cam2)
  const i=renderer.info
  api.stats={cpu:performance.now()-start,calls:i.render.calls,triangles:i.render.triangles,textures:i.memory.textures,geometry:i.memory.geometries,actors:Object.keys(actors).length,lights:lights.length,shadow:+sun.castShadow,load:land.ms}
 }
 const api={renderer,load,draw,get opt(){return opt},get scene(){return scene},get land(){return land},get cam(){return cam},get map(){return m},dispose(){clear();cache.clear();rt.dispose();small.dispose();quad.geometry.dispose();sh.dispose();renderer.dispose()}}
 return api
}
