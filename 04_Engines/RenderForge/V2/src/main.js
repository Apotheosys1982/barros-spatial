import * as T from 'three'
import {backend} from '../hdr.js'
import {decode} from '../core/decode.js'
import house from 'house.raw'
import rooms from 'rooms.raw'
import garden from 'garden.raw'
import {prepareInk,mat} from './materials.js'
import {lighting} from './lighting.js'
import {controls} from './tour.js'
import spec from '../compiled.json'
async function main(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,innerWidth/innerHeight,.035,225),view=backend(scene,cam),{gl}=view,s={door:0,gi:1},blocks=[],actual={}
 await prepareInk()
 const compression=[]
 for(const chunk of [house,rooms,garden])compression.push(await decode(chunk,scene,mat,blocks))
 const hinge=scene.getObjectByName(spec.interaction.hinge)
 function door({door}){hinge.rotation.y=door*spec.interaction.swing*Math.PI/180}
 scene.updateMatrixWorld(true)
 for(const [id,f] of Object.entries(spec.assemblies)){
 const group=scene.getObjectByName(id),bounds=new T.Box3().setFromObject(group),bindings=new Set()
 group.traverse(o=>{if(o.isMesh){const m=o.material;bindings.add(m.name);if(m.map&&!o.geometry.attributes.uv)throw Error(id+' UV missing')}})
 if(!bindings.has(f.material))throw Error('Missing finish '+id);if(bounds.isEmpty())throw Error('unbuilt '+id)
 actual[id]={bounds,bindings:[...bindings],required:f.material}
 }
 const illum=lighting(scene,gl,spec,s)
 let frozen=false,prev=-1
 function draw(){if(prev!==s.door){prev=s.door;door(s);gl.shadowMap.needsUpdate=true}illum();view.render(s)}
 function pose(id){const [_,p,q,fov]=spec.cameras.find(v=>v[0]===id);cam.position.fromArray(p);cam.lookAt(...q);cam.fov=fov;cam.updateProjectionMatrix()}
 pose('street')
 const rf={compression,scene,cam,gl,s,view,freeze(){frozen=true},draw,pose,actual,blocks,spec}
 controls(rf);draw();window.rf=rf
 let last=performance.now()
 function tick(t){if(frozen)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(rf.update?.(dt)!==false)draw();requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
main().catch(e=>{document.body.innerText=e.stack;throw e})
