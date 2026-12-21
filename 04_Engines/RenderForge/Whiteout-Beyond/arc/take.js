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
 [175,-.333,.371,.423,-.091,.99],
 [176,-.237,.565,.458,-.125,.997],
 [177,-.158,.698,.456,-.115,.865],
 [178,-.099,.828,.444,-.158,.733],
 [179,-.043,1.003,.431,-.226,.61],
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
// The hand travels past the edge with the orb still in its grasp.
// The reversal happens out of sight. Ease out at the start of the
// forward carry so the original release and free-hand poses are exact.
function windup(clock){
 const ease=t=>{const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v)}
 const turn=ease((clock-165.5)/4.65)*ease((174.25-clock)/4.14)
 const angle=ease((clock-165.3)/4.2)*ease((174.25-clock)/3.85)
 return [.58*turn,.775*angle,.19*angle]
}
export function anchor(clock){
 const [baseX,baseY,z,baseR,baseAxis]=take(clock)
 const [reach,roll,sweep]=windup(clock)
 const x=baseX-reach,r=baseR+roll,axis=baseAxis+sweep
 // Ease the carry lower over the final approach only. The contact at
 // 175 drives the free orb as well. The open glove keeps its own track.
 const ease=Math.max(0,Math.min(1,(clock-172)/2.8))
 const y=baseY+.094*ease*ease*(3-2*ease)*Math.min(1,Math.max(0,(175.48-clock)/.6))
 const h=.287/(2*Math.tan(32*Math.PI/180)*z)
 const u=(552/724-.45)*h,v=(1-222/724-.44)*h
 return {x,y,z,r,h,axis,px:x+u*Math.cos(r)-v*Math.sin(r),py:y-u*Math.sin(r)-v*Math.cos(r)}
}
