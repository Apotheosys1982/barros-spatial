// The takeoff band is measured along the route, from the board centre to the lip.
export const zone=[1,10]
export const onGold=d=>d>=zone[0]&&d<=zone[1]
export const kickers=Array.from({length:14},(_,i)=>57+150*i)
const rise=[4.1,5.3,5.7,6.4,4.6,5.5,6,4.8,5.2,6.1,6.6,5,6.1,5.5]
export const crossing=i=>i===3||i===10
export const iceGates=kickers.flatMap((s,i)=>{
 const turn=[0,4,-3,-5,2,5,-4][i%7]
 return [{s:s-32,x:turn,width:4.2},{s:s-13,x:turn*.8,width:4.3},{s:s+81,x:-turn*.6,width:5}]
})
export const icePads=kickers.map((s,i)=>[iceGates[i*3].x,s-23])
export const glacier=s=>-.217*s+1.95*Math.sin(s*.022)+.58*Math.sin(.051*s)
export function kicker(s){
 const i=Math.round((s-57)/150),u=s-kickers[i]
 if(!(u>=-22&&u<=15))return 0
 if(u<0)return rise[i]*((22+u)/22)**2.15
 const t=u/15
 return rise[i]*(1-t*t*(3-2*t))
}
// The terrain plunges below the continuous virtual flight reference. The rider
// and follow camera never acquire the abrupt downward displacement of the floor.
export function fissure(x,s){
 const i=s<1000?3:10
 const a=s-kickers[i]
 if(a<4||a>54)return 0
 const crack=.14*x+1.18*Math.sin(.7*x)+.63*Math.sin(2.7*x)
 const u=a-Math.max(-5,Math.min(5,crack*(i===3?1:-1)))
 // Close the slot within the snowfield on both sides of the run.
 const rim=Math.max(0,Math.abs(x)-16)
 const edge=Math.min(u-12,(i===3?39:45)-u)-.063*rim*rim
 return Math.min(1,Math.max(0,edge/3.4))*(20+3.4*Math.sin(.82*x+.17*s)+1.3*Math.sin(2.3*x))
}
export const airtime=i=>[2.28,2.45,2.54,2.68,2.35,2.5,2.62,2.4,2.48,2.56,2.72,2.42,2.57,2.24][i]
