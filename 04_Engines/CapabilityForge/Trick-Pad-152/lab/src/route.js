import {spine,base,fall,rise,summits,district,forest,snowLoose,lengths,fade} from './crown.js'
import {kickers,glacier,kicker} from './air.js'
export const lipsFor=(id,v=8)=>id==='crown'?summits:id==='air'?v>=8?[...kickers,2184]:kickers:v<8?lips:id==='park'?[...lips,2140]:lips.filter(p=>p<lengths[id]-55)
// Horizontal metres down course, lateral offset from the centre line, vertical metres.
const {sin,cos,min,max,atan,hypot}=Math
const fraction=(lo,hi,s)=>Math.max(0,Math.min(1,(s-lo)/(hi-lo)))
export function blend(lo,hi,s){const t=fraction(lo,hi,s);return t*t*(3-2*t)}
// Integrate each change of grade exactly. The runout is a bench beside the observatory.
const grades=[[8,39,.29],[64,95,-.21],[108,149,.13],[175,207,-.18],[211,243,.258],[268,311,-.231],[319,352,.145],[378,423,-.185],[427,466,-.147],[525,577,.13],[720,765,.107],[812,854,-.166],[918,965,.12],[1010,1054,-.115],
 [1100,1132,.072],[1177,1220,-.098],[1290,1340,.153],[1415,1456,-.17],
 [1511,1544,.115],[1603,1636,-.127],[1695,1730,.138],[1790,1834,-.17],
 [1880,1920,.186],[1988,2034,-.21],[2060,2108,-.082]]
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
export const center=(s,id)=>id==="crown"?spine(s):id==='air'?9*sin(s*.013)-3*sin(s*.033):id==='basin'?12*sin(.026*s)-3*sin(.061*s):id==='park'?3.8*sin(.034*s):winding(id)?switchback(s):6.6*sin(.024*s)+2.8*sin(.040*s+.42)-1.14
export const bearing=(s,id)=>atan(center(s+.5,id)-center(s-.5,id))
export const pitch=(s,id)=>id==="crown"?(1-fade(3580,3670,s)+fade(3945,3995,s))*atan((base(s+.5)-base(s-.5))*cos(bearing(s,id))):atan((id==='air'?glacier(s+.5)-glacier(s-.5):slope(s))*cos(bearing(s,id)))
export const distanceFactor=(s,id)=>id==="crown"?Math.hypot(1,base(s+.5)-base(s-.5),spine(s+.5)-spine(s-.5)):hypot(1,center(s+.5,id)-center(s-.5,id),id==='air'?glacier(s+.5)-glacier(s-.5):slope(s))
export const sector=(s,id)=>id==="crown"?district(s):id==='air'?(s<420?'Sky deck':s<565?'Blue chasm':s<1100?'Hang time':s<1450?'High spine':s<1640?'Deep divide':s<1950?'Cloud line':'Final flight'):s>=2060?'Finish chute':s>=660?({
 ridge:['Pine Chutes','Lynx Corner','Saddleback','West Traverse','Needle Alley','The Esses','Home Stretch'],
 park:['Railway','Twin Walls','Halfpipe','The Spine','Launch Alley','Big Dipper','Final Kicker'],
 basin:['Silver Bowl','Wild Snow','Whitewater','Cirque','The Gully','North Face','Powder Fan'],
 kestrel:['Eagle Point','Glacier','Wind Lip','The Saddle','Skyline','Pinnacle','Valley Run']
 })[id]?.[Math.floor((s-660)/200)]||'Valley Run':s>=528?({ridge:'Needle Bend',park:'Final kicker',basin:'Lower Bowl',kestrel:'Eagle Point'})[id]:id==='basin'?(s<123?'Cornice':s<265?'Whaleback':s<398?'Powder Bowl':'South Exit'):id==='park'?(s<110?'Warm Up':s<220?'Step Down':s<360?'Big Air':'Victory Lap'):winding(id)?(s<69?'Drop In':s<137?'The Hook':s<213?'Split Pines':s<300?'Twin Elbows':s<381?'Raven’s Arc':s<427?'Last Switch':'Station Run'):s<89?'Sun shelf':s<210?'The Narrows':s<319?'Blue Lake':s<411?'Spruce Hollow':s<499?'Kestrel Station':'Lower trail'
export const woods=s=>s>705?.53+.28*cos((s-705)*.025)+.14*sin((s-705)*.081):.16+.78*(blend(54,113,s)-blend(167,219,s))+.79*(blend(272,329,s)-blend(359,414,s))+.5*blend(527,580,s)
export const loose=(s,x,id)=>id==="crown"?snowLoose(s,x):id==='air'?.025:s>=705&&id!=='park'&&id!=='basin'?loose(s%705,x,id):id==='park'?.04:id==='basin'?.54+.38*blend(1,7,Math.abs(x-3*sin(s*.062))):min(1,.83*(blend(52,74,s)-blend(100,122,s)+blend(264,280,s)-blend(353,385,s))+.62*blend(5,10,Math.abs(x)))
export const deposit=(s,x,id)=>id==="crown"?(s<405?"Groomed":s<1070?"Rippled":s<1630?"Packed":s<3400?"Powder":"Packed"):id==='park'?'Groomed':loose(s,x,id)>.5?'Powder':s>152&&s<210?'Rippled':s>406?'Packed':'Groomed'
export function shelf(x,s){
 const station=(1-blend(13,24,Math.abs(x-26)))*(blend(401,473,s)-blend(525,545,s))
 const rim=Math.abs(x)-12.45
 if(rim<=0)return 0
 const drift=1.74+1.03*sin(.084*s+.072*x)+.68*sin(.22*s-.28*x)+.23*cos(s*.71+x*.8)
 return (1-station)*(blend(0,6.5,rim)*drift+blend(2,32,rim)*(6.1+4.3*sin(.036*s+.076*x)+1.3*cos(.206*s-.103*x)))
}
// Snow park features span the run. The lip leads into a low knuckle, then a downhill landing.
export const lips=[63,189,313,422,535,630,772,884,1008,1127,1248,1368,1475,1600,1718,1820,1938,2040]
const rises=[2.18,2.25,2.6,1.59,2.48,2.01,2.35,2.72,2.1,2.6,2.4,2.27,2.14,2.81,2.05,2.63,2.45,1.95]
// Paired quarter-pipe walls. The middle of the run remains flat across its width.
// Taper back to zero ahead of every lip. The simulation and mesh share this profile.
export const walls=[[103,169],[234,292],[355,405],[462,517],[675,752],[817,866],[925,989],
 [1056,1108],[1173,1229],[1287,1349],[1410,1456],[1519,1584],[1645,1701],[1762,1801],[1861,1921],[1975,2024]]
export function bankGain(s){
 for(const [a,b] of walls){
  if(s<a)break
  if(s<b)return blend(a,a+14,s)*(1-blend(b-14,b,s))
 }
 return 0
}
export const bankRise=(x,gain)=>gain*.061*max(0,min(12.6,Math.abs(x))-5)**2*(1-blend(12.6,19,Math.abs(x)))
export const bankRoll=(x,s)=>Math.atan(.122*Math.sign(x)*max(0,Math.abs(x)-5)*bankGain(s))

export function ramp(s,id){
 if(id==='crown')return rise(s)
 if(id==='park'&&s>2115)return 3*fade(2122,2140,s)*(1-fade(2140,2156,s))
 if(id==='air'&&s>2115)return 5*fade(2162,2184,s)*(1-fade(2184,2200,s))
 if(id==='air')return kicker(s)
 for(let i=0;i<lips.length;i++){
  const u=s-lips[i],rise=rises[i]
  if(u>=-12&&u<24){
   if(u<0)return rise*Math.pow((u+12)/12,2.65)
   const t=min(1,u/10)
   return rise*(1-t*t*(3-2*t))-.48*blend(3,13,u)*(1-blend(13,24,u))
  }
 }
 return 0
}
export const snowY=(s,id)=>id==="crown"?base(s)+rise(s)-fall(s):id==='air'?glacier(s)+kicker(s):elevation(s)+ramp(s)
export const takeoffPitch=(s,id)=>atan((snowY(s+.3,id)-snowY(s-.3,id))/.6*cos(bearing(s,id)))

// Knots in downhill metres, joined with continuous tangent at each apex.
const bends=[[-42,5],[0,0],[39,-14],[108,18],[157,-9],[231,21],[279,-6],[352,17],[401,-8],[463,1],[528,0],[572,-15],[639,16],[699,-4],[761,0],[820,19],[892,-12],[950,14],[1012,-16],[1094,12],[1149,-11],[1233,22],[1285,-2],[1341,16],[1412,-17],[1492,10],[1544,-12],[1619,18],[1693,-9],[1755,16],[1830,-18],[1894,9],[1945,-13],[2014,14],[2076,-3],[2158,0]]
function switchback(s){
 if(s<bends[0][0]||s>=2158)return 0
 let i=1
 while(bends[i][0]<s)i++
 const [a,x]=bends[i-1],[b,y]=bends[i]
 return x+(y-x)*(.5-.5*cos(Math.PI*(s-a)/(b-a)))
}
export const winding=id=>id==='ridge'
export const ridgeGates=[26,53,86,115,143,174,206,236,266,295,332,360,391,416,446].map((s,i)=>({
 s,x:[-4,-6,1,6,-3,-6,2,7,-3,-6,2,7,-3,-6,1][i],width:3.2
}))
export const courses={ridge:'Switchback Ridge',kestrel:'Kestrel Pass',basin:'Phantom Basin',park:'Supernova Park',air:'Big Air',crown:'Avalanche Crown'}

export function density(s,id){
 if(id==="crown")return forest(s)
 if(id==='air')return .055+.05*sin(.01*s)
 if(id==='basin')return .11+.27*blend(245,330,s)
 if(id==='park')return .18+.15*cos(s*.048)
 if(id==='ridge')return woods(s+32)
 return woods(s)*.58
}

// Round the sharp join where the kicker meets its landing. The fixed visual
// profile is common to all cameras and riders. Leave the 120 Hz flight and
// replay reference (snowY), trigger stations and timing zones untouched.
const shoulder=2.4
function fillets(id){
 return lipsFor(id).map(s=>{
  const a=s-shoulder,b=s+shoulder
  const start=ramp(a,id),end=ramp(b,id)
  const tangent=t=>(ramp(t+.01,id)-ramp(t-.01,id))*100*shoulder
  return {a,b,start,end,m:tangent(a),n:tangent(b)}
 })
}
const parkLips=fillets('park'),bigLips=fillets('air')
export function renderedY(s,id){
 if(id==="crown"||s>2115)return snowY(s,id)
 for(const {a,b,start,end,m,n} of id==='air'?bigLips:parkLips){
  if(s<a)break
  if(s<=b){
   const u=(s-a)/(b-a),v=1-u
   return (id==='air'?glacier(s):elevation(s))+
    v*v*((1+2*u)*start+u*m)+u*u*((1+2*v)*end-v*n)
  }
 }
 return snowY(s,id)
}
