import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {Noise,Filter,Synth,start} from 'tone'
import {ParticleSystem,BatchedRenderer,ConstantValue,ConstantColor} from 'three.quarks'
export async function navigation(spawn){
 await R.init()
 const w=new R.World({x:0,y:0,z:0}),cc=w.createCharacterController(.015)
 function block(x,z,width,depth,rot=0){
 return w.createCollider(R.ColliderDesc.cuboid(width/2,2,depth/2).setTranslation(x,1,z).setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot)))
 }
 const gate=block(0,14,3.2,.12)
 const body=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(...spawn))
 const player=w.createCollider(R.ColliderDesc.capsule(.42,.26),body)
 let old=-1
 return {block,move(v,door){
 if(door!==old){gate.setEnabled(door<.98);old=door;w.step()}
 if(v.lengthSq()){
 cc.computeColliderMovement(player,v)
 const p=new T.Vector3().copy(body.translation()).add(cc.computedMovement())
 p.y=spawn[1];body.setNextKinematicTranslation(p);w.step()
 }
 return body.translation()
 }}
}
let audio,whoosh
export async function sound(){
 await start()
 if(!audio){
 const air=new Filter(480,'lowpass').toDestination()
 whoosh=new Noise('pink').connect(air);whoosh.volume.value=-34;whoosh.start()
 audio=new Synth({volume:-24,envelope:{attack:.03,decay:.28,sustain:.12,release:1.3}}).toDestination()
 }
}
export function chime(key){if(audio)audio.triggerAttackRelease(key,.24,'+0.02')}
export function mute(v){if(audio){audio.volume.value=v?-100:-24;whoosh.volume.value=v?-100:-34}}
export function motes(scene){
 const batch=new BatchedRenderer();scene.add(batch)
 const sys=new ParticleSystem({duration:8,looping:true,startLife:new ConstantValue(5),startSpeed:new ConstantValue(.85),startSize:new ConstantValue(.012),startColor:new ConstantColor(new T.Vector4(1,.73,.38,.55)),emissionOverTime:new ConstantValue(22),material:new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})})
 sys.emitter.position.set(0,4,0);scene.add(sys.emitter);batch.addSystem(sys)
 return dt=>batch.update(dt)
}
