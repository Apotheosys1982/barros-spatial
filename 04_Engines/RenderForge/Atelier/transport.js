import localReflection from './localReflection.glsl'
import * as T from 'three'
import binary from './lighting.f32'
import shader from './transport.glsl'
export function install(scene){
 const data=new Float32Array(binary.buffer,binary.byteOffset,binary.length/4)
 if(data.length!==36096*8||!data.every(Number.isFinite))throw Error('Bake mismatch')
 const U={}
 function bind(name,value){U[name]={value}}
 const packed=new Uint16Array(192*384*4)
 for(let i=0;i<36096;i++)for(let layer=0;layer<2;layer++){
 let dest=i+24576*layer
 if(i>=24576){
 const v=i-24576,z=Math.floor(v/160)
 dest=(256+layer*64+8*Math.floor(z/9)+Math.floor(v/20)%8)*192+20*(z%9)+v%20
 }
 for(let c=0;c<4;c++)packed[4*dest+c]=T.DataUtils.toHalfFloat(data[8*i+4*layer+c])
 }
 const tex=new T.DataTexture(packed,192,384,T.RGBAFormat,T.HalfFloatType)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false
 tex.name='lightTransport';tex.needsUpdate=true;bind(tex.name,tex)
 for(let k of ['directSwitch','bounceSwitch','aoSwitch','debugGI'])bind(k,k==='debugGI'?0:1)
 const seen=new Set()
 scene.traverse(o=>{
 const m=o.material
 if(!m?.isMeshStandardMaterial||seen.has(m)||o.name==='Meridian Range')return
 seen.add(m)
 m.onBeforeCompile=program=>{
 Object.assign(program.uniforms,U)
 program.vertexShader='varying vec3 giWorld;\n'+program.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ngiWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
 program.fragmentShader=shader+'\n'+program.fragmentShader.replace('#include <lights_fragment_end>',`
 vec3 gn=normalize(inverseTransformDirection(geometryNormal, viewMatrix));
 vec3 pn=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));
 float region=smoothstep(-10.15,-9.85,giWorld.x)*(1.-smoothstep(-.7,0.,giWorld.x))*smoothstep(7.72,8.,giWorld.z)*(1.-smoothstep(13.92,14.12,giWorld.z))*(1.-smoothstep(4.,4.15,giWorld.y))*smoothstep(-.1,0.,giWorld.y);
 vec4 coord=chartUV(giWorld,pn);
 vec4 sky=vec4(0.);vec3 bounce=vec3(0.);
 if(region>0.){
 if(coord.z>.5 && debugGI!=2.){sky=chartSample(coord.xy,0.);bounce=chartSample(coord.xy,1.).rgb;}
 else {sky=lobes(0.,giWorld,gn);bounce=lobes(1.,giWorld,gn).rgb;}
 }
 // Map stores cosine-weighted incident radiance, E/pi. Three applies diffuse BRDF.
 irradiance=mix(irradiance*directSwitch,PI*(sky.rgb*directSwitch+bounce*bounceSwitch),region);
 iblIrradiance*=1.-region;
 reflectedLight.directDiffuse*=directSwitch;reflectedLight.directSpecular*=directSwitch;
 #include <lights_fragment_end>
 reflectedLight.indirectSpecular*=mix(1.,sky.a,region*aoSwitch);
 `).replace('#include <opaque_fragment>',`
 ${m.transparent&&m.isMeshPhysicalMaterial?'diffuseColor.a=mix(.061,.98,pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.));outgoingLight=(totalSpecular+.018*totalDiffuse)/diffuseColor.a;':''}
 if(debugGI==1.)outgoingLight=region*coord.z*bounce;
 if(debugGI==2.)outgoingLight=region*bounce;
 if(debugGI==3.)outgoingLight=vec3(region*sky.a);
 #include <opaque_fragment>`)
 if(m.envMap)program.fragmentShader=program.fragmentShader.replace('#include <envmap_physical_pars_fragment>',localReflection+T.ShaderChunk.envmap_physical_pars_fragment.replace('envMapRotation * reflectVec','envMapRotation * localReflection(giWorld,reflectVec)'))
 }
 m.customProgramCacheKey=()=> 'atelier'+Boolean(m.envMap)+Boolean(m.transparent)
 })
 return U
}
