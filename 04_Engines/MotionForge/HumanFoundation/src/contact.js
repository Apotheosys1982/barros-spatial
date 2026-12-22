import {Vector3 as V,Quaternion as Q,Matrix4} from 'three'
// All inputs in support space. Rest hand +Z is radial, -Y distal, medial X palmar.
export const handAxes=s=>({palm:new V(-s,0,0),distal:new V(0,-1,0)})
export const pad=.024
export class ContactSolver{
 constructor(limits={}){this.limits={support:93,grip:73,...limits}}
 target(v,board){
  const position=new V(...v.slice(0,3)),normal=board?new V(0,0,-Math.sign(position.z)):new V(0,-1,0)
  const distal=new V(...v.slice(3)).projectOnPlane(normal).normalize()
  if(distal.lengthSq()<.99||normal.lengthSq()<.99)throw RangeError('Invalid hand frame')
  const kind=board?'grip':'support',depth=board?.146:.08
  const point=position.clone().addScaledVector(distal,depth).addScaledVector(normal,pad)
  return {kind,position,normal,distal,point,depth}
 }
 solve(s,e,w,target){
  const {normal,distal,kind}=target
  const x=normal.clone().multiplyScalar(-s),y=distal.clone().negate()
  const hand=new Q().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)))
  const axis=w.clone().sub(e).normalize(),angle=axis.angleTo(distal)*180/Math.PI
  // Parallel transport the palm basis up the arm. Axial roll belongs to the radius/ulna.
  const arm=new Q().setFromUnitVectors(distal,axis).multiply(hand)
  const limit=this.limits[kind]
  if(angle>limit)hand.copy(arm).slerp(new Q().setFromUnitVectors(axis,distal).multiply(arm),limit/angle)
  const swing=new Q().setFromUnitVectors(new V(0,-1,0),axis)
  const twist=swing.invert().multiply(arm)
  return {arm,hand,limit,twistDeg:2*Math.atan2(-twist.y*Math.sign(twist.w||1),Math.abs(twist.w))*180/Math.PI}
 }
 measure(c,nodes){
  const joint=nodes[c.joint],axes=handAxes(c.joint.startsWith('Left')?1:-1)
  const normal=axes.palm.applyQuaternion(joint.q),distal=axes.distal.applyQuaternion(joint.q)
  const projected=joint.p.clone().addScaledVector(distal,c.depth).addScaledVector(normal,pad)
  const angle=joint.p.clone().sub(nodes[joint.parent].p).angleTo(distal)*180/Math.PI
  const error=projected.distanceTo(c.point),alignment=normal.dot(c.normal),direction=distal.dot(c.distal)
  return {angle,error,alignment,direction,locked:error<.0001&&alignment>.99999&&direction>.99999&&angle<=c.limit+.0001}
 }
}
export const contactSolver=new ContactSolver()
