import * as T from 'three'
export function skyDome(plan){
 const disk=new T.Mesh(new T.SphereGeometry(140,48,24),new T.ShaderMaterial({
  uniforms:{sunDir:{value:new T.Vector3(...plan.sun.slice(0,3)).normalize()},zenith:{value:new T.Vector3(...plan.lighting.sky)},horizon:{value:new T.Vector3(...plan.lighting.horizon)}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;uniform vec3 sunDir,zenith,horizon;
  float hash21(vec2 x){vec3 q=fract(x.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise21(vec2 x){
   vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
   return mix(mix(hash21(p),hash21(p+vec2(1,0)),f.x),mix(hash21(p+vec2(0,1)),hash21(p+1.),f.x),f.y);
  }
  void main(){
   vec3 d=normalize(ray);
   float h=max(.0,d.y),cosine=max(0.,dot(d,sunDir));
   vec3 L=mix(horizon*1.12,zenith*vec3(.185,.48,.97),1.-exp(-h*9.1));
   // Thin high cloud bands and circumsolar glow in angular sky coordinates.
   vec2 uv=d.xz/(h+.073)*vec2(2.04,3.1)+vec2(51.25,7.82);
   float n=.43*noise21(uv)+.27*noise21(uv*2.14)+.13*noise21(uv*4.49)+.09*noise21(uv*9.21)+.05*noise21(uv*19.)+.03*noise21(uv*38.);
   float w=smoothstep(.58,.85,n)*smoothstep(.025,.17,h);
   L=mix(L,vec3(2.,2.12,2.25),w*.19);
   L+=vec3(1.5,1.32,1.03)*(pow(cosine,18.)+.75*pow(cosine,120.));
   gl_FragColor=vec4(L,1.);
  }`
 }))
 disk.name='Sky'
 return disk
}
// Backlit cuticles share the directional shadow test. Light leaking through a thin
// leaf is biased towards yellow green. Thicker agave blades get less transmission.
export function foliage(scene){
 const stock=new Map()
 scene.traverse(o=>{
  if(!o.isMesh||!['Sun reed • cuticles','Backlot foliage'].includes(o.material.name))return
  const high=o.name.startsWith('Olea'),a=o.name.startsWith('Agave'),key=high?'olive':a?'agave':o.material.name+o.material.color.getHexString()
  if(!stock.has(key)){
   const m=o.material.clone()
   m.customProgramCacheKey=()=> 'cuticle-'+key
   m.onBeforeCompile=h=>{
    h.vertexShader='varying float leafHeight;\n'+h.vertexShader.replace('#include <project_vertex>',`
     vec4 leafPoint=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      leafPoint=instanceMatrix*leafPoint;
     #endif
     leafHeight=(modelMatrix*leafPoint).y;
     #include <project_vertex>`)
    const start=T.ShaderChunk.lights_fragment_begin
    const mark='getDirectionalLightInfo( directionalLight, directLight );'
    const k=start.indexOf(mark),l=start.indexOf('RE_Direct(',k)
    if(k<0||l<0)throw Error('Directional light chunk changed')
    const forward=start.slice(0,l)+`
       float back=max(0.,-dot(normal,directLight.direction));
       float turn=max(0.,dot(-geometryViewDir,directLight.direction));
       reflectedLight.directDiffuse+=diffuseColor.rgb*directLight.color*vec3(.99,1.16,.48)*back*(.82+turn*turn)*${a?'.035':'.105'};
     `+start.slice(l)
    h.fragmentShader='varying float leafHeight;\n'+h.fragmentShader.replace('#include <lights_fragment_begin>',forward)
     .replace('#include <lights_fragment_end>',`
       float access=${high?'mix(.23,.66,smoothstep(1.54,4.3,leafHeight))':'mix(.36,.82,smoothstep(-.32,.54,leafHeight))'};
       irradiance*=access;iblIrradiance*=access;radiance*=access;
       #include <lights_fragment_end>`)
   }
   stock.set(key,m)
  }
  o.material=stock.get(key)
 })
}
