import idData from './identity.json'
// sRGB textile medians calibrated in linear light. Keep shading, normal,
// roughness, lens and equipment maps. Never grade the anchor pose.
export function textile(id,material){
 if(id==='P06')return
 const [orange,blue,cyan]=idData[id].gains.map(g=>'vec3('+g.map(n=>n.toFixed(4)).join(',')+')')
 material.customProgramCacheKey=()=>'identity-'+id
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec3 baseThread=diffuseColor.rgb;
  float tangerine=smoothstep(0.08,0.27,baseThread.r-max(baseThread.g,baseThread.b));
  float cobalt=smoothstep(0.05,0.18,baseThread.b-max(baseThread.g,baseThread.r)*1.85);
  float iceBlue=smoothstep(0.09,0.31,min(baseThread.g,baseThread.b)-baseThread.r)*smoothstep(.25,.65,baseThread.g/max(.001,baseThread.b));
  diffuseColor.rgb *= mix(mix(mix(vec3(1.),${orange},tangerine),${blue},cobalt),${cyan},iceBlue);`)
 }
}
