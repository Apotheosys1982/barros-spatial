// Horizontal metres down course, lateral offset from the centre line, vertical metres.
const {sin,cos,min,max,atan,hypot}=Math
const fraction=(lo,hi,s)=>Math.max(0,Math.min(1,(s-lo)/(hi-lo)))
export function blend(lo,hi,s){const t=fraction(lo,hi,s);return t*t*(3-2*t)}
// Integrate each change of grade exactly. The runout is a bench beside the observatory.
const grades=[[8,39,.29],[64,95,-.21],[108,149,.13],[175,207,-.18],[211,243,.258],[268,311,-.231],[319,352,.145],[378,423,-.185],[427,466,-.147],[525,577,.13]]
function wave(s){return .48*sin(s*.079)+.155*sin(s*.171)+.031*sin(s*.35)}
export function elevation(s){
 let y=-.13*s+wave(s)*(1-blend(418,470,s)+blend(533,598,s))
 for(const [a,b,d] of grades){
  if(s<=a)break
  const t=fraction(a,b,s)
  y-=d*((b-a)*t*t*t*(1-.5*t)+max(0,s-b))
 }
 return y
}
export const slope=s=>elevation(s+.5)-elevation(s-.5)
export const center=(s,id)=>winding(id)?switchback(s):6.6*sin(.024*s)+2.8*sin(.040*s+.42)-1.14
export const bearing=(s,id)=>atan(center(s+.5,id)-center(s-.5,id))
export const pitch=(s,id)=>atan(slope(s)*cos(bearing(s,id)))
export const distanceFactor=(s,id)=>hypot(1,center(s+.5,id)-center(s-.5,id),slope(s))
export const sector=(s,id)=>winding(id)?(s<69?'Drop In':s<137?'The Hook':s<213?'Split Pines':s<300?'Twin Elbows':s<381?'Raven’s Arc':s<427?'Last Switch':'Station Run'):s<89?'Sun shelf':s<210?'The Narrows':s<319?'Blue Lake':s<411?'Spruce Hollow':s<499?'Kestrel Station':'Lower trail'
export const woods=s=>.16+.78*(blend(54,113,s)-blend(167,219,s))+.79*(blend(272,329,s)-blend(359,414,s))+.5*blend(527,580,s)
export const loose=(s,x)=>min(1,.83*(blend(52,74,s)-blend(100,122,s)+blend(264,280,s)-blend(353,385,s))+.62*blend(5,10,Math.abs(x)))
export const deposit=(s,x)=>loose(s,x)>.5?'Powder':s>152&&s<210?'Rippled':s>406?'Packed':'Groomed'
export function shelf(x,s){
 const station=(1-blend(13,24,Math.abs(x-26)))*(blend(401,473,s)-blend(525,545,s))
 const rim=Math.abs(x)-12.45
 if(rim<=0)return 0
 const drift=1.74+1.03*sin(.084*s+.072*x)+.68*sin(.22*s-.28*x)+.23*cos(s*.71+x*.8)
 return (1-station)*(blend(0,6.5,rim)*drift+blend(2,32,rim)*(6.1+4.3*sin(.036*s+.076*x)+1.3*cos(.206*s-.103*x)))
}
// Snow park features span the run. The lip leads into a low knuckle, then a downhill landing.
export const lips=[63,189,313,422]
export function ramp(s){
 for(let i=0;i<lips.length;i++){
  const u=s-lips[i],rise=[2.18,2.25,2.6,1.59][i]
  if(u>=-12&&u<24){
   if(u<0)return rise*Math.pow((u+12)/12,2.65)
   const t=min(1,u/10)
   return rise*(1-t*t*(3-2*t))-.48*blend(3,13,u)*(1-blend(13,24,u))
  }
 }
 return 0
}
export const snowY=s=>elevation(s)+ramp(s)
export const takeoffPitch=(s,id)=>atan((snowY(s+.3)-snowY(s-.3))/.6*cos(bearing(s,id)))

// Knots in downhill metres, joined with continuous tangent at each apex.
const bends=[[-42,5],[0,0],[39,-14],[108,18],[157,-9],[231,21],[279,-6],[352,17],[401,-8],[463,1],[528,0]]
function switchback(s){
 if(s<bends[0][0]||s>=528)return 0
 let i=1
 while(bends[i][0]<s)i++
 const [a,x]=bends[i-1],[b,y]=bends[i]
 return x+(y-x)*(.5-.5*cos(Math.PI*(s-a)/(b-a)))
}
export const winding=id=>id==='ridge'
export const ridgeGates=[26,53,86,115,143,174,206,236,266,295,332,360,391,416,446].map((s,i)=>({
 s,x:[-4,-6,1,6,-3,-6,2,7,-3,-6,2,7,-3,-6,1][i],width:3.2
}))
export const courses={ridge:'Switchback Ridge',kestrel:'Kestrel Pass'}
