// Metres, +Y up. Produces neutral geometry descriptions rather than Three primitives.
// Windows can face either horizontal axis. A downstream affine transform may rotate the lot.
export const kitVersion='1.0'
function positive(n){ return Number.isFinite(n)&&n>0 }
function range(n,low,high,label){
 if(!(Number.isFinite(n)&&n>=low&&n<=high))throw RangeError(label+' must be within '+low+'…'+high)
 return n
}
export function cabinetProfile({width,height,depth,count}){
 if(![width,height,depth].every(positive)||!Number.isInteger(count)||count<1||width/count<=.012)throw RangeError('panel envelope')
 return Array.from({length:count},(_,i)=>({x:width*((i+.5)/count-.5),z:depth/2+.006,width:width/count-.006,height:height-.006,depth:.016}))
}
export function seating({x,z,width,depth,yaw=0}){
 if(![x,z,yaw].every(Number.isFinite)||![width,depth].every(positive))throw RangeError('seat envelope')
 return {pose:[x,0,z,yaw],collision:[x,z,width,depth,yaw]}
}
export function opening({id,x,z,width,sill,height,side=false,panes=1,frame='iron'}){
 if(!id||![x,z,sill].every(Number.isFinite)||sill<0||![width,height].every(positive)||height<.12||!Number.isInteger(panes)||panes<1||width/panes<.12)throw RangeError('invalid opening')
 const parts=[],pitch=width/panes,mid=sill+.5*height
 function part(type,finish,u,y,v,w,h,d){
  parts.push({id:id+'/'+type,finish,box:side?[x+v,y,z+u,d,h,w]:[x+u,y,z+v,w,h,d]})
 }
 for(let i=0;i<=panes;i++)part('post'+i,frame,pitch*i-width/2,mid,0,.054,height,.133)
 for(let t of [0,height]){
  part(t?'head':'rail',frame,0,sill+t,0,width,.065,.148)
  part(t?'head-cap':'sill-cap','bronze',0,sill+t+(t?-.041:.041),.018,width,.01,.092)
 }
 for(let i=0;i<panes;i++){
  const u=pitch*(i+.5)-width/2
  part('pane'+i,'glass',u,mid,0,pitch-.054,height-.065,.012)
  // Inner and outer compressible gaskets grip the edge of the lite.
  for(const edge of [-1,1]){
   part('vertical'+i+'/'+edge,'gasket',u+edge*(pitch/2-.031),mid,0,.009,height-.063,.024)
   part('horizontal'+i+'/'+edge,'gasket',u,mid+edge*(height/2-.036),0,pitch-.066,.008,.024)
  }
 }
 if(sill>=.062)part('drip','travertine',0,sill-.039,0,width+.11,.045,.29)
 return {id,x,z,width,height,sill,frame,panes,side,parts}
}
export function windowWall(lite,{left,right,depth,top,center}){
 const {x,width,sill,height}=lite,lo=x-width/2,hi=x+width/2
 if(lite.side||![left,right,center].every(Number.isFinite)||!positive(depth)||!positive(top)||left>=lo||right<=hi||sill+height>=top)throw RangeError('Unbuildable wall clearance')
 return {lo,hi,pieces:[
  [(left+lo)/2,center,lo-left,depth,top,0],
  [(right+hi)/2,center,right-hi,depth,top,0],
  ...(sill>0?[[x,center,width,depth,sill,0]]:[]),
  [x,center,width,depth,top,sill+height]
 ],barrier:[x,center,width,depth]}
}
export function bedroomBay({windowWidth=2.2,frame='iron'}={}){
 range(windowWidth,1.6,2.55,'windowWidth')
 if(!['bronze','iron'].includes(frame))throw RangeError('Unknown frame')
 const lite=opening({id:'bedroom-south',x:2.7,z:2.717,width:windowWidth,sill:.54,height:1.92,frame})
 const wall=windowWall(lite,{left:.64,right:4.5,depth:.16,center:2.72,top:2.78})
 return {wall,lite}
}
export function livingSeat({sofaOffset=0}={}){
 const z=1.17+range(sofaOffset,-.2,.15,'sofaOffset')
 return seating({x:-3.81,z,width:2.16,depth:.96,yaw:Math.PI/2})
}
