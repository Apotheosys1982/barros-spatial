import {V,serialize,evaluate,poses,library,sample,path} from './motion.js'
import {angles,modes} from './ink.js'
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export const exportsFor=ink=>{
 function grid(cells,cols,view,w=410,h=520){
  const out=canvas(w*cols,(h+44)*Math.ceil(cells.length/cols)),g=out.getContext('2d')
  const tmp=canvas(w,h),ctx=tmp.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,out.width,out.height)
  for(const [i,[state,mode,yaw,label]] of cells.entries()){
   const x=i%cols*w,y=Math.floor(i/cols)*(h+44)
   ink.draw(ctx,state,mode,{...view,yaw},w,h)
   g.drawImage(tmp,x,y)
   g.fillStyle='#35363a';g.font='500 15px Helvetica, Arial';g.textAlign='center';g.fillText(label,x+w/2,y+h+19)
  }
  return out
 }
 function sheet(kind,state,p,mode=1,yaw=32,list=path(p.family,p),frames=9,tilt=0){
  if(kind==='single'){
   const c=canvas(1440,1600)
   ink.draw(c.getContext('2d'),state,mode,ink.fit(state,yaw,tilt,.9),c.width,c.height)
   return c
  }
  if(kind==='views')return grid(Object.entries(angles).map(([l,y])=>[state,mode,y,l]),3,ink.fit(state,0,0,.8,true),480,600)
  if(kind==='passes')return grid(modes.map((l,i)=>[state,i,yaw,l]),3,ink.fit(state,yaw,0,.8),480,600)
  const seq=kind==='sequence',items=seq?Array.from({length:frames},(_,i)=>[sample(list,i/(frames-1)),String(i+1).padStart(2,'0')]):library(p.family).map(q=>[evaluate(q),q.name])
  const cells=items.map(([s,l])=>[s,mode,yaw,l])
  const max=Math.max(...cells.map(([s])=>ink.fit(s,yaw,0,.92).span))
  // Keep the same projected units per pixel, center each plate on the body.
  const cols=seq?3:4,w=400,h=430
  const c=canvas(w*cols,Math.ceil(items.length/cols)*(h+44)),ctx=c.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
  cells.forEach((cell,i)=>ctx.drawImage(grid([cell],1,{...ink.fit(cell[0],yaw,0,w/h),span:max},w,h),i%cols*w,Math.floor(i/cols)*(h+44)))
  return c
 }
 return sheet
}
