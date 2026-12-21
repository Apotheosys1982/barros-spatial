import * as T from 'three'
import ridge from './native/ridge.wasm'
import {grid,run} from './native/grid.js'
export async function alpine(scene){
 const {instance}=await WebAssembly.instantiate(ridge)
 const {xyz,ids}=grid()
 const start=performance.now()
 run(instance.exports,xyz)
 const elapsed=performance.now()-start
 // A conservative diffusion step on the periodic polar lattice softens needle peaks.
 const stride=560
 for(let pass=0;pass<2;pass++){
   const source=xyz.slice()
   for(let k=stride*85;k<xyz.length/3-stride;k++){
     const i=k*3+1,theta=k%stride
     const left=i+3*(theta===0?stride-1:-1),right=i+3*(theta===stride-1?1-stride:1)
     const ring=(source[left]+source[right]+source[i-3*stride]+source[i+3*stride])*.25
     xyz[i]=T.MathUtils.lerp(source[i],ring,.57)
   }
 }
 // Carve a western saddle for the setting sun.
 for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i], z=xyz[i+2], r=Math.hypot(x,z)
   if(r>29){
     const west=Math.max(0,(-.655*x-.755*z)/r)
     const a=T.MathUtils.smoothstep(r,29,80)
     xyz[i+1]=T.MathUtils.lerp(xyz[i+1],xyz[i+1]*.32-14-40*west**10+4*Math.sin(.014*x+.024*z),a)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setIndex(new T.BufferAttribute(ids,1));g.computeVertexNormals()
 const stone=new T.MeshStandardMaterial({roughness:.91})
 stone.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 ridgePos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nridgePos=position;')
   shader.fragmentShader=`
   varying vec3 ridgePos;
   float stoneHash(vec3 v){
     v=fract(v*.1031);v+=dot(v,v.zyx+31.32);
     return fract((v.x+v.z)*v.y);
   }
   float mineral(vec3 v){
     vec3 i=floor(v),u=fract(v);
     u=u*u*(3.-2.*u);
     vec3 e=vec3(1.,0.,0.);
     return mix(mix(mix(stoneHash(i),stoneHash(i+e),u.x),
                    mix(stoneHash(i+e.yxy),stoneHash(i+e.xxy),u.x),u.y),
                mix(mix(stoneHash(i+e.yyx),stoneHash(i+e.xyx),u.x),
                    mix(stoneHash(i+e.yxx),stoneHash(i+1.),u.x),u.y),u.z);
   }
   `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 p=ridgePos;
   float coarse=mineral(p*.225);
   float detail=mineral(p*.91+.57*coarse);
   float micro=mineral(p*3.8)*clamp(1.-length(fwidth(p))*.8,0.,1.);
   float strata=p.y*.8+p.x*.17-p.z*.32+coarse*2.4;
   float lamina=mineral(vec3(p.x*.16,strata,p.z*.2));
   float groove=smoothstep(.42,.84,lamina);
   float altitude=smoothstep(-23.,23.,p.y);
   vec3 face=cross(dFdx(p),dFdy(p));
   float slope=mix(dot(normal,viewMatrix[1].xyz),normalize(face).y,.22);
   float windLoad=altitude*.26+.32*(detail-.5)+.5*(coarse-.5)+.12*(micro-.5);
   float snow=smoothstep(.75,.84,slope+windLoad)*smoothstep(14.,36.,length(p.xz));
   vec3 rock=mix(vec3(.023,.029,.052),vec3(.26,.211,.188),groove*.53+detail*.21+micro*.16);
   vec3 frost=mix(vec3(.35,.46,.65),vec3(.95,.96,1.),.55*coarse+.45*detail);
   float relief=coarse+.55*lamina+.29*detail+.08*micro;
   vec3 bump=vec3(dFdx(relief),dFdy(relief),0.);
   normal=normalize(normal-bump*(1.-.85*snow)*.85);
   diffuseColor.rgb=mix(rock,frost,snow)*(.44+.56*altitude);
   roughnessFactor=mix(.94,.69,snow);
   totalEmissiveRadiance+=vec3(.034,.047,.077)*smoothstep(54.,260.,length(p.xz))*(.4+.6*altitude);
   `)
 }
 const mountains=new T.Mesh(g,stone)
 mountains.name='Meridian Range'
 mountains.receiveShadow=true
 mountains.userData={terrainMs:elapsed,vertices:xyz.length/3}
 scene.add(mountains)
 return mountains
}
