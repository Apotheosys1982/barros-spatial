// Frame time is the clock of take three at 30 Hz, not the display refresh rate.
// Screen wrist x,y (heights), depth, glove roll, projected forearm angle.
// The camera was behind the performer. This is a first-person reconstruction.
const keys=[
 [160,-.17,1.18,.39,0,.88],
 [164,-.34,1.28,.36,.04,1.00],
 [165,-.39,1.09,.345,.075,1.07],
 [166,-.46,.916,.325,.13,1.16],
 [167,-.56,.802,.307,.20,1.24],
 [168,-.73,.734,.285,.28,1.34],
 [169,-.927,.665,.264,.34,1.49],
 [170,-1.074,.604,.255,.39,1.6],
 [171,-1.105,.505,.253,.439,1.57],
 [172,-.987,.384,.26,.39,1.43],
 [173,-.799,.309,.289,.257,1.24],
 [174,-.545,.32,.352,.087,1.016],
 [175,-.333,.371,.423,-.091,.801],
 [176,-.221,.462,.468,-.162,.645],
 [177,-.136,.592,.477,-.218,.523],
 [178,-.067,.767,.467,-.253,.451],
 [179,-.021,.991,.452,-.286,.393],
 [180,.053,1.305,.439,-.29,.333],
 [181,.021,1.435,.42,-.28,.33]]
export function take(frame){
 let i=0
 while(i<keys.length-2&&keys[i+1][0]<frame)i++
 const a=keys[i],b=keys[i+1],prev=keys[i-1]||a,next=keys[i+2]||b
 const d=b[0]-a[0],t=Math.max(0,Math.min(1,(frame-a[0])/d))
 return a.slice(1).map((v,j)=>{
  const k=j+1
  return v+(b[k]-v)*t*t*(3-2*t)+d*t*(1-t)*((1-t)*(b[k]-prev[k])/(b[0]-prev[0])-t*(next[k]-v)/(next[0]-a[0]))
 })
}
export function anchor(clock){
 const [x,y,z,r,axis]=take(clock)
 const h=.287/(2*Math.tan(32*Math.PI/180)*z)
 const u=(552/724-.45)*h,v=(1-222/724-.44)*h
 return {x,y,z,r,h,axis,px:x+u*Math.cos(r)-v*Math.sin(r),py:y-u*Math.sin(r)-v*Math.cos(r)}
}
