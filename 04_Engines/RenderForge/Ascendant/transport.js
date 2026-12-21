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
 const ink=m.userData.ink, fabric=ink==='textile', outside=!!ink&&o.parent.name!=='Vesper'&&!/Octaves|Meridian gate/.test(o.parent.name)
 const surfaceLight=fabric?`
 // Cool window return on the east side. Grazing fuzz response follows view and normal.
 float east=smoothstep(2.,9.9,giWorld.x);
 float fibre=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 float windowFactor=clamp(.52+.46*gn.x+.37*gn.y,.08,1.);
 irradiance+=vec3(.26,.57,.97)*east*windowFactor*bounceSwitch;
 reflectedLight.indirectSpecular+=vec3(.028,.038,.044)*fibre*windowFactor*bounceSwitch;
 `:outside?`
 // Convolve the local HDR cube via Three PMREM. Account for the soffit and cliff horizon.
 float under=step(7.6,giWorld.z)*(1.-smoothstep(-1.,-.08,giWorld.y));
 float horizon=mix(1.,.39,under);
 float verdigris=smoothstep(0.,.96,-gn.y);
 iblIrradiance*=horizon*bounceSwitch;
 irradiance*=mix(1.,.72,under);
 irradiance+=bounceSwitch*(.19+verdigris*.3)*vec3(.62,.53,.66)*horizon;
 `:''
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
 ${surfaceLight}
 reflectedLight.directDiffuse*=directSwitch;reflectedLight.directSpecular*=directSwitch;
 #include <lights_fragment_end>
 reflectedLight.indirectSpecular*=mix(1.,sky.a,region*aoSwitch);
 `).replace('#include <opaque_fragment>',`
 ${m.transparent&&m.isMeshPhysicalMaterial?'diffuseColor.a=mix(.061,.98,pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.));outgoingLight=(totalSpecular+.018*totalDiffuse)/diffuseColor.a;':''}
 if(debugGI==1.)outgoingLight=region*coord.z*bounce;
 if(debugGI==2.)outgoingLight=region*bounce;
 if(debugGI==3.)outgoingLight=vec3(region*sky.a);
 #include <opaque_fragment>`)
 // Rain darkens porous stone below the splash line. High metal retains its brushed finish.
 if(ink==='concrete'||ink==='stone'||ink==='copper'){
 program.fragmentShader=program.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 vec2 runUV=vec2((giWorld.x+giWorld.z*.84)*.42,giWorld.y*.069);
 float drip=texture2D(map,runUV).g;
 float damp=(1.-smoothstep(-6.55,-3.69,giWorld.y-drip*1.3))+.19*(1.-smoothstep(-.2,.37,giWorld.y))*drip;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.47,.51),min(1.,damp));
 roughnessFactor=mix(roughnessFactor,.46,.48*min(damp,1.));
 `)
 }
 if(ink==='hardwood')program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float plank=floor((giWorld.z-14.)*5.5);
 float cut=floor((giWorld.x+10.-1.85-mod(plank,3.)*1.25)/4.94);
 float warmth=fract(sin(plank*47.22+cut*3.88)*859.);
 diffuseColor.rgb*=mix(vec3(.55,.68,.76),vec3(1.08,1.2,1.34),warmth);
 `)
 if(fabric)program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float pile=smoothstep(.01,.07,diffuseColor.g-diffuseColor.r);
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.08,1.67,2.42),pile);
 `)
 if(m.envMap)program.fragmentShader=program.fragmentShader.replace('#include <envmap_physical_pars_fragment>',localReflection+T.ShaderChunk.envmap_physical_pars_fragment.replace('envMapRotation * reflectVec','envMapRotation * localReflection(giWorld,reflectVec)'))
 }
 m.customProgramCacheKey=()=> 'atelier'+(ink==='hardwood')+outside+fabric+['concrete','stone','copper'].includes(ink)+Boolean(m.envMap)+Boolean(m.transparent)
 })
 return U
}
