import * as T from 'three'
import {V,mesh} from './kit.js'
import fireArt from './assets/fire.webp'

// Sweep in relative space so the drone and round can both move during a frame.
export function contact(p,q,prev,next,radius){
 const delta=q.clone().sub(p).sub(next).add(prev)
 const rel=p.clone().sub(prev),c=rel.lengthSq()-radius*radius
 if(c<=0)return 0
 const a=delta.lengthSq(),b=rel.dot(delta),d=b*b-a*c
 if(a<1e-10||b>=0||d<0)return Infinity
 const t=(-b-Math.sqrt(d))/a
 return t<=1?t:Infinity
}
export function sweep(world,p,q,bots){
 let fraction=world.obstruct(p.toArray(),q.toArray(),.023),bot=null
 for(const b of bots){
 if(!b.active||!b.model.visible)continue
 const now=b.model.position
 const f=contact(p,q,b.last||now,now,b.radius||.55)
 if(f<fraction){fraction=f;bot=b}
 }
 return {fraction,bot}
}
export function rounds(scene,world,bots,cue,reboot,architecture=[]){
 const ray=new T.Raycaster()
 const details=architecture.flatMap(group=>group.children.filter(o=>o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial))
 const geom=new T.SphereGeometry(1,10,8),black=new T.MeshBasicMaterial({color:0x070608})
 const pieces=[],pool=[]
 const sparkGeo=new T.SphereGeometry(1,6,4)
 let strikes=0,hits=0,expired=0
 const parts=Array.from({length:112},()=>{
 const mat=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const o=mesh(scene,sparkGeo,mat,0,0,0);o.visible=o.castShadow=false
 return {o,v:V(),life:0}
 })
 let slot=0;const contacts=[]
 function sparks(point,dir,electric=false){
 for(let i=0;i<19;i++){
 const a=parts[slot++%parts.length],o=a.o
 a.v.set(Math.random()-.5,Math.random()-.24,Math.random()-.5).normalize().multiplyScalar(1.5+Math.random()*5.4)
 a.electric=electric
 if(dir)a.v.addScaledVector(dir,-2.8)
 a.life=a.max=.115+Math.random()*.23
 o.position.copy(point);o.visible=true
 o.scale.set(.012,.012,.1);o.material.color.setRGB(5.2,4.2,1.85);o.material.opacity=1
 o.lookAt(point.clone().add(a.v))
 }
 }
 function advance(dt){
 for(const a of parts)if(a.life>0){
 const o=a.o;a.life-=dt
 if(a.life<=0){o.visible=false;continue}
 const u=a.life/a.max
 a.v.y-=dt*10;o.position.addScaledVector(a.v,dt)
 o.lookAt(o.position.clone().add(a.v))
 o.scale.set(.008+.005*u,.008+.005*u,.015+.095*u)
 o.material.color.setRGB(4.7,1.65+2.45*u,.14+1.96*u*u);if(a.electric)o.material.color.setRGB(.21+u,1.42+u,5);o.material.opacity=u
 }
 for(let i=pieces.length-1;i>=0;i--){
 const a=pieces[i],p=a.p,q=p.clone().addScaledVector(a.dir,dt*58)
 let {fraction,bot}=sweep(world,p,q,bots)
 const step=dt*58
 if(step>0&&a.stop<step*fraction){
 fraction=Math.max(0,a.stop/step);bot=null
 }
 a.stop-=step
 a.life-=dt
 if(fraction<1||a.life<=0){
 if(fraction<1){
 strikes++;const point=p.clone().lerp(q,fraction).addScaledVector(a.dir,-.023)
 contacts.push(point.toArray());if(contacts.length>12)contacts.shift();sparks(point,a.dir);cue('strike',point)
 if(bot){hits++;reboot(bot,a.dir)}
 }else expired++
 a.o.visible=false;pool.push(a.o);pieces.splice(i,1)
 }else{
 p.copy(q)
 // The cosmetic launch offset vanishes in the first few rendered frames.
 a.o.position.copy(p).addScaledVector(a.offset,Math.max(0,1-(1-a.life)/.09))
 }
 }
 }
 function launch(cam,hand,n=0){
 const dir=cam.getWorldDirection(V()),p=cam.position.clone()
 // Seeded triangle about the fixed on-screen dot. Each group turns independently.
 const a=Math.floor(n/3)*2.39996+[0,2.08,4.31][n%3],j=[.003,.0065,.007][n%3]
 dir.add(V(Math.cos(a)*j,Math.sin(a)*j,0).applyQuaternion(cam.quaternion)).normalize()
 const o=pool.pop()||mesh(scene,geom,black,0,0,0)
 const offset=hand.origin().applyQuaternion(cam.quaternion)
 o.position.copy(p).add(offset);o.scale.set(.033,.033,.136)
 o.quaternion.copy(cam.quaternion);o.visible=true;o.castShadow=false
 // Once per round, also test decorative solids beyond the walkable proxies.
 ray.set(p,dir);ray.far=58
 const stop=ray.intersectObjects(details,false)[0]?.distance??Infinity
 pieces.push({o,p,dir,offset,life:1,stop})
 }
 function clear(){
 for(const a of pieces){a.o.visible=false;pool.push(a.o)}
 contacts.length=0;pieces.length=0;strikes=hits=expired=0
 for(const a of parts){a.life=0;a.o.visible=false}
 }
 return {contacts,advance,launch,clear,sparks,stats:()=>({flying:pieces.length,strikes,hits,expired,sparks:parts.filter(a=>a.life>0).length})}
}
export async function flame(hand){
 const map=await new T.TextureLoader().loadAsync(fireArt);map.colorSpace=T.SRGBColorSpace
 const mat=new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false})
 const fire=new T.Sprite(mat)
 hand.add(fire);fire.renderOrder=2;fire.visible=false
 for(const surface of hand.getObjectByName('Wrist').children){
 surface.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('vec3(.035,.33,.48)','vec3(.59,.17,.018)')}
 }
 let last=0
 return (ads,remaining,index)=>{
 fire.visible=remaining>0&&ads<.48
 if(!fire.visible)return
 if(last!==index){last=index;mat.rotation=index*2.4}
 const p=remaining/.064
 mat.opacity=Math.min(1,p*1.7);mat.color.setRGB(2,1.21,.72)
 fire.position.set(.036,-.071,-.77)
 fire.scale.setScalar((.385-.18*ads)*(.75+.25*p))
 }
}
