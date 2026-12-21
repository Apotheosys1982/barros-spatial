// LookForge v1. Dimensions in metres. The relief models are design hypotheses.
// Only short, local contrasts in the generated artwork inform microdetail masks.
import oak from './oak.png'
import boucle from './boucle.png'
import tiers from './tiers.json'
export {tiers}
export const masters={oak,boucle}
export function raster(kind,img,q,quality){
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
  const width=q===null?img.width:(img.width>>1)-12
  if(img.width!==img.height||width<32)throw Error('Malformed SurfaceInk source '+kind)
  const budget={hero:quality==='native'?width:768,primary:width,secondary:512,distant:384}
  const n=c.width=c.height=Math.min(width,budget[tiers[kind].tier]||width)
  const x=q===null?0:q%2*(img.width>>1)+6,y=q===null?0:(q>>1)*(img.width>>1)+6
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,x,y,width,width,0,0,n,n)
  return {c,n,pixels:ctx.getImageData(0,0,n,n).data}
}
// Ring-shaped yarn segments with varying ellipse axes, register and twist.
// Randomized placement in staggered rows leaves an irregular backing visible.
export function pile(n,span,rnd){
  const mm=n/(span*1000),pitch=2.27*mm,field=new Float32Array(n*n)
  for(let row=-1;row<=Math.ceil(n/pitch)+1;row++)for(let col=-1;col<=Math.ceil(n/pitch)+1;col++){
    const x0=(col+.78*rnd()+(row&1)*.5)*pitch,y0=(row+.75*rnd())*pitch
    const radius=(1.02+.46*rnd())*mm,amp=.29+.10*rnd(),stretch=1.23+.42*rnd()
    const twist=1.31*rnd(),r=radius*1.9
    for(let y=Math.max(0,Math.floor(y0-r));y<=Math.min(n-1,y0+r);y++){
      const v=(y-y0)/radius
      for(let x=Math.max(0,Math.floor(x0-r));x<=Math.min(n-1,x0+r);x++){
        const u=(x-x0)/radius+twist*v,t=(u*u*stretch+v*v-.79)*.84
        const a=Math.max(0,1-t*t)
        field[y*n+x]=Math.max(field[y*n+x],a*a*amp*(1+.25*v))
      }
    }
  }
  return field
}
// Short longitudinal response relative to adjacent fibres. Pigment changes
// alone cannot turn a whole plank into a ridge.
export function pores(p,i,n,x,y){
  if(x<2||x>=n-2||y<3||y>=n-3)return 0
  let j=i+1,dy=12*n
  const across=p[j-dy]+p[j+dy],along=p[j-8]+p[j+8]
  return Math.min(1,Math.max(0,(across-.5*along-p[j]-6)/76))
}
