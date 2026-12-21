// Pure presentation clock. Crossings and official results are immutable.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
export const duration=4.8
export const phases=['ActiveRace','FinishLineCrossed','ResultCommitted','PostFinishGlide','BrakePreparation','ReverseCameraTransition','VictoryCarve','PowderImpact','RiderSettled','ResultsPresentation']
export function coast(line,seconds){
 if(!line.complete)return line
 const t=Math.max(0,seconds), prep=smooth((t-.65)/1.45), cut=smooth((t-2.09)/1.17),rest=smooth((t-3.25)/1.35)
 // Integrate the braking envelope. At 48 m/s the runout needs 83.76 m.
 const t1=Math.min(t,.7),t2=clamp(t-.7,0,1.4),t3=clamp(t-2.1,0,1.3)
 const travel=t1-.08*t1*t1/.7 + .84*t2-.23*t2*t2/1.4 +.38*t3*(1-t3/2.6)
 const v=line.v*Math.max(0,1-.16*t1/.7-.46*t2/1.4-.38*t3/1.3)
 const side=line.x< -6?1:-1
 const wall=smooth((t-2.14)/.34)*(1-smooth((t-2.52)/.76))*clamp(line.v/17)
 const edge=line.edge*(1-smooth(t/.69))+side*(.22*prep+.72*smooth((t-2.04)/.54))*(1-rest)
 const mix=smooth(t/.86)
 return {...line,after:t,visualTick:line.ticks+Math.round(t*120),s:line.s+line.v*travel,
   x:line.x+(side*4.2-line.x*.27)*cut*clamp(line.v/15),v,wall,edge,transfer:edge,
   yaw:line.yaw*(1-smooth(t/1.25))+side*(.18*prep+1.21*cut),tip:line.tip*(1-mix),bank:line.bank*(1-mix),
   heading:line.heading*(1-mix)+side*.4*cut,brake:prep*(1-rest),boost:0,tucked:false,
   cool:Math.max(0,line.cool-t),absorb:0,impact:0,compress:line.compress*(1-mix)+mix*(.14+.39*prep+.17*wall-.4*rest+.024*Math.sin(3*t)*rest),
   phase:phases[t<.7?3:t<1.48?4:t<2.1?5:t<2.4?6:t<3.4?7:t<duration?8:9]}
}
export function follow(track,tick,sample){
 if(!track)return null
 const state=track.at(Math.min(tick,track.ticks),sample)
 return tick>track.ticks?coast(state,(tick-track.ticks)/120):state
}
