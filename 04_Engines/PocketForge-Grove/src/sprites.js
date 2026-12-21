import * as T from 'three'
import spec from '../data/characters.json'
export {spec}
const tau=Math.PI*2
export function atlas(id,n=48,dirs=8,author=null){
 const states=author?.states||spec.frames
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),frames={},cols=Object.values(states).reduce((t,[k])=>t+k,0)
 c.width=author?.width||n*cols;c.height=author?.height||n*dirs
 const a=spec[id],cat=id==='tabby',hare=id==='hare',[fur,light,dark,cream,cloth]=a.colors,rim=spec.rim
 let col=0
 for(const [state,[count,ms]] of Object.entries(states)){
 frames[state]={start:col,count,ms}
 for(let f=0;f<count;f++,col++)for(let dir=0;dir<dirs;dir++){
  const pose=author?.pose(state,dir,f)
  const d=pose?.heading??dir*8/dirs,phase=f/count*tau,gait=['walk','run'].includes(state),sit=state==='sit',jump=state==='jump',blink=state==='idle'&&f===3
  const lean=Math.round(Math.abs(Math.sin(d*Math.PI/4))*5),side=lean===5,back=d>=3&&d<=5
  const up=state==='react'?2:0,pace=Math.round(Math.sin(phase)*(gait?3:0)),bob=pose?.lift??(gait?Math.round(Math.abs(Math.sin(phase))*2):Math.round(Math.sin(phase)*.65))+(sit?-4:0)+up
  const [tx,ty]=pose?.origin||[col*n,dir*n]
  const X=tx+(pose?32:0),Y=ty+(pose?26:0),unit=n/48
  ctx.save();ctx.beginPath();ctx.rect(tx,ty,author?.w||n,author?.h||n);ctx.clip()
  let shift=0
  function rect(x,y,w,h,color){
   x+=shift
   const i=Math.round((d>4?48-x-w:x)*unit),j=Math.round(y*unit)
   ctx.fillStyle=color;ctx.fillRect(X+i,Y+j,Math.max(1,Math.round((x+w)*unit)-Math.round(x*unit)),Math.max(1,Math.round((y+h)*unit)-j))
  }
  function dot(x,y,rx,ry,color){
   for(let j=-ry;j<=ry;j++){let w=Math.round(rx*Math.sqrt(1-j*j/((ry+.3)**2)));rect(x-w,y+j,2*w+1,1,color)}
  }
  function puff(x,y,w,h,color){dot(x,y,w+1,h+1,rim);dot(x,y,w,h,color)}
  const paint=backLayer=>pose?.paint({rect,dot,puff,rim,fur,light,cream,cloth,dark},backLayer)
  paint(true)
  const b=33-bob,h=19-bob+(hare?2:0)
  if(cat||!hare){
   for(let i=0;i<15;i++)puff(20-i,39-(pose?.air||0)-Math.round(i*i/19+Math.sin(phase)*i/8),2,2,cat?(i>11?cream:i%6<2?dark:light):dark)
  }
  for(const s of [-1,1]){
   const x=24+s*(sit?6:4)+pace*s+(pose?.foot(s)||0)
   const hop=pose?.air||0
   puff(x,43-hop-(jump?2:gait&&s*pace>0?2:0),3,3,dark)
   dot(x+1,45-hop-(jump?2:gait&&s*pace>0?2:0),3,1,cream)
  }
  shift=pose?.shift||0
  puff(24,b+1,8,8,fur);dot(24+lean,b+2,5,6,back?dark:cream)
  rect(17,b-2,15,7,cloth);rect(20,b+4,10,2,dark)
  for(const s of [-1,1]){
   if(pose)continue
   const v=state==='react'||state==='interact'||jump
   puff(24+s*(v?10:7),b+(v?-3:1)-pace*s,2,3,fur)
   dot(24+s*(v?10:7),b+(v?-1:3)-pace*s,2,1,cream)
  }
  if(cat){
   for(let i=0;i<12;i++)rect(28-i,b-5+i,2,2,'#713734')
   rect(13,b+2,8,6,rim);rect(14,b+2,6,4,'#994023');rect(16,b+3,2,2,spec.pin)
  }
  puff(24,b-5,9,2,'#175061');rect(17,b-7,14,2,cloth)
  rect(10,b-6,9,3,cloth);rect(8,b-6+Math.round(Math.sin(phase)),5,2,'#42c7ae')
  shift+=pose?.tilt||0
  for(const s of [-1,1]){
   const x=24+9*s
   if(hare){puff(x-s*2,h-11,3,8,light);dot(x-s*2,h-12,1,6,'#ef96a5')}
   else if(cat){
    for(let i=0;i<10;i++){
     let w=Math.floor(i*.56)
     rect(x-w,h-14+i,w*2+2,1,rim)
     if(i)rect(x-w+1,h-14+i,w*2||1,1,i>4?'#f98978':fur)
    }
   }else puff(x,h-7,3,3,dark)
  }
  puff(24,h,11,9,fur);dot(24,h-2,10,7,light)
  if(cat)for(const s of [-1,0,1]){rect(23+4*s,h-9,2,3,dark);rect(23+4*s,h-6,1,1,dark)}
  if(!back){
   const face=24+lean
   dot(face,h+4,side?6:8,4,cream)
   for(const s of [-1,1]){
    if(side&&s===1||back)continue
    const x=face+(side?-1:5*s)
    dot(x,h,1,blink?0:2,spec.eyes)
    if(pose?.effort)rect(x-1,h-3,3,1,dark)
    if(!blink)rect(x,h-2,1,1,'#ffffff')
    rect(x-1,h+3,2,1,'#f98b74')
   }
   if(!back){let x=face+(side?4:0);rect(x-1,h+2,3,1,rim);rect(x,h+3,1,1,rim);rect(x-1,h+4,1,1,dark);rect(x+1,h+4,1,1,dark)}
  }
  if(cat)for(const s of [-1,1])if(s<0||lean<3)for(let i=0;i<2;i++)rect(22+9*s,h+1+i*3,4,1,dark)
  if(!back){rect(23+lean,h+9,2,5,spec.pin);rect(22+lean,h+10,4,2,'#ffe994')}
  if(up)rect(37,h-12,2,5,spec.pin)
  shift=0;paint(false)
  ctx.restore()
 }
 }
 return {c,n,cols,dirs,frames,id,anchor:spec.anchor}
}
export function actor(id,book,scene,filter=false){
 const {c,cols,dirs,frames}=book,tex=new T.CanvasTexture(c)
 tex.magFilter=tex.minFilter=filter?T.LinearFilter:T.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=T.SRGBColorSpace
 tex.repeat.set(1/cols,1/dirs)
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.5,emissive:0x14101a,emissiveMap:tex})
 const geo=new T.PlaneGeometry(1,1).translate(0,.5,0),body=new T.Mesh(geo,mat),proxy=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,alphaTest:.5,colorWrite:false,depthWrite:false,side:T.DoubleSide}))
 body.receiveShadow=true;proxy.castShadow=true
 const ground=new T.Mesh(new T.CircleGeometry(.38,20),new T.MeshBasicMaterial({color:0x200e29,transparent:true,opacity:.46,depthWrite:false}))
 ground.rotation.x=-Math.PI/2
 scene.add(body,proxy,ground)
 const height=spec[id].height
 body.scale.setScalar(height);proxy.scale.setScalar(height)
 return {body,proxy,ground,pose(x,y,z,heading,state,t,cam,sun,jump=0,shadow=true,contact=true){
  const a=frames[state]||frames.idle
  tex.offset.set((a.start+Math.floor(t*1000/a.ms)%a.count)/cols,1-(1+Math.round(heading*dirs/8)%dirs)/dirs)
  body.position.set(x,y+jump,z);// Constrain pitch to zero. A fully pitched billboard intersects stairs behind the head.
  body.rotation.set(0,cam.rotation.y,0)
  body.scale.y=height/Math.max(.67,Math.cos(cam.rotation.x))
  proxy.position.copy(body.position);proxy.rotation.y=Math.atan2(sun.x,sun.z);proxy.visible=shadow
  ground.visible=contact&&jump<2.7;ground.position.set(x,y+.025,z);ground.scale.set(1-jump*.32,.64-jump*.18,1);ground.material.opacity=Math.max(.09,.47-.22*jump)
 }}
}
