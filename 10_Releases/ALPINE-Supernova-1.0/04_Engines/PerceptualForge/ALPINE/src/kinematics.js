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
 const roll=groundWeight*edge*.4
 const rot=new Quaternion().setFromAxisAngle(zAxis,-yaw).multiply(new Quaternion().setFromAxisAngle(yAxis,roll))
 const origin=v(0,0,height+Math.abs(Math.sin(roll))*dims.width/2)
 const board=(x,y,z)=>v(x,y,z).applyQuaternion(rot).add(origin)
 const body=(x,y,z)=>v(x,y,z).applyAxisAngle(zAxis,-yaw).add(v(0,0,height))
 const p={BoardRoot:origin,Nose:board(0,dims.board/2,0),Tail:board(0,-dims.board/2,0),
  RailA:board(-dims.width/2,0,0),RailB:board(dims.width/2,0,0)}
 const lean=edge*(.054+.155*groundWeight)
 p.Pelvis=body(-.082-.1*compress+lean,.04,.84-.208*compress)
 p.Chest=p.Pelvis.clone().add(body(.102+.092*compress+.16*edge,.12+.10*compress,.425-.105*compress).sub(body(0,0,0)).setLength(.455))
 p.Neck=p.Chest.clone().add(body(.042,.034,.105).sub(body(0,0,0)))
 p.Head=p.Neck.clone().add(v(.018,.035,.155))
 p.Gaze=p.Head.clone().add(v(Math.sin(q.heading+.34),Math.cos(q.heading+.34),-.08).multiplyScalar(.28))
 for(const side of [-1,1]){
  const pref=side===1?'Left':'Right',f=p[pref+'Binding']=board(0,side*dims.stance/2,.032)
  const ankle=p[pref+'Ankle']=board(0,side*dims.stance/2,.125)
  const hip=p[pref+'Hip']=p.Pelvis.clone().add(v(-side*.035,side*.102,0).applyAxisAngle(zAxis,-yaw))
  p[pref+'Knee']=midpoint(hip,ankle,v(1,side*.37,.09).applyAxisAngle(zAxis,-yaw),dims.thigh,dims.shin)
  const shoulder=p[pref+'Shoulder']=p.Chest.clone().add(v(-side*.155,side*.143,side*.036*edge).applyAxisAngle(zAxis,-yaw))
  const reach=v(.154+.135*side*edge,side*(.225+.208*Math.abs(edge)+.191*height),-.413+.157*compress+.194*height+.11*side*edge).applyAxisAngle(zAxis,-yaw)
  const wrist=p[pref+"Wrist"]=shoulder.clone().add(reach.clampLength(0,.558))
  p[pref+'Elbow']=midpoint(shoulder,wrist,v(-.7,side*.85,-.5).applyAxisAngle(zAxis,-yaw),dims.upperArm,dims.forearm)
 }
 return p
}
