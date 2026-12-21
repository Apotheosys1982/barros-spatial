import {setup,reflect} from './render.js'
import {station} from './station.js'
import {sentry,instrument,panels} from './instruments.js'
import * as T from 'three'
;(async()=>{
 const {scene,m,cam,view,gl}=await setup()
 const all=station(scene,m);panels(scene,m)
 const bot=sentry(m),hand=instrument(m);scene.add(bot,hand)
 bot.position.set(-.45,2,12);bot.animate(1,true,.2);hand.position.set(.51,2.1,12)
 const stats={meshes:0,triangles:0,invalid:0,flat:0}
 scene.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,p=g.attributes.position
 stats.meshes++
 for(const key of ['position','normal','uv'])if(!g.attributes[key]||!g.attributes[key].array.every(Number.isFinite))stats.invalid++
 let n=g.index?g.index.count:p.count
 stats.triangles+=n/3
 const tri=new T.Triangle()
 for(let i=0;i<n;i+=3){
 let j=k=>g.index?g.index.getX(k):k
 tri.setFromAttributeAndIndices(p,j(i),j(i+1),j(i+2))
 if(tri.getArea()<1e-12)stats.flat++
 }
 })
 stats.bounds=new T.Box3().setFromObject(all.out).getSize(new T.Vector3()).toArray()
 window.inspect=(id)=>{
 const [a,b,f]=({hero:[[0,2,24],[0,5,1],45],alternate:[[19,4,17],[0,4,-1],54],detail:[[-.1,2,13.9],[0,2,12],39],oblique:[[1.3,2.35,13.65],[0,2,12],42],hall:[[2,1.7,.4],[0,2.4,-8],68]})[id]
 bot.visible=hand.visible=['detail','oblique'].includes(id)
 cam.position.fromArray(a);cam.lookAt(...b);cam.fov=f;cam.updateProjectionMatrix()
 view.render();return {...stats,error:gl.getContext().getError()}
 }
 reflect(scene,gl,m);window.inspect('hero')
})()
