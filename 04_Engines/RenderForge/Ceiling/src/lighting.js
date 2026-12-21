import {pane} from '../core/pane.js'
import * as T from 'three'
import bytes from 'closed.raw'
import second from 'open.raw'
import {probes} from '../core/probes.js'
import {planar,boxProjection} from '../core/optics.js'
export function lighting(scene,gl,plan,s){
 const sky=new T.Mesh(new T.SphereGeometry(140,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;void main(){vec3 d=normalize(ray);float h=smoothstep(-.08,.49,d.y);
 vec3 l=mix(vec3(1.24,1.13,.96),vec3(.33,.59,.85),h)+vec3(1.8,1.55,1.25)*pow(max(0.,dot(d,normalize(vec3(-6.,6.,5.)))),12.);gl_FragColor=vec4(l,1.);}`}))
 sky.name='Sky';scene.add(sky)
 const [x,y,z,c,i]=plan.sun,sun=new T.DirectionalLight(c,i)
 sun.position.set(x*2,y*2,z*2);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:3,far:39});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.007;sun.shadow.bias=-.00007;sun.shadow.radius=1.65
 scene.add(sun)
 for(let [x,y,z,i,r] of plan.practicals){let l=new T.PointLight(plan.lighting.temperature,i,r);l.position.set(x,y,z);scene.add(l)}
 const fill=new T.HemisphereLight(0xfffaff,0xd6c0a6,.95)
 scene.add(fill)
 gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
 scene.updateMatrixWorld(true)
 // Approximate the sky visibility of packed foliage. Keep direct sun untouched.
 const canopy=scene.getObjectByName('Olea • shoots').material
 canopy.onBeforeCompile=h=>{
 h.vertexShader='varying float canopyY;\n'+h.vertexShader.replace('#include <project_vertex>',`
 vec4 leafPoint=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 leafPoint=instanceMatrix*leafPoint;
 #endif
 canopyY=(modelMatrix*leafPoint).y;
 #include <project_vertex>`)
 h.fragmentShader='varying float canopyY;\n'+h.fragmentShader.replace('#include <lights_fragment_end>',`
 float access=mix(.88,mix(.18,.58,smoothstep(1.8,4.3,canopyY)),smoothstep(1.1,1.55,canopyY));
 irradiance*=access;iblIrradiance*=access;radiance*=access;
 #include <lights_fragment_end>`)
 }
 const panes=[]
 scene.traverse(o=>{if(o.isMesh&&o.material.transparent){panes.push(o);o.visible=false}})
 function probe(x,y,z){
 const env=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
 const cube=new T.CubeCamera(.05,200,env);cube.position.set(x,y,z);cube.update(gl,scene)
 return env.texture
 }
 scene.environment=probe(...plan.probes.garden);scene.environmentIntensity=.72
 const indoor=probe(...plan.probes.living),wash=probe(...plan.probes.bath),bed=probe(...plan.probes.bedroom)
 for(let o of panes){o.visible=true;o.material.customProgramCacheKey=()=>o.userData.assembly==="bath"?"shower":"window";o.material.envMapIntensity=1.1;o.material.forceSinglePass=true;o.material.side=T.FrontSide
 const live=o.userData.assembly==='bath'&&plan.resources?pane(o,s):null
 o.material.onBeforeCompile=h=>{
 h.uniforms.paneProbe={value:scene.environment};h.uniforms.showerProbe={value:wash};h.uniforms.loungeProbe={value:indoor};h.uniforms.bedProbe={value:bed}
 h.vertexShader='varying vec3 panePoint;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npanePoint=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader='varying vec3 panePoint;uniform samplerCube paneProbe,showerProbe,loungeProbe,bedProbe;\n'+boxProjection+'\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 bool screen=${o.userData.assembly==='bath'?'true':'false'};
 // Single front surface of a closed 12 mm slab, air on both sides. The
 // far interface contributes incoherent Fresnel, with no refraction offset.
 float mu=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
 float f=.041285+.958715*pow(1.-mu,5.);
 float R=2.*f/(1.+f);
 float path=.012*inversesqrt(1.-(1.-mu*mu)/(1.51*1.51));
 float loss=(1.-R)*(1.-exp(-path*(screen?.49:.72)));
 diffuseColor.a=R+loss;
 vec3 rd=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 vec3 nw=inverseTransformDirection(normal,viewMatrix);
 bool inward=dot(panePoint.xz,nw.xz)<0.;
 vec3 local;
 if(screen || (inward&&panePoint.x>1.05&&panePoint.z<-.61)){
 rd=boxDir(rd,panePoint,vec3(1.06,0.,-2.85),vec3(4.53,2.78,-.62),vec3(${plan.probes.bath.join(',')}));
 local=textureCube(showerProbe,rd).rgb;
 }else if(inward&&panePoint.x>1.05){
 rd=boxDir(rd,panePoint,vec3(1.06,0.,-.60),vec3(4.53,2.78,2.85),vec3(${plan.probes.bedroom.join(',')}));
 local=textureCube(bedProbe,rd).rgb;
 }else if(inward){
 rd=boxDir(rd,panePoint,vec3(${-4.53-plan.params.length+9},0.,-2.85),vec3(1.04,2.78,2.85),vec3(${plan.probes.living.join(',')}));
 local=textureCube(loungeProbe,rd).rgb;
 }else local=textureCube(paneProbe,rd).rgb;
 outgoingLight=mix(local,outgoingLight,.055)*R/(R+loss);
 #include <opaque_fragment>`);live?.(h)}}
 const closed=probes(bytes,plan.grid),open=probes(second,plan.grid),gain={value:1},progress={value:0}
 s.probeStats=[closed.stats,open.stats]
 const {lo,hi,walls}=plan.grid
 const div=(walls[0]-lo[0])/closed.step[0],wet=(walls[1]-lo[2])/closed.step[2]
 const seen=new Set()
 for(let [key,f] of Object.entries(plan.assemblies)){
 if(f.zone==='garden')continue
 scene.getObjectByName(key).traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||o.isInstancedMesh)return
 const m=o.material
 if(f.zone==='rooms'){o.material=m.clone();o.material.envMap=key==="bath"?wash:key==="bedroom"?bed:indoor;o.material.envMapIntensity=.95}
 const p=o.material
 if(seen.has(p))return
 seen.add(p)
 const optics=p.name===plan.mirror.material?planar(o,plan.mirror,s):null
 p.customProgramCacheKey=()=> optics?'planar':key==='bath'?'wash-gi':'solace-gi'
 p.onBeforeCompile=h=>{
 Object.assign(h.uniforms,{ambientField:closed.sky,bounceField:closed.bounce,openSky:open.sky,openBounce:open.bounce,opening:progress,gi:gain})
 h.vertexShader='varying vec3 worldPt;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldPt=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',`
 getPointLightInfo( pointLight, geometryPosition, directLight );
 // Analytic umbra from the spherical pendant diffuser.
 if(pointLight.distance==4.0){
 vec3 toOpal=normalize(worldPt-vec3(${plan.practicals[0].slice(0,3).join(',')}));
 directLight.color*=1.-smoothstep(.32,.48,toOpal.y);
 }`))
 h.fragmentShader=`varying vec3 worldPt;
 uniform highp sampler3D ambientField,bounceField,openSky,openBounce;
 uniform float gi,opening;
 vec3 readAxis(vec3 p,float k){
 p.z=(p.z+k)/6.;
 vec4 a=texture(ambientField,p);
 vec3 base=a.rgb+gi*texture(bounceField,p).rgb;
 if(opening>.001)return mix(base,texture(openSky,p).rgb+gi*texture(openBounce,p).rgb,opening);
 return base;}
 `+h.fragmentShader.replace('#include <lights_fragment_end>',`
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 float weight=1.-smoothstep(0.,.14,max(max(worldPt.x-4.34,${lo[0]-.06}-worldPt.x),abs(worldPt.z)-2.64));
 // The recessed portal loses sky solid angle toward the back of the reveal.
 float cavity=(1.-smoothstep(.64,.76,abs(worldPt.x+.065)))*smoothstep(2.65,2.735,worldPt.z)*(1.-smoothstep(2.87,3.55,worldPt.z))*(1.-smoothstep(2.30,2.39,worldPt.y));
 weight=mix(weight,0.,cavity);
 // Eave and jambs limit sky in the perforations at the west end.
 float shade=(1.-smoothstep(.44,.55,abs(worldPt.x+${4.36+plan.params.length-9})))*(1.-smoothstep(.12,.15,abs(worldPt.z-4.128)));
 irradiance*=1.-shade*.42;iblIrradiance*=1.-shade*.42;
 irradiance*=1.-.575*cavity;iblIrradiance*=1.-.575*cavity;radiance*=1.-.54*cavity;
 if(weight>.0){
 vec3 grid=clamp((worldPt+.08*wn-vec3(${lo.join(',')}))/vec3(${closed.step.join(',')}),vec3(.0),vec3(35.,9.,21.));
 // Don't let hardware trilinear filtering straddle the opposite side of a partition.
 if(worldPt.x<${walls[0]})grid.x=min(grid.x,${Math.floor(div)}.);
 else {
 grid.x=max(grid.x,${Math.ceil(div)}.);
 grid.z=worldPt.z<${walls[1]}?min(grid.z,${Math.floor(wet)}.):max(grid.z,${Math.ceil(wet)}.);
 }
 vec3 pt=(grid+.5)/vec3(36.,10.,22.);
 vec3 axis=vec3(1.,3.,5.)-step(vec3(0.),wn);
 vec3 w=wn*wn;
 vec3 li=w.x*readAxis(pt,axis.x)+w.y*readAxis(pt,axis.y)+w.z*readAxis(pt,axis.z);
 // The interior shower faces the washroom clerestory. Both interfaces now
 // attenuate the bake. Preserve a reduced local specular-environment fill.
 float shower=${key==='bath'?'smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z))':'0.'};
 li+=.18*shower*iblIrradiance/PI;
 irradiance=mix(irradiance,PI*li*vec3(1.045,1.10,1.18),weight);iblIrradiance*=1.-weight;
 }
 #include <lights_fragment_end>`)
 optics?.(h)
 };p.needsUpdate=true
 })
 }
 return ()=>{gain.value=s.gi;progress.value=s.door}
}
