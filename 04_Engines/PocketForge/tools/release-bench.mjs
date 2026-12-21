import {open} from './browser.mjs'
import fs from 'node:fs'
import {digest} from '../inherited/ir.js'
const {p,b}=await open('Lanternwood',1280,720),results=[]
try{
 await p.locator('nav button').first().click()
 for(const [id,ms] of [['village',16000],['mill',4900],['garden',4900],['hill',4900],['loft',4900],['village',6000]]){
  const stats=await p.evaluate(async([id,ms])=>{
   let cp=game.Serialize();cp.map=id;cp.player.x=0;cp.player.z=(id==='loft'?2:5);game.Restore(cp)
   let frames=[],last,start=performance.now(),k
   const press=(key,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}))
   while(performance.now()<start+ms){
    let t=await new Promise(requestAnimationFrame)
    let n=game.state.player.z<-.32?'s':game.state.player.z>=(id==='loft'?1.86:4.9)?'w':k
    if(n!==k){if(k)press(k,false);k=n;press(k,true)}
    if(last)frames.push([t-last,game.stats.total]);last=t
   }
   if(k)press(k,false)
   let q=(i,f)=>frames.map(x=>x[i]).sort((a,b)=>a-b)[Math.floor(frames.length*f)]
   let duration=frames.reduce((a,f)=>a+f[0],0),geos=new Set(),maps=new Set(),vertices=0,textureBytes=0
   game.view.scene.traverse(o=>{
    if(o.geometry&&!geos.has(o.geometry)){
     geos.add(o.geometry)
     for(const a of Object.values(o.geometry.attributes))vertices+=a.array.byteLength
     vertices+=o.geometry.index?.array.byteLength||0
    }
    vertices+=o.instanceMatrix?.array.byteLength||0
    vertices+=o.instanceColor?.array.byteLength||0
    const tex=o.material?.map
    if(tex&&!maps.has(tex.image)){maps.add(tex.image);textureBytes+=tex.image.width*tex.image.height*4}
   })
   return {duration,frames:frames.length,fps:1000*frames.length/duration,median:q(0,.5),p95:q(0,.95),p99:q(0,.99),cpu95:q(1,.95),over25:frames.filter(x=>x[0]>25).length,geometryBytes:vertices,textureBaseBytes:textureBytes,sample:{...game.stats}}
  },[id,ms])
  console.log(id,stats.fps.toFixed(1),stats.p95);results.push({id,...stats})
 }
 fs.writeFileSync('evidence/release.json',JSON.stringify({build:digest('dist/Lanternwood.html'),browser:b.version(),results},null,2))
}finally{await b.close()}
