import * as T from 'three'
// Positions in the authored 724px cells, measured from top left.
// Keep thumb, heel, fingertips and cuff registered through the turn.
// The palm faces the wearer. Preserve handedness in both UV sets.
const anchors=[
 [0,724,12,724],[270,718,280,718],[135,532,147,534],[275,392,286,396],
 [353,343,368,352],[450,431,459,433],[413,249,460,259],[542,343,580,354],
 [335,206,390,183],[439,47,567,101],[401,124,478,107],
 [477,152,538,115],[570,72,607,127],[637,33,627,137],
 [687,61,660,171],[712,121,661,222],[702,193,657,297],
 [599,258,565,284],[547,205,534,218],[673,318,667,360],
 [0,0,0,0],[724,724,724,724]]
export function register(geo){
 const uv=geo.attributes.uv,end=new T.BufferAttribute(new Float32Array(uv.count*2),2)
 for(let i=0;i<uv.count;i++){
  const x=uv.getX(i)*724,y=(1-uv.getY(i))*724
  let u=0,v=0,sum=0
  // Fit a local affine map, with a small identity term for long narrow regions.
  let sx=0,sy=0,xx=0,xy=0,yy=0,ux=0,uy=0,vx=0,vy=0
  for(const [a,b,c,d] of anchors){
   const X=a-x,Y=b-y,w=1/(X*X+Y*Y+8800)**2,U=c-a,V=d-b
   sum+=w;u+=w*U;v+=w*V;sx+=w*X;sy+=w*Y
   xx+=w*X*X;xy+=w*X*Y;yy+=w*Y*Y
   ux+=w*X*U;uy+=w*Y*U;vx+=w*X*V;vy+=w*Y*V
  }
  xx+=sum*2200;yy+=sum*2200
  const det=xx*yy-xy*xy,A=(sx*yy-sy*xy)/det,B=(sy*xx-sx*xy)/det
  const denom=sum-A*sx-B*sy
  end.setXY(i,(x+(u-A*ux-B*uy)/denom)/724,1-(y+(v-A*vx-B*vy)/denom)/724)
 }
 geo.setAttribute('curled',end)
}
