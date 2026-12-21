const S=SCENE,[W,H,D]=S.hall,[A,B]=S.pool,c=document.querySelector('canvas'),g=c.getContext('webgl2',{antialias:true}),{sin,cos,abs,min,max}=Math
let seed=S.seed,rand=()=> (seed=seed*16807%2147483647)/2147483647
let vertices=[],walls=[]
function box(x,y,z,w,h,d,m,solid=false){
 if(solid)walls.push([x,z,w/2+.23,d/2+.23])
 for(let k=0;k<3;k++)for(let side of [-1,1])for(let i of [0,1,3,0,3,2]){
 let p=[x,y,z],n=[0,0,0],r=[w,h,d]
 n[k]=side
 for(let j=0;j<3;j++)p[j]+=r[j]*.5*(j==k?side:i&(1<<((j-k+3)%3-1))?1:-1)
 vertices.push(...p,...n,m)
 }
}
box(0,H+.12,0,2*W,.24,2*D,1)
for(let s of [-1,1]){
 box(s*(W+A)/2,-.2,0,W-A,.4,2*D,0)
 box(0,-.2,s*(D+B)/2,2*A+.002,.4,D-B,0)
 box(s*W,H/2,0,.2,H,2*D,s>0?4:1)
 box(0,H/2,s*D,2*W,H,.2,1)
 box(s*(W-.16),.92,0,.14,1.84,2*D,7)
 box(s*(W-.16),H-.5,0,.2,1,2*D,1)
 box(s*(A+.12),.02,0,.24,.06,2*B,6)
 box(0,.02,s*(B+.12),2*A,.06,.24,6)
 for(let z=-D;z<=D;z++){
 box(s*(W-.24),4,z,.08,4.4,.055,3)
 if(z%3==0){
 box(s*(W-1),H/2,z,.44,H,.48,1,true)
 box(s*(W-1),1,z,.47,2,.51,7)
 box(s*(W-1),H-.6,z,1,1,.56,1)
 if(s>0){
 box(0,H-.22,z,W*2,.44,.46,2)
 box(0,H-1,z,W*2,.09,.11,3)
 for(let i=-W;i<W;i++)box(i,H-.65,z,.045,.74,.065,3)
 }
 }}
 for(let y of [2,4,6])box(s*(W-.25),y,0,.1,.09,D*2,3)
}
for(let i=0;i<S.stairs;i++)box(0,.09*(i+1),-B-1.1-.18-i*.36,2*W,.18*(i+1),.36,6)
let start=B+1.1+S.stairs*.36,top=.18*S.stairs
box(0,top/2,-(start+D)/2,2*W,top,D-start,0)
for(let s of [-1,1]){
 for(let j of [-.36,.36]){
 box(s*2+j,.35,B+.36,.06,.7,.06,2,true)
 box(s*2+j,.7,B,.06,.06,.78,2)
 box(s*2+j,.25,B-.36,.06,.94,.06,2)
 }
 box(s*4,3,-D+.15,4,6,.14,7)
 box(s*2.4,top+1.2,-D+.36,1.2,2.4,.16,2)
 box(s*2.35,top+1.55,-D+.46,.7,.55,.05,4)
 box(s*2.1,top+1,-D+.51,.06,.36,.06,3)
 for(let i=0;i<5;i++)box(s*4,4+i*.22,-D+.32,3,.095,.12,3)
 for(let z of [-7,6]){
 box(s*5.2,.46,z,.53,.09,2,2,true)
 for(let j of [-.7,.7])box(s*5.2,.21,z+j,.42,.42,.08,3)
 }}
for(let i=0;i<S.debris;i++){
 let r=.025+rand()**3*.13
 box((rand()<.5?-1:1)*(A+.4+rand()*(W-A-.5)),.011,rand()*20-10,r,.02,r*.63,rand()<.6?6:2)
}
for(let i=-5;i<=5;i++){
 box(i,4.65,-D+.46,.91,1.35,.12,4)
 box(i,4.65,-D+.54,.96,.05,.06,3)
}
let dry=vertices.length/7
box(0,-.13,0,A*2,.04,B*2,5)
let data=new Float32Array(vertices),generation=performance.now()-begin
let prog=g.createProgram()
for(let [type,src] of [[g.VERTEX_SHADER,VERT],[g.FRAGMENT_SHADER,FRAG]]){
 let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh)
 if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
 g.attachShader(prog,sh)
}
g.linkProgram(prog);g.useProgram(prog);g.enable(g.DEPTH_TEST)
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==2?1:3,g.FLOAT,false,28,i*12)}
let u=k=>g.getUniformLocation(prog,k),tex=g.createTexture(),fb=g.createFramebuffer(),depth=g.createRenderbuffer()
g.bindTexture(g.TEXTURE_2D,tex);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
for(let k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
onresize=()=>{
 let w=c.width=innerWidth,h=c.height=innerHeight
 g.uniform2f(u('res'),w,h)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0)
 g.bindRenderbuffer(g.RENDERBUFFER,depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h)
 g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth)
 g.viewport(0,0,w,h)
}
onresize()
let [x,y,z,a,b]=S.spawn,keys={},last=0,light=S.bounce,dist=0,snap=false
onkeydown=e=>{
 keys[e.code]=1
 if(e.code=='KeyL'&&!e.repeat)light=1-light
 if(e.code=='KeyR')[x,y,z,a,b]=S.spawn
 if(e.code=='KeyP')snap=true
}
onkeyup=e=>keys[e.code]=0
onblur=()=>keys={}
c.onclick=()=>{c.requestPointerLock();if(AUDIO)enableSound()}
onmousemove=e=>{if(document.pointerLockElement||e.buttons){a+=e.movementX*.003;b=max(-1.5,min(1.5,b-e.movementY*.003))}}
function free(X,Z){
 return abs(X)<W-.52&&abs(Z)<D-.8&&(abs(X)>A+.15||abs(Z)>B+.15)&&!walls.some(([i,j,w,d])=>abs(X-i)<w&&abs(Z-j)<d)
}
function frame(t){
 let dt=min(.05,(t-last)/1000),f=(keys.KeyW||0)-(keys.KeyS||0),r=(keys.KeyD||0)-(keys.KeyA||0),v=dt*3/max(1,Math.hypot(f,r))
 last=t
 let X=x+v*(sin(a)*f+cos(a)*r),Z=z+v*(-cos(a)*f+sin(a)*r)
 if(free(X,z)){dist+=abs(X-x);x=X}
 if(free(x,Z)){dist+=abs(Z-z);z=Z}
 if(dist>.82){if(AUDIO)step();dist=0}
 y+=(1.62+min(top,max(0,(-z-B-1.1)*.5))-y)*min(1,dt*18)
 g.uniform3f(u('eye'),x,y,z);g.uniform4f(u('rot'),sin(a),cos(a),sin(b),cos(b))
 g.uniform1f(u('clock'),t*.001);g.uniform1f(u('bounce'),light)
 for(let mirror of [1,0]){
 g.bindTexture(g.TEXTURE_2D,mirror?null:tex);g.bindFramebuffer(g.FRAMEBUFFER,mirror?fb:null)
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform1f(u('flip'),mirror)
 g.drawArrays(g.TRIANGLES,0,mirror?dry:data.length/7)
 }
 if(snap){let l=document.createElement('a');l.download='SaltHall.png';l.href=c.toDataURL();l.click();snap=false}
 window.lf={x,y,z,a,b,light,generation,bytes:data.byteLength,triangles:data.length/21}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
