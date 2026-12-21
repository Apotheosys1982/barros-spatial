// Coordinates in horizontal course metres. Keep the original start/finish stations for saved films.
export const lengths={ridge:2115,kestrel:2030,basin:1920,park:2240,air:2325,crown:4000}
export const sectors=[[0,'Summit Overlook'],[405,"Serpent’s Spine"],[1070,'Glacier Divide'],[1630,'Thunder Basin'],[2360,'Timberfall'],[3300,'The Crown Drop'],[3910,'Victory Runout']]
export const district=s=>sectors.findLast(([a])=>s>=a)?.[1]||sectors[0][1]
const {sin,cos,abs,min,max}=Math
export function fade(a,b,s){const t=max(0,min(1,(s-a)/(b-a)));return t*t*(3-2*t)}
const knots=[[0,0],[128,8],[262,-12],[415,6],[533,-27],[634,18],[728,-20],[809,15],[886,-18],[956,11],[1025,-15],[1110,5],[1210,-3],[1340,0],[1515,0],[1630,-11],[1820,4],[2010,1],[2190,-6],[2360,17],[2510,-24],[2646,28],[2790,-30],[2890,14],[3000,-17],[3150,29],[3310,-14],[3510,7],[3650,0]]
export function spine(s){
 if(s<=0||s>=3650)return 0
 const i=knots.findIndex(([p])=>p>=s)
 const [a,x]=knots[i-1],[b,y]=knots[i]
 return x+(y-x)*(.5-.5*cos(Math.PI*(s-a)/(b-a)))
}
export const forest=s=>.09*fade(310,520,s)*(1-fade(965,1090,s))+
 (.89+.1*cos(s*.04)-.51*fade(2730,2780,s)*(1-fade(2810,2870,s)))*fade(2220,2460,s)*(1-fade(3140,3420,s))
export const snowLoose=(s,x)=>.06+.44*forest(s)+.28*fade(3,11,abs(x))+.38*fade(1550,1660,s)*(1-fade(2250,2380,s))
export const cliff=3700
export const summits=[218,670,1120,1528,1775,1994,2205,2550,2970,cliff]
export const spans=[1.35,1.23,1.88,2.02,1.95,2.78,3.25,1.52,1.6,5.1]
const heights=[1.55,1.2,3.65,4,3.9,5.6,6.5,1.45,1.83,5.6]
export const bypass=s=>s<405||s>=1650&&s<2340
export const rampFactor=(x,s)=>bypass(s)?fade(-8,-5,x):1
export function rise(s){
 for(let i=0;i<summits.length;i++){
  const d=s-summits[i]
  if(d< -20)break
  if(d<16)return heights[i]*(d<0?(1+d/20)**2.25:1-fade(0,16,d))
 }
 return 0
}
// Camera and speed follow the underlying grade, never the cliff face.
export function base(s){
 return -.168*s-.13*max(0,s-390)+.101*max(0,s-1060)-.000061*min(950,max(0,s-2350))**2-.116*max(0,s-3300)+.129*max(0,s-3470)+.112*max(0,s-3910)
  +(1-fade(3480,3600,s))*(1.15*sin(.028*s)+.34*sin(.057*s))
}
export const fall=s=>65*fade(cliff+1,cliff+17,s)
export const crownGates=[
 [54,0],[135,3],[198,-1],[322,-4],[392,1],
 [445,5],[492,-3],[543,-5],[592,3],[638,5],[715,-3],[765,-5],[813,4],[862,-2],[915,-5],[972,4],[1030,-2],
 [1095,1],[1210,-2],[1320,-3,13],[1450,-2,13],[1515,0],[1620,-1],
 [1700,1],[1750,2],[1910,-3],[1972,1],[2150,2],[2340,0],
 [2420,-3],[2505,-5],[2635,5],[2720,1],[2790,-5],[2885,5],[2950,-1],[3060,-4],[3160,5],[3260,-3],
 [3410,3],[3555,-3],[3668,0]
].map(([s,x,width])=>({s,x:width?0:x,width:width|| (s<405||s>3300?5:3.85)}))
export const crownPads=[[0,31],[-1,188],[-4,337],[4,438],[-4,750],[3,985],[1,1090],[7.5,1288],[7,1400],[0,1500],[2,1740],[1,1966],[2,2170],[-5,2490],[4,2650],[-4,2800],[4,2900],[-3,3255],[3,3420],[-3,3560],[0,3674]]
export const forkStart=1255,forkEnd=1465
export const divide=s=>1.8+1.45*sin((s-forkStart)*.043)
export const spread=s=>min(1,fade(forkStart,forkStart+19,s),1-fade(forkEnd-20,forkEnd,s))
export function rift(x,s){
 if(s>forkStart&&s<forkEnd)return 24*spread(s)*(1-fade(.55,2.05,abs(x-divide(s))))
 if(s<1119||s>2310)return 0
 const i=s<1250?2:s<1640?3:6
 const u=s-summits[i]+sin(x*1.5)*.78+sin(x*.51)*1.3
 const rim=fade(7,12,u)*(1-fade(i===6?54:30,i===6?62:36,u))
 return rim*(22+3*sin(.63*x+.21*s))*(i===6?fade(-5,-2,x):1)
}
