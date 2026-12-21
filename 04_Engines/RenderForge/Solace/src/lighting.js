import * as T from 'three'
import bytes from '../field.raw'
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
 for(let [x,y,z,i,r] of plan.practicals){let l=new T.PointLight(0xffcf93,i,r);l.position.set(x,y,z);scene.add(l)}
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
 scene.environment=probe(0,1.58,4.6);scene.environmentIntensity=.72
 const indoor=probe(-1.24,1.5,.5),wash=probe(1.9,1.57,-2.35)
 for(let o of panes){o.visible=true;o.material.envMapIntensity=1.1;o.material.forceSinglePass=true
 o.material.onBeforeCompile=h=>{
 h.uniforms.paneProbe={value:scene.environment};h.uniforms.showerProbe={value:wash}
 h.vertexShader='varying vec3 panePoint;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npanePoint=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader='varying vec3 panePoint;uniform samplerCube paneProbe,showerProbe;\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 bool screen=panePoint.x>3.27 && panePoint.x<3.32 && panePoint.z<-.6;
 float F=(screen?.038:.061)+.88*pow(1.-abs(dot(normal,normalize(vViewPosition))),5.);
 diffuseColor.a=F;
 vec3 rd=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight=(screen?textureCube(showerProbe,rd):textureCube(paneProbe,rd)).rgb*.89+outgoingLight*.11;
 #include <opaque_fragment>`)}}
 const raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
 // Separable filter with hard stops at the bedroom and washroom partitions.
 for(const [stride,dim] of [[1,36],[36,10],[360,22]]){
 const src=raw.slice()
 for(let j=0;j<src.length/8;j++){
 const x=j%36,z=Math.floor(j/360)%22,n=Math.floor(j/stride)%dim
 let a=n>0,b=n<dim-1
 if(stride===1){if(x===22)a=false;if(x===21)b=false}
 if(stride===360&&x>=22){if(z===9)a=false;if(z===8)b=false}
 for(let k of [0,1,2,4,5,6]){
 const id=j*8+k
 raw[id]=(src[id]*2+(a?src[id-stride*8]:0)+(b?src[id+stride*8]:0))/(2+a+b)
 }
 }
 }
 function field(offset){
 const a=new Uint16Array(raw.length/2)
 for(let i=0;i<a.length;i++)a[i]=T.DataUtils.toHalfFloat(Math.min(2,raw[(i>>2)*8+offset+i%4]))
 let t=new T.Data3DTexture(a,36,10,132);t.type=T.HalfFloatType;t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
 }
 const ambient={value:field(0)},bounce={value:field(4)},gain={value:1}
 const seen=new Set()
 for(let [key,f] of Object.entries(plan.assemblies)){
 if(f.zone==='garden')continue
 scene.getObjectByName(key).traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||o.isInstancedMesh)return
 const m=o.material
 if(f.zone==='rooms'){o.material=m.clone();o.material.envMap=key==="bath"?wash:indoor;o.material.envMapIntensity=.95}
 const p=o.material
 if(seen.has(p))return
 seen.add(p)
 p.customProgramCacheKey=()=> key==='bath'?'wash-gi':'solace-gi'
 p.onBeforeCompile=h=>{
 Object.assign(h.uniforms,{ambientField:ambient,bounceField:bounce,gi:gain})
 h.vertexShader='varying vec3 worldPt;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldPt=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',`
 getPointLightInfo( pointLight, geometryPosition, directLight );
 // Analytic umbra from the spherical pendant diffuser.
 if(pointLight.distance==4.0){
 vec3 toOpal=normalize(worldPt-vec3(-1.76,1.81,-.68));
 directLight.color*=1.-smoothstep(.32,.48,toOpal.y);
 }`))
 h.fragmentShader=`varying vec3 worldPt;
 uniform highp sampler3D ambientField,bounceField;
 uniform float gi;
 vec3 readAxis(vec3 p,float k){
 p.z=(p.z+k)/6.;
 vec4 a=texture(ambientField,p);
 return a.rgb+gi*texture(bounceField,p).rgb;}
 `+h.fragmentShader.replace('#include <lights_fragment_end>',`
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 float weight=1.-smoothstep(0.,.14,max(abs(worldPt.x)-4.34,abs(worldPt.z)-2.64));
 // The recessed portal loses sky solid angle toward the back of the reveal.
 float cavity=(1.-smoothstep(.64,.76,abs(worldPt.x+.065)))*smoothstep(2.65,2.735,worldPt.z)*(1.-smoothstep(2.87,3.55,worldPt.z))*(1.-smoothstep(2.30,2.39,worldPt.y));
 weight=mix(weight,0.,cavity);
 // Eave and jambs limit sky in the perforations at the west end.
 float shade=(1.-smoothstep(.44,.55,abs(worldPt.x+4.36)))*(1.-smoothstep(.12,.15,abs(worldPt.z-4.128)));
 irradiance*=1.-shade*.42;iblIrradiance*=1.-shade*.42;
 irradiance*=1.-.575*cavity;iblIrradiance*=1.-.575*cavity;radiance*=1.-.54*cavity;
 if(weight>.0){
 vec3 grid=clamp((worldPt+.08*wn+vec3(4.375,-.11,2.625))/vec3(.25,.28,.25),vec3(.99,.0,.0),vec3(34.01,9.,21.));
 vec3 pt=(grid+.5)/vec3(36.,10.,22.);
 vec3 axis=vec3(1.,3.,5.)-step(vec3(0.),wn);
 vec3 w=wn*wn;
 vec3 li=w.x*readAxis(pt,axis.x)+w.y*readAxis(pt,axis.y)+w.z*readAxis(pt,axis.z);
 // The interior shower faces the washroom clerestory. Glass is absent
 // from the opaque bake. Restore the unresolved front sky with the wash probe.
 float shower=${key==='bath'?'smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z))':'0.'};
 li+=.36*shower*iblIrradiance/PI;
 irradiance=mix(irradiance,PI*li,weight);iblIrradiance*=1.-weight;
 }
 #include <lights_fragment_end>`)
 };p.needsUpdate=true
 })
 }
 return ()=>gain.value=s.gi
}
