// Optional adapter preserving the original mirror target, clipping and direct/indirect light.
import {planar as original} from './optics.js'
export {boxProjection} from './optics.js'
import {Box3,Vector3} from 'three'
export function planar(o,config,s){
 const originalHook=original(o,config,s)
 const center=new Box3().setFromObject(o).getCenter(new Vector3())
 return shader=>{
 originalHook(shader)
 shader.uniforms.mirrorCenter={value:center}
 const key='outgoingLight=texture2DProj(rfPlanar,screenPt).rgb*diffuse;'
 if(!shader.fragmentShader.includes(key))throw Error('Unrecognized mirror ABI')
 shader.fragmentShader='uniform vec3 mirrorCenter;\n'+shader.fragmentShader.replace(key,`
 float blend=1.-smoothstep(3.45,4.60,distance(cameraPosition,mirrorCenter));
 outgoingLight=mix(outgoingLight,texture2DProj(rfPlanar,screenPt).rgb*diffuse,blend);`)
 }
}
