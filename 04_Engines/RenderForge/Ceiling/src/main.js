import * as T from 'three'
import {backend} from '../hdr.js'
import {decode} from '../core/decode.js'
import {stream} from '../core/streams.js'
import {residency} from '../core/residency.js'
import {gardenLayer} from '../gaussian/runtime.js'
import {prepareInk,mat} from './materials.js'
import {lighting} from './lighting.js'
import {controls} from './tour.js'
import spec from '../compiled.json'
async function main(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,innerWidth/innerHeight,.035,225),view=backend(scene,cam),{gl}=view,s={door:0,gi:1},blocks=[],actual={}
 await prepareInk()
 const compression=[],loads=[]
 for(const name of ['house','rooms','garden'])compression.push(await stream(name,loads,data=>decode(data,scene,mat,blocks)))
 const hinge=scene.getObjectByName(spec.interaction.hinge)
 function door({door}){hinge.rotation.y=door*spec.interaction.swing*Math.PI/180}
 scene.updateMatrixWorld(true)
 for(const [id,f] of Object.entries(spec.assemblies)){
 const group=scene.getObjectByName(id),bounds=new T.Box3().setFromObject(group),bindings=new Set()
 group.traverse(o=>{if(o.isMesh){const m=o.material;bindings.add(m.name);if(m.map&&!o.geometry.attributes.uv)throw Error(id+' UV missing')}})
 if(!bindings.has(f.material))throw Error('Missing finish '+id);if(bounds.isEmpty())throw Error('unbuilt '+id)
 actual[id]={bounds,bindings:[...bindings],required:f.material}
 }
 // Aerial perspective is restricted to distant, non-interactive terrain.
 const ridge=scene.getObjectByName('Chaparral ridges')
 if(ridge&&spec.resources){
  const m=ridge.material=ridge.material.clone()
  m.customProgramCacheKey=()=> 'aerial-1'
  m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <opaque_fragment>',`
   float haze=1.-exp(-.011*max(0.,length(vViewPosition)-11.));
   outgoingLight=mix(outgoingLight,vec3(.68,.75,.84),haze);
   #include <opaque_fragment>`)}
 }
 const illum=lighting(scene,gl,spec,s)
 let frozen=false,prev=-1
 function draw(){if(prev!==s.door){prev=s.door;door(s);gl.shadowMap.needsUpdate=true}illum();rf.resources.render(()=>view.render(s))}
 function pose(id){const [_,p,q,fov]=spec.cameras.find(v=>v[0]===id);cam.position.fromArray(p);cam.lookAt(...q);cam.fov=fov;cam.updateProjectionMatrix()}
 pose('street')
 const rf={compression,scene,cam,gl,s,view,freeze(){frozen=true},draw,pose,actual,blocks,spec}
 rf.loads=loads
 rf.grove=gardenLayer(rf)
 rf.resources=residency(rf)
 controls(rf)
 const choice=document.getElementById('grove')
 choice.value=rf.grove.stats().mode
 choice.onchange=()=>{rf.grove.setMode(choice.value);draw()}
 draw();window.rf=rf
 let last=performance.now()
 function tick(t){if(frozen)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(rf.update?.(dt)!==false)draw();requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
main().catch(e=>{document.body.innerText=e.stack;throw e})
