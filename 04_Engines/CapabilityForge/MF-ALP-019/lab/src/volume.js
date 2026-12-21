import * as T from 'three'
let bytes,normals;export function install(b,n){bytes=b;normals=n}
// Pose-space offsets are in the rider frame after skinning, before swivel.
// The weight fades before either wrist enters the next trick.
export function fit(coat){
 const g=coat.geometry
 if(!bytes||bytes.byteLength!==g.attributes.position.count*12)return
 const delta=new Float32Array(bytes.slice().buffer)
 g.setAttribute('capNormal',new T.BufferAttribute(new Float32Array(normals.slice().buffer),4))
 g.setAttribute('yoke',new T.BufferAttribute(delta,3))
 const weight={value:0},axis={value:new T.Vector2(1,0)}
 const prepare=shader=>{
  shader.uniforms.poseHold=weight;shader.uniforms.poseCS=axis
  shader.vertexShader='attribute vec4 capNormal;attribute vec3 yoke;uniform float poseHold;uniform vec2 poseCS;\n'+shader.vertexShader.replace('#include <skinnormal_vertex>',`
    #include <skinnormal_vertex>
    vec3 n=capNormal.xyz;
    objectNormal=mix(objectNormal,vec3(poseCS.x*n.x-poseCS.y*n.z,n.y,poseCS.y*n.x+poseCS.x*n.z),poseHold*capNormal.w);`).replace('#include <skinning_vertex>',`
    #include <skinning_vertex>
    transformed+=poseHold*vec3(poseCS.x*yoke.x-poseCS.y*yoke.z,yoke.y,poseCS.y*yoke.x+poseCS.x*yoke.z);`)
 }
 const old=coat.material.onBeforeCompile
 coat.material.onBeforeCompile=h=>{old(h);prepare(h)}
 coat.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 coat.customDepthMaterial.onBeforeCompile=prepare
 return q=>{
  axis.value.set(Math.cos(q.yaw),Math.sin(q.yaw))
  weight.value=q.corrected&&q.grabbing==='Weddle'?T.MathUtils.smoothstep(q.grab,.44,.998):0
 }
}
