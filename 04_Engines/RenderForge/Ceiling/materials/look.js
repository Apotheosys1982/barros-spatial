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

// Warp and weft relief. Counts approximate the principal cycles of the
// original art over 38 cm linen and 48 cm cane. No RGB-to-height conversion.
// Four-point integration suppresses aliases from the interlacing crossings.
export function basket(n,kind,rnd) {
 const cane=kind==='cane',cx=cane?21:104,cy=cane?24:110
 function axis(count,phase) {
   const amplitude=Array.from({length:count+1},()=>.91+.16*rnd())
   const a=new Float32Array(2*n)
   for(let i=0;i<2*n;i++){
     const u=(i+.5)/(n*2)*count+phase
     a[i]=Math.cos(Math.PI*u)*amplitude[Math.round(u)]
   }
   return a
 }
 const u=axis(cx,cane?.21:-.09),v=axis(cy,cane?-.16:0)
 const field=new Float32Array(n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let h=0
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const a=u[2*x+i],b=v[2*y+j],cross=.28*a*b
     // Tall warp crossing straightens while the weft dives underneath.
     h+=Math.max(a*a+cross,b*b-cross)
   }
   field[y*n+x]=h*.25
 }
 return field
}

// Limit high-frequency normal variance before mip generation. Retain the
// height channel for inspection and shift unresolved fibre energy toward a
// broader lobe. This models appearance and isn't measured scattering data.
export function yarnFilter(field,n) {
 const out=new Float32Array(field.length)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=x+n*y
   out[i]=.6*field[i]+.1*(field[x?i-1:i]+field[x<n-1?i+1:i]+field[y?i-n:i]+field[y<n-1?i+n:i])
 }
 return out
}
export const fibres={
 boucle:{sheen:.31,sheenRoughness:.77,sheenColor:0xffedda},
 linen:{sheen:.18,sheenRoughness:.69,sheenColor:0xffeee1}
}
