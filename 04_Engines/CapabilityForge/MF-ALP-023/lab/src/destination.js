import * as T from 'three'
import {station} from './kestrel/station.js'
import {center,elevation} from './route.js'
// Retain the Kestrel 07 exterior. Only the two visible front doors and facade need submission.
export function destination(world){
 const m={}
 for(const [name,color] of Object.entries({wall:0x475971,iron:0x79879a,rail:0x263847,white:0xffffff,snow:0xeef6ff,floor:0x394456,orange:0xea5417,gold:0xffa038,black:0x142131,glass:0x284157}))
   m[name]=new T.MeshLambertMaterial({color})
 for(const [name,color] of Object.entries({warm:0xffb350,dim:0xe17023,hot:0xffecd1,blue:0x289fcf,red:0xff3311}))
   m[name]=new T.MeshBasicMaterial({color})
 const base=new T.Group(),{hall,lights,out}=station(base,m)
 hall.visible=false
 for(const o of lights)o.visible=false
 base.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 world.add(base)
 base.rotation.y=-.5
 return (q,origin,inspect)=>{
  const d=504-q.s
  base.position.set(25+center(504,q.course)-origin.x,elevation(504)-origin.y-.08,-d)
  base.visible=q.course!=='air'&&!inspect&&d<282&&d> -40
  return base.position.length()
 }
}
