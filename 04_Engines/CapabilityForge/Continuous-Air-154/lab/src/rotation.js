import {Quaternion,Vector3} from 'three'
const h=new Vector3(),rotation=new Quaternion()
export function orient(swivel,q){
 swivel.position.set(0,q.height,0)
 swivel.rotation.set(q.tip,-q.rotation,q.bank||0,'ZXY')
 if(!q.flipAngle)return
 // Rotate the entire assembly about its tucked centre of mass, with nose going down first on a front flip.
 h.set(Math.cos(q.yaw),0,Math.sin(q.yaw))
 rotation.setFromAxisAngle(h,-q.flipAngle)
 const pivot=.54
 h.set(0,-pivot,0).applyQuaternion(rotation);h.y+=pivot
 swivel.position.add(h.applyQuaternion(swivel.quaternion))
 swivel.quaternion.multiply(rotation)
}
