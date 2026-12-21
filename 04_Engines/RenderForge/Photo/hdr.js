import * as T from 'three'
export function backend(scene,camera){
 const gl=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
 document.body.prepend(gl.domElement)
 gl.toneMapping=T.ACESFilmicToneMapping
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 const ctx=gl.getContext()
 const supported=Array.from(ctx.getInternalformatParameter(ctx.RENDERBUFFER,ctx.RGBA16F,ctx.SAMPLES))
 if(!ctx.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 float target unavailable')
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.max(0,...supported.filter(i=>i<=4))})
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{hdr:{value:target.texture}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D hdr;varying vec2 st;
 void main(){gl_FragColor=vec4(texture2D(hdr,st).rgb*vec3(.96,1.,1.035),1.);
 // Retain hue near the upper shoulder before the single display transform.
 float peak=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
 if(peak>1.5)gl_FragColor.rgb*=(1.5+2.35*(1.-exp((1.5-peak)/2.35)))/peak;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 pass.add(quad)
 let profile='native'
 function size(){
 const scale=profile==='balanced'?Math.min(devicePixelRatio,Math.max(1280/innerWidth,720/innerHeight)):devicePixelRatio
 const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
 gl.setSize(w,h,false);target.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 size();onresize=size
 return {gl,size,setProfile(name){profile=name;size()},target,supported,render(){
 gl.toneMappingExposure=1.04
 gl.setRenderTarget(target);gl.render(scene,camera)
 gl.setRenderTarget(null);gl.render(pass,ortho)
 }}
}
