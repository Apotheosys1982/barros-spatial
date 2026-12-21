// Fictional ion field. The visible sphere collapses into expanding luminous rings.
import * as T from 'three'
import {V,mesh,arc,group,pi} from './kit.js'
export function nova(scene,m,world,cue,reboot){
 let active=null,wait=0,count=0
 const core=group(scene),orb=mesh(core,new T.SphereGeometry(.131,20,12),m.blue)
 orb.castShadow=false
 for(let i=0;i<2;i++)arc(core,new T.MeshStandardMaterial({color:0xdde8fc,metalness:.35,roughness:.24}),0,0,0,.17,.024).rotation.x=i*pi/2
 const wash=group(scene)
 const mat=new T.MeshBasicMaterial({color:0x68eaff,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending})
 for(const a of [0,.7,1.57,2.4])arc(wash,mat,0,0,0,1,.012).rotation.x=a
 const light=new T.PointLight(0x3adbff,0,6);scene.add(light)
 function reset(){count=0;core.visible=wash.visible=false;light.intensity=wait=0;active=null}
 reset()
 function launch(cam,b){
 if(wait>0)return
 const p=cam.position.clone(),f=cam.getWorldDirection(V())
 const distance=b?Math.min(15,p.distanceTo(b.model.position)):10
 const dest=b&&distance<15?b.model.position.clone():p.clone().addScaledVector(f,distance)
 dest.y=Math.max(.35,dest.y)
 active={p,dest,t:0,burst:false}
 count++;wait=2.4;core.position.copy(p);core.visible=true;cue('throw')
 }
 function step(dt,bots){
 wait=Math.max(0,wait-dt)
 if(!active)return
 const a=active;a.t+=dt
 if(!a.burst){
 const u=Math.min(1,a.t/.52),v=a.p.clone().lerp(a.dest,u)
 v.y+=Math.sin(u*pi)*1.32
 core.rotation.x+=dt*9;core.rotation.z+=dt*5
 const start=core.position.clone(),limit=world.obstruct(start.toArray(),v.toArray(),.04)
 core.position.lerp(v,Math.max(0,limit-.002))
 light.position.copy(core.position);light.intensity=1.7
 if(limit<.999||u>=1||v.y<.18){
 a.burst=true;a.t=0;core.visible=false;wash.visible=true;wash.position.copy(core.position);wash.scale.setScalar(.15);cue('nova')
 for(const b of bots)if(b.active&&b.model.visible&&core.position.distanceTo(b.model.position)<5.25&&world.obstruct(core.position.toArray(),b.model.position.toArray(),0)>.99)reboot(b)
 }
 }else{
 const u=Math.min(1,a.t/.49)
 wash.scale.setScalar(.15+5.1*(1-(1-u)**3));mat.opacity=.87*(1-u);light.intensity=42*(1-u)**3
 if(u===1){wash.visible=false;active=null}
 }
 }
 return {step,launch,reset,stats:()=>({grenades:count,grenadeReady:wait===0,burst:!!active?.burst})}
}
