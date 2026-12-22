import {loadFactor} from './contact.js'
import {gripFor} from './grips.js'
// Kinematic targets only. Right handed, metres. X across, Y downhill, Z up.
// Dimensions are adjustable test parameters, not measurements of the approved rider.
import {Vector3,Quaternion} from 'three'
const v=(x,y,z)=>new Vector3(x,y,z)
const zAxis=v(0,0,1),yAxis=v(0,1,0)
import {twoBone as midpoint} from '../../../../MotionForge/two-bone.mjs'
export const dims={board:1.58,width:.264,stance:.54,thigh:.453,shin:.438,upperArm:.312,forearm:.28}
export function solve(q){
 const {edge,compress,yaw,height}=q
 // Origin follows the board on the plane. Keep the down edge in contact as it banks.
 const groundWeight=Math.max(0,1-height*2.5)
 const float=Math.sin(Math.PI*q.flight)
 const grab=q.grab||0
 const target=gripFor(q),lead=target.role==='lead'
 const heel=target.edge==='heel'
 const melon=heel&&lead&&q.athlete==='female'
 const sculpt=q.corrected&&q.grabbing==='Weddle'
 const push=q.lift,load=q.dip+.65*q.absorb
 const speed=Math.min(1,q.v/21),grade=Math.min(.55,Math.max(-.25,q.grade||0))
 const force=speed*Math.abs(edge)*groundWeight
 const windup=Math.sign(q.turns||0)*(q.dip*.18-q.lift*.16+.12*Math.sin(2*Math.PI*q.flight))
 const roll=(1-(.54+.22*push)*loadFactor(q))*groundWeight*edge*(.31+.145*speed)*(1-.54*push)
 const pitch=float*(.085+.11*Math.cos(Math.PI*q.flight))+(melon?.018:lead?.115:0)*grab
 const rot=new Quaternion().setFromAxisAngle(zAxis,-yaw).multiply(new Quaternion().setFromAxisAngle(yAxis,roll)).multiply(new Quaternion().setFromAxisAngle(v(1,0,0),pitch))
 const origin=v(0,0,height+Math.abs(Math.sin(roll))*dims.width/2)
 const board=(x,y,z)=>v(x,y,z).applyQuaternion(rot).add(origin)
 const body=(x,y,z)=>v(x,y,z).applyAxisAngle(zAxis,-yaw).add(v(0,0,height))
 const p={BoardRoot:origin,Nose:board(0,dims.board/2,0),Tail:board(0,-dims.board/2,0),
  RailA:board(-dims.width/2,0,0),RailB:board(dims.width/2,0,0)}
 const turn=q.v?q.transfer:edge,cross=edge-turn
 const shift=.03*turn+.055*cross-.027*load+.045*push-.056*float+.038*speed*grade*groundWeight
 const lean=(.15*turn+.074*edge)*(.35+.65*groundWeight)*(1-.5*push)
 const rhythm=Math.min(1,q.v/9)*Math.sin(q.ticks/42)
 p.Pelvis=body(-.082-.117*compress+lean,.04+shift,.84+.018*speed-.219*compress-.034*force-.036*speed*grade*groundWeight+.008*rhythm)
 p.Chest=p.Pelvis.clone().add(body(.102+.094*compress+.106*turn+.047*cross-.041*float,
   .12+.111*compress+.055*load-.071*float+.038*cross,.425-.092*compress+.034*push).sub(body(0,0,0)).setLength(.455))
 // Weddle in regular stance. Load the front knee and tuck the nose up. The left hand
 // reaches inside the front binding while the right arm extends back over the tail.
 if(grab){
  p.Pelvis.lerp(melon?body(-.206,-.058,.434):heel?body(-.184,lead?.045:-.025,.434):lead?body(-.172,.059,.484):body(-.172,.019,.471),grab)
  const fold=(melon?body(.209,.128,.36):heel?body(.109,lead?.094:-.094,.387):lead?body(.345,.072,.278):body(.345,-.089,.283)).sub(body(0,0,0)).setLength(.455)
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
  p[pref+'Knee']=midpoint(hip,ankle,v(1,side*.37+.095*turn+.24*cross+side*.11*float,.09).applyAxisAngle(zAxis,-yaw),dims.thigh,dims.shin)
  const twist=.14*turn-.31*cross-.18*float+.12*load+windup+.04*rhythm
  const shoulder=p[pref+'Shoulder']=p.Chest.clone().add(v(-side*.155,side*.143,side*(.049*turn-.03*float+.016*rhythm)).applyAxisAngle(zAxis,-yaw+twist))
  const front=side>0,grips=pref===target.hand
  if(grab)shoulder.lerp(p.Chest.clone().add(v(-side*.038,side*.187,grips?-.116:sculpt?.066:.092).applyAxisAngle(zAxis,-yaw)),grab)
  const reach=v(.154+.143*side*edge+.09*cross-.145*load+(front?-.23:.19)*push+(front?-.48:.24)*float+.026*rhythm,
    side*(.225+.20*Math.abs(turn)+.145*float+.135*push+.06*load)-.095*load+.055*push,
    -.413+.11*compress+.12*side*turn+.08*side*cross+(front?.315:.24)*push+(front?.205:.31)*float-.093*load-.026*side*rhythm).applyAxisAngle(zAxis,-yaw)
  if(!grips&&grab)reach.lerp((melon?v(-.078,side*.53,.104):heel?v(target.free[0]*.46,side*(Math.abs(target.free[2])-.16),target.free[1]*.83-.87):sculpt?v(-.136,side*.564,.061):v(-.245-.048*float,side*(.43+.035*Math.sin(6*q.flight)),.212+.047*Math.cos(6*q.flight))).applyAxisAngle(zAxis,-yaw),grab)
  const wrist=p[pref+"Wrist"]=shoulder.clone().add(reach.clampLength(0,.558+(sculpt&&!grips?.024*grab:0)))
  if(grips&&grab){
   const grip=board(...target.local)
   const elbow=midpoint(shoulder,shoulder.clone().add(grip.clone().sub(shoulder).clampLength(.112,.715)),
     v(heel?-.82:.75,side*.56,-.10).applyAxisAngle(zAxis,-yaw),dims.upperArm,.418)
   wrist.lerp(elbow.clone().add(grip.sub(elbow).setLength(dims.forearm)),grab)
  }
  const pole=v(-.7,side*.85,-.5)
  if(grips&&grab)pole.lerp(v(heel?-.82:.75,side*.56,-.10),grab)
  if(!grips&&grab)pole.lerp(sculpt?v(-.54,side*.14,.22):v(-.68,side*.42,.79).applyAxisAngle(zAxis,-yaw),grab)
  p[pref+'Elbow']=midpoint(shoulder,wrist,pole.applyAxisAngle(zAxis,-yaw),dims.upperArm,dims.forearm)
 }
 return p
}
