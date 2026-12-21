p='lab/src/poses.js'
s=open('local/solid.js').read().replace(' return {model,nodes,neighbors,',""" const reveal={value:1}
 // Complementary coverage. Only two neighboring surfaces can share pixels.
 material.onBeforeCompile=s=>{
  s.uniforms.cover=reveal
  s.fragmentShader='uniform float cover;\\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(cover<1.0){
      float n=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
      if(cover>=0.0?n>=cover:n<(-cover))discard;
    }`)
 }
 return {model,nodes,neighbors,reveal,""")
s=s.replace('  if(display.current)display.current.visible=false','  for(const p of Object.values(poses))p.model.visible=false')
s=s.replace('  const id=keys.reduce((a,b)=>blend[b]>blend[a]?b:a)',"""  const [first,second]=keys.sort((a,b)=>blend[b]-blend[a])
  const split=second&&method==='atlas'&&keys.length===2&&blend[second]>.395
  const visible=split?[first,second]:[first]
  display.triangles=0
  for(const id of visible){
   const key=visible[0]<visible[1]?visible[0]:visible[1]
   const threshold=split?T.MathUtils.smoothstep(blend[key],.395,.605):1
   poses[id].reveal.value=split&&key!==id?-threshold:threshold""")
s=s.replace('  const bankAngle=',"""  model.castShadow=id===first
  display.triangles+=model.geometry.index.count/3
  }
  const bankAngle=""").replace('  display.triangles=model.geometry.index.count/3','').replace('  return id','  return first')
open(p,'w').write(s)
