// Kinematic targets only. Right handed, metres. X across, Y downhill, Z up.
// Dimensions are adjustable test parameters, not measurements of the approved rider.
import {Vector3,Quaternion} from 'three'
const v=(x,y,z)=>new Vector3(x,y,z)
const zAxis=v(0,0,1),yAxis=v(0,1,0)
function midpoint(base,tip,pole,a,b){
 const dir=tip.clone().sub(base),d=dir.length()
 if(d>=a+b || d<=Math.abs(a-b))throw Error('Unreachable control span '+d)
 dir.normalize()
 const pos=(a*a-b*b+d*d)/(2*d)
 const perp=pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 return base.clone().addScaledVector(dir,pos).addScaledVector(perp,Math.sqrt(Math.max(0,a*a-pos*pos)))
}
export const dims={board:1.58,width:.264,stance:.54,thigh:.453,shin:.438,upperArm:.312,forearm:.28}
export function solve(q){
 const {edge,compress,yaw,height}=q
 // Origin follows the board on the plane. Keep the down edge in contact as it banks.
 const groundWeight=Math.max(0,1-height*2.5)
 const float=Math.sin(Math.PI*q.flight)
 const grab=q.grab||0
 const lead=q.grabbing!=='Indy'
 const push=q.lift,load=q.dip+.65*q.absorb
 const roll=groundWeight*edge*.4*(1-.54*push)
 const pitch=float*(.085+.11*Math.cos(Math.PI*q.flight))+(lead?.115:0)*grab
 const rot=new Quaternion().setFromAxisAngle(zAxis,-yaw).multiply(new Quaternion().setFromAxisAngle(yAxis,roll)).multiply(new Quaternion().setFromAxisAngle(v(1,0,0),pitch))
 const origin=v(0,0,height+Math.abs(Math.sin(roll))*dims.width/2)
 const board=(x,y,z)=>v(x,y,z).applyQuaternion(rot).add(origin)
 const body=(x,y,z)=>v(x,y,z).applyAxisAngle(zAxis,-yaw).add(v(0,0,height))
 const p={BoardRoot:origin,Nose:board(0,dims.board/2,0),Tail:board(0,-dims.board/2,0),
  RailA:board(-dims.width/2,0,0),RailB:board(dims.width/2,0,0)}
 const turn=q.v?q.transfer:edge,cross=edge-turn
 const shift=.03*turn+.055*cross-.027*load+.045*push-.056*float
 const lean=(.15*turn+.074*edge)*(.35+.65*groundWeight)*(1-.5*push)
 const rhythm=Math.min(1,q.v/9)*Math.sin(q.ticks/42)
 p.Pelvis=body(-.082-.117*compress+lean,.04+shift,.84-.223*compress+.008*rhythm)
 p.Chest=p.Pelvis.clone().add(body(.102+.094*compress+.106*turn+.047*cross-.041*float,
   .12+.111*compress+.055*load-.071*float+.038*cross,.425-.092*compress+.034*push).sub(body(0,0,0)).setLength(.455))
 // Weddle in regular stance. Load the front knee and tuck the nose up. The left hand
 // reaches inside the front binding while the right arm extends back over the tail.
 if(grab){
  p.Pelvis.lerp(lead?body(-.172,.059,.444):body(-.172,.019,.437),grab)
  const fold=(lead?body(.352,.072,.269):body(.349,-.089,.279)).sub(body(0,0,0)).setLength(.455)
  const axis=p.Chest.clone().sub(p.Pelvis).lerp(fold,grab).setLength(.455)
  p.Chest.copy(p.Pelvis).add(axis)
 }
 p.Neck=p.Chest.clone().add(body(.042,.034,.105).sub(body(0,0,0)))
 p.Head=p.Neck.clone().add(v(.018,.035,.155))
 p.Gaze=p.Head.clone().add(v(Math.sin(q.heading+.34),Math.cos(q.heading+.34),-.08).multiplyScalar(.28))
 for(const side of [-1,1]){
  const pref=side===1?'Left':'Right',f=p[pref+'Binding']=board(0,side*dims.stance/2,.032)
  const ankle=p[pref+'Ankle']=board(0,side*dims.stance/2,.125)
  const hip=p[pref+'Hip']=p.Pelvis.clone().add(v(-side*.035,side*.102,side*(.016*turn+.028*float-.012*load)).applyAxisAngle(zAxis,-yaw))
  p[pref+'Knee']=midpoint(hip,ankle,v(1,side*.37+.16*cross+side*.11*float,.09).applyAxisAngle(zAxis,-yaw),dims.thigh,dims.shin)
  const twist=.10*turn-.26*cross-.21*float+.16*load
  const shoulder=p[pref+'Shoulder']=p.Chest.clone().add(v(-side*.155,side*.143,side*(.049*turn-.03*float+.016*rhythm)).applyAxisAngle(zAxis,-yaw+twist))
  const front=side>0,grips=front===lead
  if(grab)shoulder.lerp(p.Chest.clone().add(v(-side*.038,side*.187,grips?-.086:.086).applyAxisAngle(zAxis,-yaw)),grab)
  const reach=v(.154+.143*side*edge+.09*cross-.145*load+(front?-.23:.19)*push+(front?-.48:.24)*float+.026*rhythm,
    side*(.225+.20*Math.abs(turn)+.145*float+.135*push+.06*load)-.095*load+.055*push,
    -.413+.11*compress+.12*side*turn+.08*side*cross+(front?.315:.24)*push+(front?.205:.31)*float-.093*load-.026*side*rhythm).applyAxisAngle(zAxis,-yaw)
  if(!grips&&grab)reach.lerp(v(-.29,side*.46,.207).applyAxisAngle(zAxis,-yaw),grab)
  const wrist=p[pref+"Wrist"]=shoulder.clone().add(reach.clampLength(0,.558))
  if(grips&&grab){
   const grip=board(.129,lead?.111:-.04,.039)
   const elbow=midpoint(shoulder,shoulder.clone().add(grip.clone().sub(shoulder).clampLength(.112,.715)),
     v(.75,side*.56,-.10).applyAxisAngle(zAxis,-yaw),dims.upperArm,.418)
   wrist.lerp(elbow.clone().add(grip.sub(elbow).setLength(dims.forearm)),grab)
  }
  const pole=v(-.7,side*.85,-.5)
  if(grips&&grab)pole.lerp(v(.75,side*.56,-.10),grab)
  if(!grips&&grab)pole.lerp(v(-.68,side*.42,.79).applyAxisAngle(zAxis,-yaw),grab)
  p[pref+'Elbow']=midpoint(shoulder,wrist,pole.applyAxisAngle(zAxis,-yaw),dims.upperArm,dims.forearm)
 }
 return p
}
