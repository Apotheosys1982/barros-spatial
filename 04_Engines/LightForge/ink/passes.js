const post=g.createProgram()
for(let [type,src] of [[g.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}'],[g.FRAGMENT_SHADER,OUTLINE]]){
 let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh)
 if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
 g.attachShader(post,sh)
}
g.linkProgram(post)
for(let pr of [prog,post])if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr))
const layer=g.createFramebuffer(),maps=[g.createTexture(),g.createTexture()],atlas=g.createTexture()
function bind(i,t){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)}
bind(3,atlas)
g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
g.uniform1i(u('art'),3)
if(ART){
 let image=new Image()
 image.onload=()=>{
 bind(3,atlas);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image)
 g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 bind(0,tex);window.artReady=true
 }
 image.src=ART
}
const resize=onresize
onresize=()=>{
 g.useProgram(prog);bind(0,tex);resize()
 g.bindFramebuffer(g.FRAMEBUFFER,layer)
 maps.forEach((m,i)=>{
 bind(i+1,m);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,innerWidth,innerHeight,0,g.RGBA,g.UNSIGNED_BYTE,null)
 for(let k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,m,0)
 })
 g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth)
 g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1])
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Ink target')
 bind(0,tex)
}
const controls=[...document.querySelectorAll('input')]
function styleFrame(){
 g.useProgram(prog);g.enable(g.DEPTH_TEST)
 let v=controls.map(e=>+e.value)
 g.uniform4fv(u('style'),v.slice(0,4));g.uniform2fv(u('accents'),v.slice(4))
}
function inkFrame(){
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(post);g.disable(g.DEPTH_TEST)
 for(let [i,name] of ['pigment','geometry'].entries())g.uniform1i(g.getUniformLocation(post,name),i+1)
 g.uniform1f(g.getUniformLocation(post,'weight'),+controls[1].value)
 g.drawArrays(g.TRIANGLES,0,3)
}
