import {stage,climates} from './scene.js'
import {compile} from './world.js'
import {atlas,spec} from './sprites.js'
import raw from '../data/lab.json'
document.body.innerHTML=`<style>body{margin:0;background:#16202a;color:#ffedba;font:14px system-ui}canvas{display:block;width:100vw;height:100dvh}aside{position:absolute;left:14px;top:14px;border-radius:13px;padding:14px;background:#0f1c25ed;max-height:85vh;overflow:auto}button,select{color:inherit;background:#23404b;padding:5px;border:1px solid #a6875b;border-radius:5px}label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px auto}button{position:absolute;right:12px;top:12px}strong{display:block;font:23px Georgia}small{color:#8dd5b2}</style><canvas></canvas><aside><small>POCKETFORGE &nbsp; / &nbsp; 01</small><strong>Starling Brook</strong>WASD to explore</aside><button>Controls · H</button>`
const aside=document.querySelector('aside'),btn=document.querySelector('button'),a=stage(document.querySelector('canvas')),c=compile(raw),keys={}
let focus=[0,1.45,-.59],p={id:'player',x:0,z:2.35},last=performance.now()
a.load(c.start,{light:'dusk',zoom:.92})
function set(patch){let o={...a.opt,...patch};if(Object.keys(patch).some(k=>['n','dirs','density','filter','lights','quality'].includes(k)))a.load(c.start,o);else Object.assign(a.opt,o);a.draw(0,[p],{},focus)}
for(const [k,vs] of Object.entries({light:Object.keys(climates),fov:[0,22,28,35],pitch:[28,32,40],zoom:[.8,1,1.3,2],n:[32,48,64],dirs:[4,8],density:[8,16,32],lights:[0,2,4,8,12],quality:[512,1024,2048],...Object.fromEntries(['shadow','contact','shadows','bloom','dof','filter'].map(k=>[k,[false,true]]))})){
 let row=document.createElement('label');row.textContent=({fov:'Lens °',pitch:'Elevation',n:'Sprite px',dirs:'Directions',filter:'Linear filter',shadow:'Silhouette',quality:'Shadow px',dof:'Soft focus'})[k]||k
 let s=document.createElement('select');for(let v of vs)s.add(new Option(k==='fov'&&!v?'Orthographic':v,v,false,(a.opt[k]??(k==='quality'?1024:false))===v))
 s.onchange=()=>set({[k]:vs[s.selectedIndex]});row.append(s);aside.append(row)
}
btn.onclick=()=>aside.hidden=!aside.hidden
onkeydown=e=>{keys[e.key]=1;if(e.key==='h')btn.click()};onkeyup=e=>keys[e.key]=0
function frame(t){
 const dt=Math.min(.06,(t-last)/1000);last=t
 let dx=(keys.d||0)-(keys.a||0),dz=(keys.s||0)-(keys.w||0)
 if(dx||dz){focus=null;let x=p.x+dx*dt*3,z=p.z+dz*dt*3;if(a.map.walk(x,z))Object.assign(p,{x,z,dir:Math.round(Math.atan2(dx,dz)*4/Math.PI+8)%8})}
 p.pose=dx||dz?'walk':'idle'
 if(!lab.hold)a.draw(dt,[p],{},focus)
 requestAnimationFrame(frame)
}
window.lab={a,set,p,atlas,spec,hide(){aside.hidden=btn.hidden=true},shot(o={},f=focus,pl={}){focus=f;Object.assign(p,pl);set(o);a.draw(8,[p],{},focus);return a.renderer.domElement.toDataURL('image/jpeg',.94)}}
requestAnimationFrame(frame)
