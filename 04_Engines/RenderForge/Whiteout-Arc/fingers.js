// Landmark rig for the 1536 × 1024 left glove. Each chain is authored in
// the original camera's local space. Distal turns inherit proximal motion.
// An opposed thumb has two moving joints, the four fingers have three each.
import * as T from 'three'
const S=T.MathUtils.smoothstep
const chains=[
 ['thumb',[[921,407],[1054,326]]],
 ['index',[[998,262],[1112,208],[1194,197]]],
 ['middle',[[1040,324],[1179,288],[1275,302]]],
 ['ring',[[1048,399],[1152,378],[1250,402]]],
 ['little',[[1042,473],[1125,472],[1197,489]]]
]
const splits=[
 [[1060,249],[1150,244],[1210,243],[1280,240]],
 [[1060,350],[1134,343],[1170,333],[1240,340],[1335,365]],
 [[1060,439],[1138,431],[1180,436],[1225,449],[1270,480]]
]
function boundary(list,x){
 for(let i=1;i<list.length;i++){
  const [a,b]=list[i-1],[c,d]=list[i]
  if(x<c)return T.MathUtils.lerp(b,d,S(x,a,c))
 }
 return list.at(-1)[1]
}
export function fingerRig(arm,K){
 // Concentrate the new samples on the fingers, without a second skin texture.
 const grid=new T.PlaneGeometry(1,1,156,134),uv=grid.attributes.uv,pos=grid.attributes.position
 arm.geometry.dispose();arm.geometry=grid
 const hand=new T.Bone(),bind=[],bones=[],digits=[]
 for(const [name,xy] of chains){
  let parent=hand
  const chain=[]
  for(const [j,[x,y]] of xy.entries()){
   const bone=new T.Bone()
   bone.name=name+'.'+j
   const p=new T.Vector3((x-768)/1024,(512-y)/1024,0)
   bone.position.copy(p).sub(parent===hand?new T.Vector3():bind.at(-1))
   parent.add(bone);parent=bone
   chain.push(bone);bones.push(bone);bind.push(p)
  }
  digits.push(chain)
 }
 hand.updateMatrixWorld(true)
 const skin=bones.map(()=>new T.Matrix4()),inv=bones.map(b=>b.matrixWorld.clone().invert())
 const refs=new Float32Array(pos.count*4),weights=new Float32Array(pos.count*4),thumbMix=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  const u0=uv.getX(i),v0=1-uv.getY(i)
  const u=u0<.28?u0*.56/.28:.56+(u0-.28)*.44/.72
  const v=v0<.66?v0*.585/.66:.585+(v0-.66)*.415/.34
  const x=u*1536,y=v*1024,d=.49+.18*(u-.5)+.14*(.5-v)
  uv.setXY(i,u,1-v)
  pos.setXYZ(i,(u-.5)*1.5*d*K,(.5-v-.28*S(v,.88,1))*d*K,-d)
  if(x<860||y>594)continue
  const thumb=S(x,863,989)*(1-S(x,1108,1162))*(1-S(Math.abs(y-(409-(x-921)*.621)),17,65))
  const finger=1+splits.filter(line=>y>boundary(line,x)).length
  const index=(finger-1)*3+2,points=chains[finger][1]
  const root=S(x,points[0][0]-46,points[0][0]+103)
  const mid=S(x,points[1][0]-31,points[1][0]+34)
  const tip=S(x,points[2][0]-24,points[2][0]+29)
  const taper=1-S(y,529,587)
  const w=(1-thumb)*root*taper
  const thumbEnd=S(x,1016,1084)
  // Thumb shares leather with the palm in this view. Crossfade the two
  // thumb bones and retain a continuous root over the web of the hand.
  thumbMix[i]=thumbEnd;refs.set([0,index,index+1,index+2],4*i)
  weights.set([thumb,w*(1-mid),w*mid*(1-tip),w*mid*tip],4*i)
 }
 grid.setAttribute('thumbMix',new T.BufferAttribute(thumbMix,1))
 grid.setAttribute('jointIds',new T.BufferAttribute(refs,4))
 grid.setAttribute('jointMix',new T.BufferAttribute(weights,4))
 const m=arm.material
 m.uniforms.links={value:skin}
 m.vertexShader=`attribute float thumbMix;attribute vec4 jointIds,jointMix;
 uniform mat4 links[14];
 varying vec2 st;
 void main(){
  st=vec2(uv.x,1.-uv.y);
  float k=-position.z*${K};
  vec4 a=vec4(position.xy/k,0.,1.);
  vec3 v=a.xyz;
  for(int j=0;j<4;j++)v+=jointMix[j]*((links[int(jointIds[j])]*a).xyz-a.xyz);
  float depth=position.z+v.z*k;
  v+=jointMix.x*thumbMix*((links[1]-links[0])*a).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(v.xy*(-depth*${K}),depth,1.);
 }`
 return (p,ball)=>{
  const angles=[]
  for(let i=0;i<digits.length;i++){
   const delay=[.009,.016,.008,-.008,-.019][i]
   const t=p-delay
   const grip=ball?S(t,.117,.284)*(1-S(t,.468,.573)):S(t,.132,.259)*(1-S(t,.44,.559))
   const spread=ball?S(t,.466,.595)*(1-S(t,.634,.854)):S(t,.44,.57)*(1-S(t,.61,.7))
   const rest=S(t,.802,.953)
   const press=ball?0:S(t,.58,.7)*(1-S(t,.769,.88))
   for(const [j,b] of digits[i].entries()){
    const lag=ball?S(t,.462+j*.026,.556+j*.026)*(1-S(t,.633+j*.018,.825+j*.023)):spread
    if(i===0){
     b.rotation.set(-.06*grip,-(.21+.085*j)*grip+.11*lag,-(.109+.052*j)*grip+.085*lag+.034*press)
    }else{
     const flex=(grip*(ball?.78:.95)+press*(i===1?.02:.42)+rest*.25)
     const curl=[.225,.48,.407][j]*flex*(.83+.045*i)
     const roll=[0,.086,.027,-.027,-.079][i]*lag
     b.rotation.set(-.08*flex,-curl+.08*lag,roll+.026*lag-(j===0?.023:.09)*flex+.072*press*(i===1?1:0),'ZYX')
    }
    angles.push(+b.rotation.y.toFixed(3))
   }
  }
  hand.updateMatrixWorld(true)
  bones.forEach((b,i)=>skin[i].multiplyMatrices(b.matrixWorld,inv[i]))
  return angles
 }
}
