import cameras from './views.json' with {type:'json'}
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1360,height:816},offline:true})
p.on('pageerror',e=>console.error(e.message))
p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,550))})
const before=process.argv[2]==='before'
await p.goto(pathToFileURL(process.cwd()+(before?'/../Zenith':'')+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:30000})
await p.evaluate(()=>{rf.freeze();rf.mode('walk');document.querySelector('nav').hidden=true})
for(const [id,eye,target,fov] of [...cameras,
 ['unlit',[-7.28,1.81,13.35],[-6,2.95,11.2],58],
 ['console',[3.8,1.42,1.6],[6.55,.79,0],46],
 ['instrument',[4.45,3,4.46],[0,3,0],64],
 ['case',[-7.25,1.51,11.45],[-8.79,1.92,8.17],65],
 ['fire',[-4.95,1.1,11.5],[-6,1.25,8.1],52],
 ['shades',[-7.28,1.81,13.35],[-6,2.95,11.2],58],
 ['east',[6.3,1.54,13.24],[6,1.87,7.8],58],
 ['window',[-5.7,1.62,10.22],[-7.65,2.1,14],65],
 ['stone',[-6.4,.82,12.56],[-5.96,.37,11.21],53],
 ["room",[-7.1,1.17,13.42],[-4.05,.61,11.22],48],
 ["passage",[-1.62,1.03,10.04],[-3.98,.51,11.19],62],
 ["arm",[-5.25,.73,9.12],[-4,.41,9.96],45],
 ['front',[-6,1.22,13.78],[-6,1.4,8],73],
 ['salon',[-1.84,1.34,13.34],[-6.15,1.09,10.4],61],
 ['reverse',[-2.1,1.42,8.55],[-6,1.1,11.55],61],
 ['chair',[-6.44,1.07,11.57],[-7.68,.52,12.06],55],
 ['suite',[2,1.45,13],[6,1.25,9],67],
 ['wide',[-5.95,1.38,13.86],[-6,1.52,8.6],83],
 ['scope',[-4.8,1.55,3],[0,3.7,0],68],
 ['deck',[-8,1.5,17],[-5,1.32,10],60],
 ['summit',[-19,10,35],[0,4,6],54],
 ['ridge',[0,1.55,17],[15,2,50],52]]){
 const data=await p.evaluate(({id,eye,target,fov})=>{
 const {cam,draw,gl,view,s}=rf
 s.time=.2;s.lights=id!=="unlit";draw(0);cam.position.set(...eye);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix()
 view.render(s);return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 },{id,eye,target,fov})
 fs.writeFileSync('evidence/'+(before?'old-':'')+id+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}
