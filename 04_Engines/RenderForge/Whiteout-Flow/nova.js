import {radiance} from './radiance.js'
// Fictional ion field. The visible sphere collapses into expanding luminous rings.
import * as T from 'three'
import {V,mesh,arc,group,pi} from './kit.js'
export function nova(scene,m,world,cue,reboot,skin){
 let active=null,wait=0,count=0,affected=[]
 const core=group(scene),orb=mesh(core,new T.SphereGeometry(.131,20,12),m.blue)
 orb.castShadow=false
 for(let i=0;i<2;i++)arc(core,new T.MeshStandardMaterial({color:0xdde8fc,metalness:.35,roughness:.24}),0,0,0,.17,.024).rotation.x=i*pi/2
 // Short visual bridge between the foreground layer and the scene.
 const aura=radiance(scene),echo=skin.clone()
 echo.material=skin.material.clone();echo.material.depthTest=true
 echo.visible=false;echo.renderOrder=1;scene.add(echo)
 const wash=group(scene)
 const mat=new T.MeshBasicMaterial({color:0x68eaff,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending})
 for(const a of [0,.7,1.57,2.4])arc(wash,mat,0,0,0,1,.012).rotation.x=a
 const light=new T.PointLight(0x3adbff,0,6);scene.add(light)
 function reset(){count=0;affected=[];aura.visible=echo.visible=core.visible=wash.visible=false;light.intensity=wait=0;active=null}
 reset()
 function launch(cam,b,origin,partial){
 if(wait>0)return
 const p=cam.position.clone(),f=cam.getWorldDirection(V())
 const distance=b?Math.min(15,p.distanceTo(b.model.position)):10
 const dest=b&&distance<15?b.model.position.clone():p.clone().addScaledVector(f,distance)
 dest.y=Math.max(.35,dest.y)
 const extent=2*Math.tan(Math.PI*cam.fov/360)
 const startVisual=V(origin.px*extent,(.5-origin.py)*extent,-1).applyQuaternion(cam.quaternion).add(p)
 active={p,dest,t:0,burst:false,startVisual,partial,span:origin.h*.395*extent}
 echo.quaternion.copy(cam.quaternion);echo.rotateZ(origin.r+.28)
 affected=[];count++;wait=2.4;core.position.copy(p);core.visible=true;cue('throw')
 }
 function step(dt,bots){
 wait=Math.max(0,wait-dt)
 if(!active)return
 const a=active;a.t+=a.partial??dt;a.partial=null
 if(!a.burst){
 const u=Math.min(1,a.t/.52),v=a.p.clone().lerp(a.dest,u)
 v.y+=Math.sin(u*pi)*1.32
 core.rotation.x+=dt*9;core.rotation.z+=dt*5
 const start=core.position.clone(),limit=world.obstruct(start.toArray(),v.toArray(),.04)
 core.position.lerp(v,Math.max(0,limit-.002))
 const blend=T.MathUtils.smoothstep(a.t,0,.146)
 echo.visible=a.t<.146
 core.visible=a.t>=.146
 echo.position.copy(a.startVisual).lerp(core.position,blend)
 echo.scale.setScalar(T.MathUtils.lerp(a.span,.41,blend))
 echo.rotateZ(5*dt)
 aura.position.copy(echo.position);aura.visible=true
 aura.scale.setScalar(echo.scale.x*(1.94+blend*2.1));aura.material.opacity=.92+.07*Math.sin(a.t*38)
 light.position.copy(echo.position);light.intensity=3.8
 if(limit<.999||u>=1||v.y<.18){
 a.burst=true;a.t=0;aura.visible=echo.visible=core.visible=false;wash.visible=true;wash.position.copy(core.position);wash.scale.setScalar(.15);cue('nova')
 for(const b of bots)if(b.active&&b.model.visible&&core.position.distanceTo(b.model.position)<5.25&&world.obstruct(core.position.toArray(),b.model.position.toArray(),0)>.99){affected.push(b.i);reboot(b)}
 }
 }else{
 const u=Math.min(1,a.t/.49)
 wash.scale.setScalar(.15+5.1*(1-(1-u)**3));mat.opacity=.87*(1-u);light.intensity=42*(1-u)**3
 if(u===1){wash.visible=false;active=null}
 }
 }
 return {step,launch,reset,stats:()=>({affected:affected.slice(),bridge:echo.visible,grenades:count,grenadeReady:wait===0,burst:!!active?.burst})}
}
